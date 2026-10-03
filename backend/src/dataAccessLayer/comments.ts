import type { Actor } from "../middleware/actor.js";
import { AppError } from "../lib/errors.js";
import prisma from "../db.js";
export async function addComment(
  actor: Actor,
  photoId: string,
  message: string,
  parentId?: string,
) {
  if (actor.type === "anonymous") {
    throw new AppError(401, "UNAUTHENTICATED", "Not signed in");
  }

  if (parentId) {
    const parent = await prisma.comment.findFirst({
      where: { id: parentId, photoId },
    });
    if (!parent) {
      throw new AppError(404, "NOT_FOUND", "Parent comment not found");
    }
  }

  if (actor.type === "staff") {
    const photo = await prisma.photo.findUnique({ where: { id: photoId } });
    if (!photo) {
      throw new AppError(
        404,
        "NOT_FOUND",
        "The photo you tried to comment on doesn't exist",
      );
    }

    return prisma.comment.create({
      data: {
        photoId,
        authorUserId: actor.userId,
        parentId,
        message,
      },
    });
  }

  if (!actor.canComment) {
    throw new AppError(403, "FORBIDDEN", "You can't comment on this photo");
  }

  const photo = await prisma.photo.findFirst({
    where: { galleryId: actor.galleryId, id: photoId },
  });
  if (!photo) {
    throw new AppError(404, "NOT_FOUND", "Photo doesn't exist");
  }

  return prisma.comment.create({
    data: {
      photoId,
      authorLinkId: actor.accessId,
      parentId,
      message,
    },
  });
}
export async function listComments(actor: Actor, photoId: string) {
  if (actor.type === "anonymous") {
    throw new AppError(401, "UNAUTHENTICATED", "Not signed in");
  }
  const photo = await prisma.photo.findFirst({
    where: {
      id: photoId,
      ...(actor.type === "client" ? { galleryId: actor.galleryId } : {}),
    },
  });
  if (!photo) throw new AppError(404, "NOT_FOUND", "Photo not found");
  const comments = await prisma.comment.findMany({
    where: { photoId },
    orderBy: { createdAt: "asc" },
    include: {
      authorUser: { select: { email: true, type: true } },
      authorLink: { select: { clientEmail: true } },
    },
  });
  return comments.map((c) => ({
    id: c.id,
    message: c.message,
    createdAt: c.createdAt,
    parentId: c.parentId,
    authorType: c.authorUser ? ("staff" as const) : ("client" as const),
    authorLabel: c.authorUser?.email ?? c.authorLink?.clientEmail ?? "Unknown",
  }));
}
export async function deleteComment(actor: Actor, commentId: string) {
  if (actor.type === "anonymous") {
    throw new AppError(401, "UNAUTHENTICATED", "Not signed in");
  }
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    include: { photo: { select: { galleryId: true } } },
  });
  if (!comment) {
    throw new AppError(404, "NOT_FOUND", "Comment not found");
  }
  if (actor.type === "client") {
    if (comment.authorLinkId !== actor.accessId) {
      throw new AppError(404, "NOT_FOUND", "Comment not found");
    }
    if (comment.photo.galleryId !== actor.galleryId) {
      throw new AppError(404, "NOT_FOUND", "Comment not found");
    }
  } else {
    const isOwn = comment.authorUserId === actor.userId;
    const canModerate =
      actor.userType === "Admin" || actor.userType === "Editor";
    if (!isOwn && !canModerate) {
      throw new AppError(403, "FORBIDDEN", "You can't delete this comment");
    }
  }

  await prisma.comment.delete({ where: { id: commentId } });
}
