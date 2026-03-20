import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, 
  X, 
  Send, 
  HelpCircle, 
  Sparkles, 
  ChevronDown,
  BrainCircuit,
  Zap,
  ShieldCheck,
  Database,
  Mic,
  MicOff
} from 'lucide-react';
import { Robot } from './Robot';
import { chatWithVyoma, Message } from '../services/geminiService';
import Markdown from 'react-markdown';

interface FloatingAssistantProps {
  robotType?: 'classic' | 'futuristic';
  robotColor?: string;
  robotAccessory?: 'none' | 'headphones' | 'glasses' | 'tie' | 'hat';
}

export const FloatingAssistant: React.FC<FloatingAssistantProps> = ({ 
  robotType = 'classic',
  robotColor = '#1E293B',
  robotAccessory = 'none'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: "Hello! I'm your Neural Assistant. I'm here to clarify any doubts you have about the system or general AI concepts. How can I help you today?",
      timestamp: new Date().toISOString(),
      brain: 'REASONING'
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: Message = {
      role: 'user',
      text: input,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      // We use a specialized system instruction for the floating assistant
      const response = await chatWithVyoma(
        input,
        messages, // history
        [], // knowledge base
        'neutral', // emotion
        [], // memories
        {
          personality: 'friendly',
          tone: 80,
          style: 'detailed',
          robotType,
          robotColor,
          robotAccessory
        }
      );

      const modelMsg: Message = {
        role: 'model',
        text: response.text,
        timestamp: new Date().toISOString(),
        brain: response.brain,
        sources: response.sources,
        confidence: response.confidence,
        reasoning: response.reasoning,
        language: response.language
      };

      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error("Assistant Error:", error);
      setMessages(prev => [...prev, {
        role: 'model',
        text: "I encountered a neural synchronization error. Please try again.",
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      
      if (event.results[0].isFinal) {
        setTimeout(() => {
          handleSend();
        }, 100);
      }
    };

    recognition.start();
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20, transformOrigin: 'bottom right' }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="absolute bottom-20 right-0 w-80 md:w-96 h-[500px] bg-slate-950 border border-cyan-500/30 rounded-3xl shadow-2xl flex flex-col overflow-hidden backdrop-blur-xl"
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-slate-900 to-slate-950 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-cyan-500/10 rounded-xl flex items-center justify-center border border-cyan-500/20">
                  <Robot 
                    size={28} 
                    type={robotType} 
                    mood={isTyping ? 'thinking' : 'happy'} 
                    isFloating={false} 
                    primaryColor={robotColor}
                    accessory={robotAccessory}
                  />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Neural Assistant</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Doubt Clarifier Active</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-white/5 rounded-full text-slate-400 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide"
            >
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600/20 border border-indigo-500/30 text-white rounded-tr-none' 
                      : 'bg-slate-900/60 border border-cyan-500/20 text-slate-200 rounded-tl-none'
                  }`}>
                    {msg.brain && (
                      <div className="flex items-center gap-1 text-[8px] text-slate-500 font-bold uppercase tracking-widest mb-2 border-b border-white/5 pb-1">
                        <Sparkles size={10} className="text-cyan-400" /> {msg.brain}
                      </div>
                    )}
                    <div className="markdown-body">
                      <Markdown>{msg.text}</Markdown>
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-slate-900/60 border border-cyan-500/20 p-3 rounded-2xl rounded-tl-none">
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 bg-slate-900/50 border-t border-white/5">
              <div className="relative flex items-center gap-2">
                <div className="relative flex-1">
                  <input 
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder={isListening ? "Listening..." : "Clarify your doubts..."}
                    className={`w-full bg-slate-950 border border-white/10 rounded-2xl pl-4 pr-10 py-3 text-xs text-white focus:outline-none focus:border-cyan-500/50 transition-all ${isListening ? 'border-cyan-500 shadow-[0_0_10px_rgba(34,211,238,0.2)]' : ''}`}
                  />
                  <button 
                    onClick={handleSend}
                    disabled={!input.trim() || isTyping}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-cyan-500 text-slate-950 rounded-lg hover:bg-cyan-400 transition-all disabled:opacity-50 disabled:hover:bg-cyan-500"
                  >
                    <Send size={12} />
                  </button>
                </div>
                <button 
                  onClick={startListening}
                  className={`p-3 rounded-2xl transition-all ${
                    isListening 
                      ? 'bg-red-500 text-white animate-pulse' 
                      : 'bg-slate-950 border border-white/10 text-slate-400 hover:text-cyan-400'
                  }`}
                >
                  {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                </button>
              </div>
              <p className="text-[9px] text-center text-slate-500 mt-3 uppercase tracking-widest font-bold">
                Powered by Vyoma Neural Engine
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <div className="flex flex-col items-end gap-3">
        <AnimatePresence>
          {!isOpen && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="bg-slate-900/80 backdrop-blur-md border border-white/10 px-4 py-2 rounded-2xl shadow-xl"
            >
              <p className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">Clarify Doubts</p>
            </motion.div>
          )}
        </AnimatePresence>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(!isOpen)}
          className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all duration-500 ${
            isOpen 
              ? 'bg-slate-900 border border-white/10 rotate-90' 
              : 'bg-gradient-to-br from-cyan-500 to-indigo-600 shadow-cyan-500/20'
          }`}
        >
          {isOpen ? (
            <X size={24} className="text-white" />
          ) : (
            <div className="relative">
              <Robot 
                size={40} 
                type={robotType} 
                mood="happy" 
                isFloating={true} 
                primaryColor={robotColor}
                accessory={robotAccessory}
              />
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-slate-950 rounded-full" />
            </div>
          )}
        </motion.button>
      </div>
    </div>
  );
};
