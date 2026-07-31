import React from 'react';
import { PrintHistory } from '../types';
import { exportHistoryToCsv } from '../utils/storage';
import { History, Download, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

interface BrutalistHistoryTableProps {
  history: PrintHistory[];
  onClearHistory: () => void;
}

export function BrutalistHistoryTable({ history, onClearHistory }: BrutalistHistoryTableProps) {
  return (
    <div className="bg-white dark:bg-slate-900 border-4 border-black p-5 shadow-[6px_6px_0_0_#000] mt-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b-3 border-black pb-4 mb-4">
        <div>
          <h2 className="font-mono font-black text-xl text-black dark:text-white uppercase flex items-center gap-2">
            <History className="w-6 h-6 stroke-[3] text-black dark:text-white" />
            <span>Session Print Job Log ({history.length})</span>
          </h2>
          <p className="font-mono text-xs text-slate-600 dark:text-slate-400 font-bold mt-1">
            Real time local record of print jobs performed on connected USB hardware.
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-2 font-mono text-xs font-black">
            <button
              onClick={() => exportHistoryToCsv(history)}
              className="px-3 py-2 border-2 border-black bg-[#00FF9D] text-black shadow-[3px_3px_0_0_#000] hover:brightness-105 active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1.5"
            >
              <Download className="w-4 h-4 stroke-[2.5]" />
              <span>EXPORT CSV</span>
            </button>
            <button
              onClick={onClearHistory}
              className="px-3 py-2 border-2 border-black bg-[#FF0055] text-white shadow-[3px_3px_0_0_#000] hover:bg-red-600 active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4 stroke-[2.5]" />
              <span>CLEAR LOG</span>
            </button>
          </div>
        )}
      </div>

      {history.length === 0 ? (
        <div className="bg-slate-50 dark:bg-slate-800 border-2 border-black p-8 text-center font-mono">
          <p className="font-bold text-sm text-black dark:text-white uppercase">
            NO PRINT JOBS RECORDED YET IN THIS SESSION.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Connect a printer and click "Print Directly" above to run your first print job.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border-2 border-black shadow-[2px_2px_0_0_#000]">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr className="bg-[#FFE600] text-black border-b-2 border-black font-black uppercase">
                <th className="p-3 border-r-2 border-black">Time</th>
                <th className="p-3 border-r-2 border-black">Printer</th>
                <th className="p-3 border-r-2 border-black">Document</th>
                <th className="p-3 border-r-2 border-black">Paper</th>
                <th className="p-3 border-r-2 border-black">Copies</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-black bg-white dark:bg-slate-900 text-black dark:text-white">
              {history.map((job) => (
                <tr key={job.id} className="hover:bg-slate-50 dark:hover:bg-slate-800 font-bold">
                  <td className="p-3 border-r-2 border-black whitespace-nowrap">
                    {new Date(job.date).toLocaleTimeString()}
                  </td>
                  <td className="p-3 border-r-2 border-black truncate max-w-[180px]">
                    {job.printerName}
                  </td>
                  <td className="p-3 border-r-2 border-black truncate max-w-[200px]">
                    {job.fileName}
                  </td>
                  <td className="p-3 border-r-2 border-black uppercase">
                    {job.paperSize}
                  </td>
                  <td className="p-3 border-r-2 border-black">
                    {job.copies}
                  </td>
                  <td className="p-3">
                    {job.status === 'Completed' ? (
                      <span className="bg-[#00FF9D] text-black px-2 py-0.5 border-2 border-black shadow-[1px_1px_0_0_#000] inline-flex items-center gap-1 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> OK
                      </span>
                    ) : (
                      <span className="bg-[#FF0055] text-white px-2 py-0.5 border-2 border-black shadow-[1px_1px_0_0_#000] inline-flex items-center gap-1 font-bold">
                        <AlertCircle className="w-3.5 h-3.5" /> FAILED
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
