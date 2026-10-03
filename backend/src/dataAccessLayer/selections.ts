import type { Actor } from "../middleware/actor.js";
import prisma from "../db.js";
import { AppError } from "../lib/errors.js";
import { requireStaff } from "../helper/actor.helper.js";
export async function setSelections(actor: Actor, photoIds: string[]) {
  if (actor.type !== "client") {
    throw new AppError(403, "FORBIDDEN", "Only clients can select photos");
  }

  if (new Set(photoIds).size !== photoIds.length) {
    throw new AppError(400, "VALIDATION", "Duplicate photo ids");
  }

  if (photoIds.length > 0) {
    const valid = await prisma.photo.count({
      where: { id: { in: photoIds }, galleryId: actor.galleryId },
    });

    if (valid !== photoIds.length) {
      throw new AppError(
        404,
        "NOT_FOUND",
        "Some photos aren't in this gallery",
      );
    }
  }

  await prisma.$transaction([
    prisma.selection.deleteMany({ where: { linkId: actor.accessId } }),
    prisma.selection.createMany({
      data: photoIds.map((photoId) => ({ photoId, linkId: actor.accessId })),
    }),
  ]);

  return { count: photoIds.length };
}
export async function listSelections(actor: Actor) {
  if (actor.type !== "client") {
    throw new AppError(
      403,
      "FORBIDDEN",
      "Only clients can view their selections",
    );
  }

  const selections = await prisma.selection.findMany({
    where: { linkId: actor.accessId },
    select: { photoId: true },
  });

  return selections.map((s) => s.photoId);
}
export async function listGallerySelections(actor: Actor, galleryId: string) {
  requireStaff(actor);

  const selections = await prisma.selection.findMany({
    where: { link: { belongsToId: galleryId } },
    select: {
      photo: { select: { id: true, filename: true, position: true } },
    },
    orderBy: { photo: { position: "asc" } },
  });

  return selections.map((s) => s.photo);
}
