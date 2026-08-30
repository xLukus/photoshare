import { type Request, type Response, type NextFunction } from "express";
import { Router } from "express";
const router = Router();
import { revokeAccess } from "../dataAccessLayer/acess.js";
import { z } from "zod";

router.delete("/:id", async (req: Request, res: Response) => {
  const { id } = z.object({ id: z.uuid() }).parse(req.params);
  await revokeAccess(req.actor, id);
  res.status(204).end();
});
export default router;
