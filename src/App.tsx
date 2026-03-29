import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useEffect, lazy, Suspense } from 'react';
import { getDocFromServer, doc } from 'firebase/firestore';
import { db } from './firebase';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import { AuthProvider } from './contexts/AuthContext';

// Lazy load pages
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const Appointment = lazy(() => import('./pages/Appointment'));
const Contact = lazy(() => import('./pages/Contact'));
const Admin = lazy(() => import('./pages/Admin'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const CustomerDashboard = lazy(() => import('./pages/CustomerDashboard'));

import LoadingSpinner from './components/LoadingSpinner';

const PageLoader = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <LoadingSpinner size="lg" />
  </div>
);

export default function App() {
  // Health Check to ensure Firebase is connected
  useEffect(() => {
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Firebase connection check failed: Client is offline.");
        }
      }
    };
    testConnection();
  }, []);

  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <Toaster 
            position="top-center" 
            richColors 
            expand={false} 
            closeButton
            toastOptions={{
              style: { borderRadius: '1.5rem', padding: '1rem' },
            }}
          />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/sobre" element={<About />} />
                <Route path="/servicos" element={<Services />} />
                <Route path="/agendamento" element={<Appointment />} />
                <Route path="/contato" element={<Contact />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/minha-conta" element={<CustomerDashboard />} />
              </Route>
              
              {/* Admin Dashboard - No Layout (or custom admin layout) */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </Suspense>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}
