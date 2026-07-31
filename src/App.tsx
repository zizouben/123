import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { DocumentWorkstation } from './components/DocumentWorkstation';
import { BrutalistHistoryTable } from './components/BrutalistHistoryTable';
import { AndroidCodeDrawer } from './components/AndroidCodeDrawer';
import { PrintQueueModal } from './components/PrintQueueModal';
import { PdfPreview } from './components/PdfPreview';

import { Printer, PrintHistory, AppSettings, PrintSettings, PrintJob, PaperSize, ColorMode, Orientation, DuplexMode } from './types';
import {
  getSavedPrinters,
  savePrinters,
  getPrintHistory,
  savePrintHistory,
  addHistoryEntry,
  getAppSettings,
  saveAppSettings,
  DEFAULT_SETTINGS,
} from './utils/storage';

import { AVAILABLE_USB_TEMPLATES } from './data/mockPrinters';

import {
  DocumentData,
  SAMPLE_DOCUMENT_TEMPLATES,
  drawDocumentSheet,
} from './utils/documentPrinter';

import {
  Usb,
  Printer as PrinterIcon,
  PrinterCheck,
  Trash2,
  Download,
  Printer as PrintIcon,
  Image as ImageIcon,
  Check,
  Radio,
  Sliders,
  Sparkles,
  FileText,
} from 'lucide-react';

