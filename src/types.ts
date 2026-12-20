import React from 'react';

export interface UserProfile {
  uid: string;
  name: string;
  surname: string;
  cf: string;
  email: string;
  isApproved: boolean;
  role?: 'admin' | 'user';
}

export interface Worker {
  id: string;
  managerId: string;
  name: string;
  surname: string;
  cf: string;
  relationshipNumber: string;
  title: string;
  level: 'A' | 'B' | 'C' | 'D';
  isSuper: boolean;
  employerName: string;
  employerSurname: string;
  employerCf: string;
  contractHoursPerWeek: number;
}

export interface PayrollEntry {
  id: string;
  workerId: string;
  managerId: string;
  year: number;
  month: string;
  hourlyRate: number;
  hoursWorked: number;
  weeksWorked: number;
  grossPay: number;
  thirteenth: number;
  tfr: number;
  holidayAccrued: number;
  holidayTaken: number;
  holidayBalance: number;
  isThirteenthPayment: boolean;
  totalContributions: number;
  workerContributions: number;
  employerContributions: number;
  includeWorkerContributionsInPayslip: boolean;
}

export interface TfrYearlyData {
  id: string;
  workerId: string;
  year: number;
  revaluationRate: number; // e.g. 1.5
  isPaid: boolean;
}

export interface TfrPayment {
  id: string;
  workerId: string;
  managerId: string;
  startMonth: string;
  startYear: number;
  endMonth: string;
  endYear: number;
  amount: number;
  paidDate: string; // YYYY-MM-DD
  monthsCount: number;
  createdAt: string;
}

export interface HolidayYearlyData {
  id: string;
  workerId: string;
  year: number;
  accrued: number;
  taken: number;
  balance: number;
}

export interface ThirteenthYearlyData {
  id: string;
  workerId: string;
  year: number;
  amount: number;
  isPaid: boolean;
}

export interface CuYearlyData {
  id: string;
  workerId: string;
  managerId: string;
  year: number;
  useManualContributions: boolean;
  manualTotalContributions: number;
  manualWorkerContributions: number;
  updatedAt: string;
}

export interface SidebarProps {
  view: string;
  setView: (view: string) => void;
  isAdmin: boolean;
  onSignOut: () => void;
}

export interface WorkerListProps {
  workers: Worker[];
  loading: boolean;
  setView: (view: any) => void;
  setSelectedWorker: (worker: Worker) => void;
}

export interface AddWorkerFormProps {
  profile: UserProfile;
  onAdd: (e: React.FormEvent) => Promise<void>;
  onCancel: () => void;
  formError: string | null;
  setFormError: (error: string | null) => void;
}

export interface WorkerDetailProps {
  selectedWorker: Worker;
  payroll: PayrollEntry[];
  tfrYearlyData: TfrYearlyData[];
  holidayYearlyData: HolidayYearlyData[];
  thirteenthYearlyData: ThirteenthYearlyData[];
  setView: (view: string) => void;
  setSelectedPayroll: (payroll: PayrollEntry) => void;
  updateWorkerLevel: (level: 'A' | 'B' | 'C' | 'D', isSuper: boolean) => Promise<void>;
  updateWorkerContract: (hours: number) => Promise<void>;
  deleteWorker: (id: string) => Promise<void>;
  deletePayroll: (id: string) => Promise<void>;
  updateTfrYearly: (year: number, rate: number, isPaid: boolean) => Promise<void>;
  updateThirteenthYearly: (year: number, amount: number, isPaid: boolean) => Promise<void>;
  handleAddPayroll: (e: React.FormEvent) => Promise<void>;
  showDeleteConfirm: string | null;
  setShowDeleteConfirm: (id: string | null) => void;
  selectedYear: number;
  setSelectedYear: (year: number) => void;
  newPayroll: any;
  setNewPayroll: (data: any) => void;
}

export interface PrintPayslipProps {
  selectedWorker: Worker;
  selectedPayroll: PayrollEntry;
  profile: UserProfile;
  setView: (view: string) => void;
  logo: string;
}

