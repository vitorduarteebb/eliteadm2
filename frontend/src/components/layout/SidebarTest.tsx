/**
 * 🧪 Componente de Teste da Sidebar
 * Para verificar se a navegação está funcionando
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography,
  Paper,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  School as SchoolIcon,
  SmartToy as AIIcon,
} from '@mui/icons-material';

const SidebarTest: React.FC = () => {
  const navigate = useNavigate();

  const menuItems = [
    { label: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
    { label: 'Treinamentos', icon: <SchoolIcon />, path: '/training' },
    { label: 'Ayumi - IA', icon: <AIIcon />, path: '/ayumi' },
  ];

  const handleNavigation = (path: string) => {
    console.log('Navegando para:', path);
    navigate(path);
  };

  return (
    <Paper sx={{ p: 2, m: 2, maxWidth: 300 }}>
      <Typography variant="h6" gutterBottom>
        🧪 Teste da Sidebar
      </Typography>
      
      <List>
        {menuItems.map((item) => (
          <ListItem
            key={item.path}
            button
            onClick={() => handleNavigation(item.path)}
            sx={{
              borderRadius: 1,
              mb: 1,
              '&:hover': {
                background: '#f3f4f6',
              },
            }}
          >
            <ListItemIcon sx={{ color: '#667eea' }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItem>
        ))}
      </List>
      
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        Clique nos itens para testar a navegação
      </Typography>
    </Paper>
  );
};

export default SidebarTest;
