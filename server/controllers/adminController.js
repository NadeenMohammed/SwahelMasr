import prisma from '../utils/prisma.js';
import {
  bookingUpdateSchema,
  destinationUpsertSchema,
  tourUpsertSchema,
} from '../utils/validators.js';
import {
  serializeBooking,
  serializeTour,
  slugify,
  toCsv,
} from '../utils/helpers.js';
import { deleteBlobImage, uploadImageToBlob } from '../services/storageService.js';

// ================== DASHBOARD STATS ==================
export async function getDashboardStats(_req, res, next) {
  try {
    const [
      totalTours,
      publishedTours,
      totalDestinations,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      completedBookings,
      cancelledBookings,
      totalCustomers,
      unreadMessages,
      pendingReviews,
      recentBookings,
      revenueAgg,
      allRecentForTrend,
    ] = await Promise.all([
      prisma.tour.count(),
      prisma.tour.count({ where: { status: 'PUBLISHED' } }),
      prisma.destination.count(),
      prisma.booking.count(),
      prisma.booking.count({ where: { status: 'PENDING' } }),
      prisma.booking.count({ where: { status: 'CONFIRMED' } }),
      prisma.booking.count({ where: { status: 'COMPLETED' } }),
      prisma.booking.count({ where: { status: 'CANCELLED' } }),
      prisma.customer.count(),
      prisma.contactMessage.count({ where: { isRead: false } }),
      prisma.review.count({ where: { status: 'PENDING' } }),
      prisma.booking.findMany({
        orderBy: { createdAt: 'desc' },
        take: 8,
        include: {
          tour: { select: { titleEn: true, titleAr: true, slug: true } },
        },
      }),
      prisma.booking.aggregate({
        where: { status: { in: ['CONFIRMED', 'COMPLETED'] } },
        _sum: { totalPrice: true },
      }),
      prisma.booking.findMany({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000),
          },
        },
        select: { createdAt: true, totalPrice: true, status: true },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    // Build 6-month booking trend strictly from real DB records
    const monthlyMap = new Map();
    const now = new Date();
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
      monthlyMap.set(key, {
        month: key,
        label: d.toLocaleString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' }),
        bookings: 0,
        value: 0,
      });
    }

    for (const b of allRecentForTrend) {
      const d = new Date(b.createdAt);
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
      if (monthlyMap.has(key)) {
        const entry = monthlyMap.get(key);
        entry.bookings += 1;
        if (b.status !== 'CANCELLED') {
          entry.value = Math.round((entry.value + Number(b.totalPrice)) * 100) / 100;
        }
      }
    }

    return res.json({
      stats: {
        totalTours,
        publishedTours,
        totalDestinations,
        totalBookings,
        pendingBookings,
        confirmedBookings,
        completedBookings,
        cancelledBookings,
        totalCustomers,
        unreadMessages,
        pendingReviews,
        confirmedValue: Number(revenueAgg._sum.totalPrice || 0),
      },
      bookingTrends: Array.from(monthlyMap.values()),
      recentBookings: recentBookings.map(serializeBooking),
    });
  } catch (err) {
    return next(err);
  }
}

// ================== TOURS ==================
export async function listToursAdmin(req, res, next) {
  try {
    const { q, status } = req.query;
    const where = {};
    if (status) where.status = String(status);
    if (q) {
      const search = String(q).trim();
      where.OR = [
        { titleEn: { contains: search } },
        { titleAr: { contains: search } },
        { slug: { contains: search } },
      ];
    }

    const tours = await prisma.tour.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      include: {
        destination: true,
        category: true,
        _count: { select: { bookings: true, reviews: true } },
      },
    });

    return res.json({ tours: tours.map(serializeTour) });
  } catch (err) {
    return next(err);
  }
}

export async function getTourAdmin(req, res, next) {
  try {
    const tour = await prisma.tour.findUnique({
      where: { id: req.params.id },
      include: {
        destination: true,
        category: true,
        images: { orderBy: { sortOrder: 'asc' } },
        itinerary: { orderBy: { dayNumber: 'asc' } },
      },
    });
    if (!tour) return res.status(404).json({ error: 'Tour not found.' });
    return res.json({ tour: serializeTour(tour) });
  } catch (err) {
    return next(err);
  }
}

