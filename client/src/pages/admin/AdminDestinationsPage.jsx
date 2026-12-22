import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { ErrorState, LoadingState, SeoHead } from '../../components/UiStates';

export default function AdminDestinationsPage() {
  const { notify } = useToast();
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/destinations');
      setDestinations(res.destinations || []);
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
    if (!window.confirm(`Delete destination "${name}"?`)) return;
    try {
      await api.delete(`/admin/destinations/${id}`);
      notify('Destination deleted.', 'success');
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div>
      <SeoHead title="Destinations | Sawahel Masr Admin" />
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 mb-1">Destinations Management</h1>
          <p className="text-muted small mb-0">Add, edit, and feature Egyptian destinations across the website.</p>
        </div>
        <Link to="/admin/destinations/new" className="btn-sm-primary py-2 px-3">
          <i className="bi bi-plus-lg" /> Add Destination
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
                  <th>Destination</th>
                  <th>Region</th>
                  <th>Tours</th>
                  <th>Best Season</th>
                  <th>Featured</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {destinations.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <img
                          src={d.featuredImage}
                          alt=""
                          className="rounded object-fit-cover"
                          style={{ width: 52, height: 38 }}
                        />
                        <div>
                          <div className="fw-semibold">{d.nameEn}</div>
                          <div className="text-muted">{d.nameAr}</div>
                        </div>
                      </div>
                    </td>
                    <td>{d.regionEn || '—'}</td>
                    <td>{d._count?.tours ?? 0}</td>
                    <td>{d.bestSeasonEn || '—'}</td>
                    <td>{d.isFeatured ? <span className="badge text-bg-warning">Featured</span> : 'No'}</td>
                    <td className="text-end text-nowrap">
                      <Link
                        to={`/admin/destinations/${d.id}/edit`}
                        className="btn btn-sm btn-outline-primary me-1"
                        title="Edit Destination"
                      >
                        <i className="bi bi-pencil" />
                      </Link>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(d.id, d.nameEn)}
                        title="Delete Destination"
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
