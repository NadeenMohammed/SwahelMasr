import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { FALLBACK_IMAGE } from '../services/api';

export default function DestinationCard({ destination }) {
  const { isAr, t, pick } = useLanguage();
  const count = destination._count?.tours ?? destination.tours?.length ?? 0;

  return (
    <Link to={`/destinations/${destination.slug}`} className="sm-dest-card">
      <img
        src={destination.featuredImage || FALLBACK_IMAGE}
        alt={pick(destination, 'name')}
        loading="lazy"
        onError={(e) => {
          e.currentTarget.src = FALLBACK_IMAGE;
        }}
      />
      <div className="sm-dest-overlay">
        {destination.regionEn && (
          <span
            className="text-uppercase mb-1"
            style={{ fontSize: '0.68rem', letterSpacing: isAr ? 0 : '0.16em', color: 'var(--color-gold-light)', fontWeight: 700 }}
          >
            {pick(destination, 'region')}
          </span>
        )}
        <h3 className="h3 text-white mb-1">{pick(destination, 'name')}</h3>
        <div className="d-flex align-items-center justify-content-between small" style={{ color: 'rgba(255,255,255,0.82)' }}>
          <span>
            {count} {t('tours', 'رحلات')}
          </span>
          <i className={`bi ${isAr ? 'bi-arrow-left' : 'bi-arrow-right'}`} />
        </div>
      </div>
    </Link>
  );
}
