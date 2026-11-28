export function formatPrice(value) {
  if (value == null) return "";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function getDiscountPercent(price, originalPrice) {
  if (price == null || originalPrice == null || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

// Jin products ki price nahi hai wo price-sort mein hamesha last mein aate hain.
export function sortProducts(list, sort) {
  const arr = [...list];
  const byPrice = (dir) => (a, b) => {
    if (a.price == null && b.price == null) return 0;
    if (a.price == null) return 1;
    if (b.price == null) return -1;
    return dir * (a.price - b.price);
  };
  switch (sort) {
    case "price-asc":
      return arr.sort(byPrice(1));
    case "price-desc":
      return arr.sort(byPrice(-1));
    case "name-asc":
      return arr.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return arr; // "newest": data jis order mein aaya wahi
  }
}