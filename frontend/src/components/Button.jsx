// frontend/src/components/Button.jsx
import Spinner from './Spinner';

// Reusable button supporting variants (primary, outline, danger, ghost) and loading state
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`btn btn-${variant} btn-${size} ${loading ? 'btn-loading' : ''} ${className}`.trim()}
      {...rest}
    >
      {loading && <Spinner size={16} label="Processing…" />}
      <span>{children}</span>
    </button>
  );
}
