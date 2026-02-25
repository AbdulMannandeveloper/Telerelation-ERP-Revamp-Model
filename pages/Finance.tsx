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
} from '../services/mockFinanceService';
import { UserRole } from '../types';

interface FinanceProps {
  userRole: UserRole;
  userId: number;
}

type FinanceTab = 'my-payslips' | 'my-compensation' | 'payroll-ops' | 'line-item-types' | 'client-finance';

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
        id: 'line-item-types',
        label: 'Line Item Types',
        description: 'Maintain earning and deduction item definitions for payroll.',
      },
      {
        id: 'client-finance',
        label: 'Client Finance',
        description: 'Manage invoices, receivables, and incoming client payments.',
      },
    ];
  }

  if (role === UserRole.ADMIN) {
    return [
      {
        id: 'payroll-ops',
        label: 'Payroll Ops',
        description: 'Control payroll operations, approvals, and payout status.',
      },
      {
        id: 'line-item-types',
        label: 'Line Item Types',
        description: 'Review configured payroll earning and deduction types.',
      },
      {
        id: 'client-finance',
        label: 'Client Finance',
        description: 'Track invoice lifecycle, receivables, and client cash flow.',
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
  if (role === UserRole.ADMIN) return 'Finance control across payroll and client billing.';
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

    return [];
  }, [activeTab, personal, payroll, clientFinance]);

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

  const renderTab = () => {
    if (activeTab === 'my-payslips') return renderMyPayslips();
    if (activeTab === 'my-compensation') return renderCompensation();
    if (activeTab === 'payroll-ops') return renderPayrollOps();
    if (activeTab === 'line-item-types') return renderLineItemTypes();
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

      {payslipDialogLoading && (
        <WorkspaceLoading message="Loading payslip details..." className="fixed bottom-5 right-5 z-[90] min-w-[240px]" />
      )}
    </div>
  );
};
