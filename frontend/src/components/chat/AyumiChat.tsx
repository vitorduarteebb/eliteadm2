/**
 * 🚀 Chat da Ayumi - PortalAuto Modern
 * Assistente de IA integrado com OpenAI para ajudar alunos
 */

import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useMediaQuery } from 'react-responsive';
import {
  Box,
  Paper,
  TextField,
  IconButton,
  Typography,
  Avatar,
  Chip,
  useTheme,
  CircularProgress,
  Alert,
  Divider,
  Tooltip,
} from '@mui/material';
import {
  Send as SendIcon,
  SmartToy as AIIcon,
  Person as PersonIcon,
  Refresh as RefreshIcon,
  ContentCopy as CopyIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  School as SchoolIcon,
  Psychology as PsychologyIcon,
  AutoAwesome as AutoAwesomeIcon,
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import openAIService, { ChatMessage } from '../../services/openaiService';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  isTyping?: boolean;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
}

const AyumiChat: React.FC = () => {
  const { user } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Estados
  const [inputMessage, setInputMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [showSessions, setShowSessions] = useState(false);

  // Mensagem de boas-vindas da Ayumi
  useEffect(() => {
    const welcomeMessage: Message = {
      id: 'welcome',
      content: `Olá! Eu sou a Ayumi, sua parceira de sucesso na Autoescola Onishi! 🚦🤝

Posso te ajudar com:
• 📚 Protocolos internos da Onishi
• 🎯 Processos de habilitação e reabilitação
• 🔧 Atendimento ao cliente e vendas
• 📝 Legislação de trânsito (CTB, Contran)
• 💡 Cross-selling com outros serviços do grupo

Como posso te ajudar hoje?`,
      sender: 'ai',
      timestamp: new Date(),
    };
    
    setMessages([welcomeMessage]);
    
    // Criar sessão inicial
    const initialSession: ChatSession = {
      id: 'session-1',
      title: 'Conversa com Ayumi',
      messages: [welcomeMessage],
      createdAt: new Date(),
    };
    
    setCurrentSession(initialSession);
    setChatSessions([initialSession]);
  }, []);

  // Scroll automático para última mensagem
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);



  // Enviar mensagem
  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      content: inputMessage,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      // Gerar resposta da IA (OpenAI ou fallback)
      const aiResponse = await generateAIResponse(inputMessage);
      
      const aiMessage: Message = {
        id: `ai-${Date.now()}`,
        content: aiResponse,
        sender: 'ai',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);
      
      // Atualizar sessão atual
      if (currentSession) {
        const updatedSession = {
          ...currentSession,
          messages: [...currentSession.messages, userMessage, aiMessage],
        };
        setCurrentSession(updatedSession);
        
        // Atualizar na lista de sessões
        setChatSessions(prev => 
          prev.map(session => 
            session.id === currentSession.id ? updatedSession : session
          )
        );
      }

    } catch (error) {
      toast.error('Erro ao gerar resposta. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  // Gerar resposta da IA usando OpenAI
  const generateAIResponse = async (userInput: string): Promise<string> => {
    try {
      // Tentar usar a API da OpenAI primeiro
      if (openAIService.isConfigured()) {
        console.log('🔗 Usando API OpenAI...');
        
        // Preparar histórico da conversa para contexto
        const conversationHistory = messages
          .filter(msg => !msg.isTyping)
          .slice(-10) // Últimas 10 mensagens
          .map(msg => ({
            role: (msg.sender === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
            content: msg.content
          }));

        const response = await openAIService.generateResponse(
          userInput,
          conversationHistory,
          'Autoescola Onishi - Chat ativo'
        );
        
        return response;
      }
    } catch (error) {
      console.error('❌ Erro na API OpenAI, usando fallback:', error);
    }

    // Fallback para respostas específicas da Onishi
    const input = userInput.toLowerCase();
    
    // Respostas específicas da Autoescola Onishi
    if (input.includes('oi') || input.includes('olá') || input.includes('ola')) {
      return `Olá! 👋 Que prazer te conhecer! 

Sou a Ayumi, sua parceira de sucesso na Autoescola Onishi! 🚦🤝

Como posso te ajudar hoje? Posso te orientar sobre:
• 📚 Nossos protocolos internos
• 🎯 Processos de habilitação
• 🔧 Atendimento ao cliente
• 📝 Legislação de trânsito
• 💡 Serviços complementares

O que você gostaria de saber? 😊`;
    }
    
    if (input.includes('agendar') || input.includes('aula') || input.includes('agendamento')) {
      return `📅 **Agendamento de Aulas - Autoescola Onishi**

**Processo de Agendamento:**
• **Primeira aula**: Agendamento individual para avaliação do aluno
• **Pacote de aulas**: Após avaliação, pode ser agendado em conjunto
• **Flexibilidade**: Horários disponíveis de segunda a sábado
• **Cancelamento**: 24h de antecedência para reagendamento

**Como proceder:**
1. **Avaliação inicial**: Primeira aula individual obrigatória
2. **Plano personalizado**: Baseado no nível do aluno
3. **Agendamento em lote**: Após aprovação da primeira aula
4. **Acompanhamento**: Monitoramento constante do progresso

**Importante**: Não recomendamos agendar todas as aulas de uma vez sem avaliação prévia. A primeira aula é essencial para definir o plano personalizado.

**Dica**: Entre em contato com nossa equipe de agendamento para mais detalhes! 📞✨`;
    }
    
    if (input.includes('habilitação') || input.includes('cnh') || input.includes('carteira')) {
      return `🚗 **Processo de Habilitação - Autoescola Onishi**

**Etapas do Processo:**
• **Documentação**: RG, CPF, comprovante de residência
• **Exame médico**: Avaliação física e psicológica
• **Aulas teóricas**: 45 horas obrigatórias
• **Aulas práticas**: 20 horas mínimas
• **Exames**: Teórico e prático do Detran

**Nossos Diferenciais:**
• Instrutores certificados e experientes
• Veículos modernos e seguros
• Acompanhamento personalizado
• Suporte completo até a aprovação

**Tempo estimado**: 3-6 meses (dependendo da disponibilidade do aluno)

**Dica**: Comece organizando sua documentação! 📋✨`;
    }
    
    if (input.includes('preço') || input.includes('valor') || input.includes('custo')) {
      return `💰 **Investimento - Autoescola Onishi**

**Pacotes Disponíveis:**
• **Básico**: Aulas teóricas + práticas + exames
• **Completo**: Inclui documentação e acompanhamento
• **Premium**: Aulas extras + suporte prioritário

**Formas de Pagamento:**
• À vista com desconto
• Parcelado em até 12x
• Cartão de crédito/débito
• PIX

**Importante**: Os valores variam conforme o pacote escolhido e categoria da habilitação.

**Dica**: Agende uma consulta gratuita para conhecer todos os detalhes! 📞💡`;
    }
    
    if (input.includes('protocolo') || input.includes('procedimento') || input.includes('processo')) {
      return `📋 **Protocolos Internos - Autoescola Onishi**

**Atendimento ao Cliente:**
• **Recepção**: Acolhimento personalizado
• **Avaliação**: Análise das necessidades do aluno
• **Planejamento**: Estruturação do curso
• **Acompanhamento**: Monitoramento contínuo
• **Pós-venda**: Suporte após conclusão

**Padrões de Qualidade:**
• Instrutores certificados pelo Detran
• Veículos revisados diariamente
• Material didático atualizado
• Ambiente seguro e acolhedor

**Dica**: Todos os nossos protocolos seguem as normas do Detran e Contran! ✅✨`;
    }
    
    // Resposta padrão específica da Onishi
    return `🤖 **Ayumi - Autoescola Onishi**

Olá! Sou sua parceira de sucesso na Autoescola Onishi! 🚦🤝

**Como posso te ajudar especificamente:**
• 📚 **Protocolos internos** da Onishi
• 🎯 **Processos de habilitação** e reabilitação
• 🔧 **Atendimento ao cliente** e vendas
• 📝 **Legislação de trânsito** (CTB, Contran)
• 💡 **Cross-selling** com outros serviços do grupo

**Exemplos de perguntas:**
• "Como funciona o agendamento de aulas?"
• "Qual o processo para tirar CNH?"
• "Quais são os protocolos de atendimento?"
• "Como funciona o cross-selling?"

**Dica**: Seja específico sobre o que você quer saber sobre a Autoescola Onishi! 🎯✨

*Nota: Esta é uma resposta de fallback. A API OpenAI está configurada para respostas mais inteligentes.*`;
  };

  // Copiar mensagem
  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
    toast.success('Mensagem copiada!');
  };

  // Avaliar resposta
  const rateResponse = (messageId: string, isPositive: boolean) => {
    toast.success(`Obrigada pelo feedback! ${isPositive ? '👍' : '👎'}`);
    // Aqui você pode implementar o envio do feedback para a API
  };

  // Nova conversa
  const startNewChat = () => {
    const newSession: ChatSession = {
      id: `session-${Date.now()}`,
      title: 'Nova conversa',
      messages: [],
      createdAt: new Date(),
    };
    
    setCurrentSession(newSession);
    setChatSessions(prev => [newSession, ...prev]);
    setMessages([]);
    setShowSessions(false);
  };

  // Carregar sessão
  const loadSession = (session: ChatSession) => {
    setCurrentSession(session);
    setMessages(session.messages);
    setShowSessions(false);
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header do Chat */}
      <Paper
        elevation={2}
        sx={{
          p: 2,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          borderRadius: 0,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.2)',
              width: 48,
              height: 48,
            }}
          >
            <AIIcon />
          </Avatar>
          
                     <Box sx={{ flexGrow: 1 }}>
             <Typography variant="h6" fontWeight="600">
               Ayumi - Autoescola Onishi
             </Typography>
             <Typography variant="body2" sx={{ opacity: 0.9 }}>
               Sua parceira de sucesso em habilitação e atendimento
             </Typography>
           </Box>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Nova conversa">
              <IconButton
                color="inherit"
                onClick={startNewChat}
                size="small"
              >
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Histórico de conversas">
              <IconButton
                color="inherit"
                onClick={() => setShowSessions(!showSessions)}
                size="small"
              >
                <SchoolIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Paper>

      {/* Área de mensagens */}
      <Box
        sx={{
          flexGrow: 1,
          overflow: 'auto',
          p: 2,
          background: '#f8fafc',
        }}
      >
        <AnimatePresence>
          {messages.map((message, index) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start',
                  mb: 2,
                }}
              >
                <Box
                  sx={{
                    maxWidth: isMobile ? '85%' : '70%',
                    display: 'flex',
                    flexDirection: message.sender === 'user' ? 'row-reverse' : 'row',
                    alignItems: 'flex-start',
                    gap: 1,
                  }}
                >
                  {/* Avatar */}
                  <Avatar
                    sx={{
                      bgcolor: message.sender === 'user' ? 'primary.main' : '#10b981',
                      width: 32,
                      height: 32,
                      mt: 0.5,
                    }}
                  >
                    {message.sender === 'user' ? <PersonIcon /> : <AIIcon />}
                  </Avatar>
                  
                  {/* Mensagem */}
                  <Paper
                    elevation={1}
                    sx={{
                      p: 2,
                      background: message.sender === 'user' ? 'primary.main' : 'white',
                      color: message.sender === 'user' ? 'white' : 'text.primary',
                      borderRadius: 2,
                      position: 'relative',
                    }}
                  >
                    {message.isTyping ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CircularProgress size={16} />
                        <Typography variant="body2">Ayumi está digitando...</Typography>
                      </Box>
                    ) : (
                      <>
                        <Typography
                          variant="body1"
                          sx={{
                            whiteSpace: 'pre-wrap',
                            lineHeight: 1.6,
                            '& strong': {
                              fontWeight: 600,
                            },
                          }}
                        >
                          {message.content}
                        </Typography>
                        
                        {/* Ações da mensagem */}
                        {message.sender === 'ai' && (
                          <Box
                            sx={{
                              display: 'flex',
                              gap: 0.5,
                              mt: 1,
                              justifyContent: 'flex-end',
                            }}
                          >
                            <Tooltip title="Copiar mensagem">
                              <IconButton
                                size="small"
                                onClick={() => copyMessage(message.content)}
                                sx={{ color: 'text.secondary' }}
                              >
                                <CopyIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            
                            <Tooltip title="Gostei">
                              <IconButton
                                size="small"
                                onClick={() => rateResponse(message.id, true)}
                                sx={{ color: 'success.main' }}
                              >
                                <ThumbUpIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            
                            <Tooltip title="Não gostei">
                              <IconButton
                                size="small"
                                onClick={() => rateResponse(message.id, false)}
                                sx={{ color: 'error.main' }}
                              >
                                <ThumbDownIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        )}
                      </>
                    )}
                  </Paper>
                </Box>
              </Box>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {/* Indicador de carregamento */}
        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Avatar sx={{ bgcolor: '#10b981', width: 32, height: 32 }}>
                <AIIcon />
              </Avatar>
              <Paper elevation={1} sx={{ p: 2, borderRadius: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CircularProgress size={16} />
                  <Typography variant="body2">Ayumi está pensando...</Typography>
                </Box>
              </Paper>
            </Box>
          </Box>
        )}
        
        <div ref={messagesEndRef} />
      </Box>

      {/* Área de input */}
      <Paper
        elevation={3}
        sx={{
          p: 2,
          borderRadius: 0,
          background: 'white',
        }}
      >
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
          <TextField
            fullWidth
            multiline
            maxRows={4}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Digite sua pergunta para a Ayumi..."
            variant="outlined"
            size="medium"
            disabled={isLoading}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              },
            }}
          />
          
          <IconButton
            color="primary"
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || isLoading}
            sx={{
              bgcolor: 'primary.main',
              color: 'white',
              '&:hover': {
                bgcolor: 'primary.dark',
              },
              '&:disabled': {
                bgcolor: 'grey.300',
                color: 'grey.500',
              },
            }}
          >
            <SendIcon />
          </IconButton>
        </Box>
        
                 {/* Dicas rápidas */}
         <Box sx={{ mt: 2 }}>
           <Typography variant="caption" color="text.secondary" gutterBottom>
             💡 **Dicas rápidas**: Pergunte sobre agendamento de aulas, processo de habilitação, preços, protocolos da Onishi ou legislação de trânsito
           </Typography>
         </Box>
      </Paper>

      {/* Histórico de conversas (overlay) */}
      <AnimatePresence>
        {showSessions && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.5)',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onClick={() => setShowSessions(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Paper
                elevation={8}
                sx={{
                  p: 3,
                  maxWidth: 400,
                  maxHeight: 500,
                  overflow: 'auto',
                }}
              >
                <Typography variant="h6" gutterBottom>
                  Histórico de Conversas
                </Typography>
                
                <Divider sx={{ my: 2 }} />
                
                {chatSessions.map((session) => (
                  <Box
                    key={session.id}
                    sx={{
                      p: 2,
                      mb: 1,
                      border: '1px solid #e2e8f0',
                      borderRadius: 2,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        borderColor: 'primary.main',
                        bgcolor: 'primary.50',
                      },
                    }}
                    onClick={() => loadSession(session)}
                  >
                    <Typography variant="subtitle2" fontWeight="600">
                      {session.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {session.messages.length} mensagens • {session.createdAt.toLocaleDateString()}
                    </Typography>
                  </Box>
                ))}
                
                <Box sx={{ mt: 2, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Clique em uma conversa para carregar
                  </Typography>
                </Box>
              </Paper>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
};

export default AyumiChat;
