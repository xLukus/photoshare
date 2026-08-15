import type { Request, Response, NextFunction } from "express";
import { resolveSession } from "../dataAccessLayer/sessions.js";
import type { UserType } from "../generated/prisma/client.js";
export async function resolveActor(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const token = req.cookies?.ps_session;

  if (typeof token === "string" && token.length > 0) {
    const session = await resolveSession(token);
    if (session) {
      req.actor = {
        type: "staff",
        userId: session.user.id,
        email: session.user.email, // ← this line
        sessionId: session.sessionId,
        userType: session.user.type,
      };
      return next();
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
  | { type: "anonymous" };
