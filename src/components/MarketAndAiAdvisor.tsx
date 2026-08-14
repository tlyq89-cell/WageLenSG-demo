import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  TrendingUp,
  Award,
  Users,
  Printer,
  ShieldCheck,
  Zap,
  Briefcase,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  CheckCircle,
  FileText,
  Sparkles,
  Bot,
  Send,
  Database,
  RefreshCw,
  User,
  AlertCircle,
  LayoutGrid,
  MessageSquare,
  BarChart3,
  Sliders,
  HelpCircle,
  CheckCircle2,
} from 'lucide-react';
import { OCCUPATIONAL_WAGE_DATA, STATUTORY_RULES } from '../data/singaporeData';
import { OccupationWageData, SectorCategory } from '../types';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}

interface MarketAndAiAdvisorProps {
  initialQuery?: string;
  onOpenAudit: () => void;
}

export const MarketAndAiAdvisor: React.FC<MarketAndAiAdvisorProps> = ({
  initialQuery = '',
  onOpenAudit,
}) => {
  // Combined View Mode: 'split' (All-in-One Dual Pane), 'cohort' (Benchmarking & Diagnostics), 'market' (Inflation & Spread Matrix), 'chat' (Full AI Advisor)
  const [viewMode, setViewMode] = useState<'split' | 'cohort' | 'market' | 'chat'>('split');
  
  // Market & Sector Filter State
  const [selectedSectorFilter, setSelectedSectorFilter] = useState<string>('all');
  
  // Client Cohort Benchmarking Tool State
  const [clientRole, setClientRole] = useState<string>('software_engineer');
  const [clientYearsExp, setClientYearsExp] = useState<number>(4);
  const [clientCurrentSalary, setClientCurrentSalary] = useState<number>(6500);
  const [clientTargetSalary, setClientTargetSalary] = useState<number>(8500);
  const [clientNotes, setClientNotes] = useState<string>('Seeking senior transition; evaluating cloud certification & niche tech ROI.');

  // SingStat Headline CPI inflation benchmark (average ~3.0% - 3.5% annualized)
  const cpiAnnualBenchmark = 3.2;

  // AI Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'model',
      content: `Hello! I am the **WageLenSG Market & Labour Intelligence Advisor**, strictly grounded in Singapore's official statutory wage laws and cost-of-living data layers.

I can assist you with:
- **Career & Cohort Strategy**: Benchmarking candidates against MOM percentiles (P25, P50, P75, P90) and structuring realistic salary repositioning roadmaps.
- **Inflation & Real Wage Dynamics**: Identifying industry sectors outpacing SingStat CPI headline inflation (~3.2%) and spotting high-demand roles.
- **Statutory Rules & Floors**: Local Qualifying Salary (LQS S$1,800/mo), Progressive Wage Model (PWM) multi-year ladders, and 2026 CPF Ordinary Wage ceiling (S$8,000).
- **Expat & Relocation Hurdles**: Employment Pass (EP) COMPASS 40-point framework and living budgets.

*Tip: You can click "AI Strategic Advice" on any cohort profile or market row to generate targeted intelligence automatically.*`,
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
      handleSendMessage(initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Filtered roles
  const filteredRoles = useMemo(() => {
    if (selectedSectorFilter === 'all') return OCCUPATIONAL_WAGE_DATA;
    return OCCUPATIONAL_WAGE_DATA.filter((r) => r.sector === selectedSectorFilter);
  }, [selectedSectorFilter]);

  // Selected client benchmark role object
  const clientBenchRole = useMemo(() => {
    return OCCUPATIONAL_WAGE_DATA.find((r) => r.id === clientRole) || OCCUPATIONAL_WAGE_DATA[0];
  }, [clientRole]);

  // Client gap analysis
  const clientAnalysis = useMemo(() => {
    const currentPercentile =
      clientCurrentSalary < clientBenchRole.p25
        ? 'Below 25th Percentile'
        : clientCurrentSalary < clientBenchRole.median
        ? '25th to 50th Percentile'
        : clientCurrentSalary < clientBenchRole.p75
        ? '50th to 75th Percentile'
        : 'Top Tier (≥ 75th Percentile)';

    const gapToMedian = clientBenchRole.median - clientCurrentSalary;
    const gapToP75 = clientBenchRole.p75 - clientCurrentSalary;
    const upsidePotentialPercent = Math.round(((clientTargetSalary - clientCurrentSalary) / clientCurrentSalary) * 100);

    return {
      currentPercentile,
      gapToMedian,
      gapToP75,
      upsidePotentialPercent,
    };
  }, [clientCurrentSalary, clientTargetSalary, clientBenchRole]);

  // Unique sectors for filter dropdown
  const allSectors = useMemo(() => {
    const set = new Set(OCCUPATIONAL_WAGE_DATA.map((r) => r.sector));
    return Array.from(set);
  }, []);

  const quickQuestions = [
    'Which sectors in Singapore have wage growth exceeding the 3.2% SingStat CPI inflation?',
    'What is the statutory PWM wage for food services crew & supervisors in 2026?',
    'How do I position a Mid-level Software Engineer to reach the MOM 75th percentile (S$10.5k)?',
    'Explain the 2026 CPF Ordinary Wage ceiling increase to S$8,000 and net pay impact.',
    'What are the EP COMPASS scoring requirements for tech & financial services in Singapore?',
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

  const handleSendCohortToAi = () => {
    const query = `As a career and labor advisor in Singapore, provide a strategic repositioning and negotiation roadmap for a candidate in the "${clientBenchRole.title}" role (${clientBenchRole.sector}):
- Experience: ${clientYearsExp} years
- Current Gross Salary: S$${clientCurrentSalary.toLocaleString()}/mo (${clientAnalysis.currentPercentile} vs MOM P25: S$${clientBenchRole.p25.toLocaleString()}, P50 Median: S$${clientBenchRole.median.toLocaleString()}, P75: S$${clientBenchRole.p75.toLocaleString()})
- Target Salary: S$${clientTargetSalary.toLocaleString()}/mo (+${clientAnalysis.upsidePotentialPercent}% upside)
- Strategic Notes / Focus: "${clientNotes}"

Please analyze skills leverage, high-paying sub-sectors in Singapore, negotiation tactics, and market demand index (${clientBenchRole.hiringDemandScore}/100).`;

    if (viewMode === 'cohort' || viewMode === 'market') {
      setViewMode('split');
    }
    handleSendMessage(query);
  };

  const handleAskRoleMarketIntel = (role: OccupationWageData) => {
    const realGrowth = Math.round((role.yoyGrowthRate - cpiAnnualBenchmark) * 10) / 10;
    const query = `Analyze the Singapore market trend for "${role.title}" (${role.sector}):
- MOM Median Wage: S$${role.median.toLocaleString()} (Est 2026: S$${role.historicalTrend.year2026Est.toLocaleString()})
- Y-o-Y Wage Growth: +${role.yoyGrowthRate}% vs SingStat CPI Inflation 3.2% (Real spread: ${realGrowth > 0 ? '+' : ''}${realGrowth}%)
- Hiring Demand Score: ${role.hiringDemandScore}/100

What is driving this demand, and how should professionals in this domain optimize compensation?`;

    if (viewMode === 'market' || viewMode === 'cohort') {
      setViewMode('split');
    }
    handleSendMessage(query);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Combined Suite Identity & View Mode Switcher */}
      <div className="bg-[#111726] border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-slate-100">
                  Market & Cohort Intel + AI Labour Advisor
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Gemini 3.7 Flash + MOM 2026
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                Unified intelligence engine combining real SingStat inflation spreads, MOM percentile benchmarking, and grounded AI strategic career advisory.
              </p>
            </div>
          </div>

          {/* View Mode Switcher */}
          <div className="flex flex-wrap items-center gap-2 shrink-0 bg-slate-900 p-1.5 rounded-lg border border-slate-800">
            <button
              onClick={() => setViewMode('split')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'split'
                  ? 'bg-slate-800 text-indigo-300 shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Dual Suite</span>
            </button>
            <button
              onClick={() => setViewMode('cohort')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'cohort'
                  ? 'bg-slate-800 text-indigo-300 shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Cohort Benchmarking</span>
            </button>
            <button
              onClick={() => setViewMode('market')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'market'
                  ? 'bg-slate-800 text-indigo-300 shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Inflation & Spreads</span>
            </button>
            <button
              onClick={() => setViewMode('chat')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'chat'
                  ? 'bg-slate-800 text-indigo-300 shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Bot className="w-3.5 h-3.5" />
              <span>AI Advisor Chat</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Layout based on viewMode */}
      <div className={`grid gap-6 ${viewMode === 'split' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'}`}>
        
        {/* LEFT COLUMN / COHORT & SPREAD TOOLS (Shown in 'split', 'cohort', or 'market') */}
        {(viewMode === 'split' || viewMode === 'cohort' || viewMode === 'market') && (
          <div className={`${viewMode === 'split' ? 'lg:col-span-6 xl:col-span-7' : 'w-full'} space-y-6`}>
            
            {/* Cohort Benchmarking Tool (Shown in 'split' or 'cohort') */}
            {(viewMode === 'split' || viewMode === 'cohort') && (
              <div className="bg-[#111726] border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        Coach Tool
                      </span>
                      <h3 className="text-sm font-bold text-slate-100">
                        Client Cohort Benchmarking & Advisory Diagnostic
                      </h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Benchmark standing against verified MOM percentiles (k ≥ 5). Generate branded diagnostic reports or send directly to AI Advisor.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleSendCohortToAi}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/30 transition-colors flex items-center gap-1.5 shadow-sm"
                      title="Analyze this specific profile with the AI Labour Advisor"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>AI Diagnostic</span>
                    </button>
                    <button
                      onClick={() => window.print()}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Printer className="w-3.5 h-3.5 text-slate-400" />
                      <span>Print</span>
                    </button>
                  </div>
                </div>

                {/* Client Inputs Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-900/60 p-4 rounded-lg border border-slate-800">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-300">Client Target Role</label>
                    <select
                      value={clientRole}
                      onChange={(e) => {
                        setClientRole(e.target.value);
                        const r = OCCUPATIONAL_WAGE_DATA.find((x) => x.id === e.target.value);
                        if (r) {
                          setClientCurrentSalary(r.p25);
                          setClientTargetSalary(r.p75);
                        }
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs font-semibold text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    >
                      {OCCUPATIONAL_WAGE_DATA.map((r) => (
                        <option key={r.id} value={r.id} className="bg-slate-900 text-slate-100">
                          {r.title} ({r.sector.split(' ')[0]})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-300">Years of Experience</label>
                    <input
                      type="number"
                      min="0"
                      max="35"
                      value={clientYearsExp}
                      onChange={(e) => setClientYearsExp(Math.max(0, Number(e.target.value)))}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs font-bold text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-300">Current Monthly Salary (S$)</label>
                    <input
                      type="number"
                      step="100"
                      value={clientCurrentSalary}
                      onChange={(e) => setClientCurrentSalary(Math.max(0, Number(e.target.value)))}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs font-bold text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-300">Target Monthly Salary (S$)</label>
                    <input
                      type="number"
                      step="100"
                      value={clientTargetSalary}
                      onChange={(e) => setClientTargetSalary(Math.max(0, Number(e.target.value)))}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs font-bold text-emerald-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* Structured Report Preview */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3 print:bg-white print:text-black print:border-slate-300">
                  <div className="flex justify-between items-start border-b border-slate-800 pb-2.5">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">
                        WageLenSG Diagnostic Summary
                      </span>
                      <h4 className="text-sm font-bold text-slate-100 mt-0.5">
                        {clientBenchRole.title} ({clientYearsExp} Yrs Exp)
                      </h4>
                    </div>
                    <span className="text-xs font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/30">
                      +{clientAnalysis.upsidePotentialPercent}% Upside
                    </span>
                  </div>

                  {/* Benchmark Comparison Stats */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 shadow-sm">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Current Position</span>
                      <div className="text-sm font-bold text-slate-100 mt-0.5">
                        S$ {clientCurrentSalary.toLocaleString()}
                      </div>
                      <span className="text-[10px] text-slate-400">{clientAnalysis.currentPercentile}</span>
                    </div>

                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 shadow-sm">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">MOM Median (P50)</span>
                      <div className="text-sm font-bold text-emerald-400 mt-0.5">
                        S$ {clientBenchRole.median.toLocaleString()}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {clientAnalysis.gapToMedian > 0
                          ? `Gap: +S$${clientAnalysis.gapToMedian.toLocaleString()}`
                          : `Above median`}
                      </span>
                    </div>

                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 shadow-sm">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">MOM Top Tier (P75)</span>
                      <div className="text-sm font-bold text-teal-400 mt-0.5">
                        S$ {clientBenchRole.p75.toLocaleString()}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {clientAnalysis.gapToP75 > 0
                          ? `Gap: +S$${clientAnalysis.gapToP75.toLocaleString()}`
                          : `In top quartile`}
                      </span>
                    </div>
                  </div>

                  {/* Coach Notes */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-200">Coaching Notes & Skill Targets</label>
                    <textarea
                      rows={2}
                      value={clientNotes}
                      onChange={(e) => setClientNotes(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-slate-500"
                      placeholder="Enter strategic goals, certifications, target firms..."
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Macroeconomic Spread Matrix Table (Shown in 'split' or 'market') */}
            {(viewMode === 'split' || viewMode === 'market') && (
              <div className="bg-[#111726] border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Macroeconomic Spread
                      </span>
                      <h3 className="text-sm font-bold text-slate-100">
                        Wage Growth vs SingStat CPI Inflation Gap
                      </h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      SingStat Annual CPI Benchmark: ~3.2%. Compares nominal wage escalation with real purchasing power.
                    </p>
                  </div>

                  {/* Sector Filter */}
                  <div className="flex items-center gap-2">
                    <Filter className="w-3.5 h-3.5 text-slate-400" />
                    <select
                      value={selectedSectorFilter}
                      onChange={(e) => setSelectedSectorFilter(e.target.value)}
                      className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="all" className="bg-slate-900">All Industry Sectors</option>
                      {allSectors.map((sec) => (
                        <option key={sec} value={sec} className="bg-slate-900">
                          {sec}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Spread Matrix Table */}
                <div className="overflow-x-auto border border-slate-800 rounded-lg shadow-sm max-h-[380px] overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800 font-bold sticky top-0 z-10">
                      <tr>
                        <th className="py-2.5 px-3">Occupation & Sector</th>
                        <th className="py-2.5 px-3 text-right">MOM Median</th>
                        <th className="py-2.5 px-3 text-center">Nominal YoY</th>
                        <th className="py-2.5 px-3 text-center">Real Spread</th>
                        <th className="py-2.5 px-3 text-center">Demand</th>
                        <th className="py-2.5 px-2 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 text-slate-300 bg-[#111726]">
                      {filteredRoles.map((role) => {
                        const realGrowth = Math.round((role.yoyGrowthRate - cpiAnnualBenchmark) * 10) / 10;
                        const isBeating = realGrowth > 0;
                        return (
                          <tr key={role.id} className="hover:bg-slate-900/60 transition-colors">
                            <td className="py-2.5 px-3">
                              <div className="font-bold text-slate-100">{role.title}</div>
                              <div className="text-[10px] text-slate-500 font-medium">{role.sector}</div>
                            </td>
                            <td className="py-2.5 px-3 text-right font-medium text-slate-300">
                              S$ {role.median.toLocaleString()}
                            </td>
                            <td className="py-2.5 px-3 text-center font-semibold text-slate-200">
                              +{role.yoyGrowthRate}%
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span
                                className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                  isBeating
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-rose-500/20 text-rose-300'
                                }`}
                              >
                                {isBeating ? (
                                  <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <ArrowDownRight className="w-3 h-3 text-rose-400" />
                                )}
                                {realGrowth > 0 ? `+${realGrowth}%` : `${realGrowth}%`}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span className="text-[11px] font-semibold text-slate-300">
                                {role.hiringDemandScore}/100
                              </span>
                            </td>
                            <td className="py-2.5 px-2 text-right">
                              <button
                                onClick={() => handleAskRoleMarketIntel(role)}
                                className="p-1 rounded text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/20 transition-colors"
                                title="Ask AI Advisor about this occupation"
                              >
                                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>
        )}

        {/* RIGHT COLUMN / INTEGRATED AI ADVISOR CHAT (Shown in 'split' or 'chat') */}
        {(viewMode === 'split' || viewMode === 'chat') && (
          <div className={`${viewMode === 'split' ? 'lg:col-span-6 xl:col-span-5' : 'w-full'} space-y-4`}>
            <div className="bg-[#111726] border border-slate-800 rounded-xl overflow-hidden shadow-sm flex flex-col h-[700px]">
              
              {/* Chat Header */}
              <div className="p-4 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                      <span>AI Labour & Market Advisor</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      Grounded in Singapore MOM, CPF, IRAS, SingStat tables
                    </p>
                  </div>
                </div>

                <button
                  onClick={onOpenAudit}
                  className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 bg-slate-900 px-2.5 py-1 rounded-md border border-slate-800 transition-colors shadow-xs"
                >
                  <Database className="w-3 h-3 text-emerald-400" />
                  <span>Audit Sources</span>
                </button>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-950/60">
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isUser && (
                        <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5 shadow-xs">
                          <Sparkles className="w-3.5 h-3.5" />
                        </div>
                      )}
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          isUser
                            ? 'bg-emerald-600 text-white rounded-br-none shadow-sm'
                            : 'bg-slate-900 text-slate-200 border border-slate-800 rounded-bl-none shadow-sm'
                        }`}
                      >
                        <div className="whitespace-pre-wrap">{msg.content}</div>
                        <div
                          className={`text-[9px] mt-1.5 flex justify-between items-center ${
                            isUser ? 'text-emerald-200' : 'text-slate-500'
                          }`}
                        >
                          <span className="font-semibold">{isUser ? 'You' : 'WageLenSG Grounded Model'}</span>
                          <span>{msg.timestamp}</span>
                        </div>
                      </div>
                      {isUser && (
                        <div className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0 mt-0.5 shadow-xs">
                          <User className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                  );
                })}

                {isLoading && (
                  <div className="flex gap-2.5 justify-start">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    </div>
                    <div className="bg-slate-900 text-slate-300 border border-slate-800 rounded-2xl rounded-bl-none px-3.5 py-2 text-xs flex items-center gap-2 shadow-sm">
                      <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Retrieving statutory wage schedules and analyzing benchmarks...</span>
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div className="p-3 rounded-lg bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 shadow-sm">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Prompts Carousel */}
              <div className="px-3 py-2 border-t border-slate-800 bg-slate-900/90 overflow-x-auto no-scrollbar flex gap-1.5 items-center">
                <span className="text-[10px] text-slate-500 shrink-0 font-semibold">Suggested:</span>
                {quickQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(q)}
                    className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 whitespace-nowrap transition-colors"
                  >
                    {q.length > 42 ? q.slice(0, 42) + '...' : q}
                  </button>
                ))}
              </div>

              {/* Chat Input Bar */}
              <div className="p-3 bg-slate-900 border-t border-slate-800">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="flex gap-2"
                >
                  <input
                    id="combined-ai-input"
                    type="text"
                    value={inputPrompt}
                    onChange={(e) => setInputPrompt(e.target.value)}
                    placeholder="Ask about Singapore percentiles, inflation spreads, PWM ladders, CPF..."
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:bg-slate-900 focus:ring-1 focus:ring-emerald-500"
                  />
                  <button
                    id="combined-ai-send-btn"
                    type="submit"
                    disabled={isLoading || !inputPrompt.trim()}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1 transition-colors shadow-sm"
                  >
                    <span>Ask</span>
                    <Send className="w-3 h-3" />
                  </button>
                </form>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};
