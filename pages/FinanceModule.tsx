import React, { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, CreditCard, AlertCircle, CheckCircle2, Search, Download } from 'lucide-react';
import { ToastMessage, ToastStack, ToastType } from '../components/ToastStack';
import { WorkspaceLoading } from '../components/WorkspaceLoading';
import { mockFinanceService, FinanceWorkspaceModule } from '../services/mockFinanceService';
import { UserRole } from '../types';

interface FinanceModuleProps {
  userRole: UserRole;
  userId: number;
}

export const FinanceModule: React.FC<FinanceModuleProps> = ({ userRole, userId }) => {
  const isAdmin = userRole === UserRole.ADMIN;
  const isHR = userRole === UserRole.HR;
  const canApprove = isAdmin || isHR;

  const [workspace, setWorkspace] = useState<FinanceWorkspaceModule | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'expenses' | 'invoices' | 'payables' | 'chart-of-accounts' | 'reports'>('expenses');
  const [searchTerm, setSearchTerm] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = (message: string, type: ToastType = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  };

  const loadWorkspace = async () => {
    try {
      const data = await mockFinanceService.getFinanceWorkspace(userId, userRole);
      setWorkspace(data);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load finance module', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, [userId, userRole]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);

  const handleApproveExpense = async (expenseId: number) => {
    try {
      await mockFinanceService.approveExpenseModule(expenseId, userId, 'Approver');
      pushToast('Expense approved', 'success');
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to approve', 'error');
    }
  };

  const handleRejectExpense = async (expenseId: number) => {
    try {
      await mockFinanceService.rejectExpenseModule(expenseId);
      pushToast('Expense rejected', 'info');
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to reject', 'error');
    }
  };

  if (loading) return <WorkspaceLoading />;

  return (
    <div className="space-y-4">
      <ToastStack toasts={toasts} />

      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-r from-[#1e5f74] via-[#2a8f6f] to-[#3cb86f] p-8 text-white shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-200">Finance & Operations</p>
            <h1 className="mt-2 text-3xl font-bold">Finance Module</h1>
            <p className="mt-2 max-w-lg text-sm text-slate-200">Expense tracking, invoicing, and financial management</p>
          </div>
          <DollarSign size={48} className="opacity-20" />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg border border-slate-100 p-4">
          <p className="text-xs text-slate-500 font-semibold uppercase">Total Expenses</p>
          <p className="text-lg font-bold mt-1">{formatCurrency(workspace?.stats.totalExpenses || 0)}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-100 p-4">
          <p className="text-xs text-slate-500 font-semibold uppercase">Pending Approvals</p>
          <p className="text-lg font-bold text-yellow-700 mt-1">{workspace?.stats.pendingApprovals}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-100 p-4">
          <p className="text-xs text-slate-500 font-semibold uppercase">Total Revenue</p>
          <p className="text-lg font-bold text-emerald-700 mt-1">{formatCurrency(workspace?.stats.totalRevenue || 0)}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-100 p-4">
          <p className="text-xs text-slate-500 font-semibold uppercase">Cash Position</p>
          <p className="text-lg font-bold text-blue-700 mt-1">{formatCurrency(workspace?.stats.cashPosition || 0)}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg border border-slate-100 overflow-hidden">
        <div className="flex gap-2 border-b border-slate-200 p-4 overflow-x-auto">
          {(['expenses', 'invoices', 'payables', 'chart-of-accounts', 'reports'] as const).map((tab) => {
            const labels: Record<typeof tab, string> = {
              'expenses': 'Expenses',
              'invoices': 'Client Invoices',
              'payables': 'Vendor Payables',
              'chart-of-accounts': 'Chart of Accounts',
              'reports': 'Financial Reports',
            };
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-green-600 text-green-700'
                    : 'border-transparent text-slate-600 hover:text-slate-800'
                }`}
              >
                {labels[tab]}
              </button>
            );
          })}
        </div>

        <div className="p-4">
          {/* Expenses Tab */}
          {activeTab === 'expenses' && (
            <div>
              <div className="mb-4">
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
                  <Search size={15} className="text-slate-400" />
                  <input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search expenses..."
                    className="w-full text-sm outline-none bg-transparent"
                  />
                </div>
              </div>

              <div className="space-y-3">
                {(workspace?.expenses || []).map((expense) => (
                  <div key={expense.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-slate-900">{expense.category}</h4>
                        <p className="text-sm text-slate-600 mt-1">{expense.description}</p>
                        <p className="text-xs text-slate-500 mt-2">{expense.submittedBy.name} • {expense.lineOfService}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-slate-900">{formatCurrency(expense.amount)}</p>
                        <span className={`inline-block text-xs font-semibold px-2 py-1 rounded-full mt-2 ${
                          expense.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                          expense.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {expense.status}
                        </span>
                      </div>
                    </div>

                    {canApprove && expense.status === 'PENDING' && (
                      <div className="flex gap-2 pt-3 border-t border-slate-200">
                        <button
                          onClick={() => handleApproveExpense(expense.id)}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold py-2 rounded-lg flex items-center justify-center gap-1"
                        >
                          <CheckCircle2 size={14} /> Approve
                        </button>
                        <button
                          onClick={() => handleRejectExpense(expense.id)}
                          className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold py-2 rounded-lg flex items-center justify-center gap-1"
                        >
                          <AlertCircle size={14} /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Client Invoices Tab */}
          {activeTab === 'invoices' && isAdmin && (
            <div className="space-y-3">
              {(workspace?.clientInvoices || []).map((invoice) => (
                <div key={invoice.id} className="border border-slate-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-semibold">{invoice.clientName}</h4>
                      <p className="text-sm text-slate-600">{invoice.invoiceNumber}</p>
                      <div className="flex gap-3 text-xs text-slate-500 mt-2">
                        <span>Issued: {new Date(invoice.issueDate).toLocaleDateString()}</span>
                        <span>Due: {new Date(invoice.dueDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold">{formatCurrency(invoice.amount)}</p>
                      <span className={`inline-block text-xs font-semibold px-2 py-1 rounded-full mt-2 ${
                        invoice.status === 'DRAFT' ? 'bg-slate-100 text-slate-700' :
                        invoice.status === 'SENT' ? 'bg-blue-100 text-blue-700' :
                        invoice.status === 'PAID' ? 'bg-green-100 text-green-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {invoice.status}
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded p-3 text-sm">
                    <p className="font-semibold mb-2">{invoice.lineItems.length} line items</p>
                    {invoice.lineItems.map((item) => (
                      <div key={item.id} className="flex justify-between text-xs text-slate-600 py-1">
                        <span>{item.description}</span>
                        <span>{formatCurrency(item.amount)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Vendor Payables Tab */}
          {activeTab === 'payables' && isAdmin && (
            <div className="space-y-3">
              {(workspace?.vendorPayables || []).map((payable) => (
                <div key={payable.id} className="border border-slate-200 rounded-lg p-4 flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-slate-900">{payable.vendorName}</h4>
                    <p className="text-sm text-slate-600 mt-1">{payable.invoiceNumber}</p>
                    <p className="text-xs text-slate-500 mt-2">Due: {new Date(payable.dueDate).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-slate-900">{formatCurrency(payable.amount)}</p>
                    <span className={`inline-block text-xs font-semibold px-2 py-1 rounded-full mt-2 ${
                      payable.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                    }`}>
                      {payable.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Chart of Accounts */}
          {activeTab === 'chart-of-accounts' && isAdmin && (
            <div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">Code</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">Account</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">Type</th>
                      <th className="text-right py-3 px-4 font-semibold text-slate-700">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(workspace?.chartOfAccounts || []).map((account) => (
                      <tr key={account.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-2 px-4">{account.code}</td>
                        <td className="py-2 px-4">
                          <span className="font-semibold">{account.name}</span>
                          <p className="text-xs text-slate-500 mt-1">{account.description}</p>
                        </td>
                        <td className="py-2 px-4 text-xs">
                          <span className={`px-2 py-1 rounded-full border ${
                            account.type === 'ASSET' ? 'border-blue-200 bg-blue-50 text-blue-700' :
                            account.type === 'LIABILITY' ? 'border-red-200 bg-red-50 text-red-700' :
                            account.type === 'EQUITY' ? 'border-purple-200 bg-purple-50 text-purple-700' :
                            account.type === 'REVENUE' ? 'border-green-200 bg-green-50 text-green-700' :
                            'border-orange-200 bg-orange-50 text-orange-700'
                          }`}>
                            {account.type}
                          </span>
                        </td>
                        <td className="py-2 px-4 text-right font-semibold">{formatCurrency(account.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Financial Reports */}
          {activeTab === 'reports' && isAdmin && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Cost Allocation */}
                <div className="border border-slate-200 rounded-lg p-4">
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <TrendingUp size={16} /> Cost Allocation by LOS
                  </h4>
                  <div className="space-y-2">
                    {(workspace?.costAllocations || []).map((allocation, idx) => (
                      <div key={idx} className="bg-slate-50 p-3 rounded">
                        <div className="flex justify-between mb-1">
                          <span className="font-semibold text-sm">{allocation.lineOfService}</span>
                          <span className="text-sm font-bold text-green-700">{allocation.profitMargin.toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between text-xs text-slate-600 mb-2">
                          <span>Revenue: {formatCurrency(allocation.revenue)}</span>
                          <span>Cost: {formatCurrency(allocation.totalCost)}</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded h-1.5">
                          <div
                            className="bg-green-600 h-full rounded"
                            style={{ width: `${allocation.profitMargin}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Financial Summary */}
                <div className="border border-slate-200 rounded-lg p-4">
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <CreditCard size={16} /> Financial Summary
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Total Revenue</span>
                      <span className="font-semibold text-green-700">{formatCurrency(workspace?.stats.totalRevenue || 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Total Expenses</span>
                      <span className="font-semibold text-orange-700">{formatCurrency(workspace?.stats.totalExpenses || 0)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-slate-200">
                      <span className="text-slate-600">Cash Position</span>
                      <span className="font-semibold text-blue-700">{formatCurrency(workspace?.stats.cashPosition || 0)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2">
                <Download size={16} /> Download Reports
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
