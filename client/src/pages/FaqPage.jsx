import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { EmptyState, ErrorState, LoadingState, SeoHead } from '../components/UiStates';

export default function FaqPage() {
  const { t, pick } = useLanguage();
  const [faqs, setFaqs] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/faqs')
      .then((res) => {
        setFaqs(res.faqs || []);
        if (res.faqs?.[0]) setOpenId(res.faqs[0].id);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SeoHead title={t('FAQ | Sawahel Masr', 'الأسئلة الشائعة | سواحل مصر')} />
      <section className="sm-faq-section">
        <div className="container" style={{ maxWidth: 820 }}>
          <div className="text-center mb-5">
            <h1 className="sm-globe-heading justify-content-center mb-2">
              <span>{t('FAQ', 'الأسئلة الشائعة')}</span>
              <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <path d="M16 26C16 19 20 12 27 8C26 16 22 22 16 26Z" fill="#5D9E3A" />
                <path d="M16 26C15 20 11 14 5 12C6 18 10 23 16 26Z" fill="#78B852" />
              </svg>
            </h1>
            <p className="text-muted mx-auto mb-0" style={{ maxWidth: 460 }}>
              {t(
                'Here you will find answers to the most common general questions.',
                'هنا تجد إجابات على أكثر الأسئلة شيوعاً حول الحجز والرحلات.'
              )}
            </p>
          </div>

          {loading && <LoadingState />}
          {error && <ErrorState message={error} />}
          {!loading && !error && faqs.length === 0 && (
            <EmptyState title={t('No FAQs available yet.', 'لا توجد أسئلة متاحة حالياً.')} />
          )}

          <div>
            {faqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id} className="sm-faq-item">
                  <button
                    type="button"
                    className="sm-faq-trigger"
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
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
    </>
  );
}
