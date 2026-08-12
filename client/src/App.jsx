import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import AuthLayout from './layouts/AuthLayout';
import AppLayout from './layouts/AppLayout';
import Landing from './pages/Landing';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import Dashboard from './pages/app/Dashboard';
import GenerateSchedule from './pages/app/GenerateSchedule';
import MentorChat from './pages/app/MentorChat';
import TimelinePage from './pages/app/TimelinePage';
import Analytics from './pages/app/Analytics';
import CalendarPage from './pages/app/CalendarPage';
import DailyReview from './pages/app/DailyReview';
import Notifications from './pages/app/Notifications';
import Profile from './pages/app/Profile';
import Settings from './pages/app/Settings';
import { Privacy, Terms } from './pages/Legal';
import Loader from './components/ui/Loader';

function PublicOnly({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <Loader />;
  if (isAuthenticated) return <Navigate to="/app" replace />;
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'rgba(18,18,26,0.95)',
                color: '#f1f5f9',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '16px',
              },
            }}
          />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />

            <Route
              element={
                <PublicOnly>
                  <AuthLayout />
                </PublicOnly>
              }
            >
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/app" element={<AppLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="generate" element={<GenerateSchedule />} />
                <Route path="mentor" element={<MentorChat />} />
                <Route path="timeline" element={<TimelinePage />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="calendar" element={<CalendarPage />} />
                <Route path="review" element={<DailyReview />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="profile" element={<Profile />} />
                <Route path="settings" element={<Settings />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
