import React from 'react';
import { Printer, PrintHistory, PrinterStats } from '../types';
import { StatusChip } from '../components/StatusChip';
import {
  Printer as PrinterIcon,
  FileText,
  History,
  Settings,
  Code,
  Usb,
  CheckCircle2,
  HardDrive,
  ShieldCheck,
  Zap,
  Star,
  ArrowRight,
  TrendingUp,
  Layers,
  FileCheck,
  AlertCircle
} from 'lucide-react';

interface HomeScreenProps {
  printers: Printer[];
  history: PrintHistory[];
  stats: PrinterStats;
  onNavigate: (tab: string) => void;
  onConnectPrinter: (printer: Printer) => void;
  onSetDefault: (id: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  printers,
  history,
  stats,
  onNavigate,
  onConnectPrinter,
  onSetDefault
}) => {
  const defaultPrinter = printers.find((p) => p.isDefault) || printers[0];
  const activePrinters = printers.filter((p) => p.isConnected);
  const recentHistory = history.slice(0, 4);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Welcome Banner */}
      <div className="relative overflow-hidden bg-linear-to-r from-blue-700 via-indigo-700 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold mb-4 border border-white/20">
            <ShieldCheck className="w-4 h-4 text-emerald-300" />
            100% Offline Android USB Host Engine (API 26+)
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
            USB Print Manager
          </h1>
          <p className="text-sm text-blue-100 leading-relaxed mb-6">
            Direct USB OTG printing for ESC/POS thermal receipt printers and standard document printers. No Internet, Wi-Fi, or Bluetooth required.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('print_file')}
              className="flex items-center gap-2 px-5 py-2.5 bg-white text-blue-700 hover:bg-blue-50 font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md hover:shadow-lg"
            >
              <FileText className="w-4 h-4" />
              Print File Now
            </button>
            <button
              onClick={() => onNavigate('printers')}
              className="flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm rounded-xl transition-all backdrop-blur-md border border-white/20"
            >
              <Usb className="w-4 h-4" />
              Manage Printers ({activePrinters.length} Online)
            </button>
          </div>
        </div>

        {/* Decorative background USB icon */}
        <div className="absolute right-[-20px] bottom-[-20px] opacity-10 pointer-events-none">
          <Usb className="w-64 h-64" />
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Total Print Jobs</span>
            <div className="p-2 bg-blue-50 dark:bg-blue-950/50 rounded-xl text-blue-600">
              <FileCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{stats.totalJobs}</p>
          <span className="text-[11px] text-emerald-600 font-medium flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3" /> {stats.completedJobs} successful
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Total Pages Printed</span>
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl text-indigo-600">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{stats.totalPagesPrinted}</p>
          <span className="text-[11px] text-slate-500 font-medium mt-1">Across all paper sizes</span>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Connected Devices</span>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/50 rounded-xl text-emerald-600">
              <Usb className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{activePrinters.length}</p>
          <span className="text-[11px] text-slate-500 font-medium mt-1">Active USB OTG pipes</span>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Est. Ink / Thermal Used</span>
            <div className="p-2 bg-amber-50 dark:bg-amber-950/50 rounded-xl text-amber-600">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {stats.estimatedInkUsedMl.toFixed(1)} <span className="text-xs font-normal text-slate-500">mL</span>
          </p>
          <span className="text-[11px] text-slate-500 font-medium mt-1">Est. ribbon consumption</span>
        </div>
      </div>

      {/* Main Grid: Default Printer Status & Quick Action Tiles */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Column (2 cols): Default Printer Card & Recent Activity */}
        <div className="lg:col-span-2 space-y-6">

          {/* Active / Default Printer Focus Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500 fill-current" />
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Default Active Printer
                </h2>
              </div>
              <button
                onClick={() => onNavigate('printers')}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 flex items-center gap-1"
              >
                Change <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {defaultPrinter ? (
              <div className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {defaultPrinter.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Manufacturer: {defaultPrinter.manufacturer} • Driver: {defaultPrinter.driverType}
                    </p>
                  </div>
                  <StatusChip isConnected={defaultPrinter.isConnected} />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-slate-600 dark:text-slate-300 my-4 pt-3 border-t border-slate-200/60 dark:border-slate-700">
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-slate-400">Vendor ID (VID)</span>
                    <span className="font-mono">0x{defaultPrinter.vendorId.toString(16).padStart(4, '0')}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-slate-400">Product ID (PID)</span>
                    <span className="font-mono">0x{defaultPrinter.productId.toString(16).padStart(4, '0')}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-slate-400">Paper Width</span>
                    <span>{defaultPrinter.paperWidthMm}mm</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() => onNavigate('print_file')}
                    className="flex-1 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-colors shadow-xs"
                  >
                    Select File to Print
                  </button>
                  <button
                    onClick={() => onConnectPrinter(defaultPrinter)}
                    className="py-2.5 px-4 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold text-xs rounded-xl hover:bg-slate-50"
                  >
                    Test USB Handshake
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500">
                <AlertCircle className="w-8 h-8 mx-auto mb-2 text-slate-400" />
                <p className="text-xs">No default printer assigned yet.</p>
              </div>
            )}
          </div>

          {/* Navigation Action Hub */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              onClick={() => onNavigate('printers')}
              className="flex flex-col items-center p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 hover:border-blue-500/50 transition-all text-center group"
            >
              <div className="p-3 bg-blue-50 dark:bg-blue-950/50 text-blue-600 rounded-2xl mb-2 group-hover:scale-110 transition-transform">
                <PrinterIcon className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-900 dark:text-white">Saved Printers</span>
              <span className="text-[10px] text-slate-400 mt-0.5">{printers.length} Printers</span>
            </button>

            <button
              onClick={() => onNavigate('print_file')}
              className="flex flex-col items-center p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 hover:border-blue-500/50 transition-all text-center group"
            >
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 rounded-2xl mb-2 group-hover:scale-110 transition-transform">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-900 dark:text-white">Print File (SAF)</span>
              <span className="text-[10px] text-slate-400 mt-0.5">PDF, Images, TXT</span>
            </button>

            <button
              onClick={() => onNavigate('history')}
              className="flex flex-col items-center p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 hover:border-blue-500/50 transition-all text-center group"
            >
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 rounded-2xl mb-2 group-hover:scale-110 transition-transform">
                <History className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-900 dark:text-white">Print History</span>
              <span className="text-[10px] text-slate-400 mt-0.5">Export CSV</span>
            </button>

            <button
              onClick={() => onNavigate('android_code')}
              className="flex flex-col items-center p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 hover:border-blue-500/50 transition-all text-center group"
            >
              <div className="p-3 bg-amber-50 dark:bg-amber-950/50 text-amber-600 rounded-2xl mb-2 group-hover:scale-110 transition-transform">
                <Code className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-900 dark:text-white">Kotlin Codebase</span>
              <span className="text-[10px] text-slate-400 mt-0.5">Clean Architecture</span>
            </button>
          </div>

          {/* Recent History Table */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Recent Print Activity
              </h2>
              <button
                onClick={() => onNavigate('history')}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 flex items-center gap-1"
              >
                View All <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {recentHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs"
                >
                  <div className="flex items-center gap-3 min-w-0 pr-2">
                    <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 dark:text-white truncate">{item.fileName}</p>
                      <p className="text-[11px] text-slate-500">
                        {item.printerName} • {new Date(item.date).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <StatusChip isConnected={true} type="job" statusText={item.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (1 col): Offline Hardware Specs & Features */}
        <div className="space-y-6">

          {/* Technical Specs & Constraints Box */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" /> System Architecture
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300">
                <p className="font-bold mb-0.5">Offline-Only Guarantee</p>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 leading-tight">
                  Zero network permissions requested. No internet, Bluetooth, or location data accessed.
                </p>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700 space-y-2 text-slate-600 dark:text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Min SDK:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">Android 8.0 (API 26)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Target SDK:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">Android 14 (API 34)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">USB Stack:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">Android USB Host API</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Database:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">Room 2.6.1</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">UI Architecture:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">Jetpack Compose + MVVM</span>
                </div>
              </div>
            </div>
          </div>

          {/* Supported Document Formats Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-500" /> Supported Formats
            </h3>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <span className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-center">PDF Documents</span>
              <span className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-center">PNG / JPEG / WEBP</span>
              <span className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-center">BMP Bitmaps</span>
              <span className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-center">Plain Text (.txt)</span>
              <span className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-center col-span-2">ESC/POS Monochrome Raster</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
