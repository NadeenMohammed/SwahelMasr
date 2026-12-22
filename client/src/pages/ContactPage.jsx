import { useState } from 'react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useToast } from '../context/ToastContext';
import { SeoHead } from '../components/UiStates';

export default function ContactPage() {
  const { t, pick } = useLanguage();
  const { settings } = useSiteSettings();
  const { notify } = useToast();

  const [form, setForm] = useState({ fullName: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const whatsappClean = (settings.whatsapp || '').replace(/[^\d]/g, '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/contact', form);
      notify(res.message, 'success');
      setForm({ fullName: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead title={t('Contact Us | Sawahel Masr', 'تواصل معنا | سواحل مصر')} />
      <section className="sm-page-banner">
        <div className="container">
          <span className="sm-eyebrow" style={{ color: 'var(--color-muted)' }}>{t('Get In Touch', 'نحن هنا لمساعدتك')}</span>
          <h1 className="mb-2">{t('Contact Sawahel Masr', 'تواصل مع سواحل مصر')}</h1>
          <p className="mb-0" style={{ color: 'rgba(255,255,255,0.78)' }}>
            {t('Speak directly with our Cairo-based travel specialists to plan your Egyptian journey.', 'تحدث مباشرة مع خبراء السفر لدينا في القاهرة لتخطيط رحلتك.')}
          </p>
        </div>
      </section>

      <section className="sm-section">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-5">
              <div className="sm-panel h-100">
                <h2 className="h4 mb-4">{t('Direct Channels', 'قنوات التواصل المباشرة')}</h2>
                <div className="d-flex flex-column gap-4">
                  <div className="d-flex gap-3">
                    <i className="bi bi-geo-alt fs-4" style={{ color: 'var(--color-primary)' }} />
                    <div>
                      <div className="fw-semibold">{t('Office', 'العنوان')}</div>
                      <div className="small text-muted">{pick(settings, 'address')}</div>
                    </div>
                  </div>
                  <div className="d-flex gap-3">
                    <i className="bi bi-envelope fs-4" style={{ color: 'var(--color-primary)' }} />
                    <div>
                      <div className="fw-semibold">{t('Email', 'البريد الإلكتروني')}</div>
                      <a href={`mailto:${settings.email}`} className="small text-muted">{settings.email}</a>
                    </div>
                  </div>
                  <div className="d-flex gap-3">
                    <i className="bi bi-telephone fs-4" style={{ color: 'var(--color-primary)' }} />
                    <div>
                      <div className="fw-semibold">{t('Phone', 'الهاتف')}</div>
                      <a href={`tel:${settings.phone}`} className="small text-muted" dir="ltr">{settings.phone}</a>
                    </div>
                  </div>
                  {whatsappClean && (
                    <a
                      href={`https://wa.me/${whatsappClean}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-sm-primary w-100"
                    >
                      <i className="bi bi-whatsapp" />
                      <span>{t('Chat on WhatsApp', 'تواصل عبر واتساب')}</span>
                    </a>
                  )}
                </div>

                {settings.googleMapsEmbedUrl && (
                  <div className="mt-4 rounded overflow-hidden border">
                    <iframe
                      title="Sawahel Masr Location"
                      src={settings.googleMapsEmbedUrl}
                      width="100%"
                      height="220"
                      style={{ border: 0 }}
                      loading="lazy"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-7">
              <div className="sm-panel">
                <h2 className="h4 mb-4">{t('Send Us a Message', 'أرسل لنا رسالة')}</h2>
                <form onSubmit={handleSubmit} className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">{t('Full Name *', 'الاسم الكامل *')}</label>
                    <input required className="form-control" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">{t('Email *', 'البريد الإلكتروني *')}</label>
                    <input required type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">{t('Phone / WhatsApp', 'الهاتف / واتساب')}</label>
                    <input dir="ltr" className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">{t('Subject *', 'الموضوع *')}</label>
                    <input required className="form-control" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">{t('Message *', 'الرسالة *')}</label>
                    <textarea required rows={5} className="form-control" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                  </div>
                  <div className="col-12">
                    <button type="submit" className="btn-sm-brass px-5" disabled={submitting}>
                      {submitting ? t('Sending...', 'جاري الإرسال...') : t('Send Message', 'إرسال الرسالة')}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
