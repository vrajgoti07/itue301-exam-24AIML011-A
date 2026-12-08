// frontend/src/components/ParcelCard.jsx
import { useState } from 'react';
import { MapPin, Scale, Zap, Copy, Check, Trash2, Truck } from 'lucide-react';
import StatusBadge, { STATUS_COLOR_MAP } from './StatusBadge';
import Stepper from './Stepper';
import Button from './Button';

// Formats rupee amounts cleanly using Indian numbering (e.g. ₹1,350)
const inrFormatter = new Intl.NumberFormat('en-IN');

/**
 * PRESENTATIONAL component (never makes API calls).
 * Receives parcel fields as props and delegates cancellation back to the parent via onCancel(trackingId).
 */
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
  originHub,
  style,
}) {
  const [copied, setCopied] = useState(false);
  const statusColor = STATUS_COLOR_MAP[status]?.color || 'blue';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(trackingId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <article
      className={`parcel-card parcel-accent-${statusColor}`}
      style={style}
      aria-label={`Parcel ${trackingId} to ${destinationCity}`}
    >
      {/* Top Row: Tracking ID + Copy button + Status Pill */}
      <div className="parcel-card-top">
        <div className="parcel-tracking-group">
          <span className="parcel-tracking-id" title="Tracking ID">
            {trackingId}
          </span>
          <button
            type="button"
            className="icon-copy-btn"
            onClick={handleCopy}
            aria-label={`Copy tracking ID ${trackingId}`}
            title={copied ? 'Copied!' : 'Copy tracking ID'}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
        </div>

        <StatusBadge status={status} />
      </div>

      {/* Destination + Service Type (EXPRESS tag only shown for express) */}
      <div className="parcel-route-row">
        <div className="parcel-destination">
          <MapPin size={16} className="text-brand" aria-hidden="true" />
          <div>
            <span className="parcel-destination-city">{destinationCity}</span>
            {originHub?.city && (
              <span className="parcel-origin-sub">From {originHub.city}</span>
            )}
          </div>
        </div>

        {serviceType === 'express' ? (
          <span className="express-tag">
            <Zap size={12} aria-hidden="true" />
            <span>EXPRESS</span>
          </span>
        ) : (
          <span className="standard-tag">
            <Truck size={12} aria-hidden="true" />
            <span>{serviceType}</span>
          </span>
        )}
      </div>

      {/* Horizontal delivery progress stepper derived strictly from status */}
      <Stepper status={status} />

      {/* Bottom Metrics + Conditional Cancel button (ONLY when status === 'booked') */}
      <div className="parcel-card-footer">
        <div className="parcel-metrics">
          <span className="parcel-metric">
            <Scale size={14} aria-hidden="true" />
            <span>{weightKg} kg</span>
          </span>
          <span className="parcel-charge">
            ₹{inrFormatter.format(Number(charge) || 0)}
          </span>
        </div>

        {status === 'booked' && typeof onCancel === 'function' && (
          <Button
            variant="danger"
            size="sm"
            onClick={() => onCancel(trackingId)}
            aria-label={`Cancel parcel ${trackingId}`}
          >
            <Trash2 size={14} aria-hidden="true" />
            <span>Cancel</span>
          </Button>
        )}
      </div>
    </article>
  );
}
