import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Loader2, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';

export const Chatbot = ({ issueSlug, categorySlug, issueTitle }) => {
  const [messages, setMessages] = useState([]);
  const [inputVal, setInputVal] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [userAuth, setUserAuth] = useState(null);
  const chatContainerRef = useRef(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
        if(data?.session?.user) {
            setUserAuth(data.session.user);
        }
    });

    // Provide the initial greeting immediately
    setMessages([
      {
        id: '1',
        role: 'assistant',
        content: `Hi there! I am your free legal assistant for this topic: ${issueTitle || 'Legal Information'}. How can I help you?`
      }
    ]);
  }, [issueTitle]);

  useEffect(() => {
    if (chatContainerRef.current) {
        chatContainerRef.current.scrollTo({
            top: chatContainerRef.current.scrollHeight,
            behavior: 'smooth'
        });
    }
  }, [messages, isLoading]);

  const handleSend = async (textToSend = inputVal) => {
    if (!textToSend.trim() || isLoading) return;
    
    const userMsg = { id: Date.now().toString(), role: 'user', content: textToSend.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInputVal('');
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('jamrights-api', {
        body: { 
            action: 'chat',
            message: textToSend.trim(), 
            issue_slug: issueSlug,
            category_slug: categorySlug
        }
      });

      if (error) {
        throw new Error(error.message || 'Error communicating with assistant');
      }

      if (data?.error) {
        // Quota error or generic error
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: data.reply_markdown || data.error }]);
      } else {
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: data.reply_markdown }]);
        
        // Show suggestions if provided by the backend
        if(data?.needsClarification && data?.suggestions?.length > 0) {
            setTimeout(() => {
                setMessages(prev => [...prev, { 
                    id: Date.now().toString() + 'suggestions', 
                    role: 'suggestions', 
                    content: data.suggestions
                }]);
            }, 500);
        }
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: 'Sorry, I am having trouble connecting to the Jamaican Legal Database right now.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full flex flex-col glass-card border-gold/30 p-0 overflow-hidden shadow-glow-gold rounded-2xl relative group"
      style={{ height: '500px' }} // Fallback strictly ensuring height
    >
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gold/10 blur-[40px] rounded-full pointer-events-none transition-all duration-500 group-hover:bg-gold/20 z-0"></div>

        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-line-soft bg-black/40 relative z-10">
        <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gold/20 text-gold flex items-center justify-center border border-gold/30 shrink-0">
            <Sparkles className="w-4 h-4" />
            </div>
            <div>
            <h3 className="font-semibold text-sm m-0 text-white flex items-center gap-2">JamRights AI <span className="status-chip border-gold/30 text-gold bg-gold/10 text-[0.6rem] px-2 py-0.5">FREE</span></h3>
            <p className="text-[0.7rem] text-text-tertiary m-0 leading-tight">Contextual Legal Assistant</p>
            </div>
        </div>
        </div>

        {/* Messages Container */}
        <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4 relative z-10">
        {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
                <div className="w-6 h-6 rounded-full bg-surface-strong border border-line-soft flex items-center justify-center mr-2 shrink-0 mt-1">
                <Bot className="w-3 h-3 text-gold" />
                </div>
            )}
            
            {msg.role === 'suggestions' ? (
                <div className="flex flex-col gap-2 ml-8 w-full pr-4">
                    <span className="text-xs text-text-tertiary">Suggested Questions:</span>
                    {msg.content.map((q, i) => (
                        <button 
                        key={i}
                        onClick={() => handleSend(q)}
                        className="text-left text-xs py-2 px-3 rounded-xl bg-gold/10 border border-gold/20 text-gold hover:bg-gold/20 transition-colors w-full"
                        >
                            {q}
                        </button>
                    ))}
                </div>
            ) : (
                <div 
                className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm leading-relaxed ${
                    msg.role === 'user' 
                    ? 'bg-green/20 border border-green/30 text-white rounded-br-sm' 
                    : 'bg-black/40 border border-line-soft text-text-primary rounded-bl-sm'
                }`}
                >
                {msg.content}
                </div>
            )}
            </div>
        ))}

        {isLoading && (
            <div className="flex justify-start">
            <div className="w-6 h-6 rounded-full bg-surface-strong border border-line-soft flex items-center justify-center mr-2 shrink-0">
                <Bot className="w-3 h-3 text-gold" />
            </div>
            <div className="bg-black/40 border border-line-soft rounded-2xl rounded-bl-sm px-4 py-2 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-text-tertiary rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-1.5 h-1.5 bg-text-tertiary rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-1.5 h-1.5 bg-text-tertiary rounded-full animate-bounce"></span>
            </div>
            </div>
        )}
        </div>

        {/* Input Form */}
        <div className="p-3 border-t border-line-soft bg-black/60 relative z-10 w-full">
            <div className="relative flex items-center w-full">
                <textarea
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder={userAuth ? "Ask about this issue..." : "Log in to ask..."}
                disabled={!userAuth}
                className="w-full bg-black/50 border border-line-highlight rounded-xl pl-3 pr-10 py-3 text-sm text-white focus:outline-none focus:border-gold/50 resize-none disabled:opacity-50"
                style={{ height: '48px', minHeight: '48px' }}
                />
                
                {!userAuth ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[1px] rounded-xl cursor-not-allowed z-10">
                        <span className="text-xs text-gold font-bold bg-black/80 px-3 py-1.5 rounded-md border border-gold/30">Requires Login</span>
                    </div>
                ) : (
                    <button
                        onClick={() => handleSend()}
                        disabled={!inputVal.trim() || isLoading}
                        className="absolute right-2 p-1.5 text-gold hover:text-white disabled:opacity-50 disabled:hover:text-gold transition-colors z-20"
                    >
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    </button>
                )}
            </div>
        </div>
    </motion.div>
  );
};
