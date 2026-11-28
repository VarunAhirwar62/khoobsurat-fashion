import { Heart } from "lucide-react";
import { useWishlist } from "../../context/WishlistContext";

// variant="icon": gol chhota button (card par). variant="full": text wala button (detail page).
export default function WishlistButton({ productId, variant = "icon", className = "" }) {
  const { has, toggle } = useWishlist();
  const liked = has(productId);

  if (variant === "full") {
    return (
      <button type="button" onClick={() => toggle(productId)} className={`btn-outline ${className}`}>
        <Heart size={16} className={liked ? "fill-gold text-gold" : ""} />
        {liked ? "In Wishlist" : "Add to Wishlist"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggle(productId)}
      aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={liked}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-cream/90 text-brown shadow transition hover:text-gold ${className}`}
    >
      <Heart size={17} className={liked ? "fill-gold text-gold" : ""} />
    </button>
  );
}