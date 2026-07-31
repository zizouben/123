import { PrintSettings, PaperSize } from '../types';

export interface DocumentTableRow {
  id: string;
  description: string;
  category: string;
  qty: number;
  unitPrice: number;
}

export interface DocumentData {
  title: string;
  subtitle: string;
  documentNumber: string;
  date: string;
  author: string;
  companyName: string;
  recipientName: string;
  recipientCompany: string;
  bodyText: string;
  tableRows: DocumentTableRow[];
  footerNote: string;
}

export const SAMPLE_DOCUMENT_TEMPLATES: Record<string, DocumentData> = {
  BUSINESS_LETTER: {
    title: 'OFFICIAL BUSINESS CORRESPONDENCE',
    subtitle: 'Confidential Executive Summary & Report',
    documentNumber: 'DOC-2026-8812',
    date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    author: 'Operations Director',
    companyName: 'Acme Enterprise Systems Solutions',
    recipientName: 'Valued Client / Department Head',
    recipientCompany: 'Global Logistics Group',
    bodyText:
      'We are pleased to present the quarterly progress summary for your hardware infrastructure deployment. All connected regular USB printers have been verified for offline operation, rendering documents directly via native system print adapters.\n\nKey System Highlights:\n1. 100% Offline Local Processing — Zero cloud dependencies or external network requirements.\n2. Native Android Print Framework Integration (API 26+) for high-resolution document output.\n3. Direct USB Host (OTG) pipeline with full paper size support (A4, Letter, Legal, A5).',
    tableRows: [
      { id: '1', description: 'Regular USB Document Printer Setup', category: 'Hardware', qty: 2, unitPrice: 249.0 },
      { id: '2', description: 'Local OTG Direct Cable Adapter Kit', category: 'Accessories', qty: 4, unitPrice: 15.5 },
      { id: '3', description: 'Offline System Driver Integration & Validation', category: 'Service', qty: 1, unitPrice: 150.0 },
    ],
    footerNote: 'This document was printed directly to a regular office printer via local USB Host API.',
  },
  INVOICE: {
    title: 'OFFICIAL TAX INVOICE',
    subtitle: 'Original Copy for Accounting & Records',
    documentNumber: 'INV-2026-9041',
    date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    author: 'Billing Department',
    companyName: 'Apex Document & Print Hardware Co.',
    recipientName: 'Accounts Payable Manager',
    recipientCompany: 'Horizon Distribution Services',
    bodyText:
      'Thank you for your business. Please find itemized details below for regular desktop document printer hardware and local maintenance services rendered.',
    tableRows: [
      { id: '1', description: 'HP LaserJet Pro Office Printer (A4/Letter)', category: 'Printer Unit', qty: 1, unitPrice: 389.99 },
      { id: '2', description: 'High Capacity Black Toner Cartridge', category: 'Consumable', qty: 2, unitPrice: 79.5 },
      { id: '3', description: 'Heavy Duty A4 Multipurpose Paper (500 Sheets)', category: 'Media', qty: 5, unitPrice: 8.99 },
    ],
    footerNote: 'Payment Due Within 30 Days. Printed via local USB OTG Document Workstation.',
  },
  TEST_PAGE: {
    title: 'REGULAR PRINTER HARDWARE DIAGNOSTIC TEST PAGE',
    subtitle: 'Full Page Alignment, Resolution & Color Verification',
    documentNumber: 'TEST-PAGE-001',
    date: new Date().toLocaleString(),
    author: 'USB Print Manager Diagnostic System',
    companyName: 'Android USB Host Print Subsystem',
    recipientName: 'System Administrator / Operator',
    recipientCompany: 'Local Hardware Workstation',
    bodyText:
      'If you can read this document clearly, your regular USB printer (HP, Canon, Epson, Brother) is correctly connected, configured, and communicating over the direct USB OTG bus.\n\nVerification Checklist:\n[  ] Page Margins: 10mm top, bottom, left, right\n[  ] Font Rendering: Clean 12pt & 16pt serif / sans-serif text\n[  ] Line Grid: Crisp horizontal & vertical alignment rules\n[  ] Grayscale / Color Gradient: Smooth transition across spectrum',
    tableRows: [
      { id: '1', description: 'USB Endpoint Bulk Out Read/Write', category: 'USB Core', qty: 1, unitPrice: 0.0 },
      { id: '2', description: 'Android PrintDocumentAdapter Handshake', category: 'Framework', qty: 1, unitPrice: 0.0 },
      { id: '3', description: 'Paper Tray Feed & Roller Test (A4/Letter)', category: 'Mechanics', qty: 1, unitPrice: 0.0 },
    ],
    footerNote: 'SUCCESSFUL HARDWARE TEST PAGE — NO CLOUD CONNECTION WAS USED.',
  },
};

/**
 * Draws a clean, realistic standard paper sheet (A4, Letter, Legal, A5) onto an HTML5 canvas
 */
