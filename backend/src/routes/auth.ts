import { Router } from "express";
import { type Request, type Response, type NextFunction } from "express";
import { createUser, findUserByEmail } from "../dataAccessLayer/users.js";
import {
  createSession,
  revokeAllSessions,
  revokeSession,
} from "../dataAccessLayer/sessions.js";
import { AppError } from "../lib/errors.js";
import { verifyPassword } from "../lib/passwords.js";
const router = Router();
router.post(
  "/register",
  async (req: Request, res: Response, next: NextFunction) => {
    let user = await createUser(req.body.email, req.body.password, "Editor");
    const token = await createSession(user.id);
    res.cookie("ps_session", token, {
      httpOnly: true,
      secure: false, // dev only
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
    res.status(201).json({ user });
  },
);
router.post(
  "/login",
  async (req: Request, res: Response, next: NextFunction) => {
    let { email, password } = req.body;
    const existing = await findUserByEmail(email);
    if (!existing) {
      throw new AppError(401, "NOT FOUND", "Invalid email or password");
    }
    if (!(await verifyPassword(existing.passwordHash, password))) {
      throw new AppError(401, "UNAUTHORIZED", "Invalid email or password");
    }
    const token = await createSession(existing.id);
    res.cookie("ps_session", token, {
      httpOnly: true,
      secure: false, // dev only
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
    res.status(200).json({
      user: { id: existing.id, email: existing.email, type: existing.type },
    });
  },
);
router.get("/me", (req: Request, res: Response) => {
  if (req.actor.type !== "staff") {
    throw new AppError(401, "UNAUTHENTICATED", "Not logged in");
  }
  res.json({ actor: req.actor });
});

router.post(
  "/logout",
  async (req: Request, res: Response, next: NextFunction) => {
    if (req.actor.type === "staff") await revokeSession(req.actor.sessionId);
    res.clearCookie("ps_session", {
      path: "/",
      sameSite: "lax",
      httpOnly: true,
    });
    res.status(204).end();
  },
);
router.post("/logout-all", async (req: Request, res: Response) => {
  if (req.actor.type === "staff") {
    await revokeAllSessions(req.actor.userId);
  }
  res.clearCookie("ps_session", { path: "/", sameSite: "lax", httpOnly: true });
  res.status(204).end();
});

export default router;
