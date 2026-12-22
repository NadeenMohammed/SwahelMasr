import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, FALLBACK_IMAGE } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import TourCard from '../components/TourCard';
import { EmptyState, ErrorState, LoadingState, SeoHead } from '../components/UiStates';

export default function DestinationDetailsPage() {
  const { slug } = useParams();
  const { t, pick } = useLanguage();
  const [destination, setDestination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/destinations/${slug}`)
      .then((res) => setDestination(res.destination))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="container py-5"><LoadingState /></div>;
  if (error || !destination) {
    return (
      <div className="container py-5">
        <ErrorState message={error || t('Destination not found.', 'الوجهة غير موجودة.')} />
        <Link to="/destinations" className="btn-sm-primary">{t('All Destinations', 'جميع الوجهات')}</Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead title={`${pick(destination, 'name')} | ${t('Sawahel Masr', 'سواحل مصر')}`} description={pick(destination, 'description')} />
      <section className="sm-hero" style={{ minHeight: '52vh' }}>
        <img src={destination.featuredImage || FALLBACK_IMAGE} alt={pick(destination, 'name')} className="sm-hero-bg" />
        <div className="sm-hero-overlay" />
        <div className="container position-relative">
          <div className="sm-hero-content py-5">
            <span className="sm-eyebrow" style={{ color: 'var(--color-gold-light)' }}>{pick(destination, 'region')}</span>
            <h1 className="sm-hero-title mb-2">{pick(destination, 'name')}</h1>
            <p className="sm-hero-subtitle mb-0">{pick(destination, 'tagline')}</p>
          </div>
        </div>
      </section>

      <section className="sm-section">
        <div className="container">
          <div className="row g-4 align-items-start mb-5">
            <div className="col-lg-8">
              <h2 className="h3 mb-3">{t('About This Destination', 'عن هذه الوجهة')}</h2>
              <p className="text-muted" style={{ lineHeight: 1.85 }}>{pick(destination, 'description')}</p>
            </div>
            <div className="col-lg-4">
              <div className="sm-panel">
                <div className="small text-muted">{t('Best Time to Visit', 'أفضل وقت للزيارة')}</div>
                <div className="h5 mb-0 mt-1" style={{ color: 'var(--color-primary)' }}>{pick(destination, 'bestSeason') || t('October – April', 'أكتوبر – أبريل')}</div>
              </div>
            </div>
          </div>

          <h2 className="sm-section-title mb-4">{t('Available Tours', 'الرحلات المتاحة')}</h2>
          {destination.tours?.length > 0 ? (
            <div className="row g-4">
              {destination.tours.map((tour) => (
                <div key={tour.id} className="col-md-6 col-lg-4">
                  <TourCard tour={tour} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title={t('No tours published yet for this destination', 'لا توجد رحلات منشورة لهذه الوجهة حالياً')}
              action={<Link to="/tours" className="btn-sm-primary">{t('View All Tours', 'عرض جميع الرحلات')}</Link>}
            />
          )}
        </div>
      </section>
    </>
  );
}
