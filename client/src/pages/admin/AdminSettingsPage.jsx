import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import {
  applyThemeColors,
  DEFAULT_THEME_COLORS,
  useSiteSettings,
} from '../../context/SiteSettingsContext';
import { useToast } from '../../context/ToastContext';
import ImageUploader from '../../components/ImageUploader';
import { LoadingState, SeoHead } from '../../components/UiStates';

const COLOR_FIELDS = [
  { key: 'primary', label: 'Primary Navy', desc: 'Buttons, footer, headings, sidebar' },
  { key: 'secondary', label: 'Secondary Navy', desc: 'Darker hover & accent depth' },
  { key: 'gold', label: 'Brand Gold', desc: 'CTAs, borders, highlights, icons' },
  { key: 'goldLight', label: 'Light Gold', desc: 'Subtle accents on dark surfaces' },
  { key: 'background', label: 'Soft Background', desc: 'Cream sections & pill fills' },
  { key: 'surface', label: 'Card / Surface', desc: 'Header, cards, forms & inputs' },
  { key: 'text', label: 'Main Text', desc: 'Body copy color' },
  { key: 'muted', label: 'Muted Text', desc: 'Subtitles, captions & metadata' },
  { key: 'border', label: 'Borders', desc: 'Hairline dividers & outlines' },
];

