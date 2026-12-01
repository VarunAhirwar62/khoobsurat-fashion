import { supabase } from "../config/supabaseClient";
import { uuid } from "../utils/uuid";

const BUCKET = "product-images";
const ALLOWED = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_BYTES = 2 * 1024 * 1024;

// Upload/delete sirf ADMIN kar sakta hai (Storage RLS policy). Admin panel (Step 8) isse use karega.
export async function uploadProductImage(file) {
  if (!supabase) throw new Error("Image storage is not available.");
  const ext = ALLOWED[file.type];
  if (!ext) throw new Error("Only JPG, PNG or WebP images are allowed.");
  if (file.size > MAX_BYTES) throw new Error("Image must be 2 MB or smaller.");

  const path = `products/${uuid()}.${ext}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
  if (error) throw new Error("Could not upload the image. Please try again.");

  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function deleteProductImage(publicUrl) {
  const marker = `/object/public/${BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1 || !supabase) return;
  await supabase.storage.from(BUCKET).remove([publicUrl.slice(idx + marker.length)]);
}