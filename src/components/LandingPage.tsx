import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const LandingPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-white">
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-gray-900 text-center px-6">
        ¡Hola {user?.name || 'usuario'}! Has iniciado sesión correctamente.
      </h1>
    </div>
  );
};

export default LandingPage;