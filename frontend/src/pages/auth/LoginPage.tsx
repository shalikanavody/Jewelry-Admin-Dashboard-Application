import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Mail, Lock, Gem } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { authApi } from '../../api/auth';
import { useAuthStore } from '../../store/authStore';

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});
type FormValues = z.infer<typeof schema>;

// Floating diamond SVG element
function DiamondParticle({ style }: { style: React.CSSProperties }) {
  return (
    <div style={{ position: 'absolute', ...style }}>
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <polygon
          points="6,0 12,6 6,12 0,6"
          fill="none"
          stroke="rgba(201,168,76,0.6)"
          strokeWidth="0.8"
        />
      </svg>
    </div>
  );
}

const PARTICLES: React.CSSProperties[] = [
  { top: '12%', left: '18%', animationDelay: '0s', animationDuration: '6s', opacity: 0.7 },
  { top: '28%', left: '72%', animationDelay: '1.2s', animationDuration: '5s', opacity: 0.5 },
  { top: '45%', left: '8%', animationDelay: '0.6s', animationDuration: '7s', opacity: 0.6 },
  { top: '60%', left: '55%', animationDelay: '2s', animationDuration: '5.5s', opacity: 0.4 },
  { top: '75%', left: '30%', animationDelay: '0.3s', animationDuration: '6.5s', opacity: 0.7 },
  { top: '85%', left: '80%', animationDelay: '1.8s', animationDuration: '4.5s', opacity: 0.5 },
  { top: '20%', left: '45%', animationDelay: '3s', animationDuration: '7s', opacity: 0.3 },
  { top: '90%', left: '15%', animationDelay: '0.9s', animationDuration: '5.5s', opacity: 0.6 },
  { top: '38%', left: '88%', animationDelay: '2.4s', animationDuration: '6s', opacity: 0.4 },
  { top: '68%', left: '65%', animationDelay: '1.5s', animationDuration: '8s', opacity: 0.5 },
];

