import { useState } from "react";
import { BadgeCheck, ChevronLeft, ChevronRight } from "lucide-react";
import Modal from "../ui/Modal";
import { StarRating } from "./StarRating";

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" });

export default function ReviewCard({ review }) {
  const [open, setOpen] = useState(null); // photo ka index
  const n = review.images.length;
  const go = (d) => setOpen((i) => (i + d + n) % n);

  return (
    <article className="rounded-xl border border-beige bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StarRating value={review.rating} />
        <span className="text-xs text-brown-light">{dateFormat.format(new Date(review.createdAt))}</span>
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-sm font-medium">
        {review.name}
        <span className="inline-flex items-center gap-1 text-xs font-normal text-green-700"><BadgeCheck size={14} /> Verified purchase</span>
      </p>
      {review.comment && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-brown-light">{review.comment}</p>}

      {n > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {review.images.map((url, i) => (
            <li key={url}>
              <button type="button" onClick={() => setOpen(i)} aria-label={`Open customer photo ${i + 1}`}
                className="h-20 w-16 overflow-hidden rounded-lg border border-beige">
                <img src={url} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Modal open={open !== null} title={`Photo by ${review.name}`} onClose={() => setOpen(null)} wide>
        {open !== null && (
          <div className="relative">
            <img src={review.images[open]} alt={`Customer photo ${open + 1}`} className="mx-auto max-h-[70vh] rounded-lg object-contain" />
            {n > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-cream/90 shadow"><ChevronLeft size={20} /></button>
                <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-cream/90 shadow"><ChevronRight size={20} /></button>
              </>
            )}
          </div>
        )}
      </Modal>
    </article>
  );
}