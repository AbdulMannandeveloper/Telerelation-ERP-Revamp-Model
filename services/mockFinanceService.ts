import { UserRole } from '../types';

export type PayslipStatus = 'Draft' | 'Processed' | 'Paid';
export type BatchStatus = 'draft' | 'processed' | 'paid';
export type InvoiceStatus = 'Draft' | 'Sent' | 'Partially Paid' | 'Paid' | 'Overdue';
export type PaymentMethod = 'Bank Transfer' | 'Card' | 'Wire';

export interface PayslipLineItem {
  id: number;
  description: string;
  amount: number;
  is_positive: '+' | '-';
  taxable: boolean;
  source_auto: boolean;
}

export interface PayslipRecord {
  id: number;
  batch_id: number | null;
  employee_id: number;
  employee_name: string;
  designation: string;
  period_start: string;
  period_end: string;
  gross_salary: number;
  taxable_income: number;
  deductions: number;
  net_salary: number;
  status: PayslipStatus;
  generated_at: string;
  paid_at?: string;
  payslip_line_items: PayslipLineItem[];
}

export interface PayrollBatch {
  id: number;
  month: string;
  period_start: string;
  period_end: string;
  status: BatchStatus;
  payslip_ids: number[];
  payslip_count: number;
  total_net_salary: number;
  created_at: string;
}

export interface PayslipItemType {
  id: number;
  description: string;
  fixed_amount: number | null;
  percentage: number | null;
  is_positive: '+' | '-';
  taxable: boolean;
  source_auto: boolean;
  order: number;
}

export interface ClientInvoice {
  id: number;
  client_id: number;
  client_name: string;
  project: string;
  reference: string;
  issue_date: string;
  due_date: string;
  amount: number;
  paid_amount: number;
  currency: string;
  status: InvoiceStatus;
}

export interface ClientPayment {
  id: number;
  invoice_id: number;
  client_id: number;
  client_name: string;
  paid_on: string;
  amount: number;
  method: PaymentMethod;
  reference: string;
}

export interface MonthlyCompensation {
  month: string;
  gross: number;
  net: number;
  deductions: number;
}

export interface PersonalFinanceWorkspace {
  annualGross: number;
  annualDeductions: number;
  annualNet: number;
  myPayslips: PayslipRecord[];
  compensationTrend: MonthlyCompensation[];
}

export interface PayrollWorkspace {
  totalPayroll: number;
  pendingPayslips: number;
  processedPayslips: number;
  paidPayslips: number;
  openBatches: number;
  payslips: PayslipRecord[];
  batches: PayrollBatch[];
  lineItemTypes: PayslipItemType[];
}

export interface ClientFinanceWorkspace {
  totalInvoiced: number;
  totalReceived: number;
  outstanding: number;
  overdueAmount: number;
  invoices: ClientInvoice[];
  payments: ClientPayment[];
}

export interface FinanceWorkspaceData {
  roleLabel: string;
  personalFinance: PersonalFinanceWorkspace | null;
  payroll: PayrollWorkspace | null;
  clientFinance: ClientFinanceWorkspace | null;
}

const wait = (ms = 160) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const employeeDirectory = [
  { id: 101, name: 'Muhammad Asnan', designation: 'Frontend Engineer' },
  { id: 102, name: 'Areeb Hassan', designation: 'Engineering Manager' },
  { id: 103, name: 'Sarah Khan', designation: 'Product Designer' },
  { id: 104, name: 'Bilal Ahmed', designation: 'Backend Engineer' },
  { id: 105, name: 'Zain Ali', designation: 'QA Engineer' },
  { id: 106, name: 'Emma Collins', designation: 'HR Operations Specialist' },
  { id: 108, name: 'Omar Siddiqui', designation: 'Data Analyst' },
  { id: 900, name: 'Hira Malik', designation: 'HR Director' },
];

const byEmployeeId = (employeeId: number) => {
  const row = employeeDirectory.find((employee) => employee.id === employeeId);
  if (!row) {
    return { id: employeeId, name: `Employee ${employeeId}`, designation: 'Staff Member' };
  }
  return row;
};

