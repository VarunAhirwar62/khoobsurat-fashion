import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MessageCircle, Check } from "lucide-react";
import { useProducts } from "../hooks/useProducts";
import { useCart } from "../context/CartContext";
import { CATEGORIES } from "../config/brand";
import { buildWhatsAppLink } from "../utils/whatsapp";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import DemoBadge from "../components/ui/DemoBadge";
import ProductGallery from "../components/product/ProductGallery";
import PriceTag from "../components/product/PriceTag";
import SizeSelector from "../components/product/SizeSelector";
import ColorSelector from "../components/product/ColorSelector";
import QuantitySelector from "../components/product/QuantitySelector";
import WishlistButton from "../components/product/WishlistButton";
import ProductSection from "../components/home/ProductSection";

function ProductDetailView({ product, allProducts }) {
  const { addItem } = useCart();
  const [size, setSize] = useState(null);
  const [color, setColor] = useState(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  const category = CATEGORIES.find((c) => c.slug === product.category);
  const hasSizes = product.sizes.length > 0;
  const hasColors = product.colors.length > 0;

  const handleAdd = () => {
    if (hasSizes && !size) return setError("Please select a size.");
    if (hasColors && !color) return setError("Please select a color.");
    setError("");
    addItem({ product, size, color, qty });
    setAdded(true);
  };

  const selection = [size && `Size: ${size}`, color && `Color: ${color}`].filter(Boolean).join(", ");
  const enquiryLink = buildWhatsAppLink(
    `Hello Khoobsurat Fashion, I would like to enquire about: ${product.name}${selection ? ` (${selection})` : ""}.\n${window.location.href}`
  );

  const related = allProducts.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  return (
    <>
      <section className="container-page py-8 sm:py-12">
        <Breadcrumbs
          items={[
            { label: "Home", to: "/" },
            ...(category ? [{ label: category.name, to: `/category/${category.slug}` }] : []),
            { label: product.name },
          ]}
        />

        <div className="grid gap-10 lg:grid-cols-2">
          <ProductGallery images={product.images} tone={product.tone} name={product.name} />

          <div className="space-y-6">
            <div>
              <div className="mb-2 flex items-center gap-2">
                {category && <p className="text-xs uppercase tracking-widest text-gold">{category.name}</p>}
                {product.isDemo && <DemoBadge />}
              </div>
              <h1 className="text-3xl font-semibold sm:text-4xl">{product.name}</h1>
            </div>

            <PriceTag price={product.price} originalPrice={product.originalPrice} isDemo={product.isDemo} large />
            {product.price == null && (
              <p className="-mt-3 text-xs text-brown-light">Tap "Enquire on WhatsApp" to know the price.</p>
            )}

            <p className="text-sm leading-relaxed text-brown-light">{product.description}</p>

            {hasColors && <ColorSelector colors={product.colors} value={color} onChange={(c) => { setColor(c); setError(""); setAdded(false); }} />}
            {hasSizes && <SizeSelector sizes={product.sizes} value={size} onChange={(s) => { setSize(s); setError(""); setAdded(false); }} />}

            <div>
              <p className="mb-2 text-sm font-medium">Quantity</p>
              <QuantitySelector value={qty} onChange={(q) => { setQty(q); setAdded(false); }} />
            </div>

            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={handleAdd} className="btn-primary flex-1">Add to Cart</button>
              <WishlistButton productId={product.id} variant="full" className="flex-1" />
            </div>

            {added && (
              <p role="status" className="flex flex-wrap items-center gap-2 rounded-lg bg-white p-3 text-sm">
                <Check size={16} className="text-green-700" /> Added to your cart.
                <Link to="/cart" className="font-medium text-gold underline">View cart</Link>
              </p>
            )}

            <a href={enquiryLink} target="_blank" rel="noopener noreferrer" className="btn-outline w-full">
              <MessageCircle size={16} /> Enquire on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <ProductSection
          eyebrow="More to Explore"
          title="You May Also Like"
          products={related}
          viewAllTo={category ? `/category/${category.slug}` : "/products"}
          bg="bg-white"
        />
      )}
    </>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const { products, loading } = useProducts();
  const product = products.find((p) => String(p.id) === id);

  if (loading) {
    return (
      <section className="container-page py-12" aria-busy="true">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="aspect-[3/4] animate-pulse rounded-xl bg-beige" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 animate-pulse rounded bg-beige" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-beige" />
          </div>
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="container-page py-24 text-center">
        <h1 className="text-3xl font-semibold">Product not found</h1>
        <Link to="/products" className="btn-primary mt-6">Browse products</Link>
      </section>
    );
  }

  // key se product badalne par size/color selection reset ho jata hai
  return <ProductDetailView key={product.id} product={product} allProducts={products} />;
}