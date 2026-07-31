import React, { useState } from 'react';
import { Printer, PrintSettings, PaperSize, ColorMode, Orientation } from '../types';
import { PdfPreview } from '../components/PdfPreview';
import {
  FileText,
  UploadCloud,
  Printer as PrinterIcon,
  Sliders,
  Check,
  ChevronRight,
  Sparkles,
  Scissors,
  FileCheck
} from 'lucide-react';

interface PrintFileScreenProps {
  printers: Printer[];
  selectedPrinter: Printer | null;
  onSelectPrinter: (printer: Printer) => void;
  onPrintDocument: (fileUri: string, fileName: string, settings: PrintSettings, printer: Printer) => void;
}

export const PrintFileScreen: React.FC<PrintFileScreenProps> = ({
  printers,
  selectedPrinter,
  onSelectPrinter,
  onPrintDocument
}) => {
  const [fileName, setFileName] = useState<string>('Sample_Invoice_#9021.pdf');
  const [fileUri, setFileUri] = useState<string | null>('blob:sample_invoice_pdf');
  const [fileSize, setFileSize] = useState<string>('245 KB');

  const activePrinter = selectedPrinter || printers.find((p) => p.isDefault) || printers[0];

  const [settings, setSettings] = useState<PrintSettings>({
    copies: 1,
    paperSize: activePrinter?.driverType === 'ESC_POS' ? 'THERMAL_80MM' : 'A4',
    orientation: 'PORTRAIT',
    colorMode: activePrinter?.driverType === 'ESC_POS' ? 'BLACK_AND_WHITE' : 'COLOR',
    resolutionDpi: 200,
    fitToPage: true,
    selectedPages: [1],
    marginMm: 5,
    scale: 100,
    cutPaper: true,
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setFileUri(URL.createObjectURL(file));
      const kb = Math.round(file.size / 1024);
      setFileSize(kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setFileName(file.name);
      setFileUri(URL.createObjectURL(file));
      const kb = Math.round(file.size / 1024);
      setFileSize(kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);
    }
  };

  const handlePrint = () => {
    if (!activePrinter) return;
    onPrintDocument(fileUri || 'sample_uri', fileName, settings, activePrinter);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Screen Title */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <FileText className="w-7 h-7 text-indigo-600" /> Print File & Configure Settings
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Android Storage Access Framework (SAF) document picker with live rendering preview
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Left Column (7 cols): File Selector & Interactive Preview */}
        <div className="lg:col-span-7 space-y-5">

          {/* SAF File Picker Zone */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="relative bg-white dark:bg-slate-900 rounded-3xl p-6 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 transition-colors text-center"
          >
            <input
              type="file"
              accept=".pdf,.png,.jpeg,.jpg,.webp,.bmp,.svg,.txt"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="p-3 bg-blue-50 dark:bg-blue-950/50 text-blue-600 w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center">
              <UploadCloud className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Choose Document or Drag File Here
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Supports PDF, PNG, JPEG, WEBP, BMP, SVG & Text (.txt)
            </p>

            {fileName && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 mt-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-bold border border-blue-200 dark:border-blue-800">
                <FileCheck className="w-4 h-4 text-blue-600" />
                {fileName} ({fileSize})
              </div>
            )}
          </div>

          {/* PDF & Document Interactive Canvas Preview */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white mb-3">
              Document Print Render Preview
            </h2>

            <PdfPreview
              fileUri={fileUri}
              fileName={fileName}
              settings={settings}
              isThermalPrinter={activePrinter?.driverType === 'ESC_POS'}
            />
          </div>
        </div>

        {/* Right Column (5 cols): Target Printer & Settings Form */}
        <div className="lg:col-span-5 space-y-5">

          {/* Target Printer Selector Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
              Select Output USB Printer
            </label>

            <select
              value={activePrinter?.id || ''}
              onChange={(e) => {
                const found = printers.find(p => p.id === e.target.value);
                if (found) {
                  onSelectPrinter(found);
                  if (found.driverType === 'ESC_POS') {
                    setSettings(s => ({ ...s, paperSize: 'THERMAL_80MM', colorMode: 'BLACK_AND_WHITE' }));
                  } else {
                    setSettings(s => ({ ...s, paperSize: 'A4', colorMode: 'COLOR' }));
                  }
                }
              }}
              className="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-semibold focus:outline-hidden"
            >
              {printers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} {p.isConnected ? '(Connected)' : '(Offline)'} {p.isDefault ? '[Default]' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Detailed Print Settings Controls Form */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <Sliders className="w-4 h-4 text-blue-500" /> Print Configuration Settings
            </h3>

            {/* Copies */}
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Number of Copies:</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSettings(s => ({ ...s, copies: Math.max(1, s.copies - 1) }))}
                  className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                >
                  -
                </button>
                <span className="w-8 text-center font-extrabold text-slate-900 dark:text-white text-sm">{settings.copies}</span>
                <button
                  onClick={() => setSettings(s => ({ ...s, copies: Math.min(99, s.copies + 1) }))}
                  className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                >
                  +
                </button>
              </div>
            </div>

            {/* Paper Size */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Paper Size</label>
              <div className="grid grid-cols-3 gap-1.5 text-xs font-semibold">
                {(['A4', 'A5', 'LETTER', 'LEGAL', 'THERMAL_80MM', 'THERMAL_58MM'] as PaperSize[]).map((size) => (
                  <button
                    key={size}
                    onClick={() => setSettings(s => ({ ...s, paperSize: size }))}
                    className={`py-2 px-2 rounded-xl border text-[11px] transition-colors ${
                      settings.paperSize === size
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {size.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Orientation */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Page Orientation</label>
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                {(['PORTRAIT', 'LANDSCAPE'] as Orientation[]).map((orient) => (
                  <button
                    key={orient}
                    onClick={() => setSettings(s => ({ ...s, orientation: orient }))}
                    className={`py-2 px-3 rounded-xl border transition-colors ${
                      settings.orientation === orient
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {orient}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Mode */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Color Output Mode</label>
              <div className="grid grid-cols-3 gap-1.5 text-xs font-semibold">
                {(['COLOR', 'GRAYSCALE', 'BLACK_AND_WHITE'] as ColorMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setSettings(s => ({ ...s, colorMode: mode }))}
                    className={`py-2 px-2 rounded-xl border text-[11px] transition-colors ${
                      settings.colorMode === mode
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {mode.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Margins */}
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Margin:</span>
              <select
                value={settings.marginMm}
                onChange={(e) => setSettings(s => ({ ...s, marginMm: Number(e.target.value) }))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value={0}>0 mm (Borderless)</option>
                <option value={5}>5 mm (Standard)</option>
                <option value={10}>10 mm (Wide)</option>
                <option value={15}>15 mm (Extra Wide)</option>
              </select>
            </div>

            {/* ESC/POS Cut paper checkbox */}
            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Scissors className="w-3.5 h-3.5 text-blue-500" /> Auto Cut Paper (ESC/POS)
              </span>
              <input
                type="checkbox"
                checked={settings.cutPaper}
                onChange={(e) => setSettings(s => ({ ...s, cutPaper: e.target.checked }))}
                className="w-4 h-4 text-blue-600 rounded-sm"
              />
            </div>

            {/* Print Submit Button */}
            <button
              onClick={handlePrint}
              disabled={!activePrinter}
              className="w-full py-3.5 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 mt-4"
            >
              <PrinterIcon className="w-5 h-5" />
              Print Directly Over USB
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
