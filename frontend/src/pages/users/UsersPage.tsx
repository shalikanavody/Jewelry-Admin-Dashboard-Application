import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Search, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { usersApi } from '../../api/users';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import type { User, PageResponse } from '../../types';
import { format } from 'date-fns';

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8).optional().or(z.literal('')),
  role: z.enum(['SUPER_ADMIN', 'ADMIN']),
  active: z.boolean().default(true),
});
type FormValues = z.infer<typeof schema>;

const inputStyle = {
  width: '100%', padding: '9px 12px',
  background: 'var(--color-bg-secondary)',
  border: '1px solid var(--color-border)',
  borderRadius: 8, fontSize: 13,
  color: 'var(--color-text-body)',
  outline: 'none',
};

export function UsersPage() {
  const qc = useQueryClient();
  const currentUser = useAuthStore((s) => s.user);
  const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['users', page, search],
    queryFn: () => usersApi.list({ page, size: 10, search }),
  });

  const pageData: PageResponse<User> = data?.data?.data ?? { content: [], totalPages: 0, totalElements: 0, size: 10, number: 0 };

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'ADMIN', active: true },
  });

  const createMut = useMutation({
    mutationFn: (d: FormValues) => usersApi.create(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); toast.success('User created'); setModalOpen(false); reset(); },
    onError: () => toast.error('Failed to create user'),
  });
  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormValues }) => usersApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); toast.success('User updated'); setEditing(null); reset(); },
    onError: () => toast.error('Failed to update user'),
  });
  const deleteMut = useMutation({
    mutationFn: (id: number) => usersApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); toast.success('User deactivated'); setDeleteTarget(null); },
    onError: () => toast.error('Access denied'),
  });

  const openEdit = (u: User) => {
    setEditing(u);
    reset({ name: u.name, email: u.email, role: u.role, active: u.active, password: '' });
  };

  const columns = [
    { key: 'avatar', header: '', width: '48px', render: (u: User) => (
      <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--color-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'var(--color-bg-primary)' }}>
        {u.name.charAt(0)}
      </div>
    )},
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    { key: 'role', header: 'Role', render: (u: User) => <Badge status={u.role} /> },
    { key: 'active', header: 'Status', render: (u: User) => <Badge status={u.active ? 'ACTIVE' : 'INACTIVE'} /> },
    { key: 'createdAt', header: 'Joined', render: (u: User) => <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{format(new Date(u.createdAt), 'MMM d, yyyy')}</span> },
    { key: 'actions', header: 'Actions', render: (u: User) => (
      <div style={{ display: 'flex', gap: 6 }}>
        <Button size="sm" variant="secondary" onClick={() => openEdit(u)}><Edit2 size={12} /></Button>
        {isSuperAdmin && (
          <Button size="sm" variant="danger" onClick={() => setDeleteTarget(u)} disabled={u.id === currentUser?.id}>
            <Trash2 size={12} />
          </Button>
        )}
      </div>
    )},
  ];

  return (
    <div className="page-enter">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, color: 'var(--color-text-primary)' }}>Users</h2>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>{pageData.totalElements} staff members</p>
        </div>
        {isSuperAdmin && <Button onClick={() => { setModalOpen(true); setEditing(null); reset({ role: 'ADMIN', active: true }); }}><Plus size={14} /> Add User</Button>}
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, background: 'var(--color-bg-card)', padding: '12px 16px', borderRadius: 'var(--radius-card)', border: '1px solid var(--color-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, background: 'var(--color-bg-secondary)', borderRadius: 8, padding: '7px 12px', border: '1px solid var(--color-border)' }}>
          <Search size={13} color="var(--color-text-muted)" />
          <input placeholder="Search users…" value={search} onChange={e => { setSearch(e.target.value); setPage(0); }}
            style={{ background: 'none', border: 'none', outline: 'none', fontSize: 13, color: 'var(--color-text-body)', width: '100%' }} />
        </div>
      </div>

      <DataTable columns={columns} data={pageData.content} totalPages={pageData.totalPages} currentPage={page} onPageChange={setPage} loading={isLoading} />

      <Modal open={modalOpen || !!editing} onClose={() => { setModalOpen(false); setEditing(null); reset(); }} title={editing ? 'Edit User' : 'Add New User'}>
        <form onSubmit={handleSubmit((v) => editing ? updateMut.mutate({ id: editing.id, data: v }) : createMut.mutate(v))}>
          {[
            { label: 'Full Name', key: 'name', type: 'text', placeholder: 'Alexandra Thornton' },
            { label: 'Email', key: 'email', type: 'email', placeholder: 'admin@example.com' },
            { label: editing ? 'New Password (leave blank to keep)' : 'Password', key: 'password', type: 'password', placeholder: 'Admin@123' },
          ].map(({ label, key, type, placeholder }) => (
            <div key={key} style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</label>
              <input {...register(key as keyof FormValues)} type={type} placeholder={placeholder} style={inputStyle} />
              {errors[key as keyof FormValues] && <p style={{ color: 'var(--color-error)', fontSize: 11, marginTop: 3 }}>{errors[key as keyof FormValues]?.message}</p>}
            </div>
          ))}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Role</label>
            <select {...register('role')} style={inputStyle}>
              <option value="ADMIN">Admin</option>
              {isSuperAdmin && <option value="SUPER_ADMIN">Super Admin</option>}
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button variant="secondary" onClick={() => { setModalOpen(false); setEditing(null); reset(); }}>Cancel</Button>
            <Button type="submit" loading={createMut.isPending || updateMut.isPending}>{editing ? 'Save' : 'Create User'}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Deactivate User" width={400}>
        <p style={{ fontSize: 14, color: 'var(--color-text-body)', marginBottom: 20 }}>Deactivate <strong>{deleteTarget?.name}</strong>?</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button variant="danger" loading={deleteMut.isPending} onClick={() => deleteTarget && deleteMut.mutate(deleteTarget.id)}>Deactivate</Button>
        </div>
      </Modal>
    </div>
  );
}
