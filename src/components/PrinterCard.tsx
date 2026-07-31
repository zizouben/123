import React, { useState } from 'react';
import { Printer } from '../types';
import { StatusChip } from './StatusChip';
import { Usb, Star, Edit3, Trash2, CheckCircle2, FileText, Cpu, Clock, Tag } from 'lucide-react';

interface PrinterCardProps {
  printer: Printer;
  onConnect: (printer: Printer) => void;
  onSetDefault: (printerId: string) => void;
  onToggleFavorite: (printerId: string) => void;
  onDelete: (printerId: string) => void;
  onUpdateNotes: (printerId: string, notes: string) => void;
  onRename: (printerId: string, newName: string) => void;
  onSelectToPrint?: (printer: Printer) => void;
}

export const PrinterCard: React.FC<PrinterCardProps> = ({
  printer,
  onConnect,
  onSetDefault,
  onToggleFavorite,
  onDelete,
  onUpdateNotes,
  onRename,
  onSelectToPrint
}) => {
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [notes, setNotes] = useState(printer.notes);
  const [isRenaming, setIsRenaming] = useState(false);
  const [name, setName] = useState(printer.name);

  const handleSaveNotes = () => {
    onUpdateNotes(printer.id, notes);
    setIsEditingNotes(false);
  };

  const handleSaveName = () => {
    onRename(printer.id, name);
    setIsRenaming(false);
  };

  return (
    <div className={`relative bg-white dark:bg-slate-900 rounded-2xl p-5 border transition-all duration-200 shadow-xs hover:shadow-md ${
      printer.isDefault
        ? 'border-blue-500/60 ring-1 ring-blue-500/30'
        : 'border-slate-200/80 dark:border-slate-800'
    }`}>
      {/* Top Row: Name, Status & Favorite */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          {isRenaming ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="px-2 py-1 text-sm border rounded-lg bg-slate-50 dark:bg-slate-800 border-blue-400 font-semibold text-slate-900 dark:text-white focus:outline-hidden"
              />
              <button
                onClick={handleSaveName}
                className="px-2.5 py-1 text-xs bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                {printer.name}
              </h3>
              <button
                onClick={() => setIsRenaming(true)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                title="Rename printer"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
            <Tag className="w-3 h-3 text-slate-400" />
            {printer.manufacturer}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <StatusChip isConnected={printer.isConnected} />
          <button
            onClick={() => onToggleFavorite(printer.id)}
            className={`p-1.5 rounded-lg transition-colors ${
              printer.isFavorite
                ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/30'
                : 'text-slate-300 hover:text-slate-400 dark:text-slate-600'
            }`}
            title="Toggle Favorite"
          >
            <Star className="w-4 h-4 fill-current" />
          </button>
        </div>
      </div>

      {/* Hardware Specifications Grid */}
      <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl mb-4 border border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
          <Usb className="w-3.5 h-3.5 text-blue-500" />
          <span>VID: 0x{printer.vendorId.toString(16).padStart(4, '0')}</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
          <Cpu className="w-3.5 h-3.5 text-indigo-500" />
          <span>PID: 0x{printer.productId.toString(16).padStart(4, '0')}</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 col-span-2">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>Last active: {new Date(printer.lastConnected).toLocaleString()}</span>
        </div>
      </div>

      {/* Printer Notes section */}
      {isEditingNotes ? (
        <div className="mb-4">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add notes for this printer..."
            className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
            rows={2}
          />
          <div className="flex justify-end gap-2 mt-1">
            <button
              onClick={() => setIsEditingNotes(false)}
              className="text-xs text-slate-500 hover:underline px-2 py-1"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveNotes}
              className="text-xs bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-3 py-1 rounded-md font-medium"
            >
              Save Notes
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-start justify-between text-xs text-slate-500 dark:text-slate-400 mb-4 group cursor-pointer" onClick={() => setIsEditingNotes(true)}>
          <p className="italic line-clamp-1">
            {printer.notes ? `"${printer.notes}"` : '+ Add custom note...'}
          </p>
          <Edit3 className="w-3 h-3 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <button
          onClick={() => onConnect(printer)}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl transition-colors ${
            printer.isConnected
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          <Usb className="w-3.5 h-3.5" />
          {printer.isConnected ? 'Connect USB OTG' : 'Scan & Pair'}
        </button>

        {onSelectToPrint && (
          <button
            onClick={() => onSelectToPrint(printer)}
            className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            Print
          </button>
        )}

        <button
          onClick={() => onSetDefault(printer.id)}
          className={`px-3 py-2 text-xs font-medium rounded-xl border transition-colors ${
            printer.isDefault
              ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800'
              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          {printer.isDefault ? (
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" /> Default
            </span>
          ) : (
            'Set Default'
          )}
        </button>

        <button
          onClick={() => onDelete(printer.id)}
          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-colors"
          title="Delete Printer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
