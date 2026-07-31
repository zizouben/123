import React, { useState } from 'react';
import { PrintHistory } from '../types';
import { StatusChip } from '../components/StatusChip';
import { exportHistoryToCsv } from '../utils/storage';
import {
  History,
  Download,
  Trash2,
  Search,
  FileText,
  Clock,
  Printer as PrinterIcon,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface HistoryScreenProps {
  history: PrintHistory[];
  onClearHistory: () => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({ history, onClearHistory }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Completed' | 'Failed'>('ALL');

  const filteredHistory = history.filter((item) => {
    const matchesSearch = item.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.printerName.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (statusFilter !== 'ALL') {
      return item.status === statusFilter;
    }
    return true;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <History className="w-7 h-7 text-emerald-600" /> Print History Log
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Complete local Room database log of all print jobs executed over USB Host API
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportHistoryToCsv(history)}
            disabled={history.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs disabled:opacity-50"
          >
            <Download className="w-4 h-4" /> Export CSV Log
          </button>
          <button
            onClick={onClearHistory}
            disabled={history.length === 0}
            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-colors disabled:opacity-50"
            title="Clear Print History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter print history by file name or printer..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              statusFilter === 'ALL'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500'
            }`}
          >
            All ({history.length})
          </button>
          <button
            onClick={() => setStatusFilter('Completed')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              statusFilter === 'Completed'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-500'
            }`}
          >
            Completed ({history.filter(h => h.status === 'Completed').length})
          </button>
          <button
            onClick={() => setStatusFilter('Failed')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              statusFilter === 'Failed'
                ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs'
                : 'text-slate-500'
            }`}
          >
            Failed ({history.filter(h => h.status === 'Failed').length})
          </button>
        </div>
      </div>

      {/* History Cards List */}
      {filteredHistory.length > 0 ? (
        <div className="space-y-3">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-blue-500/40 transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="p-2.5 bg-blue-50 dark:bg-blue-950/50 rounded-2xl text-blue-600 shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {item.fileName}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                      <PrinterIcon className="w-3.5 h-3.5 text-slate-400" />
                      {item.printerName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <div className="text-right hidden sm:block">
                    <p className="font-semibold text-slate-700 dark:text-slate-300">
                      {item.copies} copies • {item.paperSize}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Duration: {(item.durationMs / 1000).toFixed(1)}s
                    </p>
                  </div>

                  <StatusChip isConnected={true} type="job" statusText={item.status} />
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(item.date).toLocaleString()}
                </span>
                <span>Mode: {item.colorMode} | Pages: {item.pageCount}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200/80 dark:border-slate-800">
          <History className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No Print History Found</h3>
          <p className="text-xs text-slate-500 mt-1">
            Print records will be automatically saved here in your local Room database.
          </p>
        </div>
      )}
    </div>
  );
};
