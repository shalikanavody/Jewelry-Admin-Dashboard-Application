import { useQuery } from '@tanstack/react-query';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  Package, Users, ShoppingBag, DollarSign, MessageSquare, TrendingUp
} from 'lucide-react';
import { motion } from 'framer-motion';
import { dashboardApi } from '../../api/dashboard';
import { StatCard } from '../../components/ui/StatCard';

const GOLD_PALETTE = ['#C9A84C', '#F0D080', '#9A7A30', '#8B1A2F', '#5A3E1B', '#E8C870'];

function ChartCard({ title, children, delay = 0 }: { title: string; children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      style={{
        background: 'var(--color-bg-card)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-card)',
        padding: '20px 24px',
        boxShadow: 'var(--shadow-card)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Art Deco corners */}
      <div style={{ position: 'absolute', top: 8, left: 8, width: 12, height: 12, borderTop: '1px solid var(--color-gold)', borderLeft: '1px solid var(--color-gold)' }} />
      <div style={{ position: 'absolute', bottom: 8, right: 8, width: 12, height: 12, borderBottom: '1px solid var(--color-gold)', borderRight: '1px solid var(--color-gold)' }} />
      <h3 style={{
        fontFamily: 'var(--font-display)',
        fontSize: 14, fontWeight: 600,
        color: 'var(--color-text-secondary)',
        marginBottom: 16, letterSpacing: '0.3px',
      }}>{title}</h3>
      {children}
    </motion.div>
  );
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#1A1A24', border: '1px solid rgba(201,168,76,0.3)',
      borderRadius: 8, padding: '10px 14px',
      boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
    }}>
      <p style={{ fontSize: 11, color: 'rgba(201,168,76,0.6)', marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ fontSize: 13, color: '#F0D080', fontWeight: 600 }}>
          {p.name === 'revenue' || p.name === 'Revenue' ? `$${Number(p.value).toLocaleString()}` : p.value}
        </p>
      ))}
    </div>
  );
};

