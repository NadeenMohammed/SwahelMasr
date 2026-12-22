import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { FALLBACK_IMAGE, formatMoney } from '../services/api';

export default function TourCard({ tour }) {
  const { t, pick } = useLanguage();
  const hasOffer =
    tour.salePrice !== null &&
    tour.salePrice !== undefined &&
    Number(tour.salePrice) < Number(tour.price);
  const displayPrice = hasOffer ? tour.salePrice : tour.price;

  return (
    <Link to={`/tours/${tour.slug}`} className="sm-tour-overlay-card">
      <img
        src={tour.featuredImage || FALLBACK_IMAGE}
        alt={pick(tour, 'title')}
        loading="lazy"
        onError={(e) => {
          e.currentTarget.src = FALLBACK_IMAGE;
        }}
      />
      <div className="sm-tour-overlay-scrim" aria-hidden="true" />

      {/* Top floating pills: Offer + Duration & Price */}
      <div className="sm-tour-overlay-top">
        <div>
          {hasOffer && (
            <span className="sm-tour-pill-gold">{t('Special Offer', 'عرض خاص')}</span>
          )}
        </div>
        <div className="d-flex flex-wrap gap-2 justify-content-end">
          <span className="sm-tour-pill-white">
            <i className="bi bi-calendar3" style={{ color: 'var(--color-gold)' }} />
            {pick(tour, 'durationLabel')}
          </span>
          <span className="sm-tour-pill-white">
            <i className="bi bi-wallet2" style={{ color: 'var(--color-gold)' }} />
            {t('From', 'من')} {formatMoney(displayPrice, tour.currency)}
          </span>
        </div>
      </div>

      {/* Bottom editorial overlay */}
      <div className="sm-tour-overlay-bottom">
        {tour.destination && (
          <span className="sm-tour-overlay-dest">{pick(tour.destination, 'name')}</span>
        )}
        <div className="d-flex flex-wrap align-items-baseline gap-2">
          <h3 className="sm-tour-overlay-title">{pick(tour, 'title')}</h3>
          <span className="small fw-semibold text-white-50 d-inline-flex align-items-center gap-1">
            <i className="bi bi-star-fill" style={{ color: 'var(--color-gold)' }} />
            <span className="text-white">4.9</span>
          </span>
        </div>
        <p className="sm-tour-overlay-desc">{pick(tour, 'shortDesc')}</p>
      </div>
    </Link>
  );
}
