import React from 'react';
import {
  Briefcase,
  ShieldCheck,
  Building2,
  TrendingUp,
  Database,
  PlusCircle,
} from 'lucide-react';
import { NavigationTab } from '../types';

export type { NavigationTab };

interface NavbarProps {
  activeTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  onOpenContribute: () => void;
  onOpenSourceAudit: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  onOpenContribute,
  onOpenSourceAudit,
}) => {
  const tabs = [
    {
      id: 'calculator' as NavigationTab,
      label: 'Individual Wage Benchmarker',
      icon: Briefcase,
      badge: 'Job Seekers',
    },
    {
      id: 'wage-floors' as NavigationTab,
      label: 'LQS & PWM Wage Floors',
      icon: ShieldCheck,
      badge: 'Statutory',
    },
    {
      id: 'employer' as NavigationTab,
      label: 'Employer Budget Builder',
      icon: Building2,
      badge: 'Employers',
    },
    {
      id: 'career-coach' as NavigationTab,
      label: 'Market & Cohort Intel + AI',
      icon: TrendingUp,
      badge: 'Gemini Intel',
    },
    {
      id: 'singstat-live' as NavigationTab,
      label: 'SingStat Live API',
      icon: Database,
      badge: 'Live Proxy',
    },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-[#0F172A] text-white shadow-md">
      {/* Top Banner / Domain Identity */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center font-bold text-lg text-white shadow-sm">
              W
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold tracking-tight text-white">
                  WageLen<span className="text-emerald-400">SG</span>
                </h1>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Singapore 2026
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Singapore Statutory Wage & Compensation Benchmarking Platform
              </p>
            </div>
          </div>

          {/* Action CTAs & Refresh Status */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Data Provenance</p>
              <p className="text-xs font-mono text-emerald-400 font-medium">MOM, CPF & IRAS 2026 - LIVE</p>
            </div>

            <button
              id="nav-audit-btn"
              onClick={onOpenSourceAudit}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700 transition-colors"
              title="View statutory datasets, MOM wage tables, and CPF schedules"
            >
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden md:inline">Source Audit</span>
            </button>

            <button
              id="nav-contribute-btn"
              onClick={onOpenContribute}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-emerald-500 hover:bg-emerald-400 shadow-sm transition-colors uppercase tracking-wider"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Contribute Salary</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="border-t border-slate-800 bg-[#0F172A]/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-1 sm:space-x-2 overflow-x-auto no-scrollbar py-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  onClick={() => onTabChange(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                    isActive
                      ? 'bg-slate-800 text-white shadow-sm border border-slate-700 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-emerald-400' : 'text-slate-400'
                    }`}
                  />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                        isActive
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
};

