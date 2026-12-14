import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import InstallPrompt from './components/InstallPrompt';
import LogoutConfirmModal from './components/LogoutConfirmModal';
import MobileBottomNav from './components/MobileBottomNav';
import ServerWakeGate from './components/ServerWakeGate';
import SideNav from './components/SideNav';
import { AuthProvider, useAuth } from './context/AuthContext';
import { InstallProvider } from './context/InstallContext';
import { ThemeProvider } from './context/ThemeContext';
import AdminPanel from './pages/AdminPanel';
import AuthPage from './pages/AuthPage';
import CalendarPage from './pages/CalendarPage';
import HomeworkBoard from './pages/HomeworkBoard';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';

function ActiveRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center font-mono-tech text-xs uppercase tracking-widest"
        style={{ color: 'var(--text-muted)' }}
      >
        Checking session...
      </div>
    );
  }

  if (!user || user.status !== 'active') {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center font-mono-tech text-xs uppercase tracking-widest"
        style={{ color: 'var(--text-muted)' }}
      >
        Checking session...
      </div>
    );
  }

  if (!user || user.status !== 'active' || user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}

function AppShell() {
  const { logout } = useAuth();
  const [logoutOpen, setLogoutOpen] = useState(false);

  function handleConfirmLogout() {
    setLogoutOpen(false);
    logout();
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <SideNav onRequestLogout={() => setLogoutOpen(true)} />
      <div className="min-w-0 flex-1">
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route
            path="/"
            element={
              <ActiveRoute>
                <HomeworkBoard />
              </ActiveRoute>
            }
          />
          <Route
            path="/calendar"
            element={
              <ActiveRoute>
                <CalendarPage />
              </ActiveRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminPanel />
              </AdminRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ActiveRoute>
                <ProfilePage onRequestLogout={() => setLogoutOpen(true)} />
              </ActiveRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ActiveRoute>
                <SettingsPage />
              </ActiveRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <MobileBottomNav onRequestLogout={() => setLogoutOpen(true)} />
      <InstallPrompt />
      <LogoutConfirmModal
        open={logoutOpen}
        onCancel={() => setLogoutOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <InstallProvider>
        <ServerWakeGate>
          <AuthProvider>
            <BrowserRouter>
              <AppShell />
            </BrowserRouter>
          </AuthProvider>
        </ServerWakeGate>
      </InstallProvider>
    </ThemeProvider>
  );
}
