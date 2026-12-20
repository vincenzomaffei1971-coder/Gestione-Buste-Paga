import React, { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { triggerBrowserPrint } from '../../utils/pdfExport';

interface PrintActionsProps {
  onDownloadPdf: () => Promise<void>;
}

export const PrintActions = ({ onDownloadPdf }: PrintActionsProps) => {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await onDownloadPdf();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-1.5 print:hidden">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleDownload}
          disabled={downloading}
          className="bg-zinc-100 text-black px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2 hover:bg-zinc-200 transition-colors disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          {downloading ? 'Creazione PDF...' : 'Scarica PDF'}
        </button>
        <button
          type="button"
          onClick={triggerBrowserPrint}
          className="bg-black text-white px-6 py-3 rounded-xl text-sm font-medium flex items-center gap-2 hover:bg-zinc-800 transition-colors"
        >
          <Printer className="w-4 h-4" />
          Stampa
        </button>
      </div>
      <span className="text-[10px] text-zinc-400">
        Nell&apos;anteprima incorporata usa Scarica PDF se Stampa non si apre.
      </span>
    </div>
  );
};
