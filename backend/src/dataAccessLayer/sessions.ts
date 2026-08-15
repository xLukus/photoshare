import prisma from "../db.js";
import { mintToken, hashToken } from "../lib/tokens.js";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export async function createSession(userId: string) {
  const token = mintToken();
  await prisma.session.create({
    data: {
      tokenHash: hashToken(token),
      userId,
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    },
  });
  return token;
}
export async function resolveSession(rawToken: string) {
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(rawToken) },
    include: { user: { select: { id: true, email: true, type: true } } },
  });
  if (!session) {
    return null;
  }
  if (session.revokedAt) return null;
  if (session?.expiresAt < new Date()) return null;
  const halfLife = session.expiresAt.getTime() - SESSION_TTL_MS / 2;
  if (Date.now() > halfLife) {
    await prisma.session.update({
      where: { id: session.id },
      data: { expiresAt: new Date(Date.now() + SESSION_TTL_MS) },
    });
  }
  return { user: session.user, sessionId: session.id };
}
export async function revokeSession(sessionId: string) {
  await prisma.session.update({
    where: { id: sessionId },
    data: { revokedAt: new Date() },
  });
}
export async function revokeAllSessions(userId: string) {
  await prisma.session.updateMany({
    where: { userId: userId },
    data: {
      revokedAt: new Date(),
    },
  });
}
