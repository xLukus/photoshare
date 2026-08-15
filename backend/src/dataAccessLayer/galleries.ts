import prisma from "../db.js";
import type { Actor } from "../middleware/actor.js";
import { AppError } from "../lib/errors.js";
import { requireRole, requireStaff } from "../helper/actor.helper.js";
import { logAction } from "./audit.js";
export function listGalleries(actor: Actor) {
  actor = requireStaff(actor);
  return prisma.gallery.findMany({
    where: { createdById: actor.userId },
    orderBy: { shotOn: "desc" },
  });
}

export async function getGallery(actor: Actor, id: string) {
  actor = requireRole(actor, "Admin", "Editor");
  const gallery = await prisma.gallery.findFirst({
    where: { id, createdById: actor.userId },
  });
  return gallery;
}

export async function createGallery(
  actor: Actor,
  data: { name: string; shotOn: Date },
) {
  const staff = requireRole(actor, "Admin", "Editor");
  //   if (!data.name || !data.shotOn) {
  //     throw new AppError(400, "VALIDATION", "Name and date are required");
  //   }
  //   if (data.shotOn > new Date()) {
  //     throw new AppError(400, "VALIDATION", "Can't be shot on in the future");
  //   }
  return prisma.$transaction(async (tx) => {
    let gallery = await tx.gallery.create({
      data: {
        createdById: staff.userId,
        title: data.name,
        shotOn: data.shotOn,
      },
    });
    await logAction(tx, {
      actorType: "staff",
      actorId: staff.userId,
      action: "gallery.created",
      targetType: "Gallery",
      targetId: gallery.id,
    });
    return gallery;
  });
}
export async function publishGallery(actor: Actor, id: string) {
  const staff = requireRole(actor, "Admin", "Editor");
  return prisma.$transaction(async (tx) => {
    const gallery = await tx.gallery.update({
      where: { id },
      data: { publishedAt: new Date() },
    });

    await logAction(tx, {
      actorType: "staff",
      actorId: staff.userId,
      action: "gallery.published",
      targetType: "Gallery",
      targetId: id,
    });

    return gallery;
  });
}
export async function deleteGallery(actor: Actor, id: string) {
  const staff = requireRole(actor, "Admin");
  return prisma.$transaction(async (tx) => {
    await logAction(tx, {
      actorType: "staff",
      actorId: staff.userId,
      action: "gallery.deleted",
      targetType: "Gallery",
      targetId: id,
    });
    let gallery = await tx.gallery.delete({
      where: { id },
    });

    return gallery;
  });
}
