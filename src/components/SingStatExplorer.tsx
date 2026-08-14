import React, { useState, useEffect } from 'react';
import {
  Database,
  Search,
  FileCode,
  Table,
  Layers,
  ArrowRight,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
  Code,
  Sliders,
  TrendingUp,
  AlertCircle,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import {
  SingStatResourceRecord,
  SingStatMetadataResponse,
  SingStatTableDataResponse,
} from '../types';

export const SingStatExplorer: React.FC = () => {
  // 1. Search Table ID State
  const [keyword, setKeyword] = useState<string>('consumer price index');
  const [searchOption, setSearchOption] = useState<'all' | 'title' | 'variable'>('title');
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchResult, setSearchResult] = useState<{
    records: SingStatResourceRecord[];
    total: number;
    generatedBy?: string;
    dateGenerated?: string;
    upstreamUrl?: string;
  } | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  // 2. Read Metadata State
  const [selectedTableId, setSelectedTableId] = useState<string>('M213751');
  const [isLoadingMetadata, setIsLoadingMetadata] = useState<boolean>(false);
  const [metadataResult, setMetadataResult] = useState<SingStatMetadataResponse['Data'] | null>(null);
  const [metadataError, setMetadataError] = useState<string | null>(null);

  // 3. Pull Table Data State
  const [dataTableId, setDataTableId] = useState<string>('M213751');
  const [dataLimit, setDataLimit] = useState<string>('6');
  const [seriesNoORrowNo, setSeriesNoORrowNo] = useState<string>('1');
  const [timeFilter, setTimeFilter] = useState<string>('');
  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);
  const [tableDataResult, setTableDataResult] = useState<SingStatTableDataResponse['Data'] | null>(null);
  const [tableDataError, setTableDataError] = useState<string | null>(null);

  // Active view tab inside SingStat Explorer
  const [activeSubTab, setActiveSubTab] = useState<'interactive' | 'presets' | 'api-docs'>('interactive');

  // Quick preset loader
  const handleSelectPreset = (preset: {
    tableId: string;
    title: string;
    keyword: string;
    searchOption: 'all' | 'title' | 'variable';
    limit?: string;
    seriesNoORrowNo?: string;
    timeFilter?: string;
  }) => {
    setKeyword(preset.keyword);
    setSearchOption(preset.searchOption);
    setSelectedTableId(preset.tableId);
    setDataTableId(preset.tableId);
    if (preset.limit !== undefined) setDataLimit(preset.limit);
    if (preset.seriesNoORrowNo !== undefined) setSeriesNoORrowNo(preset.seriesNoORrowNo);
    if (preset.timeFilter !== undefined) setTimeFilter(preset.timeFilter);

    // Auto-fetch metadata and table data
    fetchMetadata(preset.tableId);
    fetchTableData(preset.tableId, preset.limit || '6', preset.seriesNoORrowNo || '', preset.timeFilter || '');
  };

  // # 1. Search Table Resource IDs
  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!keyword.trim()) return;

    setIsSearching(true);
    setSearchError(null);

    try {
      const url = `/api/singstat/resourceid?keyword=${encodeURIComponent(keyword)}&searchOption=${encodeURIComponent(searchOption)}`;
      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || data.error || 'Failed to search SingStat tables');
      }

      setSearchResult({
        records: data.Data?.records || [],
        total: data.Data?.total || 0,
        generatedBy: data.Data?.generatedBy,
        dateGenerated: data.Data?.dateGenerated,
        upstreamUrl: data.upstreamUrl,
      });
    } catch (err: any) {
      console.error('Error in handleSearch:', err);
      setSearchError(err.message || 'Error communicating with SingStat TableBuilder API');
    } finally {
      setIsSearching(false);
    }
  };

  // # 2. Read Metadata by Table ID
  const fetchMetadata = async (targetId: string) => {
    if (!targetId.trim()) return;

    setIsLoadingMetadata(true);
    setMetadataError(null);

    try {
      const url = `/api/singstat/metadata/${encodeURIComponent(targetId.trim())}`;
      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || data.error || `Failed to fetch metadata for ${targetId}`);
      }

      setMetadataResult(data.Data);
    } catch (err: any) {
      console.error('Error in fetchMetadata:', err);
      setMetadataError(err.message || `Failed to load metadata for ${targetId}`);
    } finally {
      setIsLoadingMetadata(false);
    }
  };

  // # 3. Pull Table Data Rows
  const fetchTableData = async (
    targetId: string,
    limitVal?: string,
    seriesVal?: string,
    timeFilterVal?: string
  ) => {
    if (!targetId.trim()) return;

    setIsLoadingData(true);
    setTableDataError(null);

    try {
      const params = new URLSearchParams();
      if (limitVal !== undefined && limitVal !== '') params.set('limit', limitVal);
      if (seriesVal !== undefined && seriesVal !== '') params.set('seriesNoORrowNo', seriesVal);
      if (timeFilterVal !== undefined && timeFilterVal !== '') params.set('timeFilter', timeFilterVal);

      const qs = params.toString();
      const url = `/api/singstat/tabledata/${encodeURIComponent(targetId.trim())}${qs ? `?${qs}` : ''}`;
      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || data.error || `Failed to pull table data for ${targetId}`);
      }

      setTableDataResult(data.Data);
    } catch (err: any) {
      console.error('Error in fetchTableData:', err);
      setTableDataError(err.message || `Failed to load table data for ${targetId}`);
    } finally {
      setIsLoadingData(false);
    }
  };

  // Initial load: search CPI, load M213751 metadata & sample data
  useEffect(() => {
    handleSearch();
    fetchMetadata('M213751');
    fetchTableData('M213751', '6', '1', '');
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute -right-8 -bottom-8 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
              <Database className="w-3.5 h-3.5" />
              <span>SingStat TableBuilder REST API Backend</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Live Singapore Statistics & Macro Data Explorer
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Real-time backend proxy to the official Singapore Department of Statistics (SingStat) TableBuilder API. Discover table IDs, inspect schemas and metadata, and pull monthly/annual economic time series rows.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveSubTab('interactive')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                activeSubTab === 'interactive'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Interactive Console
            </button>
            <button
              onClick={() => setActiveSubTab('api-docs')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                activeSubTab === 'api-docs'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              API Endpoints & Specs
            </button>
          </div>
        </div>
      </div>

      {/* Preset Quick Actions */}
      <div className="bg-[#111726] rounded-xl p-4 border border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>Quick Test Datasets:</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() =>
              handleSelectPreset({
                tableId: 'M213751',
                title: 'CPI All Items (Monthly)',
                keyword: 'consumer price index',
                searchOption: 'title',
                limit: '6',
                seriesNoORrowNo: '1',
                timeFilter: '',
              })
            }
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              dataTableId === 'M213751'
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            M213751 (CPI Monthly)
          </button>

          <button
            onClick={() =>
              handleSelectPreset({
                tableId: 'M015021',
                title: 'GDP Expenditure (Annual)',
                keyword: 'gross domestic product',
                searchOption: 'title',
                limit: '5000',
                seriesNoORrowNo: '1',
                timeFilter: '2024,2025',
              })
            }
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              dataTableId === 'M015021'
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            M015021 (GDP 2024-2025)
          </button>

          <button
            onClick={() =>
              handleSelectPreset({
                tableId: 'M810001',
                title: 'Total Population Indicators',
                keyword: 'population',
                searchOption: 'title',
                limit: '6',
                seriesNoORrowNo: '1',
                timeFilter: '',
              })
            }
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              dataTableId === 'M810001'
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            M810001 (Population)
          </button>

          <button
            onClick={() =>
              handleSelectPreset({
                tableId: 'M183741',
                title: 'Resident Gross Monthly Income',
                keyword: 'income from work',
                searchOption: 'title',
                limit: '6',
                seriesNoORrowNo: '1',
                timeFilter: '',
              })
            }
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              dataTableId === 'M183741'
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            M183741 (Income from Work)
          </button>
        </div>
      </div>

      {activeSubTab === 'interactive' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: # 1 Search Table IDs */}
          <div className="lg:col-span-5 space-y-6">
            {/* Step 1: Find Table ID */}
            <div className="bg-[#111726] border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-xs flex items-center justify-center">
                    1
                  </div>
                  <h3 className="text-sm font-bold text-slate-100">
                    Find a Table ID (<code className="text-xs text-emerald-400 font-mono">resourceid</code>)
                  </h3>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                  searchOption is REQUIRED
                </span>
              </div>

              <form onSubmit={handleSearch} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Search Keyword
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                      placeholder="e.g. consumer price index, gdp, population..."
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-700 bg-slate-900 text-slate-100 placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-transparent font-medium"
                    />
                    <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Search Option (<code className="text-[11px] font-mono">searchOption</code> parameter)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['title', 'all', 'variable'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSearchOption(opt)}
                        className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all text-center uppercase tracking-wider ${
                          searchOption === opt
                            ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 shadow-xs'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSearching || !keyword.trim()}
                  className="w-full py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  {isSearching ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Querying SingStat TableBuilder...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-3.5 h-3.5" />
                      <span>Search Tables (/api/singstat/resourceid)</span>
                    </>
                  )}
                </button>
              </form>

              {/* Search Results List */}
              {searchError && (
                <div className="p-3 rounded-lg bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{searchError}</span>
                </div>
              )}

              {searchResult && (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold text-slate-200">
                      Results ({searchResult.records.length} of {searchResult.total})
                    </span>
                    <span className="text-[10px]">Updated: {searchResult.dateGenerated || 'Live'}</span>
                  </div>

                  <div className="max-h-72 overflow-y-auto space-y-2 pr-1 no-scrollbar">
                    {searchResult.records.map((rec) => {
                      const isSelected = selectedTableId === rec.id;
                      return (
                        <div
                          key={rec.id}
                          onClick={() => {
                            setSelectedTableId(rec.id);
                            setDataTableId(rec.id);
                            fetchMetadata(rec.id);
                            fetchTableData(rec.id, dataLimit, seriesNoORrowNo, timeFilter);
                          }}
                          className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-200 shadow-xs'
                              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 text-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-800 text-teal-300 border border-slate-700">
                              {rec.id}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium">{rec.theme || 'General'}</span>
                          </div>
                          <p className="font-semibold text-slate-100 leading-snug line-clamp-2">
                            {rec.title}
                          </p>
                          {rec.topic && (
                            <p className="text-[10px] text-slate-400 mt-1">Topic: {rec.topic}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Step 2: Read Metadata */}
            <div className="bg-[#111726] border border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-teal-500/20 text-teal-300 font-bold text-xs flex items-center justify-center">
                    2
                  </div>
                  <h3 className="text-sm font-bold text-slate-100">
                    Read Metadata (<code className="text-xs text-teal-400 font-mono">/api/singstat/metadata/:id</code>)
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={selectedTableId}
                  onChange={(e) => setSelectedTableId(e.target.value.toUpperCase().trim())}
                  placeholder="Table ID (e.g. M213751)"
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-700 bg-slate-900 text-slate-100 font-mono font-bold"
                />
                <button
                  onClick={() => fetchMetadata(selectedTableId)}
                  disabled={isLoadingMetadata || !selectedTableId}
                  className="py-2 px-3.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  {isLoadingMetadata ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FileCode className="w-3.5 h-3.5" />}
                  <span>Inspect</span>
                </button>
              </div>

              {metadataError && (
                <div className="p-3 rounded-lg bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs">
                  {metadataError}
                </div>
              )}

              {metadataResult && (() => {
                const meta = (metadataResult as any).records || metadataResult;
                const variables = meta.variables || [];
                return (
                  <div className="bg-slate-900/60 rounded-xl p-3.5 border border-slate-800 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-teal-300">{meta.id || selectedTableId}</span>
                      <span className="px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 text-[10px] font-bold border border-teal-500/30">
                        {meta.frequency || 'Time Series'}
                      </span>
                    </div>
                    <div className="font-semibold text-slate-100">{meta.title}</div>
                    <div className="text-[11px] text-slate-300">
                      <strong>Source:</strong> {meta.dataSource || meta.datasource || 'SingStat'}
                    </div>
                    {meta.dataLastUpdated && (
                      <div className="text-[10px] text-slate-400">
                        <strong>Last Updated:</strong> {meta.dataLastUpdated}
                      </div>
                    )}
                    {variables.length > 0 && (
                      <div className="pt-2 border-t border-slate-800">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                          Series Variables ({variables.length})
                        </div>
                        <div className="max-h-36 overflow-y-auto space-y-1 pr-1 text-[11px]">
                          {variables.slice(0, 10).map((v: any) => (
                            <div key={v.seriesNo} className="flex items-start gap-1.5">
                              <span className="font-mono text-teal-400 shrink-0">#{v.seriesNo}</span>
                              <span className="text-slate-300 truncate">{v.rowText}</span>
                              {v.uoM && <span className="text-[9px] text-slate-500 ml-auto shrink-0">({v.uoM})</span>}
                            </div>
                          ))}
                          {variables.length > 10 && (
                            <div className="text-[10px] text-slate-500 italic">
                              + {variables.length - 10} more variables
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Right Column: # 3 Pull Rows & Table Data */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-[#111726] border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-300 font-bold text-xs flex items-center justify-center">
                    3
                  </div>
                  <h3 className="text-sm font-bold text-slate-100">
                    Pull Rows & Data (<code className="text-xs text-blue-400 font-mono">/api/singstat/tabledata/:id</code>)
                  </h3>
                </div>
                <button
                  onClick={() => fetchTableData(dataTableId, dataLimit, seriesNoORrowNo, timeFilter)}
                  disabled={isLoadingData || !dataTableId}
                  className="py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50 shadow-xs"
                >
                  {isLoadingData ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                  <span>Fetch Data</span>
                </button>
              </div>

              {/* Filter Controls Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Table ID (<code className="font-mono">:id</code>)
                  </label>
                  <input
                    type="text"
                    value={dataTableId}
                    onChange={(e) => setDataTableId(e.target.value.toUpperCase().trim())}
                    placeholder="M213751"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-700 font-mono font-bold bg-slate-900 text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Limit (<code className="font-mono">limit</code>)
                  </label>
                  <input
                    type="text"
                    value={dataLimit}
                    onChange={(e) => setDataLimit(e.target.value)}
                    placeholder="e.g. 6"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-700 font-mono bg-slate-900 text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Series # (<code className="font-mono">seriesNoORrowNo</code>)
                  </label>
                  <input
                    type="text"
                    value={seriesNoORrowNo}
                    onChange={(e) => setSeriesNoORrowNo(e.target.value)}
                    placeholder="e.g. 1"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-700 font-mono bg-slate-900 text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Time Filter (<code className="font-mono">timeFilter</code>)
                  </label>
                  <input
                    type="text"
                    value={timeFilter}
                    onChange={(e) => setTimeFilter(e.target.value)}
                    placeholder="e.g. 2024,2025"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-700 font-mono bg-slate-900 text-slate-100"
                  />
                </div>
              </div>

              {/* Data Status & Error */}
              {tableDataError && (
                <div className="p-3 rounded-lg bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs">
                  {tableDataError}
                </div>
              )}

              {/* Table Data View */}
              {tableDataResult && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 text-xs">
                    <div>
                      <div className="font-bold text-blue-200">{tableDataResult.title}</div>
                      <div className="text-[11px] text-blue-300">
                        {tableDataResult.datasource} • Frequency: {tableDataResult.frequency || 'Time series'}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-blue-500/20 text-blue-200 border border-blue-500/30 font-mono font-bold text-xs shrink-0 self-start sm:self-center">
                      ID: {tableDataResult.id}
                    </span>
                  </div>

                  {/* Render Rows */}
                  {tableDataResult.row && tableDataResult.row.length > 0 ? (
                    <div className="border border-slate-800 rounded-xl overflow-hidden shadow-xs">
                      <div className="overflow-x-auto max-h-96">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-900 text-slate-300 font-bold border-b border-slate-800 sticky top-0">
                            <tr>
                              <th className="py-2.5 px-3">Series #</th>
                              <th className="py-2.5 px-3 min-w-[180px]">Indicator Name</th>
                              <th className="py-2.5 px-2">Unit (uoM)</th>
                              {tableDataResult.row[0]?.columns?.map((col) => (
                                <th key={col.key} className="py-2.5 px-3 font-mono text-right whitespace-nowrap">
                                  {col.key}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800 bg-[#111726] text-slate-200">
                            {tableDataResult.row.map((r) => (
                              <tr key={r.seriesNo} className="hover:bg-slate-900/60">
                                <td className="py-2.5 px-3 font-mono text-teal-400 font-semibold">{r.seriesNo}</td>
                                <td className="py-2.5 px-3 font-semibold text-slate-100">{r.rowText}</td>
                                <td className="py-2.5 px-2 text-[10px] text-slate-400">{r.uoM || '-'}</td>
                                {r.columns?.map((col) => (
                                  <td key={col.key} className="py-2.5 px-3 font-mono font-bold text-right text-emerald-400 whitespace-nowrap">
                                    {col.value}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 text-center bg-slate-900/60 rounded-xl border border-slate-800 text-slate-400 text-xs">
                      No rows returned for the specified filters. Try clearing <code className="font-mono">timeFilter</code> or changing <code className="font-mono">seriesNoORrowNo</code>.
                    </div>
                  )}

                  {/* Footnotes if any */}
                  {tableDataResult.footnote && (
                    <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
                      <strong>Footnote:</strong> {tableDataResult.footnote}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'api-docs' && (
        <div className="bg-[#111726] border border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-100 mb-1">
              WageLenSG Backend SingStat TableBuilder API Integration Specification
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              The platform exposes standard Express REST endpoints that interface directly with the Singapore Department of Statistics TableBuilder gateway with memory caching, timeout safeguards, and error normalization.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {/* Endpoint 1 */}
            <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-mono font-bold text-xs">
                  GET
                </span>
                <code className="text-xs font-mono font-bold text-slate-100">
                  /api/singstat/resourceid?keyword=consumer%20price%20index&searchOption=title
                </code>
              </div>
              <p className="text-xs text-slate-300">
                <strong># 1. Find a table ID:</strong> Searches for TableBuilder resource records matching a query keyword. The <code className="font-mono font-bold text-emerald-400">searchOption</code> query parameter is <strong>REQUIRED</strong> by the SingStat API specification (<code className="font-mono">all</code> | <code className="font-mono">title</code> | <code className="font-mono">variable</code>).
              </p>
              <div className="text-[11px] font-mono bg-slate-950 text-emerald-300 p-2.5 rounded-lg overflow-x-auto border border-slate-800">
                curl -s "http://localhost:3000/api/singstat/resourceid?keyword=consumer%20price%20index&searchOption=title"
              </div>
            </div>

            {/* Endpoint 2 */}
            <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-teal-600 text-white font-mono font-bold text-xs">
                  GET
                </span>
                <code className="text-xs font-mono font-bold text-slate-100">
                  /api/singstat/metadata/:resourceId
                </code>
              </div>
              <p className="text-xs text-slate-300">
                <strong># 2. Read metadata:</strong> Retrieves complete schema metadata, variables list, frequency, and update vintage for a specific table resource ID (e.g. <code className="font-mono text-teal-300">M213751</code> for Monthly CPI, <code className="font-mono text-teal-300">M015021</code> for GDP, <code className="font-mono text-teal-300">M810001</code> for Population).
              </p>
              <div className="text-[11px] font-mono bg-slate-950 text-emerald-300 p-2.5 rounded-lg overflow-x-auto border border-slate-800">
                curl -s "http://localhost:3000/api/singstat/metadata/M213751"
              </div>
            </div>

            {/* Endpoint 3 */}
            <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-blue-600 text-white font-mono font-bold text-xs">
                  GET
                </span>
                <code className="text-xs font-mono font-bold text-slate-100">
                  /api/singstat/tabledata/:resourceId?limit=6&seriesNoORrowNo=1&timeFilter=2024,2025
                </code>
              </div>
              <p className="text-xs text-slate-300">
                <strong># 3. Pull rows & data:</strong> Fetches exact time series values and columns for selected indicator rows. Supports <code className="font-mono text-blue-300">limit</code>, <code className="font-mono text-blue-300">seriesNoORrowNo</code>, and <code className="font-mono text-blue-300">timeFilter</code>.
              </p>
              <div className="text-[11px] font-mono bg-slate-950 text-emerald-300 p-2.5 rounded-lg overflow-x-auto space-y-1 border border-slate-800">
                <div>curl -s "http://localhost:3000/api/singstat/tabledata/M213751?limit=6"</div>
                <div>curl -s "http://localhost:3000/api/singstat/tabledata/M015021?seriesNoORrowNo=1&timeFilter=2024,2025"</div>
                <div>curl -s "http://localhost:3000/api/singstat/tabledata/M810001?limit=6"</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
