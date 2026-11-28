import { useMemo } from "react";
import { useCart } from "../context/CartContext";
import { useProducts } from "./useProducts";
import { useShopSettings } from "./useShopSettings";
import { calculateTotals } from "../utils/shipping";

// Cart items ko LIVE product data se refresh karta hai (taaki purani price na dikhe)
// aur subtotal / shipping / total ka display estimate deta hai.
export function useCartTotals() {
  const { items, count } = useCart();
  const { products, loading: productsLoading } = useProducts();
  const { settings, loading: settingsLoading } = useShopSettings();

  return useMemo(() => {
    const live = items.map((i) => {
      const p = products.find((x) => String(x.id) === String(i.productId));
      return p ? { ...i, name: p.name, price: p.price, originalPrice: p.originalPrice } : i;
    });

    const hasUnpriced = live.some((i) => i.price == null);
    const missingProducts =
      !productsLoading && live.some((i) => !products.some((p) => String(p.id) === String(i.productId)));
    const subtotal =
      live.length > 0 && !hasUnpriced ? live.reduce((sum, i) => sum + i.price * i.qty, 0) : null;
    const { shipping, total } = calculateTotals(subtotal, settings);

    return {
      items: live,
      count,
      subtotal,
      shipping,
      total,
      settings,
      loading: productsLoading || settingsLoading,
      hasUnpriced,
      missingProducts,
    };
  }, [items, count, products, productsLoading, settings, settingsLoading]);
}