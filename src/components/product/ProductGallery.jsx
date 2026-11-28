import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ImagePlaceholder from "../ui/ImagePlaceholder";

export default function ProductGallery({ images = [], tone, name }) {
  // Real images nahi hain to 4 placeholder views dikhte hain
  const slides = images.length
    ? images.map((src) => ({ src }))
    : [0, 1, 2, 3].map((variant) => ({ src: null, variant }));

  const [active, setActive] = useState(0);
  const go = (dir) => setActive((i) => (i + dir + slides.length) % slides.length);

  return (
    <div>
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-beige">
        <ImagePlaceholder
          src={slides[active].src}
          variant={slides[active].variant}
          tone={tone}
          alt={`${name} - view ${active + 1}`}
        />
        {slides.length > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous image" className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-cream/90 shadow hover:text-gold">
              <ChevronLeft size={20} />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next image" className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-cream/90 shadow hover:text-gold">
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>

      {slides.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {slides.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1}`}
              aria-current={active === i}
              className={`aspect-[3/4] overflow-hidden rounded-lg border-2 transition ${
                active === i ? "border-gold" : "border-transparent opacity-80 hover:opacity-100"
              }`}
            >
              <ImagePlaceholder src={s.src} variant={s.variant} tone={tone} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}