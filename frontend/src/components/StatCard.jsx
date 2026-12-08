// frontend/src/components/StatCard.jsx
import { useEffect, useState } from 'react';

// Summary statistic card with a smooth count-up animation for numbers
export default function StatCard({ label, value, icon: Icon, tone = 'indigo' }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || target === 0) {
      setDisplayValue(target);
      return undefined;
    }

    let frameId;
    const duration = 400;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      setDisplayValue(Math.round(target * progress));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return (
    <div className={`stat-card stat-card-${tone}`}>
      <div className="stat-card-info">
        <span className="stat-card-label">{label}</span>
        <strong className="stat-card-value">{displayValue}</strong>
      </div>
      {Icon && (
        <div className="stat-card-icon" aria-hidden="true">
          <Icon size={20} />
        </div>
      )}
    </div>
  );
}