const lineItemTypesDb: PayslipItemType[] = [
  { id: 1, description: 'Basic Salary', fixed_amount: null, percentage: null, is_positive: '+', taxable: true, source_auto: true, order: 1 },
  { id: 2, description: 'Housing Allowance', fixed_amount: null, percentage: 20, is_positive: '+', taxable: true, source_auto: true, order: 2 },
  { id: 3, description: 'Performance Bonus', fixed_amount: null, percentage: null, is_positive: '+', taxable: true, source_auto: false, order: 3 },
  { id: 4, description: 'Income Tax', fixed_amount: null, percentage: 18, is_positive: '-', taxable: false, source_auto: true, order: 4 },
  { id: 5, description: 'Social Security', fixed_amount: null, percentage: 4, is_positive: '-', taxable: false, source_auto: true, order: 5 },
  { id: 6, description: 'Loan Adjustment', fixed_amount: null, percentage: null, is_positive: '-', taxable: false, source_auto: false, order: 6 },
];

const toPayslipLineItems = (gross: number, bonus: number, loan: number): PayslipLineItem[] => {
  const housing = Math.round(gross * 0.2);
  const incomeTax = Math.round((gross + housing + bonus) * 0.18);
  const socialSecurity = Math.round((gross + housing) * 0.04);

  return [
    { id: 11, description: 'Basic Salary', amount: gross, is_positive: '+', taxable: true, source_auto: true },
    { id: 12, description: 'Housing Allowance', amount: housing, is_positive: '+', taxable: true, source_auto: true },
    { id: 13, description: 'Performance Bonus', amount: bonus, is_positive: '+', taxable: true, source_auto: false },
    { id: 14, description: 'Income Tax', amount: incomeTax, is_positive: '-', taxable: false, source_auto: true },
    { id: 15, description: 'Social Security', amount: socialSecurity, is_positive: '-', taxable: false, source_auto: true },
    { id: 16, description: 'Loan Adjustment', amount: loan, is_positive: '-', taxable: false, source_auto: false },
  ];
};

const makePayslip = (
  id: number,
  batchId: number,
  employeeId: number,
  periodStart: string,
  periodEnd: string,
  gross: number,
  bonus: number,
  loan: number,
  status: PayslipStatus,
  generatedAt: string,
  paidAt?: string
): PayslipRecord => {
  const employee = byEmployeeId(employeeId);
  const items = toPayslipLineItems(gross, bonus, loan);
  const totalIncome = items.filter((item) => item.is_positive === '+').reduce((sum, item) => sum + item.amount, 0);
  const deductions = items.filter((item) => item.is_positive === '-').reduce((sum, item) => sum + item.amount, 0);
  const taxableIncome = gross + Math.round(gross * 0.2) + bonus;

  return {
    id,
    batch_id: batchId,
    employee_id: employee.id,
    employee_name: employee.name,
    designation: employee.designation,
    period_start: periodStart,
    period_end: periodEnd,
    gross_salary: totalIncome,
    taxable_income: taxableIncome,
    deductions,
    net_salary: totalIncome - deductions,
    status,
    generated_at: generatedAt,
    paid_at: paidAt,
    payslip_line_items: items,
  };
};

let payslipsDb: PayslipRecord[] = [
  makePayslip(5001, 7001, 101, '2026-01-01', '2026-01-31', 7200, 450, 0, 'Paid', '2026-02-02T08:00:00Z', '2026-02-03T12:00:00Z'),
  makePayslip(5002, 7001, 102, '2026-01-01', '2026-01-31', 9800, 800, 0, 'Paid', '2026-02-02T08:00:00Z', '2026-02-03T12:00:00Z'),
  makePayslip(5003, 7001, 103, '2026-01-01', '2026-01-31', 6800, 350, 0, 'Paid', '2026-02-02T08:00:00Z', '2026-02-03T12:00:00Z'),
  makePayslip(5004, 7001, 104, '2026-01-01', '2026-01-31', 7500, 500, 0, 'Paid', '2026-02-02T08:00:00Z', '2026-02-03T12:00:00Z'),
  makePayslip(5005, 7002, 101, '2026-02-01', '2026-02-28', 7200, 250, 0, 'Processed', '2026-03-02T08:00:00Z'),
  makePayslip(5006, 7002, 102, '2026-02-01', '2026-02-28', 9800, 650, 0, 'Processed', '2026-03-02T08:00:00Z'),
  makePayslip(5007, 7002, 103, '2026-02-01', '2026-02-28', 6800, 450, 0, 'Processed', '2026-03-02T08:00:00Z'),
  makePayslip(5008, 7002, 104, '2026-02-01', '2026-02-28', 7500, 550, 120, 'Processed', '2026-03-02T08:00:00Z'),
  makePayslip(5009, 7003, 101, '2026-03-01', '2026-03-31', 7200, 0, 0, 'Draft', '2026-03-29T08:00:00Z'),
  makePayslip(5010, 7003, 102, '2026-03-01', '2026-03-31', 9800, 0, 0, 'Draft', '2026-03-29T08:00:00Z'),
  makePayslip(5011, 7003, 103, '2026-03-01', '2026-03-31', 6800, 0, 0, 'Draft', '2026-03-29T08:00:00Z'),
  makePayslip(5012, 7003, 104, '2026-03-01', '2026-03-31', 7500, 0, 0, 'Draft', '2026-03-29T08:00:00Z'),
];

