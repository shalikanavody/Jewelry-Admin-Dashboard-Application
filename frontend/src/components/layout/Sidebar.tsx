import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, Users, ShoppingBag,
  CreditCard, MessageSquare, Settings, LogOut, Gem
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: (role: string) => role === 'SUPER_ADMIN' ? '/super-admin/dashboard' : '/admin/dashboard' },
  { icon: Package, label: 'Products', href: () => '/products' },
  { icon: Users, label: 'Users', href: () => '/users' },
  { icon: ShoppingBag, label: 'Orders', href: () => '/orders' },
  { icon: CreditCard, label: 'Payments', href: () => '/payments' },
  { icon: MessageSquare, label: 'Messages', href: () => '/messages' },
  { icon: Settings, label: 'Settings', href: () => '/settings' },
];

export function Sidebar() {
  const { user, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAuth();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  return (
    <aside style={{
      width: '240px',
      minWidth: '240px',
      background: 'var(--color-sidebar-bg)',
      borderRight: '1px solid var(--color-border)',
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
    }}>
      {/* Logo */}
      <div style={{
        padding: '24px 20px',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
      }}>
        <div style={{
          width: 36, height: 36,
          background: isSuperAdmin
            ? 'linear-gradient(135deg, #C9A84C, #F0D080)'
            : 'linear-gradient(135deg, #2C3E6B, #4A9B8E)',
          borderRadius: '10px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Gem size={18} color="#fff" />
        </div>
        <div>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: '15px',
            fontWeight: 700,
            color: 'var(--color-sidebar-text)',
            letterSpacing: '0.5px',
          }}>J-J</div>
          <div style={{
            fontSize: '10px',
            color: 'var(--color-text-muted)',
            letterSpacing: '1px',
            textTransform: 'uppercase',
          }}>{isSuperAdmin ? 'Super Admin' : 'Admin'}</div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 12px', overflowY: 'auto' }}>
        {navItems.map(({ icon: Icon, label, href }) => (
          <NavLink
            key={label}
            to={href(user?.role ?? 'ADMIN')}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 12px',
              borderRadius: '8px',
              marginBottom: '2px',
              color: isActive ? 'var(--color-sidebar-text)' : 'var(--color-text-muted)',
              background: isActive ? 'var(--color-sidebar-active)' : 'transparent',
              borderLeft: isActive ? `3px solid var(--color-sidebar-active-border)` : '3px solid transparent',
              fontSize: '14px',
              fontWeight: isActive ? 600 : 400,
              textDecoration: 'none',
              transition: 'all 0.15s ease',
            })}
          >
            <Icon size={16} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User info + logout */}
      <div style={{
        padding: '16px 12px',
        borderTop: '1px solid var(--color-border)',
      }}>
        <div style={{
          padding: '10px 12px',
          borderRadius: '8px',
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-border)',
          marginBottom: '8px',
        }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '2px' }}>
            {user?.name}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>{user?.email}</div>
        </div>
        <button
          onClick={handleLogout}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            width: '100%', padding: '8px 12px',
            background: 'transparent', border: 'none', cursor: 'pointer',
            color: 'var(--color-error)', fontSize: '13px', borderRadius: '6px',
          }}
        >
          <LogOut size={14} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
