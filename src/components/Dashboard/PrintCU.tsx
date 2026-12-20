import React, { useEffect, useState } from 'react';
import { Briefcase, Calculator, CheckCircle2, RotateCcw, Save, AlertCircle } from 'lucide-react';
import { Worker, PayrollEntry, UserProfile, CuYearlyData } from '../../types';
import { PrintActions } from './PrintActions';
import { exportCUPdf } from '../../utils/pdfExport';

interface PrintCUProps {
  selectedWorker: Worker;
  payroll: PayrollEntry[];
  selectedYear: number;
  profile: UserProfile;
  setView: (view: any) => void;
  logo: string;
  getAnnualTotals: (year: number) => any;
  cuYearlyData: CuYearlyData[];
  onSaveCuYearly: (params: {
    year: number;
    useManualContributions: boolean;
    manualTotalContributions: number;
    manualWorkerContributions: number;
  }) => Promise<boolean>;
}

function formatSavedDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function parseAmount(raw: string): number {
  const n = parseFloat(raw.replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? Number(n.toFixed(2)) : NaN;
}

export const PrintCU = ({
  selectedWorker,
  payroll,
  selectedYear,
  setView,
  logo,
  cuYearlyData,
  onSaveCuYearly
}: PrintCUProps) => {
  const [logoError, setLogoError] = useState(false);

  const yearData = payroll.filter(p => p.year === selectedYear);
  const totGross = Number(yearData.reduce((acc, p) => acc + p.grossPay, 0).toFixed(2));
  const totThirteenth = Number(yearData.reduce((acc, p) => acc + p.thirteenth, 0).toFixed(2));
  const totTfr = Number(yearData.reduce((acc, p) => acc + p.tfr, 0).toFixed(2));
  const autoTotalContributions = Number(
    yearData.reduce((acc, p) => acc + p.totalContributions, 0).toFixed(2)
  );
  const autoWorkerContributions = Number(
    yearData.reduce((acc, p) => acc + p.workerContributions, 0).toFixed(2)
  );

  const savedOverride = cuYearlyData.find(d => d.year === selectedYear);

  const [useManual, setUseManual] = useState<boolean>(savedOverride?.useManualContributions || false);
  const [manualTotalInput, setManualTotalInput] = useState<string>(
    savedOverride?.useManualContributions
      ? savedOverride.manualTotalContributions.toFixed(2)
      : autoTotalContributions.toFixed(2)
  );
  const [manualWorkerInput, setManualWorkerInput] = useState<string>(
    savedOverride?.useManualContributions
      ? savedOverride.manualWorkerContributions.toFixed(2)
      : autoWorkerContributions.toFixed(2)
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Sync local inputs when worker, year, or saved Firestore record changes
  useEffect(() => {
    const record = cuYearlyData.find(d => d.year === selectedYear);
    if (record && record.useManualContributions) {
      setUseManual(true);
      setManualTotalInput(record.manualTotalContributions.toFixed(2));
      setManualWorkerInput(record.manualWorkerContributions.toFixed(2));
    } else if (record) {
      setUseManual(false);
      setManualTotalInput(record.manualTotalContributions.toFixed(2));
      setManualWorkerInput(record.manualWorkerContributions.toFixed(2));
    } else {
      setUseManual(false);
      setManualTotalInput(autoTotalContributions.toFixed(2));
      setManualWorkerInput(autoWorkerContributions.toFixed(2));
    }
    setFeedback(null);
  }, [selectedWorker.id, selectedYear, savedOverride?.updatedAt, autoTotalContributions, autoWorkerContributions]);

  const parsedTotal = parseAmount(manualTotalInput);
  const parsedWorker = parseAmount(manualWorkerInput);
  const isManualValid =
    !Number.isNaN(parsedTotal) &&
    !Number.isNaN(parsedWorker) &&
    parsedWorker <= parsedTotal;

  const effectiveContributions =
    useManual && !Number.isNaN(parsedTotal) ? parsedTotal : autoTotalContributions;
  const effectiveWorkerContributions =
    useManual && !Number.isNaN(parsedWorker) ? parsedWorker : autoWorkerContributions;

  const hasUnsavedChanges = useManual
    ? !savedOverride?.useManualContributions ||
      Math.abs((savedOverride?.manualTotalContributions ?? -1) - (Number.isNaN(parsedTotal) ? -2 : parsedTotal)) > 0.001 ||
      Math.abs((savedOverride?.manualWorkerContributions ?? -1) - (Number.isNaN(parsedWorker) ? -2 : parsedWorker)) > 0.001
    : Boolean(savedOverride?.useManualContributions);

  const handleSaveManual = async () => {
    setFeedback(null);
    if (Number.isNaN(parsedTotal) || Number.isNaN(parsedWorker)) {
      setFeedback({ type: 'err', text: 'Inserisci importi numerici validi (non negativi).' });
      return;
    }
    if (parsedWorker > parsedTotal) {
      setFeedback({
        type: 'err',
        text: 'La quota a carico lavoratore non può superare i contributi totali versati.'
      });
      return;
    }
    setSaving(true);
    try {
      const ok = await onSaveCuYearly({
        year: selectedYear,
        useManualContributions: true,
        manualTotalContributions: parsedTotal,
        manualWorkerContributions: parsedWorker
      });
      if (ok) {
        setFeedback({ type: 'ok', text: `Contributi INPS ${selectedYear} salvati nello storico.` });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreAuto = async () => {
    setFeedback(null);
    setUseManual(false);
    setManualTotalInput(autoTotalContributions.toFixed(2));
    setManualWorkerInput(autoWorkerContributions.toFixed(2));
    if (savedOverride?.useManualContributions) {
      setSaving(true);
      try {
        const ok = await onSaveCuYearly({
          year: selectedYear,
          useManualContributions: false,
          manualTotalContributions: savedOverride.manualTotalContributions,
          manualWorkerContributions: savedOverride.manualWorkerContributions
        });
        if (ok) {
          setFeedback({ type: 'ok', text: 'Ripristinato il calcolo automatico dai cedolini.' });
        }
      } finally {
        setSaving(false);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto print-one-page print:max-w-none print:w-full">
      <button onClick={() => setView('worker')} className="text-zinc-400 hover:text-black mb-6 flex items-center gap-2 text-sm print:hidden">
        ← Torna al lavoratore
      </button>

      {/* Contributi INPS Mode & Manual Override Panel (hidden in print) */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-zinc-100 mb-6 print:hidden space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-sm font-medium flex items-center gap-2">
              <Calculator className="w-4 h-4 text-zinc-400" />
              Contributi INPS nella CU ({selectedYear})
            </h3>
            <p className="text-[11px] text-zinc-400 mt-1">
              Calcolo automatico dai cedolini: <strong>{autoTotalContributions.toFixed(2)}€</strong> totali
              {' '}(<strong>{autoWorkerContributions.toFixed(2)}€</strong> a carico lavoratore).
            </p>
          </div>

          <div className="flex bg-zinc-100 p-1 rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => { setUseManual(false); setFeedback(null); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                !useManual ? 'bg-white text-black shadow-sm' : 'text-zinc-500 hover:text-black'
              }`}
            >
              Automatico
            </button>
            <button
              type="button"
              onClick={() => {
                setUseManual(true);
                if (!savedOverride) {
                  setManualTotalInput(autoTotalContributions.toFixed(2));
                  setManualWorkerInput(autoWorkerContributions.toFixed(2));
                }
                setFeedback(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                useManual ? 'bg-white text-black shadow-sm' : 'text-zinc-500 hover:text-black'
              }`}
            >
              Manuale
            </button>
          </div>
        </div>

        {useManual && (
          <div className="bg-zinc-50 rounded-2xl p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-400 mb-1">
                  Contributi INPS Totali Versati (€)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={manualTotalInput}
                  onChange={(e) => { setManualTotalInput(e.target.value); setFeedback(null); }}
                  className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2.5 text-sm font-mono outline-none focus:ring-2 focus:ring-black"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-400 mb-1">
                  di cui a carico Lavoratore (€)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={manualWorkerInput}
                  onChange={(e) => { setManualWorkerInput(e.target.value); setFeedback(null); }}
                  className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2.5 text-sm font-mono outline-none focus:ring-2 focus:ring-black"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-[11px] text-zinc-500">
                {savedOverride?.useManualContributions && !hasUnsavedChanges ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Salvato nello storico ({formatSavedDate(savedOverride.updatedAt)})
                  </span>
                ) : hasUnsavedChanges ? (
                  <span className="text-amber-700 font-medium">
                    Valori applicati all&apos;anteprima — premi &quot;Salva nello storico&quot; per memorizzarli.
                  </span>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRestoreAuto}
                  disabled={saving}
                  className="px-4 py-2.5 rounded-xl text-xs font-medium bg-white border border-zinc-200 text-zinc-600 hover:text-black hover:bg-zinc-100 transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Ripristina automatico
                </button>
                <button
                  type="button"
                  onClick={handleSaveManual}
                  disabled={saving || !isManualValid}
                  className="px-4 py-2.5 rounded-xl text-xs font-medium bg-black text-white hover:bg-zinc-800 transition-colors inline-flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? 'Salvataggio...' : 'Salva nello storico'}
                </button>
              </div>
            </div>
          </div>
        )}

        {!useManual && savedOverride?.useManualContributions && (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50 text-amber-800 px-4 py-3 rounded-2xl text-xs">
            <span>
              In questo momento stai vedendo il calcolo automatico. Nello storico per il {selectedYear} risultano salvati contributi manuali ({savedOverride.manualTotalContributions.toFixed(2)}€ / {savedOverride.manualWorkerContributions.toFixed(2)}€).
            </span>
            <button
              type="button"
              onClick={handleRestoreAuto}
              disabled={saving}
              className="underline font-medium hover:text-amber-950"
            >
              Passa definitivamente ad automatico
            </button>
          </div>
        )}

        {feedback && (
          <div
            className={`flex items-center gap-2 text-xs px-4 py-3 rounded-xl ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-red-50 text-red-600'
            }`}
          >
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            {feedback.text}
          </div>
        )}
      </div>

      <div className="bg-white p-12 rounded-3xl shadow-sm border border-zinc-100 print:shadow-none print:border-none print:p-0 print-container">
        <div className="flex justify-between items-start mb-8 print:mb-6">
          <div className="flex items-center gap-4">
            {logo && !logoError ? (
              <img 
                src={logo} 
                alt="Logo" 
                className="h-12 w-auto object-contain" 
                onError={() => setLogoError(true)}
              />
            ) : (
              <div className="h-12 w-12 bg-zinc-50 rounded-xl flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-zinc-400" />
              </div>
            )}
            <div>
              <h2 className="text-2xl font-bold mb-2">Dichiarazione Sostitutiva</h2>
              <p className="text-zinc-500 uppercase tracking-widest text-[10px] font-bold">Certificazione Unica — Anno {selectedYear}</p>
            </div>
          </div>
          <PrintActions
            onDownloadPdf={() =>
              exportCUPdf({
                worker: selectedWorker,
                payroll,
                year: selectedYear,
                logo,
                totalContributionsOverride: effectiveContributions,
                workerContributionsOverride: effectiveWorkerContributions
              })
            }
          />
        </div>

        <div className="grid grid-cols-2 gap-12 mb-8 pb-8 border-b border-zinc-100 print:mb-6 print:pb-6 print:gap-8">
          <div className="space-y-4 print:space-y-2">
            <h3 className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">Datore di Lavoro</h3>
            <div className="text-sm">
              <p className="font-bold text-lg">{selectedWorker.employerName} {selectedWorker.employerSurname}</p>
              <p className="text-zinc-500 font-mono mt-1">{selectedWorker.employerCf}</p>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">Lavoratore</h3>
            <div className="text-sm">
              <p className="font-bold text-lg">{selectedWorker.name} {selectedWorker.surname}</p>
              <p className="text-zinc-500 font-mono mt-1">{selectedWorker.cf}</p>
              <p className="text-zinc-400 mt-1">Nr. Rapporto: {selectedWorker.relationshipNumber}</p>
            </div>
          </div>
        </div>

        <div className="space-y-8 print:space-y-4">
          <div className="bg-zinc-50 rounded-3xl p-8 print:p-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-4 print:mb-2">Riepilogo Competenze Annuali</h3>
            <div className="space-y-4 print:space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-zinc-500">Retribuzione Lorda Totale</span>
                <span className="font-medium">{(totGross + totThirteenth).toFixed(2)}€</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-zinc-500">di cui Tredicesima</span>
                <span className="font-medium">{totThirteenth.toFixed(2)}€</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-zinc-500">Contributi INPS Totali Versati</span>
                <span className="font-medium">{effectiveContributions.toFixed(2)}€</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-zinc-500">di cui a carico Lavoratore</span>
                <span className="font-medium">{effectiveWorkerContributions.toFixed(2)}€</span>
              </div>
              <div className="pt-4 mt-4 border-t border-zinc-200 flex justify-between items-center">
                <span className="text-lg font-bold">Netto Annuale Corrisposto</span>
                <span className="text-2xl font-bold">
                  {(totGross + totThirteenth - effectiveWorkerContributions).toFixed(2)}€
                </span>
              </div>
            </div>
          </div>

          <div className="bg-zinc-50 rounded-3xl p-8 print:p-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-4 print:mb-2">Trattamento di Fine Rapporto (TFR)</h3>
            <div className="space-y-4 print:space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-zinc-500">Quota TFR maturata nell&apos;anno</span>
                <span className="font-medium">{totTfr.toFixed(2)}€</span>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-zinc-400 leading-relaxed italic">
            La presente dichiarazione, rilasciata ai sensi dell&apos;art. 33, comma 4 del CCNL Lavoro Domestico, 
            attesta le somme corrisposte nell&apos;anno solare indicato e i contributi versati all&apos;INPS. 
            Tali somme devono essere indicate dal lavoratore nella propria dichiarazione dei redditi.
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-24 text-center print:mt-8 print:gap-12">
          <div className="border-t border-zinc-200 pt-4 print:pt-2">
            <p className="text-[10px] uppercase tracking-widest text-zinc-400 mb-8 print:mb-4">Firma del Datore</p>
          </div>
          <div className="border-t border-zinc-200 pt-4 print:pt-2">
            <p className="text-[10px] uppercase tracking-widest text-zinc-400 mb-8 print:mb-4">Firma del Lavoratore</p>
          </div>
        </div>
      </div>
    </div>
  );
};
