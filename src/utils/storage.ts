import { Printer, PrintHistory, AppSettings } from '../types';
import { INITIAL_SAVED_PRINTERS } from '../data/mockPrinters';

const PRINTERS_KEY = 'usb_print_manager_printers_v2';
const HISTORY_KEY = 'usb_print_manager_history_v2';
const SETTINGS_KEY = 'usb_print_manager_settings_v2';

export const DEFAULT_SETTINGS: AppSettings = {
  themeMode: 'LIGHT',
  autoReconnect: true,
  askBeforePrinting: false,
  autoSavePrinters: true,
  usbTimeoutMs: 5000,
  language: 'English',
};

// No fake print history records
export const INITIAL_HISTORY: PrintHistory[] = [];

export function getSavedPrinters(): Printer[] {
  try {
    const data = localStorage.getItem(PRINTERS_KEY);
    if (!data) {
      return INITIAL_SAVED_PRINTERS;
    }
    return JSON.parse(data);
  } catch {
    return INITIAL_SAVED_PRINTERS;
  }
}

export function savePrinters(printers: Printer[]): void {
  try {
    localStorage.setItem(PRINTERS_KEY, JSON.stringify(printers));
  } catch (e) {
    console.error('Failed to save printers:', e);
  }
}

export function getPrintHistory(): PrintHistory[] {
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    if (!data) {
      return INITIAL_HISTORY;
    }
    return JSON.parse(data);
  } catch {
    return INITIAL_HISTORY;
  }
}

export function savePrintHistory(history: PrintHistory[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (e) {
    console.error('Failed to save history:', e);
  }
}

export function addHistoryEntry(entry: Omit<PrintHistory, 'id'>): PrintHistory {
  const current = getPrintHistory();
  const newEntry: PrintHistory = {
    ...entry,
    id: Date.now(),
  };
  const updated = [newEntry, ...current];
  savePrintHistory(updated);
  return newEntry;
}

export function getAppSettings(): AppSettings {
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    if (!data) {
      saveAppSettings(DEFAULT_SETTINGS);
      return DEFAULT_SETTINGS;
    }
    return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveAppSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}

export function exportHistoryToCsv(history: PrintHistory[]): void {
  if (history.length === 0) return;
  const headers = ['ID', 'Printer Name', 'File Name', 'Paper Size', 'Copies', 'Color Mode', 'Orientation', 'Status', 'Date', 'Duration (ms)', 'Page Count'];
  const rows = history.map(h => [
    h.id,
    `"${h.printerName.replace(/"/g, '""')}"`,
    `"${h.fileName.replace(/"/g, '""')}"`,
    h.paperSize,
    h.copies,
    h.colorMode,
    h.orientation,
    h.status,
    new Date(h.date).toISOString(),
    h.durationMs,
    h.pageCount
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `USB_Print_History_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
