/**
 * 🚀 Dashboard Responsivo - PortalAuto Modern
 * Dashboard adaptativo que funciona perfeitamente em qualquer dispositivo
 */

import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import { useMediaQuery } from 'react-responsive';
import {
  Box,
  Typography,
  Chip,
  useTheme,
} from '@mui/material';
import {
  School as SchoolIcon,
} from '@mui/icons-material';
import DashboardModules from '../components/dashboard/DashboardModules';


const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const isTablet = useMediaQuery({ minWidth: 769, maxWidth: 1024 });



  return (
    <Box>
      {/* Header do Dashboard */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ mb: 4 }}>
          <Typography
            variant={isMobile ? 'h4' : 'h3'}
            component="h1"
            fontWeight="600"
            gutterBottom
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Bem-vindo de volta, {user?.full_name}! 👋
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Continue seu progresso nos treinamentos e mantenha-se atualizado
          </Typography>
        </Box>
      </motion.div>





      {/* Módulos do Sistema */}
      <DashboardModules />
      
      {/* Mensagem para usuários não-admin */}
      {user?.role !== 'admin' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Box
            sx={{
              textAlign: 'center',
              p: 4,
              mt: 4,
              borderRadius: 3,
              backgroundColor: '#f8fafc',
              border: '2px dashed #667eea',
            }}
          >
            <Typography variant="h6" color="primary" fontWeight="600" gutterBottom>
              🎯 Bem-vindo ao PortalAuto!
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
              Seu dashboard está sendo configurado. Em breve você terá acesso a:
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Chip label="🎓 Trilhas de Treinamento" variant="outlined" />
              <Chip label="📚 Conteúdos Educativos" variant="outlined" />
              <Chip label="🏆 Sistema de Conquistas" variant="outlined" />
              <Chip label="🤖 Assistente Ayumi" variant="outlined" />
            </Box>
          </Box>
        </motion.div>
      )}
    </Box>
  );
};

export default Dashboard;
