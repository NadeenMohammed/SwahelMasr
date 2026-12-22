import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, formatMoney } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { ErrorState, LoadingState, SeoHead, StatusBadge } from '../../components/UiStates';

export default function AdminBookingsPage() {
  const { notify } = useToast();
  const [bookings, setBookings] = useState([]);
  const [filters, setFilters] = useState({ q: '', status: 'ALL', fromDate: '', toDate: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBookings = async (f = filters) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      Object.entries(f).forEach(([k, v]) => {
        if (v && v !== 'ALL') params.set(k, v);
      });
      const res = await api.get(`/admin/bookings?${params.toString()}`);
      setBookings(res.bookings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/admin/bookings/${id}`, { status });
      notify(`Booking marked as ${status}.`, 'success');
      loadBookings();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div>
      <SeoHead title="Bookings | Sawahel Masr Admin" />
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 mb-1">Bookings Management</h1>
          <p className="text-muted small mb-0">Review, edit, confirm, cancel, complete, and export booking requests.</p>
        </div>
        <a href="/api/admin/bookings/export/csv" className="btn btn-outline-dark btn-sm rounded-pill px-3">
          <i className="bi bi-download me-1" /> Export CSV
        </a>
      </div>

      <div className="sm-admin-card mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Search</label>
            <input
              type="search"
              className="form-control form-control-sm"
              placeholder="Reference, name, email, phone..."
              value={filters.q}
              onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Status</label>
            <select
              className="form-select form-select-sm"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
          <div className="col-6 col-md-2">
            <label className="form-label small fw-semibold">From Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={filters.fromDate}
              onChange={(e) => setFilters({ ...filters, fromDate: e.target.value })}
            />
          </div>
          <div className="col-6 col-md-2">
            <label className="form-label small fw-semibold">To Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={filters.toDate}
              onChange={(e) => setFilters({ ...filters, toDate: e.target.value })}
            />
          </div>
          <div className="col-md-1 d-grid">
            <button type="button" className="btn btn-dark btn-sm" onClick={() => loadBookings(filters)}>
              Filter
            </button>
          </div>
        </div>
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={() => loadBookings(filters)} />}

      {!loading && !error && (
        <div className="sm-admin-card">
          {bookings.length === 0 ? (
            <p className="text-muted small mb-0">No booking requests match your filter.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Reference</th>
                    <th>Customer</th>
                    <th>Tour</th>
                    <th>Travel Date</th>
                    <th>Guests</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id}>
                      <td className="fw-semibold">
                        <Link to={`/admin/bookings/${b.id}`} style={{ color: 'var(--color-primary)' }}>
                          {b.bookingRef}
                        </Link>
                      </td>
                      <td>
                        <div className="fw-semibold">{b.customerName}</div>
                        <div className="text-muted">{b.customerEmail}</div>
                        <div className="text-muted">{b.customerPhone}</div>
                      </td>
                      <td>{b.tour?.titleEn}</td>
                      <td>{new Date(b.travelDate).toISOString().slice(0, 10)}</td>
                      <td>{b.adults}A{b.children ? ` / ${b.children}C` : ''}</td>
                      <td className="fw-semibold">{formatMoney(b.totalPrice, b.currency)}</td>
                      <td><StatusBadge status={b.status} /></td>
                      <td className="text-end text-nowrap">
                        <Link
                          to={`/admin/bookings/${b.id}`}
                          className="btn btn-sm btn-outline-primary me-1"
                          title="View & Edit Booking"
                        >
                          <i className="bi bi-pencil" />
                        </Link>
                        {b.status === 'PENDING' && (
                          <button type="button" className="btn btn-sm btn-outline-success me-1" onClick={() => updateStatus(b.id, 'CONFIRMED')} title="Confirm">
                            <i className="bi bi-check-lg" />
                          </button>
                        )}
                        {b.status === 'CONFIRMED' && (
                          <button type="button" className="btn btn-sm btn-outline-primary me-1" onClick={() => updateStatus(b.id, 'COMPLETED')} title="Complete">
                            <i className="bi bi-flag" />
                          </button>
                        )}
                        {b.status !== 'CANCELLED' && (
                          <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => updateStatus(b.id, 'CANCELLED')} title="Cancel">
                            <i className="bi bi-x-lg" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
