// frontend/src/components/Skeleton.jsx

// Generic shimmer skeleton block
export function Skeleton({ width = '100%', height = '16px', radius = '8px', className = '' }) {
  return (
    <div
      className={`skeleton ${className}`.trim()}
      style={{ width, height, borderRadius: radius }}
      aria-hidden="true"
    />
  );
}

// Card-shaped shimmer placeholder used while parcels load
export function ParcelCardSkeleton() {
  return (
    <div className="parcel-card parcel-card-skeleton" aria-hidden="true">
      <div className="parcel-card-top">
        <Skeleton width="150px" height="22px" />
        <Skeleton width="90px" height="24px" radius="999px" />
      </div>
      <Skeleton width="70%" height="18px" />
      <Skeleton width="100%" height="36px" radius="10px" />
      <div className="parcel-card-meta">
        <Skeleton width="80px" height="16px" />
        <Skeleton width="70px" height="16px" />
        <Skeleton width="80px" height="22px" />
      </div>
    </div>
  );
}
