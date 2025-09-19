import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { authService, AuthResponse, User } from '../services/authService';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  initializationError: string | null;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}

type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_USER'; payload: { user: User; accessToken: string } }
  | { type: 'CLEAR_USER' }
  | { type: 'SET_TOKEN'; payload: string }
  | { type: 'SET_INIT_ERROR'; payload: string | null };

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isLoading: true,
  isAuthenticated: false,
  initializationError: null,
};

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    case 'SET_USER':
      return {
        ...state,
        user: action.payload.user,
        accessToken: action.payload.accessToken,
        isAuthenticated: true,
        isLoading: false,
        initializationError: null,
      };
    case 'SET_TOKEN':
      return {
        ...state,
        accessToken: action.payload,
      };
    case 'CLEAR_USER':
      return {
        ...initialState,
        isLoading: false,
      };
    case 'SET_INIT_ERROR':
      return {
        ...state,
        initializationError: action.payload,
      };
    default:
      return state;
  }
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Verificar token al cargar la aplicación
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const accessToken = localStorage.getItem('accessToken');
        const refreshToken = localStorage.getItem('refreshToken');

        if (accessToken && refreshToken) {
          // Intentar obtener el perfil del usuario
          try {
            const user = await authService.getProfile(accessToken);
            dispatch({
              type: 'SET_USER',
              payload: { user, accessToken },
            });
          } catch (error) {
            // Si el token expiró, intentar renovarlo
            try {
              const response = await authService.refreshToken(refreshToken);
              localStorage.setItem('accessToken', response.data.accessToken);
              localStorage.setItem('refreshToken', response.data.refreshToken);
              
              const user = await authService.getProfile(response.data.accessToken);
              dispatch({
                type: 'SET_USER',
                payload: { user, accessToken: response.data.accessToken },
              });
            } catch (refreshError) {
              // Si no se puede renovar, limpiar tokens
              localStorage.removeItem('accessToken');
              localStorage.removeItem('refreshToken');
              dispatch({ type: 'CLEAR_USER' });
              dispatch({ type: 'SET_INIT_ERROR', payload: 'Sesión expirada. Inicia sesión nuevamente.' });
            }
          }
        } else {
          dispatch({ type: 'CLEAR_USER' });
        }
      } catch (error) {
        console.error('Error inicializando autenticación:', error);
        dispatch({ type: 'CLEAR_USER' });
        dispatch({ type: 'SET_INIT_ERROR', payload: 'No se pudo validar la sesión previa.' });
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      const response: AuthResponse = await authService.login(email, password);
      
      // Guardar tokens en localStorage
      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      
      dispatch({
        type: 'SET_USER',
        payload: {
          user: response.data.user,
          accessToken: response.data.accessToken,
        },
      });
    } catch (error) {
      dispatch({ type: 'SET_LOADING', payload: false });
      throw error;
    }
  };

  const register = async (name: string, email: string, password: string): Promise<void> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      const response: AuthResponse = await authService.register(name, email, password);
      
      // Guardar tokens en localStorage
      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      
      dispatch({
        type: 'SET_USER',
        payload: {
          user: response.data.user,
          accessToken: response.data.accessToken,
        },
      });
    } catch (error) {
      dispatch({ type: 'SET_LOADING', payload: false });
      throw error;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      const accessToken = localStorage.getItem('accessToken');
      if (accessToken) {
        await authService.logout(accessToken);
      }
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      // Limpiar tokens independientemente del resultado
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      dispatch({ type: 'CLEAR_USER' });
    }
  };

  const refreshToken = async (): Promise<void> => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await authService.refreshToken(refreshToken);
      
      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      
      dispatch({
        type: 'SET_TOKEN',
        payload: response.data.accessToken,
      });
    } catch (error) {
      // Si no se puede renovar, cerrar sesión
      logout();
      throw error;
    }
  };

  const value: AuthContextType = {
    ...state,
    login,
    register,
    logout,
    refreshToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};