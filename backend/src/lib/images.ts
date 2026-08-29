import sharp from "sharp";
function makeWatermark(width: number, height: number) {
  const fontSize = Math.round(Math.min(width, height) / 4);
  const angle = -Math.atan2(height, width) * (180 / Math.PI);

  return Buffer.from(`<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <text x="50%" y="50%"
          text-anchor="middle" dominant-baseline="middle"
          transform="rotate(${angle} ${width / 2} ${height / 2})"
          font-family="sans-serif" font-size="${fontSize}" font-weight="600"
          letter-spacing="${fontSize * 0.15}"
          fill="white" fill-opacity="0.35">Photoshare</text>
  </svg>`);
}

export async function processUpload(buffer: Buffer) {
  const thumb = await sharp(buffer)
    .rotate()
    .resize(400, 400, { fit: "cover" })
    .jpeg({ quality: 70 })
    .toBuffer();

  const resized = await sharp(buffer)
    .rotate()
    .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
    .toBuffer();

  const meta = await sharp(resized).metadata(); // ← after resizing

  const preview = await sharp(resized)
    .composite([
      { input: makeWatermark(meta.width!, meta.height!), gravity: "southeast" },
    ])
    .jpeg({ quality: 80 })
    .toBuffer();

  return { thumb, preview, original: buffer };
}