export interface PrintThirteenthProps {
  selectedWorker: Worker;
  payroll: PayrollEntry[];
  selectedYear: number;
  profile: UserProfile;
  setView: (view: string) => void;
  logo: string;
}

export interface AdminAddUserProps {
  onAdd: (e: React.FormEvent) => Promise<void>;
  onQuickAdd: (e: React.FormEvent) => Promise<void>;
  adminError: string | null;
  adminSuccess: string | null;
  quickEmail: string;
  setQuickEmail: (email: string) => void;
  adminUserForm: any;
  setAdminUserForm: (form: any) => void;
}

export interface AdminUsersProps {
  pendingUsers: UserProfile[];
  approvedUsers: UserProfile[];
  adminLoading: boolean;
  toggleApproval: (uid: string, email: string, status: boolean) => Promise<void>;
  toggleRole: (uid: string, email: string, currentRole: 'user' | 'admin') => Promise<void>;
  confirmDeleteUser: (uid: string, email: string) => void;
  adminError: string | null;
  adminSuccess: string | null;
  userToDelete: { uid: string; email: string } | null;
  setUserToDelete: (user: { uid: string; email: string } | null) => void;
  executeDeleteUser: () => Promise<void>;
  isProtectedEmail: (email: string) => boolean;
}

export interface PrintCUProps {
  selectedWorker: Worker;
  payroll: PayrollEntry[];
  selectedYear: number;
  profile: UserProfile;
  setView: (view: string) => void;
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

export const MONTHS = [
  "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
  "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"
];

const CURRENT_YEAR = new Date().getFullYear();
export const YEARS = Array.from(
  { length: Math.max(2026, CURRENT_YEAR) - 2024 + 1 },
  (_, i) => String(2024 + i)
);

/**
 * Simplified INPS contribution calculation for domestic work (2024/2025 estimates)
 * Rates depend on hourly wage and weekly hours.
 */
export function calculateContributions(hourlyRate: number, hoursWorked: number, weeksWorked: number) {
  const weeklyHours = weeksWorked > 0 ? hoursWorked / weeksWorked : 0;
  
  let totalRate = 0;
  let workerRate = 0;

  if (weeklyHours > 24) {
    // Fixed rate for over 24 hours/week
    totalRate = 1.16;
    workerRate = 0.29;
  } else {
    // Wage brackets for up to 24 hours/week
    if (hourlyRate <= 9.61) {
      totalRate = 1.70;
      workerRate = 0.43;
    } else if (hourlyRate <= 11.70) {
      totalRate = 1.92;
      workerRate = 0.48;
    } else {
      totalRate = 2.34;
      workerRate = 0.59;
    }
  }

  const total = totalRate * hoursWorked;
  const worker = workerRate * hoursWorked;
  const employer = total - worker;

  return {
    total: Number(total.toFixed(2)),
    worker: Number(worker.toFixed(2)),
    employer: Number(employer.toFixed(2))
  };
}

export function calculatePayroll(
  hourlyRate: number, 
  hoursWorked: number, 
  weeksWorked: number, 
  contractHoursPerWeek: number,
  previousHolidayBalance: number = 0, 
  holidayTaken: number = 0,
  includeWorkerContributions: boolean = false
) {
  const grossPay = hoursWorked * hourlyRate;
  const thirteenth = grossPay / 12;
  // TFR is calculated on (gross + thirteenth) / 13.5
  const tfr = (grossPay + thirteenth) / 13.5;
  
  // Holiday accrual in hours: contractHoursPerWeek * 4.333 / 12
  const holidayAccrued = (contractHoursPerWeek * 4.333) / 12;
  const holidayBalance = previousHolidayBalance + holidayAccrued - holidayTaken;

  const contributions = calculateContributions(hourlyRate, hoursWorked, weeksWorked);

  return {
    grossPay: Number(grossPay.toFixed(2)),
    thirteenth: Number(thirteenth.toFixed(2)),
    tfr: Number(tfr.toFixed(2)),
    holidayAccrued: Number(holidayAccrued.toFixed(3)),
    holidayBalance: Number(holidayBalance.toFixed(3)),
    contributions
  };
}
