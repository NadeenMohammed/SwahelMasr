import { useLanguage } from '../context/LanguageContext';
import { SeoHead } from '../components/UiStates';

const POLICIES = {
  privacy: {
    titleEn: 'Privacy Policy',
    titleAr: 'سياسة الخصوصية',
    bodyEn: [
      'Sawahel Masr respects your privacy. Personal details submitted through our booking request, contact, or newsletter forms are used strictly to coordinate your travel inquiry and provide requested updates.',
      'We do not sell or rent customer data to third parties. Contact bookings@sawahelmasr.com anytime to update or request removal of your information.',
    ],
    bodyAr: [
      'تحترم سواحل مصر خصوصية عملائها. تُستخدم البيانات المقدمة عبر نماذج طلب الحجز أو التواصل أو النشرة البريدية فقط لمتابعة طلبات السفر الخاصة بك.',
      'لا نقوم ببيع أو تأجير بيانات العملاء لأي جهة خارجية. يمكنك التواصل معنا في أي وقت لتعديل أو حذف بياناتك.',
    ],
  },
  terms: {
    titleEn: 'Terms & Conditions',
    titleAr: 'الشروط والأحكام',
    bodyEn: [
      'All itineraries, prices, and sample dates displayed on the Sawahel Masr website are subject to verification and final written confirmation by our reservations team.',
      'Independent local operators, seasonal factors, and site regulations may occasionally require itinerary adjustments to ensure guest safety and comfort.',
    ],
    bodyAr: [
      'تخضع جميع البرامج والأسعار والمواعيد المعروضة على موقع سواحل مصر للتحقق والتأكيد الكتابي النهائي من قبل فريق الحجوزات.',
      'قد تطرأ تعديلات طفيفة على بعض البرامج تبعاً للموسم أو إجراءات السلامة لضمان راحة ضيوفنا.',
    ],
  },
  booking: {
    titleEn: 'Booking Policy',
    titleAr: 'سياسة الحجز',
    bodyEn: [
      'Submitting a form on Sawahel Masr creates a booking REQUEST with a unique reference number — it does not automatically charge your card or finalize a confirmed reservation.',
      'Our specialists verify real-time guide, vehicle, and accommodation availability before sending final confirmation instructions and flexible payment options.',
    ],
    bodyAr: [
      'إرسال نموذج الحجز على موقع سواحل مصر ينشئ طلب حجز برقم مرجعي خاص ولا يقوم بخصم أي مبلغ تلقائياً.',
      'يتحقق فريقنا من التوافر الفعلي قبل إرسال التأكيد النهائي وتوضيح خيارات الدفع والإلغاء المرنة.',
    ],
  },
};

export default function PolicyPage({ type = 'privacy' }) {
  const { isAr, t } = useLanguage();
  const doc = POLICIES[type] || POLICIES.privacy;

  return (
    <>
      <SeoHead title={`${isAr ? doc.titleAr : doc.titleEn} | ${t('Sawahel Masr', 'سواحل مصر')}`} />
      <section className="sm-page-banner">
        <div className="container">
          <span className="sm-eyebrow" style={{ color: 'var(--color-muted)' }}>{t('Sawahel Masr Policies', 'سياسات سواحل مصر')}</span>
          <h1>{isAr ? doc.titleAr : doc.titleEn}</h1>
        </div>
      </section>
      <section className="sm-section">
        <div className="container" style={{ maxWidth: 820 }}>
          <div className="sm-panel">
            {(isAr ? doc.bodyAr : doc.bodyEn).map((para, i) => (
              <p key={i} className="mb-3" style={{ lineHeight: 1.9 }}>{para}</p>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
