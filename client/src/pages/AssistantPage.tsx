import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useApp } from '../context/AppContext';
import { chatWithAI, getAIRecommendations } from '../services/api';
import { AIStructuredResponse } from '../types';
import { 
  Sparkles, 
  Send, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  User, 
  Bot, 
  RefreshCw,
  HelpCircle,
  Layers,
  BookOpen,
  ArrowRight
} from 'lucide-react';
import { AQIBadge } from '../components/ui/AQIBadge';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isFallback?: boolean;
  source?: 'Gemini AI' | 'Deterministic Rule Engine';
  model?: string;
  citations?: string[];
  timestamp: string;
}

const SUGGESTED_PROMPTS = [
  'Is it safe to go jogging this evening?',
  'What does PM2.5 mean and why is it dangerous?',
  'How should I prepare my home during severe smog?',
  'What should I do if I commute by bike or two-wheeler?',
  'How can I reduce my household pollution footprint?',
  'Explain the difference between CPCB and US AQI.',
];

export const AssistantPage: React.FC = () => {
  const { currentLocation, airQualityData, userPreferences } = useApp();

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      content: `Hello! I am your **BreatheWise AI Air Companion**. I am monitoring environmental telemetry for **${currentLocation.name}** (Current CPCB AQI: ${airQualityData?.current.aqi ?? 'Calculating'} - ${airQualityData?.current.category ?? ''}).\n\nHow can I help you plan your workouts, protect your home, or navigate your commute today?`,
      source: 'Gemini AI',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [structuredRecs, setStructuredRecs] = useState<AIStructuredResponse | null>(null);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load structured AI recommendations on mount or location change
  useEffect(() => {
    if (airQualityData?.current) {
      setLoadingRecs(true);
      getAIRecommendations(currentLocation.name, airQualityData.current, userPreferences)
        .then(setStructuredRecs)
        .catch((e) => console.warn('Could not fetch structured recs:', e))
        .finally(() => setLoadingRecs(false));
    }
  }, [currentLocation.name, airQualityData?.current]);

  const handleSend = async (messageToSend?: string) => {
    const text = (messageToSend || input).trim();
    if (!text || isSending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSending(true);

    try {
      const history = messages.slice(-4).map((m) => ({ role: m.role, content: m.content }));
      const response = await chatWithAI(
        text,
        currentLocation.name,
        airQualityData?.current,
        userPreferences,
        history,
        `session-${currentLocation.id}`
      );

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.reply,
        isFallback: response.isFallback,
        source: response.source || (response.isFallback ? 'Deterministic Rule Engine' : 'Gemini AI'),
        model: response.model,
        citations: response.citations,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error: any) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `I encountered a momentary communication error: ${error.message || 'Network timeout'}. Activating fallback guidance.`,
        isFallback: true,
        source: 'Deterministic Rule Engine',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Google GenAI SDK Powered Companion</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            AI Air Companion
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Contextual dialogue grounded in live CPCB pollutant numbers and your personal risk profile.
          </p>
        </div>

        {/* Current Location & Sensitivity pill */}
        <div className="flex items-center space-x-2">
          {airQualityData?.current && (
            <AQIBadge
              category={airQualityData.current.category}
              aqi={airQualityData.current.aqi}
              size="sm"
            />
          )}
          <span className="text-xs px-2.5 py-1 rounded-xl bg-[#101923] border border-white/10 text-slate-300 font-mono">
            {currentLocation.name}
          </span>
        </div>
      </div>

      {/* Main Grid: Structured Briefing (Left) + Chat Console (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Structured Recommendation Matrix (Desktop 5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-[#101923] border border-white/10 shadow-card space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                Structured Intelligence Matrix
              </h3>
              {loadingRecs && <RefreshCw className="w-3.5 h-3.5 text-emerald-400 animate-spin" />}
            </div>

            {structuredRecs ? (
              <div className="space-y-4">
                {/* Summary */}
                <div className="p-3.5 rounded-xl bg-[#172330]/70 border border-white/5 text-xs text-slate-300 leading-relaxed">
                  {structuredRecs.summary}
                </div>

                {/* Activity Safety Grid */}
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Activity Feasibility Analysis
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-[#080D14]/80 border border-white/5 space-y-1">
                      <span className="text-slate-400 block text-[11px]">Outdoor Cardio</span>
                      <span className={`font-semibold flex items-center gap-1 ${
                        structuredRecs.activitySafety.outdoorExercise.safe ? 'text-emerald-400' : 'text-amber-400'
                      }`}>
                        {structuredRecs.activitySafety.outdoorExercise.safe ? '✓ Feasible' : '⚠ Caution'}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#080D14]/80 border border-white/5 space-y-1">
                      <span className="text-slate-400 block text-[11px]">Road Commute</span>
                      <span className="font-semibold text-slate-200">
                        {structuredRecs.activitySafety.commute.advice.includes('N95') ? 'N95 Advised' : 'Standard'}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#080D14]/80 border border-white/5 space-y-1">
                      <span className="text-slate-400 block text-[11px]">Child Play</span>
                      <span className={`font-semibold ${
                        structuredRecs.activitySafety.childOutdoorPlay.safe ? 'text-emerald-400' : 'text-rose-400'
                      }`}>
                        {structuredRecs.activitySafety.childOutdoorPlay.safe ? 'Safe' : 'Limit Outdoors'}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#080D14]/80 border border-white/5 space-y-1">
                      <span className="text-slate-400 block text-[11px]">Cross-Ventilation</span>
                      <span className={`font-semibold ${
                        structuredRecs.activitySafety.indoorVentilation.safe ? 'text-emerald-400' : 'text-amber-400'
                      }`}>
                        {structuredRecs.activitySafety.indoorVentilation.safe ? 'Open Windows' : 'Seal Windows'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Specific Recommendations */}
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Priority Directives
                  </p>
                  <div className="space-y-2">
                    {structuredRecs.recommendations.map((rec, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-[#080D14]/50 border border-white/5 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-200">{rec.title}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono uppercase ${
                            rec.priority === 'critical' ? 'bg-rose-500/20 text-rose-300' :
                            rec.priority === 'high' ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'
                          }`}>
                            {rec.priority}
                          </span>
                        </div>
                        <p className="text-slate-400 text-[11px]">{rec.reason}</p>
                        <p className="text-emerald-400 font-medium text-[11px]">→ {rec.action}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Model Disclaimer Pill */}
                <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/20 text-[11px] text-sky-300 flex items-start space-x-2">
                  <BookOpen className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="font-semibold">Data Provenance & Engine</p>
                    <p className="text-sky-400/80 leading-normal">
                      {structuredRecs.dataSource} • {structuredRecs.isDeterministicFallback ? 'Deterministic Fallback Active' : 'Live GenAI Mode'}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 text-xs text-slate-400">
                Loading environmental analysis matrix...
              </div>
            )}
          </div>
        </div>

        {/* Right: Conversational Interface (Desktop 7 cols) */}
        <div className="lg:col-span-7 flex flex-col h-[650px] rounded-2xl bg-[#101923] border border-white/10 shadow-card overflow-hidden">
          
          {/* Chat Header */}
          <div className="p-4 border-b border-white/5 bg-[#080D14]/60 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-sky-500 flex items-center justify-center text-white">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                  BreatheWise Companion
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </h3>
                <p className="text-[11px] text-slate-400">
                  Grounded on {currentLocation.name} CPCB telemetry
                </p>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Non-Medical Advisory</span>
            </div>
          </div>

          {/* Chat Messages Log */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => {
              const isAssistant = msg.role === 'assistant';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start space-x-3 ${isAssistant ? '' : 'flex-row-reverse space-x-reverse'}`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-xs ${
                    isAssistant 
                      ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-400' 
                      : 'bg-sky-500/20 border border-sky-500/30 text-sky-400'
                  }`}>
                    {isAssistant ? <Sparkles className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  <div className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm space-y-2 leading-relaxed ${
                    isAssistant
                      ? 'bg-[#172330] border border-white/5 text-slate-200'
                      : 'bg-emerald-600 text-white font-medium'
                  }`}>
                    {/* Engine Provenance Indicator */}
                    {isAssistant && (
                      <div className="flex items-center justify-between text-[10px] pb-1.5 mb-1 border-b border-white/10 font-mono">
                        <span className="flex items-center gap-1.5 font-semibold">
                          {msg.isFallback ? (
                            <span className="text-amber-400 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                              Deterministic Rule Engine
                            </span>
                          ) : (
                            <span className="text-emerald-400 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              Gemini AI {msg.model ? `(${msg.model})` : ''}
                            </span>
                          )}
                        </span>
                      </div>
                    )}

                    {/* Rich Markdown Formatted Content */}
                    <div className={`chat-markdown-body text-xs sm:text-sm leading-relaxed ${
                      isAssistant ? 'text-slate-200' : 'text-white'
                    }`}>
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          h1: ({ node, ...props }) => <h1 className="text-base font-bold my-2" {...props} />,
                          h2: ({ node, ...props }) => <h2 className="text-sm font-bold my-2" {...props} />,
                          h3: ({ node, ...props }) => <h3 className="text-xs sm:text-sm font-semibold my-1.5 text-emerald-400" {...props} />,
                          p: ({ node, ...props }) => <p className="mb-2 last:mb-0 leading-relaxed" {...props} />,
                          ul: ({ node, ...props }) => <ul className="list-disc pl-5 mb-2 space-y-1" {...props} />,
                          ol: ({ node, ...props }) => <ol className="list-decimal pl-5 mb-2 space-y-1" {...props} />,
                          li: ({ node, ...props }) => <li className="leading-relaxed" {...props} />,
                          strong: ({ node, ...props }) => (
                            <strong className={isAssistant ? "font-bold text-emerald-600 dark:text-emerald-300" : "font-bold text-white"} {...props} />
                          ),
                          em: ({ node, ...props }) => <em className="italic opacity-90" {...props} />,
                          code: ({ node, className, ...props }) => (
                            <code className={isAssistant ? "px-1.5 py-0.5 rounded bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-emerald-200 font-mono text-[11px]" : "px-1.5 py-0.5 rounded bg-black/20 font-mono text-[11px]"} {...props} />
                          ),
                          hr: ({ node, ...props }) => <hr className="my-2.5 border-slate-300 dark:border-white/10" {...props} />,
                          blockquote: ({ node, ...props }) => (
                            <blockquote className="border-l-2 border-emerald-500 pl-3 my-2 italic text-slate-600 dark:text-slate-400" {...props} />
                          ),
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>

                    {msg.citations && msg.citations.length > 0 && (
                      <div className="pt-2 border-t border-white/10 text-[10px] text-slate-400 space-y-0.5">
                        <span className="font-semibold block text-slate-300">Sources:</span>
                        {msg.citations.map((c, i) => (
                          <div key={i} className="flex items-center gap-1">
                            <span className="text-emerald-400">•</span>
                            <span>{c}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className={`text-[10px] font-mono flex items-center justify-end ${
                      isAssistant ? 'text-slate-500' : 'text-emerald-200'
                    }`}>
                      {msg.timestamp}
                    </div>
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex items-center space-x-3 text-xs text-slate-400 p-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 animate-pulse">
                  <Bot className="w-4 h-4" />
                </div>
                <span>Analyzing atmospheric data & formulating guidance...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Prompt Chips */}
          <div className="p-2 border-t border-white/5 bg-[#080D14]/40 overflow-x-auto flex items-center space-x-2">
            <span className="text-[10px] font-semibold uppercase text-slate-500 pl-2 flex items-center gap-1 flex-shrink-0">
              <HelpCircle className="w-3 h-3" /> Prompts:
            </span>
            {SUGGESTED_PROMPTS.map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleSend(prompt)}
                disabled={isSending}
                className="whitespace-nowrap px-2.5 py-1 rounded-lg bg-[#172330] hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-500/30 text-slate-300 hover:text-emerald-300 text-xs transition-colors flex-shrink-0"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <div className="p-3 border-t border-white/5 bg-[#080D14] flex items-center space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={`Ask about running, mask ratings, or air quality in ${currentLocation.name}...`}
              disabled={isSending}
              className="flex-1 bg-[#172330] border border-white/10 rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/60 transition-all"
            />
            <button
              onClick={() => handleSend()}
              disabled={isSending || !input.trim()}
              className="p-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-slate-950 font-bold transition-all shadow-glow-primary flex-shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
