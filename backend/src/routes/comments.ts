import { Router, type Request, type Response } from "express";
import { z } from "zod";
import {
  listComments,
  addComment,
  deleteComment,
} from "../dataAccessLayer/comments.js";

const router = Router();

router.get("/photos/:id/comments", async (req: Request, res: Response) => {
  const { id } = z.object({ id: z.uuid() }).parse(req.params);
  const comments = await listComments(req.actor, id);
  res.json({ comments });
});

router.post("/photos/:id/comments", async (req: Request, res: Response) => {
  const { id } = z.object({ id: z.uuid() }).parse(req.params);
  const { message, parentId } = z
    .object({
      message: z.string().trim().min(1).max(2000),
      parentId: z.uuid().optional(),
    })
    .parse(req.body);

  const comment = await addComment(req.actor, id, message, parentId);
  res.status(201).json({ comment });
});

router.delete("/comments/:id", async (req: Request, res: Response) => {
  const { id } = z.object({ id: z.uuid() }).parse(req.params);
  await deleteComment(req.actor, id);
  res.status(204).end();
});

export default router;
