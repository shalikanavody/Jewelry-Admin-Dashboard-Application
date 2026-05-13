import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { superAdminTheme } from './superAdminTheme';
import { adminTheme } from './adminTheme';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const role = useAuthStore((s) => s.user?.role);

  useEffect(() => {
    const theme = role === 'SUPER_ADMIN' ? superAdminTheme : adminTheme;
    const root = document.documentElement;
    Object.entries(theme).forEach(([key, val]) => root.style.setProperty(key, val));
    root.setAttribute('data-theme', role === 'SUPER_ADMIN' ? 'super-admin' : 'admin');
  }, [role]);

  return <>{children}</>;
}
