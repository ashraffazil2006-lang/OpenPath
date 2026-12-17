import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import LearnerDashboard from './pages/LearnerDashboard';
import ContributorDashboard from './pages/ContributorDashboard';
import ReviewerDashboard from './pages/ReviewerDashboard';
import NotFoundPage from './pages/NotFoundPage';

/**
 * Scrolls to the top on page changes, or to a section when the URL has a #hash.
 */
function ScrollManager() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const target = document.querySelector(location.hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  return null;
}

/**
 * Defines every page URL in the application.
 * Protected routes check both login status and the user's role.
 */
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollManager />
        <a className="op-skip-link" href="#main-content">Skip to main content</a>

        <div className="op-app">
          <Navbar />

          <main id="main-content" tabIndex={-1}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              <Route
                path="/dashboard/learner"
                element={(
                  <ProtectedRoute allowedRole="LEARNER">
                    <LearnerDashboard />
                  </ProtectedRoute>
                )}
              />
              <Route
                path="/dashboard/contributor"
                element={(
                  <ProtectedRoute allowedRole="CONTRIBUTOR">
                    <ContributorDashboard />
                  </ProtectedRoute>
                )}
              />
              <Route
                path="/dashboard/reviewer"
                element={(
                  <ProtectedRoute allowedRole="REVIEWER">
                    <ReviewerDashboard />
                  </ProtectedRoute>
                )}
              />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>

          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
