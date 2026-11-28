import { formatPrice, getDiscountPercent } from "../../utils/pricing";

export default function PriceTag({ price, originalPrice, isDemo = false, large = false }) {
  if (price == null) {
    return <p className={large ? "text-base text-brown-light" : "text-sm text-brown-light"}>Price on enquiry</p>;
  }

  const off = getDiscountPercent(price, originalPrice);

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className={`font-semibold ${large ? "text-2xl" : "text-base"}`}>{formatPrice(price)}</span>
      {off > 0 && (
        <>
          <span className={`text-brown-light line-through ${large ? "text-base" : "text-sm"}`}>
            {formatPrice(originalPrice)}
          </span>
          <span className="rounded bg-gold/15 px-1.5 py-0.5 text-xs font-semibold text-gold">{off}% OFF</span>
        </>
      )}
      {isDemo && <span className="text-[10px] uppercase tracking-wider text-brown-light">Sample price</span>}
    </div>
  );
}