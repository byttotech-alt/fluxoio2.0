import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, X, Trash2, Bot, User, Sparkles, RefreshCcw } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface Message {
  role: 'user' | 'model';
  content: string;
}

export const AIChat: React.FC = () => {
  const { profile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const MAX_MESSAGES = 20;
  const currentMessageCount = Math.ceil(messages.length / 2);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!input.trim()) return;
    if (currentMessageCount >= MAX_MESSAGES) return;

    const userMessage: Message = { role: 'user', content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      // O backend espera o segmento e o nome da empresa
      // Se o usuário tiver múltiplos segmentos, usamos o primeiro como padrão ou 'multissegmento'
      const activeSegment = profile?.segments?.[0] || 'multissegmento';
      
      const response = await fetch('http://localhost:8000/chat/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': import.meta.env.VITE_AI_API_KEY || ''
        },
        body: JSON.stringify({
          mensagem: input,
          historico: messages.map(msg => ({
            role: msg.role === 'model' ? 'model' : 'user',
            content: msg.content
          })),
          segmento: activeSegment,
          nome_empresa: profile?.company_name || 'Fluxoio'
        })
      });

      if (!response.ok) {
        throw new Error('Falha na resposta do assistente');
      }

      const data = await response.json();
      setMessages([...newMessages, { role: 'model', content: data.resposta }]);
    } catch (error) {
      console.error('Erro no chat:', error);
      toast.error('Erro ao conectar com a IA. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    setMessages([]);
    toast.success('Conversa reiniciada');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-4 w-96 max-w-[calc(100vw-2rem)] h-[600px] max-h-[calc(100vh-8rem)] bg-[rgb(var(--card)/0.8)] backdrop-blur-xl border border-[rgb(var(--border))] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b border-[rgb(var(--border))] flex items-center justify-between bg-[rgb(var(--background)/0.5)]">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <Sparkles className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-[rgb(var(--foreground))] text-sm">Fluxoio AI</h3>
                  <p className="text-[10px] text-[rgb(var(--foreground)/0.6)] uppercase tracking-wider font-medium">Assistant Premium</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={clearHistory}
                  className="p-2 hover:bg-red-500/10 text-[rgb(var(--foreground)/0.4)] hover:text-red-500 rounded-lg transition-colors"
                  title="Limpar histórico"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-[rgb(var(--foreground)/0.1)] text-[rgb(var(--foreground)/0.4)] rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                  <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center">
                    <Bot className="w-8 h-8 text-blue-500" />
                  </div>
                  <div>
                    <h4 className="font-medium text-[rgb(var(--foreground))]">Olá! Eu sou o assistente do Fluxoio</h4>
                    <p className="text-sm text-[rgb(var(--foreground)/0.6)] mt-1">Como posso ajudar com o gerenciamento da {profile?.company_name || 'sua empresa'} hoje?</p>
                  </div>
                  <div className="grid grid-cols-1 gap-2 w-full mt-4">
                    <button 
                      onClick={() => setInput('Como vejo meus lucros?')}
                      className="text-left p-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background)/0.4)] text-[13px] hover:border-blue-500/50 hover:bg-blue-500/5 transition-all text-[rgb(var(--foreground)/0.8)]"
                    >
                      "Como vejo meus lucros?"
                    </button>
                    <button 
                      onClick={() => setInput('Dicas para melhorar meu estoque')}
                      className="text-left p-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background)/0.4)] text-[13px] hover:border-blue-500/50 hover:bg-blue-500/5 transition-all text-[rgb(var(--foreground)/0.8)]"
                    >
                      "Dicas para melhorar meu estoque"
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg, idx) => (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={idx}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[85%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                          msg.role === 'user' 
                          ? 'bg-blue-600 shadow-lg shadow-blue-500/20' 
                          : 'bg-[rgb(var(--foreground)/0.05)] border border-[rgb(var(--border))]'
                        }`}>
                          {msg.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-blue-500" />}
                        </div>
                        <div className={`p-3 rounded-2xl text-sm leading-relaxed ${
                          msg.role === 'user'
                          ? 'bg-blue-600 text-white rounded-tr-none'
                          : 'bg-[rgb(var(--foreground)/0.05)] text-[rgb(var(--foreground))] border border-[rgb(var(--border))] rounded-tl-none'
                        }`}>
                          {msg.content}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-[rgb(var(--foreground)/0.05)] border border-[rgb(var(--border))] flex items-center justify-center">
                          <Bot className="w-4 h-4 text-blue-500" />
                        </div>
                        <div className="bg-[rgb(var(--foreground)/0.05)] border border-[rgb(var(--border))] p-3 rounded-2xl rounded-tl-none flex gap-1 items-center">
                          <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                          <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                          <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Footer / Input Area */}
            <div className="p-4 border-t border-[rgb(var(--border))] bg-[rgb(var(--background)/0.5)]">
              {currentMessageCount >= MAX_MESSAGES ? (
                <div className="flex flex-col items-center gap-3 py-2">
                  <p className="text-xs text-amber-500 font-medium">Limite de mensagens atingido.</p>
                  <button
                    onClick={clearHistory}
                    className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-blue-500/20"
                  >
                    <RefreshCcw className="w-4 h-4" />
                    Iniciar nova conversa
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSend} className="relative flex items-center">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={isLoading}
                    placeholder="Tire suas dúvidas..."
                    className="w-full bg-[rgb(var(--foreground)/0.05)] border border-[rgb(var(--border))] rounded-xl py-3 pl-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-[rgb(var(--foreground))] disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={isLoading || !input.trim()}
                    className="absolute right-2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-all"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              )}
              <div className="mt-2 flex justify-between items-center px-1">
                <span className={`text-[10px] font-medium tracking-tight ${currentMessageCount >= MAX_MESSAGES ? 'text-amber-500' : 'text-[rgb(var(--foreground)/0.4)]'}`}>
                  {currentMessageCount}/{MAX_MESSAGES} mensagens
                </span>
                <span className="text-[10px] text-[rgb(var(--foreground)/0.4)]">Powered by Gemini 2.0</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-blue-600 text-white rounded-2xl shadow-xl shadow-blue-500/25 flex items-center justify-center transition-all hover:bg-blue-700"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
      </motion.button>
    </div>
  );
};
