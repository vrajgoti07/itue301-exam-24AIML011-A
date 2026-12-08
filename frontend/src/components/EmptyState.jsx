// frontend/src/components/EmptyState.jsx
import { PackageOpen } from 'lucide-react';

// Reusable empty state block with illustration, message, and optional CTA
export default function EmptyState({
  icon: Icon = PackageOpen,
  title,
  description,
  action = null,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon" aria-hidden="true">
        <Icon size={36} strokeWidth={1.6} />
      </div>
      <h3 className="empty-state-title">{title}</h3>
      {description && <p className="empty-state-desc">{description}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}