export function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const token = useAuthStore((s) => s.token);
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  useEffect(() => {
    if (token) {
      const role = useAuthStore.getState().user?.role;
      navigate(role === 'SUPER_ADMIN' ? '/super-admin/dashboard' : '/admin/dashboard', { replace: true });
    }
  }, [token, navigate]);

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    try {
      const res = await authApi.login(values.email, values.password);
      const data = res.data.data;
      setAuth(data.token, {
        id: data.userId,
        name: data.name,
        email: data.email,
        role: data.role as 'SUPER_ADMIN' | 'ADMIN',
      });
      toast.success(`Welcome back, ${data.name}`);
      navigate(data.role === 'SUPER_ADMIN' ? '/super-admin/dashboard' : '/admin/dashboard', { replace: true });
    } catch {
      toast.error('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes floatDiamond {
          0%, 100% { transform: translateY(0px) rotate(0deg) scale(1); opacity: 0.6; }
          33%  { transform: translateY(-16px) rotate(90deg) scale(1.15); opacity: 0.9; }
          66%  { transform: translateY(-8px) rotate(180deg) scale(0.85); opacity: 0.4; }
        }
        @keyframes goldPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(201,168,76,0.3); }
          50%       { box-shadow: 0 0 0 8px rgba(201,168,76,0); }
        }
        @keyframes shimmer {
          0%   { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
        @keyframes scanLine {
          0%   { transform: translateY(-100%); }
          100% { transform: translateY(100vh); }
        }
        .float-particle { animation: floatDiamond var(--dur, 6s) ease-in-out var(--delay, 0s) infinite; }
        .gold-btn:hover { filter: brightness(1.1); transform: translateY(-1px); }
        .gold-btn:active { transform: translateY(0px); }
        .input-field:focus { outline: none; }
      `}</style>

      <div style={{
        display: 'flex',
        height: '100vh',
        width: '100vw',
        overflow: 'hidden',
        fontFamily: "'DM Sans', sans-serif",
        background: '#070709',
      }}>

        {/* LEFT PANEL — Dark luxury with bg-3.jpg */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          style={{
            flex: '0 0 50%',
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'flex-end',
            padding: '56px 52px',
          }}
        >
          {/* bg-3.jpg: Dark moody jewelry store — perfect for this panel */}
          <div style={{
            position: 'absolute', inset: 0,
            backgroundImage: 'url(/images/bg-3.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'brightness(0.45) saturate(0.8)',
          }} />

          {/* Deep gradient overlay */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(135deg, rgba(7,7,9,0.85) 0%, rgba(10,10,20,0.6) 60%, rgba(30,15,5,0.5) 100%)',
          }} />

          {/* Subtle scan-line texture */}
          <div style={{
            position: 'absolute', inset: 0,
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.08) 2px, rgba(0,0,0,0.08) 4px)',
            pointerEvents: 'none',
          }} />

          {/* Gold diagonal Art Deco lines */}
          <div style={{
            position: 'absolute', inset: 0,
            backgroundImage: `repeating-linear-gradient(
              45deg,
              rgba(201,168,76,0.04) 0px,
              rgba(201,168,76,0.04) 1px,
              transparent 1px,
              transparent 14px
            )`,
            pointerEvents: 'none',
          }} />

          {/* Floating diamond particles */}
          {PARTICLES.map((p, i) => (
            <div
              key={i}
              className="float-particle"
              style={{
                position: 'absolute',
                ...p,
                '--dur': p.animationDuration,
                '--delay': p.animationDelay,
              } as React.CSSProperties}
            >
              <DiamondParticle style={{}} />
            </div>
          ))}

          {/* Top-left logo mark */}
          <div style={{
            position: 'absolute', top: 40, left: 52,
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <motion.div
              initial={{ rotate: -30, scale: 0 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ delay: 0.4, type: 'spring', stiffness: 200 }}
              style={{
                width: 40, height: 40, borderRadius: 10,
                background: 'linear-gradient(135deg, #C9A84C 0%, #F0D080 60%, #9A7A30 100%)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 20px rgba(201,168,76,0.4)',
              }}
            >
              <Gem size={20} color="#0A0A0F" strokeWidth={1.8} />
            </motion.div>
            <div>
              <div style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 18, fontWeight: 700, letterSpacing: '1px',
                color: '#F0D080',
              }}>Jayalath</div>
              <div style={{
                fontSize: 9, letterSpacing: '2.5px', textTransform: 'uppercase',
                color: 'rgba(201,168,76,0.55)',
                fontWeight: 500,
              }}>JEWELRY ADMIN</div>
            </div>
          </div>

          {/* Bottom headline text */}
          <div style={{ position: 'relative', zIndex: 1 }}>
            {/* Decorative gold top line */}
            <div style={{
              width: 40, height: 2,
              background: 'linear-gradient(90deg, #C9A84C, transparent)',
              marginBottom: 20,
            }} />

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.7 }}
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 42, fontWeight: 400,
                lineHeight: 1.15,
                color: '#F5EDD8',
                letterSpacing: '-0.5px',
                marginBottom: 16,
                maxWidth: 380,
              }}
            >
              The Art of{' '}
              <em style={{ color: '#F0D080', fontStyle: 'italic' }}>Elegant</em>
              {' '}Commerce
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65, duration: 0.6 }}
              style={{
                fontSize: 14, lineHeight: 1.7,
                color: 'rgba(240,221,185,0.55)',
                maxWidth: 320,
                marginBottom: 32,
              }}
            >
              Manage your jewelry collections, orders, and clientele with precision and grace.
            </motion.p>

            {/* Bottom credential hints */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              style={{
                display: 'flex', gap: 12,
              }}
            >
              {[
                { role: 'Super Admin', email: 'superadmin@jewelryadmin.com' },
                { role: 'Admin', email: 'admin@jewelryadmin.com' },
              ].map((c) => (
                <div key={c.role} style={{
                  padding: '8px 14px',
                  border: '1px solid rgba(201,168,76,0.2)',
                  borderRadius: 8,
                  background: 'rgba(201,168,76,0.05)',
                }}>
                  <div style={{ fontSize: 10, color: '#C9A84C', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 2 }}>
                    {c.role}
                  </div>
                  <div style={{ fontSize: 11, color: 'rgba(240,221,185,0.5)' }}>{c.email}</div>
                  <div style={{ fontSize: 11, color: 'rgba(240,221,185,0.4)' }}>Admin@123</div>
                </div>
              ))}
            </motion.div>
          </div>
        </motion.div>

        {/* RIGHT PANEL — Glassmorphic form */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          style={{
            flex: '0 0 50%',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(160deg, #0D0D18 0%, #100E15 50%, #0A080F 100%)',
            padding: '40px',
          }}
        >
          {/* Subtle radial glow behind the form */}
          <div style={{
            position: 'absolute',
            width: 500, height: 500,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(201,168,76,0.06) 0%, transparent 70%)',
            top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
          }} />

          {/* Corner ornament */}
          <div style={{
            position: 'absolute', top: 32, right: 32,
            width: 24, height: 24,
            borderTop: '1px solid rgba(201,168,76,0.3)',
            borderRight: '1px solid rgba(201,168,76,0.3)',
          }} />
          <div style={{
            position: 'absolute', bottom: 32, left: 32,
            width: 24, height: 24,
            borderBottom: '1px solid rgba(201,168,76,0.3)',
            borderLeft: '1px solid rgba(201,168,76,0.3)',
          }} />

          {/* Form card */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{
              width: '100%',
              maxWidth: 400,
              background: 'rgba(255,255,255,0.035)',
              border: '1px solid rgba(201,168,76,0.18)',
              borderRadius: 20,
              padding: '44px 40px',
              backdropFilter: 'blur(20px)',
              boxShadow: '0 24px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)',
              position: 'relative',
            }}
          >
            {/* Card inner top-left ornament */}
            <div style={{
              position: 'absolute', top: 12, left: 12,
              width: 14, height: 14,
              borderTop: '1px solid rgba(201,168,76,0.4)',
              borderLeft: '1px solid rgba(201,168,76,0.4)',
            }} />
            <div style={{
              position: 'absolute', bottom: 12, right: 12,
              width: 14, height: 14,
              borderBottom: '1px solid rgba(201,168,76,0.4)',
              borderRight: '1px solid rgba(201,168,76,0.4)',
            }} />

            {/* Form header */}
            <div style={{ marginBottom: 36, textAlign: 'center' }}>
              {/* Tiny diamond icon */}
              <motion.div
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                style={{ marginBottom: 16, display: 'inline-block' }}
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <polygon
                    points="12,2 22,12 12,22 2,12"
                    fill="rgba(201,168,76,0.15)"
                    stroke="#C9A84C"
                    strokeWidth="1.2"
                  />
                  <polygon
                    points="12,6 18,12 12,18 6,12"
                    fill="rgba(201,168,76,0.1)"
                    stroke="rgba(201,168,76,0.5)"
                    strokeWidth="0.7"
                  />
                </svg>
              </motion.div>

              <h1 style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 26, fontWeight: 600,
                color: '#F0D080',
                letterSpacing: '0.3px',
                marginBottom: 6,
              }}>Welcome Back</h1>
              <p style={{
                fontSize: 13, color: 'rgba(201,168,76,0.45)',
                letterSpacing: '0.2px',
              }}>Sign in to your admin account</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)}>
              {/* Email field */}
              <div style={{ marginBottom: 18 }}>
                <label style={{
                  display: 'block', fontSize: 11,
                  color: 'rgba(201,168,76,0.6)',
                  letterSpacing: '1px', textTransform: 'uppercase',
                  marginBottom: 8, fontWeight: 500,
                }}>
                  Email Address
                </label>
                <div style={{
                  position: 'relative',
                  border: `1px solid ${focusedField === 'email' ? 'rgba(201,168,76,0.5)' : errors.email ? 'rgba(229,62,62,0.5)' : 'rgba(201,168,76,0.15)'}`,
                  borderRadius: 10,
                  background: focusedField === 'email' ? 'rgba(201,168,76,0.04)' : 'rgba(255,255,255,0.02)',
                  transition: 'all 0.2s ease',
                  boxShadow: focusedField === 'email' ? '0 0 0 3px rgba(201,168,76,0.08)' : 'none',
                }}>
                  <Mail
                    size={15}
                    color={focusedField === 'email' ? '#C9A84C' : 'rgba(201,168,76,0.35)'}
                    style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', transition: 'color 0.2s' }}
                  />
                  <input
                    {...register('email')}
                    type="email"
                    placeholder="admin@jewelryadmin.com"
                    className="input-field"
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    style={{
                      width: '100%', padding: '13px 14px 13px 42px',
                      background: 'none', border: 'none',
                      color: '#F0D080', fontSize: 13,
                      borderRadius: 10,
                      caretColor: '#C9A84C',
                    }}
                    autoComplete="email"
                  />
                </div>
                <AnimatePresence>
                  {errors.email && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      style={{ fontSize: 11, color: '#E53E3E', marginTop: 5, paddingLeft: 4 }}
                    >
                      {errors.email.message}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Password field */}
              <div style={{ marginBottom: 28 }}>
                <label style={{
                  display: 'block', fontSize: 11,
                  color: 'rgba(201,168,76,0.6)',
                  letterSpacing: '1px', textTransform: 'uppercase',
                  marginBottom: 8, fontWeight: 500,
                }}>
                  Password
                </label>
                <div style={{
                  position: 'relative',
                  border: `1px solid ${focusedField === 'password' ? 'rgba(201,168,76,0.5)' : errors.password ? 'rgba(229,62,62,0.5)' : 'rgba(201,168,76,0.15)'}`,
                  borderRadius: 10,
                  background: focusedField === 'password' ? 'rgba(201,168,76,0.04)' : 'rgba(255,255,255,0.02)',
                  transition: 'all 0.2s ease',
                  boxShadow: focusedField === 'password' ? '0 0 0 3px rgba(201,168,76,0.08)' : 'none',
                }}>
                  <Lock
                    size={15}
                    color={focusedField === 'password' ? '#C9A84C' : 'rgba(201,168,76,0.35)'}
                    style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', transition: 'color 0.2s' }}
                  />
                  <input
                    {...register('password')}
                    type={showPw ? 'text' : 'password'}
                    placeholder="••••••••"
                    className="input-field"
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    style={{
                      width: '100%', padding: '13px 44px 13px 42px',
                      background: 'none', border: 'none',
                      color: '#F0D080', fontSize: 13,
                      borderRadius: 10,
                      caretColor: '#C9A84C',
                    }}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    style={{
                      position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer', padding: 4,
                      color: 'rgba(201,168,76,0.35)',
                    }}
                  >
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                <AnimatePresence>
                  {errors.password && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      style={{ fontSize: 11, color: '#E53E3E', marginTop: 5, paddingLeft: 4 }}
                    >
                      {errors.password.message}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Submit button */}
              <motion.button
                type="submit"
                disabled={loading}
                className="gold-btn"
                whileTap={{ scale: 0.98 }}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: loading
                    ? 'rgba(201,168,76,0.4)'
                    : 'linear-gradient(135deg, #C9A84C 0%, #F0D080 50%, #9A7A30 100%)',
                  border: 'none', borderRadius: 10,
                  color: '#0A0A0F', fontSize: 13,
                  fontWeight: 700, letterSpacing: '1.5px',
                  textTransform: 'uppercase',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontFamily: "'DM Sans', sans-serif",
                  transition: 'all 0.2s ease',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  boxShadow: loading ? 'none' : '0 4px 20px rgba(201,168,76,0.3)',
                  animation: !loading ? 'goldPulse 2.5s ease-in-out infinite' : 'none',
                }}
              >
                {loading ? (
                  <>
                    <span style={{
                      width: 14, height: 14, borderRadius: '50%',
                      border: '2px solid rgba(10,10,15,0.4)',
                      borderTopColor: '#0A0A0F',
                      display: 'inline-block',
                      animation: 'spin 0.7s linear infinite',
                    }} />
                    Authenticating…
                  </>
                ) : (
                  <>
                    <Gem size={14} />
                    Sign In to Dashboard
                  </>
                )}
              </motion.button>
            </form>

            {/* Footer */}
            <div style={{
              marginTop: 28, textAlign: 'center',
              fontSize: 11, color: 'rgba(201,168,76,0.25)',
              letterSpacing: '0.3px',
            }}>
              Jayalath Jewelry Management System v1.0
            </div>
          </motion.div>
        </motion.div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
}
