import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './theme/ThemeProvider';
import { PrivateRoute } from './routes/PrivateRoute';
import { RoleGuard } from './routes/RoleGuard';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/auth/LoginPage';
import { SuperAdminDashboard } from './pages/dashboard/SuperAdminDashboard';
import { AdminDashboard } from './pages/dashboard/AdminDashboard';
import { ProductsPage } from './pages/products/ProductsPage';
import { UsersPage } from './pages/users/UsersPage';
import { OrdersPage } from './pages/orders/OrdersPage';
import { PaymentsPage } from './pages/payments/PaymentsPage';
import { MessagesPage } from './pages/messages/MessagesPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { useAuthStore } from './store/authStore';

function RoleRedirect() {
  const role = useAuthStore((s) => s.user?.role);
  if (role === 'SUPER_ADMIN') return <Navigate to="/super-admin/dashboard" replace />;
  return <Navigate to="/admin/dashboard" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<PrivateRoute />}>
            <Route path="/" element={<RoleRedirect />} />
            <Route element={<AppLayout />}>
              {/* Super Admin routes */}
              <Route element={<RoleGuard requiredRole="SUPER_ADMIN" />}>
                <Route path="/super-admin/dashboard" element={<SuperAdminDashboard />} />
              </Route>
              {/* Shared routes (both roles) */}
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/payments" element={<PaymentsPage />} />
              <Route path="/messages" element={<MessagesPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ThemeProvider>
    </BrowserRouter>
  );
}
