import React, { useState } from 'react';
import { Navbar, NavigationTab } from './components/Navbar';
import { IndividualCalculator } from './components/IndividualCalculator';
import { WageFloorsExplorer } from './components/WageFloorsExplorer';
import { EmployerTeamBuilder } from './components/EmployerTeamBuilder';
import { MarketAndAiAdvisor } from './components/MarketAndAiAdvisor';
import { SingStatExplorer } from './components/SingStatExplorer';
import { SourceAuditModal } from './components/SourceAuditModal';
import { SalarySubmissionModal } from './components/SalarySubmissionModal';
import {
  Database,
  Lock,
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('calculator');
  const [isAuditModalOpen, setIsAuditModalOpen] = useState<boolean>(false);
  const [isContributeModalOpen, setIsContributeModalOpen] = useState<boolean>(false);
  const [aiInitialQuery, setAiInitialQuery] = useState<string>('');

  const handleAskAiWithQuery = (query: string) => {
    setAiInitialQuery(query);
    setActiveTab('career-coach');
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenContribute={() => setIsContributeModalOpen(true)}
        onOpenSourceAudit={() => setIsAuditModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'calculator' && (
          <IndividualCalculator
            onOpenAudit={() => setIsAuditModalOpen(true)}
            onOpenContribute={() => setIsContributeModalOpen(true)}
            onAskAiWithQuery={handleAskAiWithQuery}
          />
        )}

        {activeTab === 'wage-floors' && (
          <WageFloorsExplorer onAskAiWithQuery={handleAskAiWithQuery} />
        )}

        {activeTab === 'employer' && (
          <EmployerTeamBuilder onAskAiWithQuery={handleAskAiWithQuery} />
        )}

        {(activeTab === 'career-coach' || activeTab === 'ai-advisor') && (
          <MarketAndAiAdvisor
            initialQuery={aiInitialQuery}
            onOpenAudit={() => setIsAuditModalOpen(true)}
          />
        )}

        {activeTab === 'singstat-live' && (
          <SingStatExplorer />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-[#0E131F] py-6 mt-12 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-200">WageLenSG</span>
            <span className="text-slate-400">• Singapore Statutory Wage & Compensation Benchmarking Platform (2026)</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
            <button
              onClick={() => setIsAuditModalOpen(true)}
              className="hover:text-emerald-400 flex items-center gap-1 transition-colors font-medium text-slate-300"
            >
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span>Official Table IDs & Audit Trail</span>
            </button>
            <button
              onClick={() => setIsContributeModalOpen(true)}
              className="hover:text-emerald-400 flex items-center gap-1 transition-colors font-medium text-slate-300"
            >
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span>PDPA & k-Anonymity Guard (k≥5)</span>
            </button>
          </div>

          <div className="text-[10px] text-slate-500">
            MOM Occupational Wage Tables • CPF Board 2026 Schedules • IRAS Progressive Tax • Progressive Wage Model
          </div>
        </div>
      </footer>

      {/* Modals */}
      <SourceAuditModal
        isOpen={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
      />

      <SalarySubmissionModal
        isOpen={isContributeModalOpen}
        onClose={() => setIsContributeModalOpen(false)}
        onSubmittedSuccess={() => {}}
      />
    </div>
  );
}
