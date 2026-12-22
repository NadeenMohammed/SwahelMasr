import { Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import { ProtectedRoute } from './components/UiStates';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ToursPage from './pages/ToursPage';
import TourDetailsPage from './pages/TourDetailsPage';
import DestinationsPage from './pages/DestinationsPage';
import DestinationDetailsPage from './pages/DestinationDetailsPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import ContactPage from './pages/ContactPage';
import PlanYourTripPage from './pages/PlanYourTripPage';
import FaqPage from './pages/FaqPage';
import BlogPage from './pages/BlogPage';
import BlogPostPage from './pages/BlogPostPage';
import PolicyPage from './pages/PolicyPage';
import NotFoundPage from './pages/NotFoundPage';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminToursPage from './pages/admin/AdminToursPage';
import AdminTourFormPage from './pages/admin/AdminTourFormPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminCategoryFormPage from './pages/admin/AdminCategoryFormPage';
import AdminDestinationsPage from './pages/admin/AdminDestinationsPage';
import AdminDestinationFormPage from './pages/admin/AdminDestinationFormPage';
import AdminBookingsPage from './pages/admin/AdminBookingsPage';
import AdminBookingDetailPage from './pages/admin/AdminBookingDetailPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import AdminReviewsPage from './pages/admin/AdminReviewsPage';
import AdminContentPage from './pages/admin/AdminContentPage';
import AdminBlogFormPage from './pages/admin/AdminBlogFormPage';
import AdminFaqFormPage from './pages/admin/AdminFaqFormPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

export default function App() {
  return (
    <Routes>
      {/* Separate Admin Login URL */}
      <Route path="/login-admin" element={<AdminLoginPage />} />

      {/* Protected Sawahel Masr Admin Dashboard */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="tours" element={<AdminToursPage />} />
        <Route path="tours/new" element={<AdminTourFormPage />} />
        <Route path="tours/:id/edit" element={<AdminTourFormPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="categories/new" element={<AdminCategoryFormPage />} />
        <Route path="categories/:id/edit" element={<AdminCategoryFormPage />} />
        <Route path="destinations" element={<AdminDestinationsPage />} />
        <Route path="destinations/new" element={<AdminDestinationFormPage />} />
        <Route path="destinations/:id/edit" element={<AdminDestinationFormPage />} />
        <Route path="bookings" element={<AdminBookingsPage />} />
        <Route path="bookings/:id" element={<AdminBookingDetailPage />} />
        <Route path="customers" element={<AdminCustomersPage />} />
        <Route path="reviews" element={<AdminReviewsPage />} />
        <Route path="content" element={<AdminContentPage />} />
        <Route path="content/blog/new" element={<AdminBlogFormPage />} />
        <Route path="content/blog/:id/edit" element={<AdminBlogFormPage />} />
        <Route path="content/faqs/new" element={<AdminFaqFormPage />} />
        <Route path="content/faqs/:id/edit" element={<AdminFaqFormPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      {/* Public Sawahel Masr Website */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/tours" element={<ToursPage />} />
        <Route path="/tours/:slug" element={<TourDetailsPage />} />
        <Route path="/destinations" element={<DestinationsPage />} />
        <Route path="/destinations/:slug" element={<DestinationDetailsPage />} />
        <Route path="/booking-confirmation/:ref" element={<BookingConfirmationPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/plan-your-trip" element={<PlanYourTripPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/privacy-policy" element={<PolicyPage type="privacy" />} />
        <Route path="/terms" element={<PolicyPage type="terms" />} />
        <Route path="/booking-policy" element={<PolicyPage type="booking" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
