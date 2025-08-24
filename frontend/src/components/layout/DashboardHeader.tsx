/**
 * 🚀 Cabeçalho do Dashboard - PortalAuto Modern
 * Navegação superior com informações do usuário e ações rápidas
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';
import { useMediaQuery } from 'react-responsive';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  Badge,
  Chip,
  useTheme,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Notifications as NotificationsIcon,
  AccountCircle as AccountIcon,
  Logout as LogoutIcon,
  Settings as SettingsIcon,
  Help as HelpIcon,
  Dashboard as DashboardIcon,
  School as SchoolIcon,
} from '@mui/icons-material';
import toast from 'react-hot-toast';

interface DashboardHeaderProps {
  onMenuToggle: () => void;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({ onMenuToggle }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery({ maxWidth: 768 });
  
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notificationsAnchor, setNotificationsAnchor] = useState<null | HTMLElement>(null);

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationsOpen = (event: React.MouseEvent<HTMLElement>) => {
    setNotificationsAnchor(event.currentTarget);
  };

  const handleNotificationsClose = () => {
    setNotificationsAnchor(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logout realizado com sucesso!');
  };

  const handleNavigation = (route: string) => {
    navigate(route);
    handleProfileMenuClose();
  };

  // Notificações (serão carregadas dinamicamente da API)
  const [notifications, setNotifications] = useState<Array<{
    id: number;
    message: string;
    type: 'info' | 'warning' | 'success' | 'error';
  }>>([]);

  // Carregar notificações da API
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        // TODO: Substituir pela chamada real da API
        // const response = await fetch('/api/notifications/');
        // const data = await response.json();
        // setNotifications(data);
        
        // Por enquanto, array vazio para produção
        setNotifications([]);
      } catch (error) {
        console.error('Erro ao carregar notificações:', error);
        setNotifications([]);
      }
    };

    fetchNotifications();
  }, []);

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return '#ef4444';
      case 'manager': return '#8b5cf6';
      case 'instructor': return '#06b6d4';
      case 'student': return '#10b981';
      default: return '#6b7280';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'Administrador';
      case 'manager': return 'Gerente';
      case 'instructor': return 'Instrutor';
      case 'student': return 'Aluno';
      default: return 'Usuário';
    }
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        backgroundColor: 'white',
        color: 'text.primary',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        zIndex: theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar sx={{ px: { xs: 1, sm: 2 } }}>
        {/* Botão do menu (mobile) */}
        <IconButton
          color="inherit"
          aria-label="abrir menu"
          edge="start"
          onClick={onMenuToggle}
          sx={{ mr: 2, display: { sm: 'none' } }}
        >
          <MenuIcon />
        </IconButton>

        {/* Logo e título */}
        <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Avatar
                sx={{
                  bgcolor: 'primary.main',
                  mr: 2,
                  width: { xs: 32, sm: 40 },
                  height: { xs: 32, sm: 40 },
                }}
              >
                <SchoolIcon />
              </Avatar>
              <Typography
                variant={isMobile ? 'h6' : 'h5'}
                component="h1"
                fontWeight="600"
                sx={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  display: { xs: 'none', sm: 'block' },
                }}
              >
                PortalAuto
              </Typography>
            </Box>
          </motion.div>
        </Box>

        {/* Ações do usuário */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Notificações */}
          <IconButton
            color="inherit"
            onClick={handleNotificationsOpen}
            sx={{ position: 'relative' }}
          >
            <Badge badgeContent={notifications.length} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>

          {/* Menu de notificações */}
          <Menu
            anchorEl={notificationsAnchor}
            open={Boolean(notificationsAnchor)}
            onClose={handleNotificationsClose}
            PaperProps={{
              sx: {
                width: 320,
                maxHeight: 400,
                mt: 1,
              },
            }}
          >
            <Box sx={{ p: 2, borderBottom: '1px solid #e2e8f0' }}>
              <Typography variant="h6" fontWeight="600">
                Notificações
              </Typography>
            </Box>
            {notifications.map((notification) => (
              <MenuItem
                key={notification.id}
                sx={{
                  py: 2,
                  px: 2,
                  borderBottom: '1px solid #f1f5f9',
                  '&:last-child': { borderBottom: 'none' },
                }}
              >
                <Box>
                  <Typography variant="body2" fontWeight="500">
                    {notification.message}
                  </Typography>
                  <Chip
                    label={notification.type}
                    size="small"
                    sx={{
                      mt: 1,
                      backgroundColor: notification.type === 'success' ? '#10b981' : 
                                   notification.type === 'warning' ? '#f59e0b' : '#06b6d4',
                      color: 'white',
                      fontSize: '0.7rem',
                    }}
                  />
                </Box>
              </MenuItem>
            ))}
          </Menu>

          {/* Perfil do usuário */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip
              label={getRoleLabel(user?.role || 'user')}
              size="small"
              sx={{
                backgroundColor: getRoleColor(user?.role || 'user'),
                color: 'white',
                fontWeight: '600',
                fontSize: '0.7rem',
                display: { xs: 'none', sm: 'block' },
              }}
            />
            <IconButton
              onClick={handleProfileMenuOpen}
              sx={{ p: 0 }}
            >
              <Avatar
                sx={{
                  width: { xs: 32, sm: 40 },
                  height: { xs: 32, sm: 40 },
                  bgcolor: 'primary.main',
                }}
              >
                {user?.full_name?.charAt(0) || 'U'}
              </Avatar>
            </IconButton>
          </Box>

          {/* Menu do perfil */}
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleProfileMenuClose}
            PaperProps={{
              sx: {
                width: 250,
                mt: 1,
              },
            }}
          >
            <Box sx={{ p: 2, borderBottom: '1px solid #e2e8f0' }}>
              <Typography variant="h6" fontWeight="600">
                {user?.full_name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {user?.email}
              </Typography>
            </Box>
            
            <MenuItem onClick={() => handleNavigation('/dashboard')}>
              <DashboardIcon sx={{ mr: 2 }} />
              Dashboard
            </MenuItem>
            
            <MenuItem onClick={() => handleNavigation('/training')}>
              <SchoolIcon sx={{ mr: 2 }} />
              Treinamentos
            </MenuItem>
            
            <MenuItem onClick={() => handleNavigation('/settings')}>
              <SettingsIcon sx={{ mr: 2 }} />
              Configurações
            </MenuItem>
            
            <MenuItem onClick={() => handleNavigation('/help')}>
              <HelpIcon sx={{ mr: 2 }} />
              Ajuda
            </MenuItem>
            
            <Box sx={{ borderTop: '1px solid #e2e8f0', mt: 1 }}>
              <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                <LogoutIcon sx={{ mr: 2 }} />
                Sair
              </MenuItem>
            </Box>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default DashboardHeader;
