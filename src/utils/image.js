// Phone ki badi photo ko upload se pehle chhota karta hai (max 1280 px, ~800 KB, JPEG)
const toBlob = (canvas, type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality));

async function loadSource(file) {
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(file);
    } catch {
      /* neeche Image() se try */
    }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => (URL.revokeObjectURL(url), resolve(img));
    img.onerror = () => (URL.revokeObjectURL(url), reject(new Error("This photo could not be read. Please try another one.")));
    img.src = url;
  });
}

export async function compressImage(file, { maxSide = 1280, maxBytes = 800 * 1024 } = {}) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Only JPG, PNG or WebP photos are allowed.");
  if (file.size > 20 * 1024 * 1024) throw new Error("This photo is too large. Please choose a smaller one.");

  const source = await loadSource(file);
  const w0 = source.naturalWidth || source.width;
  const h0 = source.naturalHeight || source.height;
  const scale = Math.min(1, maxSide / Math.max(w0, h0));

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w0 * scale));
  canvas.height = Math.max(1, Math.round(h0 * scale));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  source.close?.();

  let quality = 0.82;
  let blob = await toBlob(canvas, "image/jpeg", quality);
  while (blob && blob.size > maxBytes && quality > 0.5) {
    quality -= 0.08;
    blob = await toBlob(canvas, "image/jpeg", quality);
  }
  if (!blob || blob.size > 1024 * 1024) throw new Error("Could not prepare this photo. Please try another one.");
  return blob;
}