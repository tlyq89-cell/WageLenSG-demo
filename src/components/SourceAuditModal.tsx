import React from 'react';
import {
  X,
  Database,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  FileText,
  Building,
  Info,
} from 'lucide-react';
import { DATA_SOURCES_AUDIT } from '../data/singaporeData';

interface SourceAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SourceAuditModal: React.FC<SourceAuditModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#111726] border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 shadow-sm">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                Official Singapore Statutory Data Registry & Audit Trail
              </h3>
              <p className="text-xs text-slate-400">
                100% Deterministic Grounding • Verifiable Table IDs & Statutory Acts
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

        {/* Modal Content Scroll Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Methodology Card */}
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>WageLenSG Anti-Hallucination & Provenance Guarantee</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Every financial computation in WageLenSG is executed via deterministic mathematical engines referencing hardcoded, legally binding statutory tables from the Singapore Ministry of Manpower (MOM), Central Provident Fund Board (CPFB), Inland Revenue Authority of Singapore (IRAS), and National Wages Council (NWC).
            </p>
          </div>

          {/* Dataset Registry Table */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Primary Statutory Datasets & Identifiers
            </h4>

            <div className="border border-slate-800 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800 font-bold">
                  <tr>
                    <th className="py-3 px-4">Dataset Name</th>
                    <th className="py-3 px-3">Governing Agency</th>
                    <th className="py-3 px-3">Official Table / Series ID</th>
                    <th className="py-3 px-3">Data Vintage</th>
                    <th className="py-3 px-4">Statutory Basis / Legal Notice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-300 bg-[#111726]">
                  {DATA_SOURCES_AUDIT.map((ds) => (
                    <tr key={ds.id} className="hover:bg-slate-900/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-100">{ds.datasetName}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{ds.updateCadence}</div>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                          {ds.agency}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-[11px] text-teal-400 font-semibold">
                        {ds.datasetId}
                      </td>
                      <td className="py-3.5 px-3 text-slate-400 text-[11px]">
                        {ds.dataVintage}
                      </td>
                      <td className="py-3.5 px-4 text-emerald-400 text-[11px] font-medium">
                        {ds.legalNotice}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Statutory Principles & Clarifications */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-2">
              <h5 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-emerald-400" />
                CPF Ordinary Wage Ceiling Schedule
              </h5>
              <p className="text-xs text-slate-300 leading-relaxed">
                Under the CPF (Amendment) Act passed in Parliament, the monthly Ordinary Wage (OW) ceiling was raised progressively:
                <br />• 1 Sep 2023: S$6,300
                <br />• 1 Jan 2024: S$6,800
                <br />• 1 Jan 2025: S$7,400
                <br />• <strong className="text-emerald-300">1 Jan 2026: S$8,000 (Current Enforced Standard)</strong>
              </p>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-2">
              <h5 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                <Building className="w-4 h-4 text-teal-400" />
                No Universal Minimum Wage Rule
              </h5>
              <p className="text-xs text-slate-300 leading-relaxed">
                Singapore maintains a competitive wage market without a blanket universal minimum wage. Legal wage floors are strictly governed by:
                <br />• <strong className="text-teal-300">Local Qualifying Salary (LQS)</strong>: S$1,800/mo to hire foreign staff.
                <br />• <strong className="text-teal-300">Progressive Wage Model (PWM)</strong>: Mandatory sector wage ladders.
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between text-xs text-slate-400">
          <span>All data validated for Singapore statutory standards.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors shadow-sm"
          >
            Close Audit Trail
          </button>
        </div>
      </div>
    </div>
  );
};
