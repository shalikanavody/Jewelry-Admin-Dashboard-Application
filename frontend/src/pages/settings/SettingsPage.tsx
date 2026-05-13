import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Save, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { settingsApi } from '../../api/settings';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';

const pwSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).regex(/^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])/, 'Must have uppercase, number, special char'),
});
type PwForm = z.infer<typeof pwSchema>;

const inputStyle = (disabled?: boolean): React.CSSProperties => ({
  width: '100%', padding: '9px 12px',
  background: disabled ? 'var(--color-bg-primary)' : 'var(--color-bg-secondary)',
  border: '1px solid var(--color-border)',
  borderRadius: 8, fontSize: 13,
  color: disabled ? 'var(--color-text-muted)' : 'var(--color-text-body)',
  outline: 'none',
  cursor: disabled ? 'not-allowed' : 'text',
});

const ADMIN_EDITABLE = ['notifications_email', 'notifications_orders', 'shop_email', 'shop_phone'];

function SettingSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-card)', marginBottom: 16, overflow: 'hidden' }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)', fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)', fontFamily: 'var(--font-display)' }}>
        {title}
      </div>
      <div style={{ padding: '20px' }}>{children}</div>
    </motion.div>
  );
}

export function SettingsPage() {
  const qc = useQueryClient();
  const isSuperAdmin = useAuthStore((s) => s.user?.role === 'SUPER_ADMIN');
  const [localSettings, setLocalSettings] = useState<Record<string, string>>({});

  const { data } = useQuery({
    queryKey: ['settings'],
    queryFn: settingsApi.get,
  });

  const settings: Record<string, string> = data?.data?.data ?? {};

  useEffect(() => {
    if (Object.keys(settings).length > 0) setLocalSettings(settings);
  }, [data]);

  const updateMut = useMutation({
    mutationFn: (d: Record<string, string>) => settingsApi.update(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['settings'] }); toast.success('Settings saved'); },
    onError: () => toast.error('Failed to save settings'),
  });

  const { register, handleSubmit, formState: { errors } } = useForm<PwForm>({ resolver: zodResolver(pwSchema) });

  const pwMut = useMutation({
    mutationFn: (d: PwForm) => settingsApi.changePassword(d.currentPassword, d.newPassword),
    onSuccess: () => toast.success('Password changed successfully'),
    onError: () => toast.error('Current password incorrect'),
  });

  const handleSave = () => {
    const toSave = isSuperAdmin ? localSettings : Object.fromEntries(
      Object.entries(localSettings).filter(([k]) => ADMIN_EDITABLE.includes(k))
    );
    updateMut.mutate(toSave);
  };

  const isEditable = (key: string) => isSuperAdmin || ADMIN_EDITABLE.includes(key);

  const SHOP_FIELDS = ['shop_name', 'shop_email', 'shop_phone', 'shop_address'];
  const COMMERCE_FIELDS = ['currency', 'tax_rate', 'shipping_fee_standard', 'shipping_fee_express', 'low_stock_threshold'];
  const NOTIF_FIELDS = ['notifications_email', 'notifications_orders', 'maintenance_mode'];

  return (
    <div className="page-enter" style={{ maxWidth: 800 }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, color: 'var(--color-text-primary)' }}>Settings</h2>
        {!isSuperAdmin && (
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--color-warning)' }}>
            <Lock size={12} /> Some settings are restricted to Super Admin
          </div>
        )}
      </div>

      {/* Shop Info */}
      <SettingSection title="Shop Information">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {SHOP_FIELDS.map(key => (
            <div key={key} style={{ gridColumn: key === 'shop_address' ? '1 / -1' : 'auto' }}>
              <label style={{ display: 'block', fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {key.replace('shop_', '').replace('_', ' ')}
                {!isEditable(key) && <span style={{ color: 'var(--color-warning)', marginLeft: 4 }}>🔒</span>}
              </label>
              <input
                value={localSettings[key] ?? ''}
                onChange={e => setLocalSettings(p => ({ ...p, [key]: e.target.value }))}
                disabled={!isEditable(key)}
                style={inputStyle(!isEditable(key))}
              />
            </div>
          ))}
        </div>
      </SettingSection>

      {/* Commerce */}
      <SettingSection title="Commerce & Pricing">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
          {COMMERCE_FIELDS.map(key => (
            <div key={key}>
              <label style={{ display: 'block', fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {key.replace(/_/g, ' ')}
                {!isEditable(key) && <span style={{ color: 'var(--color-warning)', marginLeft: 4 }}>🔒</span>}
              </label>
              <input
                value={localSettings[key] ?? ''}
                onChange={e => setLocalSettings(p => ({ ...p, [key]: e.target.value }))}
                disabled={!isEditable(key)}
                style={inputStyle(!isEditable(key))}
              />
            </div>
          ))}
        </div>
      </SettingSection>

      {/* Notifications */}
      <SettingSection title="Notifications & System">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {NOTIF_FIELDS.map(key => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'var(--color-bg-secondary)', borderRadius: 8 }}>
              <div>
                <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text-body)' }}>{key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
              </div>
              <button
                onClick={() => isEditable(key) && setLocalSettings(p => ({ ...p, [key]: p[key] === 'true' ? 'false' : 'true' }))}
                disabled={!isEditable(key)}
                style={{
                  width: 44, height: 24, borderRadius: 12,
                  background: localSettings[key] === 'true' ? 'var(--color-gold)' : 'var(--color-border)',
                  border: 'none', cursor: isEditable(key) ? 'pointer' : 'not-allowed',
                  position: 'relative', transition: 'background 0.2s',
                  opacity: isEditable(key) ? 1 : 0.5,
                }}
              >
                <div style={{
                  width: 18, height: 18, borderRadius: '50%', background: '#fff',
                  position: 'absolute', top: 3,
                  left: localSettings[key] === 'true' ? 23 : 3,
                  transition: 'left 0.2s',
                }} />
              </button>
            </div>
          ))}
        </div>
      </SettingSection>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 24 }}>
        <Button onClick={handleSave} loading={updateMut.isPending}><Save size={13} /> Save Settings</Button>
      </div>

      {/* Change Password */}
      <SettingSection title="Change Password">
        <form onSubmit={handleSubmit((v) => pwMut.mutate(v))} style={{ maxWidth: 380 }}>
          {[
            { label: 'Current Password', key: 'currentPassword' },
            { label: 'New Password', key: 'newPassword' },
          ].map(({ label, key }) => (
            <div key={key} style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</label>
              <input {...register(key as keyof PwForm)} type="password" style={inputStyle()} />
              {errors[key as keyof PwForm] && <p style={{ color: 'var(--color-error)', fontSize: 11, marginTop: 3 }}>{errors[key as keyof PwForm]?.message}</p>}
            </div>
          ))}
          <Button type="submit" loading={pwMut.isPending}><Lock size={13} /> Change Password</Button>
        </form>
      </SettingSection>
    </div>
  );
}
