import { PrintSettings } from '../types';

export interface ReceiptItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}

export interface ThermalLine {
  type: 'HEADER' | 'SUBHEADER' | 'TEXT' | 'ROW' | 'BARCODE' | 'CUT' | 'SEPARATOR';
  text?: string;
  left?: string;
  right?: string;
  align?: 'left' | 'center' | 'right';
  bold?: boolean;
}

export function generateSampleReceiptLines(fileName: string, settings: PrintSettings): ThermalLine[] {
  return [
    { type: 'HEADER', text: 'USB PRINT MANAGER', align: 'center', bold: true },
    { type: 'SEPARATOR', text: '================================', align: 'center' },
    { type: 'TEXT', text: `FILE: ${fileName}`, align: 'left', bold: true },
    { type: 'ROW', left: 'Paper Size:', right: settings.paperSize },
    { type: 'ROW', left: 'Copies:', right: `${settings.copies}` },
    { type: 'ROW', left: 'Color Mode:', right: settings.colorMode },
    { type: 'ROW', left: 'Orientation:', right: settings.orientation },
    { type: 'TEXT', text: `DATE: ${new Date().toLocaleString()}`, align: 'left' },
    { type: 'SEPARATOR', text: '--------------------------------', align: 'center' },
    { type: 'ROW', left: 'USB Host Connection:', right: 'OK' },
    { type: 'ROW', left: 'Driver Protocol:', right: 'ESC/POS Direct' },
    { type: 'SEPARATOR', text: '================================', align: 'center' },
    { type: 'HEADER', text: 'PRINT COMPLETED LOCALLY', align: 'center', bold: true },
    { type: 'BARCODE', text: `*USB-${Date.now().toString().slice(-8)}*`, align: 'center' },
    { type: 'CUT' }
  ];
}

export function buildReceiptLines(
  storeName: string,
  ticketId: string,
  items: ReceiptItem[],
  footerMsg: string,
  paperWidthMm: number = 80
): ThermalLine[] {
  const lineCharLength = paperWidthMm === 58 ? 24 : 32;
  const separatorChar = '='.repeat(lineCharLength);
  const dashChar = '-'.repeat(lineCharLength);

  const lines: ThermalLine[] = [
    { type: 'HEADER', text: storeName.toUpperCase() || 'OFFLINE USB PRINT MANAGER', align: 'center', bold: true },
    { type: 'SUBHEADER', text: `TICKET: ${ticketId}`, align: 'center' },
    { type: 'SUBHEADER', text: `DATE: ${new Date().toLocaleString()}`, align: 'center' },
    { type: 'SEPARATOR', text: separatorChar, align: 'center' },
  ];

  let grandTotal = 0;
  items.forEach((item) => {
    const itemTotal = item.price * item.qty;
    grandTotal += itemTotal;
    lines.push({
      type: 'ROW',
      left: `${item.qty}x ${item.name}`,
      right: `$${itemTotal.toFixed(2)}`,
    });
  });

  lines.push({ type: 'SEPARATOR', text: dashChar, align: 'center' });
  lines.push({
    type: 'ROW',
    left: 'TOTAL AMOUNT:',
    right: `$${grandTotal.toFixed(2)}`,
    bold: true,
  });
  lines.push({ type: 'SEPARATOR', text: separatorChar, align: 'center' });

  if (footerMsg) {
    lines.push({ type: 'TEXT', text: footerMsg, align: 'center' });
  }

  lines.push({ type: 'BARCODE', text: `*${ticketId}*`, align: 'center' });
  lines.push({ type: 'CUT' });

  return lines;
}

export function generateEscPosBytes(lines: ThermalLine[]): Uint8Array {
  const bytes: number[] = [];

  // ESC @ (Initialize Printer)
  bytes.push(0x1B, 0x40);

  for (const line of lines) {
    if (line.type === 'CUT') {
      bytes.push(0x0A, 0x0A, 0x0A);
      // GS V 66 0 (Cut Paper Command)
      bytes.push(0x1D, 0x56, 0x42, 0x00);
      continue;
    }

    if (line.type === 'SEPARATOR' && line.text) {
      bytes.push(0x1B, 0x61, 1); // Center
      for (let i = 0; i < line.text.length; i++) {
        bytes.push(line.text.charCodeAt(i));
      }
      bytes.push(0x0A);
      continue;
    }

    // Alignment: ESC a n (0: Left, 1: Center, 2: Right)
    const alignVal = line.align === 'center' ? 1 : line.align === 'right' ? 2 : 0;
    bytes.push(0x1B, 0x61, alignVal);

    // Bold text: ESC E n
    if (line.bold) {
      bytes.push(0x1B, 0x45, 1);
    }

    if (line.type === 'ROW' && line.left && line.right) {
      const totalWidth = 32;
      const spaceNeeded = Math.max(1, totalWidth - line.left.length - line.right.length);
      const rowStr = line.left + ' '.repeat(spaceNeeded) + line.right;
      for (let i = 0; i < rowStr.length; i++) {
        bytes.push(rowStr.charCodeAt(i));
      }
      bytes.push(0x0A);
    } else if (line.text) {
      for (let i = 0; i < line.text.length; i++) {
        bytes.push(line.text.charCodeAt(i));
      }
      bytes.push(0x0A);
    }

    if (line.bold) {
      bytes.push(0x1B, 0x45, 0);
    }
  }

  return new Uint8Array(bytes);
}

export function drawEscPosThermalReceipt(
  canvas: HTMLCanvasElement,
  lines: ThermalLine[],
  paperWidthMm: number = 80
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const widthPx = paperWidthMm === 58 ? 260 : 360;
  const padding = 16;
  const lineHeight = 22;
  const totalHeight = padding * 2 + lines.length * lineHeight + 40;

  canvas.width = widthPx;
  canvas.height = totalHeight;

  // Crisp White background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, widthPx, totalHeight);

  // Outer border
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, widthPx - 4, totalHeight - 4);

  ctx.fillStyle = '#000000';
  ctx.font = '13px monospace';

  let y = padding + 16;

  for (const line of lines) {
    if (line.type === 'CUT') {
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(widthPx - padding, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('✂ --- CUT LINE --- ✂', widthPx / 2, y - 4);
      y += 24;
      continue;
    }

    ctx.fillStyle = '#000000';
    ctx.font = line.bold ? 'bold 13px monospace' : '13px monospace';

    if (line.type === 'BARCODE' && line.text) {
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`|||| || | |||| ||| |||`, widthPx / 2, y + 6);
      ctx.font = '11px monospace';
      ctx.fillText(line.text, widthPx / 2, y + 22);
      y += 32;
      ctx.textAlign = 'left';
      continue;
    }

    if (line.type === 'ROW' && line.left && line.right) {
      ctx.textAlign = 'left';
      ctx.fillText(line.left, padding, y);
      ctx.textAlign = 'right';
      ctx.fillText(line.right, widthPx - padding, y);
      y += lineHeight;
    } else if (line.text) {
      if (line.align === 'center') {
        ctx.textAlign = 'center';
        ctx.fillText(line.text, widthPx / 2, y);
      } else if (line.align === 'right') {
        ctx.textAlign = 'right';
        ctx.fillText(line.text, widthPx - padding, y);
      } else {
        ctx.textAlign = 'left';
        ctx.fillText(line.text, padding, y);
      }
      y += lineHeight;
    }
  }
}
