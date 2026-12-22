import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { ErrorState, LoadingState, SeoHead, StatusBadge } from '../../components/UiStates';

export default function AdminReviewsPage() {
  const { notify } = useToast();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/reviews');
      setReviews(res.reviews || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const updateReview = async (id, patch) => {
    try {
      await api.patch(`/admin/reviews/${id}`, patch);
      notify('Review updated.', 'success');
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.delete(`/admin/reviews/${id}`);
      notify('Review deleted.', 'success');
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div>
      <SeoHead title="Reviews | Sawahel Masr Admin" />
      <h1 className="h3 mb-4">Customer Reviews Moderation</h1>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && (
        <div className="sm-admin-card">
          <div className="table-responsive">
            <table className="table table-hover align-middle small mb-0">
              <thead className="table-light">
                <tr>
                  <th>Author</th>
                  <th>Tour</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Featured</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div className="fw-semibold">{r.authorName}</div>
                      <div className="text-muted">{r.authorCountry}</div>
                    </td>
                    <td>{r.tour?.titleEn}</td>
                    <td style={{ color: 'var(--color-primary)' }}>{'★'.repeat(r.rating)}</td>
                    <td style={{ maxWidth: 320 }}>{r.commentEn}</td>
                    <td>
                      <button
                        type="button"
                        className={`btn btn-sm ${r.isFeatured ? 'btn-warning' : 'btn-outline-secondary'}`}
                        onClick={() => updateReview(r.id, { isFeatured: !r.isFeatured })}
                      >
                        {r.isFeatured ? 'Featured' : 'Feature'}
                      </button>
                    </td>
                    <td><StatusBadge status={r.status} /></td>
                    <td className="text-end text-nowrap">
                      <button type="button" className="btn btn-sm btn-outline-success me-1" onClick={() => updateReview(r.id, { status: 'APPROVED' })}>
                        <i className="bi bi-check-lg" />
                      </button>
                      <button type="button" className="btn btn-sm btn-outline-warning me-1" onClick={() => updateReview(r.id, { status: 'REJECTED' })}>
                        <i className="bi bi-slash-circle" />
                      </button>
                      <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(r.id)}>
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
