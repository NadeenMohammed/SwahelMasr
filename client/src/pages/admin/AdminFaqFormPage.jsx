import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { LoadingState, SeoHead } from '../../components/UiStates';

const EMPTY = {
  categoryEn: 'General',
  categoryAr: 'عام',
  questionEn: '',
  questionAr: '',
  answerEn: '',
  answerAr: '',
  sortOrder: 0,
  isActive: true,
};

export default function AdminFaqFormPage() {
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
      .get('/admin/faqs')
      .then((res) => {
        const found = (res.faqs || []).find((f) => f.id === id);
        if (!found) {
          notify('FAQ not found.', 'error');
          navigate('/admin/content?tab=faqs');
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
      await api.post('/admin/faqs', isEdit ? { ...form, id } : form);
      notify(isEdit ? 'FAQ updated.' : 'FAQ created.', 'success');
      navigate('/admin/content?tab=faqs');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState />;

  return (
    <div>
      <SeoHead title={`${isEdit ? 'Edit FAQ' : 'New FAQ'} | Sawahel Masr Admin`} />
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0">{isEdit ? 'Edit FAQ' : 'Create New FAQ'}</h1>
        <Link to="/admin/content?tab=faqs" className="btn btn-outline-secondary btn-sm rounded-pill px-3">
          <i className="bi bi-arrow-left me-1" /> Back to FAQs
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="sm-admin-card d-flex flex-column gap-3">
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Category (EN)</label>
            <input className="form-control" value={form.categoryEn} onChange={(e) => setForm({ ...form, categoryEn: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Category (AR)</label>
            <input dir="rtl" className="form-control" value={form.categoryAr} onChange={(e) => setForm({ ...form, categoryAr: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Sort Order</label>
            <input type="number" className="form-control" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Question (EN) *</label>
            <input required className="form-control" value={form.questionEn} onChange={(e) => setForm({ ...form, questionEn: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Question (AR) *</label>
            <input required dir="rtl" className="form-control" value={form.questionAr} onChange={(e) => setForm({ ...form, questionAr: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Answer (EN) *</label>
            <textarea required rows={5} className="form-control" value={form.answerEn} onChange={(e) => setForm({ ...form, answerEn: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Answer (AR) *</label>
            <textarea required dir="rtl" rows={5} className="form-control" value={form.answerAr} onChange={(e) => setForm({ ...form, answerAr: e.target.value })} />
          </div>
          <div className="col-12">
            <div className="form-check">
              <input id="faqActive" type="checkbox" className="form-check-input" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              <label htmlFor="faqActive" className="form-check-label small fw-semibold">Active (visible on website)</label>
            </div>
          </div>
        </div>
        <div className="d-flex justify-content-end gap-2 pt-2">
          <Link to="/admin/content?tab=faqs" className="btn btn-outline-secondary rounded-pill px-4">Cancel</Link>
          <button type="submit" className="btn-sm-primary px-4" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create FAQ'}
          </button>
        </div>
      </form>
    </div>
  );
}
