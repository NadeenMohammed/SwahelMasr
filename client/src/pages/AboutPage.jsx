import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { SeoHead } from '../components/UiStates';

export default function AboutPage() {
  const { isAr, t, pick } = useLanguage();
  const { settings } = useSiteSettings();

  const values = [
    { icon: 'bi-compass', en: 'Authenticity', ar: 'الأصالة', descEn: 'Deeply rooted Egyptian storytelling across every city, oasis, and shoreline.', descAr: 'رؤية مصرية أصيلة وتجارب حقيقية في كل مدينة وواحة وساحل.' },
    { icon: 'bi-gem', en: 'Crafted Comfort', ar: 'الرفاهية المدروسة', descEn: 'Unrushed pacing, thoughtful transfers, and hand-picked hospitality partners.', descAr: 'إيقاع سفر هادئ وانتقالات مريحة وشركاء ضيافة منتقون بعناية.' },
    { icon: 'bi-shield-check', en: 'Integrity', ar: 'المصداقية', descEn: 'Honest schedules, transparent pricing, and real human confirmation.', descAr: 'شفافية كاملة في الأسعار والمواعيد وتأكيد حقيقي من فريقنا.' },
    { icon: 'bi-heart', en: 'Warm Hospitality', ar: 'كرم الضيافة', descEn: 'Treating every guest like family in Arabic and English.', descAr: 'الترحيب بكل ضيف بروح الضيافة المصرية باللغتين العربية والإنجليزية.' },
  ];

  return (
    <>
      <SeoHead
        title={t('About Us | Sawahel Masr', 'عن سواحل مصر | Sawahel Masr')}
        description={pick(settings, 'aboutStory')}
      />
      <section className="sm-page-banner">
        <div className="container">
          <span className="sm-eyebrow" style={{ color: 'var(--color-muted)' }}>
            {t('About Sawahel Masr', 'عن سواحل مصر')}
          </span>
          <h1 className="mb-3">{t('An Independent Egyptian Travel House', 'وكالة سفر مصرية مستقلة برؤية معاصرة')}</h1>
          <p className="mb-0" style={{ color: 'rgba(255,255,255,0.78)', maxWidth: 680 }}>
            {pick(settings, 'tagline')}
          </p>
        </div>
      </section>

      <section className="sm-section">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6">
              <span className="sm-eyebrow">{t('Our Story', 'قصتنا')}</span>
              <h2 className="sm-section-title">{t('Inspired by Egypt’s Shores & Timeless Valley', 'مستوحاة من سواحل مصر وواديها الخالد')}</h2>
              <p className="sm-section-lead mb-4">{pick(settings, 'aboutStory')}</p>
              <Link to="/tours" className="btn-sm-primary">
                <span>{t('Explore Our Tours', 'استكشف رحلاتنا')}</span>
                <i className={`bi ${isAr ? 'bi-arrow-left' : 'bi-arrow-right'}`} />
              </Link>
            </div>
            <div className="col-lg-6">
              <img
                src="https://images.unsplash.com/photo-1553913861-c0fddf2619ee?auto=format&fit=crop&w=1200&q=80"
                alt="Karnak Temple Luxor"
                className="w-100 rounded-4 shadow-sm object-fit-cover"
                style={{ height: 420 }}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="sm-section sm-section-alt">
        <div className="container">
          <div className="row g-4">
            <div className="col-md-6">
              <div className="sm-panel h-100">
                <span className="sm-eyebrow">{t('Mission', 'رسالتنا')}</span>
                <h3 className="mb-3">{t('Our Mission', 'رسالتنا')}</h3>
                <p className="text-muted mb-0" style={{ lineHeight: 1.8 }}>{pick(settings, 'aboutMission')}</p>
              </div>
            </div>
            <div className="col-md-6">
              <div className="sm-panel h-100">
                <span className="sm-eyebrow">{t('Vision', 'رؤيتنا')}</span>
                <h3 className="mb-3">{t('Our Vision', 'رؤيتنا')}</h3>
                <p className="text-muted mb-0" style={{ lineHeight: 1.8 }}>{pick(settings, 'aboutVision')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sm-section">
        <div className="container">
          <div className="text-center mb-5">
            <span className="sm-eyebrow">{t('What Guides Us', 'قيمنا')}</span>
            <h2 className="sm-section-title">{t('Core Values', 'القيم التي نؤمن بها')}</h2>
          </div>
          <div className="row g-4">
            {values.map((v) => (
              <div key={v.en} className="col-md-6 col-lg-3">
                <div className="sm-panel h-100 text-center">
                  <i className={`bi ${v.icon} fs-2 d-block mb-3`} style={{ color: 'var(--color-primary)' }} />
                  <h4 className="h5 mb-2">{isAr ? v.ar : v.en}</h4>
                  <p className="small text-muted mb-0">{isAr ? v.descAr : v.descEn}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
