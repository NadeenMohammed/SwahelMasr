import nodemailer from 'nodemailer';
import { escapeHtml } from '../utils/helpers.js';

function isEmailConfigured() {
  return Boolean(
    process.env.EMAIL_HOST &&
      process.env.EMAIL_USER &&
      process.env.EMAIL_PASSWORD
  );
}

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT || 587),
    secure: process.env.EMAIL_SECURE === 'true' || Number(process.env.EMAIL_PORT) === 465,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
}

function buildBookingEmailHtml({ booking, tour, isArabic, isAdmin }) {
  const dir = isArabic ? 'rtl' : 'ltr';
  const align = isArabic ? 'right' : 'left';
  const tourTitle = isArabic ? tour.titleAr : tour.titleEn;
  const formattedDate = new Date(booking.travelDate).toISOString().slice(0, 10);

  const heading = isAdmin
    ? `New Booking Request — ${escapeHtml(booking.bookingRef)}`
    : isArabic
      ? `تأكيد استلام طلب الحجز — سواحل مصر`
      : `Booking Request Received — Sawahel Masr`;

  const intro = isAdmin
    ? `A new booking request has been submitted on the Sawahel Masr website and is awaiting review in Sawahel Masr Admin.`
    : isArabic
      ? `مرحباً ${escapeHtml(booking.customerName)}، شكراً لتواصلك مع سواحل مصر. لقد استلمنا طلب الحجز الخاص بك وهو الآن قيد المراجعة من قبل فريقنا.`
      : `Dear ${escapeHtml(booking.customerName)}, thank you for choosing Sawahel Masr. We have received your booking request and our travel specialists will review and contact you shortly.`;

  const note = isAdmin
    ? `Status: ${escapeHtml(booking.status)} (Please review and confirm availability before notifying the guest.)`
    : isArabic
      ? `ملاحظة: هذا تأكيد استلام لطلب الحجز وليس تأكيداً نهائياً للحجز أو الدفع. سيتواصل معك فريق سواحل مصر لتأكيد التوافر والتفاصيل النهائية.`
      : `Note: This is an acknowledgment of your booking request, not a final confirmed reservation or payment receipt. Our team will verify availability and follow up with you directly.`;

  return `
<!DOCTYPE html>
<html dir="${dir}" lang="${isArabic ? 'ar' : 'en'}">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#F7F4EE;font-family:Segoe UI,Arial,sans-serif;color:#142334;">
  <div style="max-width:620px;margin:24px auto;background:#FFFFFF;border:1px solid #E6DEC8;">
    <div style="background:#0E2235;padding:28px 32px;text-align:${align};border-bottom:3px solid #B89352;">
      <div style="color:#E7D2A8;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin-bottom:6px;">
        SAWAHEL MASR &bull; سواحل مصر
      </div>
      <h1 style="margin:0;color:#FFFFFF;font-size:22px;font-weight:600;">${heading}</h1>
    </div>
    <div style="padding:32px;text-align:${align};line-height:1.65;">
      <p style="margin:0 0 20px;font-size:15px;">${intro}</p>
      <table style="width:100%;border-collapse:collapse;margin-bottom:22px;font-size:14px;">
        <tr>
          <td style="padding:10px 12px;background:#FAF7F1;border:1px solid #EAE2D2;font-weight:600;width:40%;">
            ${isArabic ? 'مرجع الحجز' : 'Booking Reference'}
          </td>
          <td style="padding:10px 12px;border:1px solid #EAE2D2;font-weight:700;color:#0E2235;">
            ${escapeHtml(booking.bookingRef)}
          </td>
        </tr>
        <tr>
          <td style="padding:10px 12px;background:#FAF7F1;border:1px solid #EAE2D2;font-weight:600;">
            ${isArabic ? 'الرحلة' : 'Tour'}
          </td>
          <td style="padding:10px 12px;border:1px solid #EAE2D2;">${escapeHtml(tourTitle)}</td>
        </tr>
        <tr>
          <td style="padding:10px 12px;background:#FAF7F1;border:1px solid #EAE2D2;font-weight:600;">
            ${isArabic ? 'اسم العميل' : 'Guest Name'}
          </td>
          <td style="padding:10px 12px;border:1px solid #EAE2D2;">${escapeHtml(booking.customerName)}</td>
        </tr>
        <tr>
          <td style="padding:10px 12px;background:#FAF7F1;border:1px solid #EAE2D2;font-weight:600;">
            ${isArabic ? 'البريد الإلكتروني / الهاتف' : 'Email / Phone'}
          </td>
          <td style="padding:10px 12px;border:1px solid #EAE2D2;">
            ${escapeHtml(booking.customerEmail)} &bull; ${escapeHtml(booking.customerPhone)}
          </td>
        </tr>
        <tr>
          <td style="padding:10px 12px;background:#FAF7F1;border:1px solid #EAE2D2;font-weight:600;">
            ${isArabic ? 'تاريخ السفر المفضل' : 'Preferred Travel Date'}
          </td>
          <td style="padding:10px 12px;border:1px solid #EAE2D2;">${formattedDate}</td>
        </tr>
        <tr>
          <td style="padding:10px 12px;background:#FAF7F1;border:1px solid #EAE2D2;font-weight:600;">
            ${isArabic ? 'عدد المسافرين' : 'Guests'}
          </td>
          <td style="padding:10px 12px;border:1px solid #EAE2D2;">
            ${booking.adults} ${isArabic ? 'بالغ' : 'Adult(s)'}${booking.children ? `, ${booking.children} ${isArabic ? 'طفل' : 'Child(ren)'}` : ''}
          </td>
        </tr>
        <tr>
          <td style="padding:10px 12px;background:#FAF7F1;border:1px solid #EAE2D2;font-weight:600;">
            ${isArabic ? 'إجمالي السعر التقديري' : 'Estimated Total'}
          </td>
          <td style="padding:10px 12px;border:1px solid #EAE2D2;font-weight:700;color:#8D6B30;">
            ${escapeHtml(booking.currency)} ${Number(booking.totalPrice).toFixed(2)}
          </td>
        </tr>
        <tr>
          <td style="padding:10px 12px;background:#FAF7F1;border:1px solid #EAE2D2;font-weight:600;">
            ${isArabic ? 'حالة الطلب' : 'Status'}
          </td>
          <td style="padding:10px 12px;border:1px solid #EAE2D2;">${escapeHtml(booking.status)}</td>
        </tr>
        ${booking.specialRequests ? `
        <tr>
          <td style="padding:10px 12px;background:#FAF7F1;border:1px solid #EAE2D2;font-weight:600;">
            ${isArabic ? 'طلبات إضافية' : 'Special Requests'}
          </td>
          <td style="padding:10px 12px;border:1px solid #EAE2D2;">${escapeHtml(booking.specialRequests)}</td>
        </tr>` : ''}
      </table>
      <div style="background:#FAF7F1;border-${isArabic ? 'right' : 'left'}:3px solid #B89352;padding:12px 16px;font-size:13px;color:#52606D;">
        ${note}
      </div>
    </div>
    <div style="background:#F3EFE6;padding:18px 32px;text-align:center;font-size:12px;color:#5B6774;">
      &copy; 2026 Sawahel Masr | سواحل مصر &mdash; Independent Egyptian Travel Agency
    </div>
  </div>
</body>
</html>`;
}

