import type { Actor } from "../middleware/actor.js";
import { AppError } from "../lib/errors.js";
import type { UserType } from "../generated/prisma/enums.js";
export function requireStaff(actor: Actor) {
  if (actor.type !== "staff")
    throw new AppError(401, "UNAUTHENTICATED", "Not logged in");
  return actor;
}

export function requireRole(actor: Actor, ...allowed: UserType[]) {
  const staff = requireStaff(actor);
  if (!allowed.includes(staff.userType)) {
    throw new AppError(403, "FORBIDDEN", "You dont have permisison");
  }
  return staff;
}
