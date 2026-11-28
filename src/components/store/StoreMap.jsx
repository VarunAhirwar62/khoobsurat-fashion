import { MAP_EMBED_URL, MAP_LINK } from "../../config/brand";

export default function StoreMap({ className = "" }) {
  return (
    <div className={className}>
      <div className="overflow-hidden rounded-xl border border-beige bg-beige">
        <iframe
          title="Khoobsurat Fashion store location map"
          src={MAP_EMBED_URL}
          className="h-80 w-full sm:h-[26rem]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
      <p className="mt-2 text-xs text-brown-light">
        Map is based on the shop address.{" "}
        <a href={MAP_LINK} target="_blank" rel="noopener noreferrer" className="underline hover:text-gold">
          Open in Google Maps
        </a>
      </p>
    </div>
  );
}