import type { Actor } from "../middleware/actor.js";
import type { Photo } from "../generated/prisma/client.js";
import { requireStaff, requireRole } from "../helper/actor.helper.js";
import { processUpload } from "../lib/images.js";
import prisma from "../db.js";
import { put, remove } from "./storage.js";
import { AppError } from "../lib/errors.js";
import { logAction } from "./audit.js";
import { get } from "./storage.js";
export async function listPhotos(actor: Actor, galleryId: string) {
  requireStaff(actor);
  const photos = await prisma.photo.findMany({
    where: { galleryId: galleryId },
    orderBy: { position: "asc" },
  });
  return photos;
}

export async function addPhotos(
  actor: Actor,
  galleryId: string,
  files: Express.Multer.File[],
): Promise<Photo[]> {
  const staff = requireRole(actor, "Admin", "Editor");
  const last = await prisma.photo.findFirst({
    where: { galleryId: galleryId },
    orderBy: { position: "desc" },
    select: { position: true },
  });
  const created: Photo[] = [];
  let nextPosition = (last?.position ?? -1) + 1;

  for (const file of files) {
    let id = crypto.randomUUID();
    const { thumb, preview, original } = await processUpload(file.buffer);
    const photo = await prisma.photo.create({
      data: {
        galleryId,
        filename: file.originalname,
        position: nextPosition++,
        storageKey: `${galleryId}/${id}`,
      },
    });
    await put(`${galleryId}/${photo.id}/thumb.jpg`, thumb);
    await put(`${galleryId}/${photo.id}/preview.jpg`, preview);
    await put(`${galleryId}/${photo.id}/original.jpg`, original);

    created.push(photo);
  }
  await prisma.auditLog.create({
    data: {
      actorType: "staff",
      actorId: staff.userId,
      action: "photos.uploaded",
      targetType: "Gallery",
      targetId: galleryId,
    },
  });
  return created;
}
export async function deletePhotos(
  actor: Actor,
  photoIds: string[],
  galleryId: string,
) {
  const staff = requireRole(actor, "Admin", "Editor");
  const photos = await prisma.photo.findMany({
    where: { id: { in: photoIds } },

    select: { id: true, galleryId: true },
  });
  if (photos.length === 0) return;
  if (photos.length !== photoIds.length) {
    throw new AppError(
      400,
      "VALIDATION",
      "Some photos don't belong to this gallery",
    );
  }
  await prisma.$transaction(async (tx) => {
    await tx.photo.deleteMany({
      where: {
        id: { in: photoIds },
        galleryId,
      },
    });
    await logAction(tx, {
      actorType: "staff",
      actorId: staff.userId,
      action: "photo.deleted",
      targetType: "Gallery",
      targetId: photos[0].galleryId,
    });
    for (const p of photos) {
      await remove(`${p.galleryId}/${p.id}`);
    }
  });
}

export async function reorderPhotos(
  actor: Actor,
  galleryId: string,
  photoIds: string[],
) {
  requireRole(actor, "Admin", "Editor");
  let photoCount = await prisma.photo.count({
    where: { id: { in: photoIds }, galleryId },
  });
  let galleryPhotoCount = await prisma.photo.count({ where: { galleryId } });
  if (galleryPhotoCount != photoCount) {
    throw new AppError(400, "FOREIGN IDS", "Ids don't match gallery");
  }
  if (new Set(photoIds).size !== photoIds.length) {
    throw new AppError(400, "VALIDATION", "Duplicate photo ids");
  }
  await prisma.$transaction(
    photoIds.map((id, index) =>
      prisma.photo.update({ where: { id }, data: { position: index } }),
    ),
  );
}
export async function getPhotoFile(
  actor: Actor,
  photoId: string,
  variant: "thumb" | "preview" | "original",
): Promise<Buffer> {
  if (variant === "original") {
    if (actor.type === "anonymous") {
      throw new AppError(403, "FORBIDDEN", "Not allowed");
    }
    if (actor.type === "client" && actor.typeOfLink !== "Downloadable") {
      throw new AppError(
        403,
        "FORBIDDEN",
        "Downloads aren't enabled for this link",
      );
    }
  }
  const photo = await prisma.photo.findUnique({ where: { id: photoId } });
  if (!photo) {
    throw new AppError(404, "NOT_FOUND", "Photo with id not found");
  }
  const key = `${photo.galleryId}/${photoId}/${variant}.jpg`;
  return await get(key);
}
