import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, CircleAlert, Download, FileText, Send } from 'lucide-react';
import { SectionCard, SectionHeader } from '../components/ModernUI';
import { ToastMessage, ToastStack, ToastType } from '../components/ToastStack';
import { ContractWorkspaceData, mockContractService } from '../services/mockContractService';
import { UserRole } from '../types';

interface MyContractProps {
  userRole: UserRole;
  userId: number;
}

const statusTone: Record<string, string> = {
  Active: 'bg-emerald-100 text-emerald-700',
  'Pending Renewal': 'bg-amber-100 text-amber-700',
  Expired: 'bg-rose-100 text-rose-700',
};

const formatDate = (value: string | null) => {
  if (!value) return 'Open-ended';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatMoney = (value: number, currency: string) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);

const monthsUntil = (value: string | null) => {
  if (!value) return null;

  const end = new Date(value);
  if (Number.isNaN(end.getTime())) return null;

  const now = new Date();
  const months = (end.getFullYear() - now.getFullYear()) * 12 + (end.getMonth() - now.getMonth());
  return months;
};

export const MyContract: React.FC<MyContractProps> = ({ userRole, userId }) => {
  const [loading, setLoading] = useState(true);
  const [workspace, setWorkspace] = useState<ContractWorkspaceData | null>(null);
  const [requestingUpdate, setRequestingUpdate] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = (message: string, type: ToastType = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, message }]);

    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3200);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await mockContractService.getMyContract(userId, userRole);
      setWorkspace(data);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load contract module.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [userId, userRole]);

  const monthlyTotal = useMemo(() => {
    if (!workspace) return 0;
    return workspace.monthly_base_pay + workspace.allowances;
  }, [workspace]);

  const renewalInfo = useMemo(() => {
    if (!workspace) return null;
    const months = monthsUntil(workspace.contract_end_date);
    if (months === null) return 'No fixed end date';
    if (months < 0) return 'Contract end date has passed';
    if (months === 0) return 'Contract ends this month';
    return `${months} month${months > 1 ? 's' : ''} remaining`;
  }, [workspace]);

  const requestUpdate = async () => {
    try {
      setRequestingUpdate(true);
      const response = await mockContractService.requestContractUpdate(userId);
      pushToast(response.message, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to request contract update.', 'error');
    } finally {
      setRequestingUpdate(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-36 rounded-3xl border border-slate-200 bg-white animate-pulse" />
        <div className="h-48 rounded-2xl border border-slate-200 bg-white animate-pulse" />
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8">
        <h1 className="text-2xl font-bold text-slate-900">My Contract</h1>
        <p className="mt-2 text-sm text-slate-500">Contract details are not available for this role.</p>
      </div>
    );
  }

  return (
    <div className="module-shell">
      <ToastStack toasts={toasts} />

      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-r from-[#0f172a] to-[#1e3a8a] p-8 text-white shadow-sm">
        <div className="absolute -right-8 -top-10 h-44 w-44 rounded-full bg-indigo-300/20 blur-3xl" />

        <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Employment Terms</p>
        <h1 className="mt-2 text-3xl font-bold">My Contract</h1>
        <p className="mt-2 text-sm text-slate-200 max-w-3xl">
          Contract terms, clauses, and attachments in one place.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusTone[workspace.status] || 'bg-slate-100 text-slate-700'}`}>
            {workspace.status}
          </span>
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-slate-100">{workspace.contract_type}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Start Date', value: formatDate(workspace.contract_start_date), icon: CalendarDays, tone: 'bg-slate-100 text-slate-700' },
          { label: 'End Date', value: formatDate(workspace.contract_end_date), icon: CircleAlert, tone: 'bg-blue-50 text-blue-700' },
          { label: 'Notice Period', value: `${workspace.notice_period_days} days`, icon: CheckCircle2, tone: 'bg-amber-50 text-amber-700' },
          {
            label: 'Monthly Total',
            value: formatMoney(monthlyTotal, workspace.compensation_currency),
            icon: FileText,
            tone: 'bg-emerald-50 text-emerald-700',
          },
        ].map((card) => (
          <div key={card.label} className={`metric-card ${card.tone}`}>
            <div className="flex items-center justify-between">
              <p className="metric-label">{card.label}</p>
              <card.icon size={16} />
            </div>
            <p className="metric-value text-lg leading-tight">{card.value}</p>
          </div>
        ))}
      </div>

      <SectionCard className="p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Contract Summary</h2>
            <p className="text-sm text-slate-500 mt-1">{workspace.employee_name} ({workspace.employee_designation}).</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => pushToast('Contract PDF download will connect to backend document API.', 'info')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download size={14} /> Download Contract
            </button>
            {workspace.can_request_update && (
              <button
                onClick={() => void requestUpdate()}
                disabled={requestingUpdate}
                className="inline-flex items-center gap-2 rounded-lg bg-[#002B5C] px-3 py-2 text-sm font-semibold text-white hover:bg-blue-950 disabled:opacity-60"
              >
                <Send size={14} /> {requestingUpdate ? 'Submitting...' : 'Request Update'}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <p className="metric-label text-slate-500">Base Pay</p>
            <p className="mt-1 text-lg font-bold text-slate-900">{formatMoney(workspace.monthly_base_pay, workspace.compensation_currency)}</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <p className="metric-label text-slate-500">Allowances</p>
            <p className="mt-1 text-lg font-bold text-slate-900">{formatMoney(workspace.allowances, workspace.compensation_currency)}</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <p className="metric-label text-slate-500">Renewal</p>
            <p className="mt-1 text-lg font-bold text-slate-900">{renewalInfo}</p>
          </div>
        </div>
      </SectionCard>

      <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-4">
        <SectionCard className="p-6">
          <SectionHeader title="Contract Clauses" subtitle="Legal clauses in your agreement." className="border-b-0 px-0 pt-0 pb-2" />

          <div className="mt-4 space-y-3">
            {workspace.clauses.map((clause, index) => (
              <div key={clause.id} className="rounded-xl border border-slate-200 p-4">
                <p className="text-sm font-semibold text-slate-900">
                  Clause {index + 1}: {clause.title}
                </p>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{clause.legal_text}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard className="p-6">
          <SectionHeader title="Documents" subtitle="Attached contract files." className="border-b-0 px-0 pt-0 pb-2" />

          <div className="mt-4 space-y-2">
            {workspace.documents.map((document) => (
              <button
                key={document.id}
                onClick={() => pushToast(`Mock download started for ${document.name}.`, 'info')}
                className="w-full rounded-xl border border-slate-200 p-3 text-left hover:bg-slate-50"
              >
                <p className="text-sm font-semibold text-slate-900">{document.name}</p>
                <p className="mt-1 text-xs text-slate-500">
                  Uploaded {formatDate(document.uploaded_at)} • {document.size_kb} KB
                </p>
              </button>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
};
