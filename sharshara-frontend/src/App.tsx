import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CartProvider } from './state/cart';
import { AuthProvider } from './state/auth';
import ScrollToTop from './components/ScrollToTop';
import RequireAuth from './components/RequireAuth';
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';
import CourierLayout from './layouts/CourierLayout';
import HomePage from './pages/customer/HomePage';
import MenuPage from './pages/customer/MenuPage';
import CartPage from './pages/customer/CartPage';
import DashboardPage from './pages/admin/DashboardPage';
import KitchenPage from './pages/admin/KitchenPage';
import StaffPage from './pages/admin/StaffPage';
import RoleMatrixPage from './pages/admin/RoleMatrixPage';
import CourierPage from './pages/courier/CourierPage';
import DeliveredPage from './pages/courier/DeliveredPage';
import ComingSoonPage from './pages/ComingSoonPage';
import LoginPage from './pages/LoginPage';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route element={<CustomerLayout />}>
              <Route index element={<HomePage />} />
              <Route path="menyu" element={<MenuPage />} />
              <Route path="savat" element={<CartPage />} />
            </Route>

            <Route path="kirish" element={<LoginPage />} />

            <Route
              path="admin"
              element={
                <RequireAuth roles={['ADMIN', 'MANAGER', 'WAITER', 'COOK']}>
                  <AdminLayout />
                </RequireAuth>
              }
            >
              <Route index element={<RequireAuth permission="reports.view"><DashboardPage /></RequireAuth>} />
              <Route path="menejer" element={<RequireAuth permission="orders.view"><KitchenPage /></RequireAuth>} />
              <Route path="xodimlar" element={<RequireAuth permission="staff.view"><StaffPage /></RequireAuth>} />
              <Route path="xodimlar/rollar" element={<RequireAuth permission="staff.view"><RoleMatrixPage /></RequireAuth>} />
              <Route path="ofitsiant" element={<ComingSoonPage title="Ofitsiant zali" />} />
              <Route path="sifat" element={<ComingSoonPage title="Sifat & Testlar" />} />
            </Route>

            <Route
              path="kuryer"
              element={
                <RequireAuth roles={['COURIER']}>
                  <CourierLayout />
                </RequireAuth>
              }
            >
              <Route index element={<CourierPage />} />
              <Route path="yetkazildi/:id" element={<DeliveredPage />} />
              <Route path="*" element={<Navigate to="/kuryer" replace />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
