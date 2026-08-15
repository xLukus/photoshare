import prisma from "../db.js";
import type { UserType } from "../generated/prisma/enums.js";
import { hashPassword, verifyPassword } from "../lib/passwords.js";
import { AppError } from "../lib/errors.js";
export async function createUser(
  email: string,
  password: string,
  type: UserType,
) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError(409, "CONFLICT", "Email already registered");
  }
  const user = await prisma.user.create({
    data: { email, passwordHash: await hashPassword(password), type },
    select: { id: true, email: true, type: true },
  });

  return user;
}
export async function findUserByEmail(email: string) {
  return await prisma.user.findUnique({ where: { email } });
}
