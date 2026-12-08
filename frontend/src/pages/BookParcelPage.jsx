// frontend/src/pages/BookParcelPage.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Package,
  Zap,
  Truck,
  Check,
  Copy,
  AlertCircle,
  Building2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../utils/api';
import { calculateCharge } from '../utils/calculateCharge';
import Button from '../components/Button';
import Modal from '../components/Modal';
import { Skeleton } from '../components/Skeleton';

const inrFormatter = new Intl.NumberFormat('en-IN');

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState(2);
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);
  const [copiedId, setCopiedId] = useState(false);

  // EXAM RULE: Derived purely during render from weightKg & serviceType (never stored in state)
  const numericWeight = Number(weightKg);
  const isWeightValid =
    Number.isFinite(numericWeight) && numericWeight >= 0.1 && numericWeight <= 30;
  const estimate = isWeightValid ? calculateCharge(numericWeight, serviceType) : 0;
  const basePlusWeight = isWeightValid ? Math.round(50 + 20 * numericWeight) : 0;

  // Step indicator highlights progress dynamically from filled inputs
  const activeStep =
    originHubId && destinationCity.trim().length >= 2
      ? isWeightValid
        ? 3
        : 2
      : 1;

  // Load dispatch hubs from GET /api/v1/hubs on mount
  useEffect(() => {
    let isMounted = true;
    async function loadHubs() {
      setHubsLoading(true);
      try {
        const data = await apiRequest('/hubs');
        if (!isMounted) return;
        const list = data.hubs || [];
        setHubs(list);
        // Pre-select the first operational hub for convenience
        const firstOpen = list.find((h) => h.isOperational);
        if (firstOpen) setOriginHubId(firstOpen._id);
      } catch (err) {
        if (isMounted) {
          setErrorMsg(err.message || 'Could not load origin hubs.');
        }
      } finally {
        if (isMounted) setHubsLoading(false);
      }
    }
    loadHubs();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!originHubId) {
      setErrorMsg('Please select an operational origin hub.');
      return;
    }
    if (!destinationCity.trim()) {
      setErrorMsg('Please enter a destination city.');
      return;
    }
    if (!isWeightValid) {
      setErrorMsg('Weight must be between 0.1 kg and 30 kg.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest('/parcels', {
        method: 'POST',
        token,
        body: {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType,
        },
      });

      setBookedParcel(data.parcel);
      setCopiedId(false);
      addToast({
        type: 'success',
        message: `Parcel booked! Tracking ID: ${data.parcel.trackingId}`,
      });
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      const msg = err.errors?.length ? err.errors.join(' ') : err.message;
      setErrorMsg(msg || 'Failed to book parcel.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyTracking = async () => {
    if (!bookedParcel?.trackingId) return;
    try {
      await navigator.clipboard.writeText(bookedParcel.trackingId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleBookAnother = () => {
    setBookedParcel(null);
    setDestinationCity('');
    setWeightKg(2);
    setServiceType('standard');
    setErrorMsg('');
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">
            Choose an operational origin hub, set package weight, and confirm instant pricing.
          </p>
        </div>
      </div>

      {/* 3-Step Dynamic Progress Header */}
      <div className="booking-steps" aria-label="Booking progress">
        {[
          { num: 1, label: 'Route' },
          { num: 2, label: 'Package' },
          { num: 3, label: 'Review' },
        ].map((step) => (
          <div
            key={step.num}
            className={`booking-step ${activeStep >= step.num ? 'is-active' : ''}`}
          >
            <span className="booking-step-num">{step.num}</span>
            <span className="booking-step-label">{step.label}</span>
          </div>
        ))}
      </div>

      {errorMsg && (
        <div className="alert-banner alert-error mb-4" role="alert" aria-live="assertive">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Inline tracking confirmation banner in case user dismisses the modal */}
      {bookedParcel && (
        <div className="alert-banner alert-success mb-4" role="status">
          <Check size={18} aria-hidden="true" />
          <span>
            Last booked parcel Tracking ID:{' '}
            <strong className="mono">{bookedParcel.trackingId}</strong> (₹
            {inrFormatter.format(bookedParcel.charge)})
          </span>
        </div>
      )}

      <div className="book-layout">
        {/* Left Main Form */}
        <form onSubmit={handleSubmit} className="book-form-col" noValidate>
          {/* Section 1: Route & Origin Hub */}
          <div className="surface-card">
            <div className="section-heading">
              <MapPin size={18} className="text-brand" aria-hidden="true" />
              <h2>1. Route Details</h2>
            </div>

            <div className="form-group">
              <label htmlFor="origin-hub-select" className="field-label">
                Origin Dispatch Hub
              </label>

              {hubsLoading ? (
                <div className="hub-grid">
                  <Skeleton height="84px" radius="12px" />
                  <Skeleton height="84px" radius="12px" />
                  <Skeleton height="84px" radius="12px" />
                </div>
              ) : (
                <>
                  {/* Visual selectable hub cards */}
                  <div className="hub-grid" role="radiogroup" aria-label="Origin hub">
                    {hubs.map((hub) => {
                      const isClosed = !hub.isOperational;
                      const isSelected = originHubId === hub._id;

                      return (
                        <button
                          key={hub._id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          disabled={isClosed}
                          title={isClosed ? 'Hub currently closed' : `Select ${hub.name}`}
                          onClick={() => setOriginHubId(hub._id)}
                          className={`hub-card ${isSelected ? 'is-selected' : ''} ${
                            isClosed ? 'is-closed' : ''
                          }`.trim()}
                        >
                          <div className="hub-card-top">
                            <Building2 size={16} aria-hidden="true" />
                            <span
                              className={`hub-pill ${isClosed ? 'pill-closed' : 'pill-open'}`}
                            >
                              {isClosed ? 'Closed' : 'Operational'}
                            </span>
                          </div>
                          <strong className="hub-name">{hub.name}</strong>
                          <span className="hub-meta">
                            {hub.city} · {hub.pincode}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Accessible fallback select synced with hub cards */}
                  <select
                    id="origin-hub-select"
                    className="sr-only"
                    value={originHubId}
                    onChange={(e) => setOriginHubId(e.target.value)}
                  >
                    <option value="">Select origin hub</option>
                    {hubs.map((hub) => (
                      <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                        {hub.name} ({hub.city}) {!hub.isOperational ? '- Closed' : ''}
                      </option>
                    ))}
                  </select>
                </>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="destination-city" className="field-label">
                Destination City
              </label>
              <input
                id="destination-city"
                type="text"
                className="text-input"
                placeholder="e.g., Mumbai, Pune, Rajkot"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Section 2: Package Weight & Service Type */}
          <div className="surface-card">
            <div className="section-heading">
              <Package size={18} className="text-brand" aria-hidden="true" />
              <h2>2. Package &amp; Speed</h2>
            </div>

            <div className="form-group">
              <div className="weight-header">
                <label htmlFor="weight-number" className="field-label">
                  Weight (kg)
                </label>
                <span className={`weight-hint ${!isWeightValid ? 'text-danger' : ''}`}>
                  Allowed: 0.1 – 30 kg
                </span>
              </div>

              <div className="weight-controls">
                <input
                  id="weight-slider"
                  type="range"
                  min="0.1"
                  max="30"
                  step="0.1"
                  value={isWeightValid ? numericWeight : 0.1}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="weight-slider"
                  aria-label="Parcel weight slider"
                />
                <div className="weight-number-wrap">
                  <input
                    id="weight-number"
                    type="number"
                    min="0.1"
                    max="30"
                    step="0.1"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className={`text-input weight-number-input ${
                      !isWeightValid ? 'input-invalid' : ''
                    }`}
                  />
                  <span className="weight-unit">kg</span>
                </div>
              </div>
              {!isWeightValid && (
                <span className="field-error">
                  Please enter a weight between 0.1 and 30 kg.
                </span>
              )}
            </div>

            <div className="form-group">
              <span className="field-label">Service Tier</span>
              <div className="service-segmented" role="radiogroup" aria-label="Service type">
                <button
                  type="button"
                  role="radio"
                  aria-checked={serviceType === 'standard'}
                  className={`service-option ${serviceType === 'standard' ? 'is-selected' : ''}`}
                  onClick={() => setServiceType('standard')}
                >
                  <Truck size={18} aria-hidden="true" />
                  <div>
                    <strong>Standard</strong>
                    <span>Reliable 2–4 day delivery</span>
                  </div>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={serviceType === 'express'}
                  className={`service-option service-express ${
                    serviceType === 'express' ? 'is-selected' : ''
                  }`}
                  onClick={() => setServiceType('express')}
                >
                  <Zap size={18} aria-hidden="true" />
                  <div>
                    <strong>Express ⚡</strong>
                    <span>Faster delivery, 1.5x price</span>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <div className="book-submit-mobile">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={submitting}
              disabled={hubsLoading}
              className="w-full"
            >
              Confirm Booking · ₹{inrFormatter.format(estimate)}
            </Button>
          </div>
        </form>

        {/* Right Sticky Price Summary Card */}
        <aside className="book-summary-col">
          <div className="surface-card summary-card">
            <h2 className="summary-title">Price Summary</h2>
            <p className="summary-caption">Live estimate calculated from weight &amp; tier</p>

            <dl className="summary-breakdown">
              <div className="summary-row">
                <dt>Base handling fee</dt>
                <dd>₹50</dd>
              </div>
              <div className="summary-row">
                <dt>Weight (₹20 × {isWeightValid ? numericWeight : 0} kg)</dt>
                <dd>₹{isWeightValid ? Math.round(20 * numericWeight) : 0}</dd>
              </div>
              <div className="summary-row">
                <dt>Service multiplier</dt>
                <dd className={serviceType === 'express' ? 'text-accent' : ''}>
                  {serviceType === 'express' ? '1.5× (Express)' : '1.0× (Standard)'}
                </dd>
              </div>
              {serviceType === 'express' && isWeightValid && (
                <div className="summary-row">
                  <dt>Express surcharge</dt>
                  <dd>+₹{estimate - basePlusWeight}</dd>
                </div>
              )}
            </dl>

            <div className="summary-total-box">
              <span>Estimated charge:</span>
              <strong key={estimate} className="summary-total-amount">
                ₹{inrFormatter.format(estimate)}
              </strong>
            </div>

            <Button
              type="button"
              variant="primary"
              size="lg"
              loading={submitting}
              disabled={hubsLoading}
              className="w-full book-submit-desktop"
              onClick={handleSubmit}
            >
              Book Parcel Now
            </Button>
          </div>
        </aside>
      </div>

      {/* Booking Success Modal with Animated Checkmark & CSS Confetti Burst */}
      <Modal
        isOpen={Boolean(bookedParcel)}
        onClose={() => setBookedParcel(null)}
        title="Parcel Booked Successfully!"
      >
        {bookedParcel && (
          <div className="success-modal-content">
            {/* Pure CSS confetti burst */}
            <div className="confetti-burst" aria-hidden="true">
              {Array.from({ length: 12 }).map((_, i) => (
                <span key={i} className={`confetti-piece confetti-${i % 4}`} />
              ))}
            </div>

            {/* Animated SVG checkmark */}
            <div className="success-check-wrap" aria-hidden="true">
              <svg viewBox="0 0 52 52" className="success-checkmark">
                <circle cx="26" cy="26" r="24" fill="none" className="check-circle" />
                <path d="M14 27l7 7 17-17" fill="none" className="check-path" />
              </svg>
            </div>

            <p className="success-lead">
              Your shipment to <strong>{bookedParcel.destinationCity}</strong> is confirmed.
            </p>

            <div className="tracking-reveal-box">
              <span className="tracking-reveal-label">Tracking ID</span>
              <strong className="tracking-reveal-code">{bookedParcel.trackingId}</strong>
              <Button variant="outline" size="sm" onClick={handleCopyTracking}>
                {copiedId ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedId ? 'Copied!' : 'Copy tracking ID'}</span>
              </Button>
            </div>

            <div className="success-modal-actions">
              <Button variant="primary" onClick={() => navigate('/my-parcels')}>
                Track my parcels
              </Button>
              <Button variant="ghost" onClick={handleBookAnother}>
                Book another
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
