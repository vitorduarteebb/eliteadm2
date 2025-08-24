/**
 * 🎓 Gerenciamento de Treinamento - PortalAuto Modern
 * Módulo exclusivo para administradores gerenciarem trilhas, conteúdos e conquistas
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import { useMediaQuery } from 'react-responsive';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  useTheme,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  School as SchoolIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  EmojiEvents as TrophyIcon,
  Book as BookIcon,
  VideoLibrary as VideoIcon,
  Quiz as QuizIcon,
  Star as StarIcon,
  Lock as LockIcon,
} from '@mui/icons-material';
import { Navigate } from 'react-router-dom';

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

// Interfaces para os dados
interface TrainingCourse {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number;
  isActive: boolean;
  lessonsCount: number;
  createdAt: Date;
}

interface Lesson {
  id: string;
  title: string;
  description: string;
  type: 'video' | 'text' | 'quiz' | 'interactive';
  duration: number;
  contentUrl: string;
  courseId: string;
  createdAt: Date;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  points: number;
  icon: string;
  isActive: boolean;
  createdAt: Date;
}

const TrainingManagement: React.FC = () => {
  const { user, isAdmin, canManageTraining } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const [tabValue, setTabValue] = useState(0);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogType, setDialogType] = useState<'course' | 'lesson' | 'achievement'>('course');
  const [editingItem, setEditingItem] = useState<TrainingCourse | Lesson | Achievement | null>(null);
  
  // Estados para os dados reais
  const [courses, setCourses] = useState<TrainingCourse[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  
  // Carregar dados da API
  useEffect(() => {
    fetchCourses();
    fetchLessons();
  }, []);
  
  const fetchCourses = async () => {
    try {
      const response = await fetch('/api/training/courses/');
      if (response.ok) {
        const data = await response.json();
        setCourses(data);
      }
    } catch (error) {
      console.error('Erro ao carregar cursos:', error);
    }
  };
  
  const fetchLessons = async () => {
    try {
      // Por enquanto, vamos usar dados mockados
      // TODO: Implementar API para listar aulas
      setLessons([]);
    } catch (error) {
      console.error('Erro ao carregar aulas:', error);
    }
  };
  
  // Estados para formulários
  const [courseForm, setCourseForm] = useState<{
    title: string;
    description: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    duration: number;
    isActive: boolean;
  }>({
    title: '',
    description: '',
    difficulty: 'beginner',
    duration: 1,
    isActive: true,
  });
  
  const [lessonForm, setLessonForm] = useState<{
    title: string;
    description: string;
    type: 'video' | 'text' | 'quiz' | 'interactive';
    duration: number;
    contentUrl: string;
    courseId: string;
  }>({
    title: '',
    description: '',
    type: 'video',
    duration: 30,
    contentUrl: '',
    courseId: '',
  });
  
  const [achievementForm, setAchievementForm] = useState<{
    name: string;
    description: string;
    points: number;
    icon: string;
    isActive: boolean;
  }>({
    name: '',
    description: '',
    points: 50,
    icon: '🎓',
    isActive: true,
  });
  
  // Estados para feedback
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'info' | 'warning',
  });

  // Verificar se o usuário é administrador
  if (!user || (!isAdmin && !canManageTraining)) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleOpenDialog = (type: 'course' | 'lesson' | 'achievement', item?: TrainingCourse | Lesson | Achievement) => {
    setDialogType(type);
    setEditingItem(item || null);
    
    // Preencher formulário se estiver editando
    if (item) {
      if (type === 'course') {
        const course = item as TrainingCourse;
        setCourseForm({
          title: course.title,
          description: course.description,
          difficulty: course.difficulty,
          duration: course.duration,
          isActive: course.isActive,
        });
      } else if (type === 'lesson') {
        const lesson = item as Lesson;
        setLessonForm({
          title: lesson.title,
          description: lesson.description,
          type: lesson.type,
          duration: lesson.duration,
          contentUrl: lesson.contentUrl,
          courseId: lesson.courseId,
        });
      } else if (type === 'achievement') {
        const achievement = item as Achievement;
        setAchievementForm({
          name: achievement.name,
          description: achievement.description,
          points: achievement.points,
          icon: achievement.icon,
          isActive: achievement.isActive,
        });
      }
    } else {
      // Limpar formulários para criação
      setCourseForm({
        title: '',
        description: '',
        difficulty: 'beginner',
        duration: 1,
        isActive: true,
      });
      setLessonForm({
        title: '',
        description: '',
        type: 'video',
        duration: 30,
        contentUrl: '',
        courseId: courses.length > 0 ? courses[0].id : '',
      });
      setAchievementForm({
        name: '',
        description: '',
        points: 50,
        icon: '🎓',
        isActive: true,
      });
    }
    
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingItem(null);
  };

  const showSnackbar = (message: string, severity: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Funções de salvamento
  const handleSaveCourse = async () => {
    if (!courseForm.title.trim() || !courseForm.description.trim()) {
      showSnackbar('Preencha todos os campos obrigatórios', 'error');
      return;
    }

    try {
      if (editingItem) {
        // TODO: Implementar edição via API
        showSnackbar('Edição será implementada em breve!', 'info');
      } else {
        // Criar novo curso via API
        const response = await fetch('/api/training/courses/create/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: courseForm.title,
            description: courseForm.description,
            duration: courseForm.duration,
            is_active: courseForm.isActive,
          }),
        });
        
        if (response.ok) {
          const newCourse = await response.json();
          setCourses([...courses, newCourse]);
          showSnackbar('Trilha criada com sucesso!');
          fetchCourses(); // Recarregar dados
        } else {
          showSnackbar('Erro ao criar trilha', 'error');
        }
      }
    } catch (error) {
      console.error('Erro ao salvar curso:', error);
      showSnackbar('Erro ao salvar trilha', 'error');
    }
    
    handleCloseDialog();
  };

  const handleSaveLesson = () => {
    if (!lessonForm.title.trim() || !lessonForm.description.trim() || !lessonForm.contentUrl.trim()) {
      showSnackbar('Preencha todos os campos obrigatórios', 'error');
      return;
    }

    if (editingItem) {
      // Editar aula existente
      const updatedLessons = lessons.map(lesson => 
        lesson.id === editingItem.id 
          ? {
              ...lesson,
              title: lessonForm.title,
              description: lessonForm.description,
              type: lessonForm.type,
              duration: lessonForm.duration,
              contentUrl: lessonForm.contentUrl,
              courseId: lessonForm.courseId,
            }
          : lesson
      );
      setLessons(updatedLessons);
      showSnackbar('Aula atualizada com sucesso!');
    } else {
      // Criar nova aula
      const newLesson: Lesson = {
        id: Date.now().toString(),
        title: lessonForm.title,
        description: lessonForm.description,
        type: lessonForm.type,
        duration: lessonForm.duration,
        contentUrl: lessonForm.contentUrl,
        courseId: lessonForm.courseId,
        createdAt: new Date(),
      };
      setLessons([...lessons, newLesson]);
      
      // Atualizar contador de aulas no curso
      const updatedCourses = courses.map(course => 
        course.id === lessonForm.courseId 
          ? { ...course, lessonsCount: course.lessonsCount + 1 }
          : course
      );
      setCourses(updatedCourses);
      
      showSnackbar('Aula criada com sucesso!');
    }
    
    handleCloseDialog();
  };

  const handleSaveAchievement = () => {
    if (!achievementForm.name.trim() || !achievementForm.description.trim()) {
      showSnackbar('Preencha todos os campos obrigatórios', 'error');
      return;
    }

    if (editingItem) {
      // Editar conquista existente
      const updatedAchievements = achievements.map(achievement => 
        achievement.id === editingItem.id 
          ? {
              ...achievement,
              name: achievementForm.name,
              description: achievementForm.description,
              points: achievementForm.points,
              icon: achievementForm.icon,
              isActive: achievementForm.isActive,
            }
          : achievement
      );
      setAchievements(updatedAchievements);
      showSnackbar('Conquista atualizada com sucesso!');
    } else {
      // Criar nova conquista
      const newAchievement: Achievement = {
        id: Date.now().toString(),
        name: achievementForm.name,
        description: achievementForm.description,
        points: achievementForm.points,
        icon: achievementForm.icon,
        isActive: achievementForm.isActive,
        createdAt: new Date(),
      };
      setAchievements([...achievements, newAchievement]);
      showSnackbar('Conquista criada com sucesso!');
    }
    
    handleCloseDialog();
  };

  // Funções de exclusão
  const handleDeleteCourse = (courseId: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta trilha?')) {
      setCourses(courses.filter(course => course.id !== courseId));
      // Remover aulas associadas
      setLessons(lessons.filter(lesson => lesson.courseId !== courseId));
      showSnackbar('Trilha excluída com sucesso!');
    }
  };

  const handleDeleteLesson = (lessonId: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta aula?')) {
      const lesson = lessons.find(l => l.id === lessonId);
      setLessons(lessons.filter(l => l.id !== lessonId));
      
      // Atualizar contador de aulas no curso
      if (lesson) {
        const updatedCourses = courses.map(course => 
          course.id === lesson.courseId 
            ? { ...course, lessonsCount: Math.max(0, course.lessonsCount - 1) }
            : course
        );
        setCourses(updatedCourses);
      }
      
      showSnackbar('Aula excluída com sucesso!');
    }
  };

  const handleDeleteAchievement = (achievementId: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta conquista?')) {
      setAchievements(achievements.filter(achievement => achievement.id !== achievementId));
      showSnackbar('Conquista excluída com sucesso!');
    }
  };

  // Funções de toggle de status
  const handleToggleCourseStatus = (courseId: string) => {
    const updatedCourses = courses.map(course => 
      course.id === courseId 
        ? { ...course, isActive: !course.isActive }
        : course
    );
    setCourses(updatedCourses);
    showSnackbar('Status da trilha atualizado!');
  };

  const handleToggleAchievementStatus = (achievementId: string) => {
    const updatedAchievements = achievements.map(achievement => 
      achievement.id === achievementId 
        ? { ...achievement, isActive: !achievement.isActive }
        : achievement
    );
    setAchievements(updatedAchievements);
    showSnackbar('Status da conquista atualizado!');
  };

  const getDialogTitle = () => {
    if (editingItem) {
      switch (dialogType) {
        case 'course':
          return 'Editar Trilha de Treinamento';
        case 'lesson':
          return 'Editar Aula';
        case 'achievement':
          return 'Editar Conquista';
        default:
          return 'Editar Item';
      }
    } else {
      switch (dialogType) {
        case 'course':
          return 'Criar Nova Trilha de Treinamento';
        case 'lesson':
          return 'Adicionar Nova Aula';
        case 'achievement':
          return 'Criar Nova Conquista';
        default:
          return 'Criar Novo Item';
      }
    }
  };

  const renderCourseForm = () => (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Nome da Trilha *"
          placeholder="Ex: Legislação de Trânsito"
          variant="outlined"
          value={courseForm.title}
          onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
          required
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Descrição *"
          placeholder="Descreva o objetivo desta trilha de treinamento"
          variant="outlined"
          multiline
          rows={3}
          value={courseForm.description}
          onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
          required
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <FormControl fullWidth required>
          <InputLabel>Nível de Dificuldade</InputLabel>
          <Select 
            label="Nível de Dificuldade"
            value={courseForm.difficulty}
            onChange={(e) => setCourseForm({ ...courseForm, difficulty: e.target.value as 'beginner' | 'intermediate' | 'advanced' })}
          >
            <MenuItem value="beginner">Iniciante</MenuItem>
            <MenuItem value="intermediate">Intermediário</MenuItem>
            <MenuItem value="advanced">Avançado</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Duração Estimada (horas) *"
          type="number"
          variant="outlined"
          value={courseForm.duration}
          onChange={(e) => setCourseForm({ ...courseForm, duration: parseInt(e.target.value) || 1 })}
          inputProps={{ min: 1 }}
          required
        />
      </Grid>
      <Grid item xs={12}>
        <FormControlLabel
          control={
            <Switch 
              checked={courseForm.isActive}
              onChange={(e) => setCourseForm({ ...courseForm, isActive: e.target.checked })}
            />
          }
          label="Trilha Ativa"
        />
      </Grid>
    </Grid>
  );

  const renderLessonForm = () => (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Título da Aula *"
          placeholder="Ex: Sinalização de Trânsito"
          variant="outlined"
          value={lessonForm.title}
          onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
          required
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Descrição *"
          placeholder="Descreva o conteúdo desta aula"
          variant="outlined"
          multiline
          rows={3}
          value={lessonForm.description}
          onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })}
          required
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <FormControl fullWidth required>
          <InputLabel>Tipo de Conteúdo</InputLabel>
          <Select 
            label="Tipo de Conteúdo"
            value={lessonForm.type}
            onChange={(e) => setLessonForm({ ...lessonForm, type: e.target.value as 'video' | 'text' | 'quiz' | 'interactive' })}
          >
            <MenuItem value="video">Vídeo</MenuItem>
            <MenuItem value="text">Texto</MenuItem>
            <MenuItem value="quiz">Questionário</MenuItem>
            <MenuItem value="interactive">Interativo</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Duração (minutos) *"
          type="number"
          variant="outlined"
          value={lessonForm.duration}
          onChange={(e) => setLessonForm({ ...lessonForm, duration: parseInt(e.target.value) || 30 })}
          inputProps={{ min: 1 }}
          required
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="URL do Conteúdo *"
          placeholder="Link para vídeo, documento ou recurso"
          variant="outlined"
          value={lessonForm.contentUrl}
          onChange={(e) => setLessonForm({ ...lessonForm, contentUrl: e.target.value })}
          required
        />
      </Grid>
      {courses.length > 0 && (
        <Grid item xs={12}>
          <FormControl fullWidth required>
            <InputLabel>Trilha de Treinamento</InputLabel>
            <Select 
              label="Trilha de Treinamento"
              value={lessonForm.courseId}
              onChange={(e) => setLessonForm({ ...lessonForm, courseId: e.target.value })}
            >
              {courses.map(course => (
                <MenuItem key={course.id} value={course.id}>
                  {course.title}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      )}
    </Grid>
  );

  const renderAchievementForm = () => (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Nome da Conquista *"
          placeholder="Ex: Primeiro Curso Concluído"
          variant="outlined"
          value={achievementForm.name}
          onChange={(e) => setAchievementForm({ ...achievementForm, name: e.target.value })}
          required
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Descrição *"
          placeholder="Descreva como o usuário conquista este badge"
          variant="outlined"
          multiline
          rows={3}
          value={achievementForm.description}
          onChange={(e) => setAchievementForm({ ...achievementForm, description: e.target.value })}
          required
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Pontos *"
          type="number"
          variant="outlined"
          value={achievementForm.points}
          onChange={(e) => setAchievementForm({ ...achievementForm, points: parseInt(e.target.value) || 0 })}
          inputProps={{ min: 0 }}
          required
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Ícone (emoji) *"
          placeholder="🎓"
          variant="outlined"
          value={achievementForm.icon}
          onChange={(e) => setAchievementForm({ ...achievementForm, icon: e.target.value })}
          required
        />
      </Grid>
      <Grid item xs={12}>
        <FormControlLabel
          control={
            <Switch 
              checked={achievementForm.isActive}
              onChange={(e) => setAchievementForm({ ...achievementForm, isActive: e.target.checked })}
            />
          }
          label="Conquista Ativa"
        />
      </Grid>
    </Grid>
  );

  const renderDialogContent = () => {
    switch (dialogType) {
      case 'course':
        return renderCourseForm();
      case 'lesson':
        return renderLessonForm();
      case 'achievement':
        return renderAchievementForm();
      default:
        return null;
    }
  };

  const handleSave = () => {
    switch (dialogType) {
      case 'course':
        handleSaveCourse();
        break;
      case 'lesson':
        handleSaveLesson();
        break;
      case 'achievement':
        handleSaveAchievement();
        break;
    }
  };

  return (
    <Box>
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
            🎓 Gerenciamento de Treinamento
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Gerencie trilhas de treinamento, conteúdos e conquistas do sistema
          </Typography>
        </Box>
      </motion.div>

      {/* Tabs de Navegação */}
      <Card sx={{ mb: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            aria-label="Gerenciamento de treinamento"
            variant={isMobile ? 'scrollable' : 'fullWidth'}
            scrollButtons="auto"
          >
            <Tab
              icon={<SchoolIcon />}
              label="Trilhas de Treinamento"
              iconPosition="start"
            />
            <Tab
              icon={<BookIcon />}
              label="Conteúdos"
              iconPosition="start"
            />
            <Tab
              icon={<TrophyIcon />}
              label="Conquistas"
              iconPosition="start"
            />
          </Tabs>
        </Box>

        {/* Trilhas de Treinamento */}
        <TabPanel value={tabValue} index={0}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight="600">
              Trilhas de Treinamento ({courses.length})
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog('course')}
              sx={{ borderRadius: 2 }}
            >
              Nova Trilha
            </Button>
          </Box>

          {courses.length === 0 ? (
            <Box
              sx={{
                textAlign: 'center',
                p: 6,
                borderRadius: 3,
                backgroundColor: '#f8fafc',
                border: '2px dashed #667eea',
              }}
            >
              <SchoolIcon sx={{ fontSize: 48, color: '#667eea', mb: 2 }} />
              <Typography variant="h6" color="primary" gutterBottom>
                Nenhuma trilha criada ainda
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Crie sua primeira trilha de treinamento para começar
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenDialog('course')}
                sx={{ borderRadius: 2 }}
              >
                Criar Primeira Trilha
              </Button>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {courses.map((course) => (
                <Grid item xs={12} md={6} lg={4} key={course.id}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <SchoolIcon sx={{ color: '#667eea', mr: 1 }} />
                        <Typography variant="h6" fontWeight="600">
                          {course.title}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {course.description}
                      </Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Chip 
                          label={course.isActive ? 'Ativo' : 'Inativo'} 
                          color={course.isActive ? 'success' : 'default'} 
                          size="small" 
                        />
                        <Chip 
                          label={`${course.lessonsCount} aulas`} 
                          variant="outlined" 
                          size="small" 
                        />
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton 
                          size="small" 
                          color="primary"
                          onClick={() => handleOpenDialog('course', course)}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton 
                          size="small" 
                          color="secondary"
                          onClick={() => handleToggleCourseStatus(course.id)}
                        >
                          {course.isActive ? <PauseIcon /> : <PlayIcon />}
                        </IconButton>
                        <IconButton 
                          size="small" 
                          color="error"
                          onClick={() => handleDeleteCourse(course.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </TabPanel>

        {/* Conteúdos */}
        <TabPanel value={tabValue} index={1}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight="600">
              Conteúdos das Aulas ({lessons.length})
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog('lesson')}
              disabled={courses.length === 0}
              sx={{ borderRadius: 2 }}
            >
              Nova Aula
            </Button>
          </Box>

          {courses.length === 0 ? (
            <Box
              sx={{
                textAlign: 'center',
                p: 6,
                borderRadius: 3,
                backgroundColor: '#f8fafc',
                border: '2px dashed #667eea',
              }}
            >
              <BookIcon sx={{ fontSize: 48, color: '#667eea', mb: 2 }} />
              <Typography variant="h6" color="primary" gutterBottom>
                Crie uma trilha primeiro
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Você precisa criar uma trilha de treinamento antes de adicionar aulas
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenDialog('course')}
                sx={{ borderRadius: 2 }}
              >
                Criar Trilha
              </Button>
            </Box>
          ) : lessons.length === 0 ? (
            <Box
              sx={{
                textAlign: 'center',
                p: 6,
                borderRadius: 3,
                backgroundColor: '#f8fafc',
                border: '2px dashed #667eea',
              }}
            >
              <VideoIcon sx={{ fontSize: 48, color: '#667eea', mb: 2 }} />
              <Typography variant="h6" color="primary" gutterBottom>
                Nenhuma aula criada ainda
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Adicione aulas às suas trilhas de treinamento
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenDialog('lesson')}
                sx={{ borderRadius: 2 }}
              >
                Criar Primeira Aula
              </Button>
            </Box>
          ) : (
            <List>
              {lessons.map((lesson) => {
                const course = courses.find(c => c.id === lesson.courseId);
                return (
                  <ListItem key={lesson.id} sx={{ border: '1px solid #e2e8f0', borderRadius: 2, mb: 2 }}>
                    <ListItemIcon>
                      {lesson.type === 'video' && <VideoIcon color="primary" />}
                      {lesson.type === 'quiz' && <QuizIcon color="secondary" />}
                      {lesson.type === 'text' && <BookIcon color="success" />}
                      {lesson.type === 'interactive' && <StarIcon color="warning" />}
                    </ListItemIcon>
                    <ListItemText
                      primary={lesson.title}
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {lesson.description}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Trilha: {course?.title || 'N/A'} • {lesson.duration} min
                          </Typography>
                        </Box>
                      }
                    />
                    <ListItemSecondaryAction>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Chip label={lesson.type} size="small" variant="outlined" />
                        <IconButton 
                          size="small" 
                          color="primary"
                          onClick={() => handleOpenDialog('lesson', lesson)}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton 
                          size="small" 
                          color="error"
                          onClick={() => handleDeleteLesson(lesson.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </ListItemSecondaryAction>
                  </ListItem>
                );
              })}
            </List>
          )}
        </TabPanel>

        {/* Conquistas */}
        <TabPanel value={tabValue} index={2}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight="600">
              Sistema de Conquistas ({achievements.length})
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog('achievement')}
              sx={{ borderRadius: 2 }}
            >
              Nova Conquista
            </Button>
          </Box>

          {achievements.length === 0 ? (
            <Box
              sx={{
                textAlign: 'center',
                p: 6,
                borderRadius: 3,
                backgroundColor: '#f8fafc',
                border: '2px dashed #667eea',
              }}
            >
              <TrophyIcon sx={{ fontSize: 48, color: '#667eea', mb: 2 }} />
              <Typography variant="h6" color="primary" gutterBottom>
                Nenhuma conquista criada ainda
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Crie conquistas para motivar os usuários
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenDialog('achievement')}
                sx={{ borderRadius: 2 }}
              >
                Criar Primeira Conquista
              </Button>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {achievements.map((achievement) => (
                <Grid item xs={12} md={6} lg={4} key={achievement.id}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h3" sx={{ mr: 2 }}>
                          {achievement.icon}
                        </Typography>
                        <Box>
                          <Typography variant="h6" fontWeight="600">
                            {achievement.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {achievement.points} pontos
                          </Typography>
                        </Box>
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {achievement.description}
                      </Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Chip 
                          label={achievement.isActive ? 'Ativo' : 'Inativo'} 
                          color={achievement.isActive ? 'success' : 'default'} 
                          size="small" 
                        />
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <IconButton 
                            size="small" 
                            color="primary"
                            onClick={() => handleOpenDialog('achievement', achievement)}
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton 
                            size="small" 
                            color="secondary"
                            onClick={() => handleToggleAchievementStatus(achievement.id)}
                          >
                            {achievement.isActive ? <PauseIcon /> : <PlayIcon />}
                          </IconButton>
                          <IconButton 
                            size="small" 
                            color="error"
                            onClick={() => handleDeleteAchievement(achievement.id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </TabPanel>
      </Card>

      {/* Dialog para criar/editar itens */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {getDialogTitle()}
        </DialogTitle>
        <DialogContent>
          {renderDialogContent()}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} color="inherit">
            Cancelar
          </Button>
          <Button onClick={handleSave} variant="contained">
            {editingItem ? 'Atualizar' : 'Salvar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar para feedback */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default TrainingManagement;
