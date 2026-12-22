import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { SeoHead } from '../components/UiStates';

const BUDGET_OPTIONS = [
  { value: 'Under $500', en: 'Under $500', ar: 'أقل من $500' },
  { value: '$500 – $1,000', en: '$500 – $1,000', ar: '$500 – $1,000' },
  { value: '$1,000 – $2,000', en: '$1,000 – $2,000', ar: '$1,000 – $2,000' },
  { value: '$2,000+ (Luxury)', en: '$2,000+ Luxury', ar: '$2,000+ فاخر' },
  { value: 'Flexible', en: 'Flexible', ar: 'مرن' },
];

export default function PlanYourTripPage() {
  const { isAr, t, pick, lang } = useLanguage();
  const { settings } = useSiteSettings();
  const { notify } = useToast();

  const [destinations, setDestinations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    destination: '',
    tourType: '',
    travelDate: '',
    travelers: 2,
    budgetRange: 'Flexible',
    additionalRequirements: '',
  });

  useEffect(() => {
    const loadOptions = () => {
      const ts = Date.now();
      Promise.all([
        api.get(`/destinations?_t=${ts}`).catch(() => ({ destinations: [] })),
        api.get(`/categories?_t=${ts}`).catch(() => ({ categories: [] })),
      ]).then(([dRes, cRes]) => {
        setDestinations(dRes.destinations || []);
        setCategories(cRes.categories || []);
      });
    };

    loadOptions();
    window.addEventListener('focus', loadOptions);
    return () => window.removeEventListener('focus', loadOptions);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/inquiries', {
        ...form,
        travelers: Number(form.travelers || 1),
        language: lang,
      });
      notify(res.message, 'success');
      setSubmitted(true);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const todayIso = new Date().toISOString().slice(0, 10);
  const whatsappClean = (settings.whatsapp || '').replace(/[^\d]/g, '');

  const highlights = [
    { icon: 'bi-compass', en: 'Custom day-by-day Egypt itinerary', ar: 'برنامج يومي مصمم خصيصاً لك' },
    { icon: 'bi-shield-check', en: 'No upfront payment required', ar: 'بدون أي دفع مسبق عند الطلب' },
    { icon: 'bi-person-check', en: 'Dedicated bilingual specialist', ar: 'مستشار سفر ثنائي اللغة' },
    { icon: 'bi-clock-history', en: 'Fast response within 24 hours', ar: 'رد سريع خلال ٢٤ ساعة' },
  ];

  return (
    <>
      <SeoHead
        title={t('Plan Your Trip | Sawahel Masr', 'خطط لرحلتك | سواحل مصر')}
        description={t(
          'Tell Sawahel Masr about your ideal Egyptian journey and receive a tailored private itinerary.',
          'أخبر سواحل مصر عن رحلتك المثالية في مصر وسنصمم لك برنامجاً سياحياً مخصصاً بالكامل.'
        )}
      />

      <section className="sm-section" style={{ backgroundColor: 'var(--color-background)' }}>
        <div className="container">
          {submitted ? (
            <div className="sm-panel text-center py-5 mx-auto" style={{ maxWidth: 640 }}>
              <div
                className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                style={{ width: 76, height: 76, backgroundColor: 'var(--color-background)', border: '2px solid var(--color-gold)', color: 'var(--color-gold)' }}
              >
                <i className="bi bi-check2-circle fs-1" />
              </div>
              <h1 className="h2 mb-2">{t('Inquiry Received', 'تم استلام طلبك بنجاح')}</h1>
              <p className="mx-auto mb-4" style={{ maxWidth: 500, color: 'var(--color-muted)' }}>
                {t(
                  'Thank you for planning with Sawahel Masr. Your custom travel inquiry has been saved and our Cairo team will reach out with tailored options.',
                  'شكراً لتخطيط رحلتك مع سواحل مصر. تم حفظ طلبك وسيتواصل معك فريقنا في القاهرة بأفضل الخيارات المخصصة.'
                )}
              </p>
              <div className="d-flex flex-wrap gap-3 justify-content-center">
                <Link to="/tours" className="btn-sm-gold px-4">
                  {t('Explore Curated Tours', 'استكشف الرحلات')}
                </Link>
                <button
                  type="button"
                  className="btn-sm-outline px-4"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      fullName: '',
                      email: '',
                      phone: '',
                      destination: '',
                      tourType: '',
                      travelDate: '',
                      travelers: 2,
                      budgetRange: 'Flexible',
                      additionalRequirements: '',
                    });
                  }}
                >
                  {t('Submit Another Inquiry', 'إرسال طلب آخر')}
                </button>
              </div>
            </div>
          ) : (
            <div className="row g-4 g-lg-5 align-items-start">
              {/* LEFT: Concierge Summary Card */}
              <div className="col-lg-5">
                <div
                  className="rounded-4 p-4 p-md-5 text-white position-sticky"
                  style={{
                    top: '6.5rem',
                    backgroundColor: 'var(--color-primary)',
                    borderTop: '4px solid var(--color-gold)',
                    boxShadow: 'var(--sm-shadow-md)',
                  }}
                >
                  <span
                    className="d-inline-block text-uppercase small fw-bold mb-2"
                    style={{ color: 'var(--color-gold-light)', letterSpacing: isAr ? 0 : '0.16em' }}
                  >
                    {t('Bespoke Travel Concierge', 'تصميم الرحلات الخاصة')}
                  </span>
                  <h1 className="text-white mb-3" style={{ fontSize: 'clamp(2rem, 3.2vw, 2.7rem)' }}>
                    {t('Design Your Ideal Egypt Journey', 'صمّم رحلتك المثالية في مصر')}
                  </h1>
                  <p className="small mb-4" style={{ color: 'rgba(255,255,255,0.78)', lineHeight: 1.8 }}>
                    {t(
                      'Share your dates, destinations, and preferred pace. We craft private cultural, Nile, desert, and coastal itineraries with transparent pricing.',
                      'شاركنا الموعد والوجهات وأسلوب السفر المفضل، وسنصمم لك رحلة خاصة تجمع بين النيل والسواحل والتراث بشفافية تامة.'
                    )}
                  </p>

                  <ul className="list-unstyled d-flex flex-column gap-3 mb-4 pb-4 border-bottom" style={{ borderColor: 'rgba(255,255,255,0.14)' }}>
                    {highlights.map((h) => (
                      <li key={h.en} className="d-flex align-items-center gap-3 small">
                        <span
                          className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
                          style={{ width: 34, height: 34, backgroundColor: 'rgba(198,161,91,0.18)', color: 'var(--color-gold-light)' }}
                        >
                          <i className={`bi ${h.icon}`} />
                        </span>
                        <span className="text-white">{isAr ? h.ar : h.en}</span>
                      </li>
                    ))}
                  </ul>

                  {whatsappClean && (
                    <a
                      href={`https://wa.me/${whatsappClean}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-sm-outline-light w-100 justify-content-center"
                    >
                      <i className="bi bi-whatsapp" />
                      <span>{t('Prefer WhatsApp? Chat Now', 'تفضل واتساب؟ تواصل الآن')}</span>
                    </a>
                  )}
                </div>
              </div>

              {/* RIGHT: Redesigned Premium Inquiry Form */}
              <div className="col-lg-7">
                <form
                  onSubmit={handleSubmit}
                  className="bg-white rounded-4 p-4 p-md-5 border"
                  style={{ borderColor: 'var(--color-border)', boxShadow: 'var(--sm-shadow-sm)' }}
                >
                  {/* Step 01 */}
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <span
                      className="badge rounded-pill px-2 py-1"
                      style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-primary)', border: '1px solid var(--color-border)' }}
                    >
                      01
                    </span>
                    <h2 className="h5 mb-0" style={{ color: 'var(--color-primary)' }}>
                      {t('Traveler Information', 'بيانات المسافر')}
                    </h2>
                  </div>

                  <div className="row g-3 mb-4 pb-4 border-bottom" style={{ borderColor: 'var(--color-border)' }}>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">{t('Full Name *', 'الاسم الكامل *')}</label>
                      <input
                        required
                        className="form-control"
                        placeholder={t('Your full name', 'اكتب اسمك الكامل')}
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">{t('Email *', 'البريد الإلكتروني *')}</label>
                      <input
                        required
                        type="email"
                        className="form-control"
                        placeholder="name@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">{t('Phone / WhatsApp *', 'الهاتف / واتساب *')}</label>
                      <input
                        required
                        dir="ltr"
                        className="form-control"
                        placeholder="+20 10..."
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">{t('Number of Travelers', 'عدد المسافرين')}</label>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        className="form-control"
                        value={form.travelers}
                        onChange={(e) => setForm({ ...form, travelers: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Step 02 */}
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <span
                      className="badge rounded-pill px-2 py-1"
                      style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-primary)', border: '1px solid var(--color-border)' }}
                    >
                      02
                    </span>
                    <h2 className="h5 mb-0" style={{ color: 'var(--color-primary)' }}>
                      {t('Journey Preferences', 'تفاصيل وتفضيلات الرحلة')}
                    </h2>
                  </div>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">{t('Preferred Destination', 'الوجهة المفضلة')}</label>
                      <select
                        className="form-select"
                        value={form.destination}
                        onChange={(e) => setForm({ ...form, destination: e.target.value })}
                      >
                        <option value="">{t('Select a destination (or Multi-region)', 'اختر الوجهة (أو برنامج متعدد المدن)')}</option>
                        {destinations.map((d) => (
                          <option key={d.id} value={d.nameEn}>{pick(d, 'name')}</option>
                        ))}
                        <option value="Multiple Destinations">{t('Multiple Destinations across Egypt', 'عدة وجهات في مصر')}</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">{t('Tour Type', 'نوع الرحلة')}</label>
                      <select
                        className="form-select"
                        value={form.tourType}
                        onChange={(e) => setForm({ ...form, tourType: e.target.value })}
                      >
                        <option value="">{t('Select a tour type', 'اختر نوع الرحلة')}</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.nameEn}>{pick(c, 'name')}</option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">{t('Preferred Travel Date', 'تاريخ السفر المفضل')}</label>
                      <input
                        type="date"
                        min={todayIso}
                        className="form-control"
                        value={form.travelDate}
                        onChange={(e) => setForm({ ...form, travelDate: e.target.value })}
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold d-block mb-2">{t('Budget Range (per person)', 'الميزانية التقريبية (للفرد)')}</label>
                      <div className="d-flex flex-wrap gap-2">
                        {BUDGET_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            className={`sm-chip-option ${form.budgetRange === opt.value ? 'active' : ''}`}
                            onClick={() => setForm({ ...form, budgetRange: opt.value })}
                          >
                            {isAr ? opt.ar : opt.en}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold">{t('Additional Requirements', 'متطلبات أو ملاحظات إضافية')}</label>
                      <textarea
                        rows={4}
                        className="form-control"
                        placeholder={t(
                          'Preferred hotel tier, guide language, dietary notes, special occasions, or must-see landmarks...',
                          'مستوى الفندق، لغة المرشد، مناسبات خاصة، أو معالم ترغب في زيارتها...'
                        )}
                        value={form.additionalRequirements}
                        onChange={(e) => setForm({ ...form, additionalRequirements: e.target.value })}
                      />
                    </div>

                    <div className="col-12 pt-2">
                      <button type="submit" className="btn-sm-gold w-100 py-3" disabled={submitting}>
                        <span>{submitting ? t('Submitting Inquiry...', 'جاري الإرسال...') : t('Send Trip Inquiry', 'إرسال طلب تخطيط الرحلة')}</span>
                        <i className={`bi ${isAr ? 'bi-arrow-left' : 'bi-arrow-right'}`} />
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
