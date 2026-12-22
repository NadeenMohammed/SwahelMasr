import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export function LoadingState({ label }) {
  const { t } = useLanguage();
  return (
    <div className="text-center py-5">
      <div className="spinner-border" role="status" style={{ color: 'var(--color-primary)' }}>
        <span className="visually-hidden">Loading...</span>
      </div>
      <p className="text-muted small mt-3 mb-0">{label || t('Loading...', 'جاري التحميل...')}</p>
    </div>
  );
}

export function EmptyState({ icon = 'bi-compass', title, message, action }) {
  return (
    <div className="text-center py-5 px-3 bg-white border rounded-3">
      <i className={`bi ${icon} fs-1 mb-3 d-block`} style={{ color: 'var(--color-primary)' }} />
      <h4 className="mb-2">{title}</h4>
      {message && <p className="text-muted small mx-auto mb-3" style={{ maxWidth: 440 }}>{message}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  const { t } = useLanguage();
  return (
    <div className="alert alert-danger d-flex align-items-center justify-content-between gap-3 my-4" role="alert">
      <div>
        <i className="bi bi-exclamation-triangle me-2 ms-2" />
        {message || t('Something went wrong while loading data.', 'حدث خطأ أثناء تحميل البيانات.')}
      </div>
      {onRetry && (
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={onRetry}>
          {t('Retry', 'إعادة المحاولة')}
        </button>
      )}
    </div>
  );
}

const STATUS_MAP = {
  PENDING: { cls: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle', en: 'Pending', ar: 'قيد المراجعة' },
  CONFIRMED: { cls: 'bg-success-subtle text-success-emphasis border border-success-subtle', en: 'Confirmed', ar: 'مؤكد' },
  COMPLETED: { cls: 'bg-primary-subtle text-primary-emphasis border border-primary-subtle', en: 'Completed', ar: 'مكتمل' },
  CANCELLED: { cls: 'bg-danger-subtle text-danger-emphasis border border-danger-subtle', en: 'Cancelled', ar: 'ملغي' },
  PUBLISHED: { cls: 'bg-success-subtle text-success-emphasis', en: 'Published', ar: 'منشور' },
  DRAFT: { cls: 'bg-secondary-subtle text-secondary-emphasis', en: 'Draft', ar: 'مسودة' },
  ARCHIVED: { cls: 'bg-dark-subtle text-dark-emphasis', en: 'Archived', ar: 'مؤرشف' },
  APPROVED: { cls: 'bg-success-subtle text-success-emphasis', en: 'Approved', ar: 'مقبول' },
  REJECTED: { cls: 'bg-danger-subtle text-danger-emphasis', en: 'Rejected', ar: 'مرفوض' },
};

export function StatusBadge({ status }) {
  const { isAr } = useLanguage();
  const cfg = STATUS_MAP[status] || { cls: 'bg-light text-dark', en: status, ar: status };
  return <span className={`badge rounded-pill px-3 py-2 fw-semibold ${cfg.cls}`}>{isAr ? cfg.ar : cfg.en}</span>;
}

export function SeoHead({ title, description }) {
  useEffect(() => {
    if (title) document.title = title;
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.content = description;
    }
  }, [title, description]);
  return null;
}

export function ProtectedRoute({ children }) {
  const { admin, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
        <LoadingState label="Verifying Sawahel Masr Admin session..." />
      </div>
    );
  }
  if (!admin) {
    return <Navigate to="/login-admin" replace />;
  }
  return children;
}
