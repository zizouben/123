import React from 'react';
import { Usb, ShieldCheck, Sun, Moon, Trash2, Cpu } from 'lucide-react';
import { AppSettings } from '../types';

interface NavbarProps {
  settings: AppSettings;
  onToggleTheme: () => void;
  onClearAllData: () => void;
  onToggleAndroidCode: () => void;
  showAndroidCode: boolean;
}

export function Navbar({
  settings,
  onToggleTheme,
  onClearAllData,
  onToggleAndroidCode,
  showAndroidCode
}: NavbarProps) {
  return (
    <header className="border-b-4 border-black bg-[#FFE600] text-black px-4 sm:px-8 py-4 shadow-[0_4px_0_0_#000]">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Title & Status Badges */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="bg-black text-[#FFE600] p-2 border-2 border-black font-mono font-black text-xl flex items-center gap-2 shadow-[2px_2px_0_0_#000]">
            <Usb className="w-6 h-6 stroke-[3]" />
            <span>USB PRINT MANAGER</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold uppercase">
            <span className="bg-[#00FF9D] text-black px-2.5 py-1 border-2 border-black shadow-[2px_2px_0_0_#000] flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" /> 100% OFFLINE
            </span>
            <span className="bg-white text-black px-2.5 py-1 border-2 border-black shadow-[2px_2px_0_0_#000]">
              REGULAR PRINTERS ONLY
            </span>
            <span className="bg-[#00E5FF] text-black px-2.5 py-1 border-2 border-black shadow-[2px_2px_0_0_#000]">
              ANDROID PRINT API (A4 / LETTER)
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 self-end md:self-auto font-mono text-xs font-black">
          <button
            onClick={onToggleAndroidCode}
            className={`px-3 py-2 border-2 border-black flex items-center gap-1.5 transition-transform active:translate-x-0.5 active:translate-y-0.5 ${
              showAndroidCode
                ? 'bg-[#00E5FF] text-black shadow-[2px_2px_0_0_#000]'
                : 'bg-white text-black shadow-[3px_3px_0_0_#000] hover:bg-slate-100'
            }`}
          >
            <Cpu className="w-4 h-4 stroke-[2.5]" />
            <span>{showAndroidCode ? 'HIDE KOTLIN CODE' : 'ANDROID CODE'}</span>
          </button>

          <button
            onClick={onToggleTheme}
            className="px-3 py-2 border-2 border-black bg-white text-black shadow-[3px_3px_0_0_#000] hover:bg-slate-100 flex items-center gap-1.5 active:translate-x-0.5 active:translate-y-0.5"
            title="Toggle Theme"
          >
            {settings.themeMode === 'DARK' ? (
              <>
                <Sun className="w-4 h-4 stroke-[2.5] text-amber-500" />
                <span>LIGHT</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 stroke-[2.5]" />
                <span>DARK</span>
              </>
            )}
          </button>

          <button
            onClick={onClearAllData}
            className="px-3 py-2 border-2 border-black bg-[#FF0055] text-white shadow-[3px_3px_0_0_#000] hover:bg-red-600 flex items-center gap-1.5 active:translate-x-0.5 active:translate-y-0.5"
            title="Reset & Clear Saved Data"
          >
            <Trash2 className="w-4 h-4 stroke-[2.5]" />
            <span>RESET</span>
          </button>
        </div>
      </div>
    </header>
  );
}
