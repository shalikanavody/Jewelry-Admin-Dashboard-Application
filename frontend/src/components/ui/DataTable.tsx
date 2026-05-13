import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
  width?: string;
}

interface Props<T> {
  columns: Column<T>[];
  data: T[];
  totalPages: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  loading?: boolean;
  emptyMessage?: string;
}

export function DataTable<T extends { id: number }>({
  columns, data, totalPages, currentPage, onPageChange, loading, emptyMessage = 'No data found'
}: Props<T>) {
  return (
    <div style={{
      background: 'var(--color-bg-card)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-card)',
      overflow: 'hidden',
    }}>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
              {columns.map((col) => (
                <th key={col.key} style={{
                  padding: '12px 16px', textAlign: 'left',
                  fontSize: '11px', fontWeight: 600,
                  color: 'var(--color-text-muted)',
                  letterSpacing: '0.8px', textTransform: 'uppercase',
                  width: col.width,
                  background: 'var(--color-bg-secondary)',
                }}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  {columns.map((col) => (
                    <td key={col.key} style={{ padding: '12px 16px' }}>
                      <div style={{
                        height: 16, borderRadius: 4,
                        background: 'var(--color-border)',
                        animation: 'pulse 1.5s ease-in-out infinite',
                        width: '70%',
                      }} />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={{
                  padding: '48px', textAlign: 'center',
                  color: 'var(--color-text-muted)', fontSize: '14px',
                }}>
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr key={row.id} style={{
                  borderBottom: '1px solid var(--color-border)',
                  transition: 'background 0.15s',
                }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-bg-card-hover)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  {columns.map((col) => (
                    <td key={col.key} style={{
                      padding: '12px 16px', fontSize: '13px',
                      color: 'var(--color-text-body)',
                    }}>
                      {col.render ? col.render(row) : String((row as Record<string, unknown>)[col.key] ?? '')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid var(--color-border)',
          display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px',
        }}>
          <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 0}
            style={{
              width: 32, height: 32, borderRadius: 6, border: '1px solid var(--color-border)',
              background: 'var(--color-bg-card)', cursor: currentPage === 0 ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              opacity: currentPage === 0 ? 0.4 : 1,
            }}>
            <ChevronLeft size={14} color="var(--color-text-muted)" />
          </button>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
            {currentPage + 1} / {totalPages}
          </span>
          <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage >= totalPages - 1}
            style={{
              width: 32, height: 32, borderRadius: 6, border: '1px solid var(--color-border)',
              background: 'var(--color-bg-card)', cursor: currentPage >= totalPages - 1 ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              opacity: currentPage >= totalPages - 1 ? 0.4 : 1,
            }}>
            <ChevronRight size={14} color="var(--color-text-muted)" />
          </button>
        </div>
      )}
    </div>
  );
}
