import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { HelmetProvider } from 'react-helmet-async';
import store from './redux/store';
import { getMe } from './redux/slices/authSlice';
import { useSocket } from './hooks/useSocket';
import Loader from './components/common/Loader';

// Layouts
import PublicLayout from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';
import AuthLayout from './components/layout/AuthLayout';

// Public Pages
const Home = lazy(() => import('./pages/public/Home'));
const Login = lazy(() => import('./pages/public/Login'));
const Register = lazy(() => import('./pages/public/Register'));
const ForgotPassword = lazy(() => import('./pages/public/ForgotPassword'));
const VendorDirectory = lazy(() => import('./pages/public/VendorDirectory'));
const VendorProfile = lazy(() => import('./pages/public/VendorProfile'));
const BlogList = lazy(() => import('./pages/public/BlogList'));
const BlogDetail = lazy(() => import('./pages/public/BlogDetail'));
const About = lazy(() => import('./pages/public/About'));
const Contact = lazy(() => import('./pages/public/Contact'));

// Client Pages
const ClientDashboard = lazy(() => import('./pages/client/DashboardHome'));
const MyWeddings = lazy(() => import('./pages/client/MyWeddings'));
const CreateWedding = lazy(() => import('./pages/client/CreateWedding'));
const WeddingDetail = lazy(() => import('./pages/client/WeddingDetail'));
const BudgetTracker = lazy(() => import('./pages/client/BudgetTracker'));
const GuestManager = lazy(() => import('./pages/client/GuestManager'));
const TaskManager = lazy(() => import('./pages/client/TaskManager'));
const VendorBooking = lazy(() => import('./pages/client/VendorBooking'));
const SeatingChart = lazy(() => import('./pages/client/SeatingChart'));
const ClientChat = lazy(() => import('./pages/client/Chat'));
const ClientSettings = lazy(() => import('./pages/client/Settings'));
const ClientReports = lazy(() => import('./pages/client/Reports'));
const Wishlist = lazy(() => import('./pages/client/Wishlist'));
const WeddingWebsiteBuilder = lazy(() => import('./pages/client/WeddingWebsiteBuilder'));

// Vendor Pages
const VendorDashboard = lazy(() => import('./pages/vendor/DashboardHome'));
const VendorProfilePage = lazy(() => import('./pages/vendor/Profile'));
const VendorBookings = lazy(() => import('./pages/vendor/Bookings'));
const VendorAvailability = lazy(() => import('./pages/vendor/Availability'));
const VendorReviews = lazy(() => import('./pages/vendor/Reviews'));
const VendorEarnings = lazy(() => import('./pages/vendor/Earnings'));
const VendorAnalytics = lazy(() => import('./pages/vendor/Analytics'));
const VendorChat = lazy(() => import('./pages/vendor/Chat'));
const VendorSettings = lazy(() => import('./pages/vendor/Settings'));

// Admin Pages
const AdminDashboard = lazy(() => import('./pages/admin/DashboardHome'));
const AdminUsers = lazy(() => import('./pages/admin/Users'));
const AdminVendors = lazy(() => import('./pages/admin/Vendors'));
const AdminVendorApproval = lazy(() => import('./pages/admin/VendorApproval'));
const AdminBookings = lazy(() => import('./pages/admin/Bookings'));
const AdminPayments = lazy(() => import('./pages/admin/Payments'));
const AdminAnalytics = lazy(() => import('./pages/admin/Analytics'));
const AdminBlogs = lazy(() => import('./pages/admin/Blog'));
const AdminSettings = lazy(() => import('./pages/admin/Settings'));
const AdminSupport = lazy(() => import('./pages/admin/SupportTickets'));

// Route Guards
const ProtectedRoute = ({ children, role }) => {
  const { isAuthenticated, user, isInitialized } = useSelector(s => s.auth);
  if (!isInitialized) return <Loader fullScreen />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role && user?.role !== role && user?.role !== 'admin') {
    return <Navigate to={`/${user?.role}`} replace />;
  }
  return children;
};

