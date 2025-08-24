/**
 * 🚀 Layout Responsivo - PortalAuto Modern
 * Layout adaptativo que funciona perfeitamente em qualquer dispositivo
 */

import React, { useState, useEffect } from 'react';
import { useMediaQuery } from 'react-responsive';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  useTheme,
  Box,
  Container,
  Toolbar,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  School as SchoolIcon,
  SmartToy as AIIcon,
} from '@mui/icons-material';
import DashboardHeader from './DashboardHeader';

interface ResponsiveLayoutProps {
  children: React.ReactNode;
  title?: string;
}

const ResponsiveLayout: React.FC<ResponsiveLayoutProps> = ({ children, title = 'PortalAuto' }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const isTablet = useMediaQuery({ minWidth: 769, maxWidth: 1024 });
  const isDesktop = useMediaQuery({ minWidth: 1025 });
  
  // Estados
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Menu de navegação
  const menuItems = [
    { label: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
    { label: 'Treinamentos', icon: <SchoolIcon />, path: '/training' },
    { label: 'Ayumi - IA', icon: <AIIcon />, path: '/ayumi' },
  ];

  // Ajustar drawer baseado no tamanho da tela
  useEffect(() => {
    if (isMobile) {
      setDrawerOpen(false);
    } else {
      setDrawerOpen(true);
    }
  }, [isMobile]);

  // Handlers
  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    // Fechar drawer no mobile após navegação
    if (isMobile) {
      setDrawerOpen(false);
    }
  };

  // Largura do drawer responsiva
  const drawerWidth = isMobile ? 280 : isTablet ? 240 : 280;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* 📱 Header do Dashboard */}
      <DashboardHeader onMenuToggle={handleDrawerToggle} />

      {/* 📋 Drawer/Sidebar Responsivo */}
      <Drawer
        variant={isMobile ? 'temporary' : 'persistent'}
        open={drawerOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // Melhor performance no mobile
        }}
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          zIndex: theme.zIndex.drawer,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            background: '#f8fafc',
            borderRight: '1px solid #e2e8f0',
            zIndex: theme.zIndex.drawer,
          },
        }}
      >
        {/* Espaçamento para o AppBar */}
        <Toolbar />
        
        {/* Lista de navegação */}
        <List sx={{ px: 1 }}>
          {menuItems.map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <ListItem
                button
                onClick={() => handleNavigation(item.path)}
                selected={location.pathname === item.path}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #667eea15, #764ba215)',
                    transform: 'translateX(4px)',
                  },
                  '&.Mui-selected': {
                    background: 'linear-gradient(135deg, #667eea20, #764ba220)',
                    borderLeft: '3px solid #667eea',
                  },
                }}
              >
                <ListItemIcon sx={{ color: '#667eea', minWidth: 40 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  sx={{
                    '& .MuiTypography-root': {
                      fontSize: { xs: '0.9rem', sm: '1rem' },
                      fontWeight: 500,
                    },
                  }}
                />
              </ListItem>
            </motion.div>
          ))}
        </List>
      </Drawer>

      {/* 📄 Conteúdo Principal */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          transition: theme.transitions.create('margin', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
          marginLeft: isMobile ? 0 : drawerOpen ? `${drawerWidth}px` : 0,
          width: isMobile ? '100%' : `calc(100% - ${drawerOpen ? drawerWidth : 0}px)`,
        }}
      >
        {/* Espaçamento para o AppBar */}
        <Toolbar />
        
        {/* Container responsivo do conteúdo */}
        <Container
          maxWidth={false}
          sx={{
            py: { xs: 2, sm: 3, md: 4 },
            px: { xs: 1, sm: 2, md: 3 },
            minHeight: 'calc(100vh - 64px)',
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </Container>
      </Box>
    </Box>
  );
};

export default ResponsiveLayout;
