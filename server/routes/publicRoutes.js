import { Router } from 'express';
import {
  createBookingRequest,
  getBlogPostBySlug,
  getBlogPosts,
  getBookingByRef,
  getCategories,
  getDestinationBySlug,
  getDestinations,
  getFaqs,
  getHomeData,
  getMediaById,
  getSettings,
  getTourBySlug,
  getTours,
  submitContact,
  submitReview,
  submitTripInquiry,
  subscribeNewsletter,
} from '../controllers/publicController.js';
import { bookingLimiter, contactLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok' }));
router.get('/media/:id', getMediaById);
router.get('/settings', getSettings);
router.get('/home', getHomeData);
router.get('/destinations', getDestinations);
router.get('/destinations/:slug', getDestinationBySlug);
router.get('/categories', getCategories);
router.get('/tours', getTours);
router.get('/tours/:slug', getTourBySlug);
router.post('/bookings', bookingLimiter, createBookingRequest);
router.get('/bookings/:ref', getBookingByRef);
router.post('/reviews', contactLimiter, submitReview);
router.post('/contact', contactLimiter, submitContact);
router.post('/inquiries', contactLimiter, submitTripInquiry);
router.post('/newsletter', contactLimiter, subscribeNewsletter);
router.get('/faqs', getFaqs);
router.get('/blog', getBlogPosts);
router.get('/blog/:slug', getBlogPostBySlug);

export default router;
