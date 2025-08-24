/**
 * 🚀 App Principal - PortalAuto Modern
 * Sistema responsivo e funcional para autoescolas
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { Toaster } from 'react-hot-toast';

// Páginas
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Training from './pages/Training';
import TrainingDetail from './pages/TrainingDetail';
import TrainingManagement from './pages/TrainingManagement';
import UserManagement from './pages/UserManagement';
import AyumiChatPage from './pages/AyumiChatPage';
import AyumiDashboard from './pages/AyumiDashboard';
import ResponsiveLayoutSimple from './components/layout/ResponsiveLayoutSimple';

// Context
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Tema personalizado
const theme = createTheme({
  palette: {
    primary: {
      main: '#667eea',
    },
    secondary: {
      main: '#764ba2',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          fontWeight: 600,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        },
      },
    },
  },
});

// Componente de rota protegida
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

// Componente principal
const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Routes>
            {/* Rota pública */}
            <Route path="/login" element={<Login />} />
            
            {/* Rotas protegidas */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <ResponsiveLayoutSimple>
                    <Dashboard />
                  </ResponsiveLayoutSimple>
                </ProtectedRoute>
              }
            />
            <Route
              path="/training"
              element={
                <ProtectedRoute>
                  <ResponsiveLayoutSimple>
                    <Training />
                  </ResponsiveLayoutSimple>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/training/course/:id"
              element={
                <ProtectedRoute>
                  <ResponsiveLayoutSimple>
                    <TrainingDetail />
                  </ResponsiveLayoutSimple>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/training-management"
              element={
                <ProtectedRoute>
                  <ResponsiveLayoutSimple>
                    <TrainingManagement />
                  </ResponsiveLayoutSimple>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/user-management"
              element={
                <ProtectedRoute>
                  <ResponsiveLayoutSimple>
                    <UserManagement />
                  </ResponsiveLayoutSimple>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/ayumi"
              element={
                <ProtectedRoute>
                  <ResponsiveLayoutSimple>
                    <AyumiChatPage />
                  </ResponsiveLayoutSimple>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/ayumi-dashboard"
              element={
                <ProtectedRoute>
                  <ResponsiveLayoutSimple>
                    <AyumiDashboard />
                  </ResponsiveLayoutSimple>
                </ProtectedRoute>
              }
            />
            
            {/* Redirecionamento padrão */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Router>
        
        {/* Notificações toast */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#4ade80',
                secondary: '#fff',
              },
            },
            error: {
              duration: 5000,
              iconTheme: {
                primary: '#f87171',
                secondary: '#fff',
              },
            },
          }}
        />
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
