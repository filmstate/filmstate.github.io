import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import ConsentBanner from '@/components/ConsentBanner';
import { STATIC_MODE } from '@/lib/staticMode';
import { PreviewPlayerProvider } from '@/lib/PreviewPlayer';
import { ThemeProvider } from '@/lib/ThemeContext';
// Add page imports here
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import ProtectedRoute from '@/components/ProtectedRoute';
import Layout from '@/components/Layout';
import Discovery from '@/pages/Discovery';
import Browse from '@/pages/Browse';
import Search from '@/pages/Search';
import MovieDetail from '@/pages/MovieDetail';
import Person from '@/pages/Person';
import Watchlist from '@/pages/Watchlist';
import Privacy from '@/pages/Privacy';
import Terms from '@/pages/Terms';
import Accessibility from '@/pages/Accessibility';
import About from '@/pages/About';
import Faq from '@/pages/Faq';
import Dmca from '@/pages/Dmca';
import Contact from '@/pages/Contact';
import TvShows from '@/pages/TvShows';
import TvDetail from '@/pages/TvDetail';
import Discover from '@/pages/Discover';
import Calendar from '@/pages/Calendar';
import Trending from '@/pages/Trending';
import Keyword from '@/pages/Keyword';
import Collection from '@/pages/Collection';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <Routes>
      {/* A static host has no account service behind it, so those doors lead home. */}
      <Route path="/login" element={STATIC_MODE ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/register" element={STATIC_MODE ? <Navigate to="/" replace /> : <Register />} />
      <Route path="/forgot-password" element={STATIC_MODE ? <Navigate to="/" replace /> : <ForgotPassword />} />
      <Route path="/reset-password" element={STATIC_MODE ? <Navigate to="/" replace /> : <ResetPassword />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/accessibility" element={<Accessibility />} />
      <Route path="/about" element={<About />} />
      <Route path="/faq" element={<Faq />} />
      <Route path="/dmca" element={<Dmca />} />
      <Route path="/contact" element={<Contact />} />
      {/* The house is open: every film, show and page below reads without an
          account. Only a visitor's own watchlist asks them to sign in. */}
      <Route element={<Layout />}>
          <Route path="/" element={<Discovery />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/search" element={<Search />} />
          <Route path="/movie/:slug" element={<MovieDetail />} />
          <Route path="/person/:slug" element={<Person />} />
          {STATIC_MODE ? (
            <Route path="/watchlist" element={<Watchlist />} />
          ) : (
            <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
              <Route path="/watchlist" element={<Watchlist />} />
            </Route>
          )}
          <Route path="/tv" element={<TvShows />} />
          <Route path="/tv/:slug" element={<TvDetail />} />
          <Route path="/discover" element={<Discover />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/trending" element={<Trending />} />
          <Route path="/keyword/:slug" element={<Keyword />} />
          <Route path="/collection/:slug" element={<Collection />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <ThemeProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            <ScrollToTop />
            <PreviewPlayerProvider>
              <AuthenticatedApp />
            </PreviewPlayerProvider>
          </Router>
          <Toaster />
          <ConsentBanner />
        </QueryClientProvider>
      </ThemeProvider>
    </AuthProvider>
  )
}

export default App