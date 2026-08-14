import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Send,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { ResidencyStatus, SectorCategory } from '../types';

interface SalarySubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmittedSuccess: () => void;
}

export const SalarySubmissionModal: React.FC<SalarySubmissionModalProps> = ({
  isOpen,
  onClose,
  onSubmittedSuccess,
}) => {
  const [jobTitle, setJobTitle] = useState('');
  const [sector, setSector] = useState<SectorCategory>('Information & Communications (Tech)');
  const [yearsExperience, setYearsExperience] = useState(3);
  const [grossMonthlyBase, setGrossMonthlyBase] = useState(6500);
  const [annualBonusMonths, setAnnualBonusMonths] = useState(1.5);
  const [residency, setResidency] = useState<ResidencyStatus>('citizen');
  
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim() || grossMonthlyBase <= 0) return;

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/salary-contributions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle: jobTitle.trim(),
          sector,
          yearsExperience: Number(yearsExperience),
          grossMonthlyBase: Number(grossMonthlyBase),
          annualBonusMonths: Number(annualBonusMonths),
          residency,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit contribution.');
      }

      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        onSubmittedSuccess();
        onClose();
      }, 2200);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit anonymized data.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#111726] border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">
                Contribute Anonymous Salary Data
              </h3>
              <p className="text-xs text-slate-400">
                Zero Personal Identifiers • PDPA Compliant • k-Anonymity Guard (k ≥ 5)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content / Form */}
        {submitted ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-100">Contribution Recorded Anonymously</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
              Thank you for enhancing transparency in Singapore's labour market. Your entry has been securely pooled into the k-anonymity distribution matrix.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Privacy Shield Notice */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                We strictly collect <strong>NO names, NRIC/FIN, company names, or contact data</strong>. Your contribution only unlocks aggregate statistical insights when pooled with at least 5 peers.
              </span>
            </div>

            {/* Form Fields */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Job Title / Designation</label>
              <input
                id="submit-job-title"
                type="text"
                required
                placeholder="e.g. Senior Frontend Engineer, Staff Nurse, Audit Associate"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-semibold text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 placeholder-slate-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Industry Sector</label>
                <select
                  value={sector}
                  onChange={(e) => setSector(e.target.value as SectorCategory)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="Information & Communications (Tech)" className="bg-slate-900">Tech & Infocomm</option>
                  <option value="Financial & Insurance Services" className="bg-slate-900">Finance & Banking</option>
                  <option value="Professional Services (Legal, Acct, Mgmt)" className="bg-slate-900">Professional Services</option>
                  <option value="Healthcare & Social Services" className="bg-slate-900">Healthcare & Social</option>
                  <option value="Engineering & Manufacturing" className="bg-slate-900">Engineering</option>
                  <option value="Retail Trade" className="bg-slate-900">Retail Trade</option>
                  <option value="Food & Beverage Services" className="bg-slate-900">Food & Beverage</option>
                  <option value="Logistics, Transport & Supply Chain" className="bg-slate-900">Logistics & Supply Chain</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Years of Experience</label>
                <input
                  type="number"
                  min="0"
                  max="40"
                  value={yearsExperience}
                  onChange={(e) => setYearsExperience(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-bold text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Gross Monthly Base (S$)</label>
                <input
                  id="submit-salary-input"
                  type="number"
                  required
                  min="500"
                  max="100000"
                  step="100"
                  value={grossMonthlyBase}
                  onChange={(e) => setGrossMonthlyBase(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-bold text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Annual Bonus / AWS (Months)</label>
                <input
                  type="number"
                  min="0"
                  max="12"
                  step="0.5"
                  value={annualBonusMonths}
                  onChange={(e) => setAnnualBonusMonths(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-semibold text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Residency Status</label>
              <select
                value={residency}
                onChange={(e) => setResidency(e.target.value as ResidencyStatus)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              >
                <option value="citizen" className="bg-slate-900">Singapore Citizen</option>
                <option value="pr_full" className="bg-slate-900">Singapore PR (Permanent Resident)</option>
                <option value="ep" className="bg-slate-900">Employment Pass (EP)</option>
                <option value="spass" className="bg-slate-900">S Pass</option>
                <option value="work_permit" className="bg-slate-900">Work Permit</option>
              </select>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 shadow-sm">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Submit Action */}
            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                id="submit-salary-btn"
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? 'Encrypting & Pooling...' : 'Submit Anonymously'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
