import { MapPin, Phone, MessageCircle, Navigation, Clock, Star } from "lucide-react";
import {
  BRAND,
  FULL_ADDRESS,
  DIRECTIONS_LINK,
  STORE_HOURS,
  GOOGLE_PLACE_LINK,
  GOOGLE_RATING,
} from "../../config/brand";

export default function StoreInfo() {
  return (
    <div className="rounded-xl bg-white p-6">
      <h2 className="text-xl">{BRAND.name}</h2>
      <p className="text-sm text-brown-light">{BRAND.tagline}</p>

      {GOOGLE_RATING && (
        <p className="mt-2 flex items-center gap-1.5 text-sm">
          <Star size={16} className="fill-gold text-gold" />
          <span className="font-semibold">{GOOGLE_RATING.score}</span>
          <span className="text-brown-light">({GOOGLE_RATING.count} Google reviews)</span>
        </p>
      )}

      <ul className="mt-5 space-y-4 text-sm">
        <li className="flex gap-3">
          <MapPin size={18} className="mt-0.5 shrink-0 text-gold" />
          <address className="not-italic">{FULL_ADDRESS}</address>
        </li>
        <li className="flex items-center gap-3">
          <Phone size={18} className="shrink-0 text-gold" />
          <a href={BRAND.telLink} className="hover:text-gold">{BRAND.phoneDisplay}</a>
        </li>
        <li className="flex gap-3">
          <Clock size={18} className="mt-0.5 shrink-0 text-gold" />
          <span>{STORE_HOURS ?? "Please call or message us to confirm store timings."}</span>
        </li>
      </ul>

      <div className="mt-6 grid gap-3">
        <a href={DIRECTIONS_LINK} target="_blank" rel="noopener noreferrer" className="btn-primary">
          <Navigation size={16} /> Get Directions
        </a>
        <a href={BRAND.telLink} className="btn-outline"><Phone size={16} /> Call Us</a>
        <a href={BRAND.whatsappLink} target="_blank" rel="noopener noreferrer" className="btn-outline">
          <MessageCircle size={16} /> WhatsApp
        </a>
        {GOOGLE_PLACE_LINK && (
          <a href={GOOGLE_PLACE_LINK} target="_blank" rel="noopener noreferrer" className="btn-outline">
            <Star size={16} /> See Reviews on Google
          </a>
        )}
      </div>
    </div>
  );
}