export function SuperAdminDashboard() {
  const { data: statsRes } = useQuery({ queryKey: ['dashboard-stats'], queryFn: dashboardApi.getStats });
  const { data: activityRes } = useQuery({ queryKey: ['recent-activity'], queryFn: dashboardApi.getRecentActivity });
  const { data: revenueRes } = useQuery({ queryKey: ['monthly-revenue'], queryFn: dashboardApi.getMonthlyRevenue });
  const { data: orderStatusRes } = useQuery({ queryKey: ['order-status'], queryFn: dashboardApi.getOrderStatusChart });
  const { data: topProductsRes } = useQuery({ queryKey: ['top-products'], queryFn: dashboardApi.getTopProducts });
  const { data: revChartRes } = useQuery({ queryKey: ['revenue-chart-30'], queryFn: () => dashboardApi.getRevenueChart(30) });

  const stats = statsRes?.data?.data;
  const activity = activityRes?.data?.data ?? [];
  const monthlyRevenue = (revenueRes?.data?.data ?? []).map((d: Record<string, unknown>) => ({
    name: `${d.month}/${String(d.year).slice(2)}`,
    revenue: Number(d.revenue ?? 0),
  }));
  const orderStatus = (orderStatusRes?.data?.data ?? []).map((d: Record<string, unknown>) => ({
    name: String(d.status),
    value: Number(d.count ?? 0),
  }));
  const topProducts = (topProductsRes?.data?.data ?? []).map((d: Record<string, unknown>) => ({
    name: String(d.name ?? '').split(' ').slice(0, 2).join(' '),
    sold: Number(d.totalSold ?? 0),
  }));
  const dailyRevenue = (revChartRes?.data?.data ?? []).map((d: Record<string, unknown>) => ({
    date: String(d.date ?? '').slice(5),
    revenue: Number(d.revenue ?? 0),
  }));

  return (
    <div className="page-enter" style={{ maxWidth: 1400 }}>
      {/* Hero header with bg-1.jpg */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          position: 'relative', borderRadius: 16, overflow: 'hidden',
          marginBottom: 28, padding: '32px 36px',
          minHeight: 160,
        }}
      >
        {/* bg-1.jpg: luxury jewelry triptych — perfect dark luxury hero */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'url(/images/bg-1.jpg)',
          backgroundSize: 'cover', backgroundPosition: 'center top',
          filter: 'brightness(0.3) saturate(0.7)',
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(135deg, rgba(10,10,15,0.85) 0%, rgba(10,8,20,0.65) 100%)',
        }} />
        {/* Diagonal gold lines pattern */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'repeating-linear-gradient(45deg, rgba(201,168,76,0.05) 0px, rgba(201,168,76,0.05) 1px, transparent 1px, transparent 12px)',
        }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <p style={{ fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'rgba(201,168,76,0.6)', marginBottom: 8 }}>
            Super Admin • Control Center
          </p>
          <h1 style={{
            fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 700,
            color: '#F0D080', marginBottom: 8, letterSpacing: '-0.5px',
          }}>
            Jayalath Jwelry
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(240,221,185,0.5)', maxWidth: 400 }}>
            Full system visibility — revenue, inventory, operations, and customer intelligence.
          </p>
        </div>
        {/* Corner ornament */}
        <div style={{ position: 'absolute', top: 16, right: 16, width: 24, height: 24, borderTop: '1px solid rgba(201,168,76,0.4)', borderRight: '1px solid rgba(201,168,76,0.4)' }} />
        <div style={{ position: 'absolute', bottom: 16, left: 16, width: 24, height: 24, borderBottom: '1px solid rgba(201,168,76,0.4)', borderLeft: '1px solid rgba(201,168,76,0.4)' }} />
      </motion.div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 16, marginBottom: 24 }}>
        <StatCard icon={Package} label="Products" value={stats?.totalProducts ?? '—'} trend="+2 this week" index={0} />
        <StatCard icon={Users} label="Staff Users" value={stats?.totalUsers ?? '—'} index={1} />
        <StatCard icon={ShoppingBag} label="Total Orders" value={stats?.totalOrders ?? '—'} trend="+8 today" index={2} />
        <StatCard icon={DollarSign} label="Total Revenue"
          value={stats?.totalRevenue ? `$${Number(stats.totalRevenue).toLocaleString()}` : '—'}
          trend="+12% MoM" index={3} />
        <StatCard icon={MessageSquare} label="Unread Messages" value={stats?.unreadMessages ?? '—'} index={4} />
      </div>

      {/* Charts row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 16 }}>
        {/* Monthly Revenue Area Chart */}
        <ChartCard title="Revenue Overview — Last 12 Months" delay={0.1}>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyRevenue}>
              <defs>
                <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C9A84C" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#C9A84C" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,168,76,0.08)" />
              <XAxis dataKey="name" tick={{ fill: 'rgba(201,168,76,0.4)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(201,168,76,0.4)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" stroke="#C9A84C" strokeWidth={2} fill="url(#goldGrad)" dot={false} activeDot={{ r: 5, fill: '#F0D080' }} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Order Status Pie/Donut */}
        <ChartCard title="Order Status Distribution" delay={0.15}>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={orderStatus} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                dataKey="value" nameKey="name" paddingAngle={3}
                stroke="none"
              >
                {orderStatus.map((_: unknown, i: number) => (
                  <Cell key={i} fill={GOLD_PALETTE[i % GOLD_PALETTE.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1A1A24', border: '1px solid rgba(201,168,76,0.3)', borderRadius: 8, fontSize: 12, color: '#F0D080' }} />
              <Legend iconType="circle" iconSize={8}
                formatter={(v) => <span style={{ color: 'rgba(201,168,76,0.6)', fontSize: 11 }}>{v}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        {/* Top Products Bar Chart */}
        <ChartCard title="Top 5 Products by Sales Volume" delay={0.2}>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={topProducts} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,168,76,0.08)" horizontal={false} />
              <XAxis type="number" tick={{ fill: 'rgba(201,168,76,0.4)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: 'rgba(201,168,76,0.5)', fontSize: 10 }} width={90} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1A1A24', border: '1px solid rgba(201,168,76,0.3)', borderRadius: 8, fontSize: 12, color: '#F0D080' }} />
              <Bar dataKey="sold" fill="#C9A84C" radius={[0, 4, 4, 0]} maxBarSize={14} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Daily Orders Line Chart */}
        <ChartCard title="Daily Revenue — Last 30 Days" delay={0.25}>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={dailyRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,168,76,0.08)" />
              <XAxis dataKey="date" tick={{ fill: 'rgba(201,168,76,0.4)', fontSize: 9 }} axisLine={false} tickLine={false} interval={4} />
              <YAxis tick={{ fill: 'rgba(201,168,76,0.4)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="revenue" stroke="#F0D080" strokeWidth={2} dot={false}
                activeDot={{ r: 4, fill: '#C9A84C', strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Recent Activity */}
      <ChartCard title="Recent System Activity" delay={0.3}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {(activity as Array<Record<string, unknown>>).slice(0, 8).map((log, i) => (
            <motion.div
              key={String(log.id)}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.35 + i * 0.04 }}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '8px 12px', borderRadius: 8,
                background: 'rgba(201,168,76,0.03)',
                border: '1px solid rgba(201,168,76,0.06)',
              }}
            >
              <div style={{
                width: 6, height: 6, borderRadius: '50%',
                background: '#C9A84C', flexShrink: 0,
              }} />
              <span style={{ fontSize: 12, color: 'var(--color-text-secondary)', flex: 1 }}>
                <strong style={{ color: 'var(--color-gold)' }}>{String(log.user)}</strong>
                {' · '}{String(log.action).replace(/_/g, ' ').toLowerCase()}
                {log.entityType ? ` · ${String(log.entityType)}` : ''}
              </span>
              <TrendingUp size={12} color="rgba(201,168,76,0.3)" />
            </motion.div>
          ))}
        </div>
      </ChartCard>
    </div>
  );
}
