import React, { useEffect, useMemo, useState } from 'react';
import {
  Banknote,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  DollarSign,
  Download,
  Eye,
  FileText,
  Filter,
  Layers,
  Plus,
  Receipt,
  Search,
  Send,
  Wallet,
  X,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  AlertCircle,
  Edit2,
  Save,
  Settings,
} from 'lucide-react';
import { ToastMessage, ToastStack, ToastType } from '../components/ToastStack';
import { WorkspaceLoading } from '../components/WorkspaceLoading';
import {
  BatchStatus,
  ClientInvoice,
  InvoiceStatus,
  PayslipRecord,
  PayslipStatus,
  PaymentMethod,
  mockFinanceService,
  FinanceWorkspaceData,
  LineOfService,
  ExpenseStatus,
  Expense,
  EmployeeSalaryStructure,
  SalaryComponent,
} from '../services/mockFinanceService';
import { UserRole } from '../types';

interface FinanceProps {
  userRole: UserRole;
  userId: number;
}

type FinanceTab = 
  | 'my-payslips'
  | 'my-compensation' 
  | 'payroll-ops' 
  | 'line-item-types' 
  | 'salary-structure'
  | 'salary-components'
  | 'client-finance'
  | 'expenses'
  | 'accounts'
  | 'ap-ar'
  | 'income-statements'
  | 'assets-liabilities';

interface TabItem {
  id: FinanceTab;
  label: string;
  description: string;
}

const payslipStatusTone: Record<PayslipStatus, string> = {
  Draft: 'bg-amber-100 text-amber-700',
  Processed: 'bg-blue-100 text-blue-700',
  Paid: 'bg-emerald-100 text-emerald-700',
};

const batchStatusTone: Record<BatchStatus, string> = {
  draft: 'bg-amber-100 text-amber-700',
  processed: 'bg-blue-100 text-blue-700',
  paid: 'bg-emerald-100 text-emerald-700',
};

const invoiceStatusTone: Record<InvoiceStatus, string> = {
  Draft: 'bg-slate-100 text-slate-700',
  Sent: 'bg-blue-100 text-blue-700',
  'Partially Paid': 'bg-amber-100 text-amber-700',
  Paid: 'bg-emerald-100 text-emerald-700',
  Overdue: 'bg-rose-100 text-rose-700',
};

const expenseStatusTone: Record<ExpenseStatus, string> = {
  Draft: 'bg-slate-100 text-slate-700',
  Submitted: 'bg-blue-100 text-blue-700',
  Approved: 'bg-emerald-100 text-emerald-700',
  Rejected: 'bg-rose-100 text-rose-700',
  Paid: 'bg-purple-100 text-purple-700',
};

const lineOfServiceColor: Record<LineOfService, string> = {
  TRDev: 'bg-blue-100 text-blue-700',
  TRBuild: 'bg-green-100 text-green-700',
  TRFinance: 'bg-purple-100 text-purple-700',
  Corporate: 'bg-slate-100 text-slate-700',
};

const formatDate = (value?: string) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatDateTime = (value?: string) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatCurrency = (value: number, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);
};

const getTabs = (role: UserRole): TabItem[] => {
  if (role === UserRole.EMPLOYEE || role === UserRole.MANAGER) {
    return [
      {
        id: 'my-payslips',
        label: 'My Payslips',
        description: 'Track monthly payslips, download documents, and review payroll status.',
      },
      {
        id: 'my-compensation',
        label: 'Compensation',
        description: 'View annual earnings, deductions, and month-over-month compensation trend.',
      },
    ];
  }

  if (role === UserRole.HR) {
    return [
      {
        id: 'my-payslips',
        label: 'My Payslips',
        description: 'Your own payslips and payroll documents.',
      },
      {
        id: 'payroll-ops',
        label: 'Payroll Ops',
        description: 'Manage payroll runs, payslip status, and batch processing.',
      },
      {
        id: 'salary-structure',
        label: 'Salary Structure',
        description: 'Manage employee salary breakdown with allowances and deductions.',
      },
      {
        id: 'salary-components',
        label: 'Salary Components',
        description: 'Define and maintain salary components library.',
      },
      {
        id: 'line-item-types',
        label: 'Line Item Types',
        description: 'Maintain earning and deduction item definitions for payroll.',
      },
    ];
  }

  if (role === UserRole.ADMIN) {
    return [
      {
        id: 'expenses',
        label: 'Expenses',
        description: 'Record and approve employee expenses by Line of Service.',
      },
      {
        id: 'income-statements',
        label: 'Income Statements',
        description: 'Revenue and profit breakdown by Line of Service.',
      },
      {
        id: 'ap-ar',
        label: 'AP & AR',
        description: 'Accounts payable and receivable tracking.',
      },
      {
        id: 'assets-liabilities',
        label: 'Assets & Liabilities',
        description: 'Balance sheet overview and asset tracking.',
      },
      {
        id: 'accounts',
        label: 'Chart of Accounts',
        description: 'General ledger and account balances.',
      },
      {
        id: 'payroll-ops',
        label: 'Payroll Ops',
        description: 'Control payroll operations and payout status.',
      },
      {
        id: 'salary-structure',
        label: 'Salary Structure',
        description: 'Manage employee salary breakdown with allowances and deductions.',
      },
      {
        id: 'salary-components',
        label: 'Salary Components',
        description: 'Define and maintain salary components library.',
      },
      {
        id: 'client-finance',
        label: 'Client Finance',
        description: 'Invoice lifecycle, receivables, and client cash flow.',
      },
    ];
  }

  return [
    {
      id: 'client-finance',
      label: 'Client Finance',
      description: 'Review invoices, outstanding balance, and payment history for your account.',
    },
  ];
};

const getRoleSubtitle = (role: UserRole) => {
  if (role === UserRole.EMPLOYEE) return 'Personal payroll and payslip records.';
  if (role === UserRole.MANAGER) return 'Compensation records with finance visibility for leadership role.';
  if (role === UserRole.HR) return 'Payroll governance with client receivables operations.';
  if (role === UserRole.ADMIN) return 'Complete financial control center: Expenses, accounts, income statements, and balance sheet management.';
  return 'Client billing and payment management workspace.';
};

