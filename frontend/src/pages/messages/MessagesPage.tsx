import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Mail, MailOpen, Lock, Send } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { messagesApi } from '../../api/messages';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import type { Message, PageResponse } from '../../types';
import { format } from 'date-fns';

export function MessagesPage() {
  const qc = useQueryClient();
  const isSuperAdmin = useAuthStore((s) => s.user?.role === 'SUPER_ADMIN');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Message | null>(null);
  const [replyText, setReplyText] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['messages', page],
    queryFn: () => messagesApi.list({ page, size: 15 }),
  });

  const { data: detailData } = useQuery({
    queryKey: ['message', selected?.id],
    queryFn: () => selected ? messagesApi.get(selected.id) : null,
    enabled: !!selected,
  });

  const pageData: PageResponse<Message> = data?.data?.data ?? { content: [], totalPages: 0, totalElements: 0, size: 15, number: 0 };
  const detail: Message | null = detailData?.data?.data ?? selected;

  const replyMut = useMutation({
    mutationFn: ({ id, body }: { id: number; body: string }) => messagesApi.reply(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['messages'] });
      qc.invalidateQueries({ queryKey: ['message', selected?.id] });
      toast.success('Reply sent successfully');
      setReplyText('');
    },
    onError: () => toast.error('Failed to send reply'),
  });

  return (
    <div className="page-enter">
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, color: 'var(--color-text-primary)' }}>Messages</h2>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>{pageData.totalElements} messages</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 16, minHeight: 500 }}>
        {/* Inbox list */}
        <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-card)', overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)', fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
            Inbox
          </div>
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} style={{ padding: '14px 16px', borderBottom: '1px solid var(--color-border)' }}>
                <div style={{ height: 12, background: 'var(--color-border)', borderRadius: 4, marginBottom: 6, width: '60%' }} />
                <div style={{ height: 10, background: 'var(--color-border)', borderRadius: 4, width: '40%' }} />
              </div>
            ))
          ) : pageData.content.map((msg) => (
            <motion.div
              key={msg.id}
              onClick={() => setSelected(msg)}
              whileHover={{ x: 3 }}
              style={{
                padding: '14px 16px',
                borderBottom: '1px solid var(--color-border)',
                cursor: 'pointer',
                background: selected?.id === msg.id ? 'var(--color-sidebar-active)' : 'transparent',
                borderLeft: selected?.id === msg.id ? '3px solid var(--color-gold)' : '3px solid transparent',
                transition: 'all 0.15s',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {msg.read
                    ? <MailOpen size={12} color="var(--color-text-muted)" />
                    : <Mail size={12} color="var(--color-gold)" />}
                  <span style={{ fontSize: 13, fontWeight: msg.read ? 400 : 600, color: 'var(--color-text-primary)' }}>
                    {msg.customerName}
                  </span>
                </div>
                <span style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>
                  {format(new Date(msg.createdAt), 'MMM d')}
                </span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginLeft: 18, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {msg.subject}
              </p>
              {!msg.read && (
                <div style={{ marginLeft: 18, marginTop: 3, display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: 'var(--color-gold)' }} />
              )}
            </motion.div>
          ))}
          {/* Pagination */}
          {pageData.totalPages > 1 && (
            <div style={{ padding: '10px 16px', display: 'flex', justifyContent: 'center', gap: 8 }}>
              <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
                style={{ padding: '4px 10px', fontSize: 12, background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: 6, cursor: page === 0 ? 'not-allowed' : 'pointer', opacity: page === 0 ? 0.4 : 1, color: 'var(--color-text-body)' }}>Prev</button>
              <button onClick={() => setPage(p => p + 1)} disabled={page >= pageData.totalPages - 1}
                style={{ padding: '4px 10px', fontSize: 12, background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: 6, cursor: page >= pageData.totalPages - 1 ? 'not-allowed' : 'pointer', opacity: page >= pageData.totalPages - 1 ? 0.4 : 1, color: 'var(--color-text-body)' }}>Next</button>
            </div>
          )}
        </div>

        {/* Message detail */}
        <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-card)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {!selected ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8, color: 'var(--color-text-muted)' }}>
              <Mail size={32} />
              <p style={{ fontSize: 14 }}>Select a message to view</p>
            </div>
          ) : (
            <>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 6 }}>
                  {detail?.subject || '(No subject)'}
                </h3>
                <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                  From: <strong style={{ color: 'var(--color-text-body)' }}>{detail?.customerName}</strong> &lt;{detail?.customerEmail}&gt;
                  &nbsp;·&nbsp;{detail && format(new Date(detail.createdAt), 'MMM d, yyyy HH:mm')}
                </div>
              </div>

              <div style={{ flex: 1, padding: '16px 20px', overflowY: 'auto' }}>
                <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--color-text-body)', whiteSpace: 'pre-wrap', marginBottom: 20 }}>
                  {detail?.body}
                </p>

                {detail?.replyBody && (
                  <div style={{ padding: '14px 16px', background: 'var(--color-bg-secondary)', borderRadius: 8, borderLeft: '3px solid var(--color-gold)', marginBottom: 16 }}>
                    <p style={{ fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 6 }}>
                      Reply from {detail.repliedBy?.name} · {detail.repliedAt && format(new Date(detail.repliedAt), 'MMM d, HH:mm')}
                    </p>
                    <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--color-text-body)', whiteSpace: 'pre-wrap' }}>{detail.replyBody}</p>
                  </div>
                )}
              </div>

              {/* Reply section */}
              <div style={{ padding: '14px 20px', borderTop: '1px solid var(--color-border)' }}>
                {isSuperAdmin ? (
                  !detail?.replyBody ? (
                    <div>
                      <textarea
                        value={replyText}
                        onChange={e => setReplyText(e.target.value)}
                        placeholder="Type your reply…"
                        rows={3}
                        style={{
                          width: '100%', padding: '10px 12px',
                          background: 'var(--color-bg-secondary)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 8, fontSize: 13,
                          color: 'var(--color-text-body)',
                          resize: 'vertical', outline: 'none', marginBottom: 10,
                        }}
                      />
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button loading={replyMut.isPending} onClick={() => {
                          if (replyText.trim() && detail) replyMut.mutate({ id: detail.id, body: replyText });
                        }}>
                          <Send size={12} /> Send Reply
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p style={{ fontSize: 12, color: 'var(--color-success)' }}>✓ Reply sent</p>
                  )
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', background: 'rgba(212,135,42,0.06)', borderRadius: 8 }}>
                    <Lock size={12} color="var(--color-warning)" />
                    <span style={{ fontSize: 12, color: 'var(--color-warning)' }}>View Only — Only Super Admin can reply</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
