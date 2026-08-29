import type { Prisma } from "../generated/prisma/client.js";
import type { Actor } from "../middleware/actor.js";
import { requireRole } from "../helper/actor.helper.js";
import prisma from "../db.js";
type Tx = Prisma.TransactionClient;

export async function logAction(
  tx: Tx,
  entry: {
    actorType: string;
    actorId: string;
    action: string;
    targetType: string;
    targetId: string;
  },
) {
  await tx.auditLog.create({ data: entry });
}
export async function listAuditLog(actor: Actor, cursor?: string, limit = 50) {
  requireRole(actor, "Admin");

  const entries = await prisma.auditLog.findMany({
    take: limit,
    ...(cursor && { skip: 1, cursor: { id: cursor } }),
    orderBy: { createdAt: "desc" },
  });

  const userIds = [...new Set(entries.map((e) => e.actorId))];
  const galleryIds = [
    ...new Set(
      entries.filter((e) => e.targetType === "Gallery").map((e) => e.targetId),
    ),
  ];

  const [users, galleries] = await Promise.all([
    prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, email: true },
    }),
    prisma.gallery.findMany({
      where: { id: { in: galleryIds } },
      select: { id: true, title: true },
    }),
  ]);

  const userMap = new Map(users.map((u) => [u.id, u.email]));
  const galleryMap = new Map(galleries.map((g) => [g.id, g.title]));

  return entries.map((e) => ({
    ...e,
    actorLabel: userMap.get(e.actorId) ?? "deleted user",
    targetLabel:
      e.targetType === "Gallery"
        ? (galleryMap.get(e.targetId) ?? "deleted gallery")
        : null,
  }));
}
export type AuditAction =
  | "gallery.created"
  | "gallery.published"
  | "gallery.deleted"
  | "access.created"
  | "access.revoked"
  | "photo.deleted";
