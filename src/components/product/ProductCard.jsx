import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import ImagePlaceholder from "../ui/ImagePlaceholder";
import DemoBadge from "../ui/DemoBadge";
import PriceTag from "./PriceTag";
import WishlistButton from "./WishlistButton";
import { CATEGORIES } from "../../config/brand";
import { buildWhatsAppLink } from "../../utils/whatsapp";

export default function ProductCard({ product }) {
  const categoryName = CATEGORIES.find((c) => c.slug === product.category)?.name ?? "";

  const enquiryLink = buildWhatsAppLink(
    `Hello Khoobsurat Fashion, I would like to enquire about: ${product.name}${categoryName ? ` (${categoryName})` : ""}.`
  );

  return (
    <article className="group">
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-beige">
          <Link to={`/product/${product.id}`} aria-label={product.name} className="block h-full w-full">
          <div className="relative h-full w-full">
            <div className="h-full w-full transition duration-700 group-hover:scale-105">
              <ImagePlaceholder src={product.images?.[0]} alt={product.name} tone={product.tone} />
            </div>
            {product.images?.[1] && (
              <div className="absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100">
                <ImagePlaceholder src={product.images[1]} alt="" tone={product.tone} />
              </div>
            )}
          </div>
        </Link>

        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {product.isNew && (
            <span className="rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">New</span>
          )}
          {product.isDemo && <DemoBadge />}
        </div>

        <WishlistButton productId={product.id} className="absolute right-3 top-3" />
      </div>

      <div className="mt-3 space-y-1">
        <p className="text-xs uppercase tracking-widest text-gold">{categoryName}</p>
        <h3 className="font-heading text-base leading-snug sm:text-lg">
          <Link to={`/product/${product.id}`} className="hover:text-gold">{product.name}</Link>
        </h3>
        <PriceTag price={product.price} originalPrice={product.originalPrice} isDemo={product.isDemo} />
        <a
          href={enquiryLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-brown underline-offset-4 hover:text-gold hover:underline"
        >
          <MessageCircle size={15} /> Enquire on WhatsApp
        </a>
      </div>
    </article>
  );
}