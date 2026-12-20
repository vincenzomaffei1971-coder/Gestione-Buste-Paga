import React, { useMemo, useState } from 'react';
import { Briefcase } from 'lucide-react';
import { Worker, PayrollEntry, TfrPayment, TfrYearlyData } from '../../types';
import { getMonthYearIndex, isEntryTfrPaid } from './TfrModule';
import { PrintActions } from './PrintActions';
import { exportTfrUnpaidPdf } from '../../utils/pdfExport';

interface PrintTfrUnpaidProps {
  selectedWorker: Worker;
  payroll: PayrollEntry[];
  tfrPayments: TfrPayment[];
  tfrYearlyData: TfrYearlyData[];
  setView: (view: any) => void;
  logo: string;
}

export const PrintTfrUnpaid = ({
  selectedWorker,
  payroll,
  tfrPayments,
  tfrYearlyData,
  setView,
  logo
}: PrintTfrUnpaidProps) => {
  const [logoError, setLogoError] = useState(false);

  const unpaidEntries = useMemo(() => {
    return [...payroll]
      .filter((entry) => !isEntryTfrPaid(entry, tfrPayments, tfrYearlyData))
      .sort((a, b) => getMonthYearIndex(a.year, a.month) - getMonthYearIndex(b.year, b.month));
  }, [payroll, tfrPayments, tfrYearlyData]);

  const totalUnpaid = useMemo(() => {
    return unpaidEntries.reduce((acc, entry) => acc + (entry.tfr || 0), 0);
  }, [unpaidEntries]);

  const todayFormatted = new Date().toLocaleDateString('it-IT');

  return (
    <div className="max-w-4xl mx-auto print-one-page print:max-w-none print:w-full">
      <button
        onClick={() => setView('worker')}
        className="text-zinc-400 hover:text-black mb-6 flex items-center gap-2 text-sm print:hidden"
      >
        ← Torna al lavoratore
      </button>

      <div className="bg-white p-10 rounded-3xl shadow-sm border border-zinc-100 print:shadow-none print:border-none print:p-0 print-container">
        <div className="flex justify-between items-start mb-6 print:mb-4">
          <div className="flex items-center gap-4">
            {logo && !logoError ? (
              <img
                src={logo}
                alt="Logo"
                className="h-12 w-auto object-contain print:h-10"
                onError={() => setLogoError(true)}
              />
            ) : (
              <div className="h-12 w-12 bg-zinc-50 rounded-xl flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-zinc-400" />
              </div>
            )}
            <div>
              <h2 className="text-2xl font-bold mb-1 print:text-xl">Prospetto TFR Non Pagati</h2>
              <p className="text-zinc-500 uppercase tracking-widest text-[10px] font-bold">
                Situazione al {todayFormatted}
              </p>
            </div>
          </div>
          <PrintActions
            onDownloadPdf={() =>
              exportTfrUnpaidPdf({
                worker: selectedWorker,
                unpaidEntries,
                logo
              })
            }
          />
        </div>

        <div className="grid grid-cols-2 gap-8 mb-6 pb-6 border-b border-zinc-100 print:mb-4 print:pb-4 print:gap-6">
          <div className="space-y-2 print:space-y-1">
            <h3 className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">Datore di Lavoro</h3>
            <div className="text-sm print:text-xs">
              <p className="font-bold text-base print:text-sm">
                {selectedWorker.employerName} {selectedWorker.employerSurname}
              </p>
              <p className="text-zinc-500 font-mono">{selectedWorker.employerCf}</p>
            </div>
          </div>
          <div className="space-y-2 print:space-y-1">
            <h3 className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">Lavoratore</h3>
            <div className="text-sm print:text-xs">
              <p className="font-bold text-base print:text-sm">
                {selectedWorker.name} {selectedWorker.surname}
              </p>
              <p className="text-zinc-500 font-mono">{selectedWorker.cf}</p>
              <p className="text-zinc-400">Nr. Rapporto: {selectedWorker.relationshipNumber}</p>
            </div>
          </div>
        </div>

        {unpaidEntries.length === 0 ? (
          <div className="bg-zinc-50 rounded-2xl p-8 text-center text-sm text-zinc-500 mb-6">
            Nessuna quota TFR non pagata risulta presente per questo lavoratore.
          </div>
        ) : (
          <div className="mb-6 print:mb-4">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200">
                  <th className="py-2 text-[10px] uppercase tracking-widest text-zinc-400 font-bold">
                    Periodo
                  </th>
                  <th className="py-2 text-[10px] uppercase tracking-widest text-zinc-400 font-bold text-right">
                    Ore
                  </th>
                  <th className="py-2 text-[10px] uppercase tracking-widest text-zinc-400 font-bold text-right">
                    Retribuzione Lorda
                  </th>
                  <th className="py-2 text-[10px] uppercase tracking-widest text-zinc-400 font-bold text-right">
                    Quota TFR
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {unpaidEntries.map((entry) => (
                  <tr key={entry.id} className="text-xs print:text-[10px]">
                    <td className="py-1.5 font-medium">
                      {entry.month} {entry.year}
                    </td>
                    <td className="py-1.5 text-right font-mono text-zinc-600">
                      {entry.hoursWorked}h
                    </td>
                    <td className="py-1.5 text-right font-mono text-zinc-600">
                      {entry.grossPay.toFixed(2)}€
                    </td>
                    <td className="py-1.5 text-right font-mono font-bold">
                      {entry.tfr.toFixed(2)}€
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="bg-zinc-50 rounded-2xl p-5 print:p-3 flex justify-between items-center mb-6 print:mb-4">
          <div>
            <span className="text-sm font-bold block">Totale TFR Non Pagato</span>
            <span className="text-[10px] text-zinc-400 uppercase tracking-widest">
              {unpaidEntries.length} {unpaidEntries.length === 1 ? 'mensilità inclusa' : 'mensilità incluse'}
            </span>
          </div>
          <span className="text-2xl font-bold print:text-xl">{totalUnpaid.toFixed(2)}€</span>
        </div>

        <div className="text-[10px] text-zinc-400 leading-relaxed italic mb-8 print:mb-4">
          Il presente prospetto riepiloga esclusivamente le quote di Trattamento di Fine Rapporto (TFR)
          maturate e non ancora registrate come liquidate nei pagamenti del lavoratore.
        </div>

        <div className="mt-8 grid grid-cols-2 gap-16 text-center print:mt-6 print:gap-12">
          <div className="border-t border-zinc-200 pt-3 print:pt-2">
            <p className="text-[10px] uppercase tracking-widest text-zinc-400 mb-6 print:mb-3">
              Firma del Datore
            </p>
          </div>
          <div className="border-t border-zinc-200 pt-3 print:pt-2">
            <p className="text-[10px] uppercase tracking-widest text-zinc-400 mb-6 print:mb-3">
              Firma del Lavoratore
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
