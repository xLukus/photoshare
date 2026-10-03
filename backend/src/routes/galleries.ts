import { type Request, type Response, type NextFunction } from "express";
import {
  deleteGallery,
  publishGallery,
  createGallery,
  getGallery,
  listGalleries,
} from "../dataAccessLayer/galleries.js";
import { Router } from "express";
const router = Router();
import { createAccess } from "../dataAccessLayer/acess.js";
import { z } from "zod";
import { AppError } from "../lib/errors.js";
import { listAccess } from "../dataAccessLayer/acess.js";
import { listGallerySelections } from "../dataAccessLayer/selections.js";
//validation for the content coming in for creating a gallery

const createGallerySchema = z.object({
  name: z.string().min(1).max(200),
  shotOn: z.coerce.date(),
});
const createAccessSchema = z.object({
  clientEmail: z.email(),
  expiresInDays: z.number().min(1).max(365).default(30),
  typeOfLink: z.enum(["Visible", "Downloadable"]).default("Visible"),
  canComment: z.boolean().default(true),
  password: z.string().min(4).optional(),
});
//galleries ima vekje od index.ts
router.get("/", async (req: Request, res: Response) => {
  const galleries = await listGalleries(req.actor);
  res.json({ galleries });
});
router.get("/:id", async (req: Request, res: Response) => {
  const params = z.object({ id: z.uuid() }).parse(req.params);
  const gallery = await getGallery(req.actor, params.id);
  if (!gallery) {
    throw new AppError(404, "NOT FOUND", "Gallery not found");
  }
  res.json({ gallery });
});
router.post("/", async (req: Request, res: Response) => {
  const data = createGallerySchema.parse(req.body);
  const gallery = await createGallery(req.actor, data);
  res.status(201).json({ gallery });
});
router.post("/:id/publish", async (req: Request, res: Response) => {
  const params = z.object({ id: z.uuid() }).parse(req.params);
  const gallery = await publishGallery(req.actor, params.id);
  res.status(200).json({ gallery });
});
router.delete("/:id", async (req: Request, res: Response) => {
  const params = z.object({ id: z.uuid() }).parse(req.params);
  await deleteGallery(req.actor, params.id);
  res.status(204).end();
});
router.post("/:id/access", async (req: Request, res: Response) => {
  const { id } = z.object({ id: z.uuid() }).parse(req.params);
  const opts = createAccessSchema.parse(req.body);

  const { link, token } = await createAccess(req.actor, id, opts);

  res.status(201).json({
    link: {
      id: link.id,
      clientEmail: link.clientEmail,
      expiresAt: link.expiresAt,
      typeOfLink: link.typeOfLink,
      canComment: link.canComment,
      linkUrl: `${process.env.APP_URL}/g/${token}`,
    },
  });
});
router.get("/:id/access", async (req: Request, res: Response) => {
  const { id } = z.object({ id: z.uuid() }).parse(req.params);
  const links = await listAccess(req.actor, id);
  res.json({ links });
});
router.get("/:id/selections", async (req: Request, res: Response) => {
  const { id } = z.object({ id: z.uuid() }).parse(req.params);
  const photos = await listGallerySelections(req.actor, id);
  res.json({ photos });
});
export default router;
