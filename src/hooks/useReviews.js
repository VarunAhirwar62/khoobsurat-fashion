import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getEligibility, getReviewStats, listReviews } from "../services/reviewService";

const PAGE = 8;

export function useReviews(productId) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [state, setState] = useState({ stats: null, reviews: [], eligibility: null, loading: true, error: false });
  const [version, setVersion] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([getReviewStats(productId), listReviews(productId, { limit: PAGE }), getEligibility(productId)])
      .then(([stats, reviews, eligibility]) => active && setState({ stats, reviews, eligibility, loading: false, error: false }))
      .catch(() => active && setState((s) => ({ ...s, loading: false, error: true })));
    return () => {
      active = false;
    };
  }, [productId, userId, version]);

  const loadMore = useCallback(async () => {
    setLoadingMore(true);
    try {
      const more = await listReviews(productId, { limit: PAGE, offset: state.reviews.length });
      setState((s) => ({ ...s, reviews: [...s.reviews, ...more] }));
    } catch {
      /* user dobara try kar sakta hai */
    } finally {
      setLoadingMore(false);
    }
  }, [productId, state.reviews.length]);

  return { ...state, loadingMore, loadMore, reload: () => setVersion((v) => v + 1) };
}