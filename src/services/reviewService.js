import { supabase } from "../config/supabaseClient";
import { compressImage } from "../utils/image";
import { uuid } from "../utils/uuid";

export class ReviewError extends Error {}

const BUCKET = "review-images";
const mapReview = (r) => ({
  id: r.id,
  rating: r.rating,
  comment: r.comment,
  images: r.images ?? [],
  name: r.reviewer_name,
  createdAt: r.created_at,
});

/* ---------- Public ---------- */
export async function getReviewStats(productId) {
  const { data, error } = await supabase
    .from("product_review_stats")
    .select("*")
    .eq("product_id", productId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return { count: 0, average: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } };
  return {
    count: data.review_count,
    average: Number(data.average_rating),
    distribution: { 1: data.r1, 2: data.r2, 3: data.r3, 4: data.r4, 5: data.r5 },
  };
}

export async function listReviews(productId, { limit = 8, offset = 0 } = {}) {
  const { data, error } = await supabase
    .from("product_reviews_public")
    .select("id, rating, comment, images, reviewer_name, created_at")
    .eq("product_id", productId)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) throw error;
  return data.map(mapReview);
}

export async function getEligibility(productId) {
  const { data, error } = await supabase.rpc("get_review_eligibility", { p_product_id: productId });
  if (error || !data) return { canReview: false, reason: "error" };
  return { canReview: Boolean(data.can_review), reason: data.reason ?? null, status: data.status ?? null };
}

/* ---------- Customer ---------- */
export async function uploadReviewImage(userId, file) {
  const blob = await compressImage(file);
  const path = `${userId}/${uuid()}.jpg`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
    contentType: "image/jpeg",
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw new ReviewError("Could not upload the photo. Please try again.");
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function deleteReviewImage(publicUrl) {
  const marker = `/object/public/${BUCKET}/`;
  const i = publicUrl.indexOf(marker);
  if (i === -1) return;
  await supabase.storage.from(BUCKET).remove([publicUrl.slice(i + marker.length)]);
}

export async function submitReview({ productId, rating, comment, images }) {
  const { error } = await supabase.rpc("submit_review", {
    p_product_id: productId,
    p_rating: rating,
    p_comment: comment.trim() || null,
    p_images: images,
  });
  if (error) {
    if (error.code === "P0001") throw new ReviewError(error.message);
    throw new ReviewError("Could not submit your review. Please try again.");
  }
}

/* ---------- Admin ---------- */
export async function listAdminReviews({ status = "", page = 1, pageSize = 15 }) {
  const from = (page - 1) * pageSize;
  let q = supabase
    .from("reviews")
    .select("id, rating, comment, images, reviewer_name, status, created_at, products ( name ), orders ( order_number )", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);
  if (status) q = q.eq("status", status);
  const { data, error, count } = await q;
  if (error) throw new ReviewError("Could not load reviews.");
  return {
    total: count ?? 0,
    reviews: data.map((r) => ({
      ...mapReview(r),
      status: r.status,
      productName: r.products?.name ?? "(deleted product)",
      orderNumber: r.orders?.order_number ?? "",
    })),
  };
}

export async function getPendingReviewCount() {
  const { count } = await supabase.from("reviews").select("id", { count: "exact", head: true }).eq("status", "pending");
  return count ?? 0;
}

export async function setReviewStatus(id, status) {
  const { error } = await supabase.rpc("admin_set_review_status", { p_id: id, p_status: status });
  if (error) throw new ReviewError(error.code === "P0001" ? error.message : "Could not update the review.");
}

export async function deleteReviewAdmin(id) {
  const { data, error } = await supabase.rpc("admin_delete_review", { p_id: id });
  if (error) throw new ReviewError(error.code === "P0001" ? error.message : "Could not delete the review.");
  await Promise.all((data ?? []).map((url) => deleteReviewImage(url).catch(() => {})));
}