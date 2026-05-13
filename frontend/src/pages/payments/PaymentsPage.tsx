import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { RefreshCw, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { paymentsApi } from '../../api/payments';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import type { Payment, PageResponse } from '../../types';
import { format } from 'date-fns';

const refundSchema = z.object({
  amount: z.coerce.number().min(0.01, 'Amount required'),
  reason: z.string().min(1, 'Reason required'),
});
type RefundForm = z.infer<typeof refundSchema>;

const inputStyle = {
  width: '100%', padding: '9px 12px',
  background: 'var(--color-bg-secondary)',
  border: '1px solid var(--color-border)',
  borderRadius: 8, fontSize: 13,
  color: 'var(--color-text-body)',
  outline: 'none',
};

export function PaymentsPage() {
  const qc = useQueryClient();
  const isSuperAdmin = useAuthStore((s) => s.user?.role === 'SUPER_ADMIN');
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [refundTarget, setRefundTarget] = useState<Payment | null>(null);
  const [gatewaySimulating, setGatewaySimulating] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['payments', page, statusFilter],
    queryFn: () => paymentsApi.list({ page, size: 10, status: statusFilter }),
  });

  const pageData: PageResponse<Payment> = data?.data?.data ?? { content: [], totalPages: 0, totalElements: 0, size: 10, number: 0 };

  const { register, handleSubmit, reset, formState: { errors } } = useForm<RefundForm>({
    resolver: zodResolver(refundSchema),
  });

  const refundMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: RefundForm }) => paymentsApi.refund(id, data),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['payments'] });
      const success = res.data?.data?.status === 'COMPLETED';
      toast[success ? 'success' : 'error'](success ? 'Refund processed successfully' : 'Refund gateway error — please retry');
      setGatewaySimulating(false);
      if (success) { setRefundTarget(null); reset(); }
    },
    onError: () => { setGatewaySimulating(false); toast.error('Refund failed'); },
  });

  const handleRefund = (values: RefundForm) => {
    if (!refundTarget) return;
    setGatewaySimulating(true);
    refundMut.mutate({ id: refundTarget.id, data: values });
  };

  const columns = [
    { key: 'id', header: 'ID', render: (p: Payment) => <span style={{ color: 'var(--color-gold)', fontWeight: 600 }}>#{p.id}</span> },
    { key: 'order', header: 'Order', render: (p: Payment) => `#${p.order?.id ?? '—'}` },
    { key: 'amount', header: 'Amount', render: (p: Payment) => <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>${p.amount?.toLocaleString()}</span> },
    { key: 'status', header: 'Status', render: (p: Payment) => <Badge status={p.status} /> },
    { key: 'paymentMethod', header: 'Method', render: (p: Payment) => p.paymentMethod?.replace('_', ' ') ?? '—' },
    { key: 'mockTransactionId', header: 'Transaction ID', render: (p: Payment) => <span style={{ fontSize: 11, color: 'var(--color-text-muted)', fontFamily: 'monospace' }}>{p.mockTransactionId ?? '—'}</span> },
    { key: 'createdAt', header: 'Date', render: (p: Payment) => <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{format(new Date(p.createdAt), 'MMM d, HH:mm')}</span> },
    { key: 'actions', header: 'Actions', render: (p: Payment) => (
      isSuperAdmin && p.status === 'COMPLETED' ? (
        <Button size="sm" variant="danger" onClick={() => { setRefundTarget(p); reset({ amount: p.amount }); }}>
          <RefreshCw size={11} /> Refund
        </Button>
      ) : null
    )},
  ];

  return (
    <div className="page-enter">
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, color: 'var(--color-text-primary)' }}>Payments</h2>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>{pageData.totalElements} transactions</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, background: 'var(--color-bg-card)', padding: '12px 16px', borderRadius: 'var(--radius-card)', border: '1px solid var(--color-border)' }}>
        {['', 'PENDING', 'COMPLETED', 'FAILED', 'REFUNDED'].map((s) => (
          <button key={s} onClick={() => { setStatusFilter(s); setPage(0); }}
            style={{
              padding: '6px 14px', borderRadius: 20, border: '1px solid var(--color-border)',
              background: statusFilter === s ? 'var(--color-gold)' : 'var(--color-bg-secondary)',
              color: statusFilter === s ? 'var(--color-bg-primary)' : 'var(--color-text-muted)',
              cursor: 'pointer', fontSize: 12, fontWeight: statusFilter === s ? 600 : 400,
              transition: 'all 0.15s',
            }}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {!isSuperAdmin && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'rgba(212,135,42,0.08)', border: '1px solid rgba(212,135,42,0.2)', borderRadius: 8, marginBottom: 12, fontSize: 12, color: 'var(--color-warning)' }}>
          <AlertCircle size={13} />
          Refund processing is restricted to Super Admin. View Only.
        </div>
      )}

      <DataTable columns={columns} data={pageData.content} totalPages={pageData.totalPages} currentPage={page} onPageChange={setPage} loading={isLoading} />

      {/* Refund modal with mock gateway simulation */}
      <Modal open={!!refundTarget} onClose={() => { setRefundTarget(null); reset(); }} title="Process Refund" width={440}>
        <div style={{ marginBottom: 16, padding: '12px 16px', background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 8 }}>
          <p style={{ fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 3 }}>Transaction</p>
          <p style={{ fontSize: 12, fontFamily: 'monospace', color: 'var(--color-gold)' }}>{refundTarget?.mockTransactionId}</p>
        </div>

        {gatewaySimulating && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            style={{ textAlign: 'center', padding: '24px 0', marginBottom: 16 }}
          >
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              border: '3px solid rgba(201,168,76,0.2)',
              borderTopColor: '#C9A84C',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 12px',
            }} />
            <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Connecting to payment gateway…</p>
            <p style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>Processing refund (mock gateway ~500ms)</p>
          </motion.div>
        )}

        {!gatewaySimulating && (
          <form onSubmit={handleSubmit(handleRefund)}>
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Refund Amount ($)</label>
              <input {...register('amount')} type="number" step="0.01" style={inputStyle} />
              {errors.amount && <p style={{ color: 'var(--color-error)', fontSize: 11, marginTop: 3 }}>{errors.amount.message}</p>}
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Reason</label>
              <textarea {...register('reason')} rows={3} style={{ ...inputStyle, resize: 'vertical' }} placeholder="Customer requested cancellation…" />
              {errors.reason && <p style={{ color: 'var(--color-error)', fontSize: 11, marginTop: 3 }}>{errors.reason.message}</p>}
            </div>
            <p style={{ fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 14 }}>
              5% gateway failure rate simulated. Amount will be deducted from payment.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <Button variant="secondary" onClick={() => setRefundTarget(null)}>Cancel</Button>
              <Button type="submit" variant="danger"><RefreshCw size={12} /> Process Refund</Button>
            </div>
          </form>
        )}
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </Modal>
    </div>
  );
}