export default function AdminSettingsPage() {
  const { notify } = useToast();
  const { setSettings, refreshSettings } = useSiteSettings();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/admin/settings')
      .then((res) => {
        const s = res.settings || {};
        setForm({
          ...s,
          themeColors: {
            ...DEFAULT_THEME_COLORS,
            logoHeightHeader: 62,
            logoHeightFooter: 88,
            ...(s.themeColors || {}),
          },
        });
      })
      .catch((err) => notify(err.message, 'error'));
  }, [notify]);

  const updateColor = (key, value) => {
    setForm((prev) => {
      const nextColors = { ...(prev.themeColors || DEFAULT_THEME_COLORS), [key]: value };
      applyThemeColors(nextColors);
      setSettings((s) => ({ ...s, themeColors: nextColors }));
      return { ...prev, themeColors: nextColors };
    });
  };

  const resetColors = () => {
    const resetObj = {
      ...DEFAULT_THEME_COLORS,
      logoHeightHeader: form?.themeColors?.logoHeightHeader || 62,
      logoHeightFooter: form?.themeColors?.logoHeightFooter || 88,
    };
    setForm((prev) => ({ ...prev, themeColors: resetObj }));
    applyThemeColors(DEFAULT_THEME_COLORS);
    setSettings((s) => ({ ...s, themeColors: resetObj }));
    notify('Palette preview reset to default. Click "Save All Settings" to persist.', 'info');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/admin/settings', form);
      await refreshSettings();
      notify('Website settings, logo, and brand colors saved!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <LoadingState />;

  return (
    <div>
      <SeoHead title="Settings | Sawahel Masr Admin" />
      <h1 className="h3 mb-4">Website Settings, Logo & Brand Colors</h1>

      <form onSubmit={handleSave} className="d-flex flex-column gap-4">
        {/* LOGO & BRAND IDENTITY */}
        <div className="sm-admin-card">
          <h2 className="h6 fw-bold mb-3">Brand Identity & Logo</h2>
          <div className="row g-3">
            <div className="col-12">
              <ImageUploader
                value={form.logoUrl || ''}
                onChange={(url) => setForm({ ...form, logoUrl: url })}
                folder="branding"
                label="Website Logo (Upload PNG/SVG/JPG or paste URL — leave empty to use the built-in emblem)"
              />
            </div>

            <div className="col-md-6">
              <div className="border rounded-3 p-3 h-100" style={{ borderColor: 'var(--color-border)' }}>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label className="form-label small fw-semibold mb-0">Header Logo Height</label>
                  <span className="badge rounded-pill bg-light text-dark border">
                    {form.themeColors?.logoHeightHeader || 62}px
                  </span>
                </div>
                <input
                  type="range"
                  className="form-range"
                  min={32}
                  max={130}
                  step={2}
                  value={Number(form.themeColors?.logoHeightHeader || 62)}
                  onChange={(e) => updateColor('logoHeightHeader', Number(e.target.value))}
                />
                {form.logoUrl && (
                  <div className="mt-2 p-2 rounded border bg-white text-center">
                    <img
                      src={form.logoUrl}
                      alt="Header logo preview"
                      style={{ height: Number(form.themeColors?.logoHeightHeader || 62), width: 'auto', objectFit: 'contain' }}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="col-md-6">
              <div className="border rounded-3 p-3 h-100" style={{ borderColor: 'var(--color-border)' }}>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label className="form-label small fw-semibold mb-0">Footer Logo Height</label>
                  <span className="badge rounded-pill bg-light text-dark border">
                    {form.themeColors?.logoHeightFooter || 88}px
                  </span>
                </div>
                <input
                  type="range"
                  className="form-range"
                  min={40}
                  max={160}
                  step={2}
                  value={Number(form.themeColors?.logoHeightFooter || 88)}
                  onChange={(e) => updateColor('logoHeightFooter', Number(e.target.value))}
                />
                {form.logoUrl && (
                  <div className="mt-2 p-2 rounded text-center" style={{ backgroundColor: 'var(--color-primary)' }}>
                    <img
                      src={form.logoUrl}
                      alt="Footer logo preview"
                      style={{ height: Number(form.themeColors?.logoHeightFooter || 88), width: 'auto', objectFit: 'contain' }}
                    />
                  </div>
                )}
              </div>
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Website Name (EN)</label>
              <input className="form-control" value={form.siteNameEn || ''} onChange={(e) => setForm({ ...form, siteNameEn: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Website Name (AR)</label>
              <input dir="rtl" className="form-control" value={form.siteNameAr || ''} onChange={(e) => setForm({ ...form, siteNameAr: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Tagline (EN)</label>
              <input className="form-control" value={form.taglineEn || ''} onChange={(e) => setForm({ ...form, taglineEn: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Tagline (AR)</label>
              <input dir="rtl" className="form-control" value={form.taglineAr || ''} onChange={(e) => setForm({ ...form, taglineAr: e.target.value })} />
            </div>
            <div className="col-12">
              <ImageUploader
                value={form.heroImageUrl || ''}
                onChange={(url) => setForm({ ...form, heroImageUrl: url })}
                folder="branding"
                label="Homepage Hero Background Image"
              />
            </div>
          </div>
        </div>

        {/* GLOBAL BRAND COLORS */}
        <div className="sm-admin-card">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <div>
              <h2 className="h6 fw-bold mb-0">Global Brand Colors</h2>
              <p className="text-muted small mb-0">
                Changes preview live across the entire website and persist in MySQL once saved.
              </p>
            </div>
            <button type="button" className="btn btn-sm btn-outline-secondary rounded-pill px-3" onClick={resetColors}>
              <i className="bi bi-arrow-counterclockwise me-1" /> Reset Default Palette
            </button>
          </div>

          <div className="row g-3">
            {COLOR_FIELDS.map((field) => {
              const val = form.themeColors?.[field.key] || DEFAULT_THEME_COLORS[field.key];
              return (
                <div key={field.key} className="col-sm-6 col-lg-4">
                  <div className="border rounded-3 p-3 h-100" style={{ borderColor: 'var(--color-border)' }}>
                    <label className="form-label small fw-semibold mb-1">{field.label}</label>
                    <div className="text-muted mb-2" style={{ fontSize: '0.73rem' }}>{field.desc}</div>
                    <div className="d-flex align-items-center gap-2">
                      <input
                        type="color"
                        className="form-control form-control-color p-1"
                        style={{ width: 46, height: 38, cursor: 'pointer' }}
                        value={/^#[0-9a-fA-F]{6}$/.test(val) ? val : DEFAULT_THEME_COLORS[field.key]}
                        onChange={(e) => updateColor(field.key, e.target.value.toUpperCase())}
                        title={`Pick ${field.label}`}
                      />
                      <input
                        type="text"
                        className="form-control form-control-sm font-monospace"
                        value={val}
                        onChange={(e) => updateColor(field.key, e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CONTACT & SOCIAL */}
        <div className="sm-admin-card">
          <h2 className="h6 fw-bold mb-3">Contact & Social Links</h2>
          <div className="row g-3">
            <div className="col-md-4"><label className="form-label small fw-semibold">Email</label><input className="form-control" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="col-md-4"><label className="form-label small fw-semibold">Phone</label><input className="form-control" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="col-md-4"><label className="form-label small fw-semibold">WhatsApp Number</label><input className="form-control" value={form.whatsapp || ''} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Address (EN)</label><input className="form-control" value={form.addressEn || ''} onChange={(e) => setForm({ ...form, addressEn: e.target.value })} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Address (AR)</label><input dir="rtl" className="form-control" value={form.addressAr || ''} onChange={(e) => setForm({ ...form, addressAr: e.target.value })} /></div>
            <div className="col-md-4"><label className="form-label small fw-semibold">Instagram URL</label><input className="form-control" value={form.instagramUrl || ''} onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })} /></div>
            <div className="col-md-4"><label className="form-label small fw-semibold">Facebook URL</label><input className="form-control" value={form.facebookUrl || ''} onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })} /></div>
            <div className="col-md-4"><label className="form-label small fw-semibold">Google Maps Embed URL</label><input className="form-control" value={form.googleMapsEmbedUrl || ''} onChange={(e) => setForm({ ...form, googleMapsEmbedUrl: e.target.value })} /></div>
          </div>
        </div>

        {/* HERO & ABOUT */}
        <div className="sm-admin-card">
          <h2 className="h6 fw-bold mb-3">Homepage Hero & About Story</h2>
          <div className="row g-3">
            <div className="col-md-6"><label className="form-label small fw-semibold">Hero Headline (EN)</label><input className="form-control" value={form.heroTitleEn || ''} onChange={(e) => setForm({ ...form, heroTitleEn: e.target.value })} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Hero Headline (AR)</label><input dir="rtl" className="form-control" value={form.heroTitleAr || ''} onChange={(e) => setForm({ ...form, heroTitleAr: e.target.value })} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">About Story (EN)</label><textarea rows={3} className="form-control" value={form.aboutStoryEn || ''} onChange={(e) => setForm({ ...form, aboutStoryEn: e.target.value })} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">About Story (AR)</label><textarea dir="rtl" rows={3} className="form-control" value={form.aboutStoryAr || ''} onChange={(e) => setForm({ ...form, aboutStoryAr: e.target.value })} /></div>
          </div>
        </div>

        {/* SEO */}
        <div className="sm-admin-card">
          <h2 className="h6 fw-bold mb-3">SEO Metadata</h2>
          <div className="row g-3">
            <div className="col-md-6"><label className="form-label small fw-semibold">SEO Title (EN)</label><input className="form-control" value={form.seoTitleEn || ''} onChange={(e) => setForm({ ...form, seoTitleEn: e.target.value })} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">SEO Title (AR)</label><input dir="rtl" className="form-control" value={form.seoTitleAr || ''} onChange={(e) => setForm({ ...form, seoTitleAr: e.target.value })} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">SEO Description (EN)</label><textarea rows={2} className="form-control" value={form.seoDescEn || ''} onChange={(e) => setForm({ ...form, seoDescEn: e.target.value })} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">SEO Description (AR)</label><textarea dir="rtl" rows={2} className="form-control" value={form.seoDescAr || ''} onChange={(e) => setForm({ ...form, seoDescAr: e.target.value })} /></div>
          </div>
        </div>

        <div className="d-flex justify-content-end">
          <button type="submit" className="btn-sm-primary px-5 py-2" disabled={saving}>
            {saving ? 'Saving...' : 'Save All Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
