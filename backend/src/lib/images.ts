import sharp from "sharp";
function makeWatermark(width: number) {
  const fontSize = Math.round(width / 25);
  return Buffer.from(`<svg width="${width}" height="${fontSize * 2}">
    <text x="20" y="${fontSize}" font-family="sans-serif" font-size="${fontSize}"
          fill="white" fill-opacity="0.4">Envision Studio</text>
  </svg>`);
}

export async function processUpload(buffer: Buffer) {
  const meta = await sharp(buffer).metadata();
  const watermark = makeWatermark(meta.width ?? 1600);
  const thumb = await sharp(buffer)
    .rotate()
    .resize(400, 400, { fit: "cover" })
    .jpeg({ quality: 70 })
    .toBuffer();

  const preview = await sharp(buffer)
    .rotate()
    .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
    .composite([{ input: watermark, gravity: "southeast" }])
    .jpeg({ quality: 80 })
    .toBuffer();

  return { thumb, preview, original: buffer };
}
