import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { LoadingState, SeoHead } from '../../components/UiStates';

const ICON_OPTIONS = [
  'bi-bank',
  'bi-compass',
  'bi-water',
  'bi-gem',
  'bi-sun',
  'bi-tsunami',
  'bi-brightness-alt-high',
  'bi-globe-europe-africa',
  'bi-camera',
  'bi-star',
];

const EMPTY = {
  nameEn: '',
  nameAr: '',
  slug: '',
  descriptionEn: '',
  descriptionAr: '',
  icon: 'bi-compass',
  sortOrder: 0,
};

export default function AdminCategoryFormPage() {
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
      .get('/admin/categories')
      .then((res) => {
        const found = (res.categories || []).find((c) => c.id === id);
        if (!found) {
          notify('Tour type not found.', 'error');
          navigate('/admin/categories');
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
      if (isEdit) {
        await api.put(`/admin/categories/${id}`, form);
        notify('Tour type updated.', 'success');
      } else {
        await api.post('/admin/categories', form);
        notify('Tour type created.', 'success');
      }
      navigate('/admin/categories');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState />;

  return (
    <div>
      <SeoHead title={`${isEdit ? 'Edit Tour Type' : 'Add Tour Type'} | Sawahel Masr Admin`} />
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0">{isEdit ? 'Edit Tour Type' : 'Add New Tour Type'}</h1>
        <Link to="/admin/categories" className="btn btn-outline-secondary btn-sm rounded-pill px-3">
          <i className="bi bi-arrow-left me-1" /> Back to Tour Types
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="sm-admin-card d-flex flex-column gap-3">
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Name (English) *</label>
            <input required className="form-control" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Name (Arabic) *</label>
            <input required dir="rtl" className="form-control" value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Slug (optional)</label>
            <input className="form-control" placeholder="auto-generated" value={form.slug || ''} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Icon</label>
            <select className="form-select" value={form.icon || 'bi-compass'} onChange={(e) => setForm({ ...form, icon: e.target.value })}>
              {ICON_OPTIONS.map((ic) => (
                <option key={ic} value={ic}>{ic}</option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Sort Order</label>
            <input type="number" className="form-control" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Description (EN)</label>
            <textarea rows={3} className="form-control" value={form.descriptionEn || ''} onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Description (AR)</label>
            <textarea dir="rtl" rows={3} className="form-control" value={form.descriptionAr || ''} onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })} />
          </div>
        </div>
        <div className="d-flex justify-content-end gap-2 pt-2">
          <Link to="/admin/categories" className="btn btn-outline-secondary rounded-pill px-4">Cancel</Link>
          <button type="submit" className="btn-sm-primary px-4" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Tour Type'}
          </button>
        </div>
      </form>
    </div>
  );
}