const getDefaultTab = (role: UserRole): FinanceTab => getTabs(role)[0].id;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export const Finance: React.FC<FinanceProps> = ({ userRole, userId }) => {
  const [workspace, setWorkspace] = useState<FinanceWorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [activeTab, setActiveTab] = useState<FinanceTab>(getDefaultTab(userRole));
  const tabs = useMemo(() => getTabs(userRole), [userRole]);

  const [payslipQuery, setPayslipQuery] = useState('');
  const [payslipStatusFilter, setPayslipStatusFilter] = useState<'all' | PayslipStatus>('all');

  const [payrollQuery, setPayrollQuery] = useState('');
  const [payrollStatusFilter, setPayrollStatusFilter] = useState<'all' | PayslipStatus>('all');

  const [invoiceQuery, setInvoiceQuery] = useState('');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState<'all' | InvoiceStatus>('all');

  const [selectedPayslip, setSelectedPayslip] = useState<PayslipRecord | null>(null);
  const [payslipDialogLoading, setPayslipDialogLoading] = useState(false);

  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [paymentInvoiceId, setPaymentInvoiceId] = useState<number | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Bank Transfer');
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [paymentSubmitting, setPaymentSubmitting] = useState(false);

  const [invoiceDialogOpen, setInvoiceDialogOpen] = useState(false);
  const [invoiceClientName, setInvoiceClientName] = useState('');
  const [invoiceClientId, setInvoiceClientId] = useState<number | null>(null);
  const [invoiceProject, setInvoiceProject] = useState('');
  const [invoiceAmount, setInvoiceAmount] = useState('');
  const [invoiceIssueDate, setInvoiceIssueDate] = useState('');
  const [invoiceDueDate, setInvoiceDueDate] = useState('');
  const [invoiceError, setInvoiceError] = useState<string | null>(null);
  const [invoiceSubmitting, setInvoiceSubmitting] = useState(false);

  // Expense management state
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [expenseLineOfService, setExpenseLineOfService] = useState<LineOfService>('TRDev');
  const [expenseCategory, setExpenseCategory] = useState('Travel');
  const [expenseDescription, setExpenseDescription] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState('');
  const [expenseError, setExpenseError] = useState<string | null>(null);
  const [expenseSubmitting, setExpenseSubmitting] = useState(false);
  const [expenseStatusFilter, setExpenseStatusFilter] = useState<'all' | ExpenseStatus>('all');
  const [expenseSearchTerm, setExpenseSearchTerm] = useState('');

  // Salary structure management state
  const [selectedStructureId, setSelectedStructureId] = useState<number | null>(null);
  const [structureEditMode, setStructureEditMode] = useState(false);
  const [editingBasicSalary, setEditingBasicSalary] = useState<string>('');
  const [structureError, setStructureError] = useState<string | null>(null);
  const [editingComponents, setEditingComponents] = useState<SalaryComponent[]>([]);
  const [salaryComponentQuery, setSalaryComponentQuery] = useState('');
  const [salaryComponentTypeFilter, setSalaryComponentTypeFilter] = useState<'all' | 'Allowance' | 'Deduction' | 'Basic'>('all');

  const pushToast = (message: string, type: ToastType = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, message }]);

    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3200);
  };

  const loadWorkspace = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await mockFinanceService.getWorkspace(userId, userRole);
      setWorkspace(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load finance workspace.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setActiveTab(getDefaultTab(userRole));
  }, [userRole]);

  useEffect(() => {
    void loadWorkspace();
  }, [userRole, userId]);

  const openPayslipDetails = async (payslipId: number) => {
    setPayslipDialogLoading(true);
    try {
      const data = await mockFinanceService.getPayslipById(payslipId);
      if (!data) {
        pushToast('Payslip not found.', 'error');
        return;
      }
      setSelectedPayslip(data);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load payslip.', 'error');
    } finally {
      setPayslipDialogLoading(false);
    }
  };

  const markPayslipPaid = async (payslipId: number) => {
    try {
      await mockFinanceService.markPayslipPaid(payslipId);
      pushToast('Payslip marked as paid.', 'success');
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to update payslip.', 'error');
    }
  };

  const runBatch = async (batchId: number) => {
    try {
      await mockFinanceService.runPayrollBatch(batchId);
      pushToast('Payroll batch processed successfully.', 'success');
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to run payroll batch.', 'error');
    }
  };

  const resetPaymentDialog = () => {
    setPaymentDialogOpen(false);
    setPaymentInvoiceId(null);
    setPaymentAmount('');
    setPaymentMethod('Bank Transfer');
    setPaymentError(null);
    setPaymentSubmitting(false);
  };

  const submitPayment = async () => {
    if (!paymentInvoiceId) {
      setPaymentError('Please select an invoice.');
      return;
    }

    const amount = Number(paymentAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setPaymentError('Payment amount must be greater than zero.');
      return;
    }

    try {
      setPaymentSubmitting(true);
      setPaymentError(null);
      await mockFinanceService.recordPayment({
        invoice_id: paymentInvoiceId,
        amount,
        method: paymentMethod,
      });
      pushToast('Payment recorded successfully.', 'success');
      resetPaymentDialog();
      await loadWorkspace();
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : 'Failed to record payment.');
      setPaymentSubmitting(false);
    }
  };

  const resetInvoiceDialog = () => {
    setInvoiceDialogOpen(false);
    setInvoiceClientName('');
    setInvoiceClientId(null);
    setInvoiceProject('');
    setInvoiceAmount('');
    setInvoiceIssueDate('');
    setInvoiceDueDate('');
    setInvoiceError(null);
    setInvoiceSubmitting(false);
  };

  const submitInvoice = async () => {
    if (!invoiceClientName.trim()) {
      setInvoiceError('Client name is required.');
      return;
    }

    if (!invoiceProject.trim()) {
      setInvoiceError('Project is required.');
      return;
    }

    const amount = Number(invoiceAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setInvoiceError('Invoice amount must be greater than zero.');
      return;
    }

    if (!invoiceIssueDate || !invoiceDueDate) {
      setInvoiceError('Issue and due dates are required.');
      return;
    }

    if (new Date(invoiceDueDate) < new Date(invoiceIssueDate)) {
      setInvoiceError('Due date must be after issue date.');
      return;
    }

    try {
      setInvoiceSubmitting(true);
      setInvoiceError(null);

      await mockFinanceService.createInvoice({
        client_id: invoiceClientId || Math.floor(Date.now() / 1000),
        client_name: invoiceClientName.trim(),
        project: invoiceProject.trim(),
        amount,
        issue_date: invoiceIssueDate,
        due_date: invoiceDueDate,
      });

      pushToast('Invoice created successfully.', 'success');
      resetInvoiceDialog();
      await loadWorkspace();
    } catch (err) {
      setInvoiceError(err instanceof Error ? err.message : 'Failed to create invoice.');
      setInvoiceSubmitting(false);
    }
  };

  const personal = workspace?.personalFinance;
  const payroll = workspace?.payroll;
  const clientFinance = workspace?.clientFinance;
  const financeControl = workspace?.financeControl;

  const filteredMyPayslips = useMemo(() => {
    const rows = personal?.myPayslips || [];
    const query = payslipQuery.trim().toLowerCase();

    return rows.filter((row) => {
      const matchesStatus = payslipStatusFilter === 'all' || row.status === payslipStatusFilter;
      const matchesQuery =
        !query ||
        row.period_start.toLowerCase().includes(query) ||
        row.period_end.toLowerCase().includes(query) ||
        row.status.toLowerCase().includes(query);

      return matchesStatus && matchesQuery;
    });
  }, [personal?.myPayslips, payslipQuery, payslipStatusFilter]);

  const filteredPayrollPayslips = useMemo(() => {
    const rows = payroll?.payslips || [];
    const query = payrollQuery.trim().toLowerCase();

    return rows.filter((row) => {
      const matchesStatus = payrollStatusFilter === 'all' || row.status === payrollStatusFilter;
      const matchesQuery =
        !query ||
        row.employee_name.toLowerCase().includes(query) ||
        row.designation.toLowerCase().includes(query) ||
        row.status.toLowerCase().includes(query) ||
        String(row.id).includes(query);

      return matchesStatus && matchesQuery;
    });
  }, [payroll?.payslips, payrollQuery, payrollStatusFilter]);

  const filteredInvoices = useMemo(() => {
    const rows = clientFinance?.invoices || [];
    const query = invoiceQuery.trim().toLowerCase();

    return rows.filter((row) => {
      const matchesStatus = invoiceStatusFilter === 'all' || row.status === invoiceStatusFilter;
      const matchesQuery =
        !query ||
        row.client_name.toLowerCase().includes(query) ||
        row.project.toLowerCase().includes(query) ||
        row.reference.toLowerCase().includes(query) ||
        row.status.toLowerCase().includes(query);

      return matchesStatus && matchesQuery;
    });
  }, [clientFinance?.invoices, invoiceQuery, invoiceStatusFilter]);

  const invoiceOptions = useMemo(() => {
    const rows = clientFinance?.invoices || [];
    return rows
      .map((invoice) => ({
        id: invoice.id,
        label: `${invoice.reference} • ${invoice.client_name}`,
        outstanding: Math.max(0, invoice.amount - invoice.paid_amount),
      }))
      .filter((row) => row.outstanding > 0);
  }, [clientFinance?.invoices]);

  const clientOptions = useMemo(() => {
    const rows = clientFinance?.invoices || [];
    const map = new Map<number, string>();

    rows.forEach((invoice) => {
      map.set(invoice.client_id, invoice.client_name);
    });

    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [clientFinance?.invoices]);

  const activeStats = useMemo(() => {
    if (activeTab === 'my-payslips' || activeTab === 'my-compensation') {
      if (!personal) return [] as { label: string; value: string; tone: string; icon: React.ElementType }[];
      return [
        { label: 'Annual Gross', value: formatCurrency(personal.annualGross), tone: 'bg-blue-50 text-blue-700', icon: DollarSign },
        { label: 'Annual Deductions', value: formatCurrency(personal.annualDeductions), tone: 'bg-rose-50 text-rose-700', icon: Receipt },
        { label: 'Annual Net', value: formatCurrency(personal.annualNet), tone: 'bg-emerald-50 text-emerald-700', icon: Wallet },
        { label: 'Payslips', value: String(personal.myPayslips.length), tone: 'bg-slate-100 text-slate-700', icon: FileText },
      ];
    }

    if (activeTab === 'payroll-ops' && payroll) {
      return [
        { label: 'Total Payroll', value: formatCurrency(payroll.totalPayroll), tone: 'bg-blue-50 text-blue-700', icon: Banknote },
        { label: 'Draft Payslips', value: String(payroll.pendingPayslips), tone: 'bg-amber-50 text-amber-700', icon: FileText },
        { label: 'Processed', value: String(payroll.processedPayslips), tone: 'bg-indigo-50 text-indigo-700', icon: Layers },
        { label: 'Paid', value: String(payroll.paidPayslips), tone: 'bg-emerald-50 text-emerald-700', icon: CheckCircle2 },
      ];
    }

    if (activeTab === 'client-finance' && clientFinance) {
      return [
        { label: 'Invoiced', value: formatCurrency(clientFinance.totalInvoiced), tone: 'bg-blue-50 text-blue-700', icon: FileText },
        { label: 'Received', value: formatCurrency(clientFinance.totalReceived), tone: 'bg-emerald-50 text-emerald-700', icon: CheckCircle2 },
        { label: 'Outstanding', value: formatCurrency(clientFinance.outstanding), tone: 'bg-amber-50 text-amber-700', icon: CreditCard },
        { label: 'Overdue', value: formatCurrency(clientFinance.overdueAmount), tone: 'bg-rose-50 text-rose-700', icon: Receipt },
      ];
    }

    if (activeTab === 'expenses' && financeControl) {
      return [
        { label: 'Total Expenses', value: formatCurrency(financeControl.totalExpenses), tone: 'bg-rose-50 text-rose-700', icon: Receipt },
        { label: 'Pending Approval', value: String(financeControl.expenses.filter(e => e.status === 'Submitted').length), tone: 'bg-amber-50 text-amber-700', icon: AlertCircle },
        { label: 'Approved', value: String(financeControl.expenses.filter(e => e.status === 'Approved').length), tone: 'bg-emerald-50 text-emerald-700', icon: CheckCircle2 },
        { label: 'This Month', value: String(financeControl.expenses.length), tone: 'bg-blue-50 text-blue-700', icon: Calendar },
      ];
    }

    if (activeTab === 'income-statements' && financeControl) {
      return [
        { label: 'Total Revenue', value: formatCurrency(financeControl.totalRevenue), tone: 'bg-emerald-50 text-emerald-700', icon: TrendingUp },
        { label: 'Total Expenses', value: formatCurrency(financeControl.totalExpenses), tone: 'bg-rose-50 text-rose-700', icon: TrendingDown },
        { label: 'Net Income', value: formatCurrency(financeControl.netIncome), tone: 'bg-blue-50 text-blue-700', icon: DollarSign },
        { label: 'Lines of Service', value: String(financeControl.incomeStatements.length), tone: 'bg-purple-50 text-purple-700', icon: PieChart },
      ];
    }

    if (activeTab === 'ap-ar' && financeControl) {
      const totalAP = financeControl.accountsPayable.reduce((sum, ap) => sum + ap.amount, 0);
      const totalAR = financeControl.accountsReceivable.reduce((sum, ar) => sum + ar.amount, 0);
      const overdueAR = financeControl.accountsReceivable.filter(ar => ar.status === 'Overdue').reduce((sum, ar) => sum + ar.amount, 0);
      return [
        { label: 'Accounts Receivable', value: formatCurrency(totalAR), tone: 'bg-emerald-50 text-emerald-700', icon: TrendingUp },
        { label: 'Overdue AR', value: formatCurrency(overdueAR), tone: 'bg-rose-50 text-rose-700', icon: AlertCircle },
        { label: 'Accounts Payable', value: formatCurrency(totalAP), tone: 'bg-amber-50 text-amber-700', icon: CreditCard },
        { label: 'Net Position', value: formatCurrency(totalAR - totalAP), tone: 'bg-blue-50 text-blue-700', icon: BarChart3 },
      ];
    }

    if (activeTab === 'assets-liabilities' && financeControl) {
      return [
        { label: 'Total Assets', value: formatCurrency(financeControl.totalAssets), tone: 'bg-emerald-50 text-emerald-700', icon: TrendingUp },
        { label: 'Total Liabilities', value: formatCurrency(financeControl.totalLiabilities), tone: 'bg-rose-50 text-rose-700', icon: TrendingDown },
        { label: 'Equity', value: formatCurrency(financeControl.equity), tone: 'bg-blue-50 text-blue-700', icon: Wallet },
        { label: 'Asset Count', value: String(financeControl.assets.length), tone: 'bg-purple-50 text-purple-700', icon: Building2 },
      ];
    }

    if (activeTab === 'accounts' && financeControl) {
      const activeAccounts = financeControl.chartOfAccounts.filter(acc => acc.is_active);
      const totalBalance = activeAccounts.reduce((sum, acc) => sum + Math.abs(acc.balance), 0);
      return [
        { label: 'Active Accounts', value: String(activeAccounts.length), tone: 'bg-blue-50 text-blue-700', icon: Layers },
        { label: 'Total Balance', value: formatCurrency(totalBalance), tone: 'bg-emerald-50 text-emerald-700', icon: Banknote },
        { label: 'Revenue Accounts', value: String(activeAccounts.filter(a => a.category === 'Revenue').length), tone: 'bg-purple-50 text-purple-700', icon: TrendingUp },
        { label: 'Expense Accounts', value: String(activeAccounts.filter(a => a.category === 'Expense').length), tone: 'bg-rose-50 text-rose-700', icon: Receipt },
      ];
    }

    return [];
  }, [activeTab, personal, payroll, clientFinance, financeControl]);

  const renderMyPayslips = () => {
    if (!personal) {
      return <p className="text-sm text-slate-500">No personal payslip records are available for this profile.</p>;
    }

    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">My Payslips</h3>
            <p className="text-sm text-slate-500 mt-1">Review your monthly payroll, download payslips, and check payment status.</p>
          </div>
          <button
            onClick={() => pushToast('Bulk payslip export will be connected with backend downloads.', 'info')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
          >
            <Download size={14} /> Download All
          </button>
        </div>

        <div className="p-6 border-b border-slate-100 flex flex-wrap gap-2 items-center justify-between">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 w-full md:w-[320px]">
            <Search size={15} className="text-slate-400" />
            <input
              value={payslipQuery}
              onChange={(event) => setPayslipQuery(event.target.value)}
              placeholder="Search by period or status"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(['all', 'Draft', 'Processed', 'Paid'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setPayslipStatusFilter(status)}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  payslipStatusFilter === status
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                <Filter size={12} /> {status === 'all' ? 'All' : status}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="pb-3 pr-4 font-semibold">Period</th>
                <th className="pb-3 pr-4 font-semibold">Gross</th>
                <th className="pb-3 pr-4 font-semibold">Deductions</th>
                <th className="pb-3 pr-4 font-semibold">Net Pay</th>
                <th className="pb-3 pr-4 font-semibold">Status</th>
                <th className="pb-3 pr-4 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMyPayslips.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No payslips found for current filters.
                  </td>
                </tr>
              )}

              {filteredMyPayslips.map((payslip) => (
                <tr key={payslip.id}>
                  <td className="py-3 pr-4 text-slate-700">
                    {formatDate(payslip.period_start)} - {formatDate(payslip.period_end)}
                  </td>
                  <td className="py-3 pr-4 font-medium text-slate-900">{formatCurrency(payslip.gross_salary)}</td>
                  <td className="py-3 pr-4 text-rose-600">{formatCurrency(payslip.deductions)}</td>
                  <td className="py-3 pr-4 font-semibold text-emerald-700">{formatCurrency(payslip.net_salary)}</td>
                  <td className="py-3 pr-4">
                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${payslipStatusTone[payslip.status]}`}>
                      {payslip.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => void openPayslipDetails(payslip.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-700 hover:border-slate-300"
                      >
                        <Eye size={12} /> View
                      </button>
                      <button
                        onClick={() => pushToast(`Payslip ${payslip.id} download started.`, 'success')}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-700 hover:border-slate-300"
                      >
                        <Download size={12} /> PDF
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderCompensation = () => {
    if (!personal) {
      return <p className="text-sm text-slate-500">No compensation trend is available for this user.</p>;
    }

    const maxNet = Math.max(...personal.compensationTrend.map((entry) => entry.net), 1);

    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Compensation Trend</h3>
          <p className="text-sm text-slate-500 mt-1">Net pay vs gross pay trend for available payroll periods.</p>
        </div>

        <div className="mt-6 space-y-4">
          {personal.compensationTrend.map((entry) => {
            const netWidth = clamp((entry.net / maxNet) * 100, 10, 100);
            const grossWidth = clamp((entry.gross / maxNet) * 100, 10, 100);

            return (
              <div key={entry.month} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">{entry.month}</p>
                  <p className="text-xs text-slate-500">
                    Gross {formatCurrency(entry.gross)} • Net {formatCurrency(entry.net)}
                  </p>
                </div>

                <div className="mt-3 space-y-2">
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: `${grossWidth}%` }} />
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: `${netWidth}%` }} />
                  </div>
                </div>

                <div className="mt-2 text-xs text-slate-500">Deductions: {formatCurrency(entry.deductions)}</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderPayrollOps = () => {
    if (!payroll) {
      return <p className="text-sm text-slate-500">Payroll operations are not available for this role.</p>;
    }

    return (
      <div className="module-shell">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Payroll Payslips</h3>
              <p className="text-sm text-slate-500 mt-1">Manage payroll records, status updates, and payout actions.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => pushToast('Payroll report download will use backend report API.', 'info')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
              >
                <Download size={14} /> Payroll Report
              </button>
              <button
                onClick={() => pushToast('Tax report download will use backend tax report API.', 'info')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
              >
                <Download size={14} /> Tax Report
              </button>
            </div>
          </div>

          <div className="p-6 border-b border-slate-100 flex flex-wrap gap-2 items-center justify-between">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 w-full md:w-[320px]">
              <Search size={15} className="text-slate-400" />
              <input
                value={payrollQuery}
                onChange={(event) => setPayrollQuery(event.target.value)}
                placeholder="Search by employee, status, payslip id"
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(['all', 'Draft', 'Processed', 'Paid'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setPayrollStatusFilter(status)}
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    payrollStatusFilter === status
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Filter size={12} /> {status === 'all' ? 'All' : status}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="pb-3 pr-4 font-semibold">Payslip</th>
                  <th className="pb-3 pr-4 font-semibold">Employee</th>
                  <th className="pb-3 pr-4 font-semibold">Period</th>
                  <th className="pb-3 pr-4 font-semibold">Batch</th>
                  <th className="pb-3 pr-4 font-semibold">Net Salary</th>
                  <th className="pb-3 pr-4 font-semibold">Status</th>
                  <th className="pb-3 pr-4 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPayrollPayslips.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500">
                      No payroll records found for current filters.
                    </td>
                  </tr>
                )}

                {filteredPayrollPayslips.map((payslip) => (
                  <tr key={payslip.id}>
                    <td className="py-3 pr-4 font-semibold text-slate-900">#{payslip.id}</td>
                    <td className="py-3 pr-4 text-slate-700">
                      <p className="font-medium text-slate-900">{payslip.employee_name}</p>
                      <p className="text-xs text-slate-500">{payslip.designation}</p>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{formatDate(payslip.period_start)} - {formatDate(payslip.period_end)}</td>
                    <td className="py-3 pr-4 text-slate-600">{payslip.batch_id ? `#${payslip.batch_id}` : '-'}</td>
                    <td className="py-3 pr-4 font-semibold text-emerald-700">{formatCurrency(payslip.net_salary)}</td>
                    <td className="py-3 pr-4">
                      <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${payslipStatusTone[payslip.status]}`}>
                        {payslip.status}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => void openPayslipDetails(payslip.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-700 hover:border-slate-300"
                        >
                          <Eye size={12} /> View
                        </button>
                        {payslip.status !== 'Paid' && (
                          <button
                            onClick={() => void markPayslipPaid(payslip.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-emerald-200 px-2 py-1 text-xs font-semibold text-emerald-700 hover:border-emerald-300"
                          >
                            <CheckCircle2 size={12} /> Mark Paid
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="p-6 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-900">Payroll Batches</h3>
            <p className="text-sm text-slate-500 mt-1">Process draft payroll batches and monitor payout lifecycle.</p>
          </div>

          <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
            {payroll.batches.map((batch) => (
              <div key={batch.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Batch #{batch.id}</p>
                    <p className="text-xs text-slate-500 mt-1">{batch.month}</p>
                  </div>
                  <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${batchStatusTone[batch.status]}`}>
                    {batch.status}
                  </span>
                </div>

                <div className="mt-3 text-xs text-slate-500 space-y-1">
                  <p>Period: {formatDate(batch.period_start)} - {formatDate(batch.period_end)}</p>
                  <p>Payslips: {batch.payslip_count}</p>
                  <p>Total Net: {formatCurrency(batch.total_net_salary)}</p>
                </div>

                <div className="mt-4">
                  <button
                    onClick={() => void runBatch(batch.id)}
                    disabled={batch.status === 'paid'}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {batch.status === 'draft' ? 'Run Batch' : batch.status === 'processed' ? 'Re-Process Batch' : 'Batch Closed'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderSalaryStructure = () => {
    if (!payroll) {
      return <p className="text-sm text-slate-500">Salary structure is not available for this role.</p>;
    }

    const selectedStructure = selectedStructureId ? payroll.employeeSalaryStructures.find(s => s.id === selectedStructureId) : null;

    return (
      <div className="module-shell">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="p-6 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-900">Employee Salary Structure</h3>
            <p className="text-sm text-slate-500 mt-1">View and manage individual employee salary breakdowns with components.</p>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {payroll.employeeSalaryStructures.map((structure) => (
              <button
                key={structure.id}
                onClick={() => {
                  setSelectedStructureId(structure.id);
                  setStructureEditMode(false);
                  setEditingBasicSalary(structure.basic_salary.toString());
                  setEditingComponents(JSON.parse(JSON.stringify(structure.components)));
                }}
                className={`text-left rounded-xl border p-4 transition-colors ${
                  selectedStructureId === structure.id
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <p className="font-semibold text-slate-900">{structure.employee_name}</p>
                <p className="text-xs text-slate-500 mt-1">ID: {structure.employee_id}</p>
                <div className="mt-3 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600">Gross:</span>
                    <span className="font-semibold text-emerald-700">{formatCurrency(structure.gross_salary)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600">Deductions:</span>
                    <span className="font-semibold text-rose-700">{formatCurrency(structure.total_deductions)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm pt-1 border-t border-slate-200">
                    <span className="font-semibold text-slate-900">Net:</span>
                    <span className="font-bold text-slate-900">{formatCurrency(structure.net_salary)}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {selectedStructure && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{selectedStructure.employee_name}'s Salary Breakdown</h3>
                <p className="text-sm text-slate-500 mt-1">
                  Effective from {formatDate(selectedStructure.effective_date)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!structureEditMode ? (
                  <button
                    onClick={() => setStructureEditMode(true)}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
                  >
                    <Edit2 size={14} /> Edit Structure
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        setStructureEditMode(false);
                        setEditingBasicSalary(selectedStructure.basic_salary.toString());
                        setEditingComponents(JSON.parse(JSON.stringify(selectedStructure.components)));
                      }}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
                    >
                      <X size={14} /> Cancel
                    </button>
                    <button
                      onClick={() => {
                        pushToast('Salary structure saved successfully!', 'success');
                        setStructureEditMode(false);
                      }}
                      className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      <Save size={14} /> Save Changes
                    </button>
                  </>
                )}
              </div>
            </div>

            {structureError && (
              <div className="mx-6 mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700">
                {structureError}
              </div>
            )}

            <div className="p-6 space-y-6">
              {/* Basic Salary */}
              <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semib text-indigo-900">Basic Salary</p>
                    <p className="text-xs text-indigo-700 mt-1">Base monthly compensation</p>
                  </div>
                  {structureEditMode ? (
                    <input
                      type="number"
                      value={editingBasicSalary}
                      onChange={(e) => setEditingBasicSalary(e.target.value)}
                      className="w-32 rounded-lg border border-indigo-300 px-3 py-2 text-right font-bold text-indigo-900"
                    />
                  ) : (
                    <span className="text-lg font-bold text-indigo-900">{formatCurrency(selectedStructure.basic_salary)}</span>
                  )}
                </div>
              </div>

              {/* Allowances */}
              <div>
                <h4 className="text-sm font-bold text-emerald-900 mb-3 flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold">+</span>
                  Allowances
                </h4>
                <div className="space-y-2">
                  {(structureEditMode ? editingComponents : selectedStructure.components)
                    .filter(c => c.type === 'Allowance')
                    .map((component, idx) => (
                      <div key={idx} className="rounded-lg border border-emerald-100 bg-emerald-50 p-3 flex items-center justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-emerald-900">{component.name}</p>
                          <p className="text-xs text-emerald-700 mt-0.5">{component.description}</p>
                          <p className="text-xs text-emerald-600 mt-1">
                            {component.calculation_type === 'Percentage' 
                              ? `${component.percentage}% of Basic` 
                              : 'Fixed Amount'}
                          </p>
                        </div>
                        {structureEditMode ? (
                          <input
                            type="number"
                            value={component.calculation_type === 'Percentage' ? component.percentage : component.amount}
                            onChange={(e) => {
                              const newComponents = [...editingComponents];
                              const compIdx = newComponents.findIndex(c => c.id === component.id);
                              if (compIdx !== -1) {
                                if (component.calculation_type === 'Percentage') {
                                  newComponents[compIdx].percentage = parseFloat(e.target.value) || 0;
                                } else {
                                  newComponents[compIdx].amount = parseFloat(e.target.value) || 0;
                                }
                                setEditingComponents(newComponents);
                              }
                            }}
                            className="w-28 rounded-lg border border-emerald-300 px-3 py-2 text-right font-bold text-emerald-900"
                          />
                        ) : (
                          <span className="text-sm font-bold text-emerald-900">
                            {component.calculation_type === 'Percentage'
                              ? formatCurrency(Math.round((selectedStructure.basic_salary * (component.percentage || 0)) / 100))
                              : formatCurrency(component.amount)}
                          </span>
                        )}
                      </div>
                    ))}
                </div>
              </div>

              {/* Deductions */}
              <div>
                <h4 className="text-sm font-bold text-rose-900 mb-3 flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rose-100 text-rose-700 text-xs font-semibold">-</span>
                  Deductions
                </h4>
                <div className="space-y-2">
                  {(structureEditMode ? editingComponents : selectedStructure.components)
                    .filter(c => c.type === 'Deduction')
                    .map((component, idx) => (
                      <div key={idx} className="rounded-lg border border-rose-100 bg-rose-50 p-3 flex items-center justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-rose-900">{component.name}</p>
                          <p className="text-xs text-rose-700 mt-0.5">{component.description}</p>
                          <p className="text-xs text-rose-600 mt-1">
                            {component.calculation_type === 'Percentage' 
                              ? `${component.percentage}% of Gross` 
                              : 'Fixed Amount'}
                          </p>
                        </div>
                        {structureEditMode ? (
                          <input
                            type="number"
                            value={component.calculation_type === 'Percentage' ? component.percentage : component.amount}
                            onChange={(e) => {
                              const newComponents = [...editingComponents];
                              const compIdx = newComponents.findIndex(c => c.id === component.id);
                              if (compIdx !== -1) {
                                if (component.calculation_type === 'Percentage') {
                                  newComponents[compIdx].percentage = parseFloat(e.target.value) || 0;
                                } else {
                                  newComponents[compIdx].amount = parseFloat(e.target.value) || 0;
                                }
                                setEditingComponents(newComponents);
                              }
                            }}
                            className="w-28 rounded-lg border border-rose-300 px-3 py-2 text-right font-bold text-rose-900"
                          />
                        ) : (
                          <span className="text-sm font-bold text-rose-900">
                            -{component.calculation_type === 'Percentage'
                              ? formatCurrency(Math.round((selectedStructure.gross_salary * (component.percentage || 0)) / 100))
                              : formatCurrency(component.amount)}
                          </span>
                        )}
                      </div>
                    ))}
                </div>
              </div>

              {/* Summary */}
              <div className="rounded-xl border border-slate-300 bg-slate-50 p-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-700">Gross Salary:</span>
                  <span className="font-semibold text-emerald-700">{formatCurrency(selectedStructure.gross_salary)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-700">Total Deductions:</span>
                  <span className="font-semibold text-rose-700">-{formatCurrency(selectedStructure.total_deductions)}</span>
                </div>
                <div className="flex items-center justify-between text-lg font-bold pt-2 border-t border-slate-300">
                  <span className="text-slate-900">Net Salary:</span>
                  <span className="text-indigo-700">{formatCurrency(selectedStructure.net_salary)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderSalaryComponents = () => {
    if (!payroll) {
      return <p className="text-sm text-slate-500">Salary components are not available for this role.</p>;
    }

    const filteredComponents = payroll.salaryComponents.filter(component => {
      const matchesType = salaryComponentTypeFilter === 'all' || component.type === salaryComponentTypeFilter;
      const matchesQuery = salaryComponentQuery === '' || 
        component.name.toLowerCase().includes(salaryComponentQuery.toLowerCase()) ||
        component.description.toLowerCase().includes(salaryComponentQuery.toLowerCase());
      return matchesType && matchesQuery;
    });

    const groupedComponents = {
      Basic: filteredComponents.filter(c => c.type === 'Basic'),
      Allowance: filteredComponents.filter(c => c.type === 'Allowance'),
      Deduction: filteredComponents.filter(c => c.type === 'Deduction'),
    };

    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Salary Components Library</h3>
            <p className="text-sm text-slate-500 mt-1">Master list of all salary components, allowances, and deductions.</p>
          </div>
          <button
            onClick={() => pushToast('Component creation will be connected with backend API.', 'info')}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus size={14} /> Add Component
          </button>
        </div>

        <div className="p-6 border-b border-slate-100 flex flex-wrap gap-2 items-center justify-between">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 w-full md:w-[320px]">
            <Search size={15} className="text-slate-400" />
            <input
              value={salaryComponentQuery}
              onChange={(event) => setSalaryComponentQuery(event.target.value)}
              placeholder="Search by name or description"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(['all', 'Basic', 'Allowance', 'Deduction'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setSalaryComponentTypeFilter(type)}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  salaryComponentTypeFilter === type
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                <Filter size={12} /> {type === 'all' ? 'All Components' : type + 's'}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Basic Components */}
          {groupedComponents.Basic.length > 0 && (
            <div>
              <h4 className="text-sm font-bold text-indigo-900 mb-3">Basic Salary</h4>
              <div className="space-y-2">
                {groupedComponents.Basic.map((component) => (
                  <div key={component.id} className="rounded-lg border border-indigo-100 bg-indigo-50 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-indigo-900">{component.name}</p>
                          {component.is_active && (
                            <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                              Active
                            </span>
                          )}
                          {component.is_taxable && (
                            <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                              Taxable
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-indigo-700 mt-1">{component.description}</p>
                        <p className="text-xs text-indigo-600 mt-2">
                          Effective from: {formatDate(component.effective_from)} | Order: {component.order}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500">Calculation</p>
                        <p className="text-sm font-semibold text-indigo-900 mt-1">
                          {component.calculation_type === 'Fixed' ? 'Fixed Amount' : `${component.percentage}% of Basic`}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Allowance Components */}
          {groupedComponents.Allowance.length > 0 && (
            <div>
              <h4 className="text-sm font-bold text-emerald-900 mb-3">Allowances</h4>
              <div className="space-y-2">
                {groupedComponents.Allowance.map((component) => (
                  <div key={component.id} className="rounded-lg border border-emerald-100 bg-emerald-50 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-emerald-900">{component.name}</p>
                          {component.is_active && (
                            <span className="inline-flex items-center rounded-full bg-emerald-200 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                              Active
                            </span>
                          )}
                          {component.is_taxable && (
                            <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                              Taxable
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-emerald-700 mt-1">{component.description}</p>
                        <p className="text-xs text-emerald-600 mt-2">
                          Effective from: {formatDate(component.effective_from)} | Order: {component.order}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500">Calculation</p>
                        <p className="text-sm font-semibold text-emerald-900 mt-1">
                          {component.calculation_type === 'Fixed' 
                            ? formatCurrency(component.amount)
                            : `${component.percentage}% of Basic`}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Deduction Components */}
          {groupedComponents.Deduction.length > 0 && (
            <div>
              <h4 className="text-sm font-bold text-rose-900 mb-3">Deductions</h4>
              <div className="space-y-2">
                {groupedComponents.Deduction.map((component) => (
                  <div key={component.id} className="rounded-lg border border-rose-100 bg-rose-50 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-rose-900">{component.name}</p>
                          {component.is_active && (
                            <span className="inline-flex items-center rounded-full bg-rose-200 px-2 py-0.5 text-xs font-semibold text-rose-800">
                              Active
                            </span>
                          )}
                          {component.is_taxable && (
                            <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                              Taxable
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-rose-700 mt-1">{component.description}</p>
                        <p className="text-xs text-rose-600 mt-2">
                          Effective from: {formatDate(component.effective_from)} | Order: {component.order}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500">Calculation</p>
                        <p className="text-sm font-semibold text-rose-900 mt-1">
                          {component.calculation_type === 'Fixed' 
                            ? formatCurrency(component.amount)
                            : `${component.percentage}% of Gross`}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {filteredComponents.length === 0 && (
            <div className="py-12 text-center text-slate-500">
              No salary components found for current filters.
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderLineItemTypes = () => {
    if (!payroll) {
      return <p className="text-sm text-slate-500">Line item types are not available for this role.</p>;
    }

    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-6 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-900">Payslip Line Item Types</h3>
          <p className="text-sm text-slate-500 mt-1">Configured earning and deduction definitions used in payslip calculations.</p>
        </div>

        <div className="p-6 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="pb-3 pr-4 font-semibold">Order</th>
                <th className="pb-3 pr-4 font-semibold">Description</th>
                <th className="pb-3 pr-4 font-semibold">Type</th>
                <th className="pb-3 pr-4 font-semibold">Calculation</th>
                <th className="pb-3 pr-4 font-semibold">Taxable</th>
                <th className="pb-3 pr-4 font-semibold">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payroll.lineItemTypes.map((type) => (
                <tr key={type.id}>
                  <td className="py-3 pr-4 text-slate-600">{type.order}</td>
                  <td className="py-3 pr-4 font-medium text-slate-900">{type.description}</td>
                  <td className="py-3 pr-4">
                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${type.is_positive === '+' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {type.is_positive === '+' ? 'Earning +' : 'Deduction -'}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-slate-600">
                    {type.percentage !== null ? `${type.percentage}%` : type.fixed_amount !== null ? formatCurrency(type.fixed_amount) : 'Manual'}
                  </td>
                  <td className="py-3 pr-4 text-slate-600">{type.taxable ? 'Yes' : 'No'}</td>
                  <td className="py-3 pr-4 text-slate-600">{type.source_auto ? 'Auto' : 'Manual'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderClientFinance = () => {
    if (!clientFinance) {
      return <p className="text-sm text-slate-500">Client finance records are not available for this role.</p>;
    }

    return (
      <div className="module-shell">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Invoices & Receivables</h3>
              <p className="text-sm text-slate-500 mt-1">Track client invoices, payment status, and outstanding balances.</p>
            </div>
            <div className="flex items-center gap-2">
              {(userRole === UserRole.ADMIN || userRole === UserRole.HR) && (
                <button
                  onClick={() => {
                    setInvoiceDialogOpen(true);
                    setInvoiceError(null);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
                >
                  <Plus size={14} /> Create Invoice
                </button>
              )}

              <button
                onClick={() => {
                  setPaymentDialogOpen(true);
                  setPaymentError(null);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Send size={14} /> Record Payment
              </button>
            </div>
          </div>

          <div className="p-6 border-b border-slate-100 flex flex-wrap gap-2 items-center justify-between">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 w-full md:w-[320px]">
              <Search size={15} className="text-slate-400" />
              <input
                value={invoiceQuery}
                onChange={(event) => setInvoiceQuery(event.target.value)}
                placeholder="Search by client, project, invoice"
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(['all', 'Draft', 'Sent', 'Partially Paid', 'Paid', 'Overdue'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setInvoiceStatusFilter(status)}
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    invoiceStatusFilter === status
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Filter size={12} /> {status === 'all' ? 'All' : status}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="pb-3 pr-4 font-semibold">Invoice</th>
                  <th className="pb-3 pr-4 font-semibold">Client</th>
                  <th className="pb-3 pr-4 font-semibold">Project</th>
                  <th className="pb-3 pr-4 font-semibold">Due Date</th>
                  <th className="pb-3 pr-4 font-semibold">Amount</th>
                  <th className="pb-3 pr-4 font-semibold">Balance</th>
                  <th className="pb-3 pr-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInvoices.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500">
                      No invoices found for current filters.
                    </td>
                  </tr>
                )}

                {filteredInvoices.map((invoice) => {
                  const balance = Math.max(0, invoice.amount - invoice.paid_amount);
                  return (
                    <tr key={invoice.id}>
                      <td className="py-3 pr-4 font-semibold text-slate-900">{invoice.reference}</td>
                      <td className="py-3 pr-4 text-slate-700">{invoice.client_name}</td>
                      <td className="py-3 pr-4 text-slate-600">{invoice.project}</td>
                      <td className="py-3 pr-4 text-slate-600">{formatDate(invoice.due_date)}</td>
                      <td className="py-3 pr-4 font-medium text-slate-900">{formatCurrency(invoice.amount, invoice.currency)}</td>
                      <td className="py-3 pr-4 font-semibold text-amber-700">{formatCurrency(balance, invoice.currency)}</td>
                      <td className="py-3 pr-4">
                        <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${invoiceStatusTone[invoice.status]}`}>
                          {invoice.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="p-6 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-900">Recent Payments</h3>
            <p className="text-sm text-slate-500 mt-1">Latest payment confirmations linked to invoice records.</p>
          </div>

          <div className="p-6 space-y-3">
            {clientFinance.payments.length === 0 && <p className="text-sm text-slate-500">No payments posted yet.</p>}

            {clientFinance.payments.map((payment) => (
              <div key={payment.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{payment.client_name}</p>
                    <p className="text-xs text-slate-500 mt-1">{payment.reference} • Invoice #{payment.invoice_id}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-emerald-700">{formatCurrency(payment.amount)}</p>
                    <p className="text-xs text-slate-500">{payment.method} • {formatDate(payment.paid_on)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderExpenses = () => {
    if (!financeControl) return <p className="text-sm text-slate-500">Finance control data not available.</p>;

    const statusOptions: ExpenseStatus[] = ['Draft', 'Submitted', 'Approved', 'Rejected', 'Paid'];
    const categoryOptions = ['Travel', 'Software', 'Office Supplies', 'Training', 'Equipment', 'Other'];
    
    const filteredExpenses = financeControl.expenses.filter(exp => {
      const matchesStatus = expenseStatusFilter === 'all' || exp.status === expenseStatusFilter;
      const matchesQuery = !expenseSearchTerm.trim() || 
        exp.employee_name.toLowerCase().includes(expenseSearchTerm.toLowerCase()) ||
        exp.description.toLowerCase().includes(expenseSearchTerm.toLowerCase());
      return matchesStatus && matchesQuery;
    });

    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Expense Management</h3>
            <p className="text-sm text-slate-500 mt-1">Record and approve employee expenses across Lines of Service.</p>
          </div>
          <button
            onClick={() => setExpenseDialogOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#002B5C] text-white px-3 py-2 text-sm font-semibold hover:bg-opacity-90"
          >
            <Plus size={14} /> Record Expense
          </button>
        </div>

        <div className="p-6 border-b border-slate-100 flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 flex-1 min-w-[280px]">
            <Search size={15} className="text-slate-400" />
            <input
              value={expenseSearchTerm}
              onChange={(e) => setExpenseSearchTerm(e.target.value)}
              placeholder="Search employee or description"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(['all', 'Draft', 'Submitted', 'Approved', 'Rejected', 'Paid'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setExpenseStatusFilter(status)}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  expenseStatusFilter === status
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                {status === 'all' ? 'All' : status}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 space-y-3 max-h-[600px] overflow-y-auto">
          {filteredExpenses.length === 0 && (
            <p className="text-center text-sm text-slate-500 py-8">No expenses match your filters.</p>
          )}

          {filteredExpenses.map((exp) => (
            <div key={exp.id} className="border border-slate-200 rounded-lg p-4 hover:border-slate-300 transition-colors">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">{exp.employee_name}</p>
                  <p className="text-sm text-slate-600">{exp.description}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900">{formatCurrency(exp.amount)}</p>
                  <span className={`inline-flex text-xs font-semibold px-2 py-1 rounded-full ${expenseStatusTone[exp.status]}`}>
                    {exp.status}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span className={`px-2 py-1 rounded ${lineOfServiceColor[exp.line_of_service]}`}>{exp.line_of_service}</span>
                <span>{exp.category}</span>
                <span>{formatDate(exp.expense_date)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderIncomeStatements = () => {
    if (!financeControl) return <p className="text-sm text-slate-500">Finance control data not available.</p>;

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {financeControl.incomeStatements.map((is) => (
            <div key={is.line_of_service} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <span className={`px-2 py-1 rounded text-xs font-semibold ${lineOfServiceColor[is.line_of_service]}`}>
                  {is.line_of_service}
                </span>
              </h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <span className="text-slate-600">Revenue</span>
                  <span className="font-semibold text-emerald-700">{formatCurrency(is.revenue)}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <span className="text-slate-600">Cost of Revenue</span>
                  <span className="font-semibold text-slate-900">({formatCurrency(is.cost_of_revenue)})</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-slate-200 bg-slate-50 px-2 py-1 rounded">
                  <span className="text-slate-600 font-semibold">Gross Profit</span>
                  <span className="font-bold text-emerald-700">{formatCurrency(is.gross_profit)}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <span className="text-slate-600">Operating Expenses</span>
                  <span className="font-semibold text-slate-900">({formatCurrency(is.operating_expenses)})</span>
                </div>
                <div className="flex justify-between items-center pb-2 bg-blue-50 px-2 py-1 rounded">
                  <span className="text-slate-600 font-semibold">Operating Income</span>
                  <span className="font-bold text-blue-700">{formatCurrency(is.operating_income)}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t-2 border-slate-900 bg-slate-900 text-white px-2 py-1 rounded">
                  <span className="font-semibold">Net Income</span>
                  <span className="font-bold">{formatCurrency(is.net_income)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderAPAR = () => {
    if (!financeControl) return <p className="text-sm text-slate-500">Finance control data not available.</p>;

    const totalAP = financeControl.accountsPayable.reduce((sum, ap) => sum + ap.amount, 0);
    const totalAR = financeControl.accountsReceivable.reduce((sum, ar) => sum + ar.amount, 0);

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Accounts Receivable */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <TrendingUp size={18} className="text-emerald-600" /> Accounts Receivable
            </h4>
            <p className="text-2xl font-bold text-emerald-700 mb-4">{formatCurrency(totalAR)}</p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-slate-600 border-b border-slate-200">
                    <th className="pb-2">Client</th>
                    <th className="pb-2">Amount</th>
                    <th className="pb-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {financeControl.accountsReceivable.map((ar) => (
                    <tr key={ar.id}>
                      <td className="py-2">{ar.client_name}</td>
                      <td className="py-2 font-semibold">{formatCurrency(ar.amount)}</td>
                      <td className="py-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${ar.status === 'Overdue' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                          {ar.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Accounts Payable */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <CreditCard size={18} className="text-amber-600" /> Accounts Payable
            </h4>
            <p className="text-2xl font-bold text-amber-700 mb-4">{formatCurrency(totalAP)}</p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-slate-600 border-b border-slate-200">
                    <th className="pb-2">Vendor</th>
                    <th className="pb-2">Amount</th>
                    <th className="pb-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {financeControl.accountsPayable.map((ap) => (
                    <tr key={ap.id}>
                      <td className="py-2">{ap.vendor}</td>
                      <td className="py-2 font-semibold">{formatCurrency(ap.amount)}</td>
                      <td className="py-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          ap.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                          ap.status === 'Scheduled' ? 'bg-blue-100 text-blue-700' :
                          'bg-amber-100 text-amber-700'
                        }`}>
                          {ap.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAssetsLiabilities = () => {
    if (!financeControl) return <p className="text-sm text-slate-500">Finance control data not available.</p>;

    return (
      <div className="space-y-6">
        {/* Balance Sheet Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl border border-emerald-200 p-6">
            <p className="text-xs uppercase tracking-wide text-emerald-700 font-bld">Total Assets</p>
            <p className="text-3xl font-bold text-emerald-900 mt-2">{formatCurrency(financeControl.totalAssets)}</p>
          </div>
          <div className="bg-gradient-to-br from-rose-50 to-rose-100 rounded-2xl border border-rose-200 p-6">
            <p className="text-xs uppercase tracking-wide text-rose-700 font-bold">Total Liabilities</p>
            <p className="text-3xl font-bold text-rose-900 mt-2">{formatCurrency(financeControl.totalLiabilities)}</p>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl border border-blue-200 p-6">
            <p className="text-xs uppercase tracking-wide text-blue-700 font-bold">Equity</p>
            <p className="text-3xl font-bold text-blue-900 mt-2">{formatCurrency(financeControl.equity)}</p>
          </div>
        </div>

        {/* Assets and Liabilities Tables */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Assets */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h4 className="text-lg font-bold text-slate-900 mb-4">Assets</h4>
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {financeControl.assets.map((asset) => (
                <div key={asset.id} className="p-3 border border-slate-200 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <p className="font-semibold text-slate-900">{asset.name}</p>
                    <p className="font-bold text-emerald-700">{formatCurrency(asset.current_value)}</p>
                  </div>
                  <div className="flex text-xs text-slate-500 gap-2">
                    <span>{asset.category}</span>
                    {asset.line_of_service && <span className={`px-1.5 py-0.5 rounded ${lineOfServiceColor[asset.line_of_service]}`}>{asset.line_of_service}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Liabilities */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h4 className="text-lg font-bold text-slate-900 mb-4">Liabilities</h4>
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {financeControl.liabilities.map((liability) => (
                <div key={liability.id} className="p-3 border border-slate-200 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <p className="font-semibold text-slate-900">{liability.name}</p>
                    <p className="font-bold text-rose-700">{formatCurrency(liability.amount)}</p>
                  </div>
                  <div className="flex text-xs text-slate-500 gap-2">
                    <span>{liability.category}</span>
                    <span className={`px-1.5 py-0.5 rounded ${liability.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : liability.status === 'Overdue' ? 'bg-rose-100 text-rose-700' : 'bg-blue-100 text-blue-700'}`}>
                      {liability.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderChartOfAccounts = () => {
    if (!financeControl) return <p className="text-sm text-slate-500">Finance control data not available.</p>;

    const categoryGroups = financeControl.chartOfAccounts.reduce((acc, coa) => {
      if (!acc[coa.category]) acc[coa.category] = [];
      acc[coa.category].push(coa);
      return acc;
    }, {} as Record<string, typeof financeControl.chartOfAccounts>);

    return (
      <div className="space-y-6">
        {Object.entries(categoryGroups).map(([category, accounts]) => (
          <div key={category} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Layers size={18} />
              {category}
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-600 border-b border-slate-200">
                    <th className="pb-2">Code</th>
                    <th className="pb-2">Name</th>
                    <th className="pb-2">Line of Service</th>
                    <th className="pb-2 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {accounts.map((acc) => (
                    <tr key={acc.id} className={!acc.is_active ? 'opacity-50' : ''}>
                      <td className="py-3 font-mono text-xs text-slate-700">{acc.code}</td>
                      <td className="py-3">{acc.name}</td>
                      <td className="py-3">
                        {acc.line_of_service ? (
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${lineOfServiceColor[acc.line_of_service]}`}>
                            {acc.line_of_service}
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-3 text-right font-semibold text-slate-900">{formatCurrency(acc.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Expense Dialog
  const handleExpenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setExpenseError(null);

    if (!expenseDescription.trim() || !expenseAmount || !expenseDate) {
      setExpenseError('Please fill in all required fields.');
      return;
    }

    setExpenseSubmitting(true);

    try {
      await mockFinanceService.createExpense({
        employee_id: userId,
        employee_name: 'Current User',
        line_of_service: expenseLineOfService,
        category: expenseCategory,
        description: expenseDescription.trim(),
        amount: parseFloat(expenseAmount),
        expense_date: expenseDate,
      });
      pushToast('Expense recorded successfully.', 'success');
      setExpenseDialogOpen(false);
      setExpenseDescription('');
      setExpenseAmount('');
      setExpenseDate('');
      await loadWorkspace();
    } catch (err) {
      setExpenseError(err instanceof Error ? err.message : 'Failed to record expense.');
    } finally {
      setExpenseSubmitting(false);
    }
  };

  const renderTab = () => {
    if (activeTab === 'my-payslips') return renderMyPayslips();
    if (activeTab === 'my-compensation') return renderCompensation();
    if (activeTab === 'payroll-ops') return renderPayrollOps();
    if (activeTab === 'salary-structure') return renderSalaryStructure();
    if (activeTab === 'salary-components') return renderSalaryComponents();
    if (activeTab === 'line-item-types') return renderLineItemTypes();
    if (activeTab === 'client-finance') return renderClientFinance();
    if (activeTab === 'expenses') return renderExpenses();
    if (activeTab === 'income-statements') return renderIncomeStatements();
    if (activeTab === 'ap-ar') return renderAPAR();
    if (activeTab === 'assets-liabilities') return renderAssetsLiabilities();
    if (activeTab === 'accounts') return renderChartOfAccounts();
    return renderClientFinance();
  };

  return (
    <div className="module-shell">
      <ToastStack toasts={toasts} />

      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-r from-[#0b1320] via-[#0f3c68] to-[#1f6aa5] p-8 text-white shadow-sm">
        <div className="absolute -right-8 -top-8 h-44 w-44 rounded-full bg-cyan-300/25 blur-3xl" />
        <p className="text-xs uppercase tracking-[0.2em] text-slate-100">Finance Module</p>
        <h1 className="mt-2 text-3xl font-bold">{workspace?.roleLabel || 'Finance Workspace'}</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-100">{getRoleSubtitle(userRole)}</p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {activeStats.map((card) => (
          <div key={card.label} className={`metric-card ${card.tone}`}>
            <div className="flex items-center justify-between">
              <p className="metric-label">{card.label}</p>
              <card.icon size={16} />
            </div>
            <p className="metric-value">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-3 border-b border-slate-100 flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="px-6 pt-4 pb-1">
          <p className="text-sm text-slate-500">{tabs.find((tab) => tab.id === activeTab)?.description}</p>
        </div>

        <div className="p-6 pt-4">
          {loading ? <WorkspaceLoading message="Loading finance workspace..." /> : renderTab()}
        </div>
      </div>

      {selectedPayslip && (
        <div className="fixed inset-0 z-[74] m-0 p-0 bg-slate-900/45">
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Payslip Details</h3>
                  <p className="text-xs text-slate-500 mt-1">Detailed earnings and deductions for selected payroll period.</p>
                </div>
                <button onClick={() => setSelectedPayslip(null)} className="text-slate-500 hover:text-slate-700">
                  <X size={18} />
                </button>
              </div>

              <div className="max-h-[75vh] overflow-y-auto p-5 space-y-4">
                <div className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{selectedPayslip.employee_name}</p>
                      <p className="text-xs text-slate-500 mt-1">{selectedPayslip.designation}</p>
                      <p className="text-xs text-slate-500 mt-2">
                        {formatDate(selectedPayslip.period_start)} - {formatDate(selectedPayslip.period_end)}
                      </p>
                    </div>
                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${payslipStatusTone[selectedPayslip.status]}`}>
                      {selectedPayslip.status}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="text-left text-slate-500">
                        <th className="pb-3 pr-4 font-semibold">Line Item</th>
                        <th className="pb-3 pr-4 font-semibold">Type</th>
                        <th className="pb-3 pr-4 font-semibold">Taxable</th>
                        <th className="pb-3 pr-4 font-semibold text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedPayslip.payslip_line_items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-3 pr-4 text-slate-700">{item.description}</td>
                          <td className="py-3 pr-4">
                            <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${item.is_positive === '+' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                              {item.is_positive === '+' ? 'Earning +' : 'Deduction -'}
                            </span>
                          </td>
                          <td className="py-3 pr-4 text-slate-600">{item.taxable ? 'Yes' : 'No'}</td>
                          <td className={`py-3 pr-4 text-right font-semibold ${item.is_positive === '+' ? 'text-emerald-700' : 'text-rose-600'}`}>
                            {item.is_positive === '+' ? '+' : '-'}{formatCurrency(item.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="rounded-lg border border-slate-200 px-3 py-2">
                    <p className="text-xs text-slate-500">Gross Salary</p>
                    <p className="text-sm font-semibold text-slate-900 mt-1">{formatCurrency(selectedPayslip.gross_salary)}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 px-3 py-2">
                    <p className="text-xs text-slate-500">Deductions</p>
                    <p className="text-sm font-semibold text-rose-600 mt-1">{formatCurrency(selectedPayslip.deductions)}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 px-3 py-2">
                    <p className="text-xs text-slate-500">Net Salary</p>
                    <p className="text-sm font-semibold text-emerald-700 mt-1">{formatCurrency(selectedPayslip.net_salary)}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-4">
                <button
                  onClick={() => setSelectedPayslip(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
                >
                  Close
                </button>
                <button
                  onClick={() => pushToast(`Payslip ${selectedPayslip.id} PDF download started.`, 'success')}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <Download size={14} /> Download PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {paymentDialogOpen && (
        <div className="fixed inset-0 z-[75] m-0 p-0 bg-slate-900/45">
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <h3 className="text-lg font-bold text-slate-900">Record Client Payment</h3>
                <button onClick={resetPaymentDialog} className="text-slate-500 hover:text-slate-700">
                  <X size={18} />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Invoice</label>
                  <select
                    value={paymentInvoiceId || ''}
                    onChange={(event) => setPaymentInvoiceId(event.target.value ? Number(event.target.value) : null)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="">Select invoice</option>
                    {invoiceOptions.map((invoice) => (
                      <option key={invoice.id} value={invoice.id}>
                        {invoice.label} • Outstanding {formatCurrency(invoice.outstanding)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-500">Amount</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={paymentAmount}
                      onChange={(event) => setPaymentAmount(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      placeholder="1000"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-500">Method</label>
                    <select
                      value={paymentMethod}
                      onChange={(event) => setPaymentMethod(event.target.value as PaymentMethod)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    >
                      <option>Bank Transfer</option>
                      <option>Card</option>
                      <option>Wire</option>
                    </select>
                  </div>
                </div>

                {paymentError && <p className="text-sm font-medium text-rose-600">{paymentError}</p>}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-4">
                <button
                  onClick={resetPaymentDialog}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
                >
                  Cancel
                </button>
                <button
                  onClick={() => void submitPayment()}
                  disabled={paymentSubmitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send size={14} /> {paymentSubmitting ? 'Saving...' : 'Save Payment'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {invoiceDialogOpen && (
        <div className="fixed inset-0 z-[76] m-0 p-0 bg-slate-900/45">
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <h3 className="text-lg font-bold text-slate-900">Create Invoice</h3>
                <button onClick={resetInvoiceDialog} className="text-slate-500 hover:text-slate-700">
                  <X size={18} />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Existing Client (Optional)</label>
                  <select
                    value={invoiceClientId || ''}
                    onChange={(event) => {
                      const value = event.target.value ? Number(event.target.value) : null;
                      setInvoiceClientId(value);
                      if (value) {
                        const existing = clientOptions.find((row) => row.id === value);
                        if (existing) setInvoiceClientName(existing.name);
                      }
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="">Select existing client</option>
                    {clientOptions.map((client) => (
                      <option key={client.id} value={client.id}>{client.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-500">Client Name</label>
                    <input
                      value={invoiceClientName}
                      onChange={(event) => setInvoiceClientName(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      placeholder="Acme Corp"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500">Project</label>
                    <input
                      value={invoiceProject}
                      onChange={(event) => setInvoiceProject(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      placeholder="Managed Delivery"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-500">Amount</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={invoiceAmount}
                      onChange={(event) => setInvoiceAmount(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500">Issue Date</label>
                    <input
                      type="date"
                      value={invoiceIssueDate}
                      onChange={(event) => setInvoiceIssueDate(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500">Due Date</label>
                    <input
                      type="date"
                      value={invoiceDueDate}
                      onChange={(event) => setInvoiceDueDate(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {invoiceError && <p className="text-sm font-medium text-rose-600">{invoiceError}</p>}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-4">
                <button
                  onClick={resetInvoiceDialog}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
                >
                  Cancel
                </button>
                <button
                  onClick={() => void submitInvoice()}
                  disabled={invoiceSubmitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Plus size={14} /> {invoiceSubmitting ? 'Creating...' : 'Create Invoice'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {expenseDialogOpen && (
        <div className="fixed inset-0 z-[70] m-0 p-0 bg-slate-900/40">
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900">Record Expense</h3>
                <button
                  onClick={() => setExpenseDialogOpen(false)}
                  className="p-1 rounded-lg hover:bg-slate-100"
                >
                  <X size={18} className="text-slate-500" />
                </button>
              </div>

              <form onSubmit={handleExpenseSubmit} className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Line of Service</label>
                  <select
                    value={expenseLineOfService}
                    onChange={(e) => setExpenseLineOfService(e.target.value as LineOfService)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="TRDev">TRDev</option>
                    <option value="TRBuild">TRBuild</option>
                    <option value="TRFinance">TRFinance</option>
                    <option value="Corporate">Corporate</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500">Category</label>
                  <select
                    value={expenseCategory}
                    onChange={(e) => setExpenseCategory(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option>Travel</option>
                    <option>Software</option>
                    <option>Office Supplies</option>
                    <option>Training</option>
                    <option>Equipment</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500">Description *</label>
                  <input
                    type="text"
                    value={expenseDescription}
                    onChange={(e) => setExpenseDescription(e.target.value)}
                    placeholder="What is this expense for?"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-500">Amount (USD) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={expenseAmount}
                      onChange={(e) => setExpenseAmount(e.target.value)}
                      placeholder="0.00"
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-500">Expense Date *</label>
                    <input
                      type="date"
                      value={expenseDate}
                      onChange={(e) => setExpenseDate(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {expenseError && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                    {expenseError}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-4 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setExpenseDialogOpen(false)}
                    className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={expenseSubmitting}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#002B5C] text-white text-sm font-semibold hover:bg-opacity-90 disabled:opacity-60"
                  >
                    <Send size={14} /> Submit Expense
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {payslipDialogLoading && (
        <WorkspaceLoading message="Loading payslip details..." className="fixed bottom-5 right-5 z-[90] min-w-[240px]" />
      )}
    </div>
  );
};
