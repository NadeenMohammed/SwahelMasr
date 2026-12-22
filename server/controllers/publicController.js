import prisma from '../utils/prisma.js';
import {
  bookingCreateSchema,
  contactSchema,
  newsletterSchema,
  reviewCreateSchema,
} from '../utils/validators.js';
import {
  generateBookingRef,
  serializeBooking,
  serializeTour,
} from '../utils/helpers.js';
import {
  sendBookingNotifications,
  sendContactNotification,
} from '../services/emailService.js';

export async function getSettings(_req, res, next) {
  try {
    const settings = await prisma.websiteSettings.findUnique({ where: { id: 1 } });
    return res.json({
      settings: settings || {
        siteNameEn: 'Sawahel Masr',
        siteNameAr: 'سواحل مصر',
        taglineEn: "Curated Journeys Across Egypt's Coasts & Wonders",
        taglineAr: 'رحلات استثنائية عبر سواحل مصر ومعالمها الخالدة',
        email: 'bookings@sawahelmasr.com',
        phone: '+20 2 0000 0000',
        whatsapp: '+201000000000',
        addressEn: 'Zamalek, Cairo, Egypt',
        addressAr: 'الزمالك، القاهرة، مصر',
        defaultCurrency: 'USD',
        seoTitleEn: 'Sawahel Masr | سواحل مصر — Premium Egyptian Travel Agency',
        seoTitleAr: 'سواحل مصر | Sawahel Masr — وكالة سفر مصرية فاخرة',
        copyrightEn: '© 2026 Sawahel Masr. All rights reserved.',
        copyrightAr: '© 2026 سواحل مصر. جميع الحقوق محفوظة.',
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getHomeData(_req, res, next) {
  try {
    const [
      settings,
      featuredDestinations,
      featuredTours,
      offerTours,
      categories,
      reviews,
      blogPosts,
      stats,
    ] = await Promise.all([
      prisma.websiteSettings.findUnique({ where: { id: 1 } }),
      prisma.destination.findMany({
        where: { isFeatured: true },
        orderBy: [{ sortOrder: 'asc' }, { nameEn: 'asc' }],
        take: 6,
        include: { _count: { select: { tours: { where: { status: 'PUBLISHED' } } } } },
      }),
      prisma.tour.findMany({
        where: { status: 'PUBLISHED', isFeatured: true },
        orderBy: { createdAt: 'desc' },
        take: 6,
        include: { destination: true, category: true },
      }),
      prisma.tour.findMany({
        where: { status: 'PUBLISHED', salePrice: { not: null } },
        orderBy: { updatedAt: 'desc' },
        take: 3,
        include: { destination: true, category: true },
      }),
      prisma.tourCategory.findMany({
        orderBy: [{ sortOrder: 'asc' }, { nameEn: 'asc' }],
        include: { _count: { select: { tours: { where: { status: 'PUBLISHED' } } } } },
      }),
      prisma.review.findMany({
        where: { status: 'APPROVED', isFeatured: true },
        orderBy: { createdAt: 'desc' },
        take: 6,
        include: { tour: { select: { titleEn: true, titleAr: true, slug: true } } },
      }),
      prisma.blogPost.findMany({
        where: { isPublished: true },
        orderBy: [{ isFeatured: 'desc' }, { publishedAt: 'desc' }],
        take: 3,
        select: {
          id: true,
          slug: true,
          titleEn: true,
          titleAr: true,
          excerptEn: true,
          excerptAr: true,
          featuredImage: true,
          categoryEn: true,
          categoryAr: true,
          authorName: true,
          readTimeMin: true,
          publishedAt: true,
        },
      }),
      Promise.all([
        prisma.tour.count({ where: { status: 'PUBLISHED' } }),
        prisma.destination.count(),
        prisma.tourCategory.count(),
      ]),
    ]);

    return res.json({
      settings,
      featuredDestinations,
      featuredTours: featuredTours.map(serializeTour),
      offerTours: offerTours.map(serializeTour),
      categories,
      reviews,
      blogPosts,
      counts: {
        tours: stats[0],
        destinations: stats[1],
        categories: stats[2],
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getDestinations(_req, res, next) {
  try {
    const destinations = await prisma.destination.findMany({
      orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }, { nameEn: 'asc' }],
      include: {
        _count: { select: { tours: { where: { status: 'PUBLISHED' } } } },
      },
    });
    return res.json({ destinations });
  } catch (err) {
    return next(err);
  }
}

export async function getDestinationBySlug(req, res, next) {
  try {
    const destination = await prisma.destination.findUnique({
      where: { slug: req.params.slug },
      include: {
        tours: {
          where: { status: 'PUBLISHED' },
          orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
          include: { category: true, destination: true },
        },
      },
    });
    if (!destination) {
      return res.status(404).json({ error: 'Destination not found.' });
    }
    return res.json({
      destination: {
        ...destination,
        tours: destination.tours.map(serializeTour),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getCategories(_req, res, next) {
  try {
    const categories = await prisma.tourCategory.findMany({
      orderBy: [{ sortOrder: 'asc' }, { nameEn: 'asc' }],
      include: { _count: { select: { tours: { where: { status: 'PUBLISHED' } } } } },
    });
    return res.json({ categories });
  } catch (err) {
    return next(err);
  }
}

export async function getTours(req, res, next) {
  try {
    const {
      q,
      destination,
      category,
      minPrice,
      maxPrice,
      minDays,
      maxDays,
      featured,
      offers,
      sort = 'featured',
    } = req.query;

    const where = { status: 'PUBLISHED' };

    if (q && String(q).trim()) {
      const search = String(q).trim();
      where.OR = [
        { titleEn: { contains: search } },
        { titleAr: { contains: search } },
        { shortDescEn: { contains: search } },
        { shortDescAr: { contains: search } },
        { destination: { nameEn: { contains: search } } },
        { destination: { nameAr: { contains: search } } },
      ];
    }

    if (destination) {
      where.destination = { slug: String(destination) };
    }

    if (category) {
      where.category = { slug: String(category) };
    }

    if (featured === 'true') {
      where.isFeatured = true;
    }

    if (offers === 'true') {
      where.salePrice = { not: null };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined && minPrice !== '') where.price.gte = Number(minPrice);
      if (maxPrice !== undefined && maxPrice !== '') where.price.lte = Number(maxPrice);
    }

    if (minDays !== undefined || maxDays !== undefined) {
      where.durationDays = {};
      if (minDays !== undefined && minDays !== '') where.durationDays.gte = Number(minDays);
      if (maxDays !== undefined && maxDays !== '') where.durationDays.lte = Number(maxDays);
    }

    let orderBy = [{ isFeatured: 'desc' }, { createdAt: 'desc' }];
    if (sort === 'price_asc') orderBy = [{ price: 'asc' }];
    else if (sort === 'price_desc') orderBy = [{ price: 'desc' }];
    else if (sort === 'duration_asc') orderBy = [{ durationDays: 'asc' }];
    else if (sort === 'duration_desc') orderBy = [{ durationDays: 'desc' }];
    else if (sort === 'newest') orderBy = [{ createdAt: 'desc' }];

    const tours = await prisma.tour.findMany({
      where,
      orderBy,
      include: { destination: true, category: true },
    });

    return res.json({ tours: tours.map(serializeTour), total: tours.length });
  } catch (err) {
    return next(err);
  }
}

export async function getTourBySlug(req, res, next) {
  try {
    const tour = await prisma.tour.findUnique({
      where: { slug: req.params.slug },
      include: {
        destination: true,
        category: true,
        images: { orderBy: { sortOrder: 'asc' } },
        itinerary: { orderBy: { dayNumber: 'asc' } },
        reviews: {
          where: { status: 'APPROVED' },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!tour || tour.status !== 'PUBLISHED') {
      return res.status(404).json({ error: 'Tour not found.' });
    }

    const relatedTours = await prisma.tour.findMany({
      where: {
        status: 'PUBLISHED',
        id: { not: tour.id },
        OR: [{ destinationId: tour.destinationId }, { categoryId: tour.categoryId }],
      },
      take: 3,
      include: { destination: true, category: true },
    });

    return res.json({
      tour: serializeTour(tour),
      relatedTours: relatedTours.map(serializeTour),
    });
  } catch (err) {
    return next(err);
  }
}

export async function createBookingRequest(req, res, next) {
  try {
    const data = bookingCreateSchema.parse(req.body);

    const tour = await prisma.tour.findUnique({
      where: { id: data.tourId },
      include: { destination: true },
    });

    if (!tour || tour.status !== 'PUBLISHED') {
      return res.status(404).json({ error: 'Selected tour is no longer available.' });
    }

    const totalGuests = data.adults + data.children;
    if (totalGuests > tour.maxGuests) {
      return res.status(400).json({
        error: `This tour allows a maximum of ${tour.maxGuests} guests per booking request.`,
      });
    }

    const travelDate = new Date(data.travelDate);
    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);
    if (travelDate < todayStart) {
      return res.status(400).json({ error: 'Preferred travel date must be today or later.' });
    }

    const effectiveUnitPrice = Number(tour.salePrice ?? tour.price);
    const childRatio = Number(tour.childPriceRatio ?? 0.5);
    const totalPrice =
      Math.round((data.adults * effectiveUnitPrice + data.children * effectiveUnitPrice * childRatio) * 100) /
      100;

    // Generate unique booking ref
    let bookingRef = generateBookingRef();
    const existingRef = await prisma.booking.findUnique({ where: { bookingRef } });
    if (existingRef) {
      bookingRef = generateBookingRef();
    }

    const booking = await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.upsert({
        where: { email: data.customerEmail.toLowerCase() },
        update: {
          fullName: data.customerName,
          phone: data.customerPhone,
          country: data.customerCountry,
        },
        create: {
          fullName: data.customerName,
          email: data.customerEmail.toLowerCase(),
          phone: data.customerPhone,
          country: data.customerCountry,
        },
      });

      return tx.booking.create({
        data: {
          bookingRef,
          tourId: tour.id,
          customerId: customer.id,
          customerName: data.customerName,
          customerEmail: data.customerEmail.toLowerCase(),
          customerPhone: data.customerPhone,
          customerCountry: data.customerCountry,
          adults: data.adults,
          children: data.children,
          travelDate,
          unitPrice: effectiveUnitPrice,
          totalPrice,
          currency: tour.currency,
          specialRequests: data.specialRequests || null,
          language: data.language,
          status: 'PENDING',
        },
        include: {
          tour: { select: { id: true, slug: true, titleEn: true, titleAr: true, featuredImage: true, durationLabelEn: true, durationLabelAr: true } },
        },
      });
    });

    // Fire email notifications without failing the booking if SMTP isn't set
    const emailResult = await sendBookingNotifications(booking, tour).catch((e) => {
      console.error('[Email Service] Error sending booking notifications:', e.message);
      return { sent: false, reason: 'SMTP_ERROR' };
    });

    return res.status(201).json({
      booking: serializeBooking(booking),
      emailSent: emailResult.sent,
      message:
        data.language === 'ar'
          ? 'تم استلام طلب الحجز بنجاح. سيتواصل معك فريق سواحل مصر قريباً.'
          : 'Booking request submitted successfully. Our Sawahel Masr team will contact you shortly.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function getBookingByRef(req, res, next) {
  try {
    const booking = await prisma.booking.findUnique({
      where: { bookingRef: req.params.ref.toUpperCase() },
      select: {
        bookingRef: true,
        customerName: true,
        adults: true,
        children: true,
        travelDate: true,
        unitPrice: true,
        totalPrice: true,
        currency: true,
        status: true,
        createdAt: true,
        tour: {
          select: {
            slug: true,
            titleEn: true,
            titleAr: true,
            featuredImage: true,
            durationLabelEn: true,
            durationLabelAr: true,
            destination: { select: { nameEn: true, nameAr: true } },
          },
        },
      },
    });

    if (!booking) {
      return res.status(404).json({ error: 'Booking reference not found.' });
    }

    return res.json({ booking: serializeBooking(booking) });
  } catch (err) {
    return next(err);
  }
}

export async function submitReview(req, res, next) {
  try {
    const data = reviewCreateSchema.parse(req.body);
    const tour = await prisma.tour.findUnique({ where: { id: data.tourId } });
    if (!tour) return res.status(404).json({ error: 'Tour not found.' });

    const review = await prisma.review.create({
      data: {
        ...data,
        status: 'PENDING',
        isFeatured: false,
      },
    });

    return res.status(201).json({
      review,
      message: 'Thank you! Your review has been submitted and is awaiting moderation.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function submitContact(req, res, next) {
  try {
    const data = contactSchema.parse(req.body);
    const contact = await prisma.contactMessage.create({ data });

    await sendContactNotification(contact).catch((e) => {
      console.error('[Email Service] Contact email failed:', e.message);
    });

    return res.status(201).json({
      id: contact.id,
      message: 'Thank you for reaching out to Sawahel Masr. We will reply shortly.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function submitTripInquiry(req, res, next) {
  try {
    const {
      fullName,
      email,
      phone,
      destination = 'Not specified',
      tourType = 'Not specified',
      travelDate = 'Flexible',
      travelers = 1,
      budgetRange = 'Flexible',
      additionalRequirements = '',
      language = 'en',
    } = req.body || {};

    if (!fullName || String(fullName).trim().length < 2) {
      return res.status(400).json({ error: 'Full name is required.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ error: 'A valid email address is required.' });
    }
    if (!phone || String(phone).trim().length < 6) {
      return res.status(400).json({ error: 'Phone or WhatsApp number is required.' });
    }

    const formattedMessage = [
      `Travel Inquiry — Sawahel Masr`,
      `Preferred Destination: ${String(destination).trim()}`,
      `Tour Type: ${String(tourType).trim()}`,
      `Preferred Travel Date: ${String(travelDate).trim()}`,
      `Number of Travelers: ${Number(travelers) || 1}`,
      `Budget Range: ${String(budgetRange).trim()}`,
      `Additional Requirements: ${String(additionalRequirements || 'None').trim()}`,
    ].join('\n');

    const inquiry = await prisma.contactMessage.create({
      data: {
        fullName: String(fullName).trim().slice(0, 120),
        email: String(email).trim().toLowerCase().slice(0, 180),
        phone: String(phone).trim().slice(0, 40),
        subject: `[Trip Inquiry] ${String(destination).trim()} • ${String(tourType).trim()}`.slice(0, 160),
        message: formattedMessage,
      },
    });

    await sendContactNotification(inquiry).catch((e) => {
      console.error('[Email Service] Trip inquiry email failed:', e.message);
    });

    return res.status(201).json({
      id: inquiry.id,
      message:
        language === 'ar'
          ? 'تم استلام طلب تخطيط رحلتك بنجاح. سيتواصل معك فريق سواحل مصر قريباً.'
          : 'Your custom trip inquiry has been received. Our Sawahel Masr specialists will contact you shortly.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function subscribeNewsletter(req, res, next) {
  try {
    const data = newsletterSchema.parse(req.body);
    await prisma.newsletterSubscriber.upsert({
      where: { email: data.email.toLowerCase() },
      update: { isActive: true, language: data.language },
      create: { email: data.email.toLowerCase(), language: data.language },
    });

    return res.status(201).json({
      message:
        data.language === 'ar'
          ? 'تم الاشتراك بنجاح في نشرة سواحل مصر.'
          : 'You are subscribed to the Sawahel Masr travel journal.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function getFaqs(_req, res, next) {
  try {
    const faqs = await prisma.fAQ.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return res.json({ faqs });
  } catch (err) {
    return next(err);
  }
}

export async function getBlogPosts(_req, res, next) {
  try {
    const posts = await prisma.blogPost.findMany({
      where: { isPublished: true },
      orderBy: [{ isFeatured: 'desc' }, { publishedAt: 'desc' }],
    });
    return res.json({ posts });
  } catch (err) {
    return next(err);
  }
}

export async function getBlogPostBySlug(req, res, next) {
  try {
    const post = await prisma.blogPost.findUnique({
      where: { slug: req.params.slug },
    });
    if (!post || !post.isPublished) {
      return res.status(404).json({ error: 'Article not found.' });
    }
    const related = await prisma.blogPost.findMany({
      where: { isPublished: true, id: { not: post.id } },
      orderBy: { publishedAt: 'desc' },
      take: 3,
      select: {
        id: true,
        slug: true,
        titleEn: true,
        titleAr: true,
        excerptEn: true,
        excerptAr: true,
        featuredImage: true,
        publishedAt: true,
        readTimeMin: true,
      },
    });
    return res.json({ post, related });
  } catch (err) {
    return next(err);
  }
}

export async function getMediaById(req, res, next) {
  try {
    const media = await prisma.uploadedImage.findUnique({
      where: { id: req.params.id },
      select: { mimeType: true, data: true, filename: true },
    });
    if (!media) {
      return res.status(404).json({ error: 'Image not found.' });
    }
    res.setHeader('Content-Type', media.mimeType || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    return res.send(Buffer.from(media.data));
  } catch (err) {
    return next(err);
  }
}
