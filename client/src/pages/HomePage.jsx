import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, FALLBACK_IMAGE } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useToast } from '../context/ToastContext';
import TourCard from '../components/TourCard';
import globe3d from '../assets/globe-3d.jpg';
import { LoadingState, SeoHead } from '../components/UiStates';

export default function HomePage() {
  const navigate = useNavigate();
  const { isAr, t, pick, lang } = useLanguage();
  const { settings } = useSiteSettings();
  const { notify } = useToast();

  const [data, setData] = useState(null);
  const [faqs, setFaqs] = useState([]);
  const [openFaqId, setOpenFaqId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dbOffline, setDbOffline] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [submittingNews, setSubmittingNews] = useState(false);
  const [heroDest, setHeroDest] = useState('');
  const [heroCat, setHeroCat] = useState('');

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (heroDest) params.set('destination', heroDest);
    if (heroCat) params.set('category', heroCat);
    const qs = params.toString();
    navigate(qs ? `/tours?${qs}` : '/tours');
  };

  const loadHome = async () => {
    setLoading(true);
    setDbOffline(false);
    try {
      const [res, faqRes] = await Promise.all([
        api.get('/home'),
        api.get('/faqs').catch(() => ({ faqs: [] })),
      ]);
      setData(res);
      setFaqs(faqRes.faqs || []);
      if (faqRes.faqs?.[0]) setOpenFaqId(faqRes.faqs[0].id);
    } catch {
      setDbOffline(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHome();
  }, []);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingNews(true);
    try {
      const res = await api.post('/newsletter', { email: newsletterEmail, language: lang });
      notify(res.message, 'success');
      setNewsletterEmail('');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmittingNews(false);
    }
  };

  // Architectural luxury coastal/resort Egypt aesthetic
  const heroImg =
    data?.settings?.heroImageUrl ||
    settings.heroImageUrl ||
    'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1900&q=85';

  const pressMarks = [
    { text: 'The Explorer', style: { fontFamily: 'var(--sm-font-serif)', fontStyle: 'italic', fontSize: '1.15rem' } },
    { text: 'RED SEA EDIT', style: { fontWeight: 500, fontSize: '0.78rem', letterSpacing: '0.18em' } },
    { text: 'voyageur', style: { fontFamily: 'var(--sm-font-serif)', fontSize: '1.22rem', letterSpacing: '0.02em' } },
    { text: 'SANCTUARY', style: { fontWeight: 600, fontSize: '0.78rem', letterSpacing: '0.22em' } },
    { text: 'ATELIER NILE', style: { fontWeight: 400, fontSize: '0.8rem', letterSpacing: '0.22em' } },
  ];

  const categoryImages = {
    'historical-tours': 'https://images.unsplash.com/photo-1553913861-c0fddf2619ee?auto=format&fit=crop&w=900&q=85',
    'cultural-experiences': 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=900&q=85',
    'adventure-tours': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=900&q=85',
    'private-tours': 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=900&q=85',
    'day-trips': 'https://images.unsplash.com/photo-1594299099733-539604a33658?auto=format&fit=crop&w=900&q=85',
    'nile-cruises': 'https://images.unsplash.com/photo-1562679299-266edbefd6d7?auto=format&fit=crop&w=900&q=85',
    'desert-safaris': 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=900&q=85',
  };

  const whyItems = [
    {
      icon: 'bi-compass',
      titleEn: 'Curated Local Expertise',
      titleAr: 'خبرة محلية متخصصة',
      descEn: 'Every journey is shaped by Egyptian specialists who know the finest light, quiet hours, and hidden coastal bays.',
      descAr: 'كل رحلة تُصمم بعناية من خبراء مصريين يعرفون أجمل الأوقات والزوايا الساحرة بعيداً عن الزحام.',
    },
    {
      icon: 'bi-shield-check',
      titleEn: 'Transparent Booking Requests',
      titleAr: 'شفافية تامة في الحجز',
      descEn: 'Submit requests with zero surprise fees—we verify availability personally before confirming any reservation.',
      descAr: 'قدّم طلبك بدون أي رسوم مخفية، حيث يراجع فريقنا التوافر شخصياً قبل تأكيد الحجز النهائي.',
    },
    {
      icon: 'bi-gem',
      titleEn: 'Private & Tailored Pace',
      titleAr: 'برامج خاصة بإيقاعك',
      descEn: 'Seamless chauffeured transfers, licensed Egyptologists, and flexible itineraries built around your comfort.',
      descAr: 'انتقالات خاصة مريحة ومرشدون مرخصون وبرامج مرنة مصممة حول راحتك وتفضيلاتك.',
    },
    {
      icon: 'bi-translate',
      titleEn: 'Bilingual Concierge',
      titleAr: 'دعم ثنائي اللغة',
      descEn: 'Dedicated Arabic and English support from your first inquiry until your farewell airport transfer.',
      descAr: 'خدمة متكاملة باللغتين العربية والإنجليزية من أول استفسار وحتى يوم المغادرة.',
    },
  ];

  return (
    <>
      <SeoHead
        title={isAr ? settings.seoTitleAr : settings.seoTitleEn}
        description={isAr ? settings.seoDescAr : settings.seoDescEn}
      />

      {/* 1. REDESIGNED EDITORIAL HERO WITH LIVE TRIP SEARCH BAR */}
      <section className="sm-hero-frame">
        <div className="sm-hero-card">
          <img
            src={heroImg}
            alt="Sawahel Masr — Designing Egypt's most exceptional journeys"
            className="sm-hero-bg"
          />
          <div className="sm-hero-overlay" />

          <div className="sm-hero-inner">
            <div className="row align-items-end g-4">
              <div className="col-lg-8">
                <span className="sm-hero-eyebrow">
                  {t('Sawahel Masr • Egypt', 'سواحل مصر • وكالة سفر مستقلة')}
                </span>

                <h1 className="sm-hero-title">
                  {pick(data?.settings || settings, 'heroTitle') ||
                    t(
                      "Designing Egypt's most exceptional journeys",
                      'نصمم أروع الرحلات الاستثنائية في مصر'
                    )}
                </h1>

                <p className="sm-hero-lead">
                  {pick(data?.settings || settings, 'heroSubtitle') ||
                    t(
                      'From Mediterranean shores and Red Sea coral reefs to timeless Nile temples and serene desert oases — crafted with quiet luxury.',
                      'من سواحل المتوسط والبحر الأحمر الفيروزية إلى معابد النيل الخالدة وواحات الصحراء الهادئة.'
                    )}
                </p>

                <div className="d-flex flex-wrap gap-3">
                  <Link to="/tours" className="btn-sm-gold px-4 py-2">
                    <span>{t('Explore Journeys', 'استكشف الرحلات')}</span>
                    <i className={`bi ${isAr ? 'bi-arrow-left' : 'bi-arrow-right'}`} />
                  </Link>
                  <Link to="/plan-your-trip" className="btn-sm-outline-light px-4 py-2">
                    {t('Plan Your Trip', 'خطط لرحلتك')}
                  </Link>
                </div>
              </div>

              {data?.counts && (
                <div className="col-lg-4 d-none d-lg-flex justify-content-end">
                  <div
                    className="rounded-4 px-4 py-3 d-flex gap-4 text-center"
                    style={{
                      backgroundColor: 'rgba(16, 42, 67, 0.56)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(217, 188, 130, 0.28)',
                    }}
                  >
                    <div>
                      <div className="h3 text-white mb-0 font-display">{data.counts.tours}+</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--color-gold-light)' }}>{t('Tours', 'رحلة')}</div>
                    </div>
                    <div style={{ width: 1, background: 'rgba(255,255,255,0.18)' }} />
                    <div>
                      <div className="h3 text-white mb-0 font-display">{data.counts.destinations}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--color-gold-light)' }}>{t('Regions', 'وجهة')}</div>
                    </div>
                    <div style={{ width: 1, background: 'rgba(255,255,255,0.18)' }} />
                    <div>
                      <div className="h3 text-white mb-0 font-display">{data.counts.categories}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--color-gold-light)' }}>{t('Styles', 'نمط')}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Live Quick Trip Search Bar */}
            <form onSubmit={handleHeroSearch} className="sm-hero-search-bar">
              <div className="row g-2 align-items-center">
                <div className="col-lg-4 sm-hero-search-divider">
                  <span className="sm-hero-search-label">
                    <i className="bi bi-geo-alt me-1 ms-1" style={{ color: 'var(--color-gold)' }} />
                    {t('Destination', 'الوجهة')}
                  </span>
                  <select
                    className="form-select"
                    value={heroDest}
                    onChange={(e) => setHeroDest(e.target.value)}
                  >
                    <option value="">{t('All Egypt Destinations', 'جميع وجهات مصر')}</option>
                    {(data?.featuredDestinations || []).map((d) => (
                      <option key={d.id} value={d.slug}>{pick(d, 'name')}</option>
                    ))}
                  </select>
                </div>

                <div className="col-lg-5 sm-hero-search-divider">
                  <span className="sm-hero-search-label">
                    <i className="bi bi-compass me-1 ms-1" style={{ color: 'var(--color-gold)' }} />
                    {t('Tour Type', 'نوع الرحلة')}
                  </span>
                  <select
                    className="form-select"
                    value={heroCat}
                    onChange={(e) => setHeroCat(e.target.value)}
                  >
                    <option value="">{t('Any Experience Style', 'جميع أنواع الرحلات')}</option>
                    {(data?.categories || []).map((c) => (
                      <option key={c.id} value={c.slug}>{pick(c, 'name')}</option>
                    ))}
                  </select>
                </div>

                <div className="col-lg-3 d-grid">
                  <button type="submit" className="btn-sm-primary py-3">
                    <i className="bi bi-search" />
                    <span>{t('Search Tours', 'ابحث عن رحلتك')}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* 2. MINIMAL MONOCHROME EDITORIAL STRIP */}
      <section className="sm-press-strip" aria-label="Editorial partners">
        <div className="container">
          <div className="d-flex flex-wrap align-items-center justify-content-center justify-content-md-between gap-4 px-md-5">
            {pressMarks.map((mark) => (
              <span key={mark.text} className="sm-press-wordmark" style={mark.style}>
                {mark.text}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 3. BRAND INTRODUCTION (Staggered Dual Photo Layout) */}
      <section className="sm-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="sm-eyebrow">{t('Sawahel Masr • سواحل مصر', 'سواحل مصر • وكالة مستقلة')}</span>
              <h2 className="sm-section-title" style={{ color: 'var(--color-primary)' }}>
                {t(
                  'Where Egypt’s Coasts, Nile & Heritage Meet Quiet Luxury',
                  'حيث تلتقي سواحل مصر ونيلها الخالد بالهدوء والفخامة'
                )}
              </h2>
              <p className="sm-section-lead mb-4">
                {pick(data?.settings || settings, 'aboutStory') ||
                  t(
                    'Sawahel Masr crafts bespoke journeys across Cairo, Luxor, Aswan, Alexandria, Siwa Oasis, and the Red Sea—pairing local insight with timeless calm.',
                    'تصمم سواحل مصر رحلات متكاملة عبر القاهرة والأقصر وأسوان والإسكندرية وسيوة والبحر الأحمر برؤية محلية أصيلة.'
                  )}
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link to="/about" className="btn-sm-primary">
                  {t('Our Story', 'قصتنا')}
                </Link>
                <Link to="/plan-your-trip" className="btn-sm-outline">
                  {t('Start Planning', 'ابدأ التخطيط')}
                </Link>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="row g-3">
                <div className="col-7">
                  <img
                    src="https://images.unsplash.com/photo-1562679299-266edbefd6d7?auto=format&fit=crop&w=900&q=80"
                    alt="Nile River Cruise"
                    className="w-100 rounded-4 object-fit-cover"
                    style={{ height: 350 }}
                  />
                </div>
                <div className="col-5 pt-5">
                  <img
                    src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=700&q=80"
                    alt="Red Sea Coast Egypt"
                    className="w-100 rounded-4 object-fit-cover"
                    style={{ height: 300 }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3b. PERSONALIZED TRIP PLANNING FEATURE SECTION */}
      <section className="sm-feature-split" style={{ backgroundColor: 'var(--color-background)' }}>
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div className="sm-feature-visual">
                <img
                  src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=85"
                  alt={t('Personalized Egypt Trip Planning', 'تخطيط رحلات مخصص في مصر')}
                  loading="lazy"
                />
              </div>
            </div>
            <div className="col-lg-6">
              <span className="sm-feature-pill-badge">
                <i className="bi bi-stars" style={{ color: 'var(--color-gold)' }} />
                {t('Tailored Planning', 'تخطيط مخصص')}
              </span>
              <h2 className="sm-section-title" style={{ color: 'var(--color-primary)' }}>
                {t('Personalized Trip Planning', 'تخطيط رحلات مخصص لك')}
              </h2>
              <p className="sm-section-lead mb-0">
                {t(
                  'Create a complete Egypt itinerary tailored to your preferred destination, budget, travel dates, and pace. Our Cairo-based specialists craft every day around your travel style.',
                  'صمّم برنامج رحلتك الكامل في مصر حسب الوجهة المفضلة والميزانية وموعد السفر، ليبني خبراؤنا في القاهرة خطة يومية متكاملة تناسب أسلوبك.'
                )}
              </p>

              <div className="sm-feature-grid-box">
                <span>~ {t('Personalized Trips', 'رحلات مخصصة')}</span>
                <span>~ {t('Optimized Schedules', 'جداول مرنة')}</span>
                <span>~ {t('Travel Your Way', 'على طريقتك')}</span>
                <span>~ {t('Local Egyptologists', 'مرشدون متخصصون')}</span>
                <span>~ {t('Budget Friendly', 'خيارات متنوعة')}</span>
                <span>~ {t('Instant Picks', 'اقتراحات سريعة')}</span>
              </div>

              <div className="d-flex flex-wrap gap-3">
                <Link to="/plan-your-trip" className="btn-sm-primary px-4 py-2">
                  <span>{t('Plan Your Trip', 'خطط لرحلتك')}</span>
                  <i className={`bi ${isAr ? 'bi-arrow-up-left' : 'bi-arrow-up-right'}`} />
                </Link>
                <Link to="/about" className="btn-sm-outline px-4 py-2">
                  {t('Our Story', 'قصتنا')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {loading && (
        <div className="container pb-5">
          <LoadingState />
        </div>
      )}

      {!loading && dbOffline && (
        <section className="pb-5">
          <div className="container">
            <div className="sm-panel d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div>
                <h3 className="h5 mb-1">{t('Connect Your Database to Display Live Tours', 'اربط قاعدة البيانات لعرض الرحلات المباشرة')}</h3>
                <p className="small text-muted mb-0">
                  {t(
                    'Configure DATABASE_URL in sawahel-masr/.env and run prisma:push & prisma:seed to load all 12 curated Egypt tours, destinations, reviews, and journal stories.',
                    'أضف DATABASE_URL في ملف .env وشغّل prisma:push و prisma:seed لعرض جميع الرحلات والوجهات والتقييمات والمقالات من قاعدة البيانات.'
                  )}
                </p>
              </div>
              <button type="button" className="btn-sm-outline flex-shrink-0" onClick={loadHome}>
                {t('Retry Connection', 'إعادة المحاولة')}
              </button>
            </div>
          </div>
        </section>
      )}

      {!loading && data && (
        <>
          {/* 4. EXPLORE DESTINATIONS — GLOBE & PINNED CARDS */}
          {data.featuredDestinations?.length > 0 && (
            <section className="sm-globe-section">
              <div className="container text-center">
                <h2 className="sm-globe-heading">
                  <span>{t('Explore destination', 'استكشف الوجهات')}</span>
                  <svg
                    width="30"
                    height="30"
                    viewBox="0 0 32 32"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M7 25C10 15 17 9 26 6C24 15 18 22 7 25Z"
                      fill="#4D8B31"
                      fillOpacity="0.9"
                    />
                    <path
                      d="M7 25L22 10"
                      stroke="#E9F5E1"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                </h2>

                <div className="sm-globe-stage">
                  <div className="sm-globe-sphere" aria-hidden="true">
                    <img
                      src={globe3d}
                      alt=""
                      loading="lazy"
                    />
                  </div>

                  {data.featuredDestinations.slice(0, 6).map((dest, idx) => (
                    <Link
                      key={dest.id}
                      to={`/destinations/${dest.slug}`}
                      className={`sm-pin-card sm-pin-pos-${idx}`}
                    >
                      <div className="sm-pin-thumb">
                        <img
                          src={dest.featuredImage || FALLBACK_IMAGE}
                          alt={pick(dest, 'name')}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }}
                        />
                      </div>
                      <h3 className="sm-pin-title">{pick(dest, 'name')}</h3>
                      <p className="sm-pin-desc">
                        {pick(dest, 'tagline') || pick(dest, 'region')}
                      </p>
                    </Link>
                  ))}
                </div>

                <div className="mt-4">
                  <Link to="/destinations" className="btn-sm-outline">
                    {t('View All Destinations', 'عرض جميع الوجهات')}
                  </Link>
                </div>
              </div>
            </section>
          )}

          {/* 5. FEATURED TOURS */}
          {data.featuredTours?.length > 0 && (
            <section className="sm-section">
              <div className="container">
                <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-5">
                  <div>
                    <span className="sm-eyebrow">{t('Curated Journeys', 'رحلات مختارة')}</span>
                    <h2 className="sm-section-title mb-0">
                      {t('Signature Sawahel Masr Tours', 'أبرز برامج سواحل مصر')}
                    </h2>
                  </div>
                  <Link to="/tours" className="btn-sm-primary">
                    {t('All Tours', 'جميع الرحلات')}
                  </Link>
                </div>

                <div className="row g-4">
                  {data.featuredTours.map((tour) => (
                    <div key={tour.id} className="col-md-6 col-lg-4">
                      <TourCard tour={tour} />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 6. TRAVEL STYLES — ARCHED EDITORIAL GALLERY */}
          {data.categories?.length > 0 && (
            <section className="sm-arch-section">
              <div className="container">
                <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-5">
                  <div>
                    <span className="sm-eyebrow">{t('Experiences', 'التجارب')}</span>
                    <h2 className="sm-section-title mb-0">{t('Tour Types', 'أنواع الرحلات')}</h2>
                  </div>
                  <Link to="/tours" className="btn-sm-outline">
                    {t('Explore All Styles', 'استكشف جميع الأنماط')}
                  </Link>
                </div>
                <div className="row g-4">
                  {data.categories.map((cat) => (
                    <div key={cat.id} className="col-6 col-md-4 col-lg-3">
                      <Link to={`/tours?category=${cat.slug}`} className="sm-arch-card">
                        <div className="sm-arch-media">
                          <img
                            src={categoryImages[cat.slug] || FALLBACK_IMAGE}
                            alt={pick(cat, 'name')}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_IMAGE;
                            }}
                          />
                        </div>
                        <h3 className="sm-arch-title">{pick(cat, 'name')}</h3>
                        <span className="sm-arch-meta">
                          {cat._count?.tours ?? 0} {t('curated journeys', 'رحلات مختارة')}
                        </span>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 7. SPECIAL OFFERS */}
          {data.offerTours?.length > 0 && (
            <section className="sm-section">
              <div className="container">
                <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-5">
                  <div>
                    <span className="sm-eyebrow">{t('Seasonal Savings', 'عروض موسمية')}</span>
                    <h2 className="sm-section-title mb-0">{t('Special Offers', 'عروض خاصة')}</h2>
                  </div>
                  <Link to="/tours?offers=true" className="btn-sm-outline">
                    {t('See All Offers', 'عرض جميع العروض')}
                  </Link>
                </div>
                <div className="row g-4">
                  {data.offerTours.map((tour) => (
                    <div key={tour.id} className="col-md-6 col-lg-4">
                      <TourCard tour={tour} />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 8. TESTIMONIALS */}
          {data.reviews?.length > 0 && (
            <section className="sm-section sm-section-alt">
              <div className="container">
                <div className="text-center mb-5">
                  <span className="sm-eyebrow">{t('Guest Voices', 'آراء ضيوفنا')}</span>
                  <h2 className="sm-section-title">{t('Reflections', 'تجارب مسافرينا')}</h2>
                </div>
                <div className="row g-4">
                  {data.reviews.slice(0, 3).map((review) => (
                    <div key={review.id} className="col-md-6 col-lg-4">
                      <div className="bg-white border rounded-4 p-4 h-100 d-flex flex-column" style={{ borderColor: 'var(--color-border)' }}>
                        <p className="mb-4 flex-grow-1" style={{ lineHeight: 1.8, fontStyle: isAr ? 'normal' : 'italic' }}>
                          “{isAr ? review.commentAr || review.commentEn : review.commentEn}”
                        </p>
                        <div className="pt-3 border-top">
                          <div className="fw-semibold text-dark">{review.authorName}</div>
                          <div className="small text-muted">{review.authorCountry}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 9. JOURNAL */}
          {data.blogPosts?.length > 0 && (
            <section className="sm-section">
              <div className="container">
                <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-5">
                  <div>
                    <span className="sm-eyebrow">{t('Journal', 'المدونة')}</span>
                    <h2 className="sm-section-title mb-0">{t('Stories & Inspiration', 'إلهام ومقالات السفر')}</h2>
                  </div>
                  <Link to="/blog" className="btn-sm-outline">
                    {t('Read the Journal', 'تصفح المدونة')}
                  </Link>
                </div>
                <div className="row g-4">
                  {data.blogPosts.map((post) => (
                    <div key={post.id} className="col-md-6 col-lg-4">
                      <article className="sm-card">
                        <Link to={`/blog/${post.slug}`} className="sm-card-media">
                          <img
                            src={post.featuredImage || FALLBACK_IMAGE}
                            alt={pick(post, 'title')}
                            loading="lazy"
                            onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
                          />
                          <span className="sm-card-badge">{pick(post, 'category')}</span>
                        </Link>
                        <div className="sm-card-body">
                          <h3 className="h5 mb-2">
                            <Link to={`/blog/${post.slug}`}>{pick(post, 'title')}</Link>
                          </h3>
                          <p className="small text-muted mb-3">{pick(post, 'excerpt')}</p>
                          <Link to={`/blog/${post.slug}`} className="mt-auto small fw-semibold text-dark">
                            {t('Read Article', 'اقرأ المقال')} {isAr ? '←' : '→'}
                          </Link>
                        </div>
                      </article>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {/* WHY SAWAHEL MASR */}
      <section className="sm-section sm-section-navy">
        <div className="container">
          <div className="text-center mb-5">
            <span className="sm-eyebrow" style={{ color: 'rgba(255,255,255,0.6)' }}>
              {t('Our Approach', 'أسلوبنا')}
            </span>
            <h2 className="sm-section-title">
              {t('Why Travel With Sawahel Masr', 'لماذا تسافر مع سواحل مصر')}
            </h2>
          </div>
          <div className="row g-4">
            {whyItems.map((item) => (
              <div key={item.titleEn} className="col-md-6 col-lg-3">
                <div
                  className="h-100 p-4 rounded-4"
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.1)',
                  }}
                >
                  <i className={`bi ${item.icon} fs-4 mb-3 d-block text-white-50`} />
                  <h4 className="h5 text-white mb-2">{isAr ? item.titleAr : item.titleEn}</h4>
                  <p className="small mb-0" style={{ color: 'rgba(255,255,255,0.68)', lineHeight: 1.75 }}>
                    {isAr ? item.descAr : item.descEn}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION (PILL ACCORDION) */}
      {faqs.length > 0 && (
        <section className="sm-faq-section">
          <div className="container" style={{ maxWidth: 820 }}>
            <div className="text-center mb-5">
              <h2 className="sm-globe-heading justify-content-center mb-2">
                <span>{t('FAQ', 'الأسئلة الشائعة')}</span>
                <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                  <path d="M16 26C16 19 20 12 27 8C26 16 22 22 16 26Z" fill="#5D9E3A" />
                  <path d="M16 26C15 20 11 14 5 12C6 18 10 23 16 26Z" fill="#78B852" />
                </svg>
              </h2>
              <p className="text-muted mx-auto mb-0" style={{ maxWidth: 440 }}>
                {t(
                  'Here you will find answers to the most common general questions.',
                  'هنا تجد إجابات على أكثر الأسئلة شيوعاً حول الحجز والرحلات.'
                )}
              </p>
            </div>
            <div>
              {faqs.slice(0, 5).map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="sm-faq-item">
                    <button
                      type="button"
                      className="sm-faq-trigger"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      aria-expanded={isOpen}
                    >
                      <span>{pick(faq, 'question')}</span>
                      <span className="sm-faq-icon" aria-hidden="true">
                        <i className={`bi ${isOpen ? 'bi-dash' : 'bi-plus'}`} />
                      </span>
                    </button>
                    {isOpen && <div className="sm-faq-answer">{pick(faq, 'answer')}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* PRE-FOOTER EMERALD CTA */}
      <section className="sm-cta-section">
        <div className="container">
          <h2 className="sm-globe-heading justify-content-center mb-2">
            <span>{t('Find your own Egypt', 'اكتشف مصر على طريقتك')}</span>
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path d="M7 25C10 15 17 9 26 6C24 15 18 22 7 25Z" fill="#4D8B31" />
              <path d="M7 25L22 10" stroke="#E9F5E1" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </h2>
          <p className="text-muted mb-4">
            {t(
              'Book the best curated tours and coastal escapes right now.',
              'احجز أفضل الرحلات والبرامج السياحية الساحلية الآن.'
            )}
          </p>
          <div className="d-flex flex-wrap gap-3 justify-content-center">
            <Link to="/tours" className="btn-sm-emerald">
              <span>{t('Find a tour', 'ابحث عن رحلة')}</span>
              <i className={`bi ${isAr ? 'bi-arrow-left' : 'bi-arrow-right'}`} />
            </Link>
            <Link to="/contact" className="btn-sm-emerald">
              <span>{t('Start planning', 'ابدأ التخطيط')}</span>
              <i className={`bi ${isAr ? 'bi-arrow-left' : 'bi-arrow-right'}`} />
            </Link>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="sm-section sm-section-alt">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-7 text-center">
              <span className="sm-eyebrow">{t('Journal Dispatch', 'النشرة البريدية')}</span>
              <h2 className="sm-section-title">
                {t('Quiet Inspiration, Delivered', 'رحلات وأفكار سفر ملهمة')}
              </h2>
              <p className="text-muted mb-4 small">
                {t(
                  'Seasonal Egypt guides, newly crafted tours, and exclusive coastal & Nile escapes.',
                  'أدلة سفر موسمية وأحدث الرحلات وعروض حصرية للسواحل المصرية والنيل.'
                )}
              </p>
              <form
                onSubmit={handleNewsletter}
                className="d-flex flex-column flex-sm-row gap-2 justify-content-center mx-auto"
                style={{ maxWidth: 480 }}
              >
                <input
                  type="email"
                  required
                  className="form-control rounded-pill px-4 py-2"
                  placeholder={t('Enter your email address', 'أدخل بريدك الإلكتروني')}
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                />
                <button type="submit" className="btn-sm-primary px-4 text-nowrap" disabled={submittingNews}>
                  {submittingNews ? t('Joining...', 'جاري الاشتراك...') : t('Subscribe', 'اشترك')}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
