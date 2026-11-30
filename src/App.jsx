import { Fragment, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";
import { CATEGORIES, setCategories } from "./config/brand";
import { getCategories } from "./services/categoryService";
import Layout from "./components/layout/Layout";
import Home from "./pages/Home";
import Products from "./pages/Products";
import Category from "./pages/Category";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import Wishlist from "./pages/Wishlist";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Account from "./pages/Account";
import BookAppointment from "./pages/BookAppointment";
import StoreLocation from "./pages/StoreLocation";
import Contact from "./pages/Contact";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import RefundPolicy from "./pages/RefundPolicy";
import ShippingPolicy from "./pages/ShippingPolicy";
import PlaceholderPage from "./pages/PlaceholderPage";
import NotFound from "./pages/NotFound";
import AdminLayout from "./pages/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import OrdersAdmin from "./pages/admin/OrdersAdmin";
import ProductsAdmin from "./pages/admin/ProductsAdmin";
import ProductForm from "./components/admin/ProductForm";
import CategoriesAdmin from "./pages/admin/CategoriesAdmin";
import BookingsAdmin from "./pages/admin/BookingsAdmin";
import SettingsAdmin from "./pages/admin/SettingsAdmin";

const snapshot = () => JSON.stringify(CATEGORIES.map((c) => [c.slug, c.name, c.blurb]));

// Database ki categories ko storefront mein laata hai. Agar admin ne kuch badla ho
// tabhi pages ek baar dobara draw hote hain; warna user ko kuch dikhta nahi.
function CategorySync({ children }) {
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    getCategories().then((list) => {
      if (!active) return;
      const before = snapshot();
      setCategories(list);
      if (snapshot() !== before) setVersion((v) => v + 1);
    });
    return () => {
      active = false;
    };
  }, []);

  return <Fragment key={version}>{children}</Fragment>;
}

export default function App() {
  return (
    <BrowserRouter>
      {/* Order zaruri hai: Auth sabse bahar, kyunki Cart login ke hisaab se sync hota hai */}
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <CategorySync>
              <Routes>
                <Route element={<Layout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/category/:slug" element={<Category />} />
                  <Route path="/product/:id" element={<ProductDetail />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/order-success" element={<OrderSuccess />} />
                  <Route path="/wishlist" element={<Wishlist />} />

                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password" element={<ResetPassword />} />

                  <Route path="/book-appointment" element={<BookAppointment />} />
                  <Route path="/store" element={<StoreLocation />} />
                  <Route path="/contact" element={<Contact />} />
                                    <Route path="/terms" element={<Terms />} />
                  <Route path="/privacy" element={<Privacy />} />
                  <Route path="/refund-policy" element={<RefundPolicy />} />
                  <Route path="/shipping-policy" element={<ShippingPolicy />} />

                  <Route element={<ProtectedRoute />}>
                    <Route path="/account" element={<Account />} />
                  </Route>

                  {/* About Us ke liye shop ki asli details chahiye (owner se lena) */}
                  <Route path="/about" element={<PlaceholderPage title="About Us" />} />

                  <Route path="*" element={<NotFound />} />
                </Route>

                {/* Admin: store ke navbar/footer ke bina. Access sirf admin role ko (AdminRoute + database RLS) */}
                <Route element={<AdminRoute />}>
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="orders" element={<OrdersAdmin />} />
                    <Route path="products" element={<ProductsAdmin />} />
                    <Route path="products/new" element={<ProductForm />} />
                    <Route path="products/:id" element={<ProductForm />} />
                    <Route path="categories" element={<CategoriesAdmin />} />
                    <Route path="bookings" element={<BookingsAdmin />} />
                    <Route path="settings" element={<SettingsAdmin />} />
                  </Route>
                </Route>
              </Routes>
            </CategorySync>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}