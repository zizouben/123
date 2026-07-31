import React, { useState } from 'react';
import { Printer } from '../types';
import { PrinterCard } from '../components/PrinterCard';
import { AVAILABLE_USB_TEMPLATES } from '../data/mockPrinters';
import {
  Printer as PrinterIcon,
  Usb,
  Search,
  Plus,
  RefreshCw,
  Star,
  CheckCircle2,
  X,
  Sparkles,
  Radio
} from 'lucide-react';

interface PrintersScreenProps {
  printers: Printer[];
  onConnectPrinter: (printer: Printer) => void;
  onSetDefault: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onDeletePrinter: (id: string) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onRenamePrinter: (id: string, name: string) => void;
  onAddPrinter: (printer: Printer) => void;
  onScanWebUsb: () => void;
  onSelectToPrint: (printer: Printer) => void;
}

export const PrintersScreen: React.FC<PrintersScreenProps> = ({
  printers,
  onConnectPrinter,
  onSetDefault,
  onToggleFavorite,
  onDeletePrinter,
  onUpdateNotes,
  onRenamePrinter,
  onAddPrinter,
  onScanWebUsb,
  onSelectToPrint
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'CONNECTED' | 'FAVORITES'>('ALL');
  const [showAddModal, setShowAddModal] = useState(false);

  const [newPrinterName, setNewPrinterName] = useState('');
  const [newManufacturer, setNewManufacturer] = useState('');
  const [newVid, setNewVid] = useState('0x04b8');
  const [newPid, setNewPid] = useState('0x0202');

  const filteredPrinters = printers.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.manufacturer.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (activeFilter === 'CONNECTED') return p.isConnected;
    if (activeFilter === 'FAVORITES') return p.isFavorite;
    return true;
  });

  const handleCreatePrinter = () => {
    if (!newPrinterName) return;
    const vendorId = parseInt(newVid.replace('0x', ''), 16) || 1208;
    const productId = parseInt(newPid.replace('0x', ''), 16) || 514;

    const newPrinter: Printer = {
      id: `${newVid}_${newPid}_${Date.now()}`,
      name: newPrinterName,
      manufacturer: newManufacturer || 'Generic USB',
      vendorId,
      productId,
      serialNumber: `SN-${Math.floor(Math.random() * 900000 + 100000)}`,
      connectionType: 'USB OTG',
      lastConnected: Date.now(),
      isDefault: printers.length === 0,
      isFavorite: false,
      notes: 'Added manually via Printer Manager',
      isConnected: true,
      driverType: 'ANDROID_PRINT',
      paperWidthMm: 80,
    };

    onAddPrinter(newPrinter);
    setShowAddModal(false);
    setNewPrinterName('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <PrinterIcon className="w-7 h-7 text-blue-600" /> Printer Manager
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            USB Host device discovery, broadcast receivers, and local persistent Room storage
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onScanWebUsb}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs"
            title="Scan WebUSB or request USB permission"
          >
            <Radio className="w-4 h-4 animate-pulse" />
            Scan WebUSB / OTG
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 font-bold text-xs rounded-xl transition-all"
          >
            <Plus className="w-4 h-4" /> Add Custom
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search printers by name or manufacturer..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/30"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setActiveFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              activeFilter === 'ALL'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All ({printers.length})
          </button>
          <button
            onClick={() => setActiveFilter('CONNECTED')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              activeFilter === 'CONNECTED'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Connected ({printers.filter(p => p.isConnected).length})
          </button>
          <button
            onClick={() => setActiveFilter('FAVORITES')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              activeFilter === 'FAVORITES'
                ? 'bg-white dark:bg-slate-900 text-amber-500 shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Favorites ({printers.filter(p => p.isFavorite).length})
          </button>
        </div>
      </div>

      {/* Printers Grid */}
      {filteredPrinters.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPrinters.map((printer) => (
            <PrinterCard
              key={printer.id}
              printer={printer}
              onConnect={onConnectPrinter}
              onSetDefault={onSetDefault}
              onToggleFavorite={onToggleFavorite}
              onDelete={onDeletePrinter}
              onUpdateNotes={onUpdateNotes}
              onRename={onRenamePrinter}
              onSelectToPrint={onSelectToPrint}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200/80 dark:border-slate-800">
          <Usb className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No Printers Found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try plugging a USB printer using a USB OTG adapter, or add a printer profile manually.
          </p>
          <button
            onClick={onScanWebUsb}
            className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl"
          >
            Scan USB Host
          </button>
        </div>
      )}

      {/* Add Printer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-600" /> Add USB Printer Profile
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Printer Name
                </label>
                <input
                  type="text"
                  value={newPrinterName}
                  onChange={(e) => setNewPrinterName(e.target.value)}
                  placeholder="e.g., Epson TM-T88VI Counter"
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Manufacturer
                </label>
                <input
                  type="text"
                  value={newManufacturer}
                  onChange={(e) => setNewManufacturer(e.target.value)}
                  placeholder="e.g., Seiko Epson Corp."
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Vendor ID (VID Hex)
                  </label>
                  <input
                    type="text"
                    value={newVid}
                    onChange={(e) => setNewVid(e.target.value)}
                    placeholder="0x04b8"
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Product ID (PID Hex)
                  </label>
                  <input
                    type="text"
                    value={newPid}
                    onChange={(e) => setNewPid(e.target.value)}
                    placeholder="0x0202"
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePrinter}
                disabled={!newPrinterName}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl disabled:opacity-50"
              >
                Save Printer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
