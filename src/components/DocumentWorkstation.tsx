import React from 'react';
import { Plus, Trash2, RefreshCw, FileText, Upload, Sparkles, Building, User, HelpCircle } from 'lucide-react';
import { DocumentData, DocumentTableRow, SAMPLE_DOCUMENT_TEMPLATES } from '../utils/documentPrinter';

interface DocumentWorkstationProps {
  documentData: DocumentData;
  setDocumentData: React.Dispatch<React.SetStateAction<DocumentData>>;
  onApplyPreset: (presetKey: 'BUSINESS_LETTER' | 'INVOICE' | 'TEST_PAGE') => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  uploadedFileName: string | null;
}

export function DocumentWorkstation({
  documentData,
  setDocumentData,
  onApplyPreset,
  onFileUpload,
  uploadedFileName,
}: DocumentWorkstationProps) {
  const handleUpdateField = (field: keyof DocumentData, value: any) => {
    setDocumentData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddTableRow = () => {
    const newRow: DocumentTableRow = {
      id: `row_${Date.now()}`,
      description: 'Document Line Item / Service',
      category: 'General',
      qty: 1,
      unitPrice: 25.0,
    };
    setDocumentData((prev) => ({
      ...prev,
      tableRows: [...prev.tableRows, newRow],
    }));
  };

  const handleUpdateTableRow = (id: string, field: keyof DocumentTableRow, value: any) => {
    setDocumentData((prev) => ({
      ...prev,
      tableRows: prev.tableRows.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    }));
  };

  const handleRemoveTableRow = (id: string) => {
    setDocumentData((prev) => ({
      ...prev,
      tableRows: prev.tableRows.filter((r) => r.id !== id),
    }));
  };

  return (
    <div className="bg-white dark:bg-slate-900 border-4 border-black p-5 shadow-[6px_6px_0_0_#000]">
      {/* Header & Presets Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5 border-b-3 border-black pb-4">
        <div>
          <h2 className="font-mono font-black text-xl text-black dark:text-white uppercase flex items-center gap-2">
            <FileText className="w-6 h-6 stroke-[3] text-black dark:text-white" />
            <span>Regular Document Workstation</span>
          </h2>
          <p className="font-mono text-xs text-slate-600 dark:text-slate-400 font-bold mt-1">
            Compose and format documents for standard HP, Canon, Epson & Brother USB desktop printers.
          </p>
        </div>

        {/* Document Preset Selection */}
        <div className="flex items-center gap-2 font-mono text-xs font-bold">
          <span className="text-slate-500 uppercase">Presets:</span>
          <button
            onClick={() => onApplyPreset('BUSINESS_LETTER')}
            className="px-2.5 py-1.5 border-2 border-black bg-[#00E5FF] text-black shadow-[2px_2px_0_0_#000] hover:brightness-105 active:translate-x-0.5 active:translate-y-0.5"
          >
            Business Letter
          </button>
          <button
            onClick={() => onApplyPreset('INVOICE')}
            className="px-2.5 py-1.5 border-2 border-black bg-[#FFE600] text-black shadow-[2px_2px_0_0_#000] hover:brightness-105 active:translate-x-0.5 active:translate-y-0.5"
          >
            Invoice Sheet
          </button>
          <button
            onClick={() => onApplyPreset('TEST_PAGE')}
            className="px-2.5 py-1.5 border-2 border-black bg-[#00FF9D] text-black shadow-[2px_2px_0_0_#000] hover:brightness-105 active:translate-x-0.5 active:translate-y-0.5"
          >
            Test Page
          </button>
        </div>
      </div>

      {/* External File Upload Block */}
      <div className="mb-5 bg-slate-50 dark:bg-slate-800 p-4 border-2 border-black shadow-[3px_3px_0_0_#000]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <label className="block font-mono font-black text-xs uppercase text-black dark:text-white mb-1 flex items-center gap-1.5">
              <Upload className="w-4 h-4 stroke-[2.5]" />
              <span>Upload File to Print (.PDF, .TXT, .PNG, .JPG)</span>
            </label>
            <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              Load an existing local document or photo to send straight to your regular printer.
            </p>
          </div>
          <label className="cursor-pointer px-4 py-2 bg-black text-white font-mono text-xs font-black uppercase border-2 border-black shadow-[2px_2px_0_0_#000] hover:bg-slate-800 flex items-center gap-2 shrink-0">
            <Upload className="w-4 h-4" />
            <span>Choose File</span>
            <input type="file" accept=".txt,.pdf,.png,.jpg,.jpeg" onChange={onFileUpload} className="hidden" />
          </label>
        </div>
        {uploadedFileName && (
          <div className="mt-2 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            ✓ Loaded external file: <span className="underline">{uploadedFileName}</span>
          </div>
        )}
      </div>

      {/* Document Meta Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4 font-mono text-xs">
        <div>
          <label className="block font-black uppercase mb-1 text-black dark:text-slate-200">
            Company / Organization Header
          </label>
          <input
            type="text"
            value={documentData.companyName}
            onChange={(e) => handleUpdateField('companyName', e.target.value)}
            className="w-full border-2 border-black p-2 bg-slate-50 dark:bg-slate-800 text-black dark:text-white font-bold shadow-[2px_2px_0_0_#000] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-black uppercase mb-1 text-black dark:text-slate-200">
            Document Title
          </label>
          <input
            type="text"
            value={documentData.title}
            onChange={(e) => handleUpdateField('title', e.target.value)}
            className="w-full border-2 border-black p-2 bg-slate-50 dark:bg-slate-800 text-black dark:text-white font-bold shadow-[2px_2px_0_0_#000] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-black uppercase mb-1 text-black dark:text-slate-200 flex items-center justify-between">
            <span>Doc Ref / Tracking #</span>
            <button
              onClick={() => handleUpdateField('documentNumber', `DOC-${Math.floor(1000 + Math.random() * 9000)}`)}
              className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-bold"
            >
              <RefreshCw className="w-3 h-3" /> Gen ID
            </button>
          </label>
          <input
            type="text"
            value={documentData.documentNumber}
            onChange={(e) => handleUpdateField('documentNumber', e.target.value)}
            className="w-full border-2 border-black p-2 bg-slate-50 dark:bg-slate-800 text-black dark:text-white font-bold shadow-[2px_2px_0_0_#000] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-black uppercase mb-1 text-black dark:text-slate-200">
            Recipient Name / Dept
          </label>
          <input
            type="text"
            value={documentData.recipientName}
            onChange={(e) => handleUpdateField('recipientName', e.target.value)}
            className="w-full border-2 border-black p-2 bg-slate-50 dark:bg-slate-800 text-black dark:text-white font-bold shadow-[2px_2px_0_0_#000] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-black uppercase mb-1 text-black dark:text-slate-200">
            Sender / Author Title
          </label>
          <input
            type="text"
            value={documentData.author}
            onChange={(e) => handleUpdateField('author', e.target.value)}
            className="w-full border-2 border-black p-2 bg-slate-50 dark:bg-slate-800 text-black dark:text-white font-bold shadow-[2px_2px_0_0_#000] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-black uppercase mb-1 text-black dark:text-slate-200">
            Document Date
          </label>
          <input
            type="text"
            value={documentData.date}
            onChange={(e) => handleUpdateField('date', e.target.value)}
            className="w-full border-2 border-black p-2 bg-slate-50 dark:bg-slate-800 text-black dark:text-white font-bold shadow-[2px_2px_0_0_#000] focus:outline-none"
          />
        </div>
      </div>

      {/* Body Content Textarea */}
      <div className="mb-5 font-mono text-xs">
        <label className="block font-black uppercase mb-1 text-black dark:text-slate-200">
          Main Document Body Text
        </label>
        <textarea
          rows={5}
          value={documentData.bodyText}
          onChange={(e) => handleUpdateField('bodyText', e.target.value)}
          className="w-full border-2 border-black p-3 bg-slate-50 dark:bg-slate-800 text-black dark:text-white font-bold shadow-[2px_2px_0_0_#000] focus:outline-none leading-relaxed"
          placeholder="Type or paste text to print on your regular desktop printer..."
        />
      </div>

      {/* Table Item Rows Editor */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2 font-mono">
          <label className="font-black uppercase text-xs text-black dark:text-slate-200">
            Document Data Table Rows ({documentData.tableRows.length})
          </label>
          <button
            onClick={handleAddTableRow}
            className="px-2.5 py-1 border-2 border-black bg-[#00FF9D] text-black font-mono font-bold text-xs shadow-[2px_2px_0_0_#000] hover:brightness-105 flex items-center gap-1 active:translate-x-0.5 active:translate-y-0.5"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" /> Add Table Row
          </button>
        </div>

        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {documentData.tableRows.map((row) => (
            <div key={row.id} className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-2 border-2 border-black shadow-[2px_2px_0_0_#000] font-mono text-xs">
              <input
                type="text"
                value={row.description}
                onChange={(e) => handleUpdateTableRow(row.id, 'description', e.target.value)}
                placeholder="Line description"
                className="flex-1 border-2 border-black p-1 text-xs bg-white dark:bg-slate-900 font-bold text-black dark:text-white focus:outline-none"
              />
              <input
                type="text"
                value={row.category}
                onChange={(e) => handleUpdateTableRow(row.id, 'category', e.target.value)}
                placeholder="Category"
                className="w-28 border-2 border-black p-1 text-xs bg-white dark:bg-slate-900 font-bold text-black dark:text-white focus:outline-none"
              />
              <div className="flex items-center gap-1 w-16">
                <span className="font-bold text-xs">x</span>
                <input
                  type="number"
                  min="1"
                  value={row.qty}
                  onChange={(e) => handleUpdateTableRow(row.id, 'qty', parseInt(e.target.value) || 1)}
                  className="w-full border-2 border-black p-1 text-xs bg-white dark:bg-slate-900 font-bold text-black dark:text-white focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-1 w-24">
                <span className="font-bold text-xs">$</span>
                <input
                  type="number"
                  step="0.01"
                  value={row.unitPrice}
                  onChange={(e) => handleUpdateTableRow(row.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                  className="w-full border-2 border-black p-1 text-xs bg-white dark:bg-slate-900 font-bold text-black dark:text-white focus:outline-none"
                />
              </div>
              <button
                onClick={() => handleRemoveTableRow(row.id)}
                className="p-1 border-2 border-black bg-[#FF0055] text-white hover:bg-red-600 shadow-[1px_1px_0_0_#000]"
                title="Remove Row"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
