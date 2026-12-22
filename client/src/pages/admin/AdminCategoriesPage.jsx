import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { ErrorState, LoadingState, SeoHead } from '../../components/UiStates';

export default function AdminCategoriesPage() {
  const { notify } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/categories');
      setCategories(res.categories || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete tour type "${name}"?`)) return;
    try {
      await api.delete(`/admin/categories/${id}`);
      notify('Tour type deleted.', 'success');
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div>
      <SeoHead title="Tour Types | Sawahel Masr Admin" />
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 mb-1">Tour Types Management</h1>
          <p className="text-muted small mb-0">
            Any tour type added here automatically appears in the header dropdown, Tour filters, and Plan Your Trip form.
          </p>
        </div>
        <Link to="/admin/categories/new" className="btn-sm-primary py-2 px-3">
          <i className="bi bi-plus-lg" /> Add Tour Type
        </Link>
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && (
        <div className="sm-admin-card">
          <div className="table-responsive">
            <table className="table table-hover align-middle small mb-0">
              <thead className="table-light">
                <tr>
                  <th>Tour Type</th>
                  <th>Slug</th>
                  <th>Icon</th>
                  <th>Tours</th>
                  <th>Order</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="fw-semibold">{c.nameEn}</div>
                      <div className="text-muted">{c.nameAr}</div>
                    </td>
                    <td><code>{c.slug}</code></td>
                    <td><i className={`bi ${c.icon || 'bi-compass'} fs-5`} style={{ color: 'var(--color-gold)' }} /></td>
                    <td>{c._count?.tours ?? 0}</td>
                    <td>{c.sortOrder}</td>
                    <td className="text-end text-nowrap">
                      <Link
                        to={`/admin/categories/${c.id}/edit`}
                        className="btn btn-sm btn-outline-primary me-1"
                        title="Edit Tour Type"
                      >
                        <i className="bi bi-pencil" />
                      </Link>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(c.id, c.nameEn)}
                        title="Delete Tour Type"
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