export async function sendBookingNotifications(booking, tour) {
  if (!isEmailConfigured()) {
    console.info(
      `[Email Service] SMTP not configured. Skipping emails for booking ${booking.bookingRef}.`
    );
    return { sent: false, reason: 'SMTP_NOT_CONFIGURED' };
  }

  const transporter = createTransporter();
  const from = process.env.EMAIL_FROM || `Sawahel Masr <${process.env.EMAIL_USER}>`;
  const adminTo = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.ADMIN_EMAIL || process.env.EMAIL_USER;
  const isArabic = booking.language === 'ar';

  const customerSubject = isArabic
    ? `تم استلام طلب الحجز ${booking.bookingRef} | سواحل مصر`
    : `Booking Request Received (${booking.bookingRef}) | Sawahel Masr`;

  const adminSubject = `[Sawahel Masr Admin] New Booking Request: ${booking.bookingRef}`;

  const results = await Promise.allSettled([
    transporter.sendMail({
      from,
      to: booking.customerEmail,
      subject: customerSubject,
      html: buildBookingEmailHtml({ booking, tour, isArabic, isAdmin: false }),
    }),
    transporter.sendMail({
      from,
      to: adminTo,
      subject: adminSubject,
      html: buildBookingEmailHtml({ booking, tour, isArabic: false, isAdmin: true }),
    }),
  ]);

  return {
    sent: results.every((r) => r.status === 'fulfilled'),
    results: results.map((r) => r.status),
  };
}

export async function sendContactNotification(contact) {
  if (!isEmailConfigured()) {
    console.info(`[Email Service] SMTP not configured. Skipping contact notification from ${contact.email}.`);
    return { sent: false, reason: 'SMTP_NOT_CONFIGURED' };
  }

  const transporter = createTransporter();
  const from = process.env.EMAIL_FROM || `Sawahel Masr <${process.env.EMAIL_USER}>`;
  const adminTo = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.ADMIN_EMAIL || process.env.EMAIL_USER;

  await transporter.sendMail({
    from,
    to: adminTo,
    replyTo: contact.email,
    subject: `[Sawahel Masr Contact] ${contact.subject}`,
    html: `
      <div style="font-family:Segoe UI,Arial,sans-serif;color:#142334;max-width:600px;">
        <h2 style="color:#0E2235;">New Contact Message — Sawahel Masr | سواحل مصر</h2>
        <p><strong>Name:</strong> ${escapeHtml(contact.fullName)}</p>
        <p><strong>Email:</strong> ${escapeHtml(contact.email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(contact.phone || 'N/A')}</p>
        <p><strong>Subject:</strong> ${escapeHtml(contact.subject)}</p>
        <p><strong>Message:</strong><br/>${escapeHtml(contact.message).replace(/\n/g, '<br/>')}</p>
      </div>
    `,
  });

  return { sent: true };
}
