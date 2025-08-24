/**
 * 🚀 Página do Chat da Ayumi - PortalAuto Modern
 * Página principal para o assistente de IA
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import { useMediaQuery } from 'react-responsive';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Chip,
  useTheme,
} from '@mui/material';
import {
  SmartToy as AIIcon,
  Psychology as PsychologyIcon,
  School as SchoolIcon,
  AutoAwesome as AutoAwesomeIcon,
  TrendingUp as TrendingUpIcon,
  Lightbulb as LightbulbIcon,
} from '@mui/icons-material';
import AyumiChat from '../components/chat/AyumiChat';

const AyumiChatPage: React.FC = () => {
  const { user } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const isTablet = useMediaQuery({ minWidth: 769, maxWidth: 1024 });

  // Estatísticas do chat
  const chatStats = {
    totalConversations: 24,
    totalMessages: 156,
    averageResponseTime: '2.3s',
    userSatisfaction: '4.8/5.0',
    topicsCovered: 12,
    studyTimeSaved: '8.5h',
  };

  // Recursos da Ayumi
  const features = [
    {
      icon: <SchoolIcon />,
      title: 'Educação Personalizada',
      description: 'Respostas adaptadas ao seu nível de conhecimento e estilo de aprendizado',
      color: '#667eea',
    },
    {
      icon: <PsychologyIcon />,
      title: 'IA Inteligente',
      description: 'Tecnologia avançada que entende contexto e fornece explicações claras',
      color: '#10b981',
    },
    {
      icon: <AutoAwesomeIcon />,
      title: 'Conteúdo Atualizado',
      description: 'Informações sempre atualizadas sobre legislação e normas de trânsito',
      color: '#f59e0b',
    },
    {
      icon: <LightbulbIcon />,
      title: 'Dicas Práticas',
      description: 'Conselhos úteis para o dia a dia e preparação para provas',
      color: '#8b5cf6',
    },
  ];

  // Tópicos populares (serão carregados dinamicamente)
  const [popularTopics, setPopularTopics] = useState<string[]>([]);

  // Carregar tópicos populares da API
  useEffect(() => {
    const fetchPopularTopics = async () => {
      try {
        // TODO: Substituir pela chamada real da API
        // const response = await fetch('/api/training/popular-topics/');
        // const data = await response.json();
        // setPopularTopics(data);
        
        // Por enquanto, array vazio para produção
        setPopularTopics([]);
      } catch (error) {
        console.error('Erro ao carregar tópicos populares:', error);
        setPopularTopics([]);
      }
    };

    fetchPopularTopics();
  }, []);

  return (
    <Box sx={{ minHeight: '100vh', background: '#f8fafc' }}>
      {/* Header da Página */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          py: { xs: 4, sm: 6, md: 8 },
          px: { xs: 2, sm: 3, md: 4 },
        }}
      >
        <Container maxWidth="lg">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: { xs: 80, sm: 100, md: 120 },
                    height: { xs: 80, sm: 100, md: 120 },
                    background: 'rgba(255, 255, 255, 0.2)',
                    borderRadius: '50%',
                    mb: 3,
                  }}
                >
                  <AIIcon
                    sx={{
                      fontSize: { xs: '3rem', sm: '4rem', md: '5rem' },
                    }}
                  />
                </Box>
              </motion.div>

              <Typography
                variant={isMobile ? 'h4' : isTablet ? 'h3' : 'h2'}
                component="h1"
                fontWeight="700"
                gutterBottom
                sx={{ mb: 2 }}
              >
                Conheça a Ayumi! 🤖✨
              </Typography>

              <Typography
                variant={isMobile ? 'h6' : 'h5'}
                sx={{ opacity: 0.9, maxWidth: 800, mx: 'auto', mb: 3 }}
              >
                Sua assistente de IA especializada em educação para autoescolas
              </Typography>

              <Typography
                variant="body1"
                sx={{ opacity: 0.8, maxWidth: 600, mx: 'auto' }}
              >
                A Ayumi combina inteligência artificial avançada com conhecimento especializado 
                para te ajudar a aprender de forma mais eficiente e divertida. 
                Tire suas dúvidas, receba explicações personalizadas e acelere seu aprendizado!
              </Typography>
            </Box>
          </motion.div>
        </Container>
      </Box>

      {/* Estatísticas */}
      <Container maxWidth="lg" sx={{ mt: -4, mb: 6 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <Paper
            elevation={4}
            sx={{
              p: { xs: 2, sm: 3, md: 4 },
              borderRadius: 3,
              background: 'white',
            }}
          >
            <Typography
              variant="h5"
              component="h2"
              fontWeight="600"
              gutterBottom
              sx={{ mb: 3, textAlign: 'center' }}
            >
              📊 Estatísticas do Chat
            </Typography>

            <Grid container spacing={3}>
              {[
                {
                  label: 'Conversas',
                  value: chatStats.totalConversations,
                  icon: <TrendingUpIcon />,
                  color: '#667eea',
                },
                {
                  label: 'Mensagens',
                  value: chatStats.totalMessages,
                  icon: <AIIcon />,
                  color: '#10b981',
                },
                {
                  label: 'Tempo Médio',
                  value: chatStats.averageResponseTime,
                  icon: <AutoAwesomeIcon />,
                  color: '#f59e0b',
                },
                {
                  label: 'Satisfação',
                  value: chatStats.userSatisfaction,
                  icon: <LightbulbIcon />,
                  color: '#8b5cf6',
                },
                {
                  label: 'Tópicos',
                  value: chatStats.topicsCovered,
                  icon: <SchoolIcon />,
                  color: '#ef4444',
                },
                {
                  label: 'Tempo Economizado',
                  value: chatStats.studyTimeSaved,
                  icon: <PsychologyIcon />,
                  color: '#06b6d4',
                },
              ].map((stat, index) => (
                <Grid item xs={6} sm={4} md={2} key={stat.label}>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 + index * 0.1, duration: 0.4 }}
                  >
                    <Box
                      sx={{
                        textAlign: 'center',
                        p: 2,
                        borderRadius: 2,
                        background: `${stat.color}08`,
                        border: `1px solid ${stat.color}20`,
                      }}
                    >
                      <Box
                        sx={{
                          color: stat.color,
                          mb: 1,
                          display: 'flex',
                          justifyContent: 'center',
                        }}
                      >
                        {stat.icon}
                      </Box>
                      <Typography
                        variant="h4"
                        component="div"
                        fontWeight="700"
                        color={stat.color}
                        sx={{ mb: 0.5 }}
                      >
                        {stat.value}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        fontWeight="500"
                      >
                        {stat.label}
                      </Typography>
                    </Box>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </motion.div>
      </Container>

      {/* Recursos da Ayumi */}
      <Container maxWidth="lg" sx={{ mb: 6 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          <Typography
            variant="h4"
            component="h2"
            fontWeight="600"
            gutterBottom
            sx={{ mb: 4, textAlign: 'center' }}
          >
            🚀 Recursos da Ayumi
          </Typography>

          <Grid container spacing={3}>
            {features.map((feature, index) => (
              <Grid item xs={12} sm={6} lg={3} key={feature.title}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + index * 0.1, duration: 0.4 }}
                >
                  <Card
                    sx={{
                      height: '100%',
                      textAlign: 'center',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        boxShadow: `0 12px 30px ${feature.color}20`,
                      },
                    }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Box
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 64,
                          height: 64,
                          background: `${feature.color}15`,
                          borderRadius: '50%',
                          mb: 2,
                          color: feature.color,
                        }}
                      >
                        {feature.icon}
                      </Box>

                      <Typography
                        variant="h6"
                        component="h3"
                        fontWeight="600"
                        gutterBottom
                        sx={{ mb: 2 }}
                      >
                        {feature.title}
                      </Typography>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ lineHeight: 1.6 }}
                      >
                        {feature.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </motion.div>
      </Container>

      {/* Tópicos Populares */}
      <Container maxWidth="lg" sx={{ mb: 6 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
        >
          <Paper
            elevation={2}
            sx={{
              p: { xs: 3, sm: 4 },
              borderRadius: 3,
              background: 'white',
            }}
          >
            <Typography
              variant="h5"
              component="h2"
              fontWeight="600"
              gutterBottom
              sx={{ mb: 3, textAlign: 'center' }}
            >
              🎯 Tópicos Populares
            </Typography>

            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ textAlign: 'center', mb: 4 }}
            >
              Pergunte sobre qualquer um desses tópicos e receba explicações detalhadas da Ayumi
            </Typography>

            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 2,
                justifyContent: 'center',
              }}
            >
              {popularTopics.map((topic, index) => (
                <motion.div
                  key={topic}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.9 + index * 0.1, duration: 0.4 }}
                >
                  <Chip
                    label={topic}
                    size="medium"
                    sx={{
                      fontSize: '1rem',
                      py: 1,
                      px: 2,
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      fontWeight: '600',
                      '&:hover': {
                        transform: 'scale(1.05)',
                        boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
                      },
                      transition: 'all 0.2s ease',
                    }}
                  />
                </motion.div>
              ))}
            </Box>
          </Paper>
        </motion.div>
      </Container>

      {/* Chat da Ayumi */}
      <Container maxWidth="xl" sx={{ mb: 6 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0, duration: 0.6 }}
        >
          <Paper
            elevation={4}
            sx={{
              borderRadius: 3,
              overflow: 'hidden',
              background: 'white',
            }}
          >
            <Box
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                p: 3,
                textAlign: 'center',
              }}
            >
              <Typography variant="h5" fontWeight="600" gutterBottom>
                💬 Chat com a Ayumi
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9 }}>
                Comece uma conversa agora mesmo! A Ayumi está pronta para te ajudar.
              </Typography>
            </Box>

            <Box sx={{ height: '600px' }}>
              <AyumiChat />
            </Box>
          </Paper>
        </motion.div>
      </Container>

      {/* Call to Action */}
      <Container maxWidth="md" sx={{ mb: 6 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.6 }}
        >
          <Paper
            elevation={3}
            sx={{
              p: { xs: 4, sm: 6 },
              borderRadius: 3,
              textAlign: 'center',
              background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
              border: '2px solid #667eea',
            }}
          >
            <Typography
              variant="h4"
              component="h2"
              fontWeight="700"
              gutterBottom
              sx={{ mb: 2 }}
            >
              🚀 Pronto para começar?
            </Typography>

            <Typography
              variant="h6"
              color="text.secondary"
              sx={{ mb: 3, maxWidth: 600, mx: 'auto' }}
            >
              A Ayumi está esperando para te ajudar a aprender de forma mais inteligente e eficiente. 
              Faça sua primeira pergunta e descubra como a IA pode transformar sua experiência de estudo!
            </Typography>

            <Box
              sx={{
                display: 'flex',
                gap: 2,
                justifyContent: 'center',
                flexWrap: 'wrap',
              }}
            >
              <Chip
                label="🎓 Legislação de Trânsito"
                size="medium"
                sx={{
                  fontSize: '1.1rem',
                  py: 1.5,
                  px: 3,
                  background: '#667eea',
                  color: 'white',
                  fontWeight: '600',
                }}
              />
              <Chip
                label="🛡️ Direção Defensiva"
                size="medium"
                sx={{
                  fontSize: '1.1rem',
                  py: 1.5,
                  px: 3,
                  background: '#10b981',
                  color: 'white',
                  fontWeight: '600',
                }}
              />
              <Chip
                label="🔧 Mecânica Básica"
                size="medium"
                sx={{
                  fontSize: '1.1rem',
                  py: 1.5,
                  px: 3,
                  background: '#f59e0b',
                  color: 'white',
                  fontWeight: '600',
                }}
              />
            </Box>
          </Paper>
        </motion.div>
      </Container>
    </Box>
  );
};

export default AyumiChatPage;