const GuestRoute = ({ children }) => {
  const { isAuthenticated, user, isInitialized } = useSelector(s => s.auth);
  if (!isInitialized) return <Loader fullScreen />;
  if (isAuthenticated) return <Navigate to={`/${user?.role}`} replace />;
  return children;
};

// App initializer
const AppInit = ({ children }) => {
  const dispatch = useDispatch();
  const { isInitialized } = useSelector(s => s.auth);
  const { darkMode } = useSelector(s => s.ui);
  useSocket();

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) { dispatch(getMe()); }
    else { dispatch({ type: 'auth/getMe/rejected' }); }
  }, [dispatch]);

  useEffect(() => {
    document.documentElement.className = darkMode ? '' : 'light';
  }, [darkMode]);

  return children;
};

const App = () => (
  <Provider store={store}>
    <HelmetProvider>
      <Router>
        <AppInit>
          <Suspense fallback={<Loader fullScreen />}>
            <Routes>
              {/* Public Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/vendors" element={<VendorDirectory />} />
                <Route path="/vendors/:id" element={<VendorProfile />} />
                <Route path="/blog" element={<BlogList />} />
                <Route path="/blog/:slug" element={<BlogDetail />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
              </Route>

              {/* Auth Routes */}
              <Route element={<AuthLayout />}>
                <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
                <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
              </Route>

              {/* Client Dashboard */}
              <Route path="/client" element={<ProtectedRoute role="client"><DashboardLayout /></ProtectedRoute>}>
                <Route index element={<ClientDashboard />} />
                <Route path="weddings" element={<MyWeddings />} />
                <Route path="weddings/new" element={<CreateWedding />} />
                <Route path="weddings/:id" element={<WeddingDetail />} />
                <Route path="weddings/:id/budget" element={<BudgetTracker />} />
                <Route path="weddings/:id/guests" element={<GuestManager />} />
                <Route path="weddings/:id/tasks" element={<TaskManager />} />
                <Route path="weddings/:id/seating" element={<SeatingChart />} />
                <Route path="weddings/:id/website" element={<WeddingWebsiteBuilder />} />
                <Route path="vendors" element={<VendorBooking />} />
                <Route path="bookings" element={<VendorBooking />} />
                <Route path="wishlist" element={<Wishlist />} />
                <Route path="chat" element={<ClientChat />} />
                <Route path="reports" element={<ClientReports />} />
                <Route path="settings" element={<ClientSettings />} />
              </Route>

              {/* Vendor Dashboard */}
              <Route path="/vendor" element={<ProtectedRoute role="vendor"><DashboardLayout /></ProtectedRoute>}>
                <Route index element={<VendorDashboard />} />
                <Route path="profile" element={<VendorProfilePage />} />
                <Route path="bookings" element={<VendorBookings />} />
                <Route path="availability" element={<VendorAvailability />} />
                <Route path="reviews" element={<VendorReviews />} />
                <Route path="earnings" element={<VendorEarnings />} />
                <Route path="analytics" element={<VendorAnalytics />} />
                <Route path="chat" element={<VendorChat />} />
                <Route path="settings" element={<VendorSettings />} />
              </Route>

              {/* Admin Dashboard */}
              <Route path="/admin" element={<ProtectedRoute role="admin"><DashboardLayout /></ProtectedRoute>}>
                <Route index element={<AdminDashboard />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="vendors" element={<AdminVendors />} />
                <Route path="vendors/approval" element={<AdminVendorApproval />} />
                <Route path="bookings" element={<AdminBookings />} />
                <Route path="payments" element={<AdminPayments />} />
                <Route path="analytics" element={<AdminAnalytics />} />
                <Route path="blog" element={<AdminBlogs />} />
                <Route path="support" element={<AdminSupport />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>

          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: { background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: '12px', padding: '12px 16px', fontSize: '0.9rem' },
              success: { iconTheme: { primary: '#10b981', secondary: 'white' } },
              error: { iconTheme: { primary: '#ef4444', secondary: 'white' } },
            }}
          />
        </AppInit>
      </Router>
    </HelmetProvider>
  </Provider>
);

export default App;
