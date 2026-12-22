import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password is required.'),
});

export const bookingCreateSchema = z.object({
  tourId: z.string().min(1, 'Tour selection is required.'),
  customerName: z.string().trim().min(2, 'Full name is required.').max(120),
  customerEmail: z.string().trim().email('Valid email address is required.').max(180),
  customerPhone: z.string().trim().min(6, 'Phone or WhatsApp number is required.').max(40),
  customerCountry: z.string().trim().min(2, 'Country is required.').max(80),
  adults: z.coerce.number().int().min(1, 'At least 1 adult is required.').max(30),
  children: z.coerce.number().int().min(0).max(20).default(0),
  travelDate: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Please select a valid travel date.',
  }),
  specialRequests: z.string().trim().max(1500).optional().default(''),
  language: z.enum(['en', 'ar']).optional().default('en'),
});

export const bookingUpdateSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED']).optional(),
  internalNotes: z.string().max(2000).optional().nullable(),
  adults: z.coerce.number().int().min(1).max(30).optional(),
  children: z.coerce.number().int().min(0).max(20).optional(),
  travelDate: z.string().refine((val) => !Number.isNaN(Date.parse(val))).optional(),
  customerPhone: z.string().trim().min(6).max(40).optional(),
  specialRequests: z.string().max(1500).optional().nullable(),
});

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, 'Name is required.').max(120),
  email: z.string().trim().email('Valid email is required.').max(180),
  phone: z.string().trim().max(40).optional().default(''),
  subject: z.string().trim().min(2, 'Subject is required.').max(160),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(3000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').max(180),
  language: z.enum(['en', 'ar']).optional().default('en'),
});

export const reviewCreateSchema = z.object({
  tourId: z.string().min(1),
  authorName: z.string().trim().min(2).max(100),
  authorCountry: z.string().trim().max(80).optional().default(''),
  rating: z.coerce.number().int().min(1).max(5),
  commentEn: z.string().trim().min(8).max(1500),
  commentAr: z.string().trim().max(1500).optional().default(''),
});

export const tourUpsertSchema = z.object({
  titleEn: z.string().trim().min(3).max(200),
  titleAr: z.string().trim().min(2).max(200),
  slug: z.string().trim().min(2).max(220).optional(),
  destinationId: z.string().min(1),
  categoryId: z.string().min(1),
  shortDescEn: z.string().trim().min(10).max(600),
  shortDescAr: z.string().trim().min(5).max(600),
  fullDescEn: z.string().trim().min(20),
  fullDescAr: z.string().trim().min(10),
  featuredImage: z.string().trim().url('Featured image must be a valid URL.'),
  durationDays: z.coerce.number().int().min(1).max(60),
  durationLabelEn: z.string().trim().min(2).max(80),
  durationLabelAr: z.string().trim().min(2).max(80),
  price: z.coerce.number().positive(),
  salePrice: z.union([z.coerce.number().positive(), z.literal(''), z.null()]).optional(),
  childPriceRatio: z.coerce.number().min(0).max(1).optional().default(0.5),
  currency: z.string().trim().min(3).max(6).default('USD'),
  includedEn: z.array(z.string().trim().min(1)).default([]),
  includedAr: z.array(z.string().trim().min(1)).default([]),
  excludedEn: z.array(z.string().trim().min(1)).default([]),
  excludedAr: z.array(z.string().trim().min(1)).default([]),
  importantInfoEn: z.string().optional().nullable(),
  importantInfoAr: z.string().optional().nullable(),
  meetingPointEn: z.string().optional().nullable(),
  meetingPointAr: z.string().optional().nullable(),
  availableDates: z.array(z.string()).optional().default([]),
  maxGuests: z.coerce.number().int().min(1).max(100).default(12),
  isDemoAvailability: z.boolean().optional().default(true),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('PUBLISHED'),
  isFeatured: z.boolean().optional().default(false),
  seoTitleEn: z.string().optional().nullable(),
  seoTitleAr: z.string().optional().nullable(),
  seoDescEn: z.string().optional().nullable(),
  seoDescAr: z.string().optional().nullable(),
  images: z
    .array(
      z.object({
        url: z.string().trim().url(),
        altEn: z.string().optional().nullable(),
        altAr: z.string().optional().nullable(),
        sortOrder: z.coerce.number().int().optional().default(0),
      })
    )
    .optional(),
  itinerary: z
    .array(
      z.object({
        dayNumber: z.coerce.number().int().min(1),
        titleEn: z.string().trim().min(2),
        titleAr: z.string().trim().min(2),
        descriptionEn: z.string().trim().min(5),
        descriptionAr: z.string().trim().min(3),
        mealsEn: z.string().optional().nullable(),
        mealsAr: z.string().optional().nullable(),
      })
    )
    .optional(),
});

export const destinationUpsertSchema = z.object({
  nameEn: z.string().trim().min(2).max(120),
  nameAr: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(140).optional(),
  regionEn: z.string().optional().nullable(),
  regionAr: z.string().optional().nullable(),
  taglineEn: z.string().optional().nullable(),
  taglineAr: z.string().optional().nullable(),
  descriptionEn: z.string().trim().min(10),
  descriptionAr: z.string().trim().min(5),
  featuredImage: z.string().trim().url(),
  bestSeasonEn: z.string().optional().nullable(),
  bestSeasonAr: z.string().optional().nullable(),
  isFeatured: z.boolean().optional().default(false),
  sortOrder: z.coerce.number().int().optional().default(0),
  seoTitleEn: z.string().optional().nullable(),
  seoTitleAr: z.string().optional().nullable(),
  seoDescEn: z.string().optional().nullable(),
  seoDescAr: z.string().optional().nullable(),
});
