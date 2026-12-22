import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import { useLanguage } from '../context/LanguageContext';
import { useSiteSettings } from '../context/SiteSettingsContext';

export default function Footer() {
  const { isAr, t, pick } = useLanguage();
  const { settings } = useSiteSettings();
  const whatsappClean = (settings.whatsapp || '').replace(/[^\d]/g, '');

  return (
    <div className="sm-footer-wrap">
      <footer className="sm-footer-emerald">
        <div className="container px-4 px-md-5">
          {/* Top bar: Brand + Social Icons */}
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 pb-4">
            <Link to="/">
              <BrandLogo variant="light" size="lg" placement="footer" />
            </Link>
            <div className="d-flex align-items-center gap-3 text-white">
              {settings.instagramUrl && (
                <a href={settings.instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram">
                  <i className="bi bi-instagram fs-5" />
                </a>
              )}
              {settings.facebookUrl && (
                <a href={settings.facebookUrl} target="_blank" rel="noreferrer" aria-label="Facebook">
                  <i className="bi bi-facebook fs-5" />
                </a>
              )}
              {whatsappClean && (
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp"
                >
                  <i className="bi bi-whatsapp fs-5" />
                </a>
              )}
            </div>
          </div>

          {/* Highlight row */}
          <div className="sm-footer-divider py-4 py-md-5 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
            <h2 className="sm-footer-big-title">
              {t('Find your own Egypt.', 'اكتشف مصر على طريقتك.')}
            </h2>
            <Link to="/tours" className="btn-sm-mint align-self-start align-self-md-center">
              <span>{t('Search for tours', 'ابحث عن رحلة')}</span>
              <i className={`bi ${isAr ? 'bi-arrow-left' : 'bi-arrow-right'}`} />
            </Link>
          </div>

          {/* Contact & Explore columns */}
          <div className="sm-footer-divider py-5">
            <div className="row g-5">
              <div className="col-md-6">
                <div className="small mb-3" style={{ color: 'rgba(255,255,255,0.62)' }}>
                  {t('Get in touch', 'تواصل معنا')}
                </div>
                <ul className="list-unstyled d-flex flex-column gap-3 mb-0">
                  <li className="d-flex align-items-start gap-3">
                    <i className="bi bi-telephone mt-1 text-white" />
                    <div>
                      <a href={`tel:${settings.phone}`} dir="ltr" className="d-block text-white fw-medium">
                        {settings.phone}
                      </a>
                      <span className="small" style={{ color: 'rgba(255,255,255,0.6)' }}>
                        {t('Call or WhatsApp', 'اتصال أو واتساب')}
                      </span>
                    </div>
                  </li>
                  <li className="d-flex align-items-center gap-3">
                    <i className="bi bi-envelope text-white" />
                    <a href={`mailto:${settings.email}`} className="text-white fw-medium">
                      {settings.email}
                    </a>
                  </li>
                  <li className="d-flex align-items-start gap-3">
                    <i className="bi bi-geo-alt mt-1 text-white" />
                    <span className="text-white" style={{ maxWidth: 280, lineHeight: 1.5 }}>
                      {pick(settings, 'address')}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="col-md-6">
                <div className="small mb-3" style={{ color: 'rgba(255,255,255,0.62)' }}>
                  {t('Explore', 'استكشف')}
                </div>
                <ul className="list-unstyled d-flex flex-column gap-2 mb-0 fw-medium">
                  <li><Link to="/tours" className="text-white">{t('Tours', 'الرحلات')}</Link></li>
                  <li><Link to="/destinations" className="text-white">{t('Destinations', 'الوجهات')}</Link></li>
                  <li><Link to="/blog" className="text-white">{t('Journal', 'المدونة')}</Link></li>
                  <li><Link to="/about" className="text-white">{t('About us', 'عن سواحل مصر')}</Link></li>
                  <li><Link to="/contact" className="text-white">{t('Contacts', 'تواصل معنا')}</Link></li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom legal row */}
          <div className="sm-footer-divider pt-4 d-flex flex-column flex-md-row align-items-center justify-content-between gap-2 small" style={{ color: 'rgba(255,255,255,0.68)' }}>
            <span>
              {isAr
                ? settings.copyrightAr || '© 2026 سواحل مصر. جميع الحقوق محفوظة.'
                : settings.copyrightEn || '© 2026 Sawahel Masr. All rights reserved.'}
            </span>
            <div className="d-flex flex-wrap gap-4">
              <Link to="/privacy-policy">{t('Privacy policy', 'سياسة الخصوصية')}</Link>
              <Link to="/terms">{t('Terms of use', 'شروط الاستخدام')}</Link>
              <Link to="/booking-policy">{t('Booking policy', 'سياسة الحجز')}</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
