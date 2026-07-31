import React, { useEffect, useRef, useState } from 'react';
import { PrintSettings } from '../types';
import { ZoomIn, ZoomOut, RotateCw, FileText } from 'lucide-react';
import { DocumentData, drawDocumentSheet } from '../utils/documentPrinter';

interface PdfPreviewProps {
  fileName: string;
  documentData: DocumentData;
  settings: PrintSettings;
}

export const PdfPreview: React.FC<PdfPreviewProps> = ({
  fileName,
  documentData,
  settings,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    if (!canvasRef.current) return;
    drawDocumentSheet(canvasRef.current, documentData, settings);
  }, [documentData, settings]);

  return (
    <div className="bg-slate-100 dark:bg-slate-900 border-2 border-black p-4 shadow-[4px_4px_0_0_#000]">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 text-xs font-mono font-bold">
        <div className="flex items-center gap-2 text-black dark:text-white uppercase">
          <FileText className="w-4 h-4 text-blue-500" />
          <span>Sheet Preview: {settings.paperSize} ({settings.orientation})</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom(Math.max(50, zoom - 10))}
            className="p-1.5 bg-white dark:bg-slate-800 border-2 border-black text-black dark:text-white hover:bg-slate-50 shadow-[1px_1px_0_0_#000]"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-black dark:text-white font-mono text-xs w-12 text-center">{zoom}%</span>
          <button
            onClick={() => setZoom(Math.min(200, zoom + 10))}
            className="p-1.5 bg-white dark:bg-slate-800 border-2 border-black text-black dark:text-white hover:bg-slate-50 shadow-[1px_1px_0_0_#000]"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setRotation((r) => (r + 90) % 360)}
            className="p-1.5 bg-white dark:bg-slate-800 border-2 border-black text-black dark:text-white hover:bg-slate-50 shadow-[1px_1px_0_0_#000]"
            title="Rotate Page"
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Canvas Viewport */}
      <div className="relative overflow-auto max-h-[440px] flex items-center justify-center bg-slate-300 dark:bg-slate-950 p-4 border-2 border-black">
        <div
          style={{
            transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
            transformOrigin: 'center center',
            transition: 'transform 0.2s ease-out'
          }}
          className="shadow-[6px_6px_0_0_#000] border-2 border-black bg-white"
        >
          <canvas ref={canvasRef} className="block max-w-full" />
        </div>
      </div>
    </div>
  );
};
