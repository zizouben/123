import React, { useState } from 'react';
import { ANDROID_CODEBASE } from '../data/androidCodebase';
import { AndroidCodeFile } from '../types';
import {
  Code,
  FileCode,
  Copy,
  Check,
  Folder,
  Download,
  Layers,
  Cpu,
  Database,
  Terminal,
  FileText
} from 'lucide-react';

export const AndroidCodeScreen: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<AndroidCodeFile>(ANDROID_CODEBASE[0]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [copied, setCopied] = useState(false);

  const filteredFiles = ANDROID_CODEBASE.filter((file) => {
    if (selectedCategory === 'all') return true;
    return file.category === selectedCategory;
  });

  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFile = () => {
    const blob = new Blob([selectedFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const fileNameOnly = selectedFile.path.split('/').pop() || 'File.kt';
    link.download = fileNameOnly;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Code className="w-7 h-7 text-amber-500" /> Android Studio Clean Architecture Codebase
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Production-ready Kotlin, Jetpack Compose, Room, Hilt, Coroutines & USB Host API source code
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyCode}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs rounded-xl shadow-xs hover:bg-slate-800 transition-all"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied to Clipboard' : 'Copy File Code'}
          </button>
          <button
            onClick={handleDownloadFile}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all"
          >
            <Download className="w-4 h-4" /> Download File
          </button>
        </div>
      </div>

      {/* Main Grid: File Tree Sidebar & Syntax Code Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Sidebar (4 cols): Category Filter & File Tree */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col max-h-[650px]">

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-1 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800 text-xs">
            {[
              { id: 'all', label: 'All Files' },
              { id: 'manifest', label: 'Manifest & Gradle' },
              { id: 'data', label: 'Data & USB' },
              { id: 'domain', label: 'Domain Layer' },
              { id: 'presentation', label: 'UI Compose' },
              { id: 'test', label: 'Unit Tests' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* File Tree List */}
          <div className="overflow-y-auto flex-1 space-y-1.5 pr-1">
            {filteredFiles.map((file) => {
              const isSelected = selectedFile.path === file.path;
              const fileName = file.path.split('/').pop() || file.path;
              const pathWithoutName = file.path.replace(fileName, '');

              return (
                <button
                  key={file.path}
                  onClick={() => setSelectedFile(file)}
                  className={`w-full text-left p-3 rounded-2xl border transition-all flex items-start gap-2.5 text-xs ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 text-blue-900 dark:text-blue-200 ring-1 ring-blue-500/20'
                      : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <FileCode className={`w-4 h-4 shrink-0 mt-0.5 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold truncate">{fileName}</p>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">{pathWithoutName}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Code Viewer Panel (8 cols) */}
        <div className="lg:col-span-8 bg-slate-950 rounded-3xl border border-slate-800 shadow-xl overflow-hidden flex flex-col max-h-[650px]">
          {/* Header Bar */}
          <div className="bg-slate-900 px-5 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
              <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
              <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
              <span className="ml-2 font-bold text-slate-200">{selectedFile.path}</span>
            </div>

            <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-blue-950 text-blue-400 rounded-md border border-blue-800">
              {selectedFile.category}
            </span>
          </div>

          {/* Syntax Highlighted Code Viewer */}
          <div className="overflow-auto p-5 font-mono text-xs text-slate-200 leading-relaxed bg-slate-950 flex-1">
            <pre className="whitespace-pre">
              <code>{selectedFile.content}</code>
            </pre>
          </div>
        </div>

      </div>
    </div>
  );
};
