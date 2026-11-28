import { useEffect, useState } from "react";
import { getProducts } from "../services/productService";

export function useProducts() {
  const [state, setState] = useState({ products: [], loading: true, error: null });

  useEffect(() => {
    let active = true;
    getProducts()
      .then((products) => active && setState({ products, loading: false, error: null }))
      .catch((err) =>
        active && setState({ products: [], loading: false, error: err.message || "Could not load products." })
      );
    return () => {
      active = false;
    };
  }, []);

  return state;
}