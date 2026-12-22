import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ImageUploader from '../../components/ImageUploader';
import { LoadingState, SeoHead } from '../../components/UiStates';

const EMPTY_TOUR = {
  titleEn: '',
  titleAr: '',
  slug: '',
  destinationId: '',
  categoryId: '',
  shortDescEn: '',
  shortDescAr: '',
  fullDescEn: '',
  fullDescAr: '',
  featuredImage: '',
  images: [],
  durationDays: 1,
  durationLabelEn: '1 Day (8 Hours)',
  durationLabelAr: 'يوم واحد (٨ ساعات)',
  price: 150,
  salePrice: '',
  currency: 'USD',
  maxGuests: 12,
  status: 'PUBLISHED',
  isFeatured: false,
  isDemoAvailability: true,
  meetingPointEn: '',
  meetingPointAr: '',
  includedEnText: '',
  includedArText: '',
  excludedEnText: '',
  excludedArText: '',
  itinerary: [{ dayNumber: 1, titleEn: '', titleAr: '', descriptionEn: '', descriptionAr: '', mealsEn: '', mealsAr: '' }],
};

export default function AdminTourFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { notify } = useToast();

  const [form, setForm] = useState(EMPTY_TOUR);
  const [destinations, setDestinations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [galleryUrl, setGalleryUrl] = useState('');
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const galleryInputRef = useRef(null);

  useEffect(() => {
    const requests = [api.get('/admin/destinations'), api.get('/admin/categories')];
    if (isEdit) requests.push(api.get(`/admin/tours/${id}`));

    Promise.all(requests)
      .then(([dRes, cRes, tRes]) => {
        setDestinations(dRes.destinations || []);
        setCategories(cRes.categories || []);
        if (tRes?.tour) {
          const t = tRes.tour;
          setForm({
            ...EMPTY_TOUR,
            ...t,
            salePrice: t.salePrice ?? '',
            images: Array.isArray(t.images)
              ? t.images.map((img, i) => ({
                  url: img.url,
                  altEn: img.altEn || '',
                  altAr: img.altAr || '',
                  sortOrder: img.sortOrder ?? i,
                }))
              : [],
            includedEnText: (t.includedEn || []).join('\n'),
            includedArText: (t.includedAr || []).join('\n'),
            excludedEnText: (t.excludedEn || []).join('\n'),
            excludedArText: (t.excludedAr || []).join('\n'),
            itinerary: t.itinerary?.length ? t.itinerary : EMPTY_TOUR.itinerary,
          });
        } else {
          setForm((prev) => ({
            ...prev,
            destinationId: dRes.destinations?.[0]?.id || '',
            categoryId: cRes.categories?.[0]?.id || '',
          }));
        }
      })
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [id, isEdit, notify]);

  const lines = (text) =>
    String(text || '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        titleEn: form.titleEn,
        titleAr: form.titleAr,
        slug: form.slug || undefined,
        destinationId: form.destinationId,
        categoryId: form.categoryId,
        shortDescEn: form.shortDescEn,
        shortDescAr: form.shortDescAr,
        fullDescEn: form.fullDescEn,
        fullDescAr: form.fullDescAr,
        featuredImage: form.featuredImage,
        durationDays: Number(form.durationDays),
        durationLabelEn: form.durationLabelEn,
        durationLabelAr: form.durationLabelAr,
        price: Number(form.price),
        salePrice: form.salePrice === '' ? null : Number(form.salePrice),
        currency: form.currency,
        maxGuests: Number(form.maxGuests),
        status: form.status,
        isFeatured: Boolean(form.isFeatured),
        isDemoAvailability: Boolean(form.isDemoAvailability),
        meetingPointEn: form.meetingPointEn,
        meetingPointAr: form.meetingPointAr,
        includedEn: lines(form.includedEnText),
        includedAr: lines(form.includedArText),
        excludedEn: lines(form.excludedEnText),
        excludedAr: lines(form.excludedArText),
        images: (form.images || [])
          .filter((img) => img.url && img.url.trim())
          .map((img, idx) => ({
            url: img.url.trim(),
            altEn: img.altEn || null,
            altAr: img.altAr || null,
            sortOrder: idx,
          })),
        itinerary: form.itinerary.filter((s) => s.titleEn.trim()),
      };

      if (isEdit) {
        await api.put(`/admin/tours/${id}`, payload);
        notify('Tour updated successfully.', 'success');
      } else {
        await api.post('/admin/tours', payload);
        notify('Tour created successfully.', 'success');
      }
      navigate('/admin/tours');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const addGalleryByUrl = () => {
    const trimmed = galleryUrl.trim();
    if (!trimmed) return;
    try {
      new URL(trimmed);
    } catch {
      notify('Please enter a valid image URL (https://...).', 'error');
      return;
    }
    setForm((prev) => ({
      ...prev,
      images: [
        ...(prev.images || []),
        { url: trimmed, altEn: prev.titleEn || '', altAr: prev.titleAr || '', sortOrder: (prev.images || []).length },
      ],
    }));
    setGalleryUrl('');
  };

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadingGallery(true);
    try {
      const uploaded = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append('image', file);
        fd.append('folder', 'tours');
        const res = await api.upload('/admin/uploads', fd);
        uploaded.push({
          url: res.url,
          altEn: form.titleEn || '',
          altAr: form.titleAr || '',
        });
      }
      setForm((prev) => ({
        ...prev,
        images: [...(prev.images || []), ...uploaded].map((img, idx) => ({ ...img, sortOrder: idx })),
      }));
      notify(`${uploaded.length} gallery image(s) uploaded.`, 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setUploadingGallery(false);
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  const removeGalleryImage = (idx) => {
    setForm((prev) => ({
      ...prev,
      images: (prev.images || []).filter((_, i) => i !== idx).map((img, i) => ({ ...img, sortOrder: i })),
    }));
  };

  const moveGalleryImage = (idx, dir) => {
    setForm((prev) => {
      const arr = [...(prev.images || [])];
      const target = idx + dir;
      if (target < 0 || target >= arr.length) return prev;
      [arr[idx], arr[target]] = [arr[target], arr[idx]];
      return { ...prev, images: arr.map((img, i) => ({ ...img, sortOrder: i })) };
    });
  };

  const updateGalleryAlt = (idx, field, val) => {
    setForm((prev) => {
      const arr = [...(prev.images || [])];
      arr[idx] = { ...arr[idx], [field]: val };
      return { ...prev, images: arr };
    });
  };

  const updateItinerary = (idx, field, val) => {
    const next = [...form.itinerary];
    next[idx] = { ...next[idx], [field]: val };
    setForm({ ...form, itinerary: next });
  };

  if (loading) return <LoadingState />;

  return (
    <div>
      <SeoHead title={`${isEdit ? 'Edit Tour' : 'Create Tour'} | Sawahel Masr Admin`} />
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0">{isEdit ? 'Edit Tour' : 'Create New Tour'}</h1>
        <Link to="/admin/tours" className="btn btn-outline-secondary btn-sm">Back to Tours</Link>
      </div>

      <form onSubmit={handleSubmit} className="d-flex flex-column gap-4">
        <div className="sm-admin-card">
          <h2 className="h6 fw-bold mb-3">Basic Information (Bilingual)</h2>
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
              <label className="form-label small fw-semibold">Destination *</label>
              <select required className="form-select" value={form.destinationId} onChange={(e) => setForm({ ...form, destinationId: e.target.value })}>
                {destinations.map((d) => <option key={d.id} value={d.id}>{d.nameEn}</option>)}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Category *</label>
              <select required className="form-select" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.nameEn}</option>)}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Status</label>
              <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Short Description (EN) *</label>
              <textarea required rows={2} className="form-control" value={form.shortDescEn} onChange={(e) => setForm({ ...form, shortDescEn: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Short Description (AR) *</label>
              <textarea required dir="rtl" rows={2} className="form-control" value={form.shortDescAr} onChange={(e) => setForm({ ...form, shortDescAr: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Full Description (EN) *</label>
              <textarea required rows={4} className="form-control" value={form.fullDescEn} onChange={(e) => setForm({ ...form, fullDescEn: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Full Description (AR) *</label>
              <textarea required dir="rtl" rows={4} className="form-control" value={form.fullDescAr} onChange={(e) => setForm({ ...form, fullDescAr: e.target.value })} />
            </div>
          </div>
        </div>

        <div className="sm-admin-card">
          <h2 className="h6 fw-bold mb-3">Pricing, Duration & Image</h2>
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Regular Price *</label>
              <input required type="number" step="0.01" className="form-control" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Sale Price (optional)</label>
              <input type="number" step="0.01" className="form-control" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Duration Days *</label>
              <input required type="number" min={1} className="form-control" value={form.durationDays} onChange={(e) => setForm({ ...form, durationDays: e.target.value })} />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Max Guests *</label>
              <input required type="number" min={1} className="form-control" value={form.maxGuests} onChange={(e) => setForm({ ...form, maxGuests: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Duration Label (EN)</label>
              <input required className="form-control" value={form.durationLabelEn} onChange={(e) => setForm({ ...form, durationLabelEn: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Duration Label (AR)</label>
              <input required dir="rtl" className="form-control" value={form.durationLabelAr} onChange={(e) => setForm({ ...form, durationLabelAr: e.target.value })} />
            </div>
            <div className="col-12">
              <ImageUploader
                value={form.featuredImage}
                onChange={(url) => setForm({ ...form, featuredImage: url })}
                folder="tours"
                label="Featured Tour Image *"
              />
            </div>
            <div className="col-12 d-flex gap-4">
              <div className="form-check">
                <input id="featuredCheck" type="checkbox" className="form-check-input" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
                <label htmlFor="featuredCheck" className="form-check-label small fw-semibold">Feature on Homepage</label>
              </div>
              <div className="form-check">
                <input id="demoCheck" type="checkbox" className="form-check-input" checked={form.isDemoAvailability} onChange={(e) => setForm({ ...form, isDemoAvailability: e.target.checked })} />
                <label htmlFor="demoCheck" className="form-check-label small">Show Demo Availability Notice</label>
              </div>
            </div>
          </div>
        </div>

        <div className="sm-admin-card">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h2 className="h6 fw-bold mb-0">Tour Gallery ({(form.images || []).length} images)</h2>
              <p className="text-muted small mb-0">Add multiple photos by URL or upload via Vercel Blob. Shown in the Tour Details gallery.</p>
            </div>
            <div>
              <input
                ref={galleryInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="d-none"
                onChange={handleGalleryUpload}
              />
              <button
                type="button"
                className="btn btn-sm btn-outline-dark rounded-pill px-3"
                disabled={uploadingGallery}
                onClick={() => galleryInputRef.current?.click()}
              >
                <i className="bi bi-cloud-upload me-1" />
                {uploadingGallery ? 'Uploading...' : 'Upload Images'}
              </button>
            </div>
          </div>

          <div className="d-flex gap-2 mb-3">
            <input
              type="url"
              className="form-control form-control-sm"
              placeholder="Paste image URL (https://...) and click Add"
              value={galleryUrl}
              onChange={(e) => setGalleryUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addGalleryByUrl();
                }
              }}
            />
            <button type="button" className="btn btn-sm btn-dark px-3 text-nowrap" onClick={addGalleryByUrl}>
              + Add Photo
            </button>
          </div>

          {(form.images || []).length === 0 ? (
            <div className="border rounded-3 p-4 text-center text-muted small" style={{ backgroundColor: 'var(--color-background)' }}>
              <i className="bi bi-images fs-3 d-block mb-2" style={{ color: 'var(--color-gold)' }} />
              No gallery images yet. Add URLs above or upload images.
            </div>
          ) : (
            <div className="row g-3">
              {(form.images || []).map((img, idx) => (
                <div key={`${img.url}-${idx}`} className="col-md-6 col-lg-4">
                  <div className="border rounded-3 overflow-hidden h-100 d-flex flex-column bg-white">
                    <div className="position-relative" style={{ aspectRatio: '16 / 10', backgroundColor: 'var(--color-background)' }}>
                      <img src={img.url} alt={img.altEn || `Gallery ${idx + 1}`} className="w-100 h-100 object-fit-cover" />
                      <span className="badge position-absolute top-0 start-0 m-2" style={{ backgroundColor: 'var(--color-primary)' }}>
                        #{idx + 1}
                      </span>
                      <div className="position-absolute top-0 end-0 m-2 d-flex gap-1">
                        <button
                          type="button"
                          className="btn btn-sm btn-light py-0 px-2 border"
                          disabled={idx === 0}
                          onClick={() => moveGalleryImage(idx, -1)}
                          title="Move earlier"
                        >
                          <i className="bi bi-arrow-left" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-light py-0 px-2 border"
                          disabled={idx === form.images.length - 1}
                          onClick={() => moveGalleryImage(idx, 1)}
                          title="Move later"
                        >
                          <i className="bi bi-arrow-right" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger py-0 px-2"
                          onClick={() => removeGalleryImage(idx)}
                          title="Remove photo"
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </div>
                    </div>
                    <div className="p-2 d-flex flex-column gap-1">
                      <input
                        className="form-control form-control-sm"
                        placeholder="Alt text (EN)"
                        value={img.altEn || ''}
                        onChange={(e) => updateGalleryAlt(idx, 'altEn', e.target.value)}
                      />
                      <input
                        dir="rtl"
                        className="form-control form-control-sm"
                        placeholder="وصف الصورة (AR)"
                        value={img.altAr || ''}
                        onChange={(e) => updateGalleryAlt(idx, 'altAr', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="sm-admin-card">
          <h2 className="h6 fw-bold mb-3">Included & Excluded (One per line)</h2>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Included (EN)</label>
              <textarea rows={3} className="form-control" value={form.includedEnText} onChange={(e) => setForm({ ...form, includedEnText: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Included (AR)</label>
              <textarea dir="rtl" rows={3} className="form-control" value={form.includedArText} onChange={(e) => setForm({ ...form, includedArText: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Excluded (EN)</label>
              <textarea rows={3} className="form-control" value={form.excludedEnText} onChange={(e) => setForm({ ...form, excludedEnText: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Excluded (AR)</label>
              <textarea dir="rtl" rows={3} className="form-control" value={form.excludedArText} onChange={(e) => setForm({ ...form, excludedArText: e.target.value })} />
            </div>
          </div>
        </div>

        <div className="sm-admin-card">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h6 fw-bold mb-0">Itinerary Steps</h2>
            <button
              type="button"
              className="btn btn-sm btn-outline-dark"
              onClick={() =>
                setForm({
                  ...form,
                  itinerary: [
                    ...form.itinerary,
                    { dayNumber: form.itinerary.length + 1, titleEn: '', titleAr: '', descriptionEn: '', descriptionAr: '', mealsEn: '', mealsAr: '' },
                  ],
                })
              }
            >
              + Add Day
            </button>
          </div>
          {form.itinerary.map((step, idx) => (
            <div key={idx} className="border rounded p-3 mb-2 bg-light">
              <div className="row g-2">
                <div className="col-md-2">
                  <input type="number" min={1} className="form-control form-control-sm" value={step.dayNumber} onChange={(e) => updateItinerary(idx, 'dayNumber', Number(e.target.value))} />
                </div>
                <div className="col-md-5">
                  <input placeholder="Day Title (EN)" className="form-control form-control-sm" value={step.titleEn} onChange={(e) => updateItinerary(idx, 'titleEn', e.target.value)} />
                </div>
                <div className="col-md-5">
                  <input dir="rtl" placeholder="عنوان اليوم (AR)" className="form-control form-control-sm" value={step.titleAr} onChange={(e) => updateItinerary(idx, 'titleAr', e.target.value)} />
                </div>
                <div className="col-md-6">
                  <textarea rows={2} placeholder="Description (EN)" className="form-control form-control-sm" value={step.descriptionEn} onChange={(e) => updateItinerary(idx, 'descriptionEn', e.target.value)} />
                </div>
                <div className="col-md-6">
                  <textarea dir="rtl" rows={2} placeholder="الوصف (AR)" className="form-control form-control-sm" value={step.descriptionAr} onChange={(e) => updateItinerary(idx, 'descriptionAr', e.target.value)} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="d-flex justify-content-end gap-2">
          <Link to="/admin/tours" className="btn btn-outline-secondary">Cancel</Link>
          <button type="submit" className="btn-sm-primary px-4" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Tour'}
          </button>
        </div>
      </form>
    </div>
  );
}
