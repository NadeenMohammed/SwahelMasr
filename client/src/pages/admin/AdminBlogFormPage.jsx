import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ImageUploader from '../../components/ImageUploader';
import { LoadingState, SeoHead } from '../../components/UiStates';

const EMPTY = {
  titleEn: '',
  titleAr: '',
  slug: '',
  excerptEn: '',
  excerptAr: '',
  contentEn: '',
  contentAr: '',
  featuredImage: '',
  categoryEn: 'Travel Guide',
  categoryAr: 'دليل السفر',
  authorName: 'Sawahel Masr Editorial',
  readTimeMin: 5,
  isPublished: true,
  isFeatured: false,
};

export default function AdminBlogFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { notify } = useToast();

  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    api
      .get('/admin/blog')
      .then((res) => {
        const found = (res.posts || []).find((p) => p.id === id);
        if (!found) {
          notify('Article not found.', 'error');
          navigate('/admin/content');
          return;
        }
        setForm({ ...EMPTY, ...found });
      })
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [id, isEdit, navigate, notify]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/blog', isEdit ? { ...form, id } : form);
      notify(isEdit ? 'Article updated.' : 'Article published.', 'success');
      navigate('/admin/content?tab=blog');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState />;

  return (
    <div>
      <SeoHead title={`${isEdit ? 'Edit Article' : 'New Article'} | Sawahel Masr Admin`} />
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0">{isEdit ? 'Edit Blog Article' : 'Create Blog Article'}</h1>
        <Link to="/admin/content?tab=blog" className="btn btn-outline-secondary btn-sm rounded-pill px-3">
          <i className="bi bi-arrow-left me-1" /> Back to Content
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="sm-admin-card d-flex flex-column gap-3">
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Title (English) *</label>
            <input required className="form-control" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Title (Arabic) *</label>
            <input required dir="rtl" className="form-control" value={form.titleAr} onChange={(e) => setForm({ ...form, titleAr: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Category (EN)</label>
            <input className="form-control" value={form.categoryEn} onChange={(e) => setForm({ ...form, categoryEn: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Category (AR)</label>
            <input dir="rtl" className="form-control" value={form.categoryAr} onChange={(e) => setForm({ ...form, categoryAr: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Read Time (minutes)</label>
            <input type="number" min={1} className="form-control" value={form.readTimeMin} onChange={(e) => setForm({ ...form, readTimeMin: Number(e.target.value) })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Excerpt (EN) *</label>
            <textarea required rows={3} className="form-control" value={form.excerptEn} onChange={(e) => setForm({ ...form, excerptEn: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Excerpt (AR) *</label>
            <textarea required dir="rtl" rows={3} className="form-control" value={form.excerptAr} onChange={(e) => setForm({ ...form, excerptAr: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Full Article Content (EN) *</label>
            <textarea required rows={8} className="form-control" value={form.contentEn} onChange={(e) => setForm({ ...form, contentEn: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Full Article Content (AR) *</label>
            <textarea required dir="rtl" rows={8} className="form-control" value={form.contentAr} onChange={(e) => setForm({ ...form, contentAr: e.target.value })} />
          </div>
          <div className="col-12">
            <ImageUploader value={form.featuredImage} onChange={(url) => setForm({ ...form, featuredImage: url })} folder="blog" label="Cover Image *" />
          </div>
          <div className="col-12 d-flex gap-4">
            <div className="form-check">
              <input id="blogPub" type="checkbox" className="form-check-input" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
              <label htmlFor="blogPub" className="form-check-label small fw-semibold">Published</label>
            </div>
            <div className="form-check">
              <input id="blogFeat" type="checkbox" className="form-check-input" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
              <label htmlFor="blogFeat" className="form-check-label small fw-semibold">Featured</label>
            </div>
          </div>
        </div>
        <div className="d-flex justify-content-end gap-2 pt-2">
          <Link to="/admin/content?tab=blog" className="btn btn-outline-secondary rounded-pill px-4">Cancel</Link>
          <button type="submit" className="btn-sm-primary px-4" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Publish Article'}
          </button>
        </div>
      </form>
    </div>
  );
}
