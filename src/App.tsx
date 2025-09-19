import React, { useEffect, useRef } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuthPage from './components/AuthPage';
import LandingPage from './components/LandingPage';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingSpinner from './components/LoadingSpinner';
import { toast } from 'react-toastify';

const AppContent: React.FC = () => {
  const { isAuthenticated, isLoading, initializationError } = useAuth();
  const prevLoading = useRef(isLoading);
  const initialFeedbackShown = useRef(false);

  useEffect(() => {
    // Cuando termina la verificación inicial (primera transición de loading true->false)
    if (!initialFeedbackShown.current && prevLoading.current && !isLoading) {
      if (initializationError) {
        toast.warn(initializationError);
      } else if (isAuthenticated) {
        toast.success('Autenticación exitosa. ¡Bienvenido!');
      } else {
        toast.info('No has iniciado sesión. Ingresa para continuar.');
      }
      initialFeedbackShown.current = true;
    }
    prevLoading.current = isLoading;
  }, [isLoading, isAuthenticated, initializationError]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <LoadingSpinner size="lg" className="mb-4" />
          <p className="text-gray-600">Verificando autenticación...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {isAuthenticated ? (
        <ProtectedRoute>
          <LandingPage />
        </ProtectedRoute>
      ) : (
        <AuthPage />
      )}
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;