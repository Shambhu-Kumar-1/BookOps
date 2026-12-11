import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

const AdminDashboardPage = lazy(() => import("./admin/AdminDashboard"));
const AdminLoginPage = lazy(() => import("./admin/AdminLoginPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const BookingPage = lazy(() => import("./pages/BookingsPage"));
const BookingCancelledPage = lazy(() => import("./pages/BookingCancelledPage"));
const BookingSuccesspage = lazy(() => import("./pages/BookingSuccessPage"));
const AvailabilityPage = lazy(() => import("./pages/AvailabilityPage"));
const Servicespage = lazy(() => import("./pages/Servicespage"));
const PaymentsPage = lazy(() => import("./pages/PaymentsPage"));
const PublicBookingPage = lazy(() => import("./pages/PublicBookingPage"));
const TermsOfServicePage = lazy(() => import("./pages/TermsOfServicePage"));
const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicyPage"));


const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const hasToken = Boolean(localStorage.getItem("token"));

  if (!hasToken) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
};

const AdminProtectedRoute = ({ children }) => {
  const hasAdminToken = Boolean(localStorage.getItem("adminToken"));

  if (!hasAdminToken) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

const PublicOnlyRoute = ({ children }) => {
  const hasToken = Boolean(localStorage.getItem("token"));

  if (hasToken) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default function App() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
          Loading...
        </div>
      }
    >
      <Routes>
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/availability"
        element={
          <ProtectedRoute>
            <AvailabilityPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/services"
        element={
          <ProtectedRoute>
            <Servicespage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <AuthPage />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/payments"
        element={
          <ProtectedRoute>
            <PaymentsPage />
          </ProtectedRoute>
        }
      />
      <Route path="/book/:slug" element={<PublicBookingPage />} />
      <Route path="/public/:slug" element={<PublicBookingPage />} />
      <Route
        path="/bookings"
        element={
          <ProtectedRoute>
            <BookingPage />
          </ProtectedRoute>
        }
      />
      <Route path="/booking/success" element={<BookingSuccesspage />} />

      <Route path="/booking/cancelled" element={<BookingCancelledPage />} />
      <Route path="/privacy" element={<PrivacyPolicyPage/>} />
      <Route path="/terms" element={<TermsOfServicePage/> }/>

      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route
        path="/admin/dashboard"
        element={
          <AdminProtectedRoute>
            <AdminDashboardPage />
          </AdminProtectedRoute>
        }
      />
      </Routes>
    </Suspense>
  );
}
