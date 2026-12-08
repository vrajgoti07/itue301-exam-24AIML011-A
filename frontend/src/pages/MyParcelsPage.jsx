// frontend/src/pages/MyParcelsPage.jsx
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Boxes,
  Truck,
  CheckCircle2,
  XCircle,
  Search,
  AlertTriangle,
  RefreshCw,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../utils/api';
import ParcelCard from '../components/ParcelCard';
import StatCard from '../components/StatCard';
import Modal from '../components/Modal';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { ParcelCardSkeleton } from '../components/Skeleton';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function MyParcelsPage() {
  const { customer, token, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  // Required three states: parcels, loading, error
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Client-side filter & search states (filtering happens on already-fetched array)
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Confirmation modal state for cancelling a parcel
  const [cancelTargetId, setCancelTargetId] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchParcels = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/parcels/my', { token });
      setParcels(data.parcels || []);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      // Exact required failure message
      setError('Unable to load your parcels. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [token, logout, navigate]);

  useEffect(() => {
    fetchParcels();
  }, [fetchParcels]);

  // Derived summary metrics at render time (no extra state or API call)
  const totalCount = parcels.length;
  const inTransitCount = parcels.filter(
    (p) => p.status === 'in-transit' || p.status === 'out-for-delivery'
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;
  const cancelledCount = parcels.filter((p) => p.status === 'cancelled').length;

  // Client-side status & search filtering using .filter() with ZERO new API requests
  const filteredParcels = parcels.filter((parcel) => {
    const matchesStatus = statusFilter === 'All' || parcel.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      parcel.trackingId.toLowerCase().includes(q) ||
      parcel.destinationCity.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  // Confirms cancellation via PATCH /api/v1/parcels/:id/cancel and updates only that parcel in state
  const handleConfirmCancel = async () => {
    if (!cancelTargetId) return;
    setCancelling(true);
    try {
      const data = await apiRequest(`/parcels/${encodeURIComponent(cancelTargetId)}/cancel`, {
        method: 'PATCH',
        token,
      });

      // Replace only the updated parcel in the local array (no full re-fetch)
      setParcels((prev) =>
        prev.map((p) => (p.trackingId === cancelTargetId ? data.parcel : p))
      );

      addToast({
        type: 'success',
        message: `Parcel ${cancelTargetId} has been cancelled.`,
      });
      setCancelTargetId(null);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      addToast({
        type: 'error',
        message: err.message || 'Could not cancel parcel.',
      });
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section className="page-container">
      {/* Header Greeting */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Hi, {customer?.name || 'Shipper'}</h1>
          <p className="page-subtitle">
            Track live delivery progress, filter shipments, or cancel pending bookings.
          </p>
        </div>

        <Link to="/book" className="btn btn-primary btn-md">
          <Plus size={16} aria-hidden="true" />
          <span>Book New Parcel</span>
        </Link>
      </div>

      {/* 4 Summary Stat Cards derived from fetched array */}
      <div className="stats-grid">
        <StatCard label="Total" value={totalCount} icon={Boxes} tone="indigo" />
        <StatCard label="In transit" value={inTransitCount} icon={Truck} tone="orange" />
        <StatCard label="Delivered" value={deliveredCount} icon={CheckCircle2} tone="green" />
        <StatCard label="Cancelled" value={cancelledCount} icon={XCircle} tone="grey" />
      </div>

      {/* Filter & Search Toolbar */}
      <div className="toolbar-card">
        {/* Desktop Pill Chips */}
        <div className="filter-chips" role="group" aria-label="Filter parcels by status">
          {STATUS_OPTIONS.map((statusOpt) => {
            const count =
              statusOpt === 'All'
                ? parcels.length
                : parcels.filter((p) => p.status === statusOpt).length;

            return (
              <button
                key={statusOpt}
                type="button"
                className={`filter-chip ${statusFilter === statusOpt ? 'is-active' : ''}`}
                onClick={() => setStatusFilter(statusOpt)}
              >
                <span>{statusOpt}</span>
                <span className="chip-count">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="toolbar-controls">
          {/* Mobile & Exam-Required Status Dropdown */}
          <div className="mobile-select-wrap">
            <label htmlFor="status-filter-select" className="sr-only">
              Filter by status
            </label>
            <select
              id="status-filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="select-input"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Client-side search box */}
          <div className="search-input-wrap">
            <Search size={16} className="search-icon" aria-hidden="true" />
            <input
              type="search"
              placeholder="Search tracking ID or city…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-input search-input"
              aria-label="Search parcels by tracking ID or destination city"
            />
          </div>
        </div>
      </div>

      {/* Loading State: Shimmer Skeleton Cards + Accessible Label */}
      {loading && (
        <div role="status" aria-live="polite">
          <p className="sr-only">Loading your parcels…</p>
          <div className="parcels-grid">
            <ParcelCardSkeleton />
            <ParcelCardSkeleton />
            <ParcelCardSkeleton />
          </div>
        </div>
      )}

      {/* Error State: Exact Required Message + Retry Button */}
      {!loading && error && (
        <div className="error-card" role="alert">
          <AlertTriangle size={32} className="text-danger" aria-hidden="true" />
          <p className="error-card-msg">{error}</p>
          <Button variant="primary" onClick={fetchParcels}>
            <RefreshCw size={16} aria-hidden="true" />
            <span>Retry</span>
          </Button>
        </div>
      )}

      {/* Empty State when user has zero parcels */}
      {!loading && !error && parcels.length === 0 && (
        <EmptyState
          title="No parcels yet"
          description="You haven't booked any shipments yet. Create your first parcel in under a minute."
          action={
            <Link to="/book" className="btn btn-primary btn-md">
              Book your first parcel
            </Link>
          }
        />
      )}

      {/* Empty State when filter/search yields zero matches */}
      {!loading && !error && parcels.length > 0 && filteredParcels.length === 0 && (
        <EmptyState
          title="No matching parcels"
          description={`No shipments match "${statusFilter}"${
            searchQuery ? ` and "${searchQuery}"` : ''
          }.`}
          action={
            <Button
              variant="outline"
              onClick={() => {
                setStatusFilter('All');
                setSearchQuery('');
              }}
            >
              Reset filters
            </Button>
          }
        />
      )}

      {/* Responsive ParcelCard Grid with staggered fade/slide animation */}
      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcels-grid">
          {filteredParcels.map((parcel, idx) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              originHub={parcel.originHubId}
              onCancel={(id) => setCancelTargetId(id)}
              style={{ animationDelay: `${Math.min(idx * 55, 350)}ms` }}
            />
          ))}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={Boolean(cancelTargetId)}
        onClose={() => !cancelling && setCancelTargetId(null)}
        title="Confirm Cancellation"
      >
        <p className="modal-text">
          Cancel parcel <strong className="mono">{cancelTargetId}</strong>? This cannot be undone.
        </p>
        <div className="modal-actions">
          <Button
            variant="ghost"
            onClick={() => setCancelTargetId(null)}
            disabled={cancelling}
          >
            Keep Parcel
          </Button>
          <Button variant="danger" loading={cancelling} onClick={handleConfirmCancel}>
            Yes, Cancel Parcel
          </Button>
        </div>
      </Modal>
    </section>
  );
}
