const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  PENDING:    { bg: 'rgba(212,135,42,0.15)',  text: '#D4872A' },
  PROCESSING: { bg: 'rgba(74,155,142,0.15)',  text: '#4A9B8E' },
  SHIPPED:    { bg: 'rgba(50,130,230,0.15)',   text: '#3282E6' },
  DELIVERED:  { bg: 'rgba(56,161,105,0.15)',  text: '#38A169' },
  CANCELLED:  { bg: 'rgba(229,62,62,0.15)',   text: '#E53E3E' },
  COMPLETED:  { bg: 'rgba(56,161,105,0.15)',  text: '#38A169' },
  FAILED:     { bg: 'rgba(229,62,62,0.15)',   text: '#E53E3E' },
  REFUNDED:   { bg: 'rgba(128,90,213,0.15)',  text: '#805AD5' },
  SUPER_ADMIN:{ bg: 'rgba(201,168,76,0.15)',  text: '#C9A84C' },
  ADMIN:      { bg: 'rgba(74,155,142,0.15)',  text: '#4A9B8E' },
  ACTIVE:     { bg: 'rgba(56,161,105,0.15)',  text: '#38A169' },
  INACTIVE:   { bg: 'rgba(229,62,62,0.15)',   text: '#E53E3E' },
};

export function Badge({ status }: { status: string }) {
  const colors = STATUS_COLORS[status] ?? { bg: 'rgba(128,128,128,0.1)', text: '#888' };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '3px 10px', borderRadius: '20px',
      fontSize: '11px', fontWeight: 600, letterSpacing: '0.4px',
      background: colors.bg, color: colors.text,
      textTransform: 'uppercase',
    }}>
      {status.replace('_', ' ')}
    </span>
  );
}
