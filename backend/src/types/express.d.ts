import type { Actor } from "../middleware/actor.js";
declare global {
  namespace Express {
    interface Request {
      actor: Actor;
    }
  }
}
export {};
