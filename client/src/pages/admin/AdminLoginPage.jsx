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
    <div
      dir="ltr"
      className="min-vh-100 d-flex align-items-center justify-content-center p-3"
      style={{
        backgroundColor: 'var(--color-primary)',
      }}
    >
      <SeoHead title="Sign In | Sawahel Masr Admin" />
      <div className="bg-white rounded-4 shadow-lg p-4 p-md-5 w-100" style={{ maxWidth: 440 }}>
        <div className="text-center mb-4">
          <div className="d-inline-block mb-3">
            <BrandLogo variant="dark" size="lg" subtitle="ADMIN PORTAL" />
          </div>
          <h1 className="h4 mb-1">Sawahel Masr Admin</h1>
          <p className="text-muted small mb-0">
            Authorized access for Sawahel Masr | سواحل مصر staff only.
          </p>
        </div>

        {error && (
          <div className="alert alert-danger small py-2" role="alert">
            <i className="bi bi-shield-exclamation me-2" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          <div>
            <label className="form-label small fw-semibold">Email Address</label>
            <input
              type="email"
              required
              autoComplete="username"
              className="form-control"
              placeholder="name@sawahelmasr.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="form-label small fw-semibold">Password</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              className="form-control"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-sm-primary w-100 py-2 mt-2" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="text-center mt-4 pt-3 border-top">
          <Link to="/" className="small text-muted">
            <i className="bi bi-arrow-left me-1" />
            Return to Sawahel Masr Website
          </Link>
        </div>
      </div>
    </div>
  );
}
