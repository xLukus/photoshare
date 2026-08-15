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
import { any, string, z } from "zod";
import { AppError } from "../lib/errors.js";

//validation for the content coming in for creating a gallery

const createGallerySchema = z.object({
  name: z.string().min(1).max(200),
  shotOn: z.coerce.date(),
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

export default router;
