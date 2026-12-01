import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import ReviewCard from "./ReviewCard";
import ReviewForm from "./ReviewForm";
import ReviewSummary from "./ReviewSummary";

function EligibilityBox({ eligibility, onWrite }) {
  const location = useLocation();
  if (!eligibility) return null;

  if (eligibility.canReview) {
    return <button type="button" onClick={onWrite} className="btn-primary">Write a review</button>;
  }
  const box = "rounded-lg bg-cream p-4 text-sm text-brown-light";
  switch (eligibility.reason) {
    case "login":
      return (
        <p className={box}>
          <Link to="/login" state={{ from: location }} className="text-gold underline">Log in</Link> to review this product if you have bought it.
        </p>
      );
    case "not_purchased":
      return <p className={box}>Reviews come from customers who have received this product.</p>;
    case "already_reviewed":
      return (
        <p className={box}>
          {eligibility.status === "pending" && "Thank you! Your review is waiting for our approval."}
          {eligibility.status === "approved" && "Thank you for reviewing this product."}
          {eligibility.status === "hidden" && "Your review was not published because it did not follow our review guidelines."}
        </p>
      );
    default:
      return null;
  }
}

export default function ReviewsSection({ product, reviews }) {
  const { stats, reviews: list, eligibility, loading, error, loadingMore, loadMore, reload } = reviews;
  const [writing, setWriting] = useState(false);
  const { hash } = useLocation();

  // "#reviews" link se seedha is section par
  useEffect(() => {
    if (!loading && hash === "#reviews") document.getElementById("reviews")?.scrollIntoView();
  }, [loading, hash]);

  return (
    <section id="reviews" className="container-page scroll-mt-28 py-10 sm:py-14" aria-labelledby="reviews-title">
      <h2 id="reviews-title" className="text-2xl sm:text-3xl">Customer Reviews</h2>

      {loading ? (
        <div className="mt-6 h-32 animate-pulse rounded-xl bg-beige" aria-busy="true" />
      ) : error ? (
        <p className="mt-6 text-sm text-brown-light">Reviews could not be loaded right now.</p>
      ) : (
        <div className="mt-6 space-y-6">
          {stats.count > 0 ? (
            <ReviewSummary stats={stats} />
          ) : (
            <p className="text-sm text-brown-light">There are no reviews for this product yet.</p>
          )}

          {writing ? (
            <ReviewForm product={product} onCancel={() => setWriting(false)} onSubmitted={() => (setWriting(false), reload())} />
          ) : (
            <EligibilityBox eligibility={eligibility} onWrite={() => setWriting(true)} />
          )}

          {list.length > 0 && (
            <div className="space-y-4">
              {list.map((r) => <ReviewCard key={r.id} review={r} />)}
              {list.length < stats.count && (
                <div className="text-center">
                  <button type="button" onClick={loadMore} disabled={loadingMore} className="btn-outline disabled:opacity-50">
                    {loadingMore ? "Loading..." : "Show more reviews"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}