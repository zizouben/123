import React from 'react';
import { PrintJob } from '../types';
import { X, Play, Pause, AlertCircle, CheckCircle2, Printer as PrinterIcon } from 'lucide-react';

interface PrintQueueModalProps {
  currentJob: PrintJob | null;
  isOpen: boolean;
  onClose: () => void;
  onPauseJob: () => void;
  onResumeJob: () => void;
  onCancelJob: () => void;
}

export const PrintQueueModal: React.FC<PrintQueueModalProps> = ({
  currentJob,
  isOpen,
  onClose,
  onPauseJob,
  onResumeJob,
  onCancelJob
}) => {
  if (!isOpen || !currentJob) return null;

  const isFinished = currentJob.status === 'Completed' || currentJob.status === 'Failed';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 font-mono">
      <div className="bg-white dark:bg-slate-900 border-4 border-black max-w-md w-full p-6 shadow-[8px_8px_0_0_#000]">
        <div className="flex items-center justify-between pb-4 border-b-3 border-black">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#FFE600] text-black border-2 border-black shadow-[2px_2px_0_0_#000]">
              <PrinterIcon className="w-5 h-5 stroke-[3]" />
            </div>
            <div>
              <h3 className="text-base font-black text-black dark:text-white uppercase">Active Print Job</h3>
              <p className="text-xs text-slate-500 font-bold">USB OTG Bulk Transfer Pipeline</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 border-2 border-black bg-white dark:bg-slate-800 text-black dark:text-white hover:bg-slate-100 shadow-[2px_2px_0_0_#000]"
          >
            <X className="w-5 h-5 stroke-[3]" />
          </button>
        </div>

        {/* Job Info */}
        <div className="my-5 space-y-4">
          <div className="bg-slate-50 dark:bg-slate-800 p-4 border-2 border-black shadow-[3px_3px_0_0_#000]">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold text-slate-500 uppercase">Document:</span>
              <span className="bg-[#00E5FF] text-black px-2 py-0.5 border border-black font-black text-xs uppercase">
                {currentJob.status}
              </span>
            </div>
            <p className="text-sm font-black text-black dark:text-white truncate mb-1">
              {currentJob.fileName}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 font-bold">
              Target: <span className="underline">{currentJob.printer.name}</span>
            </p>
          </div>

          {/* Progress bar */}
          <div>
            <div className="flex justify-between text-xs font-black uppercase text-black dark:text-white mb-1">
              <span>Transferring USB Packets</span>
              <span>{Math.round(currentJob.progress)}%</span>
            </div>
            <div className="w-full h-4 bg-slate-200 dark:bg-slate-800 border-2 border-black p-0.5 shadow-[2px_2px_0_0_#000]">
              <div
                className="h-full bg-[#00FF9D] border-r-2 border-black transition-all duration-300"
                style={{ width: `${currentJob.progress}%` }}
              />
            </div>
          </div>

          {/* Status Message */}
          {currentJob.status === 'Completed' && (
            <div className="flex items-center gap-2 text-black font-black text-xs bg-[#00FF9D] p-3 border-2 border-black shadow-[2px_2px_0_0_#000]">
              <CheckCircle2 className="w-5 h-5 stroke-[3] shrink-0" />
              JOB COMPLETED LOCALLY VIA USB!
            </div>
          )}

          {currentJob.status === 'Failed' && (
            <div className="flex items-center gap-2 text-white font-black text-xs bg-[#FF0055] p-3 border-2 border-black shadow-[2px_2px_0_0_#000]">
              <AlertCircle className="w-5 h-5 stroke-[3] shrink-0" />
              {currentJob.errorMessage || 'PRINT JOB FAILED.'}
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 pt-2 font-black text-xs uppercase">
          {!isFinished ? (
            <>
              {currentJob.status === 'Printing' ? (
                <button
                  onClick={onPauseJob}
                  className="flex-1 py-2.5 px-4 bg-[#FFE600] text-black border-2 border-black shadow-[3px_3px_0_0_#000] hover:brightness-105 active:translate-x-0.5 active:translate-y-0.5 flex items-center justify-center gap-2"
                >
                  <Pause className="w-4 h-4 stroke-[3]" /> Pause
                </button>
              ) : (
                <button
                  onClick={onResumeJob}
                  className="flex-1 py-2.5 px-4 bg-[#00FF9D] text-black border-2 border-black shadow-[3px_3px_0_0_#000] hover:brightness-105 active:translate-x-0.5 active:translate-y-0.5 flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 stroke-[3]" /> Resume
                </button>
              )}
              <button
                onClick={onCancelJob}
                className="px-4 py-2.5 bg-[#FF0055] text-white border-2 border-black shadow-[3px_3px_0_0_#000] hover:bg-red-600 active:translate-x-0.5 active:translate-y-0.5"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={onClose}
              className="w-full py-2.5 bg-black text-white border-2 border-black shadow-[3px_3px_0_0_#000] hover:bg-slate-800 active:translate-x-0.5 active:translate-y-0.5"
            >
              CLOSE WINDOW
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
