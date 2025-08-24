/**
 * 🚀 Módulos do Dashboard - PortalAuto Modern
 * Navegação para todas as funcionalidades do sistema
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useMediaQuery } from 'react-responsive';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Avatar,
  useTheme,
} from '@mui/material';
import {
  School as SchoolIcon,
  SmartToy as AIIcon,
} from '@mui/icons-material';

interface Module {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  route: string;
  badge?: string;
}

const DashboardModules: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const isTablet = useMediaQuery({ minWidth: 769, maxWidth: 1024 });

  const modules: Module[] = [
    {
      id: 'ayumi',
      title: 'Ayumi - IA',
      description: 'Assistente de IA para dúvidas',
      icon: <AIIcon />,
      color: '#8b5cf6',
      route: '/ayumi',
      badge: 'IA ativa',
    },
    {
      id: 'training',
      title: 'Treinamentos',
      description: 'Cursos e aulas interativas',
      icon: <SchoolIcon />,
      color: '#667eea',
      route: '/training',
      badge: '12 cursos',
    },
  ];

  const handleModuleClick = (module: Module) => {
    // Por enquanto, mostrar toast informativo
    // TODO: Implementar navegação real quando as páginas estiverem prontas
    console.log(`Navegando para: ${module.route}`);
    
    // Se for treinamento ou ayumi, navegar para a página existente
    if (module.id === 'training') {
      navigate('/training');
    } else if (module.id === 'ayumi') {
      navigate('/ayumi');
    } else {
      // Para outros módulos, mostrar mensagem de desenvolvimento
      alert(`Módulo ${module.title} em desenvolvimento!\nSerá implementado em breve.`);
    }
  };

  return (
    <Box sx={{ mt: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Typography
          variant={isMobile ? 'h5' : 'h4'}
          component="h2"
          fontWeight="600"
          gutterBottom
          sx={{ mb: 3 }}
        >
          🚀 Módulos do Sistema
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Acesse todas as funcionalidades do PortalAuto
        </Typography>
      </motion.div>

      <Grid container spacing={3}>
        {modules.map((module, index) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={module.id}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                  border: '1px solid #e2e8f0',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: `0 8px 25px ${module.color}20`,
                    borderColor: module.color,
                  },
                }}
                onClick={() => handleModuleClick(module)}
              >
                <CardContent sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center' }}>
                  <Avatar
                    sx={{
                      bgcolor: module.color,
                      width: { xs: 56, sm: 64 },
                      height: { xs: 56, sm: 64 },
                      mx: 'auto',
                      mb: 2,
                      fontSize: { xs: '1.5rem', sm: '2rem' },
                    }}
                  >
                    {module.icon}
                  </Avatar>
                  
                  <Typography
                    variant={isMobile ? 'h6' : 'h6'}
                    component="h3"
                    fontWeight="600"
                    gutterBottom
                    sx={{ mb: 1 }}
                  >
                    {module.title}
                  </Typography>
                  
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2, minHeight: '2.5rem' }}
                  >
                    {module.description}
                  </Typography>
                  
                  {module.badge && (
                    <Box
                      sx={{
                        display: 'inline-block',
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 1,
                        backgroundColor: `${module.color}15`,
                        border: `1px solid ${module.color}30`,
                      }}
                    >
                      <Typography
                        variant="caption"
                        color={module.color}
                        fontWeight="600"
                        fontSize="0.7rem"
                      >
                        {module.badge}
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default DashboardModules;
