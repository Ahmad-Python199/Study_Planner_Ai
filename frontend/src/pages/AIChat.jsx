import React, { useState, useEffect, useRef } from 'react';
import { aiService } from '../services/api';
import { 
  Sparkles, 
  Send, 
  User, 
  Brain, 
  Loader2, 
  Trash2,
  MessageSquare,
  Plus,
  Menu,
  X
} from 'lucide-react';

const AIChat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Chat Session states
  const [sessions, setSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const messagesEndRef = useRef(null);

  const quickPrompts = [
    { label: 'Explain Calculus', text: 'Explain the core concepts of Calculus (limits, derivatives, and integrals) simply with examples.' },
    { label: 'Make Notes', text: 'Create concise summary notes for Chapter 3 of a standard chemistry syllabus (atomic structures).' },
    { label: 'Create Quiz', text: 'Create a 3-question MCQ quiz on Newton\'s Laws of Motion with answers.' },
    { label: 'Study Strategy', text: 'Give me a 4-step study strategy to prepare for an exam in 2 weeks.' }
  ];

  // Helper to generate a random string ID
  const generateSessionId = () => {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  };

  const loadSessions = async () => {
    try {
      const data = await aiService.getChatSessions();
      setSessions(data);
    } catch (err) {
      console.error("Failed to load chat sessions", err);
    }
  };

  const handleNewChat = () => {
    const newId = generateSessionId();
    setCurrentSessionId(newId);
    setMessages([]);
  };

  const handleSelectSession = async (sessionId) => {
    setCurrentSessionId(sessionId);
    setLoading(true);
    try {
      const history = await aiService.getSessionMessages(sessionId);
      const mapped = [];
      history.forEach(h => {
        mapped.push({ role: 'user', text: h.message });
        mapped.push({ role: 'assistant', text: h.response });
      });
      setMessages(mapped);
    } catch (err) {
      console.error("Failed to load session messages", err);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSession = async (e, sessionId) => {
    e.stopPropagation(); // Prevent choosing this session
    if (!window.confirm("Are you sure you want to delete this chat thread?")) return;
    try {
      await aiService.deleteChatSession(sessionId);
      await loadSessions();
      if (currentSessionId === sessionId) {
        handleNewChat();
      }
    } catch (err) {
      console.error("Failed to delete chat session", err);
    }
  };

  const handleClearChat = async () => {
    if (!window.confirm("Are you sure you want to clear your entire chat history?")) return;
    try {
      await aiService.clearChatHistory();
      setSessions([]);
      handleNewChat();
    } catch (err) {
      console.error("Failed to clear chat logs", err);
    }
  };

  useEffect(() => {
    // Generate a fresh session ID on mount
    handleNewChat();
    // Load past sessions list
    loadSessions();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (messageText) => {
    const textToSend = messageText || input;
    if (!textToSend.trim()) return;

    // Append user message
    const userMsg = { role: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const isFirstMessage = messages.length === 0;
      const responseData = await aiService.chat(textToSend, currentSessionId);
      setMessages(prev => [...prev, { role: 'assistant', text: responseData.response }]);
      
      // Reload sessions list to show the generated chat title if this is the first message
      if (isFirstMessage) {
        await loadSessions();
      }
    } catch (err) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        text: 'Error generating response. Make sure you have configured a valid AI API Key in the Settings page.' 
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-10rem)] flex bg-slate-900 border border-slate-805 rounded-3xl overflow-hidden shadow-xl">
      {/* Sidebar - Collapsible on small screens, shown by default on md */}
      <div className={`${
        sidebarOpen ? 'flex' : 'hidden'
      } md:flex flex-col w-64 bg-slate-950/70 border-r border-slate-800 p-4 transition-all duration-300 flex-shrink-0`}>
        {/* New Chat Button */}
        <button
          onClick={handleNewChat}
          className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-primary-600 hover:bg-primary-500 text-white rounded-xl font-bold text-xs transition-all shadow-sm mb-4 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          New Chat
        </button>

        {/* Sessions list */}
        <div className="flex-1 overflow-y-auto space-y-1 pr-1">
          <div className="flex items-center justify-between px-2 mb-2">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">History</span>
            {sidebarOpen && (
              <button 
                onClick={() => setSidebarOpen(false)}
                className="md:hidden text-slate-500 hover:text-slate-300 p-0.5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          {sessions.length === 0 ? (
            <p className="text-[11px] text-slate-500 px-2 italic">No past conversations</p>
          ) : (
            sessions.map((sess) => {
              const isActive = sess.session_id === currentSessionId;
              return (
                <div
                  key={sess.session_id}
                  onClick={() => handleSelectSession(sess.session_id)}
                  className={`group flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all ${
                    isActive 
                      ? 'bg-slate-800 text-white border border-slate-700/50' 
                      : 'hover:bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2 overflow-hidden flex-1">
                    <MessageSquare className="h-3.5 w-3.5 flex-shrink-0 text-slate-500" />
                    <span className="text-xs truncate font-medium">{sess.title}</span>
                  </div>
                  <button
                    onClick={(e) => handleDeleteSession(e, sess.session_id)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-slate-750 text-slate-500 hover:text-rose-450 transition-all ml-1"
                    title="Delete Thread"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col justify-between text-left bg-slate-900/40 relative">
        {/* Chat header */}
        <div className="h-16 border-b border-slate-800 bg-slate-950/45 px-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {/* Sidebar toggle button (visible on mobile/tablet when sidebar is closed) */}
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-1.5 rounded-lg bg-slate-850 border border-slate-800 text-slate-300 md:hidden flex items-center justify-center hover:bg-slate-805 transition-colors cursor-pointer"
              >
                <Menu className="h-4.5 w-4.5" />
              </button>
            )}
            <div className="h-9 w-9 rounded-xl bg-primary-950 flex items-center justify-center border border-primary-900 text-primary-450">
              <Brain className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white leading-tight">StudyAI Companion</h3>
              <span className="text-[10px] text-slate-500 font-semibold uppercase">Powered by Gemini & OpenRouter</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Clear All Sessions Option */}
            <button
              onClick={handleClearChat}
              className="px-3 py-1.5 rounded-xl bg-rose-950/20 border border-rose-900/40 text-rose-450 hover:bg-rose-950/40 text-xs font-semibold flex items-center gap-1.5 transition-all shadow cursor-pointer"
              title="Clear All Chat Logs"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All History
            </button>
          </div>
        </div>

        {/* Chat Messages Panel */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-900/20">
          {messages.length === 0 && !loading ? (
            <div className="h-full flex flex-col justify-center items-center text-center p-8 max-w-md mx-auto space-y-6">
              <Brain className="h-12 w-12 text-slate-700 animate-pulse" />
              <div className="space-y-1.5">
                <h3 className="text-md font-bold text-slate-300">Talk with StudyAI Assistant</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Ask questions about formulas, request summaries, or have the assistant draft study checklists.
                </p>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-3 w-full">
                {quickPrompts.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(q.text)}
                    className="p-3 bg-slate-950/50 border border-slate-850 rounded-xl text-left hover:border-slate-800 transition-all hover:bg-slate-950 flex flex-col justify-between cursor-pointer"
                  >
                    <span className="text-xs font-bold text-slate-350">{q.label}</span>
                    <span className="text-[10px] text-slate-600 mt-1 truncate w-full">{q.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg, i) => {
                const isUser = msg.role === 'user';
                return (
                  <div 
                    key={i} 
                    className={`flex gap-3 max-w-[85%] ${
                      isUser ? 'ml-auto flex-row-reverse' : ''
                    }`}
                  >
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                      isUser 
                        ? 'bg-primary-600 text-white' 
                        : 'bg-slate-950 text-accent-400 border border-slate-800'
                    }`}>
                      {isUser ? <User className="h-4.5 w-4.5" /> : <Brain className="h-4.5 w-4.5" />}
                    </div>
                    
                    <div className={`p-4 rounded-2xl text-xs leading-relaxed border ${
                      isUser 
                        ? 'bg-primary-950/40 border-primary-900/60 text-primary-200 rounded-tr-none' 
                        : 'bg-slate-950/50 border-slate-850/80 text-slate-300 rounded-tl-none whitespace-pre-wrap'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                );
              })}
              
              {loading && (
                <div className="flex gap-3 max-w-[80%]">
                  <div className="h-8 w-8 rounded-lg bg-slate-950 border border-slate-800 text-accent-400 flex items-center justify-center">
                    <Brain className="h-4.5 w-4.5" />
                  </div>
                  <div className="p-4 bg-slate-950/50 border border-slate-850 rounded-2xl rounded-tl-none text-xs text-slate-500 flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-primary-500" />
                    <span>AI StudyAI is thinking...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Form Footer */}
        <div className="border-t border-slate-800 p-4 bg-slate-950/45">
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="flex gap-2"
          >
            <input
              type="text"
              placeholder="Explain calculus formulas, request study sheets..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              className="flex-1 px-4 py-3 bg-slate-950 border border-slate-800/80 rounded-2xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-primary-500 transition-colors"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-primary-600 hover:bg-primary-500 disabled:bg-slate-800 disabled:text-slate-600 text-white p-3 rounded-2xl transition-colors shadow flex-shrink-0 cursor-pointer"
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