export function drawDocumentSheet(
  canvas: HTMLCanvasElement,
  doc: DocumentData,
  settings: PrintSettings
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Aspect Ratios for standard paper sizes (in px at preview scale)
  let widthPx = 595; // A4 standard width
  let heightPx = 842; // A4 standard height

  if (settings.paperSize === 'LETTER') {
    widthPx = 612;
    heightPx = 792;
  } else if (settings.paperSize === 'LEGAL') {
    widthPx = 612;
    heightPx = 1008;
  } else if (settings.paperSize === 'A5') {
    widthPx = 420;
    heightPx = 595;
  } else if (settings.paperSize === 'EXECUTIVE') {
    widthPx = 522;
    heightPx = 756;
  }

  // Swap if Landscape
  if (settings.orientation === 'LANDSCAPE') {
    const temp = widthPx;
    widthPx = heightPx;
    heightPx = temp;
  }

  canvas.width = widthPx;
  canvas.height = heightPx;

  // Crisp White Paper Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, widthPx, heightPx);

  // Outer Page Border
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, widthPx - 4, heightPx - 4);

  const marginPx = Math.max(20, settings.marginMm * 3.78 || 32);

  // Draw Margin Guidelines (Dashed line)
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.strokeRect(marginPx, marginPx, widthPx - marginPx * 2, heightPx - marginPx * 2);
  ctx.setLineDash([]);

  let y = marginPx + 24;
  const contentWidth = widthPx - marginPx * 2;

  // Header Banner / Logo Box
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(marginPx, y, contentWidth, 48);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(doc.companyName.toUpperCase(), marginPx + 16, y + 28);

  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(doc.date, marginPx + contentWidth - 16, y + 28);

  y += 64;

  // Document Title & Subtitle
  ctx.fillStyle = '#0F172A';
  ctx.font = 'black 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(doc.title, marginPx, y);
  y += 20;

  ctx.fillStyle = '#64748B';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(doc.subtitle, marginPx, y);
  ctx.fillText(`NO: ${doc.documentNumber}`, marginPx + contentWidth - 140, y);
  y += 28;

  // Divider Line
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(marginPx, y);
  ctx.lineTo(marginPx + contentWidth, y);
  ctx.stroke();
  y += 24;

  // Recipient Meta Box
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1;
  ctx.fillRect(marginPx, y, contentWidth, 42);
  ctx.strokeRect(marginPx, y, contentWidth, 42);

  ctx.fillStyle = '#334155';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText(`TO: ${doc.recipientName} (${doc.recipientCompany})`, marginPx + 12, y + 18);
  ctx.fillText(`FROM: ${doc.author} (${doc.companyName})`, marginPx + 12, y + 32);
  y += 56;

  // Body Text Paragraphs
  ctx.fillStyle = '#1E293B';
  ctx.font = '12px sans-serif';

  const paragraphs = doc.bodyText.split('\n');
  for (const para of paragraphs) {
    if (!para.trim()) {
      y += 10;
      continue;
    }
    const words = para.split(' ');
    let currentLine = '';
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > contentWidth) {
        ctx.fillText(currentLine, marginPx, y);
        y += 18;
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) {
      ctx.fillText(currentLine, marginPx, y);
      y += 18;
    }
    y += 6;
  }

  y += 16;

  // Items Table (If any)
  if (doc.tableRows && doc.tableRows.length > 0) {
    // Table Header
    ctx.fillStyle = '#FFE600';
    ctx.fillRect(marginPx, y, contentWidth, 26);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.strokeRect(marginPx, y, contentWidth, 26);

    ctx.fillStyle = '#000000';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('DESCRIPTION', marginPx + 10, y + 17);
    ctx.fillText('CATEGORY', marginPx + contentWidth * 0.5, y + 17);
    ctx.fillText('QTY', marginPx + contentWidth * 0.75, y + 17);
    ctx.fillText('AMOUNT', marginPx + contentWidth * 0.88, y + 17);
    y += 26;

    let subtotal = 0;
    for (const row of doc.tableRows) {
      const rowTotal = row.qty * row.unitPrice;
      subtotal += rowTotal;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(marginPx, y, contentWidth, 24);
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1;
      ctx.strokeRect(marginPx, y, contentWidth, 24);

      ctx.fillStyle = '#0F172A';
      ctx.font = '11px sans-serif';
      ctx.fillText(row.description, marginPx + 10, y + 16);
      ctx.fillText(row.category, marginPx + contentWidth * 0.5, y + 16);
      ctx.fillText(`${row.qty}`, marginPx + contentWidth * 0.75, y + 16);
      ctx.fillText(`$${rowTotal.toFixed(2)}`, marginPx + contentWidth * 0.88, y + 16);
      y += 24;
    }

    // Table Total Row
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(marginPx, y, contentWidth, 26);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.strokeRect(marginPx, y, contentWidth, 26);

    ctx.fillStyle = '#000000';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('TOTAL DOCUMENT AMOUNT:', marginPx + 10, y + 17);
    ctx.fillText(`$${subtotal.toFixed(2)}`, marginPx + contentWidth * 0.88, y + 17);
    y += 38;
  }

  // Footer & Verification Stamp at bottom of page
  const footerY = heightPx - marginPx - 40;

  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(marginPx, footerY);
  ctx.lineTo(marginPx + contentWidth, footerY);
  ctx.stroke();

  ctx.fillStyle = '#64748B';
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(doc.footerNote || 'OFFLINE USB DOCUMENT PRINT MANAGER — REGULAR PRINTER ENGINE', marginPx, footerY + 16);
  ctx.fillText(`Paper: ${settings.paperSize} • Mode: ${settings.colorMode} • Duplex: ${settings.duplex}`, marginPx, footerY + 30);

  // Digital Verification Stamp
  ctx.fillStyle = '#00FF9D';
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2;
  ctx.fillRect(marginPx + contentWidth - 180, footerY + 6, 180, 26);
  ctx.strokeRect(marginPx + contentWidth - 180, footerY + 6, 180, 26);

  ctx.fillStyle = '#000000';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('✓ VERIFIED USB PRINT', marginPx + contentWidth - 90, footerY + 22);
}
