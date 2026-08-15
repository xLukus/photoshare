Photoshare API — Route Specification
Conventions

Base path /api. JSON in, JSON out.  

Errors always { error: { code, message } }. Codes: UNAUTHENTICATED, FORBIDDEN, NOT_FOUND, VALIDATION, CONFLICT, EXPIRED, RATE_LIMITED.

404 over 403. If an actor may not see a resource, return NOT_FOUND. FORBIDDEN leaks existence — an attacker enumerating gallery IDs learns which are real. Only use FORBIDDEN when the actor can already see the resource but lacks rights for this specific action (Ana viewing a gallery she can't delete).

Timestamps ISO 8601 UTC.

Two cookies, never both meaningful at once. ps_session for staff, ps_client for gallery guests. Both httpOnly, Secure, SameSite=Lax.

Staff auth
POST /api/auth/login

In: { email, password }
Out 200: { user: { id, email, name }, memberships: [{ studioId, studioName, role }] } + sets ps_session
Errors: 401 UNAUTHENTICATED — same message for wrong email and wrong password, and run the argon2 verify even when the user doesn't exist so response time doesn't reveal which emails are registered.

POST /api/auth/logout

Out 204. Revokes the current session, clears cookie. Idempotent — returns 204 even with no session.

POST /api/auth/logout-all

Out 204. Revokes every session for the user including this one. This is Maja's stolen-laptop button.

GET /api/auth/me

Out 200: { user, memberships } or 401. Called by the header on every page load, so keep it to one indexed query.

POST /api/auth/change-password

In: { currentPassword, newPassword }
Out 204. Must revoke all other sessions and issue a fresh one. That's acceptance criterion six.

Studio & members
GET /api/studios/:studioId/members

Out: [{ id, email, name, role, joinedAt }]. Any member may read.

POST /api/studios/:studioId/invites

In: { email, role }
Out 201: { id, email, role, expiresAt } — never the raw invite token, that goes only to the email.
403 unless OWNER.

POST /api/invites/:token/accept

In: { password, name } for new users, or authenticated for existing.
Out 200: { studioId } + session cookie.
Transaction: create membership and consume invite atomically, or a double-click creates two memberships.

PATCH /api/studios/:studioId/members/:userId

In: { role }. OWNER only. Cannot demote the last OWNER — 409 CONFLICT.

DELETE /api/studios/:studioId/members/:userId

Out 204. OWNER only. Revokes that user's sessions.

Galleries (staff)
GET /api/galleries?status=draft|published|archived

Out: [{ id, title, shootDate, status, photoCount, clientCount, coverThumbUrl, updatedAt }]
Scoped to the caller's studios. photoCount and clientCount as aggregates — don't ship the photo array here.

POST /api/galleries

In: { studioId, title, shootDate? }
Out 201: gallery object, status: "draft". Requires EDITOR+.

GET /api/galleries/:id

Out: gallery + photos: [{ id, filename, position, thumbUrl, selectionCount, commentCount }] + accessGrants: [...].
800 photos means paginate: ?cursor=&limit=100.

PATCH /api/galleries/:id

In: any of { title, shootDate }. EDITOR+.

POST /api/galleries/:id/publish

Out 200: { publishedAt }. Separate endpoint rather than a PATCH field — publishing is an event worth logging, and it's the moment client links go live.

DELETE /api/galleries/:id

Out 204. OWNER only. Ana must fail this — acceptance criterion four. Cascades to photos, grants, comments, selections.

Photos (staff)
POST /api/galleries/:id/photos

Multipart. EDITOR+.
Out 201: [{ id, filename, position, thumbUrl }]
Server generates three renditions via Sharp: thumb, watermarked preview, original. Reject non-images by magic bytes, not extension.

PATCH /api/galleries/:id/photos/order

In: { photoIds: [...] } — full ordered array, not deltas. Simpler and idempotent.
Out 204. Single transaction.

DELETE /api/photos/:id

Out 204. Cascades comments and selections — Maja explicitly asked for no orphaned notes.

Client access grants (staff)
POST /api/galleries/:id/access

In: { clientEmail, expiresInDays = 30, password?, canDownload = false, canComment = true }
Out 201: { id, clientEmail, expiresAt, canDownload, canComment, linkUrl }
linkUrl contains the raw token and is returned exactly once. Store only its SHA-256.

GET /api/galleries/:id/access

Out: [{ id, clientEmail, expiresAt, revokedAt, canDownload, canComment, lastSeenAt, firstOpenedAt }]
Never the token or its hash. lastSeenAt is the "should I ring them" signal.

PATCH /api/access/:id

In: { canDownload?, canComment?, expiresAt? }. Toggling downloads after payment is the common case.

DELETE /api/access/:id

Out 204. Sets revokedAt. Instant — criterion two. Must not touch sibling grants.

Client-facing

Different cookie, different actor, no user account. Mounted separately so no staff DAL function is reachable from here.

POST /api/client/session

In: { token, password? }
Out 200: { galleryId, studioName, galleryTitle, canDownload, canComment, expiresAt } + sets ps_client scoped to that one gallery.
Errors: 410 EXPIRED with { studioName, contactEmail } so the frontend renders Maja's contact details rather than an error page. Revoked and expired return the same shape — don't distinguish.

GET /api/client/gallery

No ID in the path. The gallery is whatever the cookie's grant points at — a client physically cannot request another. Criterion one.
Out: { title, shootDate, studioName, photos: [{ id, previewUrl, selected, commentCount }], selectionCount }
previewUrl is watermarked unless canDownload. Paginated.

POST /api/client/photos/:id/select / DELETE same path

Out 200: { selected, selectionCount }. Idempotent. Verify the photo belongs to the cookie's gallery — otherwise selecting by ID crosses galleries.

GET /api/client/selections

Out: selected photos only, plus count. Backs the "choose 30" workflow.

POST /api/client/photos/:id/comments

In: { body, parentId? }
Out 201: { id, body, authorLabel, authorType: "client", createdAt, parentId }
403 if canComment is false.

GET /api/client/photos/:id/comments

Out: threaded, with authorType: "staff" | "client" and a display name. Maja must tell at a glance who wrote what.

Photo bytes
GET /api/photos/:id/file?variant=thumb|preview|original&exp=&sig=

Not a JSON route. Verifies an HMAC over photoId + variant + expiry, expiry ~5 minutes. Returns the bytes or 410.

original additionally requires the grant to have canDownload.

Never a static mount. This route existing instead of /uploads/\* is the whole fix for Maja's leaked-link problem, and criterion three tests exactly this.

Audit
GET /api/studios/:studioId/audit?cursor=&limit=50

Out: [{ id, actorType, actorLabel, action, targetType, targetId, createdAt }]
Actions worth recording: gallery.published, gallery.deleted, access.created, access.revoked, client.first_open, photo.downloaded, member.role_changed.

Write these from the DAL, not the routes — a route that forgets is a hole in the record.
