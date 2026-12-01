import { useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { deleteReviewImage, submitReview, uploadReviewImage } from "../../services/reviewService";
import FormField, { inputClass } from "../ui/FormField";
import { RatingInput } from "./StarRating";

const MAX_IMAGES = 3;

export default function ReviewForm({ product, onSubmitted, onCancel }) {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [images, setImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const addFiles = async (e) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    if (images.length + files.length > MAX_IMAGES) {
      setServerError(`You can add up to ${MAX_IMAGES} photos.`);
      return;
    }
    setUploading(true);
    setServerError("");
    const added = [];
    try {
      for (const f of files) added.push(await uploadReviewImage(user.id, f));
    } catch (err) {
      setServerError(err.message);
    } finally {
      if (added.length) setImages((prev) => [...prev, ...added]);
      setUploading(false);
    }
  };

  const removeImage = (url) => {
    setImages((prev) => prev.filter((u) => u !== url));
    deleteReviewImage(url).catch(() => {});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    const found = {};
    if (rating < 1) found.rating = "Please choose a star rating.";
    const c = comment.trim();
    if (c && (c.length < 5 || c.length > 1000)) found.comment = "Your comment should be 5 to 1000 characters.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await submitReview({ productId: product.id, rating, comment, images });
      onSubmitted();
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-xl border border-beige bg-white p-5">
      <h3 className="text-lg">Review {product.name}</h3>

      <div>
        <p className="mb-1 text-sm font-medium">Your rating <span className="text-red-700">*</span></p>
        <RatingInput value={rating} onChange={(v) => (setRating(v), setErrors((p) => ({ ...p, rating: undefined })))} error={errors.rating} />
      </div>

      <FormField id="review-comment" label="Your review (optional)" error={errors.comment}
        hint="How was the fit, fabric and colour? Was it as shown in the photos?">
        <textarea id="review-comment" rows={4} maxLength={1000} value={comment}
          onChange={(e) => (setComment(e.target.value), setErrors((p) => ({ ...p, comment: undefined })))}
          className={inputClass(errors.comment)} />
      </FormField>

      <div>
        <p className="mb-2 text-sm font-medium">Photos (optional, up to {MAX_IMAGES})</p>
        {images.length > 0 && (
          <ul className="mb-3 flex flex-wrap gap-2">
            {images.map((url) => (
              <li key={url} className="relative h-24 w-20 overflow-hidden rounded-lg border border-beige">
                <img src={url} alt="Your uploaded photo" className="h-full w-full object-cover" />
                <button type="button" onClick={() => removeImage(url)} aria-label="Remove photo"
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-cream/90 text-red-700 shadow"><Trash2 size={13} /></button>
              </li>
            ))}
          </ul>
        )}
        {images.length < MAX_IMAGES && (
          <label className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-beige-dark px-4 py-3 text-sm ${uploading ? "opacity-60" : "hover:border-gold"}`}>
            <ImagePlus size={18} /> {uploading ? "Uploading..." : "Add photos"}
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={uploading} onChange={addFiles} className="sr-only" />
          </label>
        )}
        <p className="mt-2 text-xs text-brown-light">
          Share only photos of the product you received. Please do not include other people, children's faces, phone numbers or addresses.
        </p>
      </div>

      <p className="text-xs text-brown-light">
        Your review is shown publicly with your first name and last initial, after we approve it.
      </p>

      {serverError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{serverError}</p>}

      <div className="flex gap-3">
        <button type="submit" disabled={saving || uploading} className="btn-primary px-6 py-2.5 disabled:opacity-50">
          {saving ? "Submitting..." : "Submit Review"}
        </button>
        <button type="button" onClick={onCancel} disabled={saving} className="btn-outline px-6 py-2.5">Cancel</button>
      </div>
    </form>
  );
}
