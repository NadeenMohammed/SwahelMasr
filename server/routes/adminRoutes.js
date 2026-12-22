import { Router } from 'express';
import multer from 'multer';
import { requireAdmin } from '../middleware/auth.js';
import { MAX_UPLOAD_SIZE_BYTES } from '../services/storageService.js';
import {
  createCategoryAdmin,
  createDestination,
  createTour,
  deleteBlogPost,
  deleteCategoryAdmin,
  deleteDestination,
  deleteFaq,
  deleteReviewAdmin,
  deleteTour,
  exportBookingsCsv,
  getDashboardStats,
  getSettingsAdmin,
  getTourAdmin,
  listBlogAdmin,
  listBookingsAdmin,
  listCategoriesAdmin,
  listCustomersAdmin,
  listDestinationsAdmin,
  listFaqsAdmin,
  listMessagesAdmin,
  listReviewsAdmin,
  listToursAdmin,
  markMessageRead,
  removeUploadedImage,
  updateBookingAdmin,
  updateCategoryAdmin,
  updateDestination,
  updateReviewAdmin,
  updateSettingsAdmin,
  updateTour,
  uploadImage,
  upsertBlogPost,
  upsertFaq,
} from '../controllers/adminController.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_SIZE_BYTES },
});

// Protect all admin routes
router.use(requireAdmin);

// Stats
router.get('/stats', getDashboardStats);

// Categories (Tour Types)
router.get('/categories', listCategoriesAdmin);
router.post('/categories', createCategoryAdmin);
router.put('/categories/:id', updateCategoryAdmin);
router.delete('/categories/:id', deleteCategoryAdmin);

// Tours
router.get('/tours', listToursAdmin);
router.get('/tours/:id', getTourAdmin);
router.post('/tours', createTour);
router.put('/tours/:id', updateTour);
router.delete('/tours/:id', deleteTour);

// Destinations
router.get('/destinations', listDestinationsAdmin);
router.post('/destinations', createDestination);
router.put('/destinations/:id', updateDestination);
router.delete('/destinations/:id', deleteDestination);

// Bookings
router.get('/bookings', listBookingsAdmin);
router.get('/bookings/export/csv', exportBookingsCsv);
router.patch('/bookings/:id', updateBookingAdmin);

// Customers
router.get('/customers', listCustomersAdmin);

// Reviews
router.get('/reviews', listReviewsAdmin);
router.patch('/reviews/:id', updateReviewAdmin);
router.delete('/reviews/:id', deleteReviewAdmin);

// Blog
router.get('/blog', listBlogAdmin);
router.post('/blog', upsertBlogPost);
router.put('/blog/:id', upsertBlogPost);
router.delete('/blog/:id', deleteBlogPost);

// FAQs
router.get('/faqs', listFaqsAdmin);
router.post('/faqs', upsertFaq);
router.put('/faqs/:id', upsertFaq);
router.delete('/faqs/:id', deleteFaq);

// Contact messages
router.get('/messages', listMessagesAdmin);
router.patch('/messages/:id/read', markMessageRead);

// Settings
router.get('/settings', getSettingsAdmin);
router.put('/settings', updateSettingsAdmin);

// Uploads
router.post('/uploads', upload.single('image'), uploadImage);
router.delete('/uploads', removeUploadedImage);

export default router;
