import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function NotFoundPage() {
  const { t } = useLanguage();
  return (
    <section className="sm-section text-center">
      <div className="container py-5">
        <div className="display-1 font-display fw-bold" style={{ color: 'var(--color-primary)' }}>404</div>
        <h1 className="h2 mb-3">{t('Page Not Found', 'الصفحة غير موجودة')}</h1>
        <p className="text-muted mb-4">
          {t('The page you are looking for may have moved or no longer exists.', 'ربما تم نقل الصفحة التي تبحث عنها أو لم تعد متوفرة.')}
        </p>
        <Link to="/" className="btn-sm-primary">{t('Back to Home', 'العودة إلى الرئيسية')}</Link>
      </div>
    </section>
  );
}
