import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, CircleAlert, ClipboardCheck, Filter, Send, XCircle } from 'lucide-react';
import { EmptyState, SearchField, SectionCard, SectionHeader } from '../components/ModernUI';
import { ToastMessage, ToastStack, ToastType } from '../components/ToastStack';
import { WorkspaceLoading } from '../components/WorkspaceLoading';
import { formatDate, getRequestNote, iconForStatus } from '../modules/leaves/helpers';
import { statusColor, statusLabel } from '../modules/leaves/constants';
import { mockLeavesService } from '../services/mockLeavesService';
import { LeaveRequest, LeaveWorkspaceData, UserRole } from '../types';

interface LeavesManageProps {
  userRole: UserRole;
  userId: number;
}

type ReviewAction = 'approve' | 'decline';
type StageFilter = 'all' | 'pending-manager' | 'pending-client' | 'pending-hr' | 'approved' | 'declined';

const isDeclined = (status: string) => ['MD', 'CR', 'D'].includes(status);

const monthKey = (value: string) => {
  const d = new Date(value);
  return `${d.getFullYear()}-${d.getMonth()}`;
};

export const LeavesManage: React.FC<LeavesManageProps> = ({ userRole, userId }) => {
  const [workspace, setWorkspace] = useState<LeaveWorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [queueSearchTerm, setQueueSearchTerm] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState<StageFilter>('all');
  const [reviewTarget, setReviewTarget] = useState<{ request: LeaveRequest; action: ReviewAction } | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewingId, setReviewingId] = useState<number | null>(null);

  const pushToast = (message: string, type: ToastType = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3200);
  };

  const loadWorkspace = async () => {
    setLoading(true);

    try {
      const data = await mockLeavesService.getWorkspace(userId, userRole);
      setWorkspace(data);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load leave management workspace', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, [userRole, userId]);

  const queueInfo = useMemo(() => {
    if (!workspace) {
      return { title: 'Action Queue', subtitle: '', items: [] as LeaveRequest[] };
    }

    if (userRole === UserRole.MANAGER) {
      return {
        title: 'Manager Queue',
        subtitle: 'Submitted requests waiting for manager review',
        items: workspace.managerQueue,
      };
    }

    if (userRole === UserRole.CLIENT) {
      return {
        title: 'Client Queue',
        subtitle: 'Manager-approved requests waiting for client review',
        items: workspace.clientQueue,
      };
    }

    if (userRole === UserRole.HR) {
      return {
        title: 'HR Queue',
        subtitle: 'Client-approved requests waiting for final HR approval',
        items: workspace.hrQueue,
      };
    }

    if (userRole === UserRole.ADMIN) {
      return {
        title: 'Admin Queue',
        subtitle: 'Cross-stage requests that can be reviewed by admin',
        items: [...workspace.managerQueue, ...workspace.clientQueue, ...workspace.hrQueue].sort(
          (a, b) => new Date(b.requested_at).getTime() - new Date(a.requested_at).getTime()
        ),
      };
    }

    return { title: 'Action Queue', subtitle: '', items: [] as LeaveRequest[] };
  }, [workspace, userRole]);

  const managedRecords = workspace?.managedRecords || [];
  const filteredQueueItems = useMemo(() => {
    const query = queueSearchTerm.trim().toLowerCase();
    if (!query) return queueInfo.items;

    return queueInfo.items.filter((req) => {
      return (
        req.employee_name.toLowerCase().includes(query) ||
        req.leave_type_description.toLowerCase().includes(query) ||
        statusLabel[req.leave_status].toLowerCase().includes(query) ||
        getRequestNote(req).toLowerCase().includes(query)
      );
    });
  }, [queueInfo.items, queueSearchTerm]);

  const dashboardStats = useMemo(() => {
    const now = new Date();
    const thisMonth = `${now.getFullYear()}-${now.getMonth()}`;

    const upcoming = managedRecords.filter((req) => {
      if (!['P', 'MA', 'CA'].includes(req.leave_status)) return false;
      const start = new Date(req.start_date);
      const days = Math.floor((start.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return days >= 0 && days <= 14;
    }).length;

    return {
      openQueue: queueInfo.items.length,
      upcoming,
      approvedThisMonth: managedRecords.filter((req) => req.leave_status === 'A' && monthKey(req.requested_at) === thisMonth).length,
      declined: managedRecords.filter((req) => isDeclined(req.leave_status)).length,
    };
  }, [managedRecords, queueInfo.items.length]);

  const filteredRecords = useMemo(() => {
    return managedRecords.filter((req) => {
      const query = searchTerm.trim().toLowerCase();
      const matchesQuery =
        query.length === 0 ||
        req.employee_name.toLowerCase().includes(query) ||
        req.leave_type_description.toLowerCase().includes(query) ||
        getRequestNote(req).toLowerCase().includes(query);

      let matchesStage = true;
      if (stageFilter === 'pending-manager') matchesStage = req.leave_status === 'P';
      if (stageFilter === 'pending-client') matchesStage = req.leave_status === 'MA';
      if (stageFilter === 'pending-hr') matchesStage = req.leave_status === 'CA';
      if (stageFilter === 'approved') matchesStage = req.leave_status === 'A';
      if (stageFilter === 'declined') matchesStage = isDeclined(req.leave_status);

      return matchesQuery && matchesStage;
    });
  }, [managedRecords, searchTerm, stageFilter]);

  const openReview = (request: LeaveRequest, action: ReviewAction) => {
    setReviewTarget({ request, action });
    setReviewComment('');
    setReviewError(null);
  };

  const closeReview = () => {
    setReviewTarget(null);
    setReviewComment('');
    setReviewError(null);
  };

  const submitReview = async () => {
    if (!reviewTarget) return;
    if (!reviewComment.trim()) {
      setReviewError('Please add a short comment before submitting.');
      return;
    }

    try {
      setReviewError(null);
      setReviewingId(reviewTarget.request.id);
      await mockLeavesService.reviewRequest(userRole, userId, reviewTarget.request.id, reviewTarget.action, reviewComment.trim());
      pushToast(`Request ${reviewTarget.action === 'approve' ? 'approved' : 'declined'}.`, 'success');
      closeReview();
      await loadWorkspace();
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Failed to process this request.');
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <div className="module-shell">
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-r from-[#0f172a] to-[#1e3a8a] p-8 text-white shadow-sm">
        <div className="absolute -right-8 -top-10 h-44 w-44 rounded-full bg-indigo-300/20 blur-3xl" />
        <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Leave Operations</p>
        <h1 className="mt-2 text-3xl font-bold">Leave Management</h1>
        <p className="text-sm mt-2 text-slate-200 max-w-3xl">Review requests quickly and keep approvals moving.</p>
      </div>

      <ToastStack toasts={toasts} />
      {loading && <WorkspaceLoading message="Loading leave management workspace..." />}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Open Queue', value: dashboardStats.openQueue, tone: 'bg-amber-50 text-amber-700', icon: ClipboardCheck },
          { label: 'Starting in 14 Days', value: dashboardStats.upcoming, tone: 'bg-blue-50 text-blue-700', icon: CircleAlert },
          { label: 'Approved This Month', value: dashboardStats.approvedThisMonth, tone: 'bg-emerald-50 text-emerald-700', icon: CheckCircle2 },
          { label: 'Declined', value: dashboardStats.declined, tone: 'bg-rose-50 text-rose-700', icon: XCircle },
        ].map((card) => (
          <div key={card.label} className={`metric-card ${card.tone}`}>
            <div className="flex items-center justify-between">
              <p className="metric-label">{card.label}</p>
              <card.icon size={16} />
            </div>
            <p className="metric-value">{card.value}</p>
          </div>
        ))}
      </div>

      <SectionCard>
        <SectionHeader
          title={queueInfo.title}
          subtitle={queueInfo.subtitle}
          actions={
            <SearchField
              value={queueSearchTerm}
              onChange={(e) => setQueueSearchTerm(e.target.value)}
              placeholder="Search employee, type, note"
              className="w-full md:w-[320px]"
            />
          }
        />

        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {!loading && filteredQueueItems.length === 0 && (
            <EmptyState title="No queue items" description="No pending requests match your current search." className="lg:col-span-2" />
          )}

          {filteredQueueItems.map((req) => (
            <div key={req.id} className="border border-slate-200 rounded-xl p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{req.employee_name}</p>
                  <p className="text-xs text-slate-500">
                    {req.leave_type_description} • {formatDate(req.start_date)} - {formatDate(req.end_date)}
                  </p>
                </div>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusColor[req.leave_status]}`}>
                  {statusLabel[req.leave_status]}
                </span>
              </div>
              <p className="mt-3 text-sm text-slate-600">Note: {getRequestNote(req)}</p>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => openReview(req, 'approve')}
                  disabled={reviewingId === req.id}
                  className="flex-1 rounded-lg bg-emerald-600 text-white text-sm font-semibold py-2 hover:bg-emerald-700 disabled:opacity-60"
                >
                  Approve
                </button>
                <button
                  onClick={() => openReview(req, 'decline')}
                  disabled={reviewingId === req.id}
                  className="flex-1 rounded-lg bg-rose-600 text-white text-sm font-semibold py-2 hover:bg-rose-700 disabled:opacity-60"
                >
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard>
        <SectionHeader
          title="Leave Records"
          subtitle="Historical records across approval stages."
          actions={
            <SearchField
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search employee, leave type, note"
              className="w-full md:w-[320px]"
            />
          }
        />

        <div className="px-6 pt-4 flex flex-wrap gap-2">
          {[
            { key: 'all' as const, label: 'All' },
            { key: 'pending-manager' as const, label: 'Pending Manager' },
            { key: 'pending-client' as const, label: 'Pending Client' },
            { key: 'pending-hr' as const, label: 'Pending HR' },
            { key: 'approved' as const, label: 'Approved' },
            { key: 'declined' as const, label: 'Declined' },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setStageFilter(item.key)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold border transition-colors ${
                stageFilter === item.key
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              <Filter size={12} />
              {item.label}
            </button>
          ))}
        </div>

        <div className="p-6 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="pb-3 pr-4 font-semibold">Employee</th>
                <th className="pb-3 pr-4 font-semibold">Leave Type</th>
                <th className="pb-3 pr-4 font-semibold">Dates</th>
                <th className="pb-3 pr-4 font-semibold">Status</th>
                <th className="pb-3 pr-4 font-semibold">Requested</th>
                <th className="pb-3 pr-4 font-semibold">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!loading && filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No records found for the current filters.
                  </td>
                </tr>
              )}

              {filteredRecords.map((req) => {
                const Icon = iconForStatus(req.leave_status);
                return (
                  <tr key={req.id} className="align-top">
                    <td className="py-3 pr-4 font-medium text-slate-900">{req.employee_name}</td>
                    <td className="py-3 pr-4 text-slate-700">{req.leave_type_description}</td>
                    <td className="py-3 pr-4 text-slate-600">
                      {formatDate(req.start_date)} - {formatDate(req.end_date)}
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusColor[req.leave_status]}`}>
                        <Icon size={12} />
                        {statusLabel[req.leave_status]}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{formatDate(req.requested_at)}</td>
                    <td className="py-3 pr-4 text-slate-600 max-w-[360px]">{getRequestNote(req)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {reviewTarget && (
        <div className="fixed inset-0 z-[60] m-0 p-0 bg-slate-900/40">
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200 p-5">
            <h3 className="text-lg font-bold text-slate-900">
              {reviewTarget.action === 'approve' ? 'Approve Request' : 'Decline Request'}
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              {reviewTarget.request.employee_name} • {reviewTarget.request.leave_type_description}
            </p>
            <p className="text-sm text-slate-500">
              {formatDate(reviewTarget.request.start_date)} - {formatDate(reviewTarget.request.end_date)}
            </p>

            <div className="mt-4">
              <label className="text-xs font-semibold text-slate-500">Review Comment</label>
              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="w-full mt-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                rows={4}
                placeholder="Add context for this decision."
              />
            </div>

            {reviewError && (
              <div className="mt-3 rounded-lg border border-rose-100 bg-rose-50 text-rose-700 px-3 py-2 text-sm">
                {reviewError}
              </div>
            )}

            <div className="mt-4 flex items-center justify-between">
              <button type="button" onClick={closeReview} className="px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600">
                Cancel
              </button>
              <button
                type="button"
                onClick={submitReview}
                disabled={reviewingId === reviewTarget.request.id}
                className={`px-3 py-2 rounded-lg text-sm font-semibold text-white inline-flex items-center gap-1 disabled:opacity-60 ${
                  reviewTarget.action === 'approve' ? 'bg-emerald-600' : 'bg-rose-600'
                }`}
              >
                <Send size={14} /> Confirm
              </button>
            </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
