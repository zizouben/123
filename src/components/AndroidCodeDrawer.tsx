import React, { useState } from 'react';
import { ANDROID_CODEBASE } from '../data/androidCodebase';
import { Copy, Check, Code, FileText } from 'lucide-react';

export function AndroidCodeDrawer() {
  const [selectedFileIndex, setSelectedFileIndex] = useState(3); // UsbPrinterManager.kt by default
  const [copied, setCopied] = useState(false);

  const activeFile = ANDROID_CODEBASE[selectedFileIndex] || ANDROID_CODEBASE[0];

  const handleCopy = () => {
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border-4 border-black p-5 shadow-[6px_6px_0_0_#000] mb-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b-3 border-black pb-4 mb-4">
        <div>
          <h2 className="font-mono font-black text-xl text-black dark:text-white uppercase flex items-center gap-2">
            <Code className="w-6 h-6 stroke-[3] text-blue-600 dark:text-blue-400" />
            <span>Native Android USB Architecture Codebase</span>
          </h2>
          <p className="font-mono text-xs text-slate-600 dark:text-slate-400 font-bold mt-1">
            Complete production-ready Kotlin source for Android USB Host API, PrintManager framework & Room DB persistence.
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="px-4 py-2 border-2 border-black bg-[#00FF9D] text-black font-mono font-black text-xs shadow-[3px_3px_0_0_#000] hover:brightness-105 active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-2"
        >
          {copied ? <Check className="w-4 h-4 stroke-[3]" /> : <Copy className="w-4 h-4 stroke-[3]" />}
          <span>{copied ? 'COPIED TO CLIPBOARD' : 'COPY FILE CODE'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* File Navigator List */}
        <div className="lg:col-span-1 space-y-1.5 max-h-96 overflow-y-auto pr-1">
          {ANDROID_CODEBASE.map((file, idx) => {
            const fileName = file.path.split('/').pop() || file.path;
            const isSelected = idx === selectedFileIndex;
            return (
              <button
                key={file.path}
                onClick={() => setSelectedFileIndex(idx)}
                className={`w-full text-left p-2.5 border-2 border-black font-mono text-xs font-bold transition-transform ${
                  isSelected
                    ? 'bg-[#FFE600] text-black shadow-[2px_2px_0_0_#000] translate-x-1'
                    : 'bg-slate-50 dark:bg-slate-800 text-black dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <FileText className="w-4 h-4 shrink-0" />
                  <span className="truncate">{fileName}</span>
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {file.path}
                </div>
              </button>
            );
          })}
        </div>

        {/* Code Content Viewer */}
        <div className="lg:col-span-3 border-3 border-black bg-slate-950 text-emerald-400 p-4 font-mono text-xs shadow-[4px_4px_0_0_#000] overflow-x-auto max-h-96">
          <div className="text-slate-400 text-[10px] border-b border-slate-800 pb-2 mb-3 flex items-center justify-between">
            <span>FILE: {activeFile.path}</span>
            <span className="bg-slate-800 text-slate-200 px-2 py-0.5 border border-slate-700 uppercase">
              {activeFile.category}
            </span>
          </div>
          <pre className="whitespace-pre text-xs font-mono leading-relaxed">
            {activeFile.content}
          </pre>
        </div>
      </div>
    </div>
  );
}