export async function createTour(req, res, next) {
  try {
    const parsed = tourUpsertSchema.parse(req.body);
    const { images, itinerary, salePrice, slug, ...tourData } = parsed;
    const finalSlug = slug ? slugify(slug) : slugify(tourData.titleEn);

    const created = await prisma.tour.create({
      data: {
        ...tourData,
        slug: finalSlug,
        salePrice: salePrice === '' || salePrice === undefined ? null : salePrice,
        images: images?.length
          ? { create: images.map((img, idx) => ({ ...img, sortOrder: img.sortOrder ?? idx })) }
          : undefined,
        itinerary: itinerary?.length
          ? { create: itinerary }
          : undefined,
      },
      include: { destination: true, category: true, images: true, itinerary: true },
    });

    return res.status(201).json({ tour: serializeTour(created) });
  } catch (err) {
    return next(err);
  }
}

export async function updateTour(req, res, next) {
  try {
    const parsed = tourUpsertSchema.parse(req.body);
    const { images, itinerary, salePrice, slug, ...tourData } = parsed;
    const finalSlug = slug ? slugify(slug) : slugify(tourData.titleEn);

    const updated = await prisma.$transaction(async (tx) => {
      if (Array.isArray(images)) {
        await tx.tourImage.deleteMany({ where: { tourId: req.params.id } });
      }
      if (Array.isArray(itinerary)) {
        await tx.itinerary.deleteMany({ where: { tourId: req.params.id } });
      }

      return tx.tour.update({
        where: { id: req.params.id },
        data: {
          ...tourData,
          slug: finalSlug,
          salePrice: salePrice === '' || salePrice === undefined ? null : salePrice,
          images: Array.isArray(images)
            ? { create: images.map((img, idx) => ({ ...img, sortOrder: img.sortOrder ?? idx })) }
            : undefined,
          itinerary: Array.isArray(itinerary) ? { create: itinerary } : undefined,
        },
        include: {
          destination: true,
          category: true,
          images: { orderBy: { sortOrder: 'asc' } },
          itinerary: { orderBy: { dayNumber: 'asc' } },
        },
      });
    });

    return res.json({ tour: serializeTour(updated) });
  } catch (err) {
    return next(err);
  }
}

export async function deleteTour(req, res, next) {
  try {
    await prisma.tour.delete({ where: { id: req.params.id } });
    return res.json({ message: 'Tour deleted successfully.' });
  } catch (err) {
    return next(err);
  }
}

// ================== DESTINATIONS ==================
export async function listDestinationsAdmin(_req, res, next) {
  try {
    const destinations = await prisma.destination.findMany({
      orderBy: [{ sortOrder: 'asc' }, { nameEn: 'asc' }],
      include: { _count: { select: { tours: true } } },
    });
    return res.json({ destinations });
  } catch (err) {
    return next(err);
  }
}

