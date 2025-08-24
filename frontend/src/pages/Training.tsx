/**
 * 🚀 Página de Treinamento Responsiva - PortalAuto Modern
 * Sistema de treinamento mobile-first e funcional
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useMediaQuery } from 'react-responsive';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  LinearProgress,
  Avatar,
  useTheme,
  Tabs,
  Tab,
} from '@mui/material';
import {
  School as SchoolIcon,
  PlayCircle as PlayIcon,
  CheckCircle as CheckIcon,
  Lock as LockIcon,
  Timer as TimerIcon,
  Star as StarIcon,
  CalendarToday as CalendarTodayIcon,
} from '@mui/icons-material';

interface Course {
  id: number;
  title: string;
  description: string;
  duration: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  lessons_count: number;
}

const Training: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const [activeTab, setActiveTab] = useState(0);
  const navigate = useNavigate();

  // Estado para cursos reais (será populado via API)
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  // Carregar cursos reais da API
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/training/courses/');
        if (response.ok) {
          const data = await response.json();
          setCourses(data);
        } else {
          setCourses([]);
        }
      } catch (error) {
        console.error('Erro ao carregar cursos:', error);
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const categories = ['Todos', 'Teoria', 'Prática', 'Técnica', 'Segurança', 'Sustentabilidade'];

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const filteredCourses = activeTab === 0 
    ? courses 
    : courses.filter(course => course.is_active);

  const handleCourseClick = (courseId: number) => {
    navigate(`/training/course/${courseId}`);
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
      {/* Header */}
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
            Área de Treinamento 🎓
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Acesse os cursos disponíveis e continue seu desenvolvimento profissional
          </Typography>
        </Box>
      </motion.div>

      {/* Tabs de Categorias */}
      <Box sx={{ mb: 4 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant={isMobile ? 'scrollable' : 'fullWidth'}
          scrollButtons={isMobile ? 'auto' : false}
          sx={{
            '& .MuiTab-root': {
              minWidth: { xs: 'auto', sm: 120 },
              fontSize: { xs: '0.875rem', sm: '1rem' },
            },
          }}
        >
          {categories.map((category, index) => (
            <Tab
              key={category}
              label={category}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
              }}
            />
          ))}
        </Tabs>
      </Box>

      {/* Grid de Cursos */}
      <Grid container spacing={3}>
        {filteredCourses.map((course, index) => (
          <Grid item xs={12} sm={6} lg={4} key={course.id}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                sx={{
                  height: '100%',
                  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                  border: '1px solid #e2e8f0',
                  transition: 'all 0.3s ease',
                  cursor: course.is_active ? 'pointer' : 'not-allowed',
                  '&:hover': {
                    transform: course.is_active ? 'translateY(-4px)' : 'none',
                    boxShadow: course.is_active ? '0 8px 25px rgba(0, 0, 0, 0.15)' : 'none',
                  },
                }}
                onClick={() => handleCourseClick(course.id)}
              >
                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                  {/* Header do Curso */}
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                    <Avatar
                      sx={{
                        bgcolor: course.is_active ? '#10b981' : '#6b7280',
                        width: { xs: 48, sm: 56 },
                        height: { xs: 48, sm: 56 },
                        mr: 2,
                      }}
                    >
                      {course.is_active ? <SchoolIcon /> : <LockIcon />}
                    </Avatar>
                    
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography
                        variant={isMobile ? 'h6' : 'h5'}
                        component="h3"
                        fontWeight="600"
                        gutterBottom
                        sx={{
                          color: course.is_active ? 'text.primary' : 'text.disabled',
                        }}
                      >
                        {course.title}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Chip
                          label={course.is_active ? 'Ativo' : 'Inativo'}
                          size="small"
                          sx={{
                            backgroundColor: course.is_active ? '#10b981' : '#6b7280',
                            color: 'white',
                            fontSize: '0.75rem',
                          }}
                        />
                        <Chip
                          label={`${course.lessons_count} aulas`}
                          size="small"
                          sx={{
                            backgroundColor: '#667eea',
                            color: 'white',
                            fontSize: '0.75rem',
                          }}
                        />
                      </Box>
                    </Box>
                  </Box>

                  {/* Descrição */}
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2, lineHeight: 1.6 }}
                  >
                    {course.description}
                  </Typography>

                  {/* Informações do Curso */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <TimerIcon fontSize="small" color="action" />
                      <Typography variant="caption" color="text.secondary">
                        {course.duration} min
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <SchoolIcon fontSize="small" color="action" />
                      <Typography variant="caption" color="text.secondary">
                        {course.lessons_count} aulas
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <CalendarTodayIcon fontSize="small" color="action" />
                      <Typography variant="caption" color="text.secondary">
                        {new Date(course.created_at).toLocaleDateString('pt-BR')}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Botão de Ação */}
                  <Button
                    variant="contained"
                    fullWidth
                    disabled={!course.is_active}
                    startIcon={<PlayIcon />}
                    sx={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                      },
                      textTransform: 'none',
                      fontWeight: 600,
                    }}
                  >
                    {course.is_active ? 'Começar' : 'Indisponível'}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>

      {/* Estado de Loading */}
      {loading && (
        <Box
          sx={{
            textAlign: 'center',
            py: 8,
            px: 4,
          }}
        >
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Carregando cursos...
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Aguarde enquanto buscamos os cursos disponíveis
          </Typography>
        </Box>
      )}

      {/* Mensagem quando não há cursos */}
      {!loading && filteredCourses.length === 0 && (
        <Box
          sx={{
            textAlign: 'center',
            py: 8,
            px: 4,
          }}
        >
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Nenhum curso disponível no momento
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Os cursos serão carregados automaticamente quando estiverem disponíveis
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default Training;
