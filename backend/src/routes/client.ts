import { type Request, type Response, type NextFunction } from "express";
import { Router } from "express";
const router = Router();
import { getClientGallery } from "../dataAccessLayer/client.js";
import { resolveAccessDetailed } from "../dataAccessLayer/acess.js";
import { AppError } from "../lib/errors.js";
import { z } from "zod";
import { touchAccess } from "../dataAccessLayer/acess.js";
import { verifyPassword } from "../lib/passwords.js";
import { signPhotoUrl } from "../lib/signedUrls.js";
import {
  setSelections,
  listGallerySelections,
  listSelections,
} from "../dataAccessLayer/selections.js";
router.post("/session", async (req: Request, res: Response) => {
  const { token, password } = z
    .object({ token: z.string().min(1), password: z.string().optional() })
    .parse(req.body);
  const result = await resolveAccessDetailed(token);
  if (result.status === "not_found") {
    throw new AppError(404, "NOT_FOUND", "This link isn't valid");
  }
  if (result.status === "revoked" || result.status === "expired") {
    return res.status(410).json({
      error: {
        code: "EXPIRED",
        message: "This gallery is no longer available",
      },
      studioName: "Envision Studio",
    });
  }
  const { link } = result;
  if (link.passwordHash) {
    if (!password || !(await verifyPassword(link.passwordHash, password))) {
      throw new AppError(401, "UNAUTHENTICATED", "Wrong password");
    }
  }
  await touchAccess(link.id);
  res.cookie("ps_client", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: link.expiresAt.getTime() - Date.now(),
  });
  res.json({
    galleryTitle: link.belongsTo.title,
    canComment: link.canComment,
    canDownload: link.typeOfLink === "Downloadable",
  });
});
router.get("/gallery", async (req: Request, res: Response) => {
  const gallery = await getClientGallery(req.actor);
  res.json({
    gallery: {
      title: gallery.title,
      shotOn: gallery.shotOn,
      photos: gallery.photos.map((p) => ({
        id: p.id,
        filename: p.filename,
        thumbUrl: `/api/photos/${p.id}/file${signPhotoUrl(p.id, "thumb", 3600_000)}`,
        previewUrl: `/api/photos/${p.id}/file${signPhotoUrl(p.id, "preview", 3600_000)}`,
      })),
    },
    selectedIds: await listSelections(req.actor),
  });
});
router.post("/selections", async (req, res) => {
  const { photoIds } = z
    .object({ photoIds: z.array(z.uuid()) })
    .parse(req.body);
  const result = await setSelections(req.actor, photoIds);
  res.json(result);
});
router.get("/:id/selections", async (req, res) => {
  const { id } = z.object({ id: z.uuid() }).parse(req.params);
  const photos = await listGallerySelections(req.actor, id);
  res.json({ photos });
});
router.get("/gallery", async (req: Request, res: Response) => {
  const gallery = await getClientGallery(req.actor);
  const selectedIds = await listSelections(req.actor);

  res.json({
    gallery: {
      title: gallery.title,
      shotOn: gallery.shotOn,
      photos: gallery.photos.map((p) => ({
        id: p.id,
        filename: p.filename,
        thumbUrl: `/api/photos/${p.id}/file${signPhotoUrl(p.id, "thumb", 3600_000)}`,
        previewUrl: `/api/photos/${p.id}/file${signPhotoUrl(p.id, "preview", 3600_000)}`,
      })),
    },
    selectedIds,
  });
});
export default router;
