import { Link } from "react-router-dom";
import { Trash2, MessageCircle } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useCartTotals } from "../hooks/useCartTotals";
import { buildWhatsAppLink } from "../utils/whatsapp";
import ImagePlaceholder from "../components/ui/ImagePlaceholder";
import QuantitySelector from "../components/product/QuantitySelector";
import PriceTag from "../components/product/PriceTag";
import OrderSummary from "../components/checkout/OrderSummary";

export default function Cart() {
  const { updateQty, removeItem, clear } = useCart();
  const cart = useCartTotals();

  if (cart.items.length === 0) {
    return (
      <section className="container-page py-24 text-center">
        <h1 className="text-3xl font-semibold">Your Cart is Empty</h1>
        <p className="mt-2 text-brown-light">Explore our collection and add something you love.</p>
        <Link to="/products" className="btn-primary mt-6">Continue Shopping</Link>
      </section>
    );
  }

  const lines = cart.items.map((i, n) => {
    const opts = [i.size, i.color].filter(Boolean).join(", ");
    return `${n + 1}. ${i.name}${opts ? ` (${opts})` : ""} x ${i.qty}`;
  });
  const whatsappLink = buildWhatsAppLink(
    `Hello Khoobsurat Fashion, I would like to enquire about these items:\n${lines.join("\n")}`
  );

  const canCheckout = !cart.loading && !cart.hasUnpriced && !cart.missingProducts;

  return (
    <section className="container-page py-8 sm:py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold sm:text-4xl">Your Cart</h1>
        <button type="button" onClick={clear} className="text-sm text-brown-light underline hover:text-gold">
          Clear cart
        </button>
      </div>

      {cart.missingProducts && (
        <p role="alert" className="mt-5 rounded-lg bg-white p-4 text-sm text-red-700">
          Some items in your cart are no longer available. Please clear the cart and add them again.
        </p>
      )}
      {!cart.missingProducts && cart.hasUnpriced && !cart.loading && (
        <p role="status" className="mt-5 rounded-lg bg-white p-4 text-sm text-brown-light">
          Some items are "Price on enquiry", so online checkout is not available for them yet. Please enquire on WhatsApp.
        </p>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <ul className="space-y-4">
          {cart.items.map((i) => (
            <li key={i.key} className="flex gap-4 rounded-xl bg-white p-4">
              <Link to={`/product/${i.productId}`} className="h-28 w-20 shrink-0 overflow-hidden rounded-lg sm:h-32 sm:w-24">
                <ImagePlaceholder src={i.image} tone={i.tone} alt={i.name} />
              </Link>
              <div className="flex flex-1 flex-col justify-between gap-2">
                <div>
                  <Link to={`/product/${i.productId}`} className="font-heading text-lg hover:text-gold">{i.name}</Link>
                  {(i.size || i.color) && (
                    <p className="text-xs text-brown-light">
                      {[i.size && `Size: ${i.size}`, i.color && `Color: ${i.color}`].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  <div className="mt-1"><PriceTag price={i.price} originalPrice={i.originalPrice} /></div>
                </div>
                <div className="flex items-center justify-between">
                  <QuantitySelector value={i.qty} onChange={(q) => updateQty(i.key, q)} />
                  <button type="button" onClick={() => removeItem(i.key)} aria-label={`Remove ${i.name}`} className="p-2 text-brown-light hover:text-red-700">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit lg:sticky lg:top-28">
          <OrderSummary
            items={cart.items}
            subtotal={cart.subtotal}
            shipping={cart.shipping}
            total={cart.total}
            loading={cart.loading}
            showItems={false}
          >
            {canCheckout ? (
              <Link to="/checkout" className="btn-primary mt-5 w-full">Proceed to Checkout</Link>
            ) : (
              <button type="button" disabled className="btn-primary mt-5 w-full cursor-not-allowed opacity-50">
                Proceed to Checkout
              </button>
            )}
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="btn-outline mt-3 w-full">
              <MessageCircle size={16} /> Enquire on WhatsApp
            </a>
            <Link to="/products" className="mt-3 block text-center text-sm text-brown-light underline hover:text-gold">
              Continue Shopping
            </Link>
          </OrderSummary>
        </aside>
      </div>
    </section>
  );
}