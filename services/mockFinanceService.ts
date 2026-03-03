import { UserRole } from '../types';

export type PayslipStatus = 'Draft' | 'Processed' | 'Paid';
export type BatchStatus = 'draft' | 'processed' | 'paid';
export type InvoiceStatus = 'Draft' | 'Sent' | 'Partially Paid' | 'Paid' | 'Overdue';
export type PaymentMethod = 'Bank Transfer' | 'Card' | 'Wire';
export type LineOfService = 'TRDev' | 'TRBuild' | 'TRFinance' | 'Corporate';
export type AccountCategory = 'Asset' | 'Liability' | 'Revenue' | 'Expense' | 'Equity';
export type ExpenseStatus = 'Draft' | 'Submitted' | 'Approved' | 'Rejected' | 'Paid';
export type SalaryComponentType = 'Basic' | 'Allowance' | 'Deduction';
export type SalaryCalculationType = 'Fixed' | 'Percentage';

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

export interface Expense {
  id: number;
  employee_id: number;
  employee_name: string;
  line_of_service: LineOfService;
  category: string;
  description: string;
  amount: number;
  currency: string;
  expense_date: string;
  status: ExpenseStatus;
  submitted_at: string;
  approved_by?: string;
  approved_at?: string;
  account_code?: string;
}

export interface ChartOfAccount {
  id: number;
  code: string;
  name: string;
  category: AccountCategory;
  line_of_service?: LineOfService;
  balance: number;
  is_active: boolean;
}

export interface Asset {
  id: number;
  name: string;
  category: string;
  acquisition_date: string;
  acquisition_cost: number;
  current_value: number;
  depreciation_rate: number;
  line_of_service?: LineOfService;
}

export interface Liability {
  id: number;
  name: string;
  category: string;
  amount: number;
  due_date: string;
  creditor: string;
  status: 'Current' | 'Overdue' | 'Paid';
}

export interface AccountsPayable {
  id: number;
  vendor: string;
  invoice_reference: string;
  amount: number;
  due_date: string;
  status: 'Pending' | 'Scheduled' | 'Paid';
  line_of_service: LineOfService;
}

export interface AccountsReceivable {
  id: number;
  client_name: string;
  invoice_reference: string;
  amount: number;
  due_date: string;
  status: 'Current' | 'Overdue';
  line_of_service: LineOfService;
}

export interface IncomeStatement {
  line_of_service: LineOfService;
  revenue: number;
  cost_of_revenue: number;
  gross_profit: number;
  operating_expenses: number;
  operating_income: number;
  net_income: number;
}

export interface SalaryComponent {
  id: number;
  name: string;
  description: string;
  type: SalaryComponentType;
  calculation_type: SalaryCalculationType;
  amount: number;
  percentage?: number;
  order: number;
  is_active: boolean;
  is_taxable: boolean;
  effective_from: string;
}

export interface EmployeeSalaryStructure {
  id: number;
  employee_id: number;
  employee_name: string;
  effective_date: string;
  basic_salary: number;
  components: SalaryComponent[];
  gross_salary: number;
  total_deductions: number;
  net_salary: number;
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
  salaryComponents: SalaryComponent[];
  employeeSalaryStructures: EmployeeSalaryStructure[];
}

export interface ClientFinanceWorkspace {
  totalInvoiced: number;
  totalReceived: number;
  outstanding: number;
  overdueAmount: number;
  invoices: ClientInvoice[];
  payments: ClientPayment[];
}

export interface FinanceControlWorkspace {
  expenses: Expense[];
  chartOfAccounts: ChartOfAccount[];
  assets: Asset[];
  liabilities: Liability[];
  accountsPayable: AccountsPayable[];
  accountsReceivable: AccountsReceivable[];
  incomeStatements: IncomeStatement[];
  totalRevenue: number;
  totalExpenses: number;
  netIncome: number;
  totalAssets: number;
  totalLiabilities: number;
  equity: number;
}

