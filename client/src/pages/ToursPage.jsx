import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import TourCard from '../components/TourCard';
import { EmptyState, ErrorState, LoadingState, SeoHead } from '../components/UiStates';

export default function ToursPage() {
  const { t, pick } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [tours, setTours] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    destination: searchParams.get('destination') || '',
    category: searchParams.get('category') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    maxDays: searchParams.get('maxDays') || '',
    offers: searchParams.get('offers') || '',
    sort: searchParams.get('sort') || 'featured',
  });

  useEffect(() => {
    Promise.all([api.get('/destinations'), api.get('/categories')])
      .then(([d, c]) => {
        setDestinations(d.destinations || []);
        setCategories(c.categories || []);
      })
      .catch(() => {});
  }, []);

  const fetchTours = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) params.set(k, v);
      });
      const res = await api.get(`/tours?${params.toString()}`);
      setTours(res.tours || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTours(filters);
  }, [fetchTours, filters]);

  const updateFilter = (key, value) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    const params = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    setSearchParams(params, { replace: true });
  };

  const resetFilters = () => {
    const cleared = { q: '', destination: '', category: '', maxPrice: '', maxDays: '', offers: '', sort: 'featured' };
    setFilters(cleared);
    setSearchParams({}, { replace: true });
  };

  return (
    <>
      <SeoHead
        title={t('Tours & Experiences | Sawahel Masr', 'الرحلات والتجارب | سواحل مصر')}
        description={t('Browse curated Egypt tours by destination, category, duration, and price.', 'تصفح رحلات مصر المنتقاة حسب الوجهة والنوع والمدة والسعر.')}
      />

      <section className="sm-page-banner">
        <div className="container">
          <span className="sm-eyebrow" style={{ color: 'var(--color-muted)' }}>
            {t('Explore Egypt', 'استكشف مصر')}
          </span>
          <h1 className="mb-2">{t('All Tours & Experiences', 'جميع الرحلات والتجارب')}</h1>
          <p className="mb-0" style={{ color: 'rgba(255,255,255,0.78)' }}>
            {t(
              'Thoughtfully crafted journeys across Cairo, Luxor, Aswan, the Nile, Alexandria, Siwa Oasis, and the Red Sea.',
              'برامج سياحية مصممة بعناية عبر القاهرة والأقصر وأسوان والنيل والإسكندرية وسيوة والبحر الأحمر.'
            )}
          </p>
        </div>
      </section>

      <section className="sm-section pt-5">
        <div className="container">
          {/* Filters Panel */}
          <div className="sm-panel mb-4">
            <div className="row g-3 align-items-end">
              <div className="col-md-4 col-lg-3">
                <label className="form-label small fw-semibold">{t('Search', 'بحث')}</label>
                <input
                  type="search"
                  className="form-control"
                  placeholder={t('Pyramids, Luxor, Siwa...', 'الأهرامات، الأقصر، سيوة...')}
                  value={filters.q}
                  onChange={(e) => updateFilter('q', e.target.value)}
                />
              </div>

              <div className="col-6 col-md-4 col-lg-2">
                <label className="form-label small fw-semibold">{t('Destination', 'الوجهة')}</label>
                <select
                  className="form-select"
                  value={filters.destination}
                  onChange={(e) => updateFilter('destination', e.target.value)}
                >
                  <option value="">{t('All Destinations', 'الكل')}</option>
                  {destinations.map((d) => (
                    <option key={d.id} value={d.slug}>{pick(d, 'name')}</option>
                  ))}
                </select>
              </div>

              <div className="col-6 col-md-4 col-lg-2">
                <label className="form-label small fw-semibold">{t('Category', 'التصنيف')}</label>
                <select
                  className="form-select"
                  value={filters.category}
                  onChange={(e) => updateFilter('category', e.target.value)}
                >
                  <option value="">{t('All Categories', 'الكل')}</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>{pick(c, 'name')}</option>
                  ))}
                </select>
              </div>

              <div className="col-6 col-md-4 col-lg-2">
                <label className="form-label small fw-semibold">{t('Max Price (USD)', 'أقصى سعر')}</label>
                <select
                  className="form-select"
                  value={filters.maxPrice}
                  onChange={(e) => updateFilter('maxPrice', e.target.value)}
                >
                  <option value="">{t('Any Price', 'أي سعر')}</option>
                  <option value="150">{t('Up to $150', 'حتى $150')}</option>
                  <option value="300">{t('Up to $300', 'حتى $300')}</option>
                  <option value="600">{t('Up to $600', 'حتى $600')}</option>
                  <option value="1000">{t('Up to $1,000', 'حتى $1,000')}</option>
                </select>
              </div>

              <div className="col-6 col-md-4 col-lg-2">
                <label className="form-label small fw-semibold">{t('Duration', 'المدة')}</label>
                <select
                  className="form-select"
                  value={filters.maxDays}
                  onChange={(e) => updateFilter('maxDays', e.target.value)}
                >
                  <option value="">{t('Any Duration', 'أي مدة')}</option>
                  <option value="1">{t('Day Trips (1 Day)', 'رحلات يوم واحد')}</option>
                  <option value="3">{t('Up to 3 Days', 'حتى ٣ أيام')}</option>
                  <option value="5">{t('Up to 5 Days', 'حتى ٥ أيام')}</option>
                </select>
              </div>

              <div className="col-md-4 col-lg-1 d-grid">
                <button type="button" className="btn btn-outline-secondary py-2" onClick={resetFilters} title={t('Reset filters', 'إعادة ضبط')}>
                  <i className="bi bi-arrow-counterclockwise" />
                </button>
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
            <div className="small text-muted">
              {loading ? t('Searching tours...', 'جاري البحث...') : `${tours.length} ${t('tours found', 'رحلة متاحة')}`}
            </div>
            <div className="d-flex align-items-center gap-2">
              <label className="small text-muted mb-0">{t('Sort by:', 'ترتيب:')}</label>
              <select
                className="form-select form-select-sm w-auto"
                value={filters.sort}
                onChange={(e) => updateFilter('sort', e.target.value)}
              >
                <option value="featured">{t('Featured', 'الأكثر تميزاً')}</option>
                <option value="price_asc">{t('Price: Low to High', 'السعر: من الأقل للأعلى')}</option>
                <option value="price_desc">{t('Price: High to Low', 'السعر: من الأعلى للأقل')}</option>
                <option value="duration_asc">{t('Shortest Duration', 'المدة: الأقصر')}</option>
                <option value="duration_desc">{t('Longest Duration', 'المدة: الأطول')}</option>
              </select>
            </div>
          </div>

          {loading && <LoadingState />}
          {error && <ErrorState message={error} onRetry={() => fetchTours(filters)} />}

          {!loading && !error && tours.length === 0 && (
            <EmptyState
              title={t('No tours match your filters', 'لا توجد رحلات مطابقة لبحثك')}
              message={t('Try clearing some filters or searching another Egyptian destination.', 'جرّب تعديل خيارات البحث أو اختيار وجهة أخرى.')}
              action={
                <button type="button" className="btn-sm-primary" onClick={resetFilters}>
                  {t('Reset Filters', 'عرض جميع الرحلات')}
                </button>
              }
            />
          )}

          {!loading && !error && tours.length > 0 && (
            <div className="row g-4">
              {tours.map((tour) => (
                <div key={tour.id} className="col-md-6 col-lg-4">
                  <TourCard tour={tour} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
