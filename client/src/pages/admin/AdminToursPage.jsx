import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, FALLBACK_IMAGE, formatMoney } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { ErrorState, LoadingState, SeoHead, StatusBadge } from '../../components/UiStates';

export default function AdminToursPage() {
  const { notify } = useToast();
  const [tours, setTours] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTours = async (search = '') => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/admin/tours${search ? `?q=${encodeURIComponent(search)}` : ''}`);
      setTours(res.tours || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTours();
  }, []);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This action cannot be undone.`)) return;
    try {
      await api.delete(`/admin/tours/${id}`);
      notify('Tour deleted successfully.', 'success');
      loadTours(q);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div>
      <SeoHead title="Tours | Sawahel Masr Admin" />
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 mb-1">Tours Management</h1>
          <p className="text-muted small mb-0">Create, edit, publish, and feature Sawahel Masr tours.</p>
        </div>
        <Link to="/admin/tours/new" className="btn-sm-primary py-2 px-3">
          <i className="bi bi-plus-lg" /> Create Tour
        </Link>
      </div>

      <div className="sm-admin-card mb-3">
        <div className="d-flex gap-2">
          <input
            type="search"
            className="form-control"
            placeholder="Search by tour title or slug..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button type="button" className="btn btn-dark px-4" onClick={() => loadTours(q)}>
            Search
          </button>
        </div>
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={() => loadTours(q)} />}

      {!loading && !error && (
        <div className="sm-admin-card">
          <div className="table-responsive">
            <table className="table table-hover align-middle small mb-0">
              <thead className="table-light">
                <tr>
                  <th>Tour</th>
                  <th>Destination</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Featured</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tours.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <img
                          src={t.featuredImage || FALLBACK_IMAGE}
                          alt=""
                          className="rounded object-fit-cover"
                          style={{ width: 52, height: 38 }}
                        />
                        <div>
                          <div className="fw-semibold">{t.titleEn}</div>
                          <div className="text-muted" style={{ fontSize: '0.75rem' }}>{t.titleAr}</div>
                        </div>
                      </div>
                    </td>
                    <td>{t.destination?.nameEn}</td>
                    <td>{t.category?.nameEn}</td>
                    <td>
                      <div className="fw-semibold">{formatMoney(t.salePrice ?? t.price, t.currency)}</div>
                      {t.salePrice && (
                        <div className="text-muted text-decoration-line-through" style={{ fontSize: '0.72rem' }}>
                          {formatMoney(t.price, t.currency)}
                        </div>
                      )}
                    </td>
                    <td>{t.isFeatured ? <span className="badge text-bg-warning">Featured</span> : '—'}</td>
                    <td><StatusBadge status={t.status} /></td>
                    <td className="text-end text-nowrap">
                      <Link to={`/admin/tours/${t.id}/edit`} className="btn btn-sm btn-outline-primary me-1">
                        <i className="bi bi-pencil" />
                      </Link>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(t.id, t.titleEn)}
                      >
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
