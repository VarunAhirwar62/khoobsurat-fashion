import { useState } from "react";
import { ImagePlus, Trash2, Star } from "lucide-react";
import { uploadProductImage } from "../../services/storageService";

const MAX = 8;

export default function ImageUploader({ images, onChange, onRemove }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    if (images.length + files.length > MAX) {
      setError(`You can add up to ${MAX} images.`);
      return;
    }
    setBusy(true);
    setError("");
    const added = [];
    try {
      for (const file of files) added.push(await uploadProductImage(file));
    } catch (err) {
      setError(err.message);
    } finally {
      if (added.length) onChange([...images, ...added]);
      setBusy(false);
    }
  };

  const makeMain = (url) => onChange([url, ...images.filter((u) => u !== url)]);

  return (
    <div>
      {images.length > 0 && (
        <ul className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((url, i) => (
            <li key={url} className="overflow-hidden rounded-lg border border-beige bg-white">
              <div className="relative aspect-[3/4]">
                <img src={url} alt={`Product image ${i + 1}`} className="h-full w-full object-cover" />
                {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-gold px-2 py-0.5 text-[10px] font-semibold text-white">Main</span>}
              </div>
              <div className="flex justify-between p-2">
                <button type="button" onClick={() => makeMain(url)} disabled={i === 0} aria-label="Make main image" className="p-1 text-brown-light hover:text-gold disabled:opacity-30">
                  <Star size={16} />
                </button>
                <button type="button" onClick={() => onRemove(url)} aria-label="Remove image" className="p-1 text-brown-light hover:text-red-700">
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <label className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-beige-dark bg-white px-4 py-6 text-sm ${busy ? "opacity-60" : "hover:border-gold"}`}>
        <ImagePlus size={18} />
        {busy ? "Uploading..." : "Add images (JPG, PNG or WebP, up to 2 MB each)"}
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy || images.length >= MAX} onChange={handleFiles} className="sr-only" />
      </label>
      <p className="mt-2 text-xs text-brown-light">The first image is the main photo. Best size: portrait (3:4).</p>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}