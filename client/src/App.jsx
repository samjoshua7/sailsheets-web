import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import InstallPrompt from './components/InstallPrompt';
import MobileBottomNav from './components/MobileBottomNav';
import Navbar from './components/Navbar';
import ServerWakeGate from './components/ServerWakeGate';
import { AuthProvider, useAuth } from './context/AuthContext';
import { InstallProvider } from './context/InstallContext';
import AdminPanel from './pages/AdminPanel';
import AuthPage from './pages/AuthPage';
import HomeworkBoard from './pages/HomeworkBoard';

function ActiveRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="relative z-10 min-h-screen flex items-center justify-center font-mono-tech text-xs uppercase tracking-widest text-[#FFE4A7]">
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
      <div className="relative z-10 min-h-screen flex items-center justify-center font-mono-tech text-xs uppercase tracking-widest text-[#FFE4A7]">
        Checking session...
      </div>
    );
  }

  if (!user || user.status !== 'active' || user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  return (
    <InstallProvider>
      <div className="nautical-backdrop" aria-hidden="true" />
      <ServerWakeGate>
        <AuthProvider>
          <BrowserRouter>
            <div className="relative z-10 min-h-screen text-[#F4EFE6]">
              <Navbar />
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
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminPanel />
                    </AdminRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              <MobileBottomNav />
              <InstallPrompt />
            </div>
          </BrowserRouter>
        </AuthProvider>
      </ServerWakeGate>
    </InstallProvider>
  );
}
