import { useEffect, useState } from "react";
import { getMyOrders } from "../services/accountService";

export function useOrders(userId) {
  const [state, setState] = useState({ orders: [], loading: true, error: null });

  useEffect(() => {
    if (!userId) return;
    let active = true;
    setState((s) => ({ ...s, loading: true }));
    getMyOrders(userId)
      .then((orders) => active && setState({ orders, loading: false, error: null }))
      .catch((err) => active && setState({ orders: [], loading: false, error: err.message }));
    return () => {
      active = false;
    };
  }, [userId]);

  return state;
}