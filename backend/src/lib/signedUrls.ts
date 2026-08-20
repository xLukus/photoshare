import crypto from "node:crypto";
export function signPhotoUrl(
  photoId: string,
  variant: string,
  ttlMs: number,
): string {
  let exp = Date.now() + ttlMs;
  const payload = `${photoId}:${variant}:${exp}`;
  const sig = crypto
    .createHmac("sha256", process.env.SIGNED_URL_SECRET!)
    .update(payload)
    .digest("hex");
  return `?variant=${variant}&exp=${exp}&sig=${sig}`;
}
export function verifyPhotoUrl(
  photoId: string,
  variant: string,
  exp: string,
  sig: string,
): boolean {
  if (Number(exp) < Date.now()) return false;
  const payload = `${photoId}:${variant}:${exp}`;
  const expectedSig = crypto
    .createHmac("sha256", process.env.SIGNED_URL_SECRET!)
    .update(payload)
    .digest("hex");
  const expected = Buffer.from(expectedSig, "hex");
  const received = Buffer.from(sig, "hex");

  if (expected.length !== received.length) return false;
  return crypto.timingSafeEqual(expected, received);
}