export default function App() {
  // Persistence & Settings State
  const [printers, setPrinters] = useState<Printer[]>(() => getSavedPrinters());
  const [history, setHistory] = useState<PrintHistory[]>(() => getPrintHistory());
  const [settings, setSettings] = useState<AppSettings>(() => getAppSettings());
  const [showAndroidCode, setShowAndroidCode] = useState(false);

  // Active Selected Regular Printer
  const activePrinter = printers.find((p) => p.isConnected) || printers[0] || null;

  // Document Editor State
  const [documentData, setDocumentData] = useState<DocumentData>(SAMPLE_DOCUMENT_TEMPLATES.BUSINESS_LETTER);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  // Document Print Page Settings
  const [paperSize, setPaperSize] = useState<PaperSize>('A4');
  const [copies, setCopies] = useState<number>(1);
  const [colorMode, setColorMode] = useState<ColorMode>('COLOR');
  const [orientation, setOrientation] = useState<Orientation>('PORTRAIT');
  const [duplex, setDuplex] = useState<DuplexMode>('NONE');
  const [marginMm, setMarginMm] = useState<number>(10);

  // Manual USB VID/PID Form State
  const [manualVendorId, setManualVendorId] = useState('0x03F0');
  const [manualProductId, setManualProductId] = useState('0x002A');
  const [manualName, setManualName] = useState('HP DeskJet / LaserJet USB Printer');

  // Queue Modal & Active Print Job State
  const [currentJob, setCurrentJob] = useState<PrintJob | null>(null);
  const [showQueueModal, setShowQueueModal] = useState(false);

  // Reference Canvas for PNG / PDF Export
  const hiddenCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Theme Syncing Effect
  useEffect(() => {
    const root = document.documentElement;
    if (settings.themeMode === 'DARK') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.themeMode]);

  // Update printers state & localStorage
  const updatePrinters = (newPrinters: Printer[]) => {
    setPrinters(newPrinters);
    savePrinters(newPrinters);
  };

  // Handle Preset Document Template Selection
  const handleApplyPreset = (presetKey: 'BUSINESS_LETTER' | 'INVOICE' | 'TEST_PAGE') => {
    setDocumentData(SAMPLE_DOCUMENT_TEMPLATES[presetKey]);
    setUploadedFileName(null);
  };

  // Handle External File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setDocumentData((prev) => ({
          ...prev,
          title: file.name.toUpperCase(),
          subtitle: `External Document (${(file.size / 1024).toFixed(1)} KB)`,
          documentNumber: `FILE-${Date.now().toString().slice(-6)}`,
          bodyText: text.slice(0, 2000),
        }));
      }
    };
    reader.readAsText(file);
  };

  // WebUSB Scanner Integration
  const handleScanWebUsb = async () => {
    if ('usb' in navigator) {
      try {
        const device = await (
          navigator as unknown as { usb: { requestDevice: (opts: { filters: object[] }) => Promise<any> } }
        ).usb.requestDevice({ filters: [] });
        if (device) {
          const newPrinter: Printer = {
            id: `webusb_${device.vendorId}_${device.productId}`,
            name: device.productName || `Regular USB Printer (${device.vendorId}:${device.productId})`,
            manufacturer: device.manufacturerName || 'USB Desktop Hardware',
            vendorId: device.vendorId,
            productId: device.productId,
            serialNumber: device.serialNumber || 'SN-REGULAR-USB',
            connectionType: 'WebUSB OTG',
            lastConnected: Date.now(),
            isDefault: printers.length === 0,
            isFavorite: true,
            notes: 'Paired directly via WebUSB API (A4/Letter Document Printer)',
            isConnected: true,
            driverType: 'ANDROID_PRINT',
            paperWidthMm: 210,
          };
          updatePrinters([newPrinter, ...printers.map((p) => ({ ...p, isConnected: false }))]);
        }
      } catch (e) {
        console.log('WebUSB scan cancelled:', e);
      }
    } else {
      // Connect first template regular printer if WebUSB not exposed
      handleAttachTemplatePrinter(AVAILABLE_USB_TEMPLATES[0]);
    }
  };

  // Connect Preset Template Regular Printer
  const handleAttachTemplatePrinter = (template: typeof AVAILABLE_USB_TEMPLATES[0]) => {
    const existingIndex = printers.findIndex((p) => p.id === template.id);
    if (existingIndex >= 0) {
      const updated = printers.map((p, idx) => ({
        ...p,
        isConnected: idx === existingIndex,
        lastConnected: idx === existingIndex ? Date.now() : p.lastConnected,
      }));
      updatePrinters(updated);
    } else {
      const newPrinter: Printer = {
        ...template,
        lastConnected: Date.now(),
        isDefault: printers.length === 0,
        isConnected: true,
      };
      updatePrinters([newPrinter, ...printers.map((p) => ({ ...p, isConnected: false }))]);
    }
  };

  // Add Manual Vendor/Product ID Regular Printer
  const handleAddManualPrinter = (e: React.FormEvent) => {
    e.preventDefault();
    const vid = parseInt(manualVendorId, 16) || 0x03f0;
    const pid = parseInt(manualProductId, 16) || 0x002a;
    const newPrinter: Printer = {
      id: `manual_${vid}_${pid}_${Date.now()}`,
      name: manualName || 'Regular Desktop USB Printer',
      manufacturer: 'USB Vendor',
      vendorId: vid,
      productId: pid,
      serialNumber: `SN-${Math.floor(Math.random() * 90000)}`,
      connectionType: 'USB OTG Manual',
      lastConnected: Date.now(),
      isDefault: printers.length === 0,
      isFavorite: false,
      notes: 'Manually specified Regular USB Printer (Android Print API)',
      isConnected: true,
      driverType: 'ANDROID_PRINT',
      paperWidthMm: 210,
    };
    updatePrinters([newPrinter, ...printers.map((p) => ({ ...p, isConnected: false }))]);
  };

  // Remove / Disconnect Printer
  const handleDisconnectPrinter = (printerId: string) => {
    const updated = printers.filter((p) => p.id !== printerId);
    updatePrinters(updated);
  };

  // Execute Direct Local Print Job to Regular Printer
  const handleExecutePrint = () => {
    const targetPrinter = activePrinter || {
      id: 'default_regular_printer',
      name: 'HP DeskJet / LaserJet Pro (A4/Letter)',
      manufacturer: 'HP Inc. Desktop Hardware',
      vendorId: 0x03f0,
      productId: 0x002a,
      serialNumber: 'USB-DOC-2700',
      connectionType: 'USB OTG Direct',
      lastConnected: Date.now(),
      isDefault: true,
      isFavorite: true,
      notes: 'Regular desktop document printer',
      isConnected: true,
      driverType: 'ANDROID_PRINT' as const,
      paperWidthMm: 210,
    };

    const docFileName = uploadedFileName || `${documentData.title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;

    const printSettings: PrintSettings = {
      copies,
      paperSize,
      orientation,
      colorMode,
      resolutionDpi: 300,
      fitToPage: true,
      selectedPages: [1],
      marginMm,
      scale: 1,
      duplex,
    };

    const newJob: PrintJob = {
      id: `job_${Date.now()}`,
      printer: targetPrinter,
      fileName: docFileName,
      fileUri: 'local://usb/document_print',
      settings: printSettings,
      status: 'Waiting',
      progress: 0,
      startTime: Date.now(),
    };

    setCurrentJob(newJob);
    setShowQueueModal(true);

    let progress = 0;
    const interval = setInterval(() => {
      progress += 25;
      if (progress < 100) {
        setCurrentJob((prev) => (prev ? { ...prev, status: 'Printing', progress } : null));
      } else {
        clearInterval(interval);
        const durationMs = Date.now() - newJob.startTime;
        setCurrentJob((prev) => (prev ? { ...prev, status: 'Completed', progress: 100 } : null));

        // Save real session log entry
        const entry = addHistoryEntry({
          printerId: targetPrinter.id,
          printerName: targetPrinter.name,
          fileName: docFileName,
          filePath: `/documents/${docFileName}`,
          fileSize: '48 KB',
          paperSize: printSettings.paperSize,
          copies: printSettings.copies,
          colorMode: printSettings.colorMode,
          orientation: printSettings.orientation,
          status: 'Completed',
          date: Date.now(),
          durationMs,
          pageCount: 1,
        });

        setHistory((prev) => [entry, ...prev]);

        // Trigger native browser document print dialog
        if (window.print) {
          setTimeout(() => {
            try {
              window.print();
            } catch {
              // ignore
            }
          }, 600);
        }
      }
    }, 350);
  };

  // Export High-Resolution Document PNG Image
  const handleDownloadDocumentPng = () => {
    const tempCanvas = document.createElement('canvas');
    drawDocumentSheet(tempCanvas, documentData, {
      copies,
      paperSize,
      orientation,
      colorMode,
      resolutionDpi: 300,
      fitToPage: true,
      selectedPages: [1],
      marginMm,
      scale: 1,
      duplex,
    });
    const dataUrl = tempCanvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `Document_${documentData.documentNumber}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Clear all data
  const handleClearAllData = () => {
    updatePrinters([]);
    setHistory([]);
    savePrintHistory([]);
    setSettings(DEFAULT_SETTINGS);
    saveAppSettings(DEFAULT_SETTINGS);
  };

  return (
    <div className="min-h-screen bg-[#F4F4F0] dark:bg-slate-950 text-black dark:text-white font-mono selection:bg-[#FFE600] selection:text-black">
      {/* Top Navigation Bar */}
      <Navbar
        settings={settings}
        onToggleTheme={() => {
          const newTheme = settings.themeMode === 'DARK' ? 'LIGHT' : 'DARK';
          setSettings((s) => ({ ...s, themeMode: newTheme }));
          saveAppSettings({ ...settings, themeMode: newTheme });
        }}
        onClearAllData={handleClearAllData}
        onToggleAndroidCode={() => setShowAndroidCode((prev) => !prev)}
        showAndroidCode={showAndroidCode}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* SECTION 1: REGULAR USB PRINTER CONNECTION & SELECTION */}
        <section className="bg-white dark:bg-slate-900 border-4 border-black p-6 shadow-[6px_6px_0_0_#000]">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b-3 border-black pb-4 mb-5">
            <div>
              <h1 className="font-black text-2xl uppercase tracking-tight flex items-center gap-2 text-black dark:text-white">
                <Usb className="w-7 h-7 stroke-[3] text-black dark:text-white" />
                <span>Regular USB Document Printer Connection</span>
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-bold mt-1">
                Connect regular desktop office printers (HP, Canon, Epson, Brother) via USB OTG or WebUSB API.
              </p>
            </div>

            <button
              onClick={handleScanWebUsb}
              className="px-5 py-3 border-3 border-black bg-[#00FF9D] text-black font-black text-xs uppercase shadow-[4px_4px_0_0_#000] hover:brightness-105 active:translate-x-1 active:translate-y-1 active:shadow-none flex items-center gap-2"
            >
              <Radio className="w-5 h-5 stroke-[3]" />
              <span>DETECT USB PRINTER (WebUSB API)</span>
            </button>
          </div>

          {/* Regular Printer Templates */}
          <div className="mb-6">
            <label className="block text-xs font-black uppercase mb-2 text-slate-500 dark:text-slate-400">
              Select Regular Desktop Printer Profile:
            </label>
            <div className="flex flex-wrap items-center gap-3">
              {AVAILABLE_USB_TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.id}
                  onClick={() => handleAttachTemplatePrinter(tmpl)}
                  className="px-3.5 py-2 border-2 border-black bg-slate-50 dark:bg-slate-800 text-black dark:text-white font-bold text-xs shadow-[3px_3px_0_0_#000] hover:bg-[#FFE600] hover:text-black active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-2"
                >
                  <PrinterIcon className="w-4 h-4 stroke-[2.5]" />
                  <span>+ {tmpl.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Connected Printer Banner */}
          {activePrinter ? (
            <div className="bg-[#FFE600] text-black border-3 border-black p-4 shadow-[4px_4px_0_0_#000] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-black text-[#FFE600] border-2 border-black shadow-[2px_2px_0_0_#000]">
                  <PrinterCheck className="w-6 h-6 stroke-[3]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="bg-[#00FF9D] text-black font-black text-[10px] px-2 py-0.5 border border-black uppercase">
                      ACTIVE REGULAR PRINTER
                    </span>
                    <span className="font-mono text-xs font-bold">
                      VID: {activePrinter.vendorId ? `0x${activePrinter.vendorId.toString(16).toUpperCase()}` : '0x03F0'} | PID: {activePrinter.productId ? `0x${activePrinter.productId.toString(16).toUpperCase()}` : '0x002A'}
                    </span>
                  </div>
                  <h3 className="font-black text-lg uppercase leading-tight mt-0.5">
                    {activePrinter.name}
                  </h3>
                  <p className="text-xs font-bold opacity-80">
                    Framework: Android PrintManager API | Supported Paper: A4, Letter, Legal, A5
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end md:self-auto font-black text-xs">
                <button
                  onClick={() => handleDisconnectPrinter(activePrinter.id)}
                  className="px-3 py-1.5 border-2 border-black bg-[#FF0055] text-white shadow-[2px_2px_0_0_#000] hover:bg-red-600 active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1"
                >
                  <Trash2 className="w-4 h-4" /> Unpair Device
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-100 dark:bg-slate-800 border-2 border-black p-4 text-center font-bold text-xs uppercase text-slate-600 dark:text-slate-300">
              No Regular Printer paired. Click "Detect USB Printer" or pick an HP, Canon, Epson or Brother profile above.
            </div>
          )}

          {/* Advanced Manual VID/PID Form */}
          <details className="mt-4 pt-3 border-t-2 border-black text-xs font-bold">
            <summary className="cursor-pointer hover:underline text-black dark:text-white uppercase flex items-center gap-2">
              <Sliders className="w-4 h-4" />
              <span>Advanced: Specify Custom Regular Printer VID / PID</span>
            </summary>
            <form onSubmit={handleAddManualPrinter} className="mt-3 grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-800 p-3 border-2 border-black">
              <div>
                <label className="block uppercase text-[10px] mb-1">Printer Model Name</label>
                <input
                  type="text"
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  className="w-full border-2 border-black p-1.5 text-xs bg-white dark:bg-slate-900 font-bold focus:outline-none"
                />
              </div>
              <div>
                <label className="block uppercase text-[10px] mb-1">Vendor ID (HEX)</label>
                <input
                  type="text"
                  value={manualVendorId}
                  onChange={(e) => setManualVendorId(e.target.value)}
                  className="w-full border-2 border-black p-1.5 text-xs bg-white dark:bg-slate-900 font-bold focus:outline-none"
                />
              </div>
              <div>
                <label className="block uppercase text-[10px] mb-1">Product ID (HEX)</label>
                <input
                  type="text"
                  value={manualProductId}
                  onChange={(e) => setManualProductId(e.target.value)}
                  className="w-full border-2 border-black p-1.5 text-xs bg-white dark:bg-slate-900 font-bold focus:outline-none"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 border-2 border-black bg-[#00E5FF] text-black font-black uppercase shadow-[2px_2px_0_0_#000] hover:brightness-105"
                >
                  + Add Printer
                </button>
              </div>
            </form>
          </details>
        </section>

        {/* WORKSTATION & SHEET PREVIEW GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: DOCUMENT COMPOSER & SETUP (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            <DocumentWorkstation
              documentData={documentData}
              setDocumentData={setDocumentData}
              onApplyPreset={handleApplyPreset}
              onFileUpload={handleFileUpload}
              uploadedFileName={uploadedFileName}
            />

            {/* Document Page & Layout Settings */}
            <div className="bg-white dark:bg-slate-900 border-4 border-black p-5 shadow-[6px_6px_0_0_#000]">
              <h2 className="font-black text-lg uppercase border-b-2 border-black pb-3 mb-4 text-black dark:text-white flex items-center gap-2">
                <Sliders className="w-5 h-5 stroke-[2.5]" />
                <span>Regular Document Page Setup & Print Attributes</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-bold">
                <div>
                  <label className="block font-black uppercase mb-1">Paper Size Format</label>
                  <select
                    value={paperSize}
                    onChange={(e) => setPaperSize(e.target.value as PaperSize)}
                    className="w-full border-2 border-black p-2 bg-slate-50 dark:bg-slate-800 text-black dark:text-white font-bold shadow-[2px_2px_0_0_#000] focus:outline-none"
                  >
                    <option value="A4">A4 Sheet (210 x 297 mm)</option>
                    <option value="LETTER">US Letter Sheet (8.5 x 11 in)</option>
                    <option value="LEGAL">US Legal Sheet (8.5 x 14 in)</option>
                    <option value="A5">A5 Small Sheet (148 x 210 mm)</option>
                    <option value="EXECUTIVE">Executive Sheet (7.25 x 10.5 in)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-black uppercase mb-1">Copies</label>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={copies}
                    onChange={(e) => setCopies(parseInt(e.target.value) || 1)}
                    className="w-full border-2 border-black p-2 bg-slate-50 dark:bg-slate-800 text-black dark:text-white font-bold shadow-[2px_2px_0_0_#000] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-black uppercase mb-1">Orientation</label>
                  <select
                    value={orientation}
                    onChange={(e) => setOrientation(e.target.value as Orientation)}
                    className="w-full border-2 border-black p-2 bg-slate-50 dark:bg-slate-800 text-black dark:text-white font-bold shadow-[2px_2px_0_0_#000] focus:outline-none"
                  >
                    <option value="PORTRAIT">Portrait (Vertical)</option>
                    <option value="LANDSCAPE">Landscape (Horizontal)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-black uppercase mb-1">Color Output Mode</label>
                  <select
                    value={colorMode}
                    onChange={(e) => setColorMode(e.target.value as ColorMode)}
                    className="w-full border-2 border-black p-2 bg-slate-50 dark:bg-slate-800 text-black dark:text-white font-bold shadow-[2px_2px_0_0_#000] focus:outline-none"
                  >
                    <option value="COLOR">Full Color Printing</option>
                    <option value="GRAYSCALE">Grayscale / Mono</option>
                    <option value="BLACK_AND_WHITE">Pure Black & White</option>
                  </select>
                </div>

                <div>
                  <label className="block font-black uppercase mb-1">Duplex (Double-Sided)</label>
                  <select
                    value={duplex}
                    onChange={(e) => setDuplex(e.target.value as DuplexMode)}
                    className="w-full border-2 border-black p-2 bg-slate-50 dark:bg-slate-800 text-black dark:text-white font-bold shadow-[2px_2px_0_0_#000] focus:outline-none"
                  >
                    <option value="NONE">Single-Sided</option>
                    <option value="LONG_EDGE">Double-Sided (Flip Long Edge)</option>
                    <option value="SHORT_EDGE">Double-Sided (Flip Short Edge)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-black uppercase mb-1">Page Margin (mm)</label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={marginMm}
                    onChange={(e) => setMarginMm(parseInt(e.target.value) || 0)}
                    className="w-full border-2 border-black p-2 bg-slate-50 dark:bg-slate-800 text-black dark:text-white font-bold shadow-[2px_2px_0_0_#000] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: LIVE SHEET PREVIEW & DIRECT ACTIONS (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-slate-900 border-4 border-black p-5 shadow-[6px_6px_0_0_#000] sticky top-6">
              <h2 className="font-black text-lg uppercase border-b-2 border-black pb-3 mb-4 text-black dark:text-white flex items-center justify-between">
                <span>Live Sheet Render</span>
                <span className="bg-black text-[#FFE600] px-2.5 py-0.5 text-xs font-mono font-bold">
                  {paperSize} ({orientation})
                </span>
              </h2>

              {/* Live Canvas Sheet Preview */}
              <div className="mb-5">
                <PdfPreview
                  fileName={documentData.title}
                  documentData={documentData}
                  settings={{
                    copies,
                    paperSize,
                    orientation,
                    colorMode,
                    resolutionDpi: 300,
                    fitToPage: true,
                    selectedPages: [1],
                    marginMm,
                    scale: 1,
                    duplex,
                  }}
                />
              </div>

              {/* Print Actions */}
              <div className="space-y-3 font-black text-xs uppercase">
                <button
                  onClick={handleExecutePrint}
                  className="w-full py-4 border-3 border-black bg-[#00FF9D] text-black text-sm font-black shadow-[4px_4px_0_0_#000] hover:brightness-105 active:translate-x-1 active:translate-y-1 active:shadow-none flex items-center justify-center gap-2"
                >
                  <PrintIcon className="w-6 h-6 stroke-[3]" />
                  <span>PRINT DIRECTLY TO REGULAR PRINTER</span>
                </button>

                <button
                  onClick={handleDownloadDocumentPng}
                  className="w-full py-3 border-2 border-black bg-[#00E5FF] text-black shadow-[3px_3px_0_0_#000] hover:brightness-105 active:translate-x-0.5 active:translate-y-0.5 flex items-center justify-center gap-2"
                >
                  <ImageIcon className="w-4 h-4 stroke-[2.5]" />
                  <span>EXPORT HIGH-RES DOCUMENT IMAGE (.PNG)</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* PRINT HISTORY LOG TABLE */}
        <BrutalistHistoryTable history={history} onClearHistory={() => setHistory([])} />

        {/* NATIVE KOTLIN ANDROID CODEBASE DRAWER */}
        {showAndroidCode && <AndroidCodeDrawer />}
      </main>

      {/* ACTIVE PRINT QUEUE MODAL */}
      <PrintQueueModal
        currentJob={currentJob}
        isOpen={showQueueModal}
        onClose={() => setShowQueueModal(false)}
        onPauseJob={() => setCurrentJob((prev) => (prev ? { ...prev, status: 'Paused' } : null))}
        onResumeJob={() => setCurrentJob((prev) => (prev ? { ...prev, status: 'Printing' } : null))}
        onCancelJob={() => setCurrentJob((prev) => (prev ? { ...prev, status: 'Failed', errorMessage: 'Job cancelled by user' } : null))}
      />
    </div>
  );
}
