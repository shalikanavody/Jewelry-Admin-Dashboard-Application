import { useQuery } from '@tanstack/react-query';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { Package, Users, ShoppingBag, DollarSign, MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';
import { dashboardApi } from '../../api/dashboard';
import { StatCard } from '../../components/ui/StatCard';
import { useAuthStore } from '../../store/authStore';

const ADMIN_PALETTE = ['#2C3E6B', '#4A9B8E', '#D4872A', '#6B8E9B', '#9B6B4A'];

function ChartCard({ title, children, delay = 0 }: { title: string; children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      style={{
        background: 'var(--color-bg-card)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-card)',
        padding: '20px 24px',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <h3 style={{
        fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-display)',
        color: 'var(--color-text-primary)', marginBottom: 16,
      }}>{title}</h3>
      {children}
    </motion.div>
  );
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--color-bg-card)', border: '1px solid var(--color-border)',
      borderRadius: 8, padding: '8px 14px',
      boxShadow: 'var(--shadow-card)',
    }}>
      <p style={{ fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ fontSize: 13, color: 'var(--color-text-primary)', fontWeight: 600 }}>
          {p.name === 'revenue' ? `$${Number(p.value).toLocaleString()}` : p.value}
        </p>
      ))}
    </div>
  );
};

export function AdminDashboard() {
  const user = useAuthStore((s) => s.user);
  const { data: statsRes } = useQuery({ queryKey: ['dashboard-stats'], queryFn: dashboardApi.getStats });
  const { data: revenueRes } = useQuery({ queryKey: ['revenue-chart-7'], queryFn: () => dashboardApi.getRevenueChart(7) });
  const { data: orderStatusRes } = useQuery({ queryKey: ['order-status'], queryFn: dashboardApi.getOrderStatusChart });
  const { data: categoryRes } = useQuery({ queryKey: ['category-dist'], queryFn: dashboardApi.getCategoryDistribution });
  const { data: revChartRes } = useQuery({ queryKey: ['revenue-chart-14'], queryFn: () => dashboardApi.getRevenueChart(14) });

  const stats = statsRes?.data?.data;
  const weeklyRevenue = (revenueRes?.data?.data ?? []).map((d: Record<string, unknown>) => ({
    date: String(d.date ?? '').slice(5),
    revenue: Number(d.revenue ?? 0),
  }));
  const orderStatus = (orderStatusRes?.data?.data ?? []).map((d: Record<string, unknown>) => ({
    name: String(d.status),
    value: Number(d.count ?? 0),
  }));
  const categories = (categoryRes?.data?.data ?? []).map((d: Record<string, unknown>) => ({
    name: String(d.category),
    count: Number(d.count ?? 0),
  }));
  const biWeeklyRevenue = (revChartRes?.data?.data ?? []).map((d: Record<string, unknown>) => ({
    date: String(d.date ?? '').slice(5),
    revenue: Number(d.revenue ?? 0),
  }));

  return (
    <div className="page-enter" style={{ maxWidth: 1400 }}>
      {/* Welcome header with bg-2.jpg */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          position: 'relative', borderRadius: 16, overflow: 'hidden',
          marginBottom: 28, padding: '28px 36px',
          minHeight: 140,
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {/* bg-2.jpg: bright colorful jewelry store — soft-blurred welcome panel */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'url(/images/bg-2.jpg)',
          backgroundSize: 'cover', backgroundPosition: 'center',
          filter: 'blur(1px) brightness(0.12) saturate(0.6)',
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(135deg, rgba(250,250,247,0.97) 0%, rgba(240,238,230,0.92) 100%)',
        }} />
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: 11, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: 6 }}>
              Admin Panel
            </p>
            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 28, fontWeight: 600,
              color: 'var(--color-text-primary)',
              marginBottom: 6,
            }}>
              Good day, {user?.name?.split(' ')[0]}
            </h1>
            <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
              Here's your jewelry operations overview.
            </p>
          </div>
          <div style={{
            padding: '14px 20px',
            background: 'rgba(44,62,107,0.06)',
            borderRadius: 12, border: '1px solid var(--color-border)',
            textAlign: 'right',
          }}>
            <p style={{ fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 2 }}>Today's Revenue</p>
            <p style={{
              fontFamily: 'var(--font-display)',
              fontSize: 24, fontWeight: 700,
              color: 'var(--color-gold)',
            }}>
              {weeklyRevenue.length > 0 ? `$${Number(weeklyRevenue[weeklyRevenue.length - 1]?.revenue ?? 0).toLocaleString()}` : '$—'}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 16, marginBottom: 24 }}>
        <StatCard icon={Package} label="Products" value={stats?.totalProducts ?? '—'} index={0} />
        <StatCard icon={Users} label="Users" value={stats?.totalUsers ?? '—'} index={1} />
        <StatCard icon={ShoppingBag} label="Orders" value={stats?.totalOrders ?? '—'} index={2} />
        <StatCard icon={DollarSign} label="Revenue"
          value={stats?.totalRevenue ? `$${Number(stats.totalRevenue).toLocaleString()}` : '—'} index={3} />
        <StatCard icon={MessageSquare} label="Messages" value={stats?.unreadMessages ?? '—'} index={4} />
      </div>

      {/* Charts row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 16 }}>
        <ChartCard title="Weekly Revenue" delay={0.1}>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={weeklyRevenue}>
              <defs>
                <linearGradient id="slateGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4A9B8E" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#4A9B8E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="date" tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--color-text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" stroke="#4A9B8E" strokeWidth={2} fill="url(#slateGrad)" dot={false} activeDot={{ r: 4, fill: '#2C3E6B' }} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Order Status" delay={0.15}>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={orderStatus} cx="50%" cy="50%" innerRadius={50} outerRadius={75}
                dataKey="value" nameKey="name" paddingAngle={3} stroke="none">
                {orderStatus.map((_: unknown, i: number) => (
                  <Cell key={i} fill={ADMIN_PALETTE[i % ADMIN_PALETTE.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 8, fontSize: 12, color: 'var(--color-text-primary)' }} />
              <Legend iconType="circle" iconSize={8}
                formatter={(v) => <span style={{ color: 'var(--color-text-muted)', fontSize: 11 }}>{v}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <ChartCard title="Product Category Distribution" delay={0.2}>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={categories}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--color-text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--color-text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="count" fill="#4A9B8E" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Recent Order Activity — Last 14 Days" delay={0.25}>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={biWeeklyRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="date" tick={{ fill: 'var(--color-text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} interval={1} />
              <YAxis tick={{ fill: 'var(--color-text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="revenue" stroke="#D4872A" strokeWidth={2} dot={false}
                activeDot={{ r: 4, fill: '#2C3E6B', strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}
