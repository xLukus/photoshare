import type { Prisma } from "../generated/prisma/client.js";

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
export type AuditAction =
  | "gallery.created"
  | "gallery.published"
  | "gallery.deleted"
  | "access.created"
  | "access.revoked"
  | "photo.deleted";
