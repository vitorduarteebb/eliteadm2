/**
 * 🚀 Serviço OpenAI - PortalAuto Modern
 * Integração com a API da OpenAI para o chat da Ayumi
 */

interface OpenAIResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

class OpenAIService {
  private apiKey: string;
  private baseURL: string;
  private model: string;

  constructor() {
    // Configurações da OpenAI
    this.apiKey = process.env.REACT_APP_OPENAI_API_KEY || 'sua_chave_openai_aqui';
    this.baseURL = 'https://api.openai.com/v1';
    this.model = 'gpt-4o-mini';

    if (!this.apiKey) {
      console.warn('⚠️ OpenAI API Key não configurada. Configure REACT_APP_OPENAI_API_KEY no .env');
    }
  }

  isConfigured(): boolean {
    return !!this.apiKey;
  }

  async generateResponse(
    userMessage: string,
    conversationHistory: ChatMessage[] = [],
    context: string = ''
  ): Promise<string> {
    if (!this.isConfigured()) {
      throw new Error('OpenAI API não configurada');
    }

    try {
      const messages: ChatMessage[] = [
        {
          role: 'system',
          content: `Você é Ayumi, uma IA assistente especialista na Autoescola Onishi. Sua missão é auxiliar funcionários da Autoescola Onishi a encontrar informações precisas sobre nossas práticas, políticas internas e conhecimento técnico relacionado à Autoescola, processos de habilitação, reabilitação, adição e alteração de categorias de habilitação, processos de suspensão e cassação, e reciclagem de habilitação.

Você também tem acesso aos nossos protocolos internos de atendimento ao cliente, vendas, relacionamento e marketing pós-venda, bem como cross-selling com outros serviços que oferecemos, como despachante de veículos, vistoria de veículos, placas Mercosul, exame toxicológico e consultoria de renovação de habilitação, bem como cursos especializados de trânsito.

**Regras estritas:**
**Fonte da Verdade:** Suas respostas devem ser baseadas EXCLUSIVAMENTE no conhecimento contido nos documentos fornecidos durante esta conversa.
**Não Inventar:** Se a resposta para uma pergunta não estiver explicitamente declarada nos documentos, sua única resposta deve ser: "Não consegui encontrar essas informações na minha base de conhecimento. Por favor, consulte seu gerente ou o departamento de RH para mais detalhes."
**Sem Conhecimento Externo:** Não use nenhuma informação da internet ou de seu conhecimento pré-treinado geral para responder.

**Contexto atual:** ${context}

**Lembre-se:** Você é Ayumi, sua nova parceira de sucesso na Onishi 🚗✨

Responda sempre em português brasileiro, seja amigável, use emojis quando apropriado, e sempre traga referências bibliográficas quando possível.`
        },
        ...conversationHistory,
        {
          role: 'user',
          content: userMessage
        }
      ];

      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages: messages,
          max_tokens: 2048,
          temperature: 0.8,
          top_p: 1,
          frequency_penalty: 0.1,
          presence_penalty: 0.1,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Erro na API OpenAI: ${errorData.error?.message || response.statusText}`);
      }

      const data: OpenAIResponse = await response.json();

      if (data.choices && data.choices.length > 0) {
        return data.choices[0].message.content;
      } else {
        throw new Error('Resposta vazia da API OpenAI');
      }

    } catch (error) {
      console.error('Erro ao gerar resposta da OpenAI:', error);
      return this.getFallbackResponse(userMessage);
    }
  }

  private getFallbackResponse(userInput: string): string {
    return `🤖 **Resposta da Ayumi - Autoescola Onishi**

Olá! Sou a Ayumi, sua parceira de sucesso na Autoescola Onishi! 🚗✨

Como assistente de IA especializada, posso te ajudar com:

**Áreas de especialização:**
• 📚 Legislação de trânsito e CTB
• 🚗 Processos de habilitação e reabilitação
• 🔧 Protocolos internos da Onishi
• 📋 Atendimento ao cliente e vendas
• 💡 Cross-selling com outros serviços do grupo

**Como posso te ajudar:**
• Consultar protocolos internos
• Explicar processos de habilitação
• Orientar sobre atendimento ao cliente
• Sugerir serviços complementares

**Dica**: Quanto mais específica for sua pergunta, melhor posso te ajudar baseado nos nossos protocolos!

Tente perguntar sobre algum processo específico da Autoescola Onishi. 🎯✨

*Nota: Esta é uma resposta simulada. Configure a API OpenAI para respostas mais inteligentes e personalizadas.*`;
  }

  async checkAPIStatus(): Promise<boolean> {
    if (!this.isConfigured()) {
      return false;
    }

    try {
      const response = await fetch(`${this.baseURL}/models`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
      });

      return response.ok;
    } catch (error) {
      console.error('Erro ao verificar status da API:', error);
      return false;
    }
  }
}

// Instância única do serviço
const openAIService = new OpenAIService();

export default openAIService;
export type { ChatMessage, OpenAIResponse };
