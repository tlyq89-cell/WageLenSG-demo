import React, { useState, useMemo } from 'react';
import {
  Wallet,
  Briefcase,
  TrendingUp,
  Receipt,
  FileCheck,
  CheckCircle2,
  DollarSign,
  Sparkles,
  Award,
  Layers,
  ArrowUpRight,
  Shield,
  Building2,
  UserCheck,
  Percent,
} from 'lucide-react';
import {
  ResidencyStatus,
} from '../types';
import {
  OCCUPATIONAL_WAGE_DATA,
  STATUTORY_RULES,
} from '../data/singaporeData';
import { calculateFullProfile } from '../utils/calculator';

interface IndividualCalculatorProps {
  onOpenAudit: () => void;
  onOpenContribute: () => void;
  onAskAiWithQuery: (query: string) => void;
}

export const IndividualCalculator: React.FC<IndividualCalculatorProps> = ({
  onOpenAudit,
  onOpenContribute,
  onAskAiWithQuery,
}) => {
  // Input State
  const [selectedRoleId, setSelectedRoleId] = useState<string>('software_engineer');
  const [customRoleTitle, setCustomRoleTitle] = useState<string>('');
  const [isCustomRole, setIsCustomRole] = useState<boolean>(false);
  const [grossSalary, setGrossSalary] = useState<number>(6800);
  const [bonusMonths, setBonusMonths] = useState<number>(1.5);
  const [residency, setResidency] = useState<ResidencyStatus>('citizen');
  const [age, setAge] = useState<number>(30);

  // Selected Occupation Object
  const currentRole = useMemo(() => {
    return OCCUPATIONAL_WAGE_DATA.find((r) => r.id === selectedRoleId) || OCCUPATIONAL_WAGE_DATA[0];
  }, [selectedRoleId]);

  // Handle role change to update default median
  const handleRoleChange = (roleId: string) => {
    if (roleId === 'custom') {
      setIsCustomRole(true);
    } else {
      setIsCustomRole(false);
      setSelectedRoleId(roleId);
      const role = OCCUPATIONAL_WAGE_DATA.find((r) => r.id === roleId);
      if (role) {
        setGrossSalary(role.median);
      }
    }
  };

  // Live Wage & Statutory Calculations
  const result = useMemo(() => {
    return calculateFullProfile({
      grossSalary,
      bonusMonths,
      residency,
      age,
    });
  }, [
    grossSalary,
    bonusMonths,
    residency,
    age,
  ]);

  // Determine market percentile position
  const marketPosition = useMemo(() => {
    if (!currentRole || isCustomRole) {
      return {
        label: 'Custom Role Benchmark',
        tier: 'Custom',
        badgeColor: 'bg-slate-100 text-slate-700 border-slate-300',
        barPercent: 50,
        gapToMedian: 0,
        gapToP75: 0,
      };
    }
    const gapToMedian = grossSalary - currentRole.median;
    const gapToP75 = grossSalary - currentRole.p75;

    if (grossSalary < currentRole.p25) {
      return {
        label: `Below 25th Percentile (< S$${currentRole.p25.toLocaleString()})`,
        tier: 'Entry / Below P25',
        badgeColor: 'bg-amber-50 text-amber-800 border-amber-300',
        barPercent: Math.max(8, (grossSalary / currentRole.median) * 35),
        gapToMedian,
        gapToP75,
      };
    }
    if (grossSalary < currentRole.median) {
      const pct = 25 + ((grossSalary - currentRole.p25) / (currentRole.median - currentRole.p25)) * 25;
      return {
        label: `25th to 50th Percentile (S$${currentRole.p25.toLocaleString()} – S$${currentRole.median.toLocaleString()})`,
        tier: 'Developing / P25–P50',
        badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-300',
        barPercent: pct,
        gapToMedian,
        gapToP75,
      };
    }
    if (grossSalary < currentRole.p75) {
      const pct = 50 + ((grossSalary - currentRole.median) / (currentRole.p75 - currentRole.median)) * 25;
      return {
        label: `50th to 75th Percentile (S$${currentRole.median.toLocaleString()} – S$${currentRole.p75.toLocaleString()})`,
        tier: 'Established / P50–P75 (Core Market)',
        badgeColor: 'bg-teal-50 text-teal-800 border-teal-300',
        barPercent: pct,
        gapToMedian,
        gapToP75,
      };
    }
    if (grossSalary < currentRole.p90) {
      const pct = 75 + ((grossSalary - currentRole.p75) / (currentRole.p90 - currentRole.p75)) * 15;
      return {
        label: `75th to 90th Percentile (S$${currentRole.p75.toLocaleString()} – S$${currentRole.p90.toLocaleString()})`,
        tier: 'Senior / P75–P90 (Top Quartile)',
        badgeColor: 'bg-indigo-50 text-indigo-800 border-indigo-300',
        barPercent: pct,
        gapToMedian,
        gapToP75,
      };
    }
    return {
      label: `Top 10% (Above 90th Percentile > S$${currentRole.p90.toLocaleString()})`,
      tier: 'Leadership / Top Decile (>P90)',
      badgeColor: 'bg-purple-50 text-purple-800 border-purple-300',
      barPercent: 96,
      gapToMedian,
      gapToP75,
    };
  }, [grossSalary, currentRole, isCustomRole]);

  return (
    <div className="space-y-6">
      {/* Top Banner Notice: Singapore Specific Domain Facts */}
      <div className="bg-[#111726] border border-slate-800 rounded-xl p-4 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shrink-0">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                Singapore Wage & Compensation Benchmarker (2026)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                Benchmark job offers and pay grades against Ministry of Manpower (MOM) Occupational Wage percentiles, 2026 CPF statutory schedules (S$8,000 OW ceiling), and IRAS progressive tax brackets.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onAskAiWithQuery(`How does a gross salary of S$${grossSalary} for ${isCustomRole ? customRoleTitle || 'a professional' : currentRole.title} compare to Singapore MOM market percentiles (P25: S$${currentRole.p25}, Median: S$${currentRole.median}, P75: S$${currentRole.p75})?`)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20 transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>AI Compensation Analysis</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Controls vs Live Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Inputs (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#111726] border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-emerald-400" />
                1. Role & Salary Parameters
              </h3>
              <span className="text-[11px] font-medium text-slate-400">MOM OWT Series</span>
            </div>

            {/* Occupation Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Select Occupation / Role Benchmark</label>
              <select
                id="calc-role-select"
                value={isCustomRole ? 'custom' : selectedRoleId}
                onChange={(e) => handleRoleChange(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:bg-slate-950 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-medium"
              >
                {OCCUPATIONAL_WAGE_DATA.map((role) => (
                  <option key={role.id} value={role.id} className="bg-slate-900 text-slate-100">
                    {role.title} ({role.sector})
                  </option>
                ))}
                <option value="custom" className="bg-slate-900 text-slate-100">-- Custom Occupation Title --</option>
              </select>
            </div>

            {isCustomRole && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Custom Role Title</label>
                <input
                  type="text"
                  placeholder="e.g. AI Prompt Engineer, Lead Growth Marketer"
                  value={customRoleTitle}
                  onChange={(e) => setCustomRoleTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:bg-slate-950 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-medium"
                />
              </div>
            )}

            {/* Gross Monthly Salary Input */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-300">Gross Monthly Base Salary</label>
                <span className="text-xs font-bold text-emerald-400">S$ {grossSalary.toLocaleString()} / mo</span>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-2 text-xs font-bold text-slate-500">S$</span>
                <input
                  id="calc-salary-input"
                  type="number"
                  min="500"
                  max="80000"
                  step="100"
                  value={grossSalary}
                  onChange={(e) => setGrossSalary(Math.max(0, Number(e.target.value)))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-2 text-sm font-bold text-slate-100 focus:bg-slate-950 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Quick Percentile Buttons for current role */}
              {!isCustomRole && currentRole && (
                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  <button
                    onClick={() => setGrossSalary(currentRole.p25)}
                    className="px-2 py-1 rounded text-[11px] font-medium bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-700/80 transition-colors text-center"
                    title="25th Percentile"
                  >
                    P25: S${(currentRole.p25 / 1000).toFixed(1)}k
                  </button>
                  <button
                    onClick={() => setGrossSalary(currentRole.median)}
                    className="px-2 py-1 rounded text-[11px] font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 transition-colors text-center"
                    title="50th Percentile (Median)"
                  >
                    Med: S${(currentRole.median / 1000).toFixed(1)}k
                  </button>
                  <button
                    onClick={() => setGrossSalary(currentRole.p75)}
                    className="px-2 py-1 rounded text-[11px] font-medium bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-700/80 transition-colors text-center"
                    title="75th Percentile"
                  >
                    P75: S${(currentRole.p75 / 1000).toFixed(1)}k
                  </button>
                  <button
                    onClick={() => setGrossSalary(currentRole.p90)}
                    className="px-2 py-1 rounded text-[11px] font-medium bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-700/80 transition-colors text-center"
                    title="90th Percentile"
                  >
                    P90: S${(currentRole.p90 / 1000).toFixed(1)}k
                  </button>
                </div>
              )}
            </div>

            {/* Residency & Age Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Residency Status</label>
                <select
                  id="calc-residency-select"
                  value={residency}
                  onChange={(e) => setResidency(e.target.value as ResidencyStatus)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-100 focus:bg-slate-950 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-medium"
                >
                  <option value="citizen" className="bg-slate-900">Singapore Citizen (Full CPF)</option>
                  <option value="pr_full" className="bg-slate-900">Singapore PR (Year 3+ Full CPF)</option>
                  <option value="pr_year2" className="bg-slate-900">Singapore PR (Year 2 Graduated)</option>
                  <option value="pr_year1" className="bg-slate-900">Singapore PR (Year 1 Graduated)</option>
                  <option value="ep" className="bg-slate-900">Employment Pass (EP - 0% CPF)</option>
                  <option value="spass" className="bg-slate-900">S Pass (0% CPF, S$550 Levy)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Age Tier (CPF Schedules)</label>
                <select
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-100 focus:bg-slate-950 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-medium"
                >
                  <option value={30} className="bg-slate-900">Age ≤ 35 (37% CPF: 20% / 17%)</option>
                  <option value={40} className="bg-slate-900">Age 35 – 45 (37% CPF)</option>
                  <option value={48} className="bg-slate-900">Age 45 – 50 (37% CPF)</option>
                  <option value={52} className="bg-slate-900">Age 50 – 55 (37% CPF)</option>
                  <option value={58} className="bg-slate-900">Age 55 – 60 (32.5% CPF: 17% / 15.5%)</option>
                  <option value={62} className="bg-slate-900">Age 60 – 65 (23.5% CPF: 11.5% / 12%)</option>
                  <option value={68} className="bg-slate-900">Age 65 – 70 (16.5% CPF: 7.5% / 9%)</option>
                  <option value={72} className="bg-slate-900">Age &gt; 70 (12.5% CPF: 5% / 7.5%)</option>
                </select>
              </div>
            </div>

            {/* Bonus & Annual Structure */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Annual Bonus / AWS (Months)</label>
              <select
                value={bonusMonths}
                onChange={(e) => setBonusMonths(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-100 focus:bg-slate-950 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-medium"
              >
                <option value={0} className="bg-slate-900">0 Months (Base only: 12 months)</option>
                <option value={1} className="bg-slate-900">1.0 Month (13th Month AWS: 13 months)</option>
                <option value={1.5} className="bg-slate-900">1.5 Months (Tech/Corporate Standard: 13.5 months)</option>
                <option value={2} className="bg-slate-900">2.0 Months (Strong Performance: 14 months)</option>
                <option value={3} className="bg-slate-900">3.0 Months (Banking/Consulting: 15 months)</option>
                <option value={4} className="bg-slate-900">4.0 Months (Executive / High Performance)</option>
              </select>
            </div>
          </div>

          {/* Key Job Seeker Benchmarking Strategy Card */}
          <div className="bg-[#111726] border border-slate-800 rounded-xl p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-400" />
              Benchmarking Strategy & Negotiation Guide
            </h3>
            
            <div className="space-y-2 text-xs text-slate-300 leading-relaxed">
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 flex items-start gap-2">
                <ArrowUpRight className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-100">MOM Market Anchor: </strong>
                  The median for this occupational bracket sits at <strong className="text-emerald-400">S${currentRole.median.toLocaleString()}/mo</strong>. For standard roles, target 10–15% above median (S${Math.round(currentRole.median * 1.1).toLocaleString()}) if you possess 3+ years of domain experience.
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 flex items-start gap-2">
                <Building2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-100">Total Employer Outlay: </strong>
                  Employers budget an additional <strong className="text-indigo-400">S${result.employerCpfMonthly.toLocaleString()}/mo</strong> in statutory employer CPF (17%) plus SDL, totaling <strong className="text-slate-100">S${result.totalMonthlyCostToEmployer.toLocaleString()}/mo</strong> in total headcount cost.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Output Analytics (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Sourced Market Percentile Gauge */}
          {!isCustomRole && currentRole && (
            <div className="bg-[#111726] border border-slate-800 rounded-xl p-5 shadow-sm space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    MOM Occupational Wage Standing
                  </span>
                  <h4 className="text-sm font-bold text-slate-100 mt-0.5">
                    {currentRole.title}
                  </h4>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                  marketPosition.tier.includes('Entry') ? 'bg-amber-500/10 text-amber-300 border-amber-500/30' :
                  marketPosition.tier.includes('Developing') ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' :
                  marketPosition.tier.includes('Established') ? 'bg-teal-500/10 text-teal-300 border-teal-500/30' :
                  'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'
                }`}>
                  {marketPosition.tier}
                </span>
              </div>

              {/* Percentile visual range bar */}
              <div className="space-y-1.5 pt-1">
                <div className="h-3.5 w-full bg-slate-900 rounded-full overflow-hidden flex relative border border-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-indigo-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(5, marketPosition.barPercent))}%` }}
                  />
                  {/* P50 Median marker */}
                  <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-slate-500 -ml-[1px]" />
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 font-medium">
                  <span>P25: S${currentRole.p25.toLocaleString()}</span>
                  <span className="font-bold text-emerald-400">Median (P50): S${currentRole.median.toLocaleString()}</span>
                  <span>P75: S${currentRole.p75.toLocaleString()}</span>
                  <span>P90: S${currentRole.p90.toLocaleString()}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800 text-xs">
                <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                  <div className="text-[10px] text-slate-500 font-medium uppercase">Vs MOM Median</div>
                  <div className={`font-bold text-sm ${marketPosition.gapToMedian >= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {marketPosition.gapToMedian >= 0 ? '+' : ''}S${marketPosition.gapToMedian.toLocaleString()}
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                  <div className="text-[10px] text-slate-500 font-medium uppercase">Vs MOM P75</div>
                  <div className={`font-bold text-sm ${marketPosition.gapToP75 >= 0 ? 'text-indigo-400' : 'text-slate-400'}`}>
                    {marketPosition.gapToP75 >= 0 ? '+' : ''}S${marketPosition.gapToP75.toLocaleString()}
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                  <div className="text-[10px] text-slate-500 font-medium uppercase">YoY Wage Growth</div>
                  <div className="font-bold text-sm text-emerald-400 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" />
                    +{currentRole.yoyGrowthRate}%
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                  <div className="text-[10px] text-slate-500 font-medium uppercase">Hiring Demand</div>
                  <div className="font-bold text-sm text-slate-200">
                    {currentRole.hiringDemandScore}/100 Index
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800 pt-2 font-medium">
                <span>SSOC Code: <strong className="text-slate-300">{currentRole.ssocCode}</strong></span>
                <span className="flex items-center gap-1">
                  Source: <strong className="text-slate-300">{currentRole.sourceDataset}</strong>
                </span>
              </div>
            </div>
          )}

          {/* Executive Compensation Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Net Monthly Take-Home */}
            <div className="bg-[#111726] border border-slate-800 rounded-xl p-4 shadow-sm relative overflow-hidden">
              <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <span>Net Cash Take-Home</span>
                <Wallet className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="mt-2">
                <div className="text-2xl font-bold text-emerald-400">
                  S$ {Math.round(result.netMonthlyCashTakeHome).toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Gross S${grossSalary.toLocaleString()} minus S${result.employeeCpfMonthly.toLocaleString()} CPF & S${result.monthlyEstimatedTax.toLocaleString()} Tax
                </div>
              </div>
              <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400 font-medium flex justify-between">
                <span>Annual Take-Home:</span>
                <span className="font-bold text-slate-200">S$ {Math.round(result.netAnnualCashTakeHome).toLocaleString()}</span>
              </div>
            </div>

            {/* Total Employee Value (Cash + CPF) */}
            <div className="bg-[#111726] border border-slate-800 rounded-xl p-4 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <span>Total Package Value</span>
                <Shield className="w-4 h-4 text-teal-400" />
              </div>
              <div className="mt-2">
                <div className="text-2xl font-bold text-teal-400">
                  S$ {Math.round(result.totalAnnualEmployeeValue / 12).toLocaleString()}
                  <span className="text-xs font-medium text-slate-500"> /mo</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Take-Home + S${result.totalCpfMonthly.toLocaleString()}/mo total CPF assets
                </div>
              </div>
              <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400 font-medium flex justify-between">
                <span>Annual Total Value:</span>
                <span className="font-bold text-teal-300">S$ {Math.round(result.totalAnnualEmployeeValue).toLocaleString()}</span>
              </div>
            </div>

            {/* Total Cost to Employer */}
            <div className="bg-[#111726] border border-slate-800 rounded-xl p-4 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <span>Cost to Employer</span>
                <Building2 className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="mt-2">
                <div className="text-2xl font-bold text-indigo-400">
                  S$ {Math.round(result.totalMonthlyCostToEmployer).toLocaleString()}
                  <span className="text-xs font-medium text-slate-500"> /mo</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Gross + S${result.employerCpfMonthly.toLocaleString()} CPF (17%) + S${result.employerSdl} SDL
                </div>
              </div>
              <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400 font-medium flex justify-between">
                <span>Annual Employer Outlay:</span>
                <span className="font-bold text-indigo-300">S$ {Math.round(result.totalAnnualCostToEmployer).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Deep-Dive Statutory Breakdown: CPF Accounts & IRAS Tax */}
          <div className="bg-[#111726] border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                Statutory CPF & Tax Deductions Breakdown
              </h4>
              <span className="text-xs font-bold text-slate-300">
                2026 OW Ceiling: S$ 8,000 / mo
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* CPF Accounts Breakdown */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-emerald-400" />
                    CPF Monthly Contributions
                  </span>
                  <span className="text-xs font-bold text-emerald-400">
                    Total: S$ {result.totalCpfMonthly.toLocaleString()} / mo
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Employee CPF Deduction:</span>
                    <strong className="text-slate-100">S$ {result.employeeCpfMonthly.toLocaleString()}</strong>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Employer CPF Contribution:</span>
                    <strong className="text-teal-400">+S$ {result.employerCpfMonthly.toLocaleString()}</strong>
                  </div>
                  <div className="flex justify-between text-slate-500 text-[11px] pt-1 border-t border-slate-800">
                    <span>CPF Subject Wage:</span>
                    <span>S$ {result.cpfSubjectWage.toLocaleString()}</span>
                  </div>
                </div>

                {/* Account Splits (OA, SA, MA) */}
                {result.totalCpfMonthly > 0 && (
                  <div className="pt-2 border-t border-slate-800 space-y-1.5">
                    <div className="text-[11px] font-bold text-slate-300">Monthly Account Allocation:</div>
                    <div className="grid grid-cols-3 gap-1.5 text-center text-[11px]">
                      <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                        <div className="text-slate-500 font-medium">Ordinary (OA)</div>
                        <div className="font-bold text-indigo-400">S${result.cpfAllocation.oaMonthly.toLocaleString()}</div>
                      </div>
                      <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                        <div className="text-slate-500 font-medium">Special (SA)</div>
                        <div className="font-bold text-teal-400">S${result.cpfAllocation.saMonthly.toLocaleString()}</div>
                      </div>
                      <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                        <div className="text-slate-500 font-medium">MediSave (MA)</div>
                        <div className="font-bold text-rose-400">S${result.cpfAllocation.maMonthly.toLocaleString()}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* IRAS Income Tax Breakdown */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                    <Receipt className="w-4 h-4 text-indigo-400" />
                    IRAS Income Tax (YA2025/2026)
                  </span>
                  <span className="text-xs font-bold text-indigo-400">
                    Eff. Rate: {result.effectiveTaxRate}%
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Annual Gross Remuneration:</span>
                    <strong className="text-slate-100">S$ {result.annualGross.toLocaleString()}</strong>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Tax Reliefs (CPF + S$1k EIR):</span>
                    <strong className="text-emerald-400">-S$ {(result.annualEmployeeCpf + 1000).toLocaleString()}</strong>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Chargeable Income:</span>
                    <strong className="text-slate-100">S$ {result.chargeableIncome.toLocaleString()}</strong>
                  </div>
                  <div className="flex justify-between text-slate-300 pt-1 border-t border-slate-800">
                    <span>Estimated Annual Tax:</span>
                    <strong className="text-indigo-400">S$ {result.annualEstimatedTax.toLocaleString()} (S${result.monthlyEstimatedTax}/mo)</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Traceability Footer */}
            <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2">
              <div className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Figures sourced from MOM Occupational Wage Survey & CPF Board Statutory Tables (2026)</span>
              </div>
              <button
                onClick={onOpenAudit}
                className="text-emerald-400 hover:text-emerald-300 underline font-semibold"
              >
                Inspect Dataset Table IDs & Methodology
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