let batchesDb: PayrollBatch[] = [
  {
    id: 7001,
    month: 'Jan 2026',
    period_start: '2026-01-01',
    period_end: '2026-01-31',
    status: 'paid',
    payslip_ids: [5001, 5002, 5003, 5004],
    payslip_count: 4,
    total_net_salary: payslipsDb.filter((row) => [5001, 5002, 5003, 5004].includes(row.id)).reduce((sum, row) => sum + row.net_salary, 0),
    created_at: '2026-02-01T10:00:00Z',
  },
  {
    id: 7002,
    month: 'Feb 2026',
    period_start: '2026-02-01',
    period_end: '2026-02-28',
    status: 'processed',
    payslip_ids: [5005, 5006, 5007, 5008],
    payslip_count: 4,
    total_net_salary: payslipsDb.filter((row) => [5005, 5006, 5007, 5008].includes(row.id)).reduce((sum, row) => sum + row.net_salary, 0),
    created_at: '2026-03-01T10:00:00Z',
  },
  {
    id: 7003,
    month: 'Mar 2026',
    period_start: '2026-03-01',
    period_end: '2026-03-31',
    status: 'draft',
    payslip_ids: [5009, 5010, 5011, 5012],
    payslip_count: 4,
    total_net_salary: payslipsDb.filter((row) => [5009, 5010, 5011, 5012].includes(row.id)).reduce((sum, row) => sum + row.net_salary, 0),
    created_at: '2026-03-29T10:00:00Z',
  },
];

let invoicesDb: ClientInvoice[] = [
  {
    id: 9001,
    client_id: 1201,
    client_name: 'Acme Corp',
    project: 'Platform Revamp',
    reference: 'INV-2026-001',
    issue_date: '2026-01-10',
    due_date: '2026-02-10',
    amount: 24500,
    paid_amount: 24500,
    currency: 'USD',
    status: 'Paid',
  },
  {
    id: 9002,
    client_id: 1201,
    client_name: 'Acme Corp',
    project: 'Managed Delivery',
    reference: 'INV-2026-002',
    issue_date: '2026-02-12',
    due_date: '2026-03-12',
    amount: 18400,
    paid_amount: 10000,
    currency: 'USD',
    status: 'Partially Paid',
  },
  {
    id: 9003,
    client_id: 1202,
    client_name: 'Global Bank',
    project: 'Regulatory Reporting',
    reference: 'INV-2026-003',
    issue_date: '2026-02-05',
    due_date: '2026-03-05',
    amount: 31200,
    paid_amount: 0,
    currency: 'USD',
    status: 'Overdue',
  },
  {
    id: 9004,
    client_id: 1203,
    client_name: 'Northwind Retail',
    project: 'Data Warehouse',
    reference: 'INV-2026-004',
    issue_date: '2026-03-01',
    due_date: '2026-03-31',
    amount: 22800,
    paid_amount: 0,
    currency: 'USD',
    status: 'Sent',
  },
];

let paymentsDb: ClientPayment[] = [
  {
    id: 10001,
    invoice_id: 9001,
    client_id: 1201,
    client_name: 'Acme Corp',
    paid_on: '2026-02-08',
    amount: 24500,
    method: 'Wire',
    reference: 'PAY-ACME-021',
  },
  {
    id: 10002,
    invoice_id: 9002,
    client_id: 1201,
    client_name: 'Acme Corp',
    paid_on: '2026-03-01',
    amount: 10000,
    method: 'Bank Transfer',
    reference: 'PAY-ACME-024',
  },
];

const roleLabel = (role: UserRole) => {
  if (role === UserRole.ADMIN) return 'Finance Control Center';
  if (role === UserRole.HR) return 'People Finance Operations';
  if (role === UserRole.CLIENT) return 'Client Billing Workspace';
  if (role === UserRole.MANAGER) return 'My Compensation Workspace';
  return 'My Finance Workspace';
};

