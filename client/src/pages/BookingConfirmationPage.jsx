import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api, formatMoney } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { ErrorState, LoadingState, SeoHead, StatusBadge } from '../components/UiStates';

export default function BookingConfirmationPage() {
  const { ref } = useParams();
  const location = useLocation();
  const { t, pick } = useLanguage();

  const [booking, setBooking] = useState(location.state?.booking || null);
  const [loading, setLoading] = useState(!location.state?.booking);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!booking && ref) {
      setLoading(true);
      api
        .get(`/bookings/${ref}`)
        .then((res) => setBooking(res.booking))
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }
  }, [ref, booking]);

  if (loading) return <div className="container py-5"><LoadingState /></div>;
  if (error || !booking) {
    return (
      <div className="container py-5">
        <ErrorState message={error || t('Booking reference not found.', 'رقم مرجع الحجز غير موجود.')} />
        <Link to="/tours" className="btn-sm-primary">{t('Explore Tours', 'استكشف الرحلات')}</Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead title={`${t('Booking Confirmation', 'تأكيد استلام الحجز')} | Sawahel Masr`} />
      <section className="sm-section">
        <div className="container" style={{ maxWidth: 740 }}>
          <div className="sm-panel text-center mb-4">
            <div
              className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
              style={{ width: 68, height: 68, background: 'rgba(198, 161, 91, 0.16)', color: 'var(--color-primary)' }}
            >
              <i className="bi bi-check2-circle fs-1" />
            </div>
            <h1 className="h2 mb-2">
              {t('Booking Request Received', 'تم استلام طلب الحجز بنجاح')}
            </h1>
            <p className="text-muted mb-3">
              {t(
                'Thank you for choosing Sawahel Masr. Your request is pending review by our travel specialists.',
                'شكراً لاختيارك سواحل مصر. طلبك الآن قيد المراجعة من قبل فريقنا.'
              )}
            </p>
            <div className="d-inline-block px-4 py-2 rounded-pill mb-2" style={{ background: 'var(--color-primary)', color: 'var(--color-gold-light)', letterSpacing: '0.08em' }}>
              <strong>{booking.bookingRef}</strong>
            </div>
            <div className="mt-2">
              <StatusBadge status={booking.status} />
            </div>
          </div>

          <div className="sm-panel mb-4">
            <h2 className="h5 mb-3">{t('Request Summary', 'ملخص الطلب')}</h2>
            <dl className="row g-3 mb-0 small">
              <dt className="col-5 text-muted">{t('Tour', 'الرحلة')}</dt>
              <dd className="col-7 fw-semibold">{booking.tour ? pick(booking.tour, 'title') : ''}</dd>
              <dt className="col-5 text-muted">{t('Guest Name', 'اسم المسافر')}</dt>
              <dd className="col-7">{booking.customerName}</dd>
              <dt className="col-5 text-muted">{t('Preferred Date', 'تاريخ السفر المفضل')}</dt>
              <dd className="col-7">{new Date(booking.travelDate).toISOString().slice(0, 10)}</dd>
              <dt className="col-5 text-muted">{t('Guests', 'عدد المسافرين')}</dt>
              <dd className="col-7">
                {booking.adults} {t('Adult(s)', 'بالغ')}
                {booking.children ? `, ${booking.children} ${t('Child(ren)', 'طفل')}` : ''}
              </dd>
              <dt className="col-5 text-muted">{t('Estimated Total', 'الإجمالي التقديري')}</dt>
              <dd className="col-7 fw-bold fs-6" style={{ color: 'var(--color-primary)' }}>
                {formatMoney(booking.totalPrice, booking.currency)}
              </dd>
            </dl>
          </div>

          <div className="alert alert-info small mb-4">
            <i className="bi bi-info-circle me-2 ms-2" />
            {t(
              'Please save your booking reference. This is a booking request acknowledgment — no payment has been collected and final confirmation follows availability verification.',
              'يرجى الاحتفاظ بالرقم المرجعي. هذا إشعار استلام لطلب الحجز ولم يتم تحصيل أي مدفوعات، وسيتم التأكيد النهائي بعد التحقق من التوافر.'
            )}
          </div>

          <div className="d-flex flex-wrap gap-3 justify-content-center">
            <Link to="/tours" className="btn-sm-primary">{t('Browse More Tours', 'تصفح المزيد من الرحلات')}</Link>
            <Link to="/" className="btn-sm-outline">{t('Return Home', 'العودة للرئيسية')}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
