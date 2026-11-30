import { useState } from "react";
import { Link } from "react-router-dom";

// Asli logo image: public/images/logo/ mein.
// Image load na ho to purana text logo dikhta hai (site kabhi blank nahi hoti).
const LOGO_SRC = {
  dark: "/images/logo/logo-horizontal.png", // cream background ke liye
  light: "/images/logo/logo-horizontal-light.png", // dark background ke liye (footer)
};

function Diamond({ className = "" }) {
  return (
    <svg viewBox="0 0 10 10" className={`h-2 w-2 ${className}`} aria-hidden="true">
      <path d="M5 0 L10 5 L5 10 L0 5 Z" fill="currentColor" />
    </svg>
  );
}

function TextLogo({ light }) {
  const main = light ? "text-cream" : "text-brown";
  const sub = light ? "text-beige" : "text-brown-light";
  return (
    <span className="inline-flex flex-col items-center leading-none">
      <span className={`font-heading text-2xl font-semibold tracking-wide sm:text-3xl ${main}`}>
        Khoob<span className="italic text-gold">surat</span>
      </span>
      <span className="mt-1.5 flex items-center gap-2 text-gold">
        <span className="h-px w-5 bg-gold sm:w-8" />
        <Diamond />
        <span className={`text-[9px] font-medium uppercase tracking-[0.4em] sm:text-[10px] ${sub}`}>Fashion</span>
        <Diamond />
        <span className="h-px w-5 bg-gold sm:w-8" />
      </span>
    </span>
  );
}

export default function Logo({ light = false, className = "", imgClassName = "h-9 sm:h-12 lg:h-14" }) {
  const [failed, setFailed] = useState(false);

  return (
    <Link to="/" aria-label="Khoobsurat Fashion - Home" className={`inline-flex items-center ${className}`}>
      {failed ? (
        <TextLogo light={light} />
      ) : (
        <img
          src={light ? LOGO_SRC.light : LOGO_SRC.dark}
          alt="Khoobsurat Fashion"
          width="1076"
          height="233"
          onError={() => setFailed(true)}
          className={`w-auto ${imgClassName}`}
        />
      )}
    </Link>
  );
}