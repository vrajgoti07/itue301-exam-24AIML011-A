// frontend/src/App.jsx
import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Truck, WifiOff } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import NotFoundPage from './pages/NotFoundPage';

// Lazy-load AgentPanel so it bundles into a separate JS chunk downloaded only when /agent is visited
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

function AppShell() {
  const location = useLocation();
  const [networkDown, setNetworkDown] = useState(false);

  // Listen for API connectivity events emitted by utils/api.js
  useEffect(() => {
    const onDown = () => setNetworkDown(true);
    const onOk = () => setNetworkDown(false);
    window.addEventListener('swiftparcel:network-error', onDown);
    window.addEventListener('swiftparcel:network-ok', onOk);
    return () => {
      window.removeEventListener('swiftparcel:network-error', onDown);
      window.removeEventListener('swiftparcel:network-ok', onOk);
    };
  }, []);

  return (
    <div className="app-shell">
      <NavBar />

      {networkDown && (
        <div className="network-banner" role="alert" aria-live="assertive">
          <WifiOff size={16} aria-hidden="true" />
          <span>Cannot reach SwiftParcel backend API. Check that the server is running.</span>
        </div>
      )}

      {/* Keyed by pathname so route changes play a subtle page transition */}
      <main key={location.pathname} className="app-main page-transition">
        <Routes location={location}>
          <Route path="/" element={<LoginPage />} />
          <Route
            path="/book"
            element={
              <ProtectedRoute>
                <BookParcelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-parcels"
            element={
              <ProtectedRoute>
                <MyParcelsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/agent"
            element={
              <ProtectedRoute role="agent">
                <Suspense
                  fallback={
                    <div className="suspense-fallback" role="status">
                      <Truck size={32} className="truck-bounce" aria-hidden="true" />
                      <p>Loading agent tools…</p>
                    </div>
                  }
                >
                  <AgentPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <AppShell />
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
