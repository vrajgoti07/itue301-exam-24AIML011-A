// frontend/src/components/Spinner.jsx

// Accessible pure-CSS loading spinner
export default function Spinner({ size = 18, label = 'Loading…' }) {
  return (
    <span
      className="spinner"
      style={{ width: size, height: size }}
      role="status"
      aria-label={label}
    />
  );
}
