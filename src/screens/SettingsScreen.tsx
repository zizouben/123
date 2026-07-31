import React from 'react';
import { AppSettings, Printer } from '../types';
import {
  Settings,
  Sun,
  Moon,
  Printer as PrinterIcon,
  Usb,
  ShieldCheck,
  RotateCcw,
  Clock,
  CheckCircle2
} from 'lucide-react';

interface SettingsScreenProps {
  settings: AppSettings;
  printers: Printer[];
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onSetDefaultPrinter: (id: string) => void;
  onResetDefaults: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  printers,
  onUpdateSettings,
  onSetDefaultPrinter,
  onResetDefaults
}) => {
  const defaultPrinter = printers.find(p => p.isDefault) || printers[0];

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Settings className="w-7 h-7 text-slate-700 dark:text-slate-300" /> Preferences & Settings
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Configure USB timeout, auto-connect behavior, and application theme
        </p>
      </div>

      <div className="space-y-4">

        {/* Theme Settings */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Sun className="w-4 h-4 text-amber-500" /> Interface Theme
          </h2>

          <div className="grid grid-cols-3 gap-3">
            {[
              { mode: 'LIGHT', label: 'Light Theme', icon: Sun },
              { mode: 'DARK', label: 'Dark Theme', icon: Moon },
              { mode: 'SYSTEM', label: 'System Theme', icon: Settings },
            ].map(({ mode, label, icon: Icon }) => (
              <button
                key={mode}
                onClick={() => onUpdateSettings({ themeMode: mode as AppSettings['themeMode'] })}
                className={`p-4 rounded-2xl border text-center text-xs font-bold transition-all flex flex-col items-center gap-2 ${
                  settings.themeMode === mode
                    ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-500 text-blue-700 dark:text-blue-300 ring-2 ring-blue-500/20'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-5 h-5 text-blue-500" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Printer & Hardware Settings */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <PrinterIcon className="w-4 h-4 text-blue-500" /> Default Printer & Connectivity
          </h2>

          {/* Default Printer Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Default System Printer
            </label>
            <select
              value={defaultPrinter?.id || ''}
              onChange={(e) => onSetDefaultPrinter(e.target.value)}
              className="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-semibold"
            >
              {printers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} {p.isDefault ? '(Currently Default)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Auto Reconnect USB Toggle */}
          <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Auto-Reconnect USB Devices</p>
              <p className="text-[11px] text-slate-500">Automatically connect previously saved USB printers when plugged in</p>
            </div>
            <input
              type="checkbox"
              checked={settings.autoReconnect}
              onChange={(e) => onUpdateSettings({ autoReconnect: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded-sm"
            />
          </div>

          {/* Ask Before Print Toggle */}
          <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Confirm Print Dialog</p>
              <p className="text-[11px] text-slate-500">Display confirmation modal before sending raw binary streams to USB</p>
            </div>
            <input
              type="checkbox"
              checked={settings.askBeforePrinting}
              onChange={(e) => onUpdateSettings({ askBeforePrinting: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded-sm"
            />
          </div>

          {/* Auto Save Printers Toggle */}
          <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Auto Save Detected Printers</p>
              <p className="text-[11px] text-slate-500">Automatically insert newly plugged USB OTG printers into Room database</p>
            </div>
            <input
              type="checkbox"
              checked={settings.autoSavePrinters}
              onChange={(e) => onUpdateSettings({ autoSavePrinters: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded-sm"
            />
          </div>

          {/* USB Transfer Timeout */}
          <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div>
              <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-500" /> USB Bulk Transfer Timeout
              </p>
              <p className="text-[11px] text-slate-500">Maximum waiting period for bulk transfer endpoint response</p>
            </div>
            <select
              value={settings.usbTimeoutMs}
              onChange={(e) => onUpdateSettings({ usbTimeoutMs: Number(e.target.value) })}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
            >
              <option value={2000}>2000 ms (2 sec)</option>
              <option value={5000}>5000 ms (5 sec)</option>
              <option value={10000}>10000 ms (10 sec)</option>
              <option value={30000}>30000 ms (30 sec)</option>
            </select>
          </div>
        </div>

        {/* Database & Reset Actions */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">Reset Database Defaults</h3>
            <p className="text-[11px] text-slate-500">Restore factory sample printers and clear custom configuration</p>
          </div>
          <button
            onClick={onResetDefaults}
            className="flex items-center gap-1.5 px-4 py-2 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 font-bold text-xs rounded-xl hover:bg-rose-100 transition-colors"
          >
            <RotateCcw className="w-4 h-4" /> Reset Data
          </button>
        </div>

      </div>
    </div>
  );
};
