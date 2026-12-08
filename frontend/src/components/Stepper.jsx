// frontend/src/components/Stepper.jsx
import { Package, Truck, Navigation, CheckCircle2, XCircle } from 'lucide-react';

const STEPS = [
  { key: 'booked', label: 'Booked', Icon: Package },
  { key: 'in-transit', label: 'In transit', Icon: Truck },
  { key: 'out-for-delivery', label: 'Out for delivery', Icon: Navigation },
  { key: 'delivered', label: 'Delivered', Icon: CheckCircle2 },
];

// Horizontal progress bar derived purely from the parcel's status prop
export default function Stepper({ status }) {
  if (status === 'cancelled') {
    return (
      <div className="stepper stepper-cancelled" aria-label="Parcel cancelled">
        <div className="stepper-cancelled-line" />
        <span className="stepper-cancelled-pill">
          <XCircle size={14} aria-hidden="true" />
          <span>Shipment Cancelled</span>
        </span>
        <div className="stepper-cancelled-line" />
      </div>
    );
  }

  const activeIndex = Math.max(
    0,
    STEPS.findIndex((step) => step.key === status)
  );
  const progressPercent = (activeIndex / (STEPS.length - 1)) * 100;

  return (
    <div className="stepper" aria-label={`Delivery progress: ${status}`}>
      <div className="stepper-track">
        <div
          className="stepper-fill"
          style={{ width: `${progressPercent}%` }}
        />
        {/* Moving truck indicator positioned at the active step */}
        {status !== 'delivered' && (
          <span
            className="stepper-mover"
            style={{ left: `${progressPercent}%` }}
            aria-hidden="true"
          >
            <Truck size={12} />
          </span>
        )}
      </div>

      <div className="stepper-nodes">
        {STEPS.map((step, idx) => {
          const isCompleted = idx < activeIndex || status === 'delivered';
          const isCurrent = idx === activeIndex && status !== 'delivered';
          const StepIcon = step.Icon;

          return (
            <div
              key={step.key}
              className={`stepper-node ${isCompleted ? 'is-completed' : ''} ${
                isCurrent ? 'is-current' : ''
              }`.trim()}
            >
              <span className="stepper-circle" aria-hidden="true">
                <StepIcon size={12} />
              </span>
              <span className="stepper-label">{step.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
