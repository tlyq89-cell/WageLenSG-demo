import React, { useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  Award,
  BookOpen,
  Building,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  Info,
  Scale,
} from 'lucide-react';
import { PWM_SECTOR_DATA, STATUTORY_RULES } from '../data/singaporeData';

interface WageFloorsExplorerProps {
  onAskAiWithQuery: (query: string) => void;
}

export const WageFloorsExplorer: React.FC<WageFloorsExplorerProps> = ({
  onAskAiWithQuery,
}) => {
  const [selectedPwmSectorId, setSelectedPwmSectorId] = useState<string>('retail');
  const [lqsTestSalary, setLqsTestSalary] = useState<number>(1800);
  const [lqsTestHours, setLqsTestHours] = useState<number>(44);
  const [isPartTime, setIsPartTime] = useState<boolean>(false);

  // Selected PWM Sector
  const selectedSector =
    PWM_SECTOR_DATA.find((s) => s.sectorId === selectedPwmSectorId) ||
    PWM_SECTOR_DATA[0];

  // LQS compliance test
  const lqsStatus = React.useMemo(() => {
    if (isPartTime) {
      const hourlyRate = lqsTestSalary;
      const meets = hourlyRate >= STATUTORY_RULES.lqs.partTimeHourlyFloor;
      return {
        compliant: meets,
        quotaCredit: meets ? 1.0 : (hourlyRate >= STATUTORY_RULES.lqs.partTimeHourlyFloor / 2 ? 0.5 : 0.0),
        message: meets
          ? `Meets Part-Time LQS (≥ S$${STATUTORY_RULES.lqs.partTimeHourlyFloor.toFixed(2)}/hr). Counts as 1 local worker for quota.`
          : hourlyRate >= 5.25
          ? `Between S$5.25 and S$10.49/hr. Counts as 0.5 local worker for foreign quota.`
          : `Below S$5.25/hr. Does not count toward foreign worker quota.`,
      };
    } else {
      const monthly = lqsTestSalary;
      const meetsFull = monthly >= STATUTORY_RULES.lqs.fullTimeMonthlyFloor;
      const meetsHalf = monthly >= STATUTORY_RULES.lqs.fullTimeMonthlyFloor / 2; // S$900
      return {
        compliant: meetsFull,
        quotaCredit: meetsFull ? 1.0 : (meetsHalf ? 0.5 : 0.0),
        message: meetsFull
          ? `Meets Full-Time LQS (≥ S$${STATUTORY_RULES.lqs.fullTimeMonthlyFloor.toLocaleString()}/mo). Counts as 1.0 local worker for Work Permit & S Pass quota.`
          : meetsHalf
          ? `Between S$900 and S$1,799/mo. Counts as 0.5 local worker for quota calculation.`
          : `Below S$900/mo. Does NOT count toward local headcount quota.`,
      };
    }
  }, [lqsTestSalary, isPartTime]);

  return (
    <div className="space-y-6">
      {/* High-Level Guardrail Header */}
      <div className="bg-gradient-to-r from-amber-950/40 via-slate-900 to-indigo-950/40 border border-amber-500/30 rounded-xl p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              Singapore Statutory Wage Frameworks & Legal Wage Floors
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              <strong className="text-amber-300">Crucial Legal Distinction:</strong> Singapore operates{' '}
              <span className="underline decoration-amber-400 font-semibold text-slate-100">NO universal statutory minimum wage</span>. Wage floors exist solely under the{' '}
              <strong className="text-slate-100">Local Qualifying Salary (LQS)</strong> for foreign quota binding, and the{' '}
              <strong className="text-slate-100">Progressive Wage Model (PWM)</strong> for covered mandatory sectors.
            </p>
          </div>
        </div>
      </div>

      {/* Section 1: Local Qualifying Salary (LQS) Explorer */}
      <div className="bg-[#111726] border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Statutory Binding
              </span>
              <h3 className="text-sm font-bold text-slate-100">
                Local Qualifying Salary (LQS) Framework
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Raised to S$1,800/month (Full-Time) and S$10.50/hour (Part-Time) under MOM regulations.
            </p>
          </div>
          <button
            onClick={() => onAskAiWithQuery('Explain the Local Qualifying Salary (LQS) in Singapore, its calculation rules, and how it impacts foreign worker quota.')}
            className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-semibold"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Ask AI about LQS Rules</span>
          </button>
        </div>

        {/* LQS Facts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Full-Time Monthly Threshold</span>
            <div className="text-xl font-bold text-emerald-400 mt-1">S$ 1,800 / mo</div>
            <span className="text-[10px] text-slate-500">Raised from previous S$1,600 floor</span>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Part-Time Hourly Threshold</span>
            <div className="text-xl font-bold text-teal-400 mt-1">S$ 10.50 / hr</div>
            <span className="text-[10px] text-slate-500">Raised from previous S$9.00/hr</span>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Legal Enforcement Scope</span>
            <div className="text-xs font-bold text-slate-200 mt-1">Employment of Foreign Manpower Act</div>
            <span className="text-[10px] text-slate-500">Binds any firm employing S Pass or Work Permit staff</span>
          </div>
        </div>

        {/* Interactive LQS Quota Auditor */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-4 space-y-3">
          <h4 className="text-xs font-bold text-slate-200 flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-400" />
            Interactive LQS Local Quota Credit Auditor
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-300">Employment Nature</label>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setIsPartTime(false);
                    setLqsTestSalary(1800);
                  }}
                  className={`px-3 py-1.5 rounded text-xs font-semibold flex-1 border transition-all ${
                    !isPartTime
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  Full-Time (Monthly)
                </button>
                <button
                  onClick={() => {
                    setIsPartTime(true);
                    setLqsTestSalary(10.50);
                  }}
                  className={`px-3 py-1.5 rounded text-xs font-semibold flex-1 border transition-all ${
                    isPartTime
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  Part-Time (Hourly)
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-300">
                {isPartTime ? 'Hourly Pay Rate (S$/hr)' : 'Gross Monthly Salary (S$/mo)'}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-xs text-slate-500 font-bold">S$</span>
                <input
                  type="number"
                  step={isPartTime ? '0.5' : '50'}
                  value={lqsTestSalary}
                  onChange={(e) => setLqsTestSalary(Math.max(0, Number(e.target.value)))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md pl-8 pr-3 py-1.5 text-xs font-bold text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-300">Foreign Quota Local Headcount Credit</label>
              <div className="h-[34px] bg-slate-900 border border-slate-700 rounded-md px-3 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-100">
                  {lqsStatus.quotaCredit.toFixed(1)} Local Worker
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                    lqsStatus.quotaCredit === 1.0
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : lqsStatus.quotaCredit === 0.5
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {lqsStatus.quotaCredit === 1.0 ? '1.0x Full' : lqsStatus.quotaCredit === 0.5 ? '0.5x Half' : '0.0x Ineligible'}
                </span>
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-300 bg-slate-900/80 p-2.5 rounded border border-slate-800 flex items-center gap-2">
            <Info className="w-4 h-4 text-teal-400 shrink-0" />
            <span>{lqsStatus.message}</span>
          </div>
        </div>
      </div>

      {/* Section 2: Progressive Wage Model (PWM) Browser */}
      <div className="bg-[#111726] border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                Mandatory Sector Ladders
              </span>
              <h3 className="text-sm font-bold text-slate-100">
                Progressive Wage Model (PWM) Schedules
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Legally binding minimum salary ladders and mandatory Workforce Skills Qualifications (WSQ) training tracks.
            </p>
          </div>

          {/* Sector Tabs */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-1">
            {PWM_SECTOR_DATA.map((s) => (
              <button
                key={s.sectorId}
                onClick={() => setSelectedPwmSectorId(s.sectorId)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  selectedPwmSectorId === s.sectorId
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold shadow-sm'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {s.sectorName.replace(' Sector PWM', '').replace(' PWM', '')}
              </button>
            ))}
          </div>
        </div>

        {/* Selected PWM Details */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-slate-900/60 p-3.5 rounded-lg border border-slate-800 gap-2">
            <div>
              <h4 className="text-sm font-bold text-slate-100">{selectedSector.sectorName}</h4>
              <p className="text-xs text-slate-400 mt-0.5">{selectedSector.coverageRules}</p>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <span className="text-[11px] font-semibold text-slate-400 block uppercase">Governing Body</span>
              <span className="text-xs font-bold text-slate-200">{selectedSector.governingBody}</span>
            </div>
          </div>

          {/* Schedule Table */}
          <div className="overflow-x-auto border border-slate-800 rounded-lg shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800 font-bold">
                <tr>
                  <th className="py-2.5 px-3">Grade & Designation</th>
                  <th className="py-2.5 px-3 text-right">2024 Floor</th>
                  <th className="py-2.5 px-3 text-right">2025 Floor</th>
                  <th className="py-2.5 px-3 text-right text-emerald-400">2026 Floor</th>
                  {selectedSector.grades[0]?.floor2027 && (
                    <th className="py-2.5 px-3 text-right text-teal-400">2027 Projected</th>
                  )}
                  <th className="py-2.5 px-3">Mandatory WSQ Training Requirement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-300 bg-[#111726]">
                {selectedSector.grades.map((grade) => (
                  <tr key={grade.grade} className="hover:bg-slate-900/60 transition-colors">
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-100">{grade.designation}</div>
                      <div className="text-[10px] text-slate-500 font-medium">{grade.grade}</div>
                    </td>
                    <td className="py-3 px-3 text-right font-semibold text-slate-400">S$ {grade.floor2024.toLocaleString()}</td>
                    <td className="py-3 px-3 text-right font-semibold text-slate-400">S$ {grade.floor2025.toLocaleString()}</td>
                    <td className="py-3 px-3 text-right font-bold text-emerald-400">
                      S$ {grade.floor2026.toLocaleString()}
                    </td>
                    {grade.floor2027 && (
                      <td className="py-3 px-3 text-right font-bold text-teal-400">
                        S$ {grade.floor2027.toLocaleString()}
                      </td>
                    )}
                    <td className="py-3 px-3 text-slate-400 text-[11px] max-w-xs">
                      {grade.trainingRequirements}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Section 3: Work Pass & Immigration Thresholds */}
      <div className="bg-[#111726] border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Immigration Criteria Only
              </span>
              <h3 className="text-sm font-bold text-slate-100">
                Foreign Workforce Pass Salary Thresholds (EP & S Pass)
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              These are <strong>immigration eligibility hurdles</strong>, NOT worker protections or statutory minimum wages. Foreign pass holders do NOT receive CPF.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Employment Pass (EP) */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-4 space-y-2.5">
            <div className="flex justify-between items-start">
              <h4 className="text-sm font-bold text-slate-100">Employment Pass (EP)</h4>
              <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-bold">
                PMET Tier
              </span>
            </div>
            <div className="space-y-1.5 text-xs text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">General Minimum Qualifying Salary:</span>
                <strong className="text-emerald-400">S$ 5,600 / mo</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Financial Services Minimum:</span>
                <strong className="text-teal-400">S$ 6,200 / mo</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">COMPASS Points Framework:</span>
                <span className="text-slate-200 font-semibold">Min 40 points (C1-C4 criteria)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">CPF Contribution:</span>
                <span className="text-amber-400 font-bold">0% Employee & 0% Employer</span>
              </div>
            </div>
          </div>

          {/* S Pass */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-4 space-y-2.5">
            <div className="flex justify-between items-start">
              <h4 className="text-sm font-bold text-slate-100">S Pass (Mid-Level Skilled)</h4>
              <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold">
                Technical Staff
              </span>
            </div>
            <div className="space-y-1.5 text-xs text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">General Minimum Qualifying Salary:</span>
                <strong className="text-emerald-400">S$ 3,150 / mo</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Financial Services Minimum:</span>
                <strong className="text-teal-400">S$ 3,650 / mo</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Employer Monthly Levy:</span>
                <span className="text-rose-400 font-bold">S$ 550 (Tier 1) / S$ 650 (Tier 2)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">DRC Quota:</span>
                <span className="text-slate-200 font-semibold">10% to 15% sub-quota</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
