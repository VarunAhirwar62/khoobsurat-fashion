import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ImagePlaceholder from "../ui/ImagePlaceholder";

// Apni hero photo lagane ke liye: HERO_IMAGE = "/images/hero.jpg"
// (file public/images/hero.jpg mein rakho)
const HERO_IMAGE = null;

export default function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-brown text-cream">
      <svg className="absolute inset-0 h-full w-full opacity-[0.06]" aria-hidden="true">
        <defs>
          <pattern id="hero-motif" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M24 4 L44 24 L24 44 L4 24 Z" fill="none" stroke="#E8DCC8" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hero-motif)" />
      </svg>

      <div className="container-page relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2 lg:py-24">
        <div className="animate-fade-up text-center lg:text-left">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.35em] text-gold">
            Women's Fashion · Bhopal
          </p>
          <h1 className="text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">
            Elegance, woven into <span className="italic text-gold">every thread</span>
          </h1>
          <p className="mx-auto mt-5 max-w-md text-base text-beige lg:mx-0">
            Sarees, kurtis, suits and festive wear. Explore online, or visit our Misrod store for a
            personal experience.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <Link to="/products" className="btn-gold">
              Shop Now <ArrowRight size={16} />
            </Link>
            <Link to="/book-appointment" className="btn-outline-light">
              Book Appointment
            </Link>
          </div>
        </div>

        <div className="mx-auto w-full max-w-sm lg:max-w-md">
          <div className="rounded-t-full border border-gold/60 p-2">
            <div className="h-[380px] overflow-hidden rounded-t-full sm:h-[460px]">
              <ImagePlaceholder
                src={HERO_IMAGE}
                alt="Khoobsurat Fashion featured collection"
                tone={["#E8DCC8", "#B08D57"]}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}