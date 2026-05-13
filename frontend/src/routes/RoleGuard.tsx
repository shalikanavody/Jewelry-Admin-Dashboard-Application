import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

interface Props {
  requiredRole: 'SUPER_ADMIN' | 'ADMIN';
}

export function RoleGuard({ requiredRole }: Props) {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Navigate to="/login" replace />;
  if (requiredRole === 'SUPER_ADMIN' && user.role !== 'SUPER_ADMIN') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return <Outlet />;
}