const computePersonalFinance = (employeeId: number): PersonalFinanceWorkspace | null => {
  const myPayslips = payslipsDb
    .filter((payslip) => payslip.employee_id === employeeId)
    .sort((a, b) => new Date(b.period_end).getTime() - new Date(a.period_end).getTime());

  if (myPayslips.length === 0) return null;

  const annualGross = myPayslips.reduce((sum, payslip) => sum + payslip.gross_salary, 0);
  const annualDeductions = myPayslips.reduce((sum, payslip) => sum + payslip.deductions, 0);
  const annualNet = myPayslips.reduce((sum, payslip) => sum + payslip.net_salary, 0);

  const compensationTrend = myPayslips
    .slice()
    .reverse()
    .map((payslip) => {
      const date = new Date(payslip.period_end);
      return {
        month: date.toLocaleDateString('en-US', { month: 'short' }),
        gross: payslip.gross_salary,
        net: payslip.net_salary,
        deductions: payslip.deductions,
      };
    });

  return {
    annualGross,
    annualDeductions,
    annualNet,
    myPayslips,
    compensationTrend,
  };
};

const computePayrollWorkspace = (): PayrollWorkspace => {
  const totalPayroll = payslipsDb.reduce((sum, payslip) => sum + payslip.net_salary, 0);
  const pendingPayslips = payslipsDb.filter((payslip) => payslip.status === 'Draft').length;
  const processedPayslips = payslipsDb.filter((payslip) => payslip.status === 'Processed').length;
  const paidPayslips = payslipsDb.filter((payslip) => payslip.status === 'Paid').length;
  const openBatches = batchesDb.filter((batch) => batch.status !== 'paid').length;

  return {
    totalPayroll,
    pendingPayslips,
    processedPayslips,
    paidPayslips,
    openBatches,
    payslips: payslipsDb.slice().sort((a, b) => new Date(b.generated_at).getTime() - new Date(a.generated_at).getTime()),
    batches: batchesDb.slice().sort((a, b) => b.id - a.id),
    lineItemTypes: lineItemTypesDb.slice().sort((a, b) => a.order - b.order),
  };
};

const computeClientFinance = (role: UserRole, userId: number): ClientFinanceWorkspace | null => {
  const visibleInvoices = role === UserRole.CLIENT
    ? invoicesDb.filter((invoice) => invoice.client_id === userId)
    : invoicesDb;

  if (visibleInvoices.length === 0) return null;

  const visibleInvoiceIds = new Set(visibleInvoices.map((invoice) => invoice.id));
  const visiblePayments = paymentsDb
    .filter((payment) => visibleInvoiceIds.has(payment.invoice_id))
    .slice()
    .sort((a, b) => new Date(b.paid_on).getTime() - new Date(a.paid_on).getTime());

  const totalInvoiced = visibleInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  const totalReceived = visibleInvoices.reduce((sum, invoice) => sum + invoice.paid_amount, 0);
  const outstanding = visibleInvoices.reduce((sum, invoice) => sum + Math.max(0, invoice.amount - invoice.paid_amount), 0);
  const overdueAmount = visibleInvoices
    .filter((invoice) => invoice.status === 'Overdue')
    .reduce((sum, invoice) => sum + Math.max(0, invoice.amount - invoice.paid_amount), 0);

  return {
    totalInvoiced,
    totalReceived,
    outstanding,
    overdueAmount,
    invoices: visibleInvoices.slice().sort((a, b) => new Date(b.issue_date).getTime() - new Date(a.issue_date).getTime()),
    payments: visiblePayments,
  };
};

const refreshBatchTotals = () => {
  batchesDb = batchesDb.map((batch) => {
    const batchPayslips = payslipsDb.filter((payslip) => batch.payslip_ids.includes(payslip.id));
    let status: BatchStatus = 'draft';

    if (batchPayslips.every((payslip) => payslip.status === 'Paid')) {
      status = 'paid';
    } else if (batchPayslips.some((payslip) => payslip.status === 'Processed' || payslip.status === 'Paid')) {
      status = 'processed';
    }

    return {
      ...batch,
      status,
      payslip_count: batchPayslips.length,
      total_net_salary: batchPayslips.reduce((sum, payslip) => sum + payslip.net_salary, 0),
    };
  });
};

const resolveInvoiceStatus = (invoice: ClientInvoice): InvoiceStatus => {
  const remaining = Math.max(0, invoice.amount - invoice.paid_amount);

  if (remaining === 0) return 'Paid';
  if (invoice.paid_amount > 0) return 'Partially Paid';

  const due = new Date(invoice.due_date).getTime();
  if (due < Date.now()) return 'Overdue';

  return invoice.status === 'Draft' ? 'Draft' : 'Sent';
};

