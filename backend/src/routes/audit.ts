import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { listAuditLog } from "../dataAccessLayer/audit.js";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  const { cursor, limit } = z
    .object({
      cursor: z.uuid().optional(),
      limit: z.coerce.number().min(1).max(100).default(50),
    })
    .parse(req.query);

  const entries = await listAuditLog(req.actor, cursor, limit);

  res.json({
    entries,
    nextCursor: entries.length === limit ? entries.at(-1)?.id : null,
  });
});

export default router;
