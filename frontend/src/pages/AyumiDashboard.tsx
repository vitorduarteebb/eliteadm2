/**
 * 🤖 Dashboard de Gerenciamento da Ayumi - PortalAuto Modern
 * Monitoramento completo da IA com estatísticas e métricas
 */

import React, { useState, useEffect, useCallback } from 'react';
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
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  useTheme,
  Alert,
  CircularProgress,
  Badge,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import {
  SmartToy as AIIcon,
  TrendingUp as TrendingUpIcon,
  QuestionAnswer as QuestionIcon,
  Speed as SpeedIcon,
  Refresh as RefreshIcon,
  Download as DownloadIcon,
  ThumbUp as ThumbUpIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { Navigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// Interfaces para os dados da Ayumi
interface AyumiStats {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  totalUsers: number;
  activeUsers: number;
  satisfactionRate: number;
}

interface FrequentQuestion {
  question: string;
  count: number;
  category: string;
  lastAsked: Date;
  satisfaction: number;
}

interface UserInteraction {
  userId: string;
  username: string;
  requestsCount: number;
  lastInteraction: Date;
  averageSatisfaction: number;
  favoriteTopics: string[];
}

interface PerformanceMetric {
  date: string;
  requests: number;
  responseTime: number;
  successRate: number;
  satisfaction: number;
}

const AyumiDashboard: React.FC = () => {
  const { user } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery({ maxWidth: 768 });

  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(false);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [usersLoading, setUsersLoading] = useState(false);
  const [performanceLoading, setPerformanceLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<AyumiStats>({
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    averageResponseTime: 0,
    totalUsers: 0,
    activeUsers: 0,
    satisfactionRate: 0,
  });

  const [frequentQuestions, setFrequentQuestions] = useState<FrequentQuestion[]>([]);
  const [topUsers, setTopUsers] = useState<UserInteraction[]>([]);
  const [performanceData, setPerformanceData] = useState<PerformanceMetric[]>([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'day' | 'week' | 'month'>('week');

  // Função para carregar dados reais da API da Ayumi
  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Buscar estatísticas reais da Ayumi
      setStatsLoading(true);
      const statsResponse = await fetch('/api/ayumi/stats/', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      } else {
        console.error('Erro ao buscar estatísticas da Ayumi');
        setError('Erro ao carregar estatísticas');
      }
      setStatsLoading(false);

      // Buscar perguntas mais frequentes reais
      setQuestionsLoading(true);
      const questionsResponse = await fetch('/api/ayumi/frequent-questions/', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      if (questionsResponse.ok) {
        const questionsData = await questionsResponse.json();
        setFrequentQuestions(questionsData.map((q: any) => ({
          ...q,
          lastAsked: new Date(q.lastAsked),
        })));
      } else {
        console.error('Erro ao buscar perguntas frequentes');
        setError('Erro ao carregar perguntas frequentes');
      }
      setQuestionsLoading(false);

      // Buscar usuários mais ativos reais
      setUsersLoading(true);
      const usersResponse = await fetch('/api/ayumi/top-users/', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      if (usersResponse.ok) {
        const usersData = await usersResponse.json();
        setTopUsers(usersData.map((u: any) => ({
          ...u,
          lastInteraction: new Date(u.lastInteraction),
        })));
      } else {
        console.error('Erro ao buscar usuários ativos');
        setError('Erro ao carregar usuários ativos');
      }
      setUsersLoading(false);

      // Buscar dados de performance reais
      setPerformanceLoading(true);
      const performanceResponse = await fetch(`/api/ayumi/performance/?timeframe=${selectedTimeframe}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      if (performanceResponse.ok) {
        const performanceData = await performanceResponse.json();
        setPerformanceData(performanceData);
      } else {
        console.error('Erro ao buscar dados de performance');
        setError('Erro ao carregar dados de performance');
      }
      setPerformanceLoading(false);

    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
      setError('Erro de conexão com o servidor');
    } finally {
      setLoading(false);
    }
  }, [selectedTimeframe]);

  // Dados reais da API da Ayumi
  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleRefresh = () => {
    // Recarregar dados da API
    loadDashboardData();
  };

  const handleExportData = () => {
    // Simular exportação de dados
    const dataStr = JSON.stringify({
      stats,
      frequentQuestions,
      topUsers,
      performanceData,
    }, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ayumi-dashboard-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  // Verificar se o usuário é admin
  if (!user || user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  const successRate = ((stats.successfulRequests / stats.totalRequests) * 100).toFixed(1);
  const failureRate = ((stats.failedRequests / stats.totalRequests) * 100).toFixed(1);

  const chartColors = [theme.palette.primary.main, theme.palette.secondary.main, theme.palette.success.main];

  return (
    <Box>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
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
              🤖 Dashboard da Ayumi
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Monitoramento completo da IA - Métricas, performance e insights
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Período</InputLabel>
              <Select
                value={selectedTimeframe}
                label="Período"
                onChange={(e) => setSelectedTimeframe(e.target.value as 'day' | 'week' | 'month')}
              >
                <MenuItem value="day">Hoje</MenuItem>
                <MenuItem value="week">Última Semana</MenuItem>
                <MenuItem value="month">Último Mês</MenuItem>
              </Select>
            </FormControl>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={handleRefresh}
            >
              Atualizar
            </Button>
            <Button
              variant="contained"
              startIcon={<DownloadIcon />}
              onClick={handleExportData}
            >
              Exportar
            </Button>
          </Box>
        </Box>
      </motion.div>

      {/* Tratamento de Erro */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Alert severity="error" sx={{ mb: 3 }}>
            <Typography variant="body2">
              <strong>Erro:</strong> {error}
            </Typography>
          </Alert>
        </motion.div>
      )}

      {/* Cards de Estatísticas Principais */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent>
              {statsLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 80 }}>
                  <CircularProgress size={30} sx={{ color: 'white' }} />
                </Box>
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {stats.totalRequests.toLocaleString()}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      Total de Requisições
                    </Typography>
                  </Box>
                  <AIIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
            <CardContent>
              {statsLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 80 }}>
                  <CircularProgress size={30} sx={{ color: 'white' }} />
                </Box>
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {successRate}%
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      Taxa de Sucesso
                    </Typography>
                  </Box>
                  <TrendingUpIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', color: 'white' }}>
            <CardContent>
              {statsLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 80 }}>
                  <CircularProgress size={30} sx={{ color: 'white' }} />
                </Box>
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {stats.averageResponseTime}s
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      Tempo Médio
                    </Typography>
                  </Box>
                  <SpeedIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', color: 'white' }}>
            <CardContent>
              {statsLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 80 }}>
                  <CircularProgress size={30} sx={{ color: 'white' }} />
                </Box>
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {stats.satisfactionRate}%
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      Satisfação
                    </Typography>
                  </Box>
                  <ThumbUpIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Gráficos e Métricas */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Gráfico de Performance */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📊 Performance da Ayumi (Últimos 7 dias)
              </Typography>
              {performanceLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
                  <CircularProgress size={60} />
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <RechartsTooltip />
                    <Line yAxisId="left" type="monotone" dataKey="requests" stroke={theme.palette.primary.main} name="Requisições" />
                    <Line yAxisId="right" type="monotone" dataKey="responseTime" stroke={theme.palette.secondary.main} name="Tempo (s)" />
                    <Line yAxisId="left" type="monotone" dataKey="successRate" stroke={theme.palette.success.main} name="Sucesso (%)" />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Distribuição de Categorias */}
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                🎯 Distribuição por Categoria
              </Typography>
              {questionsLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
                  <CircularProgress size={60} />
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={frequentQuestions.map(q => ({ name: q.category, value: q.count }))}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, value }: { name: string; value: number }) => `${name}: ${value}`}
                    >
                      {chartColors.map((color, index) => (
                        <Cell key={`cell-${index}`} fill={color} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Perguntas Mais Frequentes */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                ❓ Perguntas Mais Frequentes
              </Typography>
              {questionsLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
                  <CircularProgress size={60} />
                </Box>
              ) : (
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Pergunta</TableCell>
                        <TableCell>Categoria</TableCell>
                        <TableCell align="center">Frequência</TableCell>
                        <TableCell align="center">Satisfação</TableCell>
                        <TableCell align="center">Última Pergunta</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {frequentQuestions.map((question, index) => (
                        <TableRow key={index} hover>
                          <TableCell>
                            <Typography variant="body2" fontWeight="500">
                              {question.question}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={question.category} 
                              size="small" 
                              color="primary" 
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell align="center">
                            <Badge badgeContent={question.count} color="primary">
                              <QuestionIcon color="action" />
                            </Badge>
                          </TableCell>
                          <TableCell align="center">
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Typography variant="body2" sx={{ mr: 1 }}>
                                {question.satisfaction.toFixed(1)}
                              </Typography>
                              <ThumbUpIcon 
                                sx={{ 
                                  fontSize: 16, 
                                  color: question.satisfaction >= 4 ? 'success.main' : 'warning.main' 
                                }} 
                              />
                            </Box>
                          </TableCell>
                          <TableCell align="center">
                            <Typography variant="body2" color="text.secondary">
                              {question.lastAsked.toLocaleDateString('pt-BR')}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Usuários Mais Ativos */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                👥 Usuários Mais Ativos
              </Typography>
              {usersLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
                  <CircularProgress size={60} />
                </Box>
              ) : (
                <List>
                  {topUsers.map((user, index) => (
                    <React.Fragment key={user.userId}>
                      <ListItem>
                        <ListItemIcon>
                          <PersonIcon color="primary" />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="subtitle1" fontWeight="600">
                                @{user.username}
                              </Typography>
                              <Chip 
                                label={`${user.requestsCount} req.`} 
                                size="small" 
                                color="primary" 
                                variant="outlined"
                              />
                            </Box>
                          }
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                Satisfação: {user.averageSatisfaction.toFixed(1)}/5.0
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                Tópicos favoritos: {user.favoriteTopics.join(', ')}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < topUsers.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Métricas de Sistema */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                ⚙️ Métricas do Sistema
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">Usuários Ativos</Typography>
                  <Typography variant="h6" color="primary">
                    {stats.activeUsers}/{stats.totalUsers}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">Taxa de Falha</Typography>
                  <Typography variant="h6" color="error">
                    {failureRate}%
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">Performance</Typography>
                  <Typography variant="h6" color="success.main">
                    {stats.averageResponseTime < 3 ? 'Excelente' : 'Boa'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">Uptime</Typography>
                  <Typography variant="h6" color="success.main">
                    99.8%
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Alertas e Recomendações */}
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                🚨 Alertas e Recomendações
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {stats.failedRequests > 100 && (
                  <Alert severity="warning">
                    <Typography variant="body2">
                      <strong>Taxa de falha alta:</strong> {failureRate}% das requisições estão falhando. 
                      Considere revisar a configuração da API OpenAI.
                    </Typography>
                  </Alert>
                )}
                
                {stats.averageResponseTime > 3 && (
                  <Alert severity="info">
                    <Typography variant="body2">
                      <strong>Tempo de resposta:</strong> A média de {stats.averageResponseTime}s pode ser otimizada. 
                      Considere ajustar os parâmetros do modelo.
                    </Typography>
                  </Alert>
                )}

                {frequentQuestions.some(q => q.satisfaction < 4) && (
                  <Alert severity="info">
                    <Typography variant="body2">
                      <strong>Oportunidade de melhoria:</strong> Algumas perguntas frequentes têm baixa satisfação. 
                      Revise as respostas para essas categorias.
                    </Typography>
                  </Alert>
                )}

                <Alert severity="success">
                  <Typography variant="body2">
                    <strong>Status geral:</strong> A Ayumi está funcionando bem com {successRate}% de sucesso 
                    e {stats.satisfactionRate}% de satisfação dos usuários.
                  </Typography>
                </Alert>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AyumiDashboard;
