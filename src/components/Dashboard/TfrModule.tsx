import React, { useMemo, useState } from 'react';
import {
  Calculator,
  Calendar,
  FileCheck2,
  Printer,
  Trash2,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import {
  MONTHS,
  YEARS,
  PayrollEntry,
  TfrPayment,
  TfrYearlyData,
  Worker
} from '../../types';

export function getMonthYearIndex(year: number, month: string): number {
  const idx = MONTHS.indexOf(month);
  return year * 12 + (idx >= 0 ? idx : 0);
}

export function formatItalianDate(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function isEntryInPayment(entry: PayrollEntry, payment: TfrPayment): boolean {
  const entryIdx = getMonthYearIndex(entry.year, entry.month);
  const startIdx = getMonthYearIndex(payment.startYear, payment.startMonth);
  const endIdx = getMonthYearIndex(payment.endYear, payment.endMonth);
  return entryIdx >= startIdx && entryIdx <= endIdx;
}

export function isEntryTfrPaid(
  entry: PayrollEntry,
  tfrPayments: TfrPayment[],
  tfrYearlyData: TfrYearlyData[]
): boolean {
  if (tfrPayments.some((p) => isEntryInPayment(entry, p))) return true;
  const yearly = tfrYearlyData.find((d) => d.year === entry.year);
  if (yearly?.isPaid) return true;
  return false;
}

interface TfrModuleProps {
  selectedWorker: Worker;
  payroll: PayrollEntry[];
  tfrYearlyData: TfrYearlyData[];
  tfrPayments: TfrPayment[];
  onAddTfrPayment: (payment: Omit<TfrPayment, 'id' | 'workerId' | 'managerId' | 'createdAt'>) => Promise<TfrPayment | null>;
  onDeleteTfrPayment: (id: string) => Promise<void>;
  onPrintUnpaid: () => void;
  onPrintReceipt: (payment: TfrPayment) => void;
}

export const TfrModule = ({
  selectedWorker,
  payroll,
  tfrYearlyData,
  tfrPayments,
  onAddTfrPayment,
  onDeleteTfrPayment,
  onPrintUnpaid,
  onPrintReceipt
}: TfrModuleProps) => {
  const availableYears = useMemo(() => {
    const yearSet = new Set<number>([
      ...YEARS.map((y) => parseInt(y, 10)),
      ...payroll.map((p) => p.year),
      ...tfrPayments.map((p) => p.startYear),
      ...tfrPayments.map((p) => p.endYear)
    ]);
    return Array.from(yearSet).filter((y) => !Number.isNaN(y)).sort((a, b) => a - b);
  }, [payroll, tfrPayments]);

  const sortedPayroll = useMemo(() => {
    return [...payroll].sort(
      (a, b) => getMonthYearIndex(a.year, a.month) - getMonthYearIndex(b.year, b.month)
    );
  }, [payroll]);

  const unpaidEntries = useMemo(() => {
    return sortedPayroll.filter((entry) => !isEntryTfrPaid(entry, tfrPayments, tfrYearlyData));
  }, [sortedPayroll, tfrPayments, tfrYearlyData]);

  const totalUnpaidTfr = useMemo(() => {
    return Number(unpaidEntries.reduce((acc, p) => acc + (p.tfr || 0), 0).toFixed(2));
  }, [unpaidEntries]);

  const totalPaidInRegistry = useMemo(() => {
    return Number(tfrPayments.reduce((acc, p) => acc + (p.amount || 0), 0).toFixed(2));
  }, [tfrPayments]);

  const defaultStartYear = availableYears[0] || 2026;
  const defaultEndYear = availableYears[availableYears.length - 1] || 2026;
  const todayIso = new Date().toISOString().split('T')[0];

  const [startMonth, setStartMonth] = useState<string>('Gennaio');
  const [startYear, setStartYear] = useState<number>(defaultStartYear);
  const [endMonth, setEndMonth] = useState<string>('Dicembre');
  const [endYear, setEndYear] = useState<number>(defaultEndYear);
  const [paidDate, setPaidDate] = useState<string>(todayIso);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [paymentToDelete, setPaymentToDelete] = useState<TfrPayment | null>(null);

  const rangeStartIdx = getMonthYearIndex(startYear, startMonth);
  const rangeEndIdx = getMonthYearIndex(endYear, endMonth);
  const isValidRange = rangeEndIdx >= rangeStartIdx;

  const calculation = useMemo(() => {
    if (!isValidRange) {
      return {
        allInRange: [] as PayrollEntry[],
        unpaidInRange: [] as PayrollEntry[],
        alreadyPaidInRange: [] as PayrollEntry[],
        dueAmount: 0
      };
    }

    const allInRange = sortedPayroll.filter((entry) => {
      const idx = getMonthYearIndex(entry.year, entry.month);
      return idx >= rangeStartIdx && idx <= rangeEndIdx;
    });

    const unpaidInRange = allInRange.filter(
      (entry) => !isEntryTfrPaid(entry, tfrPayments, tfrYearlyData)
    );
    const alreadyPaidInRange = allInRange.filter((entry) =>
      isEntryTfrPaid(entry, tfrPayments, tfrYearlyData)
    );
    const dueAmount = Number(
      unpaidInRange.reduce((acc, entry) => acc + (entry.tfr || 0), 0).toFixed(2)
    );

    return {
      allInRange,
      unpaidInRange,
      alreadyPaidInRange,
      dueAmount
    };
  }, [isValidRange, sortedPayroll, rangeStartIdx, rangeEndIdx, tfrPayments, tfrYearlyData]);

  const sortedPayments = useMemo(() => {
    return [...tfrPayments].sort((a, b) => {
      const dateCmp = (b.paidDate || '').localeCompare(a.paidDate || '');
      if (dateCmp !== 0) return dateCmp;
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });
  }, [tfrPayments]);

  const handleRegisterAndPrint = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!isValidRange) {
      setError('Il periodo di fine deve essere successivo o uguale al periodo di inizio.');
      return;
    }
    if (calculation.unpaidInRange.length === 0) {
      setError('Non ci sono quote TFR da pagare nel periodo selezionato.');
      return;
    }
    if (!paidDate || paidDate.length !== 10) {
      setError('Inserisci una data di pagamento valida.');
      return;
    }

    setSaving(true);
    try {
      const saved = await onAddTfrPayment({
        startMonth,
        startYear,
        endMonth,
        endYear,
        amount: calculation.dueAmount,
        paidDate,
        monthsCount: calculation.unpaidInRange.length
      });

      if (saved) {
        setSuccess('Pagamento TFR registrato nel registro.');
        onPrintReceipt(saved);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore durante il salvataggio del pagamento TFR.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Unpaid TFR Summary & Print */}
      <div className="bg-white rounded-3xl shadow-sm border border-zinc-100 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-sm font-medium flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-zinc-400" />
              Stampa TFR Non Pagati
            </h3>
            <p className="text-[11px] text-zinc-400 mt-1">
              Riepilogo e stampa di tutte le quote TFR maturate per {selectedWorker.name} {selectedWorker.surname} non ancora liquidate.
            </p>
          </div>
          <button
            type="button"
            onClick={onPrintUnpaid}
            className="bg-black text-white px-5 py-3 rounded-xl text-xs font-medium flex items-center justify-center gap-2 hover:bg-zinc-800 transition-colors shrink-0"
          >
            <Printer className="w-4 h-4" />
            Stampa TFR non pagati
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <div className="bg-zinc-50 rounded-2xl p-4">
            <span className="text-[10px] uppercase tracking-widest text-zinc-400 block mb-1">
              TFR Non Pagato
            </span>
            <span className="text-lg font-bold text-black">{totalUnpaidTfr.toFixed(2)}€</span>
            <span className="text-[10px] text-zinc-400 block mt-1">
              {unpaidEntries.length} {unpaidEntries.length === 1 ? 'mensilità' : 'mensilità'}
            </span>
          </div>
          <div className="bg-zinc-50 rounded-2xl p-4">
            <span className="text-[10px] uppercase tracking-widest text-zinc-400 block mb-1">
              TFR Pagato (Registro)
            </span>
            <span className="text-lg font-bold text-emerald-600">{totalPaidInRegistry.toFixed(2)}€</span>
            <span className="text-[10px] text-zinc-400 block mt-1">
              {tfrPayments.length} {tfrPayments.length === 1 ? 'pagamento' : 'pagamenti'}
            </span>
          </div>
          <div className="bg-zinc-50 rounded-2xl p-4">
            <span className="text-[10px] uppercase tracking-widest text-zinc-400 block mb-1">
              TFR Totale Maturato
            </span>
            <span className="text-lg font-bold text-zinc-700">
              {payroll.reduce((acc, p) => acc + (p.tfr || 0), 0).toFixed(2)}€
            </span>
            <span className="text-[10px] text-zinc-400 block mt-1">
              {payroll.length} {payroll.length === 1 ? 'cedolino' : 'cedolini'}
            </span>
          </div>
        </div>
      </div>

      {/* TFR Payment Calculator */}
      <div className="bg-white rounded-3xl shadow-sm border border-zinc-100 p-6">
        <div className="mb-6">
          <h3 className="text-sm font-medium flex items-center gap-2">
            <Calculator className="w-4 h-4 text-zinc-400" />
            Calcolo Pagamento TFR e Ricevuta
          </h3>
          <p className="text-[11px] text-zinc-400 mt-1">
            Scegli mese e anno di inizio e fine calcolo: l&apos;importo viene calcolato automaticamente dai cedolini salvati nel database.
          </p>
        </div>

        <form onSubmit={handleRegisterAndPrint} className="space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-zinc-400 mb-1">
                Mese Inizio
              </label>
              <select
                value={startMonth}
                onChange={(e) => setStartMonth(e.target.value)}
                className="w-full bg-zinc-50 border-none rounded-xl p-3 text-xs font-medium outline-none focus:ring-2 focus:ring-black"
              >
                {MONTHS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-zinc-400 mb-1">
                Anno Inizio
              </label>
              <select
                value={startYear}
                onChange={(e) => setStartYear(parseInt(e.target.value, 10))}
                className="w-full bg-zinc-50 border-none rounded-xl p-3 text-xs font-medium outline-none focus:ring-2 focus:ring-black"
              >
                {availableYears.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-zinc-400 mb-1">
                Mese Fine
              </label>
              <select
                value={endMonth}
                onChange={(e) => setEndMonth(e.target.value)}
                className="w-full bg-zinc-50 border-none rounded-xl p-3 text-xs font-medium outline-none focus:ring-2 focus:ring-black"
              >
                {MONTHS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-zinc-400 mb-1">
                Anno Fine
              </label>
              <select
                value={endYear}
                onChange={(e) => setEndYear(parseInt(e.target.value, 10))}
                className="w-full bg-zinc-50 border-none rounded-xl p-3 text-xs font-medium outline-none focus:ring-2 focus:ring-black"
              >
                {availableYears.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2 md:col-span-1">
              <label className="block text-[10px] uppercase tracking-widest text-zinc-400 mb-1">
                Data Pagamento
              </label>
              <input
                type="date"
                value={paidDate}
                onChange={(e) => setPaidDate(e.target.value)}
                required
                className="w-full bg-zinc-50 border-none rounded-xl p-3 text-xs font-medium outline-none focus:ring-2 focus:ring-black"
              />
            </div>
          </div>

          <div className="bg-zinc-50 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] uppercase tracking-widest text-zinc-400 block">
                Importo TFR dovuto ({startMonth} {startYear} — {endMonth} {endYear})
              </span>
              <span className="text-2xl font-bold">{calculation.dueAmount.toFixed(2)}€</span>
              <p className="text-[11px] text-zinc-500">
                {calculation.unpaidInRange.length} {calculation.unpaidInRange.length === 1 ? 'mensilità da liquidare' : 'mensilità da liquidare'}
                {calculation.alreadyPaidInRange.length > 0 && (
                  <span className="text-amber-600 ml-1">
                    ({calculation.alreadyPaidInRange.length} già liquidat{calculation.alreadyPaidInRange.length === 1 ? 'a' : 'e'} escluse)
                  </span>
                )}
              </p>
            </div>

            <button
              type="submit"
              disabled={saving || !isValidRange || calculation.unpaidInRange.length === 0}
              className="bg-black text-white px-6 py-3 rounded-xl text-xs font-medium flex items-center justify-center gap-2 hover:bg-zinc-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              <Printer className="w-4 h-4" />
              {saving ? 'Salvataggio...' : 'Registra pagamento e stampa ricevuta'}
            </button>
          </div>

          {!isValidRange && (
            <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 px-4 py-3 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              Il periodo di fine deve essere successivo o uguale al periodo di inizio.
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 px-4 py-3 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 px-4 py-3 rounded-xl">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {success}
            </div>
          )}
        </form>
      </div>

      {/* Paid TFR Registry */}
      <div className="bg-white rounded-3xl shadow-sm border border-zinc-100 overflow-hidden">
        <div className="p-6 border-b border-zinc-50 flex justify-between items-center">
          <h3 className="text-sm font-medium flex items-center gap-2">
            <Calendar className="w-4 h-4 text-zinc-400" />
            Registro Pagamenti TFR
          </h3>
          <span className="text-[10px] uppercase tracking-widest text-zinc-400">
            {sortedPayments.length} {sortedPayments.length === 1 ? 'voce' : 'voci'}
          </span>
        </div>

        {sortedPayments.length === 0 ? (
          <div className="p-8 text-center text-sm text-zinc-400">
            Nessun pagamento TFR registrato nel registro.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 border-b border-zinc-100">
                <tr>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-zinc-400 font-medium">
                    Inizio Calcolo
                  </th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-zinc-400 font-medium">
                    Fine Calcolo
                  </th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-zinc-400 font-medium">
                    Cifra TFR
                  </th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-zinc-400 font-medium">
                    Data Pagamento
                  </th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-zinc-400 font-medium text-right">
                    Azioni
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {sortedPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-6 py-4 text-xs font-medium">
                      {payment.startMonth} {payment.startYear}
                    </td>
                    <td className="px-6 py-4 text-xs font-medium">
                      {payment.endMonth} {payment.endYear}
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-emerald-700">
                      {payment.amount.toFixed(2)}€
                    </td>
                    <td className="px-6 py-4 text-xs text-zinc-600 font-mono">
                      {formatItalianDate(payment.paidDate)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onPrintReceipt(payment)}
                          className="p-2 text-zinc-400 hover:text-black transition-colors"
                          title="Stampa Ricevuta TFR"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentToDelete(payment)}
                          className="p-2 text-zinc-300 hover:text-red-500 transition-colors"
                          title="Elimina dal registro"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete TFR Payment Confirmation Modal */}
      {paymentToDelete && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 print:hidden">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-bold mb-4 text-red-600">Elimina Pagamento TFR</h3>
            <p className="text-zinc-500 mb-8 leading-relaxed">
              Sei sicuro di voler eliminare il pagamento TFR del periodo{' '}
              <span className="font-bold text-black">
                {paymentToDelete.startMonth} {paymentToDelete.startYear} — {paymentToDelete.endMonth} {paymentToDelete.endYear}
              </span>{' '}
              (<span className="font-bold text-black">{paymentToDelete.amount.toFixed(2)}€</span>)? Questa azione è irreversibile.
            </p>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setPaymentToDelete(null)}
                className="flex-1 px-6 py-3 rounded-xl font-medium bg-zinc-100 hover:bg-zinc-200 transition-colors"
              >
                Annulla
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onDeleteTfrPayment(paymentToDelete.id);
                  setPaymentToDelete(null);
                }}
                className="flex-1 px-6 py-3 rounded-xl font-medium bg-red-600 text-white hover:bg-red-700 transition-colors"
              >
                Elimina
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
