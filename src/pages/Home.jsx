import HeroBanner from "../components/home/HeroBanner";
import FeatureStrip from "../components/home/FeatureStrip";
import CategoryGrid from "../components/home/CategoryGrid";
import ProductSection from "../components/home/ProductSection";
import PromoBanner from "../components/home/PromoBanner";
import Testimonials from "../components/home/Testimonials";
import Newsletter from "../components/home/Newsletter";
import { useProducts } from "../hooks/useProducts";

export default function Home() {
  const { products, loading } = useProducts();
  const newArrivals = products.filter((p) => p.isNew).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);

  return (
    <>
      <HeroBanner />
      <FeatureStrip />
      <CategoryGrid />
      {!loading && newArrivals.length > 0 && (
        <ProductSection
          eyebrow="Just In"
          title="New Arrivals"
          subtitle="Fresh styles, handpicked for the season. (Demo products)"
          products={newArrivals}
          viewAllTo="/category/new-arrivals"
          bg="bg-white"
        />
      )}
      {!loading && bestSellers.length > 0 && (
        <ProductSection
          eyebrow="Customer Favourites"
          title="Best Sellers"
          subtitle="Our most-loved pieces. (Demo products)"
          products={bestSellers}
          viewAllTo="/products"
        />
      )}
      <PromoBanner />
      <Testimonials />
      <Newsletter />
    </>
  );
}