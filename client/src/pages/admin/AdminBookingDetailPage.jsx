import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, formatMoney } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { ErrorState, LoadingState, SeoHead, StatusBadge } from '../../components/UiStates';

export default function AdminBookingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notify } = useToast();

  const [booking, setBooking] = useState(null);
  const [form, setForm] = useState({
    status: 'PENDING',
    adults: 1,
    children: 0,
    travelDate: '',
    customerPhone: '',
    specialRequests: '',
    internalNotes: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/admin/bookings')
      .then((res) => {
        const found = (res.bookings || []).find((b) => b.id === id);
        if (!found) {
          setError('Booking record not found.');
          return;
        }
        setBooking(found);
        setForm({
          status: found.status,
          adults: found.adults,
          children: found.children,
          travelDate: new Date(found.travelDate).toISOString().slice(0, 10),
          customerPhone: found.customerPhone || '',
          specialRequests: found.specialRequests || '',
          internalNotes: found.internalNotes || '',
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch(`/admin/bookings/${id}`, {
        status: form.status,
        adults: Number(form.adults),
        children: Number(form.children),
        travelDate: form.travelDate,
        customerPhone: form.customerPhone,
        specialRequests: form.specialRequests,
        internalNotes: form.internalNotes,
      });
      setBooking(res.booking);
      notify('Booking updated successfully.', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState />;
  if (error || !booking) {
    return (
      <div>
        <ErrorState message={error || 'Booking not found.'} />
        <Link to="/admin/bookings" className="btn-sm-primary">Back to Bookings</Link>
      </div>
    );
  }

  return (
    <div>
      <SeoHead title={`Booking ${booking.bookingRef} | Sawahel Masr Admin`} />
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 mb-1">Booking {booking.bookingRef}</h1>
          <div className="d-flex align-items-center gap-2 mt-1">
            <StatusBadge status={booking.status} />
            <span className="text-muted small">Submitted {new Date(booking.createdAt).toLocaleString()}</span>
          </div>
        </div>
        <Link to="/admin/bookings" className="btn btn-outline-secondary btn-sm rounded-pill px-3">
          <i className="bi bi-arrow-left me-1" /> Back to Bookings
        </Link>
      </div>

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="sm-admin-card h-100">
            <h2 className="h6 fw-bold mb-3">Guest & Tour Summary</h2>
            <dl className="small mb-0 d-flex flex-column gap-2">
              <div>
                <dt className="text-muted">Guest Name</dt>
                <dd className="fw-semibold mb-0">{booking.customerName}</dd>
              </div>
              <div>
                <dt className="text-muted">Email</dt>
                <dd className="mb-0">{booking.customerEmail}</dd>
              </div>
              <div>
                <dt className="text-muted">Country</dt>
                <dd className="mb-0">{booking.customerCountry}</dd>
              </div>
              <div>
                <dt className="text-muted">Tour</dt>
                <dd className="fw-semibold mb-0">{booking.tour?.titleEn}</dd>
              </div>
              <div>
                <dt className="text-muted">Unit Price</dt>
                <dd className="mb-0">{formatMoney(booking.unitPrice, booking.currency)}</dd>
              </div>
              <div className="pt-2 border-top">
                <dt className="text-muted">Estimated Total</dt>
                <dd className="h4 fw-bold mb-0" style={{ color: 'var(--color-primary)' }}>
                  {formatMoney(booking.totalPrice, booking.currency)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="col-lg-8">
          <form onSubmit={handleSave} className="sm-admin-card d-flex flex-column gap-3">
            <h2 className="h6 fw-bold mb-1">Edit Booking Request</h2>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Booking Status</label>
                <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="PENDING">Pending</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Preferred Travel Date</label>
                <input type="date" required className="form-control" value={form.travelDate} onChange={(e) => setForm({ ...form, travelDate: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Adults</label>
                <input type="number" min={1} max={30} required className="form-control" value={form.adults} onChange={(e) => setForm({ ...form, adults: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Children</label>
                <input type="number" min={0} max={20} className="form-control" value={form.children} onChange={(e) => setForm({ ...form, children: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Phone / WhatsApp</label>
                <input required className="form-control" value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Customer Special Requests</label>
                <textarea rows={3} className="form-control" value={form.specialRequests} onChange={(e) => setForm({ ...form, specialRequests: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Internal Admin Notes</label>
                <textarea rows={4} className="form-control" placeholder="Private notes for Sawahel Masr staff..." value={form.internalNotes} onChange={(e) => setForm({ ...form, internalNotes: e.target.value })} />
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 pt-2">
              <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={() => navigate('/admin/bookings')}>
                Cancel
              </button>
              <button type="submit" className="btn-sm-primary px-4" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