export async function createDestination(req, res, next) {
  try {
    const data = destinationUpsertSchema.parse(req.body);
    const created = await prisma.destination.create({
      data: {
        ...data,
        slug: data.slug ? slugify(data.slug) : slugify(data.nameEn),
      },
    });
    return res.status(201).json({ destination: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateDestination(req, res, next) {
  try {
    const data = destinationUpsertSchema.parse(req.body);
    const updated = await prisma.destination.update({
      where: { id: req.params.id },
      data: {
        ...data,
        slug: data.slug ? slugify(data.slug) : slugify(data.nameEn),
      },
    });
    return res.json({ destination: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteDestination(req, res, next) {
  try {
    await prisma.destination.delete({ where: { id: req.params.id } });
    return res.json({ message: 'Destination deleted successfully.' });
  } catch (err) {
    return next(err);
  }
}

// ================== BOOKINGS ==================
export async function listBookingsAdmin(req, res, next) {
  try {
    const { q, status, fromDate, toDate } = req.query;
    const where = {};

    if (status && status !== 'ALL') where.status = String(status);
    if (q) {
      const search = String(q).trim();
      where.OR = [
        { bookingRef: { contains: search } },
        { customerName: { contains: search } },
        { customerEmail: { contains: search } },
        { customerPhone: { contains: search } },
      ];
    }
    if (fromDate || toDate) {
      where.travelDate = {};
      if (fromDate) where.travelDate.gte = new Date(String(fromDate));
      if (toDate) where.travelDate.lte = new Date(String(toDate));
    }

    const bookings = await prisma.booking.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        tour: { select: { id: true, titleEn: true, titleAr: true, slug: true, childPriceRatio: true } },
        customer: { select: { id: true, fullName: true, email: true, country: true } },
      },
    });

    return res.json({ bookings: bookings.map(serializeBooking) });
  } catch (err) {
    return next(err);
  }
}

export async function updateBookingAdmin(req, res, next) {
  try {
    const data = bookingUpdateSchema.parse(req.body);
    const existing = await prisma.booking.findUnique({
      where: { id: req.params.id },
      include: { tour: true },
    });
    if (!existing) return res.status(404).json({ error: 'Booking not found.' });

    const updatePayload = { ...data };
    if (data.travelDate) {
      updatePayload.travelDate = new Date(data.travelDate);
    }

    if (data.adults !== undefined || data.children !== undefined) {
      const adults = data.adults ?? existing.adults;
      const children = data.children ?? existing.children;
      const unit = Number(existing.unitPrice);
      const ratio = Number(existing.tour?.childPriceRatio ?? 0.5);
      updatePayload.totalPrice = Math.round((adults * unit + children * unit * ratio) * 100) / 100;
    }

    const updated = await prisma.booking.update({
      where: { id: req.params.id },
      data: updatePayload,
      include: {
        tour: { select: { id: true, titleEn: true, titleAr: true, slug: true } },
      },
    });

    return res.json({ booking: serializeBooking(updated) });
  } catch (err) {
    return next(err);
  }
}

export async function exportBookingsCsv(_req, res, next) {
  try {
    const bookings = await prisma.booking.findMany({
      orderBy: { createdAt: 'desc' },
      include: { tour: { select: { titleEn: true } } },
    });

    const csv = toCsv(
      [
        { key: 'bookingRef', label: 'Booking Reference' },
        { key: 'status', label: 'Status' },
        { key: 'tourTitle', label: 'Tour' },
        { key: 'customerName', label: 'Customer Name' },
        { key: 'customerEmail', label: 'Email' },
        { key: 'customerPhone', label: 'Phone / WhatsApp' },
        { key: 'customerCountry', label: 'Country' },
        { key: 'travelDate', label: 'Travel Date' },
        { key: 'adults', label: 'Adults' },
        { key: 'children', label: 'Children' },
        { key: 'currency', label: 'Currency' },
        { key: 'totalPrice', label: 'Total Price' },
        { key: 'specialRequests', label: 'Special Requests' },
        { key: 'internalNotes', label: 'Internal Notes' },
        { key: 'createdAt', label: 'Submitted At' },
      ],
      bookings.map((b) => ({
        bookingRef: b.bookingRef,
        status: b.status,
        tourTitle: b.tour?.titleEn || '',
        customerName: b.customerName,
        customerEmail: b.customerEmail,
        customerPhone: b.customerPhone,
        customerCountry: b.customerCountry,
        travelDate: new Date(b.travelDate).toISOString().slice(0, 10),
        adults: b.adults,
        children: b.children,
        currency: b.currency,
        totalPrice: Number(b.totalPrice).toFixed(2),
        specialRequests: b.specialRequests || '',
        internalNotes: b.internalNotes || '',
        createdAt: new Date(b.createdAt).toISOString(),
      }))
    );

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="sawahel-masr-bookings.csv"');
    return res.send(csv);
  } catch (err) {
    return next(err);
  }
}

// ================== CUSTOMERS ==================
export async function listCustomersAdmin(req, res, next) {
  try {
    const q = req.query.q ? String(req.query.q).trim() : '';
    const where = q
      ? {
          OR: [
            { fullName: { contains: q } },
            { email: { contains: q } },
            { country: { contains: q } },
          ],
        }
      : {};

    const customers = await prisma.customer.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { bookings: true } },
        bookings: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: {
            id: true,
            bookingRef: true,
            travelDate: true,
            totalPrice: true,
            currency: true,
            status: true,
            tour: { select: { titleEn: true } },
          },
        },
      },
    });

    return res.json({
      customers: customers.map((c) => ({
        ...c,
        bookings: c.bookings.map((b) => ({ ...b, totalPrice: Number(b.totalPrice) })),
      })),
    });
  } catch (err) {
    return next(err);
  }
}

