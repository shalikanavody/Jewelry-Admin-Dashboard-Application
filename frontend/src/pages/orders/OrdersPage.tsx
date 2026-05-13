import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { ordersApi } from '../../api/orders';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import type { Order, PageResponse } from '../../types';
import { format } from 'date-fns';

const ORDER_STATUSES = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

const inputStyle = {
  width: '100%', padding: '9px 12px',
  background: 'var(--color-bg-secondary)',
  border: '1px solid var(--color-border)',
  borderRadius: 8, fontSize: 13,
  color: 'var(--color-text-body)',
  outline: 'none',
};

export function OrdersPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusTarget, setStatusTarget] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['orders', page, statusFilter],
    queryFn: () => ordersApi.list({ page, size: 10, status: statusFilter }),
  });

  const pageData: PageResponse<Order> = data?.data?.data ?? { content: [], totalPages: 0, totalElements: 0, size: 10, number: 0 };

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => ordersApi.updateStatus(id, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['orders'] }); toast.success('Order status updated'); setStatusTarget(null); },
    onError: () => toast.error('Failed to update status'),
  });

  const downloadInvoice = async (orderId: number) => {
    try {
      const res = await ordersApi.getInvoice(orderId);
      const url = window.URL.createObjectURL(new Blob([res.data as BlobPart], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${orderId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('Failed to download invoice');
    }
  };

  const columns = [
    { key: 'id', header: 'Order #', render: (o: Order) => <span style={{ fontWeight: 600, color: 'var(--color-gold)' }}>#{o.id}</span> },
    { key: 'customer', header: 'Customer', render: (o: Order) => o.customer?.name ?? '—' },
    { key: 'status', header: 'Status', render: (o: Order) => <Badge status={o.status} /> },
    { key: 'totalAmount', header: 'Total', render: (o: Order) => <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>${o.totalAmount?.toLocaleString()}</span> },
    { key: 'createdAt', header: 'Date', render: (o: Order) => <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{format(new Date(o.createdAt), 'MMM d, yyyy')}</span> },
    { key: 'actions', header: 'Actions', render: (o: Order) => (
      <div style={{ display: 'flex', gap: 6 }}>
        <Button size="sm" variant="secondary" onClick={() => setSelectedOrder(o)}><FileText size={12} /></Button>
        <Button size="sm" variant="secondary" onClick={() => { setStatusTarget(o); setNewStatus(o.status); }}>Update</Button>
        <Button size="sm" variant="ghost" onClick={() => downloadInvoice(o.id)}><Download size={12} /></Button>
      </div>
    )},
  ];

  return (
    <div className="page-enter">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, color: 'var(--color-text-primary)' }}>Orders</h2>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>{pageData.totalElements} total orders</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, background: 'var(--color-bg-card)', padding: '12px 16px', borderRadius: 'var(--radius-card)', border: '1px solid var(--color-border)' }}>
        {['', ...ORDER_STATUSES].map((s) => (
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

      <DataTable columns={columns} data={pageData.content} totalPages={pageData.totalPages} currentPage={page} onPageChange={setPage} loading={isLoading} />

      {/* Order detail modal */}
      <Modal open={!!selectedOrder} onClose={() => setSelectedOrder(null)} title={`Order #${selectedOrder?.id}`} width={520}>
        {selectedOrder && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
              {[
                { label: 'Customer', value: selectedOrder.customer?.name },
                { label: 'Status', value: selectedOrder.status },
                { label: 'Date', value: format(new Date(selectedOrder.createdAt), 'MMM d, yyyy HH:mm') },
                { label: 'Total', value: `$${selectedOrder.totalAmount?.toLocaleString()}` },
              ].map(({ label, value }) => (
                <div key={label} style={{ background: 'var(--color-bg-secondary)', padding: '10px 14px', borderRadius: 8 }}>
                  <p style={{ fontSize: 10, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 3 }}>{label}</p>
                  <p style={{ fontSize: 14, color: 'var(--color-text-primary)', fontWeight: 600 }}>{value}</p>
                </div>
              ))}
            </div>
            {selectedOrder.items?.map(item => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--color-border)', fontSize: 13 }}>
                <span>{item.product?.name} × {item.quantity}</span>
                <span style={{ fontWeight: 600 }}>${(item.unitPrice * item.quantity).toLocaleString()}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
              <Button variant="secondary" onClick={() => downloadInvoice(selectedOrder.id)}><Download size={13} /> Download Invoice</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Status update modal */}
      <Modal open={!!statusTarget} onClose={() => setStatusTarget(null)} title="Update Order Status" width={380}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>New Status</label>
          <select value={newStatus} onChange={e => setNewStatus(e.target.value)} style={inputStyle}>
            {ORDER_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button variant="secondary" onClick={() => setStatusTarget(null)}>Cancel</Button>
          <Button loading={statusMut.isPending} onClick={() => statusTarget && statusMut.mutate({ id: statusTarget.id, status: newStatus })}>Update Status</Button>
        </div>
      </Modal>
    </div>
  );
}
