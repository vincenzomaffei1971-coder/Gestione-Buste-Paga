import React, { useState } from 'react';
import { Briefcase } from 'lucide-react';
import { Worker, PayrollEntry, UserProfile } from '../../types';
import { PrintActions } from './PrintActions';
import { exportThirteenthPdf } from '../../utils/pdfExport';

interface PrintThirteenthProps {
  selectedWorker: Worker;
  payroll: PayrollEntry[];
  selectedYear: number;
  profile: UserProfile;
  setView: (view: any) => void;
  logo: string;
}

export const PrintThirteenth = ({
  selectedWorker,
  payroll,
  selectedYear,
  setView,
  logo
}: PrintThirteenthProps) => {
  const [logoError, setLogoError] = useState(false);
  const [isAdvance, setIsAdvance] = useState(false);
  const [advanceInput, setAdvanceInput] = useState<string>('');

  const yearAccrued = Number(
    payroll
      .filter((p) => p.year === selectedYear)
      .reduce((acc, p) => acc + (p.thirteenth || 0), 0)
      .toFixed(2)
  );

  const parsedAdvance = parseFloat(advanceInput.replace(',', '.'));
  const advanceAmount =
    Number.isFinite(parsedAdvance) && parsedAdvance > 0 ? Number(parsedAdvance.toFixed(2)) : 0;
  const remaining = Number(Math.max(0, yearAccrued - advanceAmount).toFixed(2));

  return (
    <div className="max-w-4xl mx-auto print-one-page print:max-w-none print:w-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 print:hidden">
        <button
          onClick={() => setView('worker')}
          className="text-zinc-400 hover:text-black flex items-center gap-2 text-sm"
        >
          ← Torna al lavoratore
        </button>

        <div className="flex flex-wrap items-center gap-3 bg-white px-4 py-2.5 rounded-2xl border border-zinc-100 shadow-sm">
          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isAdvance}
              onChange={(e) => {
                setIsAdvance(e.target.checked);
                if (!e.target.checked) setAdvanceInput('');
              }}
              className="w-4 h-4 rounded border-zinc-300 text-black focus:ring-black"
            />
            Si tratta di un anticipo
          </label>
          {isAdvance && (
            <div className="flex items-center gap-2 pl-2 border-l border-zinc-200">
              <label className="text-[10px] uppercase tracking-widest text-zinc-400">
                Importo (€)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={advanceInput}
                onChange={(e) => setAdvanceInput(e.target.value)}
                placeholder="0.00"
                className="w-24 bg-zinc-50 border border-zinc-200 rounded-lg px-2 py-1 text-xs font-mono outline-none focus:ring-1 focus:ring-black"
              />
            </div>
          )}
        </div>
      </div>

      <div className="bg-white p-12 rounded-3xl shadow-sm border border-zinc-100 print:shadow-none print:border-none print:p-0 print-container">
        <div className="flex justify-between items-start gap-4 mb-8 print:mb-6">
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
              <h2 className="text-2xl font-bold mb-2">
                {isAdvance ? 'Prospetto Anticipo Tredicesima' : 'Prospetto Tredicesima'}
              </h2>
              <p className="text-zinc-500 uppercase tracking-widest text-[10px] font-bold">
                Anno {selectedYear}
              </p>
            </div>
          </div>
          <PrintActions
            onDownloadPdf={() =>
              exportThirteenthPdf({
                worker: selectedWorker,
                year: selectedYear,
                yearAccrued,
                isAdvance,
                advanceAmount,
                logo
              })
            }
          />
        </div>

        <div className="grid grid-cols-2 gap-12 mb-8 pb-8 border-b border-zinc-100 print:mb-6 print:pb-6 print:gap-8">
          <div className="space-y-4 print:space-y-2">
            <h3 className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">
              Datore di Lavoro
            </h3>
            <div className="text-sm">
              <p className="font-bold text-lg">
                {selectedWorker.employerName} {selectedWorker.employerSurname}
              </p>
              <p className="text-zinc-500 font-mono mt-1">{selectedWorker.employerCf}</p>
            </div>
          </div>
          <div className="space-y-4 print:space-y-2">
            <h3 className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">
              Lavoratore
            </h3>
            <div className="text-sm">
              <p className="font-bold text-lg">
                {selectedWorker.name} {selectedWorker.surname}
              </p>
              <p className="text-zinc-500 font-mono mt-1">{selectedWorker.cf}</p>
              <p className="text-zinc-400 mt-1">
                Nr. Rapporto: {selectedWorker.relationshipNumber}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-8 print:space-y-4">
          {isAdvance ? (
            <div className="bg-zinc-50 rounded-3xl p-8 print:p-4">
              <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-4 print:mb-2">
                Dettaglio Anticipo Tredicesima Mensilità
              </h3>
              <div className="space-y-4 print:space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-500">Tredicesima dovuta ({selectedYear})</span>
                  <span className="font-medium">{yearAccrued.toFixed(2)}€</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-500">Anticipo corrisposto</span>
                  <span className="font-medium text-emerald-600">
                    -{advanceAmount.toFixed(2)}€
                  </span>
                </div>
                <div className="pt-4 mt-4 border-t border-zinc-200 flex justify-between items-center">
                  <span className="text-lg font-bold">Residuo Tredicesima Dovuto</span>
                  <span className="text-2xl font-bold">{remaining.toFixed(2)}€</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-zinc-50 rounded-3xl p-8 print:p-5 flex justify-between items-center">
              <div>
                <span className="text-lg font-bold block">
                  Tredicesima dovuta ({selectedYear})
                </span>
                <span className="text-[10px] uppercase tracking-widest text-zinc-400">
                  Importo annuale maturato
                </span>
              </div>
              <span className="text-2xl font-bold">{yearAccrued.toFixed(2)}€</span>
            </div>
          )}

          <div className="text-[10px] text-zinc-400 leading-relaxed italic">
            {isAdvance
              ? `Il presente prospetto attesta la corresponsione di un anticipo pari a ${advanceAmount.toFixed(2)}€ sulla tredicesima mensilità dovuta per l'anno ${selectedYear}, ai sensi dell'art. 39 del CCNL Lavoro Domestico.`
              : `Il presente prospetto riporta la quota dovuta della tredicesima mensilità per l'anno ${selectedYear}, ai sensi dell'art. 39 del CCNL Lavoro Domestico.`}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-24 text-center print:mt-8 print:gap-12">
          <div className="border-t border-zinc-200 pt-4 print:pt-2">
            <p className="text-[10px] uppercase tracking-widest text-zinc-400 mb-8 print:mb-4">
              Firma del Datore
            </p>
          </div>
          <div className="border-t border-zinc-200 pt-4 print:pt-2">
            <p className="text-[10px] uppercase tracking-widest text-zinc-400 mb-8 print:mb-4">
              {isAdvance ? 'Firma per Ricevuta del Lavoratore' : 'Firma del Lavoratore'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
