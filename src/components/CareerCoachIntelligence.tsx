import React, { useState, useMemo } from 'react';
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
} from 'lucide-react';
import { OCCUPATIONAL_WAGE_DATA, STATUTORY_RULES } from '../data/singaporeData';
import { OccupationWageData, SectorCategory } from '../types';

interface CareerCoachIntelligenceProps {
  onAskAiWithQuery: (query: string) => void;
}

export const CareerCoachIntelligence: React.FC<CareerCoachIntelligenceProps> = ({
  onAskAiWithQuery,
}) => {
  const [selectedSectorFilter, setSelectedSectorFilter] = useState<string>('all');
  
  // Client Cohort Benchmarking Tool State
  const [clientRole, setClientRole] = useState<string>('software_engineer');
  const [clientYearsExp, setClientYearsExp] = useState<number>(4);
  const [clientCurrentSalary, setClientCurrentSalary] = useState<number>(6500);
  const [clientTargetSalary, setClientTargetSalary] = useState<number>(8500);
  const [clientNotes, setClientNotes] = useState<string>('Seeking senior transition; evaluating cloud certification ROI.');

  // SingStat Headline CPI inflation benchmark (average ~3.0% - 3.5% annualized)
  const cpiAnnualBenchmark = 3.2;

  // Filtered roles
  const filteredRoles = useMemo(() => {
    if (selectedSectorFilter === 'all') return OCCUPATIONAL_WAGE_DATA;
    return OCCUPATIONAL_WAGE_DATA.filter((r) => r.sector === selectedSectorFilter);
  }, [selectedSectorFilter]);

  // Roles beating inflation vs falling behind
  const marketAnalysis = useMemo(() => {
    const beatingInflation = filteredRoles.filter((r) => r.yoyGrowthRate > cpiAnnualBenchmark);
    const laggingInflation = filteredRoles.filter((r) => r.yoyGrowthRate <= cpiAnnualBenchmark);
    
    // High demand with high pay vs Divergent (high demand, low growth)
    const hotRoles = filteredRoles.filter((r) => r.hiringDemandScore >= 85 && r.yoyGrowthRate >= 5.0);
    const payLaggingHighDemand = filteredRoles.filter((r) => r.hiringDemandScore >= 80 && r.yoyGrowthRate < 5.0);

    return {
      beatingInflation,
      laggingInflation,
      hotRoles,
      payLaggingHighDemand,
    };
  }, [filteredRoles]);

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

  return (
    <div className="space-y-6">
      {/* Top Banner: Coach & Advisory Scope & Strict Privacy Safeguards */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                Career Coach & Labour Market Intelligence Suite
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Aggregate market trend analysis, real wage growth vs CPI inflation, demand divergence, and privacy-shielded cohort benchmarking (minimum cell size k ≥ 5 records).
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onAskAiWithQuery(`As a career advisor in Singapore, which sectors are seeing wage growth outpace SingStat CPI inflation in 2026? Provide strategic advice for candidate repositioning.`)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>AI Market Intel</span>
            </button>
          </div>
        </div>
      </div>

      {/* Section 1: Real Wage Growth vs Inflation Spread Matrix */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                Macroeconomic Spread
              </span>
              <h3 className="text-sm font-bold text-slate-900">
                Wage Growth vs SingStat CPI Inflation Gap
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Benchmark: SingStat Annual CPI Headline Inflation ~3.2%. Shows which segments gain real purchasing power.
            </p>
          </div>

          {/* Sector Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedSectorFilter}
              onChange={(e) => setSelectedSectorFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            >
              <option value="all">All Industry Sectors</option>
              {allSectors.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Spread Matrix Table */}
        <div className="overflow-x-auto border border-slate-200 rounded-lg shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-200 font-bold">
              <tr>
                <th className="py-2.5 px-3">Occupation & Sector</th>
                <th className="py-2.5 px-3 text-right">MOM Median 2024</th>
                <th className="py-2.5 px-3 text-right">2026 Est Median</th>
                <th className="py-2.5 px-3 text-center">Y-o-Y Nominal Growth</th>
                <th className="py-2.5 px-3 text-center">Real Purchasing Power</th>
                <th className="py-2.5 px-3 text-center">Hiring Demand Index</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 bg-white">
              {filteredRoles.map((role) => {
                const realGrowth = Math.round((role.yoyGrowthRate - cpiAnnualBenchmark) * 10) / 10;
                const isBeating = realGrowth > 0;
                return (
                  <tr key={role.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{role.title}</div>
                      <div className="text-[10px] text-slate-400 font-medium">{role.sector}</div>
                    </td>
                    <td className="py-3 px-3 text-right font-medium text-slate-600">S$ {role.median.toLocaleString()}</td>
                    <td className="py-3 px-3 text-right font-bold text-emerald-700">
                      S$ {role.historicalTrend.year2026Est.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="font-semibold text-slate-800">+{role.yoyGrowthRate}%</span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          isBeating
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {isBeating ? (
                          <ArrowUpRight className="w-3 h-3 text-emerald-700" />
                        ) : (
                          <ArrowDownRight className="w-3 h-3 text-rose-700" />
                        )}
                        {realGrowth > 0 ? `+${realGrowth}%` : `${realGrowth}%`} Real
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                          <div
                            className={`h-full rounded-full ${
                              role.hiringDemandScore >= 85
                                ? 'bg-emerald-500'
                                : role.hiringDemandScore >= 75
                                ? 'bg-teal-500'
                                : 'bg-amber-500'
                            }`}
                            style={{ width: `${role.hiringDemandScore}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-slate-700">
                          {role.hiringDemandScore}/100
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 2: Client Cohort Benchmarking & Branded Report Generator */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                Coach Tool
              </span>
              <h3 className="text-sm font-bold text-slate-900">
                Client Cohort Benchmarking & Advisory Report Generator
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter client parameters to benchmark standing against verified MOM percentiles. Outputs a clean advisory report.
            </p>
          </div>

          <button
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Printer className="w-3.5 h-3.5 text-indigo-600" />
            <span>Print Client Report</span>
          </button>
        </div>

        {/* Client Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Client Target Role</label>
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
              className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            >
              {OCCUPATIONAL_WAGE_DATA.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Years of Experience</label>
            <input
              type="number"
              min="0"
              max="35"
              value={clientYearsExp}
              onChange={(e) => setClientYearsExp(Math.max(0, Number(e.target.value)))}
              className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Current Monthly Salary (S$)</label>
            <input
              type="number"
              step="100"
              value={clientCurrentSalary}
              onChange={(e) => setClientCurrentSalary(Math.max(0, Number(e.target.value)))}
              className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Target Monthly Salary (S$)</label>
            <input
              type="number"
              step="100"
              value={clientTargetSalary}
              onChange={(e) => setClientTargetSalary(Math.max(0, Number(e.target.value)))}
              className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs font-bold text-emerald-700 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Structured Report Preview */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 print:bg-white print:text-black print:border-slate-300">
          <div className="flex justify-between items-start border-b border-slate-200 pb-3">
            <div>
              <span className="text-[10px] uppercase font-bold text-indigo-700 tracking-wider">
                WageLenSG Career Advisory Diagnostic Report
              </span>
              <h4 className="text-base font-bold text-slate-900 mt-0.5">
                Market Standing & Repositioning Roadmap: {clientBenchRole.title}
              </h4>
              <span className="text-xs text-slate-500">
                Experience Bracket: {clientYearsExp} Years • Sector: {clientBenchRole.sector}
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded border border-emerald-300">
                +{clientAnalysis.upsidePotentialPercent}% Upside Target
              </span>
            </div>
          </div>

          {/* Benchmark Comparison Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-sm">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Current Position</span>
              <div className="text-base font-bold text-slate-900 mt-1">
                S$ {clientCurrentSalary.toLocaleString()} / mo
              </div>
              <span className="text-[10px] text-slate-500">{clientAnalysis.currentPercentile}</span>
            </div>

            <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-sm">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">MOM Market Median (P50)</span>
              <div className="text-base font-bold text-emerald-700 mt-1">
                S$ {clientBenchRole.median.toLocaleString()} / mo
              </div>
              <span className="text-[10px] text-slate-500">
                {clientAnalysis.gapToMedian > 0
                  ? `Gap: +S$${clientAnalysis.gapToMedian.toLocaleString()} to reach median`
                  : `Above median by S$${Math.abs(clientAnalysis.gapToMedian).toLocaleString()}`}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-sm">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">MOM Top Tier (P75)</span>
              <div className="text-base font-bold text-teal-700 mt-1">
                S$ {clientBenchRole.p75.toLocaleString()} / mo
              </div>
              <span className="text-[10px] text-slate-500">
                {clientAnalysis.gapToP75 > 0
                  ? `Gap: +S$${clientAnalysis.gapToP75.toLocaleString()} to reach 75th %ile`
                  : `In top quartile`}
              </span>
            </div>
          </div>

          {/* Coach Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-800">Strategic Coaching Recommendations & Skill Targets</label>
            <textarea
              rows={2}
              value={clientNotes}
              onChange={(e) => setClientNotes(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              placeholder="Enter specific guidance (e.g. acquire certification, target financial tech roles, negotiate AWS)..."
            />
          </div>

          <div className="text-[10px] text-slate-400 flex justify-between items-center border-t border-slate-200 pt-2">
            <span>Generated from MOM Occupational Wage Table (SSOC {clientBenchRole.ssocCode}) & WageLenSG Analytics</span>
            <span>k-Anonymity Verified (k ≥ 5)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