export interface FinanceWorkspaceData {
  roleLabel: string;
  personalFinance: PersonalFinanceWorkspace | null;
  payroll: PayrollWorkspace | null;
  clientFinance: ClientFinanceWorkspace | null;
  financeControl: FinanceControlWorkspace | null;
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

const salaryComponentsDb: SalaryComponent[] = [
  // Basic
  { id: 1, name: 'Basic Salary', description: 'Base monthly salary', type: 'Basic', calculation_type: 'Fixed', amount: 0, order: 1, is_active: true, is_taxable: true, effective_from: '2025-01-01' },
  
  // Allowances
  { id: 2, name: 'Housing Allowance', description: 'Monthly housing/rent allowance', type: 'Allowance', calculation_type: 'Percentage', amount: 0, percentage: 20, order: 2, is_active: true, is_taxable: true, effective_from: '2025-01-01' },
  { id: 3, name: 'Medical Allowance', description: 'Health and medical allowance', type: 'Allowance', calculation_type: 'Fixed', amount: 500, order: 3, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
  { id: 4, name: 'Travel Allowance', description: 'Daily travel/commute allowance', type: 'Allowance', calculation_type: 'Fixed', amount: 300, order: 4, is_active: true, is_taxable: true, effective_from: '2025-01-01' },
  { id: 5, name: 'Meal Allowance', description: 'Daily meal/food allowance', type: 'Allowance', calculation_type: 'Fixed', amount: 200, order: 5, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
  { id: 6, name: 'Performance Bonus', description: 'Monthly performance-based bonus', type: 'Allowance', calculation_type: 'Percentage', amount: 0, percentage: 10, order: 6, is_active: true, is_taxable: true, effective_from: '2025-01-01' },
  { id: 7, name: 'Mobile Allowance', description: 'Mobile/communication allowance', type: 'Allowance', calculation_type: 'Fixed', amount: 150, order: 7, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
  { id: 8, name: 'Retention Bonus', description: 'Retention incentive allowance', type: 'Allowance', calculation_type: 'Fixed', amount: 0, order: 8, is_active: true, is_taxable: true, effective_from: '2025-01-01' },
  
  // Deductions
  { id: 9, name: 'Income Tax', description: 'Income tax deduction', type: 'Deduction', calculation_type: 'Percentage', amount: 0, percentage: 18, order: 9, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
  { id: 10, name: 'Social Security', description: 'Social security contribution', type: 'Deduction', calculation_type: 'Percentage', amount: 0, percentage: 5, order: 10, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
  { id: 11, name: 'Health Insurance', description: 'Health insurance premium', type: 'Deduction', calculation_type: 'Fixed', amount: 450, order: 11, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
  { id: 12, name: 'Pension Contribution', description: 'Retirement/pension fund contribution', type: 'Deduction', calculation_type: 'Percentage', amount: 0, percentage: 8, order: 12, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
  { id: 13, name: 'Loan Repayment', description: 'Employee loan repayment', type: 'Deduction', calculation_type: 'Fixed', amount: 0, order: 13, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
  { id: 14, name: 'Professional Fee', description: 'Professional development fee', type: 'Deduction', calculation_type: 'Fixed', amount: 0, order: 14, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
];

const employeeSalaryStructuresDb: EmployeeSalaryStructure[] = [
  {
    id: 1,
    employee_id: 101,
    employee_name: 'Muhammad Asnan',
    effective_date: '2025-01-01',
    basic_salary: 5000,
    components: [
      { id: 1, name: 'Basic Salary', description: 'Base monthly salary', type: 'Basic', calculation_type: 'Fixed', amount: 5000, order: 1, is_active: true, is_taxable: true, effective_from: '2025-01-01' },
      { id: 2, name: 'Housing Allowance', description: 'Monthly housing/rent allowance', type: 'Allowance', calculation_type: 'Percentage', amount: 0, percentage: 20, order: 2, is_active: true, is_taxable: true, effective_from: '2025-01-01' },
      { id: 3, name: 'Medical Allowance', description: 'Health and medical allowance', type: 'Allowance', calculation_type: 'Fixed', amount: 500, order: 3, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
      { id: 4, name: 'Travel Allowance', description: 'Daily travel/commute allowance', type: 'Allowance', calculation_type: 'Fixed', amount: 300, order: 4, is_active: true, is_taxable: true, effective_from: '2025-01-01' },
      { id: 5, name: 'Meal Allowance', description: 'Daily meal/food allowance', type: 'Allowance', calculation_type: 'Fixed', amount: 200, order: 5, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
      { id: 9, name: 'Income Tax', description: 'Income tax deduction', type: 'Deduction', calculation_type: 'Percentage', amount: 0, percentage: 18, order: 9, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
      { id: 10, name: 'Social Security', description: 'Social security contribution', type: 'Deduction', calculation_type: 'Percentage', amount: 0, percentage: 5, order: 10, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
      { id: 11, name: 'Health Insurance', description: 'Health insurance premium', type: 'Deduction', calculation_type: 'Fixed', amount: 450, order: 11, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
      { id: 12, name: 'Pension Contribution', description: 'Retirement/pension fund contribution', type: 'Deduction', calculation_type: 'Percentage', amount: 0, percentage: 8, order: 12, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
    ],
    gross_salary: 0,
    total_deductions: 0,
    net_salary: 0,
  },
  {
    id: 2,
    employee_id: 102,
    employee_name: 'Areeb Hassan',
    effective_date: '2025-01-01',
    basic_salary: 8000,
    components: [
      { id: 1, name: 'Basic Salary', description: 'Base monthly salary', type: 'Basic', calculation_type: 'Fixed', amount: 8000, order: 1, is_active: true, is_taxable: true, effective_from: '2025-01-01' },
      { id: 2, name: 'Housing Allowance', description: 'Monthly housing/rent allowance', type: 'Allowance', calculation_type: 'Percentage', amount: 0, percentage: 25, order: 2, is_active: true, is_taxable: true, effective_from: '2025-01-01' },
      { id: 3, name: 'Medical Allowance', description: 'Health and medical allowance', type: 'Allowance', calculation_type: 'Fixed', amount: 750, order: 3, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
      { id: 4, name: 'Travel Allowance', description: 'Daily travel/commute allowance', type: 'Allowance', calculation_type: 'Fixed', amount: 400, order: 4, is_active: true, is_taxable: true, effective_from: '2025-01-01' },
      { id: 6, name: 'Performance Bonus', description: 'Monthly performance-based bonus', type: 'Allowance', calculation_type: 'Percentage', amount: 0, percentage: 15, order: 6, is_active: true, is_taxable: true, effective_from: '2025-01-01' },
      { id: 9, name: 'Income Tax', description: 'Income tax deduction', type: 'Deduction', calculation_type: 'Percentage', amount: 0, percentage: 20, order: 9, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
      { id: 10, name: 'Social Security', description: 'Social security contribution', type: 'Deduction', calculation_type: 'Percentage', amount: 0, percentage: 6, order: 10, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
      { id: 11, name: 'Health Insurance', description: 'Health insurance premium', type: 'Deduction', calculation_type: 'Fixed', amount: 600, order: 11, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
      { id: 12, name: 'Pension Contribution', description: 'Retirement/pension fund contribution', type: 'Deduction', calculation_type: 'Percentage', amount: 0, percentage: 10, order: 12, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
    ],
    gross_salary: 0,
    total_deductions: 0,
    net_salary: 0,
  },
  {
    id: 3,
    employee_id: 103,
    employee_name: 'Sarah Khan',
    effective_date: '2025-01-01',
    basic_salary: 6500,
    components: [
      { id: 1, name: 'Basic Salary', description: 'Base monthly salary', type: 'Basic', calculation_type: 'Fixed', amount: 6500, order: 1, is_active: true, is_taxable: true, effective_from: '2025-01-01' },
      { id: 2, name: 'Housing Allowance', description: 'Monthly housing/rent allowance', type: 'Allowance', calculation_type: 'Percentage', amount: 0, percentage: 20, order: 2, is_active: true, is_taxable: true, effective_from: '2025-01-01' },
      { id: 3, name: 'Medical Allowance', description: 'Health and medical allowance', type: 'Allowance', calculation_type: 'Fixed', amount: 600, order: 3, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
      { id: 4, name: 'Travel Allowance', description: 'Daily travel/commute allowance', type: 'Allowance', calculation_type: 'Fixed', amount: 300, order: 4, is_active: true, is_taxable: true, effective_from: '2025-01-01' },
      { id: 5, name: 'Meal Allowance', description: 'Daily meal/food allowance', type: 'Allowance', calculation_type: 'Fixed', amount: 200, order: 5, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
      { id: 9, name: 'Income Tax', description: 'Income tax deduction', type: 'Deduction', calculation_type: 'Percentage', amount: 0, percentage: 18, order: 9, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
      { id: 10, name: 'Social Security', description: 'Social security contribution', type: 'Deduction', calculation_type: 'Percentage', amount: 0, percentage: 5, order: 10, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
      { id: 11, name: 'Health Insurance', description: 'Health insurance premium', type: 'Deduction', calculation_type: 'Fixed', amount: 500, order: 11, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
      { id: 12, name: 'Pension Contribution', description: 'Retirement/pension fund contribution', type: 'Deduction', calculation_type: 'Percentage', amount: 0, percentage: 8, order: 12, is_active: true, is_taxable: false, effective_from: '2025-01-01' },
    ],
    gross_salary: 0,
    total_deductions: 0,
    net_salary: 0,
  },
];

const lineItemTypesDb: PayslipItemType[] = [
  { id: 1, description: 'Basic Salary', fixed_amount: null, percentage: null, is_positive: '+', taxable: true, source_auto: true, order: 1 },
  { id: 2, description: 'Housing Allowance', fixed_amount: null, percentage: 20, is_positive: '+', taxable: true, source_auto: true, order: 2 },
  { id: 3, description: 'Performance Bonus', fixed_amount: null, percentage: null, is_positive: '+', taxable: true, source_auto: false, order: 3 },
  { id: 4, description: 'Income Tax', fixed_amount: null, percentage: 18, is_positive: '-', taxable: false, source_auto: true, order: 4 },
  { id: 5, description: 'Social Security', fixed_amount: null, percentage: 4, is_positive: '-', taxable: false, source_auto: true, order: 5 },
  { id: 6, description: 'Loan Adjustment', fixed_amount: null, percentage: null, is_positive: '-', taxable: false, source_auto: false, order: 6 },
];

let expensesDb: Expense[] = [
  {
    id: 1,
    employee_id: 102,
    employee_name: 'Areeb Hassan',
    line_of_service: 'TRDev',
    category: 'Travel',
    description: 'Client meeting in Dubai',
    amount: 2500,
    currency: 'USD',
    expense_date: '2026-02-15',
    status: 'Approved',
    submitted_at: '2026-02-16T10:00:00Z',
    approved_by: 'Hira Malik',
    approved_at: '2026-02-17T14:30:00Z',
    account_code: '6100',
  },
  {
    id: 2,
    employee_id: 101,
    employee_name: 'Muhammad Asnan',
    line_of_service: 'TRDev',
    category: 'Software',
    description: 'Figma Pro subscription',
    amount: 144,
    currency: 'USD',
    expense_date: '2026-02-01',
    status: 'Paid',
    submitted_at: '2026-02-02T09:00:00Z',
    approved_by: 'Hira Malik',
    approved_at: '2026-02-03T11:00:00Z',
    account_code: '6200',
  },
  {
    id: 3,
    employee_id: 103,
    employee_name: 'Sarah Khan',
    line_of_service: 'TRBuild',
    category: 'Office Supplies',
    description: 'Whiteboard markers and sticky notes',
    amount: 85,
    currency: 'USD',
    expense_date: '2026-02-20',
    status: 'Submitted',
    submitted_at: '2026-02-21T08:00:00Z',
    account_code: '6300',
  },
  {
    id: 4,
    employee_id: 104,
    employee_name: 'Bilal Ahmed',
    line_of_service: 'TRFinance',
    category: 'Training',
    description: 'AWS certification exam fee',
    amount: 300,
    currency: 'USD',
    expense_date: '2026-02-25',
    status: 'Approved',
    submitted_at: '2026-02-26T12:00:00Z',
    approved_by: 'Hira Malik',
    approved_at: '2026-02-27T09:00:00Z',
    account_code: '6400',
  },
];

const chartOfAccountsDb: ChartOfAccount[] = [
  // Revenue Accounts
  { id: 1, code: '4000', name: 'Service Revenue - TRDev', category: 'Revenue', line_of_service: 'TRDev', balance: 850000, is_active: true },
  { id: 2, code: '4100', name: 'Service Revenue - TRBuild', category: 'Revenue', line_of_service: 'TRBuild', balance: 620000, is_active: true },
  { id: 3, code: '4200', name: 'Service Revenue - TRFinance', category: 'Revenue', line_of_service: 'TRFinance', balance: 420000, is_active: true },
  { id: 4, code: '4300', name: 'Consulting Revenue', category: 'Revenue', line_of_service: 'Corporate', balance: 180000, is_active: true },
  
  // Expense Accounts
  { id: 5, code: '6000', name: 'Salaries & Wages', category: 'Expense', balance: 780000, is_active: true },
  { id: 6, code: '6100', name: 'Travel & Entertainment', category: 'Expense', balance: 45000, is_active: true },
  { id: 7, code: '6200', name: 'Software & Licenses', category: 'Expense', balance: 82000, is_active: true },
  { id: 8, code: '6300', name: 'Office Supplies', category: 'Expense', balance: 12000, is_active: true },
  { id: 9, code: '6400', name: 'Training & Development', category: 'Expense', balance: 28000, is_active: true },
  { id: 10, code: '6500', name: 'Marketing & Advertising', category: 'Expense', balance: 65000, is_active: true },
  
  // Asset Accounts
  { id: 11, code: '1000', name: 'Cash & Bank', category: 'Asset', balance: 450000, is_active: true },
  { id: 12, code: '1100', name: 'Accounts Receivable', category: 'Asset', balance: 320000, is_active: true },
  { id: 13, code: '1500', name: 'Computer Equipment', category: 'Asset', balance: 185000, is_active: true },
  { id: 14, code: '1600', name: 'Office Furniture', category: 'Asset', balance: 95000, is_active: true },
  
  // Liability Accounts
  { id: 15, code: '2000', name: 'Accounts Payable', category: 'Liability', balance: 125000, is_active: true },
  { id: 16, code: '2100', name: 'Salaries Payable', category: 'Liability', balance: 180000, is_active: true },
  { id: 17, code: '2200', name: 'Tax Payable', category: 'Liability', balance: 95000, is_active: true },
  
  // Equity Accounts
  { id: 18, code: '3000', name: 'Retained Earnings', category: 'Equity', balance: 620000, is_active: true },
  { id: 19, code: '3100', name: 'Current Year Earnings', category: 'Equity', balance: 225000, is_active: true },
];

const assetsDb: Asset[] = [
  {
    id: 1,
    name: 'MacBook Pro Fleet (15 units)',
    category: 'Computer Equipment',
    acquisition_date: '2025-06-15',
    acquisition_cost: 45000,
    current_value: 38250,
    depreciation_rate: 20,
    line_of_service: 'TRDev',
  },
  {
    id: 2,
    name: 'Dell Workstations (10 units)',
    category: 'Computer Equipment',
    acquisition_date: '2025-08-20',
    acquisition_cost: 28000,
    current_value: 25200,
    depreciation_rate: 15,
    line_of_service: 'TRBuild',
  },
  {
    id: 3,
    name: 'Office Furniture - Conference Rooms',
    category: 'Furniture',
    acquisition_date: '2024-12-01',
    acquisition_cost: 35000,
    current_value: 31500,
    depreciation_rate: 10,
    line_of_service: 'Corporate',
  },
  {
    id: 4,
    name: 'Server Infrastructure',
    category: 'IT Infrastructure',
    acquisition_date: '2025-03-10',
    acquisition_cost: 82000,
    current_value: 73800,
    depreciation_rate: 25,
    line_of_service: 'TRDev',
  },
];

const liabilitiesDb: Liability[] = [
  {
    id: 1,
    name: 'Office Lease Payment',
    category: 'Rent',
    amount: 18000,
    due_date: '2026-03-01',
    creditor: 'Property Management Ltd',
    status: 'Current',
  },
  {
    id: 2,
    name: 'Equipment Financing',
    category: 'Loan',
    amount: 25000,
    due_date: '2026-04-15',
    creditor: 'Tech Finance Corp',
    status: 'Current',
  },
  {
    id: 3,
    name: 'Software Licenses',
    category: 'Vendor Payable',
    amount: 12500,
    due_date: '2026-03-10',
    creditor: 'Microsoft Corporation',
    status: 'Current',
  },
];

const accountsPayableDb: AccountsPayable[] = [
  {
    id: 1,
    vendor: 'AWS Services',
    invoice_reference: 'AWS-2026-02-001',
    amount: 8500,
    due_date: '2026-03-15',
    status: 'Pending',
    line_of_service: 'TRDev',
  },
  {
    id: 2,
    vendor: 'CloudFlare Inc',
    invoice_reference: 'CF-2026-02-120',
    amount: 1200,
    due_date: '2026-03-08',
    status: 'Scheduled',
    line_of_service: 'TRBuild',
  },
  {
    id: 3,
    vendor: 'Adobe Creative Cloud',
    invoice_reference: 'ADOBE-2026-02',
    amount: 2400,
    due_date: '2026-03-01',
    status: 'Paid',
    line_of_service: 'TRDev',
  },
  {
    id: 4,
    vendor: 'LinkedIn Recruitment',
    invoice_reference: 'LI-REC-2026-02',
    amount: 5000,
    due_date: '2026-03-20',
    status: 'Pending',
    line_of_service: 'Corporate',
  },
];

const accountsReceivableDb: AccountsReceivable[] = [
  {
    id: 1,
    client_name: 'Acme Corporation',
    invoice_reference: 'INV-2026-001',
    amount: 45000,
    due_date: '2026-03-15',
    status: 'Current',
    line_of_service: 'TRDev',
  },
  {
    id: 2,
    client_name: 'Globex Industries',
    invoice_reference: 'INV-2026-002',
    amount: 32000,
    due_date: '2026-02-28',
    status: 'Overdue',
    line_of_service: 'TRBuild',
  },
  {
    id: 3,
    client_name: 'Initech Solutions',
    invoice_reference: 'INV-2026-003',
    amount: 28000,
    due_date: '2026-03-25',
    status: 'Current',
    line_of_service: 'TRFinance',
  },
  {
    id: 4,
    client_name: 'Hooli Technologies',
    invoice_reference: 'INV-2026-004',
    amount: 52000,
    due_date: '2026-03-10',
    status: 'Current',
    line_of_service: 'TRDev',
  },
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

  // Calculate salary totals for each employee structure
  const calculatedStructures = employeeSalaryStructuresDb.map(structure => {
    let grossSalary = structure.basic_salary;
    let totalDeductions = 0;
    
    // Calculate allowances and deductions
    structure.components.forEach(comp => {
      if (comp.type === 'Basic') {
        // Already included in basic salary
      } else if (comp.type === 'Allowance') {
        if (comp.calculation_type === 'Percentage') {
          grossSalary += Math.round((structure.basic_salary * (comp.percentage || 0)) / 100);
        } else {
          grossSalary += comp.amount;
        }
      } else if (comp.type === 'Deduction') {
        if (comp.calculation_type === 'Percentage') {
          totalDeductions += Math.round((grossSalary * (comp.percentage || 0)) / 100);
        } else {
          totalDeductions += comp.amount;
        }
      }
    });

    return {
      ...structure,
      gross_salary: grossSalary,
      total_deductions: totalDeductions,
      net_salary: grossSalary - totalDeductions,
    };
  });

  return {
    totalPayroll,
    pendingPayslips,
    processedPayslips,
    paidPayslips,
    openBatches,
    payslips: payslipsDb.slice().sort((a, b) => new Date(b.generated_at).getTime() - new Date(a.generated_at).getTime()),
    batches: batchesDb.slice().sort((a, b) => b.id - a.id),
    lineItemTypes: lineItemTypesDb.slice().sort((a, b) => a.order - b.order),
    salaryComponents: salaryComponentsDb.slice().sort((a, b) => a.order - b.order),
    employeeSalaryStructures: calculatedStructures,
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

const computeFinanceControl = (): FinanceControlWorkspace => {
  // Calculate income statements by Line of Service
  const incomeStatements: IncomeStatement[] = (['TRDev', 'TRBuild', 'TRFinance', 'Corporate'] as LineOfService[]).map((los) => {
    const revenueAccounts = chartOfAccountsDb.filter((acc) => acc.category === 'Revenue' && acc.line_of_service === los);
    const revenue = revenueAccounts.reduce((sum, acc) => sum + acc.balance, 0);
    
    // Allocate expenses proportionally based on revenue
    const totalRevenue = chartOfAccountsDb.filter((acc) => acc.category === 'Revenue').reduce((sum, acc) => sum + acc.balance, 0);
    const revenueShare = totalRevenue > 0 ? revenue / totalRevenue : 0.25;
    
    const totalExpenseBalance = chartOfAccountsDb.filter((acc) => acc.category === 'Expense').reduce((sum, acc) => sum + acc.balance, 0);
    const operating_expenses = Math.round(totalExpenseBalance * revenueShare);
    
    const cost_of_revenue = Math.round(revenue * 0.35); // 35% COGS
    const gross_profit = revenue - cost_of_revenue;
    const operating_income = gross_profit - operating_expenses;
    const net_income = Math.round(operating_income * 0.85); // After tax

    return {
      line_of_service: los,
      revenue,
      cost_of_revenue,
      gross_profit,
      operating_expenses,
      operating_income,
      net_income,
    };
  });

  const totalRevenue = incomeStatements.reduce((sum, is) => sum + is.revenue, 0);
  const totalExpenses = incomeStatements.reduce((sum, is) => sum + is.operating_expenses + is.cost_of_revenue, 0);
  const netIncome = incomeStatements.reduce((sum, is) => sum + is.net_income, 0);

  const totalAssets = chartOfAccountsDb.filter((acc) => acc.category === 'Asset').reduce((sum, acc) => sum + acc.balance, 0);
  const totalLiabilities = chartOfAccountsDb.filter((acc) => acc.category === 'Liability').reduce((sum, acc) => sum + acc.balance, 0);
  const equity = totalAssets - totalLiabilities;

  return {
    expenses: clone(expensesDb),
    chartOfAccounts: clone(chartOfAccountsDb),
    assets: clone(assetsDb),
    liabilities: clone(liabilitiesDb),
    accountsPayable: clone(accountsPayableDb),
    accountsReceivable: clone(accountsReceivableDb),
    incomeStatements,
    totalRevenue,
    totalExpenses,
    netIncome,
    totalAssets,
    totalLiabilities,
    equity,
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

// Extended types for Finance Module
export type ExpenseStatusModule = 'PENDING' | 'APPROVED' | 'REJECTED';
export type LineOfServiceModule = 'IT_SERVICES' | 'CONSULTING' | 'STAFFING' | 'TRAINING' | 'SUPPORT';
export type AccountTypeModule = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
export type InvoiceStatusModule = 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE';
export type PayableStatusModule = 'PENDING' | 'PAID';

export interface ExpenseModule {
  id: number;
  category: string;
  description: string;
  amount: number;
  lineOfService: LineOfServiceModule;
  submittedBy: { id: number; name: string; email: string };
  status: ExpenseStatusModule;
  submittedDate: Date;
  approvedBy?: { id: number; name: string; email: string };
  approvedDate?: Date;
  attachmentUrl?: string;
}

export interface ClientInvoiceModule {
  id: number;
  invoiceNumber: string;
  clientName: string;
  clientId: number;
  lineItems: { id: number; description: string; quantity: number; rate: number; amount: number; lineOfService: LineOfServiceModule }[];
  amount: number;
  issueDate: Date;
  dueDate: Date;
  status: InvoiceStatusModule;
  notesForClient?: string;
}

export interface VendorPayableModule {
  id: number;
  vendorName: string;
  vendorId: number;
  invoiceNumber: string;
  amount: number;
  issueDate: Date;
  dueDate: Date;
  status: PayableStatusModule;
  paidDate?: Date;
}

export interface ChartOfAccountModule {
  id: number;
  code: string;
  name: string;
  type: AccountTypeModule;
  description: string;
  balance: number;
}

export interface CostAllocationModule {
  lineOfService: LineOfServiceModule;
  revenue: number;
  directCost: number;
  allocatedCorporateCost: number;
  totalCost: number;
  margin: number;
  profitMargin: number;
}

export interface FinanceWorkspaceModule {
  expenses: ExpenseModule[];
  clientInvoices: ClientInvoiceModule[];
  vendorPayables: VendorPayableModule[];
  chartOfAccounts: ChartOfAccountModule[];
  costAllocations: CostAllocationModule[];
  stats: {
    totalExpenses: number;
    pendingApprovals: number;
    totalRevenue: number;
    totalPayables: number;
    cashPosition: number;
  };
}

// Finance Module mock data
const expensesModuleDb: ExpenseModule[] = [
  {
    id: 1,
    category: 'Software Licenses',
    description: 'Annual license renewal for development tools',
    amount: 2500,
    lineOfService: 'IT_SERVICES',
    submittedBy: { id: 101, name: 'Ahmed Khan', email: 'ahmed@telerelation.com' },
    status: 'PENDING',
    submittedDate: new Date('2024-01-15'),
    attachmentUrl: 'license-invoice.pdf',
  },
  {
    id: 2,
    category: 'Travel & Transport',
    description: 'Client meeting in Islamabad',
    amount: 450,
    lineOfService: 'CONSULTING',
    submittedBy: { id: 102, name: 'Fatima Ali', email: 'fatima@telerelation.com' },
    status: 'APPROVED',
    submittedDate: new Date('2024-01-10'),
    approvedBy: { id: 201, name: 'Hassan Raza', email: 'hassan@telerelation.com' },
    approvedDate: new Date('2024-01-13'),
    attachmentUrl: 'travel-receipt.pdf',
  },
  {
    id: 3,
    category: 'Training & Development',
    description: 'Team training session on cloud technologies',
    amount: 1200,
    lineOfService: 'TRAINING',
    submittedBy: { id: 103, name: 'Saira Malik', email: 'saira@telerelation.com' },
    status: 'PENDING',
    submittedDate: new Date('2024-01-18'),
    attachmentUrl: 'training-invoice.pdf',
  },
];

const clientInvoicesModuleDb: ClientInvoiceModule[] = [
  {
    id: 1,
    invoiceNumber: 'INV-2024-0001',
    clientName: 'Tech Solutions Inc',
    clientId: 501,
    lineItems: [
      { id: 1, description: 'Application Development Services', quantity: 160, rate: 75, amount: 12000, lineOfService: 'IT_SERVICES' },
      { id: 2, description: 'Project Management', quantity: 40, rate: 100, amount: 4000, lineOfService: 'CONSULTING' },
    ],
    amount: 16000,
    issueDate: new Date('2024-01-01'),
    dueDate: new Date('2024-02-01'),
    status: 'PAID',
    notesForClient: 'Thank you for your business!',
  },
  {
    id: 2,
    invoiceNumber: 'INV-2024-0002',
    clientName: 'Financial Services Ltd',
    clientId: 502,
    lineItems: [
      { id: 1, description: 'System Integration & Support', quantity: 80, rate: 85, amount: 6800, lineOfService: 'IT_SERVICES' },
      { id: 2, description: 'Staff Augmentation (2 developers)', quantity: 160, rate: 60, amount: 9600, lineOfService: 'STAFFING' },
    ],
    amount: 16400,
    issueDate: new Date('2024-01-10'),
    dueDate: new Date('2024-02-10'),
    status: 'SENT',
    notesForClient: 'Invoice due within 30 days',
  },
];

const vendorPayablesModuleDb: VendorPayableModule[] = [
  {
    id: 1,
    vendorName: 'Microsoft Cloud Services',
    vendorId: 601,
    invoiceNumber: 'AZURE-INV-0045',
    amount: 5200,
    issueDate: new Date('2024-01-05'),
    dueDate: new Date('2024-02-05'),
    status: 'PENDING',
  },
  {
    id: 2,
    vendorName: 'Telecom Provider Pakistan',
    vendorId: 602,
    invoiceNumber: 'COMM-INV-2024-001',
    amount: 1500,
    issueDate: new Date('2024-01-01'),
    dueDate: new Date('2024-02-01'),
    status: 'PAID',
    paidDate: new Date('2024-01-30'),
  },
];

const chartOfAccountsModuleDb: ChartOfAccountModule[] = [
  { id: 1, code: '1000', name: 'Cash & Bank Accounts', type: 'ASSET', description: 'Company cash and bank balances', balance: 250000 },
  { id: 2, code: '1100', name: 'Accounts Receivable', type: 'ASSET', description: 'Money owed by clients', balance: 162000 },
  { id: 3, code: '2000', name: 'Accounts Payable', type: 'LIABILITY', description: 'Money owed to vendors', balance: 48000 },
  { id: 4, code: '4000', name: 'Service Revenue', type: 'REVENUE', description: 'Revenue from IT services', balance: 325000 },
  { id: 5, code: '5000', name: 'Salaries & Benefits', type: 'EXPENSE', description: 'Employee salaries', balance: 180000 },
];

const costAllocationsModuleDb: CostAllocationModule[] = [
  {
    lineOfService: 'IT_SERVICES',
    revenue: 325000,
    directCost: 145000,
    allocatedCorporateCost: 52000,
    totalCost: 197000,
    margin: 128000,
    profitMargin: 39.4,
  },
  {
    lineOfService: 'CONSULTING',
    revenue: 185000,
    directCost: 72000,
    allocatedCorporateCost: 31000,
    totalCost: 103000,
    margin: 82000,
    profitMargin: 44.3,
  },
];

export const mockFinanceService = {
  // New Finance Module workspace
  async getFinanceWorkspace(userId: number, userRole: UserRole): Promise<FinanceWorkspaceModule> {
    const canViewAll = userRole === UserRole.ADMIN || userRole === UserRole.HR;

    let expenses = expensesModuleDb;
    if (!canViewAll) {
      expenses = expensesModuleDb.filter((e) => e.submittedBy.id === userId);
    }

    const totalExpenses = expensesModuleDb.reduce((sum, e) => sum + e.amount, 0);
    const pendingApprovals = expensesModuleDb.filter((e) => e.status === 'PENDING').length;
    const totalRevenue = chartOfAccountsModuleDb
      .filter((a) => a.type === 'REVENUE')
      .reduce((sum, a) => sum + a.balance, 0);
    const totalPayables = vendorPayablesModuleDb
      .filter((p) => p.status === 'PENDING')
      .reduce((sum, p) => sum + p.amount, 0);
    const cashPosition = 250000 - totalPayables;

    return {
      expenses,
      clientInvoices: canViewAll ? clientInvoicesModuleDb : [],
      vendorPayables: canViewAll ? vendorPayablesModuleDb : [],
      chartOfAccounts: canViewAll ? chartOfAccountsModuleDb : [],
      costAllocations: costAllocationsModuleDb,
      stats: {
        totalExpenses,
        pendingApprovals: canViewAll ? pendingApprovals : 0,
        totalRevenue,
        totalPayables,
        cashPosition,
      },
    };
  },

  async approveExpenseModule(expenseId: number, approverId: number, approverName: string): Promise<void> {
    const expense = expensesModuleDb.find((e) => e.id === expenseId);
    if (!expense) throw new Error('Expense not found');
    if (expense.status !== 'PENDING') throw new Error('Expense is not pending');

    expense.status = 'APPROVED';
    expense.approvedBy = { id: approverId, name: approverName, email: `user${approverId}@telerelation.com` };
    expense.approvedDate = new Date();
  },

  async rejectExpenseModule(expenseId: number): Promise<void> {
    const expense = expensesModuleDb.find((e) => e.id === expenseId);
    if (!expense) throw new Error('Expense not found');
    if (expense.status !== 'PENDING') throw new Error('Expense is not pending');

    expense.status = 'REJECTED';
  },

  // Original workspace getWorkspace method
  async getWorkspace(userId: number, role: UserRole): Promise<FinanceWorkspaceData> {
    await wait();

    const personalFinance = [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR].includes(role)
      ? computePersonalFinance(userId)
      : null;

    const payroll = [UserRole.ADMIN, UserRole.HR].includes(role)
      ? computePayrollWorkspace()
      : null;

    const clientFinance = [UserRole.ADMIN, UserRole.CLIENT].includes(role)
      ? computeClientFinance(role, userId)
      : null;

    const financeControl = role === UserRole.ADMIN
      ? computeFinanceControl()
      : null;

    return clone({
      roleLabel: roleLabel(role),
      personalFinance,
      payroll,
      clientFinance,
      financeControl,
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

  async createExpense(input: {
    employee_id: number;
    employee_name: string;
    line_of_service: LineOfService;
    category: string;
    description: string;
    amount: number;
    expense_date: string;
  }): Promise<Expense> {
    await wait(120);

    if (!input.description.trim()) {
      throw new Error('Description is required.');
    }

    if (!Number.isFinite(input.amount) || input.amount <= 0) {
      throw new Error('Amount must be greater than zero.');
    }

    const nextId = Math.max(0, ...expensesDb.map((row) => row.id)) + 1;

    const expense: Expense = {
      id: nextId,
      employee_id: input.employee_id,
      employee_name: input.employee_name,
      line_of_service: input.line_of_service,
      category: input.category,
      description: input.description.trim(),
      amount: Math.round(input.amount),
      currency: 'USD',
      expense_date: input.expense_date,
      status: 'Submitted',
      submitted_at: new Date().toISOString(),
    };

    expensesDb = [expense, ...expensesDb];
    return clone(expense);
  },

  async approveExpense(expenseId: number, approverName: string): Promise<Expense> {
    await wait(100);

    const expense = expensesDb.find((row) => row.id === expenseId);
    if (!expense) {
      throw new Error('Expense not found.');
    }

    expense.status = 'Approved';
    expense.approved_by = approverName;
    expense.approved_at = new Date().toISOString();

    return clone(expense);
  },

  async rejectExpense(expenseId: number): Promise<Expense> {
    await wait(100);

    const expense = expensesDb.find((row) => row.id === expenseId);
    if (!expense) {
      throw new Error('Expense not found.');
    }

    expense.status = 'Rejected';
    return clone(expense);
  },
};
