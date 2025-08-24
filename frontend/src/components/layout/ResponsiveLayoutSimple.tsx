/**
 * 🧪 ResponsiveLayout Simplificado para Teste
 * Versão básica para verificar se a sidebar funciona
 */

import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Container,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  School as SchoolIcon,
  SmartToy as AIIcon,
  People as PeopleIcon,
} from '@mui/icons-material';

interface ResponsiveLayoutSimpleProps {
  children: React.ReactNode;
}

const ResponsiveLayoutSimple: React.FC<ResponsiveLayoutSimpleProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, canManageUsers, canManageTraining } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(true);

  const menuItems = [
    { label: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
    { label: 'Treinamentos', icon: <SchoolIcon />, path: '/training' },
    ...(isAdmin || canManageUsers ? [
      { label: 'Gerenciar Usuários', icon: <PeopleIcon />, path: '/user-management' },
    ] : []),
    ...(isAdmin || canManageTraining ? [
      { label: 'Gerenciar Treinamentos', icon: <SchoolIcon />, path: '/training-management' },
    ] : []),
    ...(isAdmin ? [
      { label: 'Dashboard Ayumi', icon: <AIIcon />, path: '/ayumi-dashboard' }
    ] : []),
    { label: 'Ayumi - IA', icon: <AIIcon />, path: '/ayumi' },
  ];

  const handleNavigation = (path: string) => {
    console.log('Navegando para:', path);
    navigate(path);
  };

  const toggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };

  return (
    <Box sx={{ display: 'flex' }}>
      {/* AppBar */}
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="abrir menu"
            edge="start"
            onClick={toggleDrawer}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div">
            PortalAuto
          </Typography>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Drawer
        variant="persistent"
        open={drawerOpen}
        sx={{
          width: 240,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: 240,
            boxSizing: 'border-box',
            background: '#f8fafc',
            borderRight: '1px solid #e2e8f0',
          },
        }}
      >
        <Toolbar />
        <List sx={{ pt: 2 }}>
          {menuItems.map((item) => (
            <ListItem
              key={item.path}
              button
              onClick={() => handleNavigation(item.path)}
              selected={location.pathname === item.path}
              sx={{
                mx: 1,
                mb: 1,
                borderRadius: 1,
                '&:hover': {
                  background: '#e2e8f0',
                },
                '&.Mui-selected': {
                  background: '#667eea20',
                  borderLeft: '3px solid #667eea',
                },
              }}
            >
              <ListItemIcon sx={{ color: '#667eea', minWidth: 40 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItem>
          ))}
        </List>
      </Drawer>

      {/* Conteúdo Principal */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          marginLeft: drawerOpen ? '240px' : 0,
          transition: 'margin-left 0.3s ease',
          minWidth: 0,
        }}
      >
        <Toolbar />
        <Container 
          maxWidth={false} 
          sx={{ 
            py: 3,
            px: { xs: 2, sm: 3, md: 4 },
            width: '100%',
            maxWidth: '100%',
          }}
        >
          {children}
        </Container>
      </Box>
    </Box>
  );
};

export default ResponsiveLayoutSimple;
