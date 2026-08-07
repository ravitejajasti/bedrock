interface Props {
  message: string;
  code?: string;
  variant?: 'error' | 'warning' | 'info';
  className?: string;
}

export function AlertBanner({
  message,
  code,
  variant = 'error',
  className = '',
}: Props) {
  const label =
    variant === 'error' ? 'Error' : variant === 'warning' ? 'Warning' : 'Info';

  return (
    <div
      role="alert"
      className={`alert alert--${variant} ${className}`}
    >
      <span className="alert__label">{label}:</span>
      <span>
        {message}
        {code && (
          <span
            style={{
              marginLeft: '6px',
              fontFamily: 'var(--font-mono)',
              fontSize: 'var(--text-xs)',
              opacity: 0.75,
            }}
          >
            [{code}]
          </span>
        )}
      </span>
    </div>
  );
}
