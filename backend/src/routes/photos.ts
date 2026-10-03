import {
  listPhotos,
  addPhotos,
  deletePhotos,
  reorderPhotos,
  getPhotoFile,
} from "../dataAccessLayer/photos.js";

import { Router, type Request, type Response } from "express";
import multer from "multer";
import { z } from "zod";
import { verifyPhotoUrl, signPhotoUrl } from "../lib/signedUrls.js";
import { AppError } from "../lib/errors.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024, files: 250 },
});
router.get("/galleries/:id/photos", async (req: Request, res: Response) => {
  const params = z.object({ id: z.uuid() }).parse(req.params);
  const photos = await listPhotos(req.actor, params.id);
  res.json({
    photos: photos.map((p) => ({
      ...p,
      thumbUrl: `/api/photos/${p.id}/file${signPhotoUrl(p.id, "thumb", 3600_000)}`,
      previewUrl: `/api/photos/${p.id}/file${signPhotoUrl(p.id, "preview", 3600_000)}`,
    })),
  });
});

router.post(
  "/galleries/:id/photos",
  upload.array("photos"),
  async (req: Request, res: Response) => {
    const params = z.object({ id: z.uuid() }).parse(req.params);
    const files = req.files as Express.Multer.File[] | undefined;
    if (!files?.length) {
      throw new AppError(400, "VALIDATION", "No files uploaded");
    }
    let addedPhotos = await addPhotos(req.actor, params.id, files);
    res.status(201).json({ addedPhotos });
  },
);

router.patch(
  "/galleries/:id/photos/order",
  async (req: Request, res: Response) => {
    const params = z.object({ id: z.uuid() }).parse(req.params);
    const { photoIds } = z
      .object({
        photoIds: z.array(z.uuid()).min(1),
      })
      .parse(req.body);

    await reorderPhotos(req.actor, params.id, photoIds);
    res.status(204).end();
  },
);
router.delete("/galleries/:id/photos", async (req: Request, res: Response) => {
  const params = z.object({ id: z.uuid() }).parse(req.params);
  const { photoIds } = z
    .object({
      photoIds: z.array(z.uuid()).min(1),
    })
    .parse(req.body);

  await deletePhotos(req.actor, photoIds, params.id);
  res.status(204).end();
});

router.get("/photos/:id/file", async (req: Request, res: Response) => {
  const params = z.object({ id: z.uuid() }).parse(req.params);

  const { variant, exp, sig } = z
    .object({
      variant: z.enum(["thumb", "preview", "original"]),
      exp: z.string(),
      sig: z.string(),
    })
    .parse(req.query);
  if (!verifyPhotoUrl(params.id, variant, exp, sig)) {
    throw new AppError(403, "FORBIDDEN", "Invalid or expired link");
  }
  const buffer = await getPhotoFile(req.actor, params.id, variant);
  res.set("Cache-Control", "private, max-age=300");
  res.type("image/jpeg").send(buffer);
});

export default router;
