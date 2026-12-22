import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import DestinationCard from '../components/DestinationCard';
import { ErrorState, LoadingState, SeoHead } from '../components/UiStates';

export default function DestinationsPage() {
  const { t } = useLanguage();
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/destinations')
      .then((res) => setDestinations(res.destinations || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SeoHead title={t('Destinations | Sawahel Masr', 'الوجهات | سواحل مصر')} />
      <section className="sm-page-banner">
        <div className="container">
          <span className="sm-eyebrow" style={{ color: 'var(--color-muted)' }}>{t('Egypt Directory', 'دليل مصر')}</span>
          <h1 className="mb-2">{t('Destinations Across Egypt', 'وجهاتنا في ربوع مصر')}</h1>
          <p className="mb-0" style={{ color: 'rgba(255,255,255,0.78)' }}>
            {t('From Mediterranean shorelines to ancient Upper Egypt temples and tranquil desert oases.', 'من سواحل المتوسط إلى معابد الصعيد الخالدة وواحات الصحراء الهادئة.')}
          </p>
        </div>
      </section>

      <section className="sm-section">
        <div className="container">
          {loading && <LoadingState />}
          {error && <ErrorState message={error} />}
          {!loading && !error && (
            <div className="row g-4">
              {destinations.map((dest) => (
                <div key={dest.id} className="col-md-6 col-lg-4">
                  <DestinationCard destination={dest} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
