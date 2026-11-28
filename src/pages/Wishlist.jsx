import { Link } from "react-router-dom";
import { useProducts } from "../hooks/useProducts";
import { useWishlist } from "../context/WishlistContext";
import ProductGrid from "../components/product/ProductGrid";

export default function Wishlist() {
  const { products, loading } = useProducts();
  const { ids } = useWishlist();
  const saved = products.filter((p) => ids.includes(String(p.id)));

  return (
    <section className="container-page py-8 sm:py-12">
      <h1 className="text-3xl font-semibold sm:text-4xl">Your Wishlist</h1>

      {!loading && saved.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-brown-light">You have not saved anything yet. Tap the heart on any product.</p>
          <Link to="/products" className="btn-primary mt-6">Browse Products</Link>
        </div>
      ) : (
        <div className="mt-8">
          <ProductGrid products={saved} loading={loading} columns="lg:grid-cols-4" />
        </div>
      )}
    </section>
  );
}