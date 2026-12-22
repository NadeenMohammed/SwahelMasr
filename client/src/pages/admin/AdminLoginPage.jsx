import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import BrandLogo from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { SeoHead } from '../../components/UiStates';

export default function AdminLoginPage() {
  const { admin, login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (admin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      notify('Welcome back to Sawahel Masr Admin.', 'success');
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div dir="ltr" className="min-vh-100 d-flex" style={{ backgroundColor: 'var(--color-background)' }}>
      <SeoHead title="Sign In | Sawahel Masr Admin" />

      {/* LEFT: Editorial Brand Showcase Panel (Desktop) */}
      <div
        className="d-none d-lg-flex col-lg-6 position-relative flex-column justify-content-between p-5 text-white overflow-hidden"
        style={{ backgroundColor: 'var(--color-primary)' }}
      >
        <img
          src="/destinations/cairo-giza.jpg"
          alt="Sawahel Masr — Cairo & Giza Pyramids"
          className="position-absolute top-0 start-0 w-100 h-100 object-fit-cover"
          style={{ filter: 'brightness(0.45) saturate(1.05)' }}
        />
        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,42,67,0.72) 0%, rgba(16,42,67,0.48) 50%, rgba(16,42,67,0.92) 100%)',
          }}
        />

        {/* Top Brand */}
        <div className="position-relative z-1">
          <Link to="/" className="text-decoration-none">
            <BrandLogo variant="light" size="md" subtitle="ADMIN PORTAL" />
          </Link>
        </div>

        {/* Center Editorial Statement */}
        <div className="position-relative z-1 my-auto py-4" style={{ maxWidth: 460 }}>
          <div
            className="d-inline-flex align-items-center gap-2 text-uppercase small fw-bold mb-3"
            style={{ color: 'var(--color-gold-light)', letterSpacing: '0.18em' }}
          >
            <span style={{ width: 26, height: 1.5, backgroundColor: 'var(--color-gold)', display: 'inline-block' }} />
            Sawahel Masr Control Center
          </div>
          <h2 className="text-white display-6 mb-3" style={{ fontWeight: 500, lineHeight: 1.15 }}>
            Curate Egypt’s Finest Journeys From One Place.
          </h2>
          <p className="small mb-0" style={{ color: 'rgba(255,255,255,0.78)', lineHeight: 1.8 }}>
            Manage tours, galleries, destinations, booking requests, travel inquiries, customer reviews, brand colors, and logos in real time.
          </p>
        </div>

        {/* Bottom Status Pills */}
        <div className="position-relative z-1 d-flex flex-wrap gap-3 small">
          <span
            className="rounded-pill px-3 py-2 d-inline-flex align-items-center gap-2"
            style={{ backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(217,188,130,0.3)', backdropFilter: 'blur(6px)' }}
          >
            <i className="bi bi-shield-lock" style={{ color: 'var(--color-gold-light)' }} />
            Protected JWT Auth
          </span>
          <span
            className="rounded-pill px-3 py-2 d-inline-flex align-items-center gap-2"
            style={{ backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(217,188,130,0.3)', backdropFilter: 'blur(6px)' }}
          >
            <i className="bi bi-database-check" style={{ color: 'var(--color-gold-light)' }} />
            Live MySQL Sync
          </span>
          <span
            className="rounded-pill px-3 py-2 d-inline-flex align-items-center gap-2"
            style={{ backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(217,188,130,0.3)', backdropFilter: 'blur(6px)' }}
          >
            <i className="bi bi-translate" style={{ color: 'var(--color-gold-light)' }} />
            Bilingual AR / EN
          </span>
        </div>
      </div>

      {/* RIGHT: Clean Sign-In Form Panel */}
      <div
        className="col-12 col-lg-6 d-flex flex-column justify-content-center align-items-center p-4 p-md-5"
        style={{ backgroundColor: 'var(--color-surface)' }}
      >
        <div className="w-100" style={{ maxWidth: 420 }}>
          {/* Mobile Brand Logo */}
          <div className="d-lg-none text-center mb-4">
            <BrandLogo variant="dark" size="lg" subtitle="ADMIN PORTAL" />
          </div>

          {/* Heading */}
          <div className="mb-4">
            <div
              className="mb-2"
              style={{ width: 42, height: 3, backgroundColor: 'var(--color-gold)', borderRadius: 999 }}
            />
            <h1 className="h2 mb-2" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
              Welcome back
            </h1>
            <p className="small mb-0" style={{ color: 'var(--color-muted)' }}>
              Sign in to access <strong style={{ color: 'var(--color-primary)' }}>Sawahel Masr Admin</strong> &mdash; سواحل مصر.
            </p>
          </div>

          {/* Inline Error */}
          {error && (
            <div
              className="d-flex align-items-start gap-2 rounded-3 p-3 small mb-4 border"
              role="alert"
              style={{
                backgroundColor: '#fef2f2',
                borderColor: '#fecaca',
                color: '#991b1b',
              }}
            >
              <i className="bi bi-exclamation-circle-fill mt-1 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            <div>
              <label htmlFor="admin-email" className="form-label small fw-semibold" style={{ color: 'var(--color-text)' }}>
                Email Address
              </label>
              <div className="input-group">
                <span
                  className="input-group-text bg-white border-end-0"
                  style={{ borderColor: 'var(--color-border)', color: 'var(--color-muted)' }}
                >
                  <i className="bi bi-envelope" />
                </span>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="username"
                  className="form-control border-start-0 ps-1 py-2"
                  style={{ borderColor: 'var(--color-border)' }}
                  placeholder="name@sawahelmasr.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="form-label small fw-semibold" style={{ color: 'var(--color-text)' }}>
                Password
              </label>
              <div className="input-group">
                <span
                  className="input-group-text bg-white border-end-0"
                  style={{ borderColor: 'var(--color-border)', color: 'var(--color-muted)' }}
                >
                  <i className="bi bi-lock" />
                </span>
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  className="form-control border-start-0 border-end-0 ps-1 py-2"
                  style={{ borderColor: 'var(--color-border)' }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="input-group-text bg-white border-start-0"
                  style={{ borderColor: 'var(--color-border)', color: 'var(--color-muted)', cursor: 'pointer' }}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn-sm-primary w-100 py-3 mt-2"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <i className="bi bi-arrow-right" />
                </>
              )}
            </button>
          </form>

          {/* Footer Links */}
          <div className="mt-4 pt-4 border-top d-flex flex-column align-items-center gap-2" style={{ borderColor: 'var(--color-border)' }}>
            <Link to="/" className="small fw-medium" style={{ color: 'var(--color-primary)' }}>
              <i className="bi bi-arrow-left me-1" />
              Return to Sawahel Masr Website
            </Link>
            <span className="text-muted" style={{ fontSize: '0.73rem' }}>
              Protected administrative portal &bull; Authorized staff only
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
