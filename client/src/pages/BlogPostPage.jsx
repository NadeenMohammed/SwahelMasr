import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, FALLBACK_IMAGE } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { ErrorState, LoadingState, SeoHead } from '../components/UiStates';

export default function BlogPostPage() {
  const { slug } = useParams();
  const { t, pick } = useLanguage();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/blog/${slug}`)
      .then((res) => setPost(res.post))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="container py-5"><LoadingState /></div>;
  if (error || !post) {
    return (
      <div className="container py-5">
        <ErrorState message={error || t('Article not found.', 'المقال غير موجود.')} />
        <Link to="/blog" className="btn-sm-primary">{t('Back to Journal', 'العودة للمدونة')}</Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead title={`${pick(post, 'title')} | ${t('Sawahel Masr', 'سواحل مصر')}`} description={pick(post, 'excerpt')} />
      <article>
        <section className="sm-page-banner">
          <div className="container" style={{ maxWidth: 860 }}>
            <span className="sm-eyebrow" style={{ color: 'var(--color-muted)' }}>{pick(post, 'category')}</span>
            <h1 className="h2 mb-3">{pick(post, 'title')}</h1>
            <div className="small" style={{ color: 'rgba(255,255,255,0.75)' }}>
              {post.authorName} &bull; {post.readTimeMin} {t('min read', 'دقائق للقراءة')}
            </div>
          </div>
        </section>

        <section className="sm-section">
          <div className="container" style={{ maxWidth: 860 }}>
            <img
              src={post.featuredImage || FALLBACK_IMAGE}
              alt={pick(post, 'title')}
              className="w-100 rounded-4 mb-5 object-fit-cover shadow-sm"
              style={{ maxHeight: 460 }}
            />
            <div style={{ lineHeight: 1.95, fontSize: '1.06rem', whiteSpace: 'pre-line' }}>
              {pick(post, 'content')}
            </div>
            <div className="mt-5 pt-4 border-top">
              <Link to="/blog" className="btn-sm-outline">{t('Back to Travel Journal', 'العودة إلى مدونة السفر')}</Link>
            </div>
          </div>
        </section>
      </article>
    </>
  );
}
