import { useEffect, useState } from 'react';
import { api, formatMoney } from '../../services/api';
import { ErrorState, LoadingState, SeoHead, StatusBadge } from '../../components/UiStates';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (search = '') => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/customers${search ? `?q=${encodeURIComponent(search)}` : ''}`);
      setCustomers(res.customers || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <div>
      <SeoHead title="Customers | Sawahel Masr Admin" />
      <h1 className="h3 mb-4">Customers Directory</h1>

      <div className="sm-admin-card mb-3">
        <div className="d-flex gap-2">
          <input type="search" className="form-control" placeholder="Search by name, email, or country..." value={q} onChange={(e) => setQ(e.target.value)} />
          <button type="button" className="btn btn-dark px-4" onClick={() => load(q)}>Search</button>
        </div>
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={() => load(q)} />}

      {!loading && !error && (
        <div className="sm-admin-card">
          {customers.length === 0 ? (
            <p className="text-muted small mb-0">No customer profiles yet.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Country</th>
                    <th>Total Bookings</th>
                    <th>Latest Booking</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => {
                    const last = c.bookings?.[0];
                    return (
                      <tr key={c.id}>
                        <td>
                          <div className="fw-semibold">{c.fullName}</div>
                          <div className="text-muted">{c.email}</div>
                        </td>
                        <td>{c.phone}</td>
                        <td>{c.country}</td>
                        <td><span className="badge text-bg-light border">{c._count?.bookings ?? 0}</span></td>
                        <td>
                          {last ? (
                            <div className="d-flex align-items-center gap-2">
                              <span>{last.bookingRef} ({formatMoney(last.totalPrice, last.currency)})</span>
                              <StatusBadge status={last.status} />
                            </div>
                          ) : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
