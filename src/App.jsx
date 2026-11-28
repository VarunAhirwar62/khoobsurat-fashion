import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";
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
import AdminHome from "./pages/admin/AdminHome";
import PlaceholderPage from "./pages/PlaceholderPage";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <BrowserRouter>
      {/* Order zaruri hai: Auth sabse bahar, kyunki Cart login ke hisaab se sync hota hai */}
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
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

                <Route element={<ProtectedRoute />}>
                  <Route path="/account" element={<Account />} />
                </Route>

                <Route element={<AdminRoute />}>
                  <Route path="/admin" element={<AdminHome />} />
                </Route>

                {/* About Us ke liye shop ki asli details chahiye (owner se lena) */}
                <Route path="/about" element={<PlaceholderPage title="About Us" />} />

                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}