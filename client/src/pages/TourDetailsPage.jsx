import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, FALLBACK_IMAGE, formatMoney } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import TourCard from '../components/TourCard';
import { ErrorState, LoadingState, SeoHead } from '../components/UiStates';

export default function TourDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAr, t, pick, lang } = useLanguage();
  const { notify } = useToast();

  const [tour, setTour] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Booking request state
  const [bookingForm, setBookingForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    customerCountry: '',
    adults: 2,
    children: 0,
    travelDate: '',
    specialRequests: '',
  });
  const [submittingBooking, setSubmittingBooking] = useState(false);

  // Review state
  const [reviewForm, setReviewForm] = useState({ authorName: '', authorCountry: '', rating: 5, commentEn: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    setActiveIndex(0);
    api
      .get(`/tours/${slug}`)
      .then((res) => {
        setTour(res.tour);
        setRelated(res.relatedTours || []);
        const firstDate = Array.isArray(res.tour.availableDates) && res.tour.availableDates[0];
        if (firstDate) {
          setBookingForm((prev) => ({ ...prev, travelDate: firstDate }));
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="container py-5"><LoadingState /></div>;
  if (error || !tour) {
    return (
      <div className="container py-5">
        <ErrorState message={error || t('Tour not found.', 'الرحلة غير موجودة.')} />
        <Link to="/tours" className="btn-sm-primary">{t('Back to Tours', 'العودة إلى الرحلات')}</Link>
      </div>
    );
  }

  const galleryImages = [
    tour.featuredImage,
    ...(tour.images || []).map((i) => i.url),
  ].filter(Boolean);

  const safeImages = galleryImages.length ? galleryImages : [FALLBACK_IMAGE];
  const currentImg = safeImages[activeIndex % safeImages.length] || FALLBACK_IMAGE;

  const stepImage = (delta) => {
    setActiveIndex((prev) => (prev + delta + safeImages.length) % safeImages.length);
  };

  // Sliding window offset so the 3-thumbnail strip slides smoothly when clicking arrows
  const maxTrackOffset = Math.max(0, safeImages.length - 3);
  const thumbOffset = Math.min(Math.max(0, activeIndex - 1), maxTrackOffset);
  // Each slot is 1/3 of viewport width including gap
  const trackShiftPercent = thumbOffset * (100 / 3);
  const trackShiftDir = isAr ? trackShiftPercent : -trackShiftPercent;

  const hasOffer = tour.salePrice !== null && Number(tour.salePrice) < Number(tour.price);
  const unitPrice = hasOffer ? Number(tour.salePrice) : Number(tour.price);
  const childRatio = Number(tour.childPriceRatio ?? 0.5);
  const estimatedTotal =
    Number(bookingForm.adults || 0) * unitPrice +
    Number(bookingForm.children || 0) * unitPrice * childRatio;

  const included = isAr ? tour.includedAr || [] : tour.includedEn || [];
  const excluded = isAr ? tour.excludedAr || [] : tour.excludedEn || [];
  const todayIso = new Date().toISOString().slice(0, 10);

  const reviewCount = tour.reviews?.length || 0;
  const avgRating = reviewCount
    ? (tour.reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / reviewCount).toFixed(1)
    : '5.0';

  const scrollToBooking = () => {
    const el = document.getElementById('booking-form');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setSubmittingBooking(true);
    try {
      const res = await api.post('/bookings', {
        ...bookingForm,
        tourId: tour.id,
        adults: Number(bookingForm.adults),
        children: Number(bookingForm.children),
        language: lang,
      });
      notify(res.message, 'success');
      navigate(`/booking-confirmation/${res.booking.bookingRef}`, { state: { booking: res.booking } });
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmittingBooking(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await api.post('/reviews', {
        tourId: tour.id,
        ...reviewForm,
        rating: Number(reviewForm.rating),
      });
      notify(res.message, 'success');
      setReviewForm({ authorName: '', authorCountry: '', rating: 5, commentEn: '' });
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <>
      <SeoHead
        title={`${pick(tour, 'title')} | ${t('Sawahel Masr', 'سواحل مصر')}`}
        description={pick(tour, 'shortDesc')}
      />

      {/* TOP EDITORIAL SHOWCASE (Reference Style with Locked Brand Colors) */}
      <section className="sm-tour-showcase border-bottom" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container">
          <nav className="small mb-4" style={{ color: 'var(--color-muted)' }}>
            <Link to="/">{t('Home', 'الرئيسية')}</Link> /{' '}
            <Link to="/tours">{t('Tours', 'الرحلات')}</Link> /{' '}
            <span style={{ color: 'var(--color-primary)' }}>{tour.destination ? pick(tour.destination, 'name') : ''}</span>
          </nav>

          <div className="row g-4 align-items-start">
            {/* Large Rounded Main Photo */}
            <div className="col-lg-5">
              <div className="sm-tour-hero-photo">
                <img
                  src={currentImg}
                  alt={pick(tour, 'title')}
                  onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
                />
                {safeImages.length > 1 && (
                  <div className="sm-tour-progress-bar" aria-label="Gallery slides">
                    {safeImages.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`sm-tour-progress-seg ${idx === activeIndex ? 'active' : ''}`}
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Vertical Arrow Switcher */}
            {safeImages.length > 1 && (
              <div className="col-lg-auto d-flex justify-content-center">
                <div className="sm-tour-nav-arrows">
                  <button
                    type="button"
                    className="sm-tour-arrow-btn"
                    onClick={() => stepImage(1)}
                    aria-label={t('Next image', 'الصورة التالية')}
                  >
                    <i className={`bi ${isAr ? 'bi-arrow-left' : 'bi-arrow-right'}`} />
                  </button>
                  <button
                    type="button"
                    className="sm-tour-arrow-btn"
                    onClick={() => stepImage(-1)}
                    aria-label={t('Previous image', 'الصورة السابقة')}
                  >
                    <i className={`bi ${isAr ? 'bi-arrow-right' : 'bi-arrow-left'}`} />
                  </button>
                </div>
              </div>
            )}

            {/* Right: 3 Thumbnail Row + Title + Meta Pills + Big Price Split + CTA */}
            <div className="col-lg">
              {safeImages.length > 1 && (
                <div className="sm-tour-thumb-viewport mb-4">
                  <div
                    className="sm-tour-thumb-track"
                    style={{
                      transform: `translateX(calc(${trackShiftDir}% + ${isAr ? thumbOffset * 0.28 : -thumbOffset * 0.28}rem))`,
                    }}
                  >
                    {safeImages.map((img, idx) => (
                      <button
                        key={`${img}-${idx}`}
                        type="button"
                        className={`sm-tour-thumb ${idx === activeIndex ? 'active' : ''}`}
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`View photo ${idx + 1}`}
                      >
                        <img
                          src={img}
                          alt=""
                          onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <h1 className="h2 mb-3" style={{ color: 'var(--color-primary)', fontWeight: 600, lineHeight: 1.2 }}>
                {pick(tour, 'title')}
              </h1>

              {/* Meta Pills */}
              <div className="d-flex flex-wrap gap-2 mb-4">
                {tour.destination && (
                  <span className="sm-tour-meta-pill">
                    <i className="bi bi-geo-alt" style={{ color: 'var(--color-gold)' }} />
                    {pick(tour.destination, 'name')}
                  </span>
                )}
                {tour.category && (
                  <span className="sm-tour-meta-pill">
                    <i className="bi bi-tag" style={{ color: 'var(--color-gold)' }} />
                    {pick(tour.category, 'name')}
                  </span>
                )}
                <span className="sm-tour-meta-pill">
                  <i className="bi bi-clock" style={{ color: 'var(--color-gold)' }} />
                  {pick(tour, 'durationLabel')}
                </span>
                <span className="sm-tour-meta-pill">
                  <i className="bi bi-people" style={{ color: 'var(--color-gold)' }} />
                  {t('Max', 'الحد الأقصى')} {tour.maxGuests} {t('guests', 'مسافرين')}
                </span>
              </div>

              {/* Quick Included Highlights */}
              {included.length > 0 && (
                <div className="row g-2 mb-4 small" style={{ color: 'var(--color-text)' }}>
                  {included.slice(0, 4).map((item, idx) => (
                    <div key={idx} className="col-sm-6 d-flex align-items-start gap-2">
                      <i className="bi bi-check2-circle mt-1" style={{ color: 'var(--color-gold)' }} />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Big Price Split */}
              <div className="sm-tour-price-split mb-4">
                <div>
                  <div className="sm-tour-price-big">
                    {formatMoney(unitPrice, tour.currency)}
                  </div>
                  {hasOffer && (
                    <div className="text-decoration-line-through small mt-1" style={{ color: 'var(--color-muted)' }}>
                      {formatMoney(tour.price, tour.currency)}
                    </div>
                  )}
                </div>

                <div className="sm-tour-price-divider" aria-hidden="true" />

                <div className="small" style={{ color: 'var(--color-muted)' }}>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <i className="bi bi-person" style={{ color: 'var(--color-primary)' }} />
                    <span>{t('per adult', 'لكل فرد بالغ')}</span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-star-fill" style={{ color: 'var(--color-gold)' }} />
                    <span>
                      {avgRating} / {reviewCount || 0} {t('reviews', 'تقييمات')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Primary CTA */}
              <div className="d-flex flex-wrap gap-3">
                <button type="button" onClick={scrollToBooking} className="btn-sm-gold px-4 py-2">
                  <span>{t('Book this tour', 'احجز هذه الرحلة')}</span>
                  <i className={`bi ${isAr ? 'bi-arrow-left' : 'bi-arrow-right'}`} />
                </button>
                <Link to="/plan-your-trip" className="btn-sm-outline px-4 py-2">
                  {t('Customize Itinerary', 'تخصيص البرنامج')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT + STICKY BOOKING FORM */}
      <section className="sm-section pt-5" style={{ backgroundColor: 'var(--color-background)' }}>
        <div className="container">
          <div className="row g-5">
            {/* LEFT: Full Tour Details */}
            <div className="col-lg-7 col-xl-8">
              {/* Overview */}
              <div className="sm-panel mb-4">
                <h2 className="h4 mb-3">{t('Tour Overview', 'نظرة عامة على الرحلة')}</h2>
                <p className="mb-0" style={{ lineHeight: 1.85, color: 'var(--color-text)' }}>
                  {pick(tour, 'fullDesc')}
                </p>
              </div>

              {/* Itinerary */}
              {tour.itinerary?.length > 0 && (
                <div className="sm-panel mb-4">
                  <h2 className="h4 mb-4">{t('Itinerary', 'برنامج الرحلة')}</h2>
                  <div className="d-flex flex-column gap-3">
                    {tour.itinerary.map((step) => (
                      <div
                        key={step.id}
                        className="p-3 rounded-3 border"
                        style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)' }}
                      >
                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
                          <h3 className="h6 mb-0 fw-bold" style={{ color: 'var(--color-primary)' }}>
                            <span
                              className="badge rounded-pill me-2 ms-2"
                              style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-surface)' }}
                            >
                              {t(`Day ${step.dayNumber}`, `اليوم ${step.dayNumber}`)}
                            </span>
                            {pick(step, 'title')}
                          </h3>
                          {(step.mealsEn || step.mealsAr) && (
                            <span className="badge text-bg-light border small">{pick(step, 'meals')}</span>
                          )}
                        </div>
                        <p className="small mb-0 mt-2" style={{ lineHeight: 1.7, color: 'var(--color-muted)' }}>
                          {pick(step, 'description')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Included / Excluded */}
              <div className="row g-4 mb-4">
                <div className="col-md-6">
                  <div className="sm-panel h-100">
                    <h3 className="h5 mb-3" style={{ color: 'var(--color-primary)' }}>
                      <i className="bi bi-check-circle me-2 ms-2" style={{ color: 'var(--color-gold)' }} />
                      {t('Included Services', 'الخدمات المشمولة')}
                    </h3>
                    <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
                      {included.map((item, i) => (
                        <li key={i} className="d-flex gap-2">
                          <i className="bi bi-check2 mt-1" style={{ color: 'var(--color-gold)' }} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="sm-panel h-100">
                    <h3 className="h5 mb-3" style={{ color: 'var(--color-primary)' }}>
                      <i className="bi bi-x-circle me-2 ms-2" style={{ color: 'var(--color-muted)' }} />
                      {t('Excluded Services', 'الخدمات غير المشمولة')}
                    </h3>
                    <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
                      {excluded.map((item, i) => (
                        <li key={i} className="d-flex gap-2">
                          <i className="bi bi-dash mt-1" style={{ color: 'var(--color-muted)' }} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Meeting Point & Demo Notice */}
              <div className="sm-panel mb-4">
                <h3 className="h5 mb-3">{t('Important Information', 'معلومات مهمة')}</h3>
                {tour.meetingPointEn && (
                  <p className="small mb-2">
                    <strong>{t('Meeting Point:', 'نقطة التجمع:')}</strong> {pick(tour, 'meetingPoint')}
                  </p>
                )}
                {tour.isDemoAvailability && (
                  <div
                    className="p-3 rounded-3 small mb-0 mt-3 border"
                    style={{
                      backgroundColor: 'var(--color-background)',
                      borderColor: 'var(--color-gold)',
                      color: 'var(--color-text)',
                    }}
                  >
                    <i className="bi bi-info-circle me-2 ms-2" style={{ color: 'var(--color-gold)' }} />
                    {t(
                      'Sample available dates shown represent configurable demo schedule data until confirmed directly by Sawahel Masr reservations.',
                      'المواعيد المعروضة هي مواعيد استرشادية قابلة للتعديل حتى يتم تأكيدها مباشرة من قبل قسم الحجوزات في سواحل مصر.'
                    )}
                  </div>
                )}
              </div>

              {/* Reviews */}
              <div className="sm-panel">
                <h3 className="h4 mb-4">{t('Customer Reviews', 'تقييمات المسافرين')}</h3>
                {tour.reviews?.length > 0 ? (
                  <div className="d-flex flex-column gap-3 mb-4">
                    {tour.reviews.map((rev) => (
                      <div key={rev.id} className="border-bottom pb-3" style={{ borderColor: 'var(--color-border)' }}>
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <strong style={{ color: 'var(--color-primary)' }}>{rev.authorName}</strong>
                          <span style={{ color: 'var(--color-gold)' }}>{'★'.repeat(rev.rating)}</span>
                        </div>
                        <div className="small mb-2" style={{ color: 'var(--color-muted)' }}>{rev.authorCountry}</div>
                        <p className="small mb-0">{isAr ? rev.commentAr || rev.commentEn : rev.commentEn}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="small mb-4" style={{ color: 'var(--color-muted)' }}>
                    {t('Be the first guest to review this tour.', 'كن أول من يشارك تقييمه لهذه الرحلة.')}
                  </p>
                )}

                <form onSubmit={handleReviewSubmit} className="border-top pt-4" style={{ borderColor: 'var(--color-border)' }}>
                  <h4 className="h6 fw-bold mb-3">{t('Leave a Review', 'أضف تقييمك')}</h4>
                  <div className="row g-2">
                    <div className="col-md-5">
                      <input
                        required
                        className="form-control form-control-sm"
                        placeholder={t('Your Name', 'الاسم')}
                        value={reviewForm.authorName}
                        onChange={(e) => setReviewForm({ ...reviewForm, authorName: e.target.value })}
                      />
                    </div>
                    <div className="col-md-4">
                      <input
                        className="form-control form-control-sm"
                        placeholder={t('Country', 'الدولة')}
                        value={reviewForm.authorCountry}
                        onChange={(e) => setReviewForm({ ...reviewForm, authorCountry: e.target.value })}
                      />
                    </div>
                    <div className="col-md-3">
                      <select
                        className="form-select form-select-sm"
                        value={reviewForm.rating}
                        onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>{n} ★</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-12">
                      <textarea
                        required
                        rows={2}
                        className="form-control form-control-sm"
                        placeholder={t('Share your experience...', 'شاركنا تجربتك...')}
                        value={reviewForm.commentEn}
                        onChange={(e) => setReviewForm({ ...reviewForm, commentEn: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <button type="submit" className="btn-sm-outline py-1 px-3 small" disabled={submittingReview}>
                        {submittingReview ? t('Submitting...', 'جاري الإرسال...') : t('Submit Review', 'إرسال التقييم')}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>

            {/* RIGHT: Sticky Styled Booking Request Form */}
            <div className="col-lg-5 col-xl-4">
              <div id="booking-form" className="sm-booking-card position-sticky" style={{ top: '6.2rem' }}>
                <div className="d-flex align-items-baseline justify-content-between border-bottom pb-3 mb-3" style={{ borderColor: 'var(--color-border)' }}>
                  <div>
                    <span className="small d-block" style={{ color: 'var(--color-muted)' }}>
                      {t('From / adult', 'يبدأ من / للبالغ')}
                    </span>
                    <span className="h2 mb-0 font-display fw-bold" style={{ color: 'var(--color-primary)' }}>
                      {formatMoney(unitPrice, tour.currency)}
                    </span>
                  </div>
                  {hasOffer && (
                    <span
                      className="badge rounded-pill px-3 py-2"
                      style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-gold-dark)', border: '1px solid var(--color-gold)' }}
                    >
                      {t('Special Offer', 'عرض خاص')}
                    </span>
                  )}
                </div>

                <h3 className="h5 mb-3" style={{ color: 'var(--color-primary)' }}>
                  {t('Request a Booking', 'طلب حجز الرحلة')}
                </h3>

                <form onSubmit={handleBookingSubmit} className="d-flex flex-column gap-3">
                  <div>
                    <label className="form-label small fw-semibold">{t('Full Name *', 'الاسم الكامل *')}</label>
                    <input
                      required
                      className="form-control"
                      placeholder={t('Your full name', 'اكتب اسمك الكامل')}
                      value={bookingForm.customerName}
                      onChange={(e) => setBookingForm({ ...bookingForm, customerName: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">{t('Email Address *', 'البريد الإلكتروني *')}</label>
                    <input
                      required
                      type="email"
                      className="form-control"
                      placeholder="name@example.com"
                      value={bookingForm.customerEmail}
                      onChange={(e) => setBookingForm({ ...bookingForm, customerEmail: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">{t('Phone / WhatsApp *', 'الهاتف / واتساب *')}</label>
                    <input
                      required
                      dir="ltr"
                      className="form-control"
                      placeholder="+20 10..."
                      value={bookingForm.customerPhone}
                      onChange={(e) => setBookingForm({ ...bookingForm, customerPhone: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">{t('Country *', 'الدولة *')}</label>
                    <input
                      required
                      className="form-control"
                      value={bookingForm.customerCountry}
                      onChange={(e) => setBookingForm({ ...bookingForm, customerCountry: e.target.value })}
                    />
                  </div>

                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label small fw-semibold">{t('Adults *', 'البالغون *')}</label>
                      <input
                        type="number"
                        min={1}
                        max={tour.maxGuests}
                        required
                        className="form-control"
                        value={bookingForm.adults}
                        onChange={(e) => setBookingForm({ ...bookingForm, adults: e.target.value })}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">{t('Children', 'الأطفال')}</label>
                      <input
                        type="number"
                        min={0}
                        max={10}
                        className="form-control"
                        value={bookingForm.children}
                        onChange={(e) => setBookingForm({ ...bookingForm, children: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">{t('Preferred Travel Date *', 'تاريخ السفر المفضل *')}</label>
                    <input
                      type="date"
                      required
                      min={todayIso}
                      className="form-control"
                      value={bookingForm.travelDate}
                      onChange={(e) => setBookingForm({ ...bookingForm, travelDate: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">{t('Additional Requests', 'طلبات إضافية')}</label>
                    <textarea
                      rows={2}
                      className="form-control"
                      placeholder={t('Hotel pickup, guide language, special occasions...', 'اسم الفندق، لغة المرشد، ملاحظات خاصة...')}
                      value={bookingForm.specialRequests}
                      onChange={(e) => setBookingForm({ ...bookingForm, specialRequests: e.target.value })}
                    />
                  </div>

                  <div
                    className="p-3 rounded-3 border"
                    style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)' }}
                  >
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="small fw-semibold">{t('Estimated Total', 'الإجمالي التقديري')}</span>
                      <strong className="h5 mb-0" style={{ color: 'var(--color-primary)' }}>
                        {formatMoney(estimatedTotal, tour.currency)}
                      </strong>
                    </div>
                    <p className="small mb-0 mt-1" style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>
                      {t(
                        'No online payment is charged now. This is a booking request pending confirmation.',
                        'لا يتم خصم أي مبلغ الآن. هذا طلب حجز قيد المراجعة والتأكيد.'
                      )}
                    </p>
                  </div>

                  <button type="submit" className="btn-sm-gold w-100 py-3" disabled={submittingBooking}>
                    <span>{submittingBooking ? t('Submitting Request...', 'جاري إرسال الطلب...') : t('Submit Booking Request', 'إرسال طلب الحجز')}</span>
                    <i className={`bi ${isAr ? 'bi-arrow-left' : 'bi-arrow-right'}`} />
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Related Tours */}
          {related.length > 0 && (
            <div className="mt-5 pt-5 border-top" style={{ borderColor: 'var(--color-border)' }}>
              <h2 className="sm-section-title mb-4">{t('Related Journeys', 'رحلات قد تعجبك')}</h2>
              <div className="row g-4">
                {related.map((rt) => (
                  <div key={rt.id} className="col-md-6 col-lg-4">
                    <TourCard tour={rt} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
