import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ImageUploader from '../../components/ImageUploader';
import { LoadingState, SeoHead } from '../../components/UiStates';

const EMPTY = {
  nameEn: '',
  nameAr: '',
  slug: '',
  regionEn: '',
  regionAr: '',
  taglineEn: '',
  taglineAr: '',
  descriptionEn: '',
  descriptionAr: '',
  featuredImage: '',
  bestSeasonEn: 'October – April',
  bestSeasonAr: 'أكتوبر – أبريل',
  isFeatured: false,
  sortOrder: 0,
  seoTitleEn: '',
  seoTitleAr: '',
  seoDescEn: '',
  seoDescAr: '',
};

export default function AdminDestinationFormPage() {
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
      .get('/admin/destinations')
      .then((res) => {
        const found = (res.destinations || []).find((d) => d.id === id);
        if (!found) {
          notify('Destination not found.', 'error');
          navigate('/admin/destinations');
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
      const payload = {
        nameEn: form.nameEn,
        nameAr: form.nameAr,
        slug: form.slug || undefined,
        regionEn: form.regionEn || null,
        regionAr: form.regionAr || null,
        taglineEn: form.taglineEn || null,
        taglineAr: form.taglineAr || null,
        descriptionEn: form.descriptionEn,
        descriptionAr: form.descriptionAr,
        featuredImage: form.featuredImage,
        bestSeasonEn: form.bestSeasonEn || null,
        bestSeasonAr: form.bestSeasonAr || null,
        isFeatured: Boolean(form.isFeatured),
        sortOrder: Number(form.sortOrder || 0),
        seoTitleEn: form.seoTitleEn || null,
        seoTitleAr: form.seoTitleAr || null,
        seoDescEn: form.seoDescEn || null,
        seoDescAr: form.seoDescAr || null,
      };
      if (isEdit) {
        await api.put(`/admin/destinations/${id}`, payload);
        notify('Destination updated successfully.', 'success');
      } else {
        await api.post('/admin/destinations', payload);
        notify('Destination created successfully.', 'success');
      }
      navigate('/admin/destinations');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState />;

  return (
    <div>
      <SeoHead title={`${isEdit ? 'Edit Destination' : 'Add Destination'} | Sawahel Masr Admin`} />
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 mb-1">{isEdit ? 'Edit Destination' : 'Add New Destination'}</h1>
          <p className="text-muted small mb-0">Manage bilingual details, photography, and SEO settings.</p>
        </div>
        <Link to="/admin/destinations" className="btn btn-outline-secondary btn-sm rounded-pill px-3">
          <i className="bi bi-arrow-left me-1" /> Back to Destinations
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="d-flex flex-column gap-4">
        <div className="sm-admin-card">
          <h2 className="h6 fw-bold mb-3">Destination Details (Bilingual)</h2>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Name (English) *</label>
              <input required className="form-control" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Name (Arabic) *</label>
              <input required dir="rtl" className="form-control" value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Region (EN)</label>
              <input className="form-control" value={form.regionEn || ''} onChange={(e) => setForm({ ...form, regionEn: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Region (AR)</label>
              <input dir="rtl" className="form-control" value={form.regionAr || ''} onChange={(e) => setForm({ ...form, regionAr: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Tagline (EN)</label>
              <input className="form-control" value={form.taglineEn || ''} onChange={(e) => setForm({ ...form, taglineEn: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Tagline (AR)</label>
              <input dir="rtl" className="form-control" value={form.taglineAr || ''} onChange={(e) => setForm({ ...form, taglineAr: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Description (EN) *</label>
              <textarea required rows={4} className="form-control" value={form.descriptionEn} onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Description (AR) *</label>
              <textarea required dir="rtl" rows={4} className="form-control" value={form.descriptionAr} onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })} />
            </div>
          </div>
        </div>

        <div className="sm-admin-card">
          <h2 className="h6 fw-bold mb-3">Media & Display Settings</h2>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Best Season (EN)</label>
              <input className="form-control" value={form.bestSeasonEn || ''} onChange={(e) => setForm({ ...form, bestSeasonEn: e.target.value })} />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Best Season (AR)</label>
              <input dir="rtl" className="form-control" value={form.bestSeasonAr || ''} onChange={(e) => setForm({ ...form, bestSeasonAr: e.target.value })} />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Sort Order</label>
              <input type="number" className="form-control" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
            </div>
            <div className="col-12">
              <ImageUploader
                value={form.featuredImage}
                onChange={(url) => setForm({ ...form, featuredImage: url })}
                folder="destinations"
                label="Featured Destination Image *"
              />
            </div>
            <div className="col-12">
              <div className="form-check">
                <input id="destFeatured" type="checkbox" className="form-check-input" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
                <label htmlFor="destFeatured" className="form-check-label small fw-semibold">Feature on Homepage Globe</label>
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-end gap-2">
          <Link to="/admin/destinations" className="btn btn-outline-secondary rounded-pill px-4">Cancel</Link>
          <button type="submit" className="btn-sm-primary px-4" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Destination'}
          </button>
        </div>
      </form>
    </div>
  );
}
