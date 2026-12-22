import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, FALLBACK_IMAGE } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { EmptyState, ErrorState, LoadingState, SeoHead } from '../components/UiStates';

export default function BlogPage() {
  const { isAr, t, pick } = useLanguage();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/blog')
      .then((res) => setPosts(res.posts || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SeoHead title={t('Travel Journal | Sawahel Masr', 'مدونة السفر | سواحل مصر')} />
      <section className="sm-page-banner">
        <div className="container">
          <span className="sm-eyebrow" style={{ color: 'var(--color-muted)' }}>{t('Stories & Guides', 'مقالات وأدلة')}</span>
          <h1>{t('Sawahel Masr Travel Journal', 'مدونة سواحل مصر')}</h1>
        </div>
      </section>

      <section className="sm-section">
        <div className="container">
          {loading && <LoadingState />}
          {error && <ErrorState message={error} />}
          {!loading && !error && posts.length === 0 && (
            <EmptyState title={t('No articles published yet.', 'لا توجد مقالات منشورة حالياً.')} />
          )}
          <div className="row g-4">
            {posts.map((post) => (
              <div key={post.id} className="col-md-6 col-lg-4">
                <article className="sm-card">
                  <Link to={`/blog/${post.slug}`} className="sm-card-media">
                    <img
                      src={post.featuredImage || FALLBACK_IMAGE}
                      alt={pick(post, 'title')}
                      onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
                    />
                    <span className="sm-card-badge">{pick(post, 'category')}</span>
                  </Link>
                  <div className="sm-card-body">
                    <div className="small text-muted mb-2">
                      {post.readTimeMin} {t('min read', 'دقائق للقراءة')}
                    </div>
                    <h2 className="h5 mb-2">
                      <Link to={`/blog/${post.slug}`}>{pick(post, 'title')}</Link>
                    </h2>
                    <p className="small text-muted mb-3">{pick(post, 'excerpt')}</p>
                    <Link to={`/blog/${post.slug}`} className="mt-auto small fw-semibold" style={{ color: 'var(--color-primary)' }}>
                      {t('Read Article', 'اقرأ المقال')} {isAr ? '←' : '→'}
                    </Link>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
