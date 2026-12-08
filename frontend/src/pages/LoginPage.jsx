// frontend/src/pages/LoginPage.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Zap, ShieldCheck, Radar, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../utils/api';
import Button from '../components/Button';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  // Redirect already-authenticated users to their home workspace
  useEffect(() => {
    if (token) {
      navigate(role === 'agent' ? '/agent' : '/my-parcels', { replace: true });
    }
  }, [token, role, navigate]);

  const triggerShake = () => {
    setShake(false);
    requestAnimationFrame(() => setShake(true));
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setFormError('');
  };

  // Client-side inline validation before submitting to API
  const validateFields = () => {
    const errs = {};
    if (mode === 'register' && name.trim().length < 2) {
      errs.name = 'Name must be at least 2 characters';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Enter a valid email address';
    }
    if (mode === 'register' && phone.trim() && !/^\d{10}$/.test(phone.trim())) {
      errs.phone = 'Phone must be 10 digits';
    }
    if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!validateFields()) {
      triggerShake();
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        // 1. Create the customer account (backend always assigns role='customer')
        await apiRequest('/auth/register', {
          method: 'POST',
          body: {
            name: name.trim(),
            email: email.trim(),
            password,
            phone: phone.trim() || undefined,
          },
        });
      }

      // 2. Log in (both Register and Login flows end with a live JWT session)
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: {
          email: email.trim(),
          password,
        },
      });

      login({ customer: data.customer, token: data.token });
      addToast({
        type: 'success',
        message:
          mode === 'register'
            ? `Welcome to SwiftParcel, ${data.customer.name}!`
            : `Welcome back, ${data.customer.name}!`,
      });

      navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels', {
        replace: true,
      });
    } catch (err) {
      const msg = err.errors?.length ? err.errors[0] : err.message;
      setFormError(msg || 'Authentication failed. Please try again.');
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-split">
      {/* Left Animated Hero Panel */}
      <div className="auth-hero">
        <div className="hero-badge">Gujarat Express Network</div>
        <h1 className="hero-title">
          Book. Track. <span>Delivered.</span>
        </h1>
        <p className="hero-subtitle">
          Fast, transparent parcel logistics across regional hubs with instant pricing, live
          status timelines, and zero spreadsheet guesswork.
        </p>

        {/* Floating SVG Parcel Illustration */}
        <div className="hero-illustration" aria-hidden="true">
          <svg viewBox="0 0 260 150" fill="none" className="floating-parcel-svg">
            <rect x="30" y="34" width="200" height="90" rx="18" fill="rgba(255,255,255,0.12)" />
            <path
              d="M95 52L130 34L165 52V92L130 110L95 92V52Z"
              fill="#4F46E5"
              stroke="white"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M95 52L130 70L165 52M130 70V110"
              stroke="white"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M52 62H82M42 78H78M58 94H84"
              stroke="#F97316"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle cx="195" cy="52" r="8" fill="#10B981" />
          </svg>
        </div>

        <ul className="hero-features">
          <li>
            <Zap size={18} aria-hidden="true" />
            <span>Instant standard &amp; 1.5x express pricing before you book</span>
          </li>
          <li>
            <Radar size={18} aria-hidden="true" />
            <span>Live step-by-step tracking from pickup to doorstep</span>
          </li>
          <li>
            <ShieldCheck size={18} aria-hidden="true" />
            <span>Server-verified rates &amp; JWT-secured parcel history</span>
          </li>
        </ul>
      </div>

      {/* Right Auth Card */}
      <div className="auth-card-wrap">
        <div
          className={`auth-card ${shake ? 'animate-shake' : ''}`}
          onAnimationEnd={() => setShake(false)}
        >
          {/* Animated Sliding Tab Switcher */}
          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <div
              className="auth-tab-slider"
              style={{ transform: mode === 'register' ? 'translateX(100%)' : 'translateX(0%)' }}
              aria-hidden="true"
            />
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Register
            </button>
          </div>

          <h2 className="auth-heading">
            {mode === 'login' ? 'Sign in to SwiftParcel' : 'Create your account'}
          </h2>
          <p className="auth-subheading">
            {mode === 'login'
              ? 'Enter your credentials to book or track parcels.'
              : 'Join SwiftParcel to ship across Gujarat in seconds.'}
          </p>

          {formError && (
            <div className="alert-banner alert-error" role="alert" aria-live="assertive">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="auth-form">
            {mode === 'register' && (
              <div className="float-field">
                <input
                  id="auth-name"
                  type="text"
                  placeholder=" "
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={fieldErrors.name ? 'input-invalid' : ''}
                  autoComplete="name"
                  required
                />
                <label htmlFor="auth-name">Full Name</label>
                {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
              </div>
            )}

            <div className="float-field">
              <input
                id="auth-email"
                type="email"
                placeholder=" "
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={fieldErrors.email ? 'input-invalid' : ''}
                autoComplete="email"
                required
              />
              <label htmlFor="auth-email">Email Address</label>
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
            </div>

            {mode === 'register' && (
              <div className="float-field">
                <input
                  id="auth-phone"
                  type="tel"
                  placeholder=" "
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={fieldErrors.phone ? 'input-invalid' : ''}
                  autoComplete="tel"
                />
                <label htmlFor="auth-phone">Phone (10 digits, optional)</label>
                {fieldErrors.phone && <span className="field-error">{fieldErrors.phone}</span>}
              </div>
            )}

            <div className="float-field float-field-password">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                placeholder=" "
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={fieldErrors.password ? 'input-invalid' : ''}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
              />
              <label htmlFor="auth-password">Password</label>
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
              {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
            </div>

            <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