export const mockFinanceService = {
  async getWorkspace(userId: number, role: UserRole): Promise<FinanceWorkspaceData> {
    await wait();

    const personalFinance = [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR].includes(role)
      ? computePersonalFinance(userId)
      : null;

    const payroll = [UserRole.ADMIN, UserRole.HR].includes(role)
      ? computePayrollWorkspace()
      : null;

    const clientFinance = [UserRole.ADMIN, UserRole.HR, UserRole.CLIENT].includes(role)
      ? computeClientFinance(role, userId)
      : null;

    return clone({
      roleLabel: roleLabel(role),
      personalFinance,
      payroll,
      clientFinance,
    });
  },

  async getPayslipById(payslipId: number): Promise<PayslipRecord | null> {
    await wait(100);
    const payslip = payslipsDb.find((row) => row.id === payslipId);
    return payslip ? clone(payslip) : null;
  },

  async markPayslipPaid(payslipId: number): Promise<PayslipRecord> {
    await wait(120);

    const payslip = payslipsDb.find((row) => row.id === payslipId);
    if (!payslip) {
      throw new Error('Payslip not found.');
    }

    payslip.status = 'Paid';
    payslip.paid_at = new Date().toISOString();

    refreshBatchTotals();
    return clone(payslip);
  },

  async runPayrollBatch(batchId: number): Promise<PayrollBatch> {
    await wait(140);

    const batch = batchesDb.find((row) => row.id === batchId);
    if (!batch) {
      throw new Error('Payroll batch not found.');
    }

    payslipsDb = payslipsDb.map((payslip) => {
      if (!batch.payslip_ids.includes(payslip.id)) return payslip;
      if (payslip.status === 'Draft') {
        return { ...payslip, status: 'Processed' as PayslipStatus };
      }
      return payslip;
    });

    refreshBatchTotals();

    const updatedBatch = batchesDb.find((row) => row.id === batchId);
    if (!updatedBatch) throw new Error('Payroll batch refresh failed.');
    return clone(updatedBatch);
  },

  async createInvoice(input: {
    client_id: number;
    client_name: string;
    project: string;
    amount: number;
    issue_date: string;
    due_date: string;
    currency?: string;
  }): Promise<ClientInvoice> {
    await wait(140);

    if (!input.client_name.trim() || !input.project.trim()) {
      throw new Error('Client and project details are required.');
    }

    if (!Number.isFinite(input.amount) || input.amount <= 0) {
      throw new Error('Invoice amount must be greater than zero.');
    }

    const nextId = Math.max(0, ...invoicesDb.map((row) => row.id)) + 1;

    const invoice: ClientInvoice = {
      id: nextId,
      client_id: input.client_id,
      client_name: input.client_name.trim(),
      project: input.project.trim(),
      reference: `INV-${new Date().getFullYear()}-${String(nextId).padStart(3, '0')}`,
      issue_date: input.issue_date,
      due_date: input.due_date,
      amount: Math.round(input.amount),
      paid_amount: 0,
      currency: input.currency || 'USD',
      status: 'Sent',
    };

    invoicesDb = [invoice, ...invoicesDb];
    return clone(invoice);
  },

  async recordPayment(input: {
    invoice_id: number;
    amount: number;
    method: PaymentMethod;
  }): Promise<ClientInvoice> {
    await wait(150);

    const invoice = invoicesDb.find((row) => row.id === input.invoice_id);
    if (!invoice) {
      throw new Error('Invoice not found.');
    }

    if (!Number.isFinite(input.amount) || input.amount <= 0) {
      throw new Error('Payment amount must be greater than zero.');
    }

    const balance = Math.max(0, invoice.amount - invoice.paid_amount);
    if (input.amount > balance) {
      throw new Error('Payment amount exceeds outstanding balance.');
    }

    invoice.paid_amount += Math.round(input.amount);
    invoice.status = resolveInvoiceStatus(invoice);

    const paymentId = Math.max(0, ...paymentsDb.map((row) => row.id)) + 1;
    paymentsDb = [
      {
        id: paymentId,
        invoice_id: invoice.id,
        client_id: invoice.client_id,
        client_name: invoice.client_name,
        paid_on: new Date().toISOString(),
        amount: Math.round(input.amount),
        method: input.method,
        reference: `PAY-${invoice.client_name.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)}-${paymentId}`,
      },
      ...paymentsDb,
    ];

    return clone(invoice);
  },
};
