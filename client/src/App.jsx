import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ServerWakeGate from './components/ServerWakeGate';
import { AuthProvider, useAuth } from './context/AuthContext';
import AdminPanel from './pages/AdminPanel';
import AuthPage from './pages/AuthPage';
import HomeworkBoard from './pages/HomeworkBoard';

function ActiveRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm font-semibold text-[#4B2214]">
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
      <div className="min-h-screen flex items-center justify-center text-sm font-semibold text-[#4B2214]">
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
    <ServerWakeGate>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen text-black">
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
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ServerWakeGate>
  );
}
