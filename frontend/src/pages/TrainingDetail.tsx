/**
 * 🎯 Página de Detalhes da Trilha - PortalAuto Modern
 * Mostra todas as informações da trilha e permite marcar como concluída
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useMediaQuery } from 'react-responsive';
import { useAuth } from '../contexts/AuthContext';
import {
  Box,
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
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControlLabel,
  Switch,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  School as SchoolIcon,
  PlayCircle as PlayIcon,
  CheckCircle as CheckIcon,
  Lock as LockIcon,
  Timer as TimerIcon,
  Star as StarIcon,
  CalendarToday as CalendarTodayIcon,
  ArrowBack as ArrowBackIcon,
  YouTube as YouTubeIcon,
  Description as DescriptionIcon,
  Assignment as AssignmentIcon,
  EmojiEvents as TrophyIcon,
  Close as CloseIcon,
} from '@mui/icons-material';

interface Lesson {
  id: number;
  title: string;
  description?: string;
  content_type: 'video' | 'text' | 'quiz' | 'assignment';
  content_url?: string;
  content_text?: string;
  duration?: number;
  is_completed?: boolean;
  order?: number;
}

interface Course {
  id: number;
  title: string;
  description?: string;
  duration?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  lessons_count?: number;
  lessons?: Lesson[];
  category?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  instructor?: string;
  tags?: string[];
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`training-tabpanel-${index}`}
      aria-labelledby={`training-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const TrainingDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState(0);
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [completionDialog, setCompletionDialog] = useState(false);
  const [completionNote, setCompletionNote] = useState('');
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'warning' | 'info';
  }>({
    open: false,
    message: '',
    severity: 'info',
  });

  // Carregar detalhes do curso
  useEffect(() => {
    const fetchCourseDetail = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/training/courses/${id}/`);
        if (response.ok) {
          const data = await response.json();
          setCourse(data);
        } else {
          console.error('Erro ao carregar curso:', response.status);
        }
      } catch (error) {
        console.error('Erro ao carregar curso:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCourseDetail();
    }
  }, [id]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleLessonComplete = async (lessonId: number) => {
    try {
      const response = await fetch(`/api/training/lessons/${lessonId}/complete/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (response.ok) {
        // Atualizar estado local
        if (course && course.lessons) {
          const updatedLessons = course.lessons.map(lesson =>
            lesson.id === lessonId ? { ...lesson, is_completed: true } : lesson
          );
          setCourse({ ...course, lessons: updatedLessons });
        }
        showSnackbar('Aula marcada como concluída!', 'success');
      }
    } catch (error) {
      console.error('Erro ao marcar aula como concluída:', error);
      showSnackbar('Erro ao marcar aula como concluída', 'error');
    }
  };

  const handleCourseComplete = async () => {
    try {
      const response = await fetch(`/api/training/courses/${id}/complete/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note: completionNote }),
        credentials: 'include',
      });

      if (response.ok) {
        showSnackbar('Trilha concluída com sucesso! 🎉', 'success');
        setCompletionDialog(false);
        setCompletionNote('');
        // Recarregar dados do curso
        if (id) {
          const response = await fetch(`/api/training/courses/${id}/`);
          if (response.ok) {
            const data = await response.json();
            setCourse(data);
          }
        }
      }
    } catch (error) {
      console.error('Erro ao concluir trilha:', error);
      showSnackbar('Erro ao concluir trilha', 'error');
    }
  };

  const showSnackbar = (message: string, severity: 'success' | 'error' | 'warning' | 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const getDifficultyColor = (difficulty: string | undefined) => {
    if (!difficulty) return '#6b7280';
    
    switch (difficulty) {
      case 'beginner': return '#10b981';
      case 'intermediate': return '#f59e0b';
      case 'advanced': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getContentIcon = (contentType: string) => {
    switch (contentType) {
      case 'video': return <PlayIcon />;
      case 'text': return <DescriptionIcon />;
      case 'quiz': return <AssignmentIcon />;
      case 'assignment': return <AssignmentIcon />;
      default: return <DescriptionIcon />;
    }
  };

  if (loading) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography variant="h6" color="text.secondary">
          Carregando trilha...
        </Typography>
      </Box>
    );
  }

  if (!course) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography variant="h6" color="text.secondary">
          Trilha não encontrada
        </Typography>
        <Button onClick={() => navigate('/training')} sx={{ mt: 2 }}>
          Voltar para treinamentos
        </Button>
      </Box>
    );
  }

  const completedLessons = course?.lessons?.filter(lesson => lesson.is_completed).length || 0;
  const progressPercentage = course?.lessons ? (completedLessons / course.lessons.length) * 100 : 0;
  const isCompleted = progressPercentage === 100;

  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
      {/* Header com Botão Voltar */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/training')} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" component="h1" fontWeight="600">
          {course.title}
        </Typography>
      </Box>

      {/* Card Principal da Trilha */}
      <Card sx={{ mb: 4, background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)' }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          {/* Informações Principais */}
          <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 3 }}>
            <Avatar
              sx={{
                bgcolor: (course.is_active || false) ? '#10b981' : '#6b7280',
                width: { xs: 64, sm: 80 },
                height: { xs: 64, sm: 80 },
                mr: 3,
              }}
            >
              {(course.is_active || false) ? <SchoolIcon /> : <LockIcon />}
            </Avatar>
            
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h5" component="h2" fontWeight="600" gutterBottom>
                {course.title}
              </Typography>
              
              <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                {course.description || 'Descrição não disponível'}
              </Typography>

              {/* Tags e Categorias */}
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                <Chip
                  label={course.category || 'Sem categoria'}
                  size="small"
                  sx={{ backgroundColor: '#667eea', color: 'white' }}
                />
                <Chip
                  label={course.difficulty || 'Não definido'}
                  size="small"
                  sx={{ backgroundColor: getDifficultyColor(course.difficulty), color: 'white' }}
                />
                {course?.tags?.map((tag, index) => (
                  <Chip
                    key={index}
                    label={tag}
                    size="small"
                    variant="outlined"
                  />
                )) || null}
              </Box>

              {/* Estatísticas */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <TimerIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    {course.duration || 0} min
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <SchoolIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    {course.lessons_count || 0} aulas
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <CalendarTodayIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    {course.created_at ? new Date(course.created_at).toLocaleDateString('pt-BR') : 'Data não disponível'}
                  </Typography>
                </Box>
              </Box>

              {/* Progresso */}
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Progresso: {completedLessons}/{course?.lessons?.length || 0} aulas
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {Math.round(progressPercentage)}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={progressPercentage}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: '#e2e8f0',
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 4,
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    },
                  }}
                />
              </Box>

              {/* Botão de Ação */}
              {!isCompleted ? (
                <Button
                  variant="contained"
                  size="large"
                  disabled={!(course.is_active || false)}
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
                  {(course.is_active || false) ? 'Continuar Trilha' : 'Indisponível'}
                </Button>
              ) : (
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<TrophyIcon />}
                  sx={{
                    borderColor: '#10b981',
                    color: '#10b981',
                    textTransform: 'none',
                    fontWeight: 600,
                  }}
                >
                  🎉 Trilha Concluída!
                </Button>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Tabs de Conteúdo */}
      <Card sx={{ mb: 4 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={handleTabChange}>
            <Tab label="Aulas" icon={<SchoolIcon />} iconPosition="start" />
            <Tab label="Conteúdo" icon={<DescriptionIcon />} iconPosition="start" />
            <Tab label="Progresso" icon={<CheckIcon />} iconPosition="start" />
          </Tabs>
        </Box>

        {/* Tab: Aulas */}
        <TabPanel value={activeTab} index={0}>
          <List>
            {course?.lessons?.map((lesson, index) => (
              <React.Fragment key={lesson.id}>
                <ListItem
                  sx={{
                    border: '1px solid #e2e8f0',
                    borderRadius: 2,
                    mb: 1,
                    '&:hover': {
                      backgroundColor: '#f8fafc',
                    },
                  }}
                >
                  <ListItemIcon>
                    <Avatar
                      sx={{
                        bgcolor: (lesson.is_completed || false) ? '#10b981' : '#667eea',
                        width: 40,
                        height: 40,
                      }}
                    >
                      {(lesson.is_completed || false) ? <CheckIcon /> : getContentIcon(lesson.content_type)}
                    </Avatar>
                  </ListItemIcon>
                  
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="subtitle1" fontWeight="600">
                          {lesson.order || index + 1}. {lesson.title}
                        </Typography>
                        {(lesson.is_completed || false) && (
                          <Chip
                            label="Concluída"
                            size="small"
                            sx={{ backgroundColor: '#10b981', color: 'white' }}
                          />
                        )}
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          {lesson.description || 'Descrição não disponível'}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <TimerIcon fontSize="small" color="action" />
                            <Typography variant="caption" color="text.secondary">
                              {lesson.duration || 0} min
                            </Typography>
                          </Box>
                          <Chip
                            label={lesson.content_type}
                            size="small"
                            variant="outlined"
                          />
                        </Box>
                      </Box>
                    }
                  />
                  
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {lesson.content_url && (
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => window.open(lesson.content_url, '_blank')}
                      >
                        <YouTubeIcon />
                      </IconButton>
                    )}
                    
                    {!(lesson.is_completed || false) && (
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<CheckIcon />}
                        onClick={() => handleLessonComplete(lesson.id)}
                        sx={{ textTransform: 'none' }}
                      >
                        Concluir
                      </Button>
                    )}
                  </Box>
                </ListItem>
                {index < (course?.lessons?.length || 0) - 1 && <Divider />}
              </React.Fragment>
            )) || (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body1" color="text.secondary">
                  Nenhuma aula disponível para este curso.
                </Typography>
              </Box>
            )}
          </List>
        </TabPanel>

        {/* Tab: Conteúdo */}
        <TabPanel value={activeTab} index={1}>
          <Typography variant="h6" gutterBottom>
            Conteúdo da Trilha
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Esta trilha contém uma combinação de vídeos, textos e atividades práticas para 
            garantir um aprendizado completo e interativo.
          </Typography>
          
          {/* Estatísticas de Conteúdo */}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 }}>
            <Card sx={{ minWidth: 120, textAlign: 'center' }}>
              <CardContent>
                <Typography variant="h4" color="primary">
                  {course?.lessons?.filter(l => l.content_type === 'video').length || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Vídeos
                </Typography>
              </CardContent>
            </Card>
            
            <Card sx={{ minWidth: 120, textAlign: 'center' }}>
              <CardContent>
                <Typography variant="h4" color="primary">
                  {course?.lessons?.filter(l => l.content_type === 'text').length || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Textos
                </Typography>
              </CardContent>
            </Card>
            
            <Card sx={{ minWidth: 120, textAlign: 'center' }}>
              <CardContent>
                <Typography variant="h4" color="primary">
                  {course?.lessons?.filter(l => l.content_type === 'quiz').length || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Quizzes
                </Typography>
              </CardContent>
            </Card>
          </Box>
        </TabPanel>

        {/* Tab: Progresso */}
        <TabPanel value={activeTab} index={2}>
          <Typography variant="h6" gutterBottom>
            Seu Progresso
          </Typography>
          
          <Box sx={{ mb: 3 }}>
            <Typography variant="body1" gutterBottom>
              Progresso Geral: {Math.round(progressPercentage)}%
            </Typography>
            <LinearProgress
              variant="determinate"
              value={progressPercentage}
              sx={{
                height: 12,
                borderRadius: 6,
                backgroundColor: '#e2e8f0',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 6,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                },
              }}
            />
          </Box>

          <Box sx={{ mb: 3 }}>
            <Typography variant="body1" gutterBottom>
              Aulas Concluídas: {completedLessons}/{course?.lessons?.length || 0}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {course?.lessons?.map((lesson) => (
                <Chip
                  key={lesson.id}
                  label={lesson.title}
                  size="small"
                  color={(lesson.is_completed || false) ? 'success' : 'default'}
                  variant={(lesson.is_completed || false) ? 'filled' : 'outlined'}
                />
              )) || (
                <Typography variant="body2" color="text.secondary">
                  Nenhuma aula disponível
                </Typography>
              )}
            </Box>
          </Box>

          {isCompleted && (
            <Alert severity="success" sx={{ mb: 2 }}>
              🎉 Parabéns! Você concluiu esta trilha com sucesso!
            </Alert>
          )}

          {!isCompleted && completedLessons > 0 && (
            <Button
              variant="contained"
              size="large"
              startIcon={<TrophyIcon />}
              onClick={() => setCompletionDialog(true)}
              sx={{
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                },
                textTransform: 'none',
                fontWeight: 600,
              }}
            >
              Marcar Trilha como Concluída
            </Button>
          )}
        </TabPanel>
      </Card>

      {/* Dialog de Conclusão */}
      <Dialog open={completionDialog} onClose={() => setCompletionDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="h6">Concluir Trilha</Typography>
            <IconButton onClick={() => setCompletionDialog(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Parabéns por concluir a trilha "{course.title}"! 🎉
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Deixe uma observação sobre sua experiência (opcional):
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            placeholder="Compartilhe sua experiência com esta trilha..."
            value={completionNote}
            onChange={(e) => setCompletionNote(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCompletionDialog(false)} color="inherit">
            Cancelar
          </Button>
          <Button onClick={handleCourseComplete} variant="contained" color="success">
            Concluir Trilha
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default TrainingDetail;
