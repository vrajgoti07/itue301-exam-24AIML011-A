// frontend/src/components/StatusBadge.jsx

// Required colour-map object mapping parcel status -> visual colour token & label
export const STATUS_COLOR_MAP = {
  booked: {
    color: 'blue',
    label: 'booked',
    pulse: false,
  },
  'in-transit': {
    color: 'orange',
    label: 'in-transit',
    pulse: true,
  },
  'out-for-delivery': {
    color: 'purple',
    label: 'out-for-delivery',
    pulse: true,
  },
  delivered: {
    color: 'green',
    label: 'delivered',
    pulse: false,
  },
  cancelled: {
    color: 'grey',
    label: 'cancelled',
    pulse: false,
  },
};

// Presentational pill badge with a pulsing indicator for active transit statuses
export default function StatusBadge({ status }) {
  const meta = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.booked;

  return (
    <span className={`status-badge status-badge-${meta.color}`}>
      <span
        className={`status-dot ${meta.pulse ? 'status-dot-pulse' : ''}`}
        aria-hidden="true"
      />
      <span>{meta.label}</span>
    </span>
  );
}
