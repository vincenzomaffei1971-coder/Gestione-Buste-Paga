import { PayrollEntry, TfrPayment, Worker } from '../types';
import { formatItalianDate } from '../components/Dashboard/TfrModule';

type JsPDFType = import('jspdf').jsPDF;

const MARGIN = 14;
const PAGE_W = 210;
const PAGE_H = 297;
const CONTENT_W = PAGE_W - MARGIN * 2;

async function loadImageAsDataUrl(url: string): Promise<{ dataUrl: string; aspect: number } | null> {
  if (!url) return null;
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const loaded = await new Promise<HTMLImageElement>((resolve, reject) => {
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = loaded.naturalWidth || 128;
    canvas.height = loaded.naturalHeight || 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(loaded, 0, 0);
    return {
      dataUrl: canvas.toDataURL('image/png'),
      aspect: (loaded.naturalWidth || 1) / (loaded.naturalHeight || 1)
    };
  } catch {
    return null;
  }
}

function safeFilename(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
}

async function createDocBase(): Promise<JsPDFType> {
  const { jsPDF } = await import('jspdf');
  return new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
}

async function drawHeader(
  doc: JsPDFType,
  title: string,
  subtitle: string,
  logo: string
): Promise<number> {
  let textX = MARGIN;
  const logoInfo = await loadImageAsDataUrl(logo);
  if (logoInfo) {
    const h = 12;
    const w = Math.min(28, h * logoInfo.aspect);
    try {
      doc.addImage(logoInfo.dataUrl, 'PNG', MARGIN, 14, w, h);
      textX = MARGIN + w + 4;
    } catch {
      // Ignore logo embed failures and render text cleanly
    }
  }

  doc.setTextColor(17, 17, 17);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text(title, textX, 20);

  doc.setTextColor(113, 113, 122);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(subtitle.toUpperCase(), textX, 25);

  return 34;
}

function drawParties(doc: JsPDFType, worker: Worker, startY: number): number {
  const half = CONTENT_W / 2 - 4;
  doc.setDrawColor(235, 235, 238);
  doc.line(MARGIN, startY, PAGE_W - MARGIN, startY);

  const y = startY + 7;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(161, 161, 170);
  doc.text('DATORE DI LAVORO', MARGIN, y);
  doc.text('LAVORATORE', MARGIN + half + 8, y);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 17, 17);
  doc.text(`${worker.employerName} ${worker.employerSurname}`.trim() || '-', MARGIN, y + 6);
  doc.text(`${worker.name} ${worker.surname}`.trim() || '-', MARGIN + half + 8, y + 6);

  doc.setFont('courier', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(113, 113, 122);
  doc.text(worker.employerCf || '-', MARGIN, y + 11.5);
  doc.text(worker.cf || '-', MARGIN + half + 8, y + 11.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(140, 140, 150);
  doc.text(`Nr. Rapporto: ${worker.relationshipNumber || '-'}`, MARGIN + half + 8, y + 16.5);

  const endY = y + 21;
  doc.setDrawColor(235, 235, 238);
  doc.line(MARGIN, endY, PAGE_W - MARGIN, endY);
  return endY + 8;
}

function drawSignatures(doc: JsPDFType, leftLabel: string, rightLabel: string, y: number) {
  const sigY = Math.min(Math.max(y, 235), PAGE_H - 22);
  const colW = 70;
  doc.setDrawColor(212, 212, 216);
  doc.line(MARGIN + 8, sigY, MARGIN + 8 + colW, sigY);
  doc.line(PAGE_W - MARGIN - 8 - colW, sigY, PAGE_W - MARGIN - 8, sigY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(161, 161, 170);
  doc.text(leftLabel.toUpperCase(), MARGIN + 8 + colW / 2, sigY + 5, { align: 'center' });
  doc.text(rightLabel.toUpperCase(), PAGE_W - MARGIN - 8 - colW / 2, sigY + 5, { align: 'center' });
}

function drawTotalBox(
  doc: JsPDFType,
  label: string,
  sublabel: string,
  value: string,
  y: number
): number {
  const h = 20;
  doc.setFillColor(244, 244, 245);
  doc.roundedRect(MARGIN, y, CONTENT_W, h, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 17, 17);
  doc.text(label, MARGIN + 6, y + (sublabel ? 9.5 : 12));

  if (sublabel) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(113, 113, 122);
    doc.text(sublabel.toUpperCase(), MARGIN + 6, y + 14.5);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(17, 17, 17);
  doc.text(value, PAGE_W - MARGIN - 6, y + 12.2, { align: 'right' });

  return y + h + 8;
}

function drawKeyValueRow(
  doc: JsPDFType,
  label: string,
  value: string,
  y: number,
  options?: { color?: [number, number, number]; bold?: boolean; x?: number; width?: number }
): number {
  const x = options?.x ?? MARGIN + 6;
  const w = options?.width ?? CONTENT_W - 12;
  doc.setFont('helvetica', options?.bold ? 'bold' : 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...(options?.color ?? [82, 82, 91]));
  doc.text(label, x, y);
  doc.setFont('helvetica', options?.bold ? 'bold' : 'bold');
  doc.setTextColor(...(options?.color ?? [17, 17, 17]));
  doc.text(value, x + w, y, { align: 'right' });
  return y + 7;
}

function drawNote(doc: JsPDFType, text: string, y: number): number {
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(130, 130, 140);
  const lines = doc.splitTextToSize(text, CONTENT_W);
  doc.text(lines, MARGIN, y);
  return y + lines.length * 4 + 6;
}

export function triggerBrowserPrint() {
  try {
    window.print();
  } catch {
    // Fallback handled by Scarica PDF button in the UI
  }
}

export async function exportPayslipPdf(params: {
  worker: Worker;
  payroll: PayrollEntry;
  logo: string;
  printOptions: { contributions: boolean; tfr: boolean; holidays: boolean };
}) {
  const { worker, payroll, logo, printOptions } = params;
  const doc = await createDocBase();
  let y = await drawHeader(doc, 'Prospetto Paga', `${payroll.month} ${payroll.year}`, logo);
  y = drawParties(doc, worker, y);

  // Metrics strip
  const boxW = (CONTENT_W - 9) / 4;
  const metrics = [
    { label: 'ORE LAVORATE', value: `${payroll.hoursWorked}h` },
    { label: 'PAGA ORARIA', value: `${payroll.hourlyRate.toFixed(2)}€` },
    { label: 'LIVELLO', value: `${worker.level}${worker.isSuper ? ' Super' : ''}` },
    { label: 'SETTIMANE', value: `${payroll.weeksWorked}` }
  ];
  metrics.forEach((m, i) => {
    const x = MARGIN + i * (boxW + 3);
    doc.setFillColor(244, 244, 245);
    doc.roundedRect(x, y, boxW, 18, 3, 3, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(161, 161, 170);
    doc.text(m.label, x + boxW / 2, y + 6.5, { align: 'center' });
    doc.setFontSize(12);
    doc.setTextColor(17, 17, 17);
    doc.text(m.value, x + boxW / 2, y + 13.5, { align: 'center' });
  });
  y += 26;

  // Main amount card (no Retribuzione Lorda, no Rateo Tredicesima)
  const netLines: Array<{ label: string; value: string; color?: [number, number, number] }> = [];
  if (printOptions.tfr) {
    netLines.push({ label: 'Accantonamento TFR', value: `${payroll.tfr.toFixed(2)}€` });
  }
  if (payroll.includeWorkerContributionsInPayslip) {
    netLines.push({
      label: 'Contributi a carico lavoratore',
      value: `-${payroll.workerContributions.toFixed(2)}€`,
      color: [220, 38, 38]
    });
  }
  const boxH = 22 + netLines.length * 7;
  doc.setFillColor(244, 244, 245);
  doc.roundedRect(MARGIN, y, CONTENT_W, boxH, 3, 3, 'F');
  let lineY = y + 8;
  netLines.forEach((l) => {
    lineY = drawKeyValueRow(doc, l.label, l.value, lineY, { color: l.color });
  });
  if (netLines.length > 0) {
    doc.setDrawColor(220, 220, 224);
    doc.line(MARGIN + 6, lineY - 3, PAGE_W - MARGIN - 6, lineY - 3);
    lineY += 4;
  } else {
    lineY = y + 13;
  }
  const lordoInBusta =
    payroll.grossPay - (payroll.includeWorkerContributionsInPayslip ? payroll.workerContributions : 0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 17, 17);
  doc.text('Lordo in busta paga', MARGIN + 6, lineY);
  doc.setFontSize(15);
  doc.text(`${lordoInBusta.toFixed(2)}€`, PAGE_W - MARGIN - 6, lineY, { align: 'right' });
  y += boxH + 10;

  // Holidays & Contributions columns
  const colW = (CONTENT_W - 10) / 2;
  if (printOptions.holidays) {
    let hy = y;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(161, 161, 170);
    doc.text('RIEPILOGO FERIE', MARGIN, hy);
    hy += 6;
    hy = drawKeyValueRow(doc, 'Maturate nel mese', `${payroll.holidayAccrued.toFixed(2)}h`, hy, {
      x: MARGIN,
      width: colW
    });
    hy = drawKeyValueRow(doc, 'Godute nel mese', `${payroll.holidayTaken.toFixed(1)}h`, hy, {
      x: MARGIN,
      width: colW,
      color: [220, 38, 38]
    });
    drawKeyValueRow(doc, 'Residuo Totale', `${payroll.holidayBalance.toFixed(2)}h`, hy, {
      x: MARGIN,
      width: colW,
      bold: true,
      color: [5, 150, 105]
    });
  }
  if (printOptions.contributions) {
    const cx = printOptions.holidays ? MARGIN + colW + 10 : MARGIN;
    let cy = y;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(161, 161, 170);
    doc.text('CONTRIBUTI INPS', cx, cy);
    cy += 6;
    cy = drawKeyValueRow(doc, 'Quota Lavoratore', `${payroll.workerContributions.toFixed(2)}€`, cy, {
      x: cx,
      width: colW
    });
    cy = drawKeyValueRow(doc, 'Quota Datore', `${payroll.employerContributions.toFixed(2)}€`, cy, {
      x: cx,
      width: colW
    });
    drawKeyValueRow(doc, 'Totale Contributi', `${payroll.totalContributions.toFixed(2)}€`, cy, {
      x: cx,
      width: colW,
      bold: true
    });
  }

  drawSignatures(doc, 'Firma del Datore', 'Firma per Ricevuta del Lavoratore', 240);
  doc.save(safeFilename(`busta_paga_${worker.surname}_${payroll.month}_${payroll.year}`) + '.pdf');
}

export async function exportCUPdf(params: {
  worker: Worker;
  payroll: PayrollEntry[];
  year: number;
  logo: string;
  totalContributionsOverride?: number;
  workerContributionsOverride?: number;
}) {
  const {
    worker,
    payroll,
    year,
    logo,
    totalContributionsOverride,
    workerContributionsOverride
  } = params;
  const yearData = payroll.filter((p) => p.year === year);
  const totGross = yearData.reduce((acc, p) => acc + p.grossPay, 0);
  const totThirteenth = yearData.reduce((acc, p) => acc + p.thirteenth, 0);
  const totTfr = yearData.reduce((acc, p) => acc + p.tfr, 0);
  const totContributions =
    totalContributionsOverride !== undefined
      ? totalContributionsOverride
      : yearData.reduce((acc, p) => acc + p.totalContributions, 0);
  const totWorkerContributions =
    workerContributionsOverride !== undefined
      ? workerContributionsOverride
      : yearData.reduce((acc, p) => acc + p.workerContributions, 0);

  const doc = await createDocBase();
  let y = await drawHeader(
    doc,
    'Dichiarazione Sostitutiva',
    `Certificazione Unica — Anno ${year}`,
    logo
  );
  y = drawParties(doc, worker, y);

  doc.setFillColor(244, 244, 245);
  doc.roundedRect(MARGIN, y, CONTENT_W, 56, 3, 3, 'F');
  let ry = y + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(161, 161, 170);
  doc.text('RIEPILOGO COMPETENZE ANNUALI', MARGIN + 6, ry);
  ry += 8;
  ry = drawKeyValueRow(doc, 'Retribuzione Lorda Totale', `${(totGross + totThirteenth).toFixed(2)}€`, ry);
  ry = drawKeyValueRow(doc, 'di cui Tredicesima', `${totThirteenth.toFixed(2)}€`, ry);
  ry = drawKeyValueRow(doc, 'Contributi INPS Totali Versati', `${totContributions.toFixed(2)}€`, ry);
  ry = drawKeyValueRow(doc, 'di cui a carico Lavoratore', `${totWorkerContributions.toFixed(2)}€`, ry);
  doc.setDrawColor(220, 220, 224);
  doc.line(MARGIN + 6, ry - 2.5, PAGE_W - MARGIN - 6, ry - 2.5);
  ry += 4.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 17, 17);
  doc.text('Netto Annuale Corrisposto', MARGIN + 6, ry);
  doc.setFontSize(14);
  doc.text(`${(totGross + totThirteenth - totWorkerContributions).toFixed(2)}€`, PAGE_W - MARGIN - 6, ry, {
    align: 'right'
  });
  y += 64;

  y = drawTotalBox(
    doc,
    'Quota TFR maturata nell\'anno',
    'Trattamento di Fine Rapporto (TFR)',
    `${totTfr.toFixed(2)}€`,
    y
  );

  y = drawNote(
    doc,
    "La presente dichiarazione, rilasciata ai sensi dell'art. 33, comma 4 del CCNL Lavoro Domestico, attesta le somme corrisposte nell'anno solare indicato e i contributi versati all'INPS. Tali somme devono essere indicate dal lavoratore nella propria dichiarazione dei redditi.",
    y + 2
  );

  drawSignatures(doc, 'Firma del Datore', 'Firma del Lavoratore', Math.max(y + 18, 240));
  doc.save(safeFilename(`cu_${worker.surname}_${year}`) + '.pdf');
}

export async function exportThirteenthPdf(params: {
  worker: Worker;
  year: number;
  yearAccrued: number;
  isAdvance: boolean;
  advanceAmount: number;
  logo: string;
}) {
  const { worker, year, yearAccrued, isAdvance, advanceAmount, logo } = params;
  const safeAdvance = Math.max(0, advanceAmount);
  const remaining = Math.max(0, yearAccrued - safeAdvance);

  const doc = await createDocBase();
  let y = await drawHeader(
    doc,
    isAdvance ? 'Prospetto Anticipo Tredicesima' : 'Prospetto Tredicesima',
    `Anno ${year}`,
    logo
  );
  y = drawParties(doc, worker, y);

  if (isAdvance) {
    doc.setFillColor(244, 244, 245);
    doc.roundedRect(MARGIN, y, CONTENT_W, 42, 3, 3, 'F');
    let ry = y + 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(161, 161, 170);
    doc.text('DETTAGLIO ANTICIPO TREDICESIMA MENSILITÀ', MARGIN + 6, ry);
    ry += 8;
    ry = drawKeyValueRow(doc, `Tredicesima dovuta (${year})`, `${yearAccrued.toFixed(2)}€`, ry);
    ry = drawKeyValueRow(doc, 'Anticipo corrisposto', `-${safeAdvance.toFixed(2)}€`, ry, {
      color: [5, 150, 105]
    });
    doc.setDrawColor(220, 220, 224);
    doc.line(MARGIN + 6, ry - 2.5, PAGE_W - MARGIN - 6, ry - 2.5);
    ry += 5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(17, 17, 17);
    doc.text('Residuo Tredicesima Dovuto', MARGIN + 6, ry);
    doc.setFontSize(14);
    doc.text(`${remaining.toFixed(2)}€`, PAGE_W - MARGIN - 6, ry, { align: 'right' });
    y += 50;

    y = drawNote(
      doc,
      `Il presente prospetto attesta la corresponsione di un anticipo pari a ${safeAdvance.toFixed(2)}€ sulla tredicesima mensilità dovuta per l'anno ${year}, ai sensi dell'art. 39 del CCNL Lavoro Domestico.`,
      y + 2
    );
  } else {
    y = drawTotalBox(
      doc,
      `Tredicesima dovuta (${year})`,
      'Importo annuale maturato',
      `${yearAccrued.toFixed(2)}€`,
      y
    );

    y = drawNote(
      doc,
      `Il presente prospetto riporta la quota dovuta della tredicesima mensilità per l'anno ${year}, ai sensi dell'art. 39 del CCNL Lavoro Domestico.`,
      y + 2
    );
  }

  drawSignatures(
    doc,
    'Firma del Datore',
    isAdvance ? 'Firma per Ricevuta del Lavoratore' : 'Firma del Lavoratore',
    Math.max(y + 18, 240)
  );
  doc.save(
    safeFilename(
      `${isAdvance ? 'anticipo_' : ''}tredicesima_${worker.surname}_${year}`
    ) + '.pdf'
  );
}

export async function exportTfrUnpaidPdf(params: {
  worker: Worker;
  unpaidEntries: PayrollEntry[];
  logo: string;
}) {
  const { worker, unpaidEntries, logo } = params;
  const totalUnpaid = unpaidEntries.reduce((acc, p) => acc + (p.tfr || 0), 0);
  const today = new Date().toLocaleDateString('it-IT');

  const doc = await createDocBase();
  let y = await drawHeader(doc, 'Prospetto TFR Non Pagati', `Situazione al ${today}`, logo);
  y = drawParties(doc, worker, y);

  // Dynamically scale row height so EVERYTHING fits strictly on 1 single A4 page
  const maxTableH = 140;
  const rowH = unpaidEntries.length > 0 ? Math.min(6.2, Math.max(3.6, maxTableH / unpaidEntries.length)) : 6;
  const fontSize = rowH < 4.5 ? 7 : rowH < 5.5 ? 7.8 : 8.5;

  if (unpaidEntries.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(113, 113, 122);
    doc.text('Nessuna quota TFR non pagata risulta presente per questo lavoratore.', MARGIN, y + 6);
    y += 16;
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(161, 161, 170);
    doc.text('PERIODO', MARGIN, y);
    doc.text('ORE', MARGIN + 95, y, { align: 'right' });
    doc.text('RETRIB. LORDA', MARGIN + 135, y, { align: 'right' });
    doc.text('QUOTA TFR', PAGE_W - MARGIN, y, { align: 'right' });
    y += 2;
    doc.setDrawColor(212, 212, 216);
    doc.line(MARGIN, y, PAGE_W - MARGIN, y);
    y += rowH;

    doc.setFontSize(fontSize);
    unpaidEntries.forEach((entry) => {
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(17, 17, 17);
      doc.text(`${entry.month} ${entry.year}`, MARGIN, y);
      doc.setFont('courier', 'normal');
      doc.setTextColor(82, 82, 91);
      doc.text(`${entry.hoursWorked}h`, MARGIN + 95, y, { align: 'right' });
      doc.text(`${entry.grossPay.toFixed(2)}€`, MARGIN + 135, y, { align: 'right' });
      doc.setFont('courier', 'bold');
      doc.setTextColor(17, 17, 17);
      doc.text(`${entry.tfr.toFixed(2)}€`, PAGE_W - MARGIN, y, { align: 'right' });
      y += rowH;
    });
    y += 4;
  }

  y = drawTotalBox(
    doc,
    'Totale TFR Non Pagato',
    `${unpaidEntries.length} ${unpaidEntries.length === 1 ? 'mensilità inclusa' : 'mensilità incluse'}`,
    `${totalUnpaid.toFixed(2)}€`,
    Math.min(y, 205)
  );

  y = drawNote(
    doc,
    'Il presente prospetto riepiloga esclusivamente le quote di Trattamento di Fine Rapporto (TFR) maturate e non ancora registrate come liquidate nei pagamenti del lavoratore.',
    y
  );

  drawSignatures(doc, 'Firma del Datore', 'Firma del Lavoratore', Math.max(y + 10, 245));
  doc.save(safeFilename(`tfr_non_pagati_${worker.surname}`) + '.pdf');
}

export async function exportTfrReceiptPdf(params: {
  worker: Worker;
  payment: TfrPayment;
  includedEntries: PayrollEntry[];
  logo: string;
}) {
  const { worker, payment, includedEntries, logo } = params;

  const doc = await createDocBase();
  let y = await drawHeader(
    doc,
    'Ricevuta Pagamento TFR',
    `Periodo ${payment.startMonth} ${payment.startYear} — ${payment.endMonth} ${payment.endYear}`,
    logo
  );
  y = drawParties(doc, worker, y);

  // Period boxes
  const boxW = (CONTENT_W - 6) / 3;
  const boxes = [
    { label: 'DATA INIZIO CALCOLO', value: `${payment.startMonth} ${payment.startYear}` },
    { label: 'DATA FINE CALCOLO', value: `${payment.endMonth} ${payment.endYear}` },
    { label: 'DATA PAGAMENTO', value: formatItalianDate(payment.paidDate) }
  ];
  boxes.forEach((b, i) => {
    const x = MARGIN + i * (boxW + 3);
    doc.setFillColor(244, 244, 245);
    doc.roundedRect(x, y, boxW, 16, 3, 3, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(161, 161, 170);
    doc.text(b.label, x + boxW / 2, y + 6, { align: 'center' });
    doc.setFontSize(9.5);
    doc.setTextColor(17, 17, 17);
    doc.text(b.value, x + boxW / 2, y + 12.2, { align: 'center' });
  });
  y += 23;

  // Compact entries table scaled strictly to fit 1 page
  if (includedEntries.length > 0) {
    const maxTableH = 115;
    const rowH = Math.min(5.8, Math.max(3.5, maxTableH / includedEntries.length));
    const fontSize = rowH < 4.5 ? 7 : rowH < 5.2 ? 7.8 : 8.5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(161, 161, 170);
    doc.text('MESE / ANNO', MARGIN, y);
    doc.text('ORE', MARGIN + 120, y, { align: 'right' });
    doc.text('QUOTA TFR', PAGE_W - MARGIN, y, { align: 'right' });
    y += 2;
    doc.setDrawColor(212, 212, 216);
    doc.line(MARGIN, y, PAGE_W - MARGIN, y);
    y += rowH;

    doc.setFontSize(fontSize);
    includedEntries.forEach((entry) => {
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(17, 17, 17);
      doc.text(`${entry.month} ${entry.year}`, MARGIN, y);
      doc.setFont('courier', 'normal');
      doc.setTextColor(82, 82, 91);
      doc.text(`${entry.hoursWorked}h`, MARGIN + 120, y, { align: 'right' });
      doc.setFont('courier', 'bold');
      doc.setTextColor(17, 17, 17);
      doc.text(`${entry.tfr.toFixed(2)}€`, PAGE_W - MARGIN, y, { align: 'right' });
      y += rowH;
    });
    y += 4;
  }

  y = drawTotalBox(
    doc,
    'Totale TFR Pagato',
    `${payment.monthsCount} ${payment.monthsCount === 1 ? 'mensilità liquidata' : 'mensilità liquidate'}`,
    `${payment.amount.toFixed(2)}€`,
    Math.min(y, 198)
  );

  y = drawNote(
    doc,
    `Il/La sottoscritto/a ${worker.name} ${worker.surname} (C.F. ${worker.cf}) dichiara di ricevere in data ${formatItalianDate(payment.paidDate)} da ${worker.employerName} ${worker.employerSurname} la somma di ${payment.amount.toFixed(2)}€ a titolo di liquidazione del Trattamento di Fine Rapporto (TFR) maturato nel periodo da ${payment.startMonth} ${payment.startYear} a ${payment.endMonth} ${payment.endYear}.`,
    y
  );

  drawSignatures(doc, 'Firma del Datore', 'Firma per Ricevuta del Lavoratore', Math.max(y + 8, 245));
  doc.save(
    safeFilename(
      `ricevuta_tfr_${worker.surname}_${payment.startYear}_${payment.endYear}`
    ) + '.pdf'
  );
}
