import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, formatMoney } from '../../services/api';
import { ErrorState, LoadingState, SeoHead, StatusBadge } from '../../components/UiStates';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/stats');
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (loading) return <LoadingState label="Loading live database metrics..." />;
  if (error || !data) return <ErrorState message={error} onRetry={loadStats} />;

  const { stats, bookingTrends, recentBookings } = data;
  const maxTrend = Math.max(1, ...bookingTrends.map((t) => t.bookings));

  const cards = [
    { label: 'Total Tours', value: stats.totalTours, sub: `${stats.publishedTours} published`, icon: 'bi-compass', color: 'var(--color-primary)' },
    { label: 'Destinations', value: stats.totalDestinations, sub: 'Active regions', icon: 'bi-geo-alt', color: 'var(--color-primary)' },
    { label: 'Total Bookings', value: stats.totalBookings, sub: `${stats.pendingBookings} pending`, icon: 'bi-calendar2-check', color: '#1F6B53' },
    { label: 'Confirmed Bookings', value: stats.confirmedBookings, sub: `${formatMoney(stats.confirmedValue)} est.`, icon: 'bi-check2-circle', color: '#1F6B53' },
    { label: 'Total Customers', value: stats.totalCustomers, sub: 'Unique guests', icon: 'bi-people', color: 'var(--color-primary)' },
    { label: 'Pending Reviews', value: stats.pendingReviews, sub: `${stats.unreadMessages} unread msgs`, icon: 'bi-star', color: 'var(--color-primary)' },
  ];

  return (
    <div>
      <SeoHead title="Dashboard | Sawahel Masr Admin" />

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 mb-1">Dashboard Overview</h1>
          <p className="text-muted small mb-0">Real-time metrics pulled directly from your MySQL database.</p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/admin/tours/new" className="btn-sm-primary py-2 px-3">
            <i className="bi bi-plus-lg" /> New Tour
          </Link>
          <button type="button" className="btn btn-outline-secondary btn-sm px-3 rounded-pill" onClick={loadStats}>
            <i className="bi bi-arrow-clockwise me-1" /> Refresh
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="row g-3 mb-4">
        {cards.map((card) => (
          <div key={card.label} className="col-6 col-lg-4 col-xl-2">
            <div className="sm-admin-card h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="small text-muted fw-semibold">{card.label}</span>
                <i className={`bi ${card.icon}`} style={{ color: card.color }} />
              </div>
              <div className="sm-stat-value">{card.value}</div>
              <div className="small text-muted mt-1">{card.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Booking Trends (CSS Bar Chart) */}
      <div className="row g-4 mb-4">
        <div className="col-lg-7">
          <div className="sm-admin-card h-100">
            <h2 className="h6 fw-bold mb-4">Booking Request Trends (Last 6 Months)</h2>
            <div className="d-flex align-items-end justify-content-between gap-3 px-2" style={{ height: 210 }}>
              {bookingTrends.map((item) => {
                const heightPct = Math.round((item.bookings / maxTrend) * 100);
                return (
                  <div key={item.month} className="d-flex flex-column align-items-center flex-fill h-100 justify-content-end">
                    <span className="small fw-semibold mb-1">{item.bookings}</span>
                    <div
                      className="w-100 rounded-top"
                      style={{
                        height: `${Math.max(item.bookings ? 10 : 3, heightPct)}%`,
                        background: item.bookings ? 'linear-gradient(180deg, var(--color-gold) 0%, var(--color-primary) 100%)' : '#E3E8EE',
                        transition: 'height 0.4s ease',
                        maxWidth: 48,
                      }}
                      title={`${item.label}: ${item.bookings} bookings (${formatMoney(item.value)})`}
                    />
                    <span className="text-muted mt-2" style={{ fontSize: '0.72rem' }}>{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="sm-admin-card h-100">
            <h2 className="h6 fw-bold mb-3">Booking Status Breakdown</h2>
            <ul className="list-group list-group-flush small">
              <li className="list-group-item d-flex justify-content-between px-0">
                <span>Pending Review</span>
                <strong>{stats.pendingBookings}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between px-0">
                <span>Confirmed</span>
                <strong>{stats.confirmedBookings}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between px-0">
                <span>Completed</span>
                <strong>{stats.completedBookings}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between px-0">
                <span>Cancelled</span>
                <strong>{stats.cancelledBookings}</strong>
              </li>
            </ul>
            <Link to="/admin/bookings" className="btn btn-sm btn-outline-dark w-100 mt-3 rounded-pill">
              Manage All Bookings
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="sm-admin-card">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h6 fw-bold mb-0">Recent Booking Requests</h2>
          <Link to="/admin/bookings" className="small fw-semibold" style={{ color: 'var(--color-primary)' }}>
            View all →
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <p className="text-muted small mb-0">No booking requests submitted yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle small mb-0">
              <thead className="table-light">
                <tr>
                  <th>Reference</th>
                  <th>Guest</th>
                  <th>Tour</th>
                  <th>Travel Date</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="fw-semibold">{b.bookingRef}</td>
                    <td>
                      <div>{b.customerName}</div>
                      <div className="text-muted">{b.customerEmail}</div>
                    </td>
                    <td>{b.tour?.titleEn}</td>
                    <td>{new Date(b.travelDate).toISOString().slice(0, 10)}</td>
                    <td className="fw-semibold">{formatMoney(b.totalPrice, b.currency)}</td>
                    <td><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
