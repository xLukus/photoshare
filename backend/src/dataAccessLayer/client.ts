import { AppError } from "../lib/errors.js";
import prisma from "../db.js";
import type { Actor } from "../middleware/actor.js";

export async function getClientGallery(actor: Actor) {
  if (actor.type !== "client") {
    throw new AppError(401, "UNAUTHENTICATED", "Not a client session");
  }

  const gallery = await prisma.gallery.findFirst({
    where: { id: actor.galleryId, publishedAt: { not: null } },
    select: {
      id: true,
      title: true,
      shotOn: true,
      photos: {
        orderBy: { position: "asc" },
        select: { id: true, filename: true, position: true },
      },
    },
  });

  if (!gallery) throw new AppError(404, "NOT_FOUND", "Gallery not available");

  return gallery;
}
