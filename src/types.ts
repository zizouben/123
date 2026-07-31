export interface Printer {
  id: string;
  name: string;
  manufacturer: string;
  vendorId: number;
  productId: number;
  serialNumber: string;
  connectionType: string;
  lastConnected: number;
  isDefault: boolean;
  isFavorite: boolean;
  notes: string;
  isConnected: boolean;
  driverType: 'ANDROID_PRINT' | 'SYSTEM_DRIVER' | 'RAW_USB';
  paperWidthMm: number;
}

export interface PrintHistory {
  id: number;
  printerId: string;
  printerName: string;
  fileName: string;
  filePath: string;
  fileSize?: string;
  paperSize: string;
  copies: number;
  colorMode: string;
  orientation: string;
  status: 'Waiting' | 'Printing' | 'Paused' | 'Completed' | 'Failed';
  date: number;
  durationMs: number;
  pageCount: number;
}

export type PaperSize = 'A4' | 'LETTER' | 'LEGAL' | 'A5' | 'EXECUTIVE';
export type Orientation = 'PORTRAIT' | 'LANDSCAPE';
export type ColorMode = 'COLOR' | 'GRAYSCALE' | 'BLACK_AND_WHITE';
export type DuplexMode = 'NONE' | 'LONG_EDGE' | 'SHORT_EDGE';

export interface PrintSettings {
  copies: number;
  paperSize: PaperSize;
  orientation: Orientation;
  colorMode: ColorMode;
  resolutionDpi: number;
  fitToPage: boolean;
  selectedPages: number[];
  marginMm: number;
  scale: number;
  duplex: DuplexMode;
}

export interface PrintJob {
  id: string;
  printer: Printer;
  fileName: string;
  fileUri: string;
  fileBlob?: Blob;
  settings: PrintSettings;
  status: 'Waiting' | 'Printing' | 'Paused' | 'Completed' | 'Failed';
  progress: number; // 0 to 100
  errorMessage?: string;
  startTime: number;
}

export interface PrinterStats {
  totalJobs: number;
  totalPagesPrinted: number;
  mostUsedPrinterName: string;
  estimatedInkUsedMl: number;
  completedJobs: number;
  failedJobs: number;
}

export interface AppSettings {
  themeMode: 'LIGHT' | 'DARK' | 'SYSTEM';
  autoReconnect: boolean;
  askBeforePrinting: boolean;
  autoSavePrinters: boolean;
  usbTimeoutMs: number;
  language: string;
}

export interface AndroidCodeFile {
  path: string;
  category: 'manifest' | 'gradle' | 'data' | 'domain' | 'presentation' | 'di' | 'utils' | 'test';
  content: string;
}