// ================== REVIEWS ==================
export async function listReviewsAdmin(_req, res, next) {
  try {
    const reviews = await prisma.review.findMany({
      orderBy: { createdAt: 'desc' },
      include: { tour: { select: { titleEn: true, titleAr: true, slug: true } } },
    });
    return res.json({ reviews });
  } catch (err) {
    return next(err);
  }
}

export async function updateReviewAdmin(req, res, next) {
  try {
    const { status, isFeatured } = req.body;
    const data = {};
    if (status && ['PENDING', 'APPROVED', 'REJECTED'].includes(status)) data.status = status;
    if (typeof isFeatured === 'boolean') data.isFeatured = isFeatured;

    const updated = await prisma.review.update({
      where: { id: req.params.id },
      data,
    });
    return res.json({ review: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteReviewAdmin(req, res, next) {
  try {
    await prisma.review.delete({ where: { id: req.params.id } });
    return res.json({ message: 'Review deleted.' });
  } catch (err) {
    return next(err);
  }
}

// ================== BLOG POSTS ==================
export async function listBlogAdmin(_req, res, next) {
  try {
    const posts = await prisma.blogPost.findMany({ orderBy: { createdAt: 'desc' } });
    return res.json({ posts });
  } catch (err) {
    return next(err);
  }
}

export async function upsertBlogPost(req, res, next) {
  try {
    const {
      id,
      titleEn,
      titleAr,
      slug,
      excerptEn,
      excerptAr,
      contentEn,
      contentAr,
      featuredImage,
      categoryEn,
      categoryAr,
      authorName,
      readTimeMin,
      isPublished,
      isFeatured,
    } = req.body;

    const payload = {
      titleEn,
      titleAr,
      slug: slug ? slugify(slug) : slugify(titleEn),
      excerptEn,
      excerptAr,
      contentEn,
      contentAr,
      featuredImage,
      categoryEn: categoryEn || 'Travel Guide',
      categoryAr: categoryAr || 'دليل السفر',
      authorName: authorName || 'Sawahel Masr Editorial',
      readTimeMin: Number(readTimeMin || 5),
      isPublished: Boolean(isPublished),
      isFeatured: Boolean(isFeatured),
    };

    const post = id
      ? await prisma.blogPost.update({ where: { id }, data: payload })
      : await prisma.blogPost.create({ data: payload });

    return res.status(id ? 200 : 201).json({ post });
  } catch (err) {
    return next(err);
  }
}

export async function deleteBlogPost(req, res, next) {
  try {
    await prisma.blogPost.delete({ where: { id: req.params.id } });
    return res.json({ message: 'Article deleted.' });
  } catch (err) {
    return next(err);
  }
}

// ================== FAQS ==================
export async function listFaqsAdmin(_req, res, next) {
  try {
    const faqs = await prisma.fAQ.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] });
    return res.json({ faqs });
  } catch (err) {
    return next(err);
  }
}

export async function upsertFaq(req, res, next) {
  try {
    const { id, categoryEn, categoryAr, questionEn, questionAr, answerEn, answerAr, sortOrder, isActive } = req.body;
    const payload = {
      categoryEn: categoryEn || 'General',
      categoryAr: categoryAr || 'عام',
      questionEn,
      questionAr,
      answerEn,
      answerAr,
      sortOrder: Number(sortOrder || 0),
      isActive: isActive !== false,
    };

    const faq = id
      ? await prisma.fAQ.update({ where: { id }, data: payload })
      : await prisma.fAQ.create({ data: payload });

    return res.status(id ? 200 : 201).json({ faq });
  } catch (err) {
    return next(err);
  }
}

export async function deleteFaq(req, res, next) {
  try {
    await prisma.fAQ.delete({ where: { id: req.params.id } });
    return res.json({ message: 'FAQ deleted.' });
  } catch (err) {
    return next(err);
  }
}

// ================== CONTACT MESSAGES ==================
export async function listMessagesAdmin(_req, res, next) {
  try {
    const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } });
    return res.json({ messages });
  } catch (err) {
    return next(err);
  }
}

export async function markMessageRead(req, res, next) {
  try {
    const message = await prisma.contactMessage.update({
      where: { id: req.params.id },
      data: { isRead: true },
    });
    return res.json({ message });
  } catch (err) {
    return next(err);
  }
}

// ================== SETTINGS ==================
export async function getSettingsAdmin(_req, res, next) {
  try {
    const settings = await prisma.websiteSettings.findUnique({ where: { id: 1 } });
    return res.json({ settings });
  } catch (err) {
    return next(err);
  }
}

