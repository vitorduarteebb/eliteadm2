/**
 * 🚀 Auth Context - PortalAuto Modern
 * Gerenciamento de estado de autenticação
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import toast from 'react-hot-toast';

interface CustomRole {
  id: number;
  name: string;
  access_level: number;
  can_manage_users: boolean;
  can_manage_roles: boolean;
  can_manage_courses: boolean;
  can_view_reports: boolean;
  can_manage_system: boolean;
}

interface User {
  id: number;
  username: string;
  full_name: string;
  role: 'admin' | 'manager' | 'instructor' | 'student' | 'supervisor' | 'coordinator';
  email: string;
  custom_role: CustomRole | null;
  permissions_list: string[];
  effective_role: CustomRole | null;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  canManageUsers: boolean;
  canManageTraining: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Verificar se há usuário salvo no localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('portalauto_user');
    const savedToken = localStorage.getItem('portalauto_token');
    
    if (savedUser && savedToken) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Erro ao carregar usuário:', error);
        localStorage.removeItem('portalauto_user');
        localStorage.removeItem('portalauto_token');
      }
    }
    
    setLoading(false);
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    setLoading(true);
    
    try {
      // Usar a API real de autenticação do backend Django
      const response = await fetch('/api/users/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
        credentials: 'include', // Incluir cookies de sessão
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('Login response:', data);
        
        // Criar objeto de usuário baseado na resposta da API
        const user: User = {
          id: data.id || 1,
          username: data.username,
          full_name: data.full_name || `${data.first_name || ''} ${data.last_name || ''}`.trim() || data.username,
          role: data.role || 'student',
          email: data.email || `${data.username}@portalauto.com`,
          custom_role: data.custom_role || null,
          permissions_list: data.permissions_list || [],
          effective_role: data.effective_role || null,
        };
        
        localStorage.setItem('portalauto_user', JSON.stringify(user));
        localStorage.setItem('portalauto_token', 'session-token');
        
        setUser(user);
        toast.success(`Bem-vindo, ${user.full_name}!`);
        return true;
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Login error:', errorData);
        toast.error(errorData.detail || 'Credenciais inválidas');
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Erro ao fazer login. Tente novamente.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('portalauto_user');
    localStorage.removeItem('portalauto_token');
    setUser(null);
    toast.success('Logout realizado com sucesso!');
  };

  // Verificações de permissões
  const isAdmin = Boolean(
    user?.permissions_list?.includes('*') || 
    user?.custom_role?.access_level === 10 ||
    user?.effective_role?.access_level === 10
  );

  const canManageUsers = Boolean(
    isAdmin || 
    user?.custom_role?.can_manage_users ||
    user?.effective_role?.can_manage_users
  );

  const canManageTraining = Boolean(
    isAdmin || 
    user?.custom_role?.can_manage_courses ||
    user?.effective_role?.can_manage_courses
  );

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isAdmin,
    canManageUsers,
    canManageTraining,
    login,
    logout,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
