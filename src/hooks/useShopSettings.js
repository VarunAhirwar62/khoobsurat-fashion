import { useEffect, useState } from "react";
import { getShopSettings } from "../services/orderService";

export function useShopSettings() {
  const [state, setState] = useState({ settings: null, loading: true });

  useEffect(() => {
    let active = true;
    getShopSettings()
      .then((settings) => active && setState({ settings, loading: false }))
      .catch(() => active && setState({ settings: null, loading: false }));
    return () => {
      active = false;
    };
  }, []);

  return state;
}