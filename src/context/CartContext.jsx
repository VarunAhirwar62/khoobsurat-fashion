import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "./AuthContext";
import { isSupabaseConfigured } from "../config/supabaseClient";
import { getProducts } from "../services/productService";
import {
  clearServerCart,
  deleteServerCartItem,
  fetchServerCart,
  isUuid,
  toRow,
  upsertServerCart,
} from "../services/cartService";

const CartContext = createContext(null);
const STORAGE_KEY = "kf_cart";
const MAX_QTY = 10;

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

const keyOf = (productId, size, color) => [productId, size || "", color || ""].join("|");

export function CartProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [items, setItems] = useState(loadCart);
  const itemsRef = useRef(items);
  const userRef = useRef(userId);
  const prevUserRef = useRef(null);
  itemsRef.current = items;
  userRef.current = userId;

  // Guest: localStorage. Logged-in: localStorage + database (cart_items).
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items]);

  // Login par local aur server cart merge. Logout par local cart saaf (shared computer safety).
  useEffect(() => {
    const prev = prevUserRef.current;
    prevUserRef.current = userId;

    if (!userId) {
      if (prev) {
        itemsRef.current = [];
        setItems([]);
      }
      return;
    }
    if (!isSupabaseConfigured) return;

    let active = true;
    (async () => {
      try {
        const [serverRows, products] = await Promise.all([fetchServerCart(userId), getProducts()]);

        const merged = new Map();
        serverRows.forEach((r) =>
          merged.set(keyOf(r.product_id, r.size, r.color), {
            productId: r.product_id,
            size: r.size || null,
            color: r.color || null,
            qty: r.qty,
          })
        );
        const localOnly = []; // demo products: sirf local rahenge
        itemsRef.current.forEach((i) => {
          if (!isUuid(i.productId)) {
            localOnly.push(i);
            return;
          }
          const k = keyOf(i.productId, i.size, i.color);
          // max lete hain, jod nahi: warna har login par quantity double hoti
          merged.set(k, {
            productId: i.productId,
            size: i.size,
            color: i.color,
            qty: Math.max(merged.get(k)?.qty ?? 0, i.qty),
          });
        });

        const rows = [...merged.values()].filter((r) =>
          products.some((p) => String(p.id) === String(r.productId))
        );
        await upsertServerCart(rows.map((r) => toRow(userId, r)));

        const rebuilt = rows.map((r) => {
          const p = products.find((x) => String(x.id) === String(r.productId));
          return {
            key: [p.id, r.size, r.color].join("|"),
            productId: p.id,
            name: p.name,
            category: p.category,
            price: p.price,
            originalPrice: p.originalPrice,
            image: p.images?.[0] ?? null,
            tone: p.tone,
            size: r.size,
            color: r.color,
            qty: r.qty,
          };
        });

        if (active) {
          const next = [...localOnly, ...rebuilt];
          itemsRef.current = next;
          setItems(next);
        }
      } catch {
        /* sync fail ho to cart local chalta rahega */
      }
    })();

    return () => {
      active = false;
    };
  }, [userId]);

  const pushRow = useCallback((item) => {
    const uid = userRef.current;
    if (!uid || !isUuid(item.productId)) return;
    upsertServerCart([toRow(uid, item)]).catch(() => {});
  }, []);

  const addItem = useCallback(
    ({ product, size = null, color = null, qty = 1 }) => {
      const key = [product.id, size, color].join("|");
      const current = itemsRef.current;
      const found = current.find((i) => i.key === key);
      const newQty = Math.min((found?.qty ?? 0) + qty, MAX_QTY);

      // Product ka snapshot. Checkout (create_order) server par price dobara nikalta hai.
      const next = found
        ? current.map((i) => (i.key === key ? { ...i, qty: newQty } : i))
        : [
            ...current,
            {
              key,
              productId: product.id,
              name: product.name,
              category: product.category,
              price: product.price,
              originalPrice: product.originalPrice,
              image: product.images?.[0] ?? null,
              tone: product.tone,
              size,
              color,
              qty: newQty,
            },
          ];
      itemsRef.current = next;
      setItems(next);
      pushRow({ productId: product.id, size, color, qty: newQty });
    },
    [pushRow]
  );

  const updateQty = useCallback(
    (key, qty) => {
      const target = itemsRef.current.find((i) => i.key === key);
      if (!target) return;
      const newQty = Math.max(1, Math.min(qty, MAX_QTY));
      const next = itemsRef.current.map((i) => (i.key === key ? { ...i, qty: newQty } : i));
      itemsRef.current = next;
      setItems(next);
      pushRow({ ...target, qty: newQty });
    },
    [pushRow]
  );

  const removeItem = useCallback((key) => {
    const target = itemsRef.current.find((i) => i.key === key);
    const next = itemsRef.current.filter((i) => i.key !== key);
    itemsRef.current = next;
    setItems(next);
    if (target && userRef.current && isUuid(target.productId)) {
      deleteServerCartItem(userRef.current, target).catch(() => {});
    }
  }, []);

  const clear = useCallback(() => {
    itemsRef.current = [];
    setItems([]);
    if (userRef.current) clearServerCart(userRef.current).catch(() => {});
  }, []);

  const value = useMemo(() => {
    const count = items.reduce((n, i) => n + i.qty, 0);
    const subtotal = items.every((i) => i.price != null)
      ? items.reduce((sum, i) => sum + i.price * i.qty, 0)
      : null;
    return { items, count, subtotal, addItem, updateQty, removeItem, clear };
  }, [items, addItem, updateQty, removeItem, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}