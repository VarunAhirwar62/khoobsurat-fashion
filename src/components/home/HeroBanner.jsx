import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import ImagePlaceholder from "../ui/ImagePlaceholder";
import { HERO_SLIDES } from "../../config/siteImages";

export default function HeroBanner() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = HERO_SLIDES.length;
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const go = useCallback((dir) => setIndex((i) => (i + dir + count) % count), [count]);

  // 6 second mein apne aap badalta hai. Hover/focus par ya "reduce motion" setting par ruk jata hai.
  useEffect(() => {
    if (paused || reduceMotion || count < 2) return;
    const id = setInterval(() => go(1), 6000);
    return () => clearInterval(id);
  }, [paused, reduceMotion, count, go]);

  return (
    <section
      className="relative overflow-hidden bg-brown text-cream"
      aria-roledescription="carousel"
      aria-label="Featured collections"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative h-[460px] sm:h-[520px] lg:h-[600px]">
        {HERO_SLIDES.map((s, i) => {
          const active = i === index;
          return (
            <div
              key={s.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={!active}
              className={`absolute inset-0 transition-opacity duration-700 ${active ? "opacity-100" : "pointer-events-none opacity-0"}`}
            >
              <div className="absolute inset-0">
                <ImagePlaceholder src={s.image} alt="" tone={s.tone} focus={s.focus} priority={i === 0} />
              </div>
              {/* Text padhne layak banane ke liye overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-brown/85 via-brown/30 to-transparent sm:bg-gradient-to-r sm:from-brown/80 sm:via-brown/35 sm:to-transparent" />

              <div className="container-page relative flex h-full items-end pb-16 sm:items-center sm:pb-0">
                <div className={`max-w-lg ${active ? "animate-fade-up" : ""}`}>
                  <p className="mb-3 text-xs font-medium uppercase tracking-[0.35em] text-gold">{s.eyebrow}</p>
                  <h2 className="text-3xl font-semibold leading-tight sm:text-5xl">{s.title}</h2>
                  <p className="mt-3 text-sm text-beige sm:text-base">{s.text}</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link to={s.cta.to} tabIndex={active ? 0 : -1} className="btn-gold">
                      {s.cta.label} <ArrowRight size={16} />
                    </Link>
                    <Link to="/products" tabIndex={active ? 0 : -1} className="btn-outline-light">Shop All</Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {count > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous slide"
              className="absolute left-4 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-cream/80 text-brown shadow transition hover:bg-cream sm:flex">
              <ChevronLeft size={22} />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next slide"
              className="absolute right-4 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-cream/80 text-brown shadow transition hover:bg-cream sm:flex">
              <ChevronRight size={22} />
            </button>
            <div className="absolute inset-x-0 bottom-5 flex justify-center gap-2">
              {HERO_SLIDES.map((s, i) => (
                <button key={s.id} type="button" onClick={() => setIndex(i)} aria-label={`Go to slide ${i + 1}`} aria-current={i === index}
                  className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-gold" : "w-2 bg-cream/60 hover:bg-cream"}`} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}