export async function updateSettingsAdmin(req, res, next) {
  try {
    const allowedFields = [
      'siteNameEn',
      'siteNameAr',
      'taglineEn',
      'taglineAr',
      'logoUrl',
      'themeColors',
      'email',
      'phone',
      'whatsapp',
      'addressEn',
      'addressAr',
      'defaultCurrency',
      'googleMapsEmbedUrl',
      'instagramUrl',
      'facebookUrl',
      'tiktokUrl',
      'youtubeUrl',
      'heroTitleEn',
      'heroTitleAr',
      'heroSubtitleEn',
      'heroSubtitleAr',
      'heroImageUrl',
      'aboutStoryEn',
      'aboutStoryAr',
      'aboutMissionEn',
      'aboutMissionAr',
      'aboutVisionEn',
      'aboutVisionAr',
      'seoTitleEn',
      'seoTitleAr',
      'seoDescEn',
      'seoDescAr',
      'copyrightEn',
      'copyrightAr',
    ];

    const data = {};
    for (const key of allowedFields) {
      if (key in req.body) data[key] = req.body[key];
    }

    const settings = await prisma.websiteSettings.upsert({
      where: { id: 1 },
      update: data,
      create: { id: 1, ...data },
    });

    return res.json({ settings });
  } catch (err) {
    return next(err);
  }
}

// ================== CATEGORIES ==================
export async function listCategoriesAdmin(_req, res, next) {
  try {
    const categories = await prisma.tourCategory.findMany({
      orderBy: [{ sortOrder: 'asc' }, { nameEn: 'asc' }],
      include: { _count: { select: { tours: true } } },
    });
    return res.json({ categories });
  } catch (err) {
    return next(err);
  }
}

export async function createCategoryAdmin(req, res, next) {
  try {
    const { nameEn, nameAr, slug, descriptionEn, descriptionAr, icon, sortOrder } = req.body;
    if (!nameEn || !nameAr) {
      return res.status(400).json({ error: 'Both English and Arabic names are required.' });
    }
    const category = await prisma.tourCategory.create({
      data: {
        nameEn: String(nameEn).trim(),
        nameAr: String(nameAr).trim(),
        slug: slug ? slugify(slug) : slugify(nameEn),
        descriptionEn: descriptionEn || null,
        descriptionAr: descriptionAr || null,
        icon: icon || 'bi-compass',
        sortOrder: Number(sortOrder || 0),
      },
    });
    return res.status(201).json({ category });
  } catch (err) {
    return next(err);
  }
}

export async function updateCategoryAdmin(req, res, next) {
  try {
    const { nameEn, nameAr, slug, descriptionEn, descriptionAr, icon, sortOrder } = req.body;
    const category = await prisma.tourCategory.update({
      where: { id: req.params.id },
      data: {
        nameEn: String(nameEn).trim(),
        nameAr: String(nameAr).trim(),
        slug: slug ? slugify(slug) : slugify(nameEn),
        descriptionEn: descriptionEn || null,
        descriptionAr: descriptionAr || null,
        icon: icon || 'bi-compass',
        sortOrder: Number(sortOrder || 0),
      },
    });
    return res.json({ category });
  } catch (err) {
    return next(err);
  }
}

export async function deleteCategoryAdmin(req, res, next) {
  try {
    await prisma.tourCategory.delete({ where: { id: req.params.id } });
    return res.json({ message: 'Tour type deleted.' });
  } catch (err) {
    return next(err);
  }
}

// ================== IMAGE UPLOADS (VERCEL BLOB + LOCAL DEV FALLBACK) ==================
export async function uploadImage(req, res, next) {
  try {
    const folder = ['tours', 'destinations', 'blog', 'branding'].includes(req.body?.folder)
      ? req.body.folder
      : 'tours';
    const proto = (req.headers['x-forwarded-proto'] || req.protocol || 'https').toString().split(',')[0].trim();
    const baseUrl = `${proto}://${req.get('host')}`;
    const result = await uploadImageToBlob(req.file, folder, baseUrl);
    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
}

export async function removeUploadedImage(req, res, next) {
  try {
    await deleteBlobImage(req.body?.url);
    return res.json({ message: 'Image removed.' });
  } catch (err) {
    return next(err);
  }
}
