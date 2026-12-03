import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Sparkles, 
  Bot, 
  User, 
  Lightbulb, 
  FileQuestion, 
  Calendar, 
  BookOpen, 
  RotateCcw,
  Check,
  Copy
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import ResourceModal from '../components/ResourceModal';

export default function AIAssistant({ onNavigate }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: "👋 Hello! I'm **SmartLearn AI**, your dedicated educational assistant. I can explain complex topics simply, write code examples, generate practice questions, and design custom study plans.\n\nWhat would you like to learn today?",
      suggested: [
        "Explain Python loops in simple words",
        "Explain Python arrays and lists",
        "Generate 3 practice questions on Machine Learning",
        "Create a 7-day study plan for IoT"
      ],
      related_resources: []
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [selectedResource, setSelectedResource] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (messageText = input) => {
    const textToSend = messageText.trim();
    if (!textToSend || loading) return;

    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const data = await api.queryAI(textToSend);
      const aiMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: data.response,
        suggested: data.suggested_questions || [],
        related_resources: data.related_resources || []
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: "⚠️ I encountered an error connecting to the AI pedagogical service. Please try again in a moment.",
          suggested: []
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'welcome',
        sender: 'ai',
        text: "👋 Chat cleared! How can I assist you with your studies?",
        suggested: [
          "Explain Python loops in simple words",
          "Explain Python arrays and lists",
          "Generate 3 practice questions on Machine Learning",
          "Create a 7-day study plan for IoT"
        ]
      }
    ]);
  };

  // Helper to format basic markdown-like syntax
  const renderFormattedText = (raw) => {
    return (
      <div className="space-y-2 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-sans">
        {raw}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] max-w-5xl mx-auto rounded-3xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      {/* Chat Header */}
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 bg-slate-50/80">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-indigo-600 text-white shadow-md shadow-indigo-100">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">SmartLearn AI Assistant</h2>
              <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Online
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Personalized concept explanations, code examples, quizzes & study timetables
            </p>
          </div>
        </div>

        <button
          onClick={clearChat}
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
          title="Clear Conversation"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Reset Chat</span>
        </button>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {messages.map((msg) => {
          const isAI = msg.sender === 'ai';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-3xl ${isAI ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
            >
              {/* Avatar */}
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white ${
                isAI ? 'bg-indigo-600 shadow-xs' : 'bg-slate-800'
              }`}>
                {isAI ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
              </div>

              {/* Message Content */}
              <div className={`flex flex-col space-y-2 ${isAI ? 'items-start' : 'items-end'}`}>
                <div className={`relative rounded-2xl p-4 sm:p-5 shadow-xs ${
                  isAI
                    ? 'border border-slate-200 bg-slate-50/70 text-slate-800'
                    : 'bg-indigo-600 text-white'
                }`}>
                  {renderFormattedText(msg.text)}

                  {isAI && (
                    <button
                      onClick={() => copyToClipboard(msg.text, msg.id)}
                      className="absolute top-3 right-3 text-slate-400 hover:text-slate-600"
                      title="Copy response"
                    >
                      {copiedId === msg.id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  )}
                </div>

                {/* Attached Related Resources if any */}
                {isAI && msg.related_resources && msg.related_resources.length > 0 && (
                  <div className="mt-2 w-full space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Recommended Platform Resources:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {msg.related_resources.map((res) => (
                        <div
                          key={res.id}
                          onClick={() => setSelectedResource(res)}
                          className="flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50/60 p-2.5 hover:bg-indigo-100 transition cursor-pointer text-xs"
                        >
                          <div className="truncate mr-2">
                            <p className="font-bold text-indigo-900 truncate">{res.title}</p>
                            <span className="text-[10px] text-indigo-600 font-semibold">{res.topic} • {res.resource_type}</span>
                          </div>
                          {res.resource_type?.toLowerCase() === 'video' ? (
                            <Play className="h-4 w-4 fill-indigo-600 text-indigo-600 shrink-0" />
                          ) : (
                            <BookOpen className="h-4 w-4 text-indigo-600 shrink-0" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Suggested follow-up prompt pills */}
                {isAI && msg.suggested && msg.suggested.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {msg.suggested.map((sug, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSend(sug)}
                        className="rounded-full border border-indigo-200 bg-white px-3 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50 transition shadow-2xs"
                      >
                        {sug} →
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex gap-3 max-w-2xl mr-auto">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Bot className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="h-2 w-2 rounded-full bg-indigo-400 animate-bounce"></div>
              <div className="h-2 w-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.2s]"></div>
              <div className="h-2 w-2 rounded-full bg-indigo-600 animate-bounce [animation-delay:0.4s]"></div>
              <span className="text-xs text-slate-500 ml-2">SmartLearn AI is crafting your answer...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Bar */}
      <div className="border-t border-slate-200 bg-white p-4">
        {/* Quick Mode shortcuts */}
        <div className="flex items-center gap-2 mb-3 overflow-x-auto pb-1 text-xs">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Quick Actions:</span>
          <button
            onClick={() => handleSend("Explain Python loops in simple words")}
            className="flex items-center gap-1 shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 hover:bg-slate-200"
          >
            <Lightbulb className="h-3 w-3 text-amber-500" />
            <span>Explain Loops</span>
          </button>
          <button
            onClick={() => handleSend("Explain Python arrays and lists with examples")}
            className="flex items-center gap-1 shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 hover:bg-slate-200"
          >
            <BookOpen className="h-3 w-3 text-indigo-500" />
            <span>Python Arrays</span>
          </button>
          <button
            onClick={() => handleSend("Generate 3 practice questions on Machine Learning")}
            className="flex items-center gap-1 shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 hover:bg-slate-200"
          >
            <FileQuestion className="h-3 w-3 text-emerald-500" />
            <span>Practice Quiz</span>
          </button>
          <button
            onClick={() => handleSend("Create a 7-day study plan for IoT & Big Data")}
            className="flex items-center gap-1 shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 hover:bg-slate-200"
          >
            <Calendar className="h-3 w-3 text-purple-500" />
            <span>Study Plan</span>
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask SmartLearn AI anything (e.g. 'Explain Python loops in simple words', 'Give me examples')..."
            className="flex-1 rounded-2xl border border-slate-200 py-3 px-4 text-xs sm:text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-100 hover:bg-indigo-700 transition disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Resource Modal if clicked from AI */}
      {selectedResource && (
        <ResourceModal
          resource={selectedResource}
          onClose={() => setSelectedResource(null)}
          onTakeQuiz={() => onNavigate('quizzes')}
        />
      )}
    </div>
  );
}
