import type { Request, Response, NextFunction } from "express";
import { resolveSession } from "../dataAccessLayer/sessions.js";
import type { UserType } from "../generated/prisma/client.js";
import type { GalleryLinkType } from "../generated/prisma/enums.js";
import { resolveAccess } from "../dataAccessLayer/acess.js";
export async function resolveActor(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const clientFirst = req.path.startsWith("/api/client");

  if (clientFirst) {
    const clientToken = req.cookies?.ps_client;
    if (typeof clientToken === "string" && clientToken.length > 0) {
      const link = await resolveAccess(clientToken);
      if (link) {
        req.actor = {
          type: "client",
          accessId: link.id,
          galleryId: link.belongsToId,
          typeOfLink: link.typeOfLink,
          canComment: link.canComment,
        };
        return next();
      }
    }
  }

  const token = req.cookies?.ps_session;

  if (typeof token === "string" && token.length > 0) {
    const session = await resolveSession(token);
    if (session) {
      req.actor = {
        type: "staff",
        userId: session.user.id,
        email: session.user.email,
        sessionId: session.sessionId,
        userType: session.user.type,
      };
      return next();
    }
  }

  if (!clientFirst) {
    const clientToken = req.cookies?.ps_client;
    if (typeof clientToken === "string" && clientToken.length > 0) {
      const link = await resolveAccess(clientToken);
      if (link) {
        req.actor = {
          type: "client",
          accessId: link.id,
          galleryId: link.belongsToId,
          typeOfLink: link.typeOfLink,
          canComment: link.canComment,
        };
        return next();
      }
    }
  }

  req.actor = { type: "anonymous" };
  next();
}

export type Actor =
  | {
      type: "staff";
      userId: string;
      email: string;
      sessionId: string;
      userType: UserType;
    }
  | {
      type: "client";
      accessId: string;
      galleryId: string;
      typeOfLink: GalleryLinkType;
      canComment: boolean;
    }
  | { type: "anonymous" };
