import { Link, Route, Routes } from "react-router-dom";
import AdminLayout from "./AdminLayout";
import Dashboard from "./Dashboard";
import OrdersAdmin from "./OrdersAdmin";
import ProductsAdmin from "./ProductsAdmin";
import ProductForm from "./ProductForm";
import CategoriesAdmin from "./CategoriesAdmin";
import BookingsAdmin from "./BookingsAdmin";
import SettingsAdmin from "./SettingsAdmin";
import ReviewsAdmin from "./ReviewsAdmin";

export default function AdminApp() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="orders" element={<OrdersAdmin />} />
        <Route path="products" element={<ProductsAdmin />} />
        <Route path="products/new" element={<ProductForm />} />
        <Route path="products/:id" element={<ProductForm />} />
        <Route path="categories" element={<CategoriesAdmin />} />
        <Route path="bookings" element={<BookingsAdmin />} />
        <Route path="settings" element={<SettingsAdmin />} />
        <Route path="reviews" element={<ReviewsAdmin />} />
        <Route
          path="*"
          element={
            <div className="py-16 text-center">
              <h1 className="text-2xl font-semibold">Page not found</h1>
              <Link to="/admin" className="btn-primary mt-5">Back to dashboard</Link>
            </div>
          }
        />
      </Route>
    </Routes>
  );
}