import { motion } from 'framer-motion';
import { LucideIcon, TrendingUp } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  trend?: string;
  color?: string;
  index?: number;
}

export function StatCard({ icon: Icon, label, value, trend, color, index = 0 }: StatCardProps) {
  const isSuperAdmin = useAuthStore((s) => s.user?.role === 'SUPER_ADMIN');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      style={{
        background: 'var(--color-bg-card)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-card)',
        padding: '20px',
        boxShadow: 'var(--shadow-card)',
        position: 'relative',
        overflow: 'hidden',
        cursor: 'default',
      }}
      whileHover={{ boxShadow: 'var(--shadow-card-hover)', y: -2 }}
    >
      {/* Art Deco corner ornaments for Super Admin */}
      {isSuperAdmin && (
        <>
          <div style={{ position: 'absolute', top: 8, left: 8, width: 12, height: 12, borderTop: '1px solid var(--color-gold)', borderLeft: '1px solid var(--color-gold)' }} />
          <div style={{ position: 'absolute', bottom: 8, right: 8, width: 12, height: 12, borderBottom: '1px solid var(--color-gold)', borderRight: '1px solid var(--color-gold)' }} />
        </>
      )}

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', letterSpacing: '0.5px', marginBottom: '6px', textTransform: 'uppercase' }}>
            {label}
          </p>
          <p style={{
            fontFamily: 'var(--font-display)',
            fontSize: '28px', fontWeight: 700,
            color: 'var(--color-text-primary)',
            lineHeight: 1,
          }}>{value}</p>
          {trend && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '6px' }}>
              <TrendingUp size={12} color="var(--color-success)" />
              <span style={{ fontSize: '11px', color: 'var(--color-success)' }}>{trend}</span>
            </div>
          )}
        </div>
        <div style={{
          width: 44, height: 44, borderRadius: '12px',
          background: color ?? 'rgba(201,168,76,0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={20} color={isSuperAdmin ? 'var(--color-gold)' : 'var(--color-gold)'} />
        </div>
      </div>
    </motion.div>
  );
}
