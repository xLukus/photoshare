import type { Actor } from "../middleware/actor.js";
import { requireRole, requireStaff } from "../helper/actor.helper.js";
import type { GalleryLinkType } from "../generated/prisma/enums.js";
import { mintToken, hashToken } from "../lib/tokens.js";
import { hashPassword } from "../lib/passwords.js";
import prisma from "../db.js";

import { logAction } from "./audit.js";
export async function createAccess(
  actor: Actor,
  galleryId: string,
  opts: {
    clientEmail: string;
    expiresInDays: number;
    typeOfLink: GalleryLinkType;
    canComment: boolean;
    password?: string;
  },
) {
  const staff = requireRole(actor, "Admin", "Editor");
  const rawToken = mintToken();
  const link = await prisma.$transaction(async (tx) => {
    let galleryLink = await tx.galleryLink.create({
      data: {
        belongsToId: galleryId,
        createdById: staff.userId,
        hashedToken: hashToken(rawToken),
        clientEmail: opts.clientEmail,
        typeOfLink: opts.typeOfLink,
        canComment: opts.canComment,
        passwordHash: opts.password ? await hashPassword(opts.password) : null,
        expiresAt: new Date(Date.now() + opts.expiresInDays * 86_400_000),
      },
    });
    await logAction(tx, {
      actorType: "staff",
      actorId: staff.userId,
      action: "access.created",
      targetType: "GalleryLink",
      targetId: galleryLink.id,
    });
    return galleryLink;
  });

  return { link, token: rawToken };
}
export async function resolveAccess(rawToken: string) {
  let link = await prisma.galleryLink.findUnique({
    where: {
      hashedToken: hashToken(rawToken),
    },
    include: { belongsTo: { select: { publishedAt: true } } },
  });
  if (!link) return null;
  if (link.revokedAt) return null;
  if (link.expiresAt < new Date()) return null;
  if (!link.belongsTo.publishedAt) return null;

  return link;
}
export async function listAccess(actor: Actor, galleryId: string) {
  requireStaff(actor);

  return prisma.galleryLink.findMany({
    where: { belongsToId: galleryId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      clientEmail: true,
      expiresAt: true,
      revokedAt: true,
      typeOfLink: true,
      canComment: true,
      lastSeenAt: true,
      createdAt: true,
    },
  });
}
export async function revokeAccess(actor: Actor, accessId: string) {
  const staff = requireRole(actor, "Admin", "Editor");

  await prisma.$transaction(async (tx) => {
    await tx.galleryLink.updateMany({
      where: { id: accessId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await logAction(tx, {
      actorType: "staff",
      actorId: staff.userId,
      action: "access.revoked",
      targetType: "GalleryLink",
      targetId: accessId,
    });
  });
}
export async function resolveAccessDetailed(rawToken: string) {
  const link = await prisma.galleryLink.findUnique({
    where: { hashedToken: hashToken(rawToken) },
    include: { belongsTo: { select: { title: true, publishedAt: true } } },
  });

  if (!link) return { status: "not_found" as const };
  if (link.revokedAt) return { status: "revoked" as const };
  if (link.expiresAt < new Date()) return { status: "expired" as const };
  if (!link.belongsTo.publishedAt) return { status: "not_found" as const };

  return { status: "ok" as const, link };
}
export async function touchAccess(accessId: string) {
  await prisma.galleryLink.update({
    where: { id: accessId },
    data: { lastSeenAt: new Date() },
  });
}
