import { Bell, Search } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useLocation } from 'react-router-dom';

const pageTitles: Record<string, string> = {
  '/super-admin/dashboard': 'Super Admin Dashboard',
  '/admin/dashboard': 'Dashboard',
  '/products': 'Products',
  '/users': 'Users',
  '/orders': 'Orders',
  '/payments': 'Payments',
  '/messages': 'Messages',
  '/settings': 'Settings',
};

export function TopBar() {
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const title = pageTitles[location.pathname] ?? 'Dashboard';

  return (
    <header style={{
      height: '64px',
      padding: '0 24px',
      background: 'var(--color-bg-card)',
      borderBottom: '1px solid var(--color-border)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      flexShrink: 0,
    }}>
      <h1 style={{
        fontFamily: 'var(--font-display)',
        fontSize: '20px',
        fontWeight: 600,
        color: 'var(--color-text-primary)',
      }}>{title}</h1>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '7px 14px',
          background: 'var(--color-bg-secondary)',
          border: '1px solid var(--color-border)',
          borderRadius: '8px',
        }}>
          <Search size={14} color="var(--color-text-muted)" />
          <input
            placeholder="Quick search…"
            style={{
              background: 'none', border: 'none', outline: 'none',
              fontSize: '13px', color: 'var(--color-text-body)', width: '160px',
            }}
          />
        </div>
        <button style={{
          width: 36, height: 36, borderRadius: '8px',
          background: 'var(--color-bg-secondary)',
          border: '1px solid var(--color-border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
        }}>
          <Bell size={16} color="var(--color-text-muted)" />
        </button>
        <div style={{
          width: 36, height: 36, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--color-gold), var(--color-gold-light))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '13px', fontWeight: 700, color: '#fff',
          cursor: 'pointer',
        }}>
          {user?.name?.charAt(0) ?? 'A'}
        </div>
      </div>
    </header>
  );
}
