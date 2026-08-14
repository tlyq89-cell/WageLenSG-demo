import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  Database,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  RefreshCw,
  User,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}

interface AiDataAdvisorProps {
  initialQuery?: string;
  onOpenAudit: () => void;
}

export const AiDataAdvisor: React.FC<AiDataAdvisorProps> = ({
  initialQuery = '',
  onOpenAudit,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'model',
      content: `Hello! I am the **WageLenSG Intelligence Advisor**, strictly grounded in Singapore's official statutory wage laws and cost-of-living data layers.

I can help you analyze:
- **Statutory Wage Floors**: Local Qualifying Salary (LQS) S$1,800/mo & Progressive Wage Model (PWM) multi-sector schedules (2024–2026).
- **MOM Occupational Percentiles**: P25, Median, P75, P90 wage benchmarks across Tech, Finance, Engineering, Healthcare, and Corporate roles.
- **CPF Board 2026 Regulations**: Ordinary Wage ceiling of S$8,000, age-tiered rates, and employer cost impacts.
- **Real Cost of Living & Expat Relocation**: HDB & URA rental indices, SingStat CPI baskets, and EP COMPASS salary hurdles.

*Note: All answers cite official dataset sources. Output is strictly informational and does not constitute formal legal, immigration, tax, or investment advice.*`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputPrompt, setInputPrompt] = useState<string>(initialQuery);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialQuery) {
      setInputPrompt(initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const quickQuestions = [
    'What is the statutory PWM wage for food services crew & supervisors in 2026?',
    'Is S$7,500 gross sufficient for an EP software engineer with a spouse and 1 kid?',
    'How does the CPF Ordinary Wage ceiling increase to S$8,000 in 2026 affect employer costs?',
    'Compare Software Engineer median pay with Financial Analyst median pay in Singapore.',
    'Explain the Local Qualifying Salary (LQS) rules and foreign worker quota credit.',
  ];

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputPrompt;
    if (!textToSend.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputPrompt('');
    setIsLoading(true);
    setErrorMsg(null);

    try {
      // Build conversation history for context
      const historyPayload = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend.trim(),
          conversationHistory: historyPayload,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || data.details || 'Failed to receive AI response');
      }

      const modelMessage: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        content: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, modelMessage]);
    } catch (err: any) {
      console.error('Error fetching AI reply:', err);
      setErrorMsg(err.message || 'Unable to connect to AI Advisor service.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-emerald-600 text-white shadow-sm shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                WageLenSG AI Labour & Cost-of-Living Advisor
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Powered by Gemini 3.7 Flash on server proxy. Answers only from WageLenSG’s retrieved Singapore data layer with verbatim citations to MOM, CPF, IRAS, SingStat, HDB, and URA.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenAudit}
            className="text-xs text-emerald-700 hover:text-emerald-800 flex items-center gap-1 font-semibold shrink-0 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 transition-colors shadow-sm"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Inspect Verified Sources</span>
          </button>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col h-[600px]">
        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/50">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0 mt-0.5 shadow-sm">
                    <Sparkles className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                    isUser
                      ? 'bg-emerald-700 text-white rounded-br-none shadow-sm'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none shadow-sm'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                  <div
                    className={`text-[10px] mt-2 flex justify-between items-center ${
                      isUser ? 'text-emerald-100' : 'text-slate-400'
                    }`}
                  >
                    <span className="font-semibold">{isUser ? 'You' : 'WageLenSG Engine (Grounded)'}</span>
                    <span>{msg.timestamp}</span>
                  </div>
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-lg bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-700 shrink-0 mt-0.5 shadow-sm">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
                <RefreshCw className="w-4 h-4 animate-spin" />
              </div>
              <div className="bg-white text-slate-700 border border-slate-200 rounded-2xl rounded-bl-none px-4 py-3 text-xs flex items-center gap-2 shadow-sm">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                <span>Retrieving statutory wage schedules and analyzing Singapore benchmarks...</span>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2 shadow-sm">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Query Chips */}
        <div className="px-4 py-2.5 border-t border-slate-200 bg-white overflow-x-auto no-scrollbar flex gap-2 items-center">
          <span className="text-[11px] text-slate-500 shrink-0 font-semibold">Quick Prompts:</span>
          {quickQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q)}
              className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 whitespace-nowrap transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-white border-t border-slate-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              id="ai-chat-input"
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder="Ask about Singapore wage percentiles, CPF calculations, PWM ladders, or rental costs..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white focus:ring-1 focus:ring-emerald-600"
            />
            <button
              id="ai-send-btn"
              type="submit"
              disabled={isLoading || !inputPrompt.trim()}
              className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
