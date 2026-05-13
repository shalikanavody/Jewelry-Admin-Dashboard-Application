import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Search, Edit2, Trash2, Package } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { productsApi } from '../../api/products';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import type { Product, PageResponse } from '../../types';

const schema = z.object({
  name: z.string().min(1, 'Name required'),
  category: z.string().min(1, 'Category required'),
  description: z.string().optional(),
  price: z.coerce.number().min(0.01, 'Price required'),
  stockQuantity: z.coerce.number().min(0),
  imageUrl: z.string().optional(),
  active: z.boolean().default(true),
});
type FormValues = z.infer<typeof schema>;

const CATEGORIES = ['Rings', 'Earrings', 'Necklaces', 'Bracelets', 'Accessories'];

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 5, letterSpacing: '0.5px', textTransform: 'uppercase', fontWeight: 500 }}>{label}</label>
      {children}
    </div>
  );
}

const inputStyle = {
  width: '100%', padding: '9px 12px',
  background: 'var(--color-bg-secondary)',
  border: '1px solid var(--color-border)',
  borderRadius: 8, fontSize: 13,
  color: 'var(--color-text-body)',
  outline: 'none',
};

export function ProductsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['products', page, search, category],
    queryFn: () => productsApi.list({ page, size: 10, search, category }),
  });

  const pageData: PageResponse<Product> = data?.data?.data ?? { content: [], totalPages: 0, totalElements: 0, size: 10, number: 0 };

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { active: true },
  });

  const createMut = useMutation({
    mutationFn: (d: FormValues) => productsApi.create(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['products'] }); toast.success('Product created'); setModalOpen(false); reset(); },
    onError: () => toast.error('Failed to create product'),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormValues }) => productsApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['products'] }); toast.success('Product updated'); setEditing(null); reset(); },
    onError: () => toast.error('Failed to update product'),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => productsApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['products'] }); toast.success('Product removed'); setDeleteTarget(null); },
    onError: () => toast.error('Failed to delete product'),
  });

  const openEdit = (p: Product) => {
    setEditing(p);
    reset({ name: p.name, category: p.category, description: p.description, price: p.price, stockQuantity: p.stockQuantity, imageUrl: p.imageUrl, active: p.active });
  };

  const onSubmit = (values: FormValues) => {
    if (editing) updateMut.mutate({ id: editing.id, data: values });
    else createMut.mutate(values);
  };

  const columns = [
    { key: 'imageUrl', header: '', width: '60px', render: (p: Product) => (
      <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--color-bg-secondary)', overflow: 'hidden' }}>
        {p.imageUrl ? <img src={p.imageUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Package size={18} color="var(--color-text-muted)" style={{ margin: '11px' }} />}
      </div>
    )},
    { key: 'name', header: 'Product' },
    { key: 'category', header: 'Category' },
    { key: 'price', header: 'Price', render: (p: Product) => <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>${p.price.toLocaleString()}</span> },
    { key: 'stockQuantity', header: 'Stock', render: (p: Product) => (
      <span style={{ color: p.stockQuantity <= 5 ? 'var(--color-warning)' : 'inherit', fontWeight: p.stockQuantity <= 5 ? 600 : 400 }}>
        {p.stockQuantity} {p.stockQuantity <= 5 ? '⚠' : ''}
      </span>
    )},
    { key: 'active', header: 'Status', render: (p: Product) => <Badge status={p.active ? 'DELIVERED' : 'CANCELLED'} /> },
    { key: 'actions', header: 'Actions', render: (p: Product) => (
      <div style={{ display: 'flex', gap: 6 }}>
        <Button size="sm" variant="secondary" onClick={() => openEdit(p)}><Edit2 size={12} /></Button>
        <Button size="sm" variant="danger" onClick={() => setDeleteTarget(p)}><Trash2 size={12} /></Button>
      </div>
    )},
  ];

  return (
    <div className="page-enter">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, color: 'var(--color-text-primary)' }}>Products</h2>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>{pageData.totalElements} items in catalog</p>
        </div>
        <Button onClick={() => { setModalOpen(true); setEditing(null); reset({ active: true }); }}>
          <Plus size={14} /> Add Product
        </Button>
      </div>

      {/* Filters */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{
        display: 'flex', gap: 12, marginBottom: 16,
        background: 'var(--color-bg-card)', padding: '12px 16px',
        borderRadius: 'var(--radius-card)', border: '1px solid var(--color-border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, background: 'var(--color-bg-secondary)', borderRadius: 8, padding: '7px 12px', border: '1px solid var(--color-border)' }}>
          <Search size={13} color="var(--color-text-muted)" />
          <input placeholder="Search products…" value={search} onChange={e => { setSearch(e.target.value); setPage(0); }}
            style={{ background: 'none', border: 'none', outline: 'none', fontSize: 13, color: 'var(--color-text-body)', width: '100%' }} />
        </div>
        <select value={category} onChange={e => { setCategory(e.target.value); setPage(0); }}
          style={{ ...inputStyle, width: 'auto', minWidth: 140 }}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </motion.div>

      <DataTable columns={columns} data={pageData.content} totalPages={pageData.totalPages}
        currentPage={page} onPageChange={setPage} loading={isLoading} />

      {/* Create/Edit Modal */}
      <Modal open={modalOpen || !!editing} onClose={() => { setModalOpen(false); setEditing(null); reset(); }}
        title={editing ? 'Edit Product' : 'Add New Product'} width={520}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <FieldRow label="Product Name">
            <input {...register('name')} style={inputStyle} placeholder="Diamond Solitaire Ring" />
            {errors.name && <p style={{ color: 'var(--color-error)', fontSize: 11, marginTop: 3 }}>{errors.name.message}</p>}
          </FieldRow>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <FieldRow label="Category">
              <select {...register('category')} style={inputStyle}>
                <option value="">Select…</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.category && <p style={{ color: 'var(--color-error)', fontSize: 11, marginTop: 3 }}>{errors.category.message}</p>}
            </FieldRow>
            <FieldRow label="Price ($)">
              <input {...register('price')} type="number" step="0.01" style={inputStyle} placeholder="999.99" />
              {errors.price && <p style={{ color: 'var(--color-error)', fontSize: 11, marginTop: 3 }}>{errors.price.message}</p>}
            </FieldRow>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <FieldRow label="Stock Quantity">
              <input {...register('stockQuantity')} type="number" style={inputStyle} placeholder="10" />
            </FieldRow>
            <FieldRow label="Image URL">
              <input {...register('imageUrl')} style={inputStyle} placeholder="https://…" />
            </FieldRow>
          </div>
          <FieldRow label="Description">
            <textarea {...register('description')} rows={3} style={{ ...inputStyle, resize: 'vertical' }} placeholder="Product description…" />
          </FieldRow>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
            <Button variant="secondary" onClick={() => { setModalOpen(false); setEditing(null); reset(); }}>Cancel</Button>
            <Button type="submit" loading={createMut.isPending || updateMut.isPending}>
              {editing ? 'Save Changes' : 'Create Product'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Remove Product" width={400}>
        <p style={{ fontSize: 14, color: 'var(--color-text-body)', marginBottom: 20 }}>
          Are you sure you want to deactivate <strong>{deleteTarget?.name}</strong>? This action can be reversed.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button variant="danger" loading={deleteMut.isPending} onClick={() => deleteTarget && deleteMut.mutate(deleteTarget.id)}>
            Remove Product
          </Button>
        </div>
      </Modal>
    </div>
  );
}
