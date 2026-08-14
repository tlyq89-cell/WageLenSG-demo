import React, { useState, useMemo } from 'react';
import {
  Building2,
  Plus,
  Trash2,
  Users,
  DollarSign,
  TrendingUp,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Briefcase,
  Layers,
  Sparkles,
} from 'lucide-react';
import { ResidencyStatus, TeamMemberHire } from '../types';
import { OCCUPATIONAL_WAGE_DATA, STATUTORY_RULES } from '../data/singaporeData';
import { calculateCpf } from '../utils/calculator';

interface EmployerTeamBuilderProps {
  onAskAiWithQuery: (query: string) => void;
}

export const EmployerTeamBuilder: React.FC<EmployerTeamBuilderProps> = ({
  onAskAiWithQuery,
}) => {
  // Preset starter team
  const [teamMembers, setTeamMembers] = useState<TeamMemberHire[]>([
    {
      id: 'hire-1',
      roleId: 'senior_software_engineer',
      customTitle: 'Lead Full-Stack Engineer',
      experienceLevel: 'senior',
      proposedGrossSalary: 10500,
      residency: 'citizen',
      headcount: 1,
    },
    {
      id: 'hire-2',
      roleId: 'software_engineer',
      customTitle: 'Software Engineer (Frontend/Backend)',
      experienceLevel: 'mid',
      proposedGrossSalary: 6800,
      residency: 'citizen',
      headcount: 2,
    },
    {
      id: 'hire-3',
      roleId: 'product_manager',
      customTitle: 'Product Manager',
      experienceLevel: 'mid',
      proposedGrossSalary: 8500,
      residency: 'ep',
      headcount: 1,
    },
    {
      id: 'hire-4',
      roleId: 'admin_officer',
      customTitle: 'Office & HR Administrator',
      experienceLevel: 'junior',
      proposedGrossSalary: 3600,
      residency: 'citizen',
      headcount: 1,
    },
  ]);

  const [bonusMonths, setBonusMonths] = useState<number>(1.5);

  // Add new role to team
  const handleAddRole = (roleId: string = 'software_engineer') => {
    const role = OCCUPATIONAL_WAGE_DATA.find((r) => r.id === roleId) || OCCUPATIONAL_WAGE_DATA[0];
    const newHire: TeamMemberHire = {
      id: `hire-${Date.now()}`,
      roleId: role.id,
      customTitle: role.title,
      experienceLevel: 'mid',
      proposedGrossSalary: role.median,
      residency: 'citizen',
      headcount: 1,
    };
    setTeamMembers([...teamMembers, newHire]);
  };

  // Remove role
  const handleRemoveRole = (id: string) => {
    setTeamMembers(teamMembers.filter((m) => m.id !== id));
  };

  // Update role property
  const handleUpdateHire = (id: string, updates: Partial<TeamMemberHire>) => {
    setTeamMembers(
      teamMembers.map((m) => {
        if (m.id === id) {
          const updated = { ...m, ...updates };
          // If roleId changed, default salary to that role's median
          if (updates.roleId && updates.roleId !== m.roleId) {
            const role = OCCUPATIONAL_WAGE_DATA.find((r) => r.id === updates.roleId);
            if (role) {
              updated.proposedGrossSalary = role.median;
              updated.customTitle = role.title;
            }
          }
          return updated;
        }
        return m;
      })
    );
  };

  // True Employer Cost Calculations for each hire
  const evaluatedHires = useMemo(() => {
    return teamMembers.map((hire) => {
      const benchmarkRole = OCCUPATIONAL_WAGE_DATA.find((r) => r.id === hire.roleId) || OCCUPATIONAL_WAGE_DATA[0];
      const cpf = calculateCpf(hire.proposedGrossSalary, hire.residency, 30);
      
      const sdl = Math.min(
        Math.max(hire.proposedGrossSalary * STATUTORY_RULES.cpf.sdlRate, STATUTORY_RULES.cpf.sdlMin),
        STATUTORY_RULES.cpf.sdlMax
      );

      let fwl = 0;
      if (hire.residency === 'spass') {
        fwl = STATUTORY_RULES.immigrationPasses.sPass.levyTier1;
      } else if (hire.residency === 'work_permit') {
        fwl = 450;
      }

      const monthlyEmployerTrueCostPerHead = hire.proposedGrossSalary + cpf.employerCpfMonthly + sdl + fwl;
      const totalMonthlyTrueCost = monthlyEmployerTrueCostPerHead * hire.headcount;
      const totalMonthlyGrossPayroll = hire.proposedGrossSalary * hire.headcount;
      const annualTrueCost = totalMonthlyTrueCost * 12 + totalMonthlyGrossPayroll * bonusMonths;

      // Market percentile rating
      let competitiveness = 'Competitive (At Median)';
      let compColor = 'text-emerald-400 font-semibold';
      if (hire.proposedGrossSalary < benchmarkRole.p25) {
        competitiveness = 'Below Market (< P25)';
        compColor = 'text-amber-400 font-semibold';
      } else if (hire.proposedGrossSalary > benchmarkRole.p75) {
        competitiveness = 'Top Tier (≥ P75)';
        compColor = 'text-indigo-400 font-semibold';
      }

      return {
        ...hire,
        benchmarkRole,
        employerCpfPerHead: cpf.employerCpfMonthly,
        employeeCpfPerHead: cpf.employeeCpfMonthly,
        sdlPerHead: Math.round(sdl * 100) / 100,
        fwlPerHead: fwl,
        monthlyEmployerTrueCostPerHead,
        totalMonthlyTrueCost,
        totalMonthlyGrossPayroll,
        annualTrueCost,
        competitiveness,
        compColor,
      };
    });
  }, [teamMembers, bonusMonths]);

  // Aggregate Team Cost Totals
  const teamTotals = useMemo(() => {
    const totalHeadcount = evaluatedHires.reduce((acc, h) => acc + h.headcount, 0);
    const totalMonthlyGross = evaluatedHires.reduce((acc, h) => acc + h.totalMonthlyGrossPayroll, 0);
    const totalMonthlyEmployerCpf = evaluatedHires.reduce((acc, h) => acc + h.employerCpfPerHead * h.headcount, 0);
    const totalMonthlySdl = evaluatedHires.reduce((acc, h) => acc + h.sdlPerHead * h.headcount, 0);
    const totalMonthlyFwl = evaluatedHires.reduce((acc, h) => acc + h.fwlPerHead * h.headcount, 0);
    const totalMonthlyTrueCost = evaluatedHires.reduce((acc, h) => acc + h.totalMonthlyTrueCost, 0);
    const totalAnnualTrueCost = evaluatedHires.reduce((acc, h) => acc + h.annualTrueCost, 0);

    const statutoryOverheadPercent =
      totalMonthlyGross > 0
        ? Math.round(((totalMonthlyTrueCost - totalMonthlyGross) / totalMonthlyGross) * 1000) / 10
        : 0;

    return {
      totalHeadcount,
      totalMonthlyGross,
      totalMonthlyEmployerCpf,
      totalMonthlySdl,
      totalMonthlyFwl,
      totalMonthlyTrueCost,
      totalAnnualTrueCost,
      statutoryOverheadPercent,
    };
  }, [evaluatedHires]);

  return (
    <div className="space-y-6">
      {/* Top Banner: True Employer Cost Methodology */}
      <div className="bg-[#111726] border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                Multi-Role Singapore Team Cost & True Employer Budget Builder
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                Calculates true statutory overhead: <strong className="text-slate-200">Gross Wage + Employer CPF (17% up to S$8,000 OW ceiling) + Skills Development Levy (SDL) + Foreign Worker Levies (FWL)</strong>.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onAskAiWithQuery(`Simulate total annual employer hiring budget in Singapore for a team of ${teamTotals.totalHeadcount} headcount with gross monthly payroll of S$${teamTotals.totalMonthlyGross.toLocaleString()}. What are the statutory CPF and levy considerations?`)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>AI Team Cost Audit</span>
            </button>
          </div>
        </div>
      </div>

      {/* Aggregate Team Budget Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111726] border border-slate-800 rounded-xl p-4 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Team Headcount</span>
          <div className="text-2xl font-bold text-slate-100 mt-1">
            {teamTotals.totalHeadcount} <span className="text-xs font-normal text-slate-400">staff</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Across {evaluatedHires.length} role designations
          </div>
        </div>

        <div className="bg-[#111726] border border-slate-800 rounded-xl p-4 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Gross Monthly Base Payroll</span>
          <div className="text-2xl font-bold text-slate-200 mt-1">
            S$ {teamTotals.totalMonthlyGross.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Direct nominal wages paid
          </div>
        </div>

        <div className="bg-[#111726] border border-slate-800 rounded-xl p-4 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">True Monthly Employer Cost</span>
          <div className="text-2xl font-bold text-emerald-400 mt-1">
            S$ {teamTotals.totalMonthlyTrueCost.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-400 font-medium mt-1">
            Includes +{teamTotals.statutoryOverheadPercent}% (+S${(teamTotals.totalMonthlyTrueCost - teamTotals.totalMonthlyGross).toLocaleString()}) statutory overhead
          </div>
        </div>

        <div className="bg-[#111726] border border-slate-800 rounded-xl p-4 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Annual Total Team Budget</span>
          <div className="text-2xl font-bold text-teal-400 mt-1">
            S$ {teamTotals.totalAnnualTrueCost.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            With {bonusMonths} months AWS / annual bonus
          </div>
        </div>
      </div>

      {/* Team Builder Table */}
      <div className="bg-[#111726] border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              Role Roster & Compensation Matrix
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Edit salaries, headcount, and residency to see immediate true employer cost and market percentile benchmarks.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-800 text-xs">
              <span className="text-slate-400 font-medium">Bonus Months:</span>
              <select
                value={bonusMonths}
                onChange={(e) => setBonusMonths(Number(e.target.value))}
                className="bg-transparent text-emerald-400 font-bold focus:outline-none cursor-pointer"
              >
                <option value={1} className="bg-slate-900 text-slate-100">1.0 (AWS)</option>
                <option value={1.5} className="bg-slate-900 text-slate-100">1.5 (Avg)</option>
                <option value={2} className="bg-slate-900 text-slate-100">2.0 (Tech)</option>
                <option value={3} className="bg-slate-900 text-slate-100">3.0 (Finance)</option>
              </select>
            </div>
            <button
              onClick={() => handleAddRole('software_engineer')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Role</span>
            </button>
          </div>
        </div>

        {/* Roles Table */}
        <div className="overflow-x-auto border border-slate-800 rounded-lg shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800 font-bold">
              <tr>
                <th className="py-2.5 px-3">Role & Occupation Benchmark</th>
                <th className="py-2.5 px-2 text-center">Headcount</th>
                <th className="py-2.5 px-2">Residency</th>
                <th className="py-2.5 px-3">Proposed Monthly Gross</th>
                <th className="py-2.5 px-3">MOM Benchmark Standing</th>
                <th className="py-2.5 px-3 text-right">Employer CPF + SDL + FWL</th>
                <th className="py-2.5 px-3 text-right text-emerald-400">Monthly True Cost</th>
                <th className="py-2.5 px-2 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-300 bg-[#111726]">
              {evaluatedHires.map((hire) => (
                <tr key={hire.id} className="hover:bg-slate-900/60 transition-colors">
                  {/* Role selection & title */}
                  <td className="py-3 px-3">
                    <select
                      value={hire.roleId}
                      onChange={(e) => handleUpdateHire(hire.id, { roleId: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-semibold text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                    >
                      {OCCUPATIONAL_WAGE_DATA.map((r) => (
                        <option key={r.id} value={r.id} className="bg-slate-900">
                          {r.title}
                        </option>
                      ))}
                    </select>
                    <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                      <span>MOM Median: S${hire.benchmarkRole.median.toLocaleString()}</span>
                      <span>•</span>
                      <span>Sector: {hire.benchmarkRole.sector}</span>
                    </div>
                  </td>

                  {/* Headcount */}
                  <td className="py-3 px-2 text-center">
                    <input
                      type="number"
                      min="1"
                      max="50"
                      value={hire.headcount}
                      onChange={(e) => handleUpdateHire(hire.id, { headcount: Math.max(1, Number(e.target.value)) })}
                      className="w-12 bg-slate-900 border border-slate-700 rounded px-1.5 py-1 text-center text-xs font-bold text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </td>

                  {/* Residency */}
                  <td className="py-3 px-2">
                    <select
                      value={hire.residency}
                      onChange={(e) => handleUpdateHire(hire.id, { residency: e.target.value as ResidencyStatus })}
                      className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-semibold text-slate-200 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="citizen" className="bg-slate-900">Citizen (17% CPF)</option>
                      <option value="pr_full" className="bg-slate-900">PR (Full CPF)</option>
                      <option value="ep" className="bg-slate-900">EP (0% CPF)</option>
                      <option value="spass" className="bg-slate-900">S Pass ($550 Levy)</option>
                    </select>
                  </td>

                  {/* Proposed Gross Monthly */}
                  <td className="py-3 px-3">
                    <div className="relative">
                      <span className="absolute left-2 top-1 text-[11px] text-slate-500 font-bold">S$</span>
                      <input
                        type="number"
                        step="100"
                        value={hire.proposedGrossSalary}
                        onChange={(e) => handleUpdateHire(hire.id, { proposedGrossSalary: Math.max(0, Number(e.target.value)) })}
                        className="w-28 bg-slate-900 border border-slate-700 rounded pl-7 pr-2 py-1 text-xs font-bold text-slate-100 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </td>

                  {/* Benchmark Standing */}
                  <td className="py-3 px-3">
                    <span className={`text-[11px] block ${hire.compColor}`}>
                      {hire.competitiveness}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      P25: S${hire.benchmarkRole.p25.toLocaleString()} | P75: S${hire.benchmarkRole.p75.toLocaleString()}
                    </span>
                  </td>

                  {/* Employer Overhead per Head */}
                  <td className="py-3 px-3 text-right">
                    <div className="font-semibold text-slate-300">
                      +S$ {(hire.employerCpfPerHead + hire.sdlPerHead + hire.fwlPerHead).toLocaleString()} / head
                    </div>
                    <div className="text-[10px] text-slate-500">
                      CPF: S${hire.employerCpfPerHead.toLocaleString()} | SDL: S${hire.sdlPerHead} {hire.fwlPerHead > 0 && `| FWL: S$${hire.fwlPerHead}`}
                    </div>
                  </td>

                  {/* Monthly True Cost Total */}
                  <td className="py-3 px-3 text-right">
                    <div className="font-bold text-emerald-400 text-sm">
                      S$ {hire.totalMonthlyTrueCost.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      (S${hire.monthlyEmployerTrueCostPerHead.toLocaleString()} × {hire.headcount})
                    </div>
                  </td>

                  {/* Delete Action */}
                  <td className="py-3 px-2 text-center">
                    <button
                      onClick={() => handleRemoveRole(hire.id)}
                      disabled={evaluatedHires.length <= 1}
                      className="text-slate-500 hover:text-rose-400 disabled:opacity-30 transition-colors p-1"
                      title="Remove Role"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Employer Cost Breakdown Legend */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 text-xs text-slate-300">
          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
            <strong className="text-slate-100 block mb-1">1. Employer CPF (2026 Rules)</strong>
            <span>17% of monthly salary, capped at S$8,000 Ordinary Wage Ceiling (max S$1,360/month per citizen employee).</span>
          </div>
          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
            <strong className="text-slate-100 block mb-1">2. Skills Development Levy (SDL)</strong>
            <span>0.25% on total gross monthly remuneration, min S$2.00, max S$11.25 for every employee in Singapore.</span>
          </div>
          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
            <strong className="text-slate-100 block mb-1">3. Foreign Worker Levies (FWL)</strong>
            <span>S Pass Tier 1 S$550/mo, Work Permit S$450–S$800/mo. Employment Pass (EP) has S$0 monthly levy.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
