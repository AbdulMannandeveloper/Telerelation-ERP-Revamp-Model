import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, CircleAlert, ClipboardCheck, Filter, Send, XCircle, ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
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
type ViewMode = 'queue' | 'calendar';

const isDeclined = (status: string) => ['MD', 'CR', 'D'].includes(status);

interface DayDetailModalData {
  date: string;
  leaves: LeaveRequest[];
}

const monthKey = (value: string) => {
  const d = new Date(value);
  return `${d.getFullYear()}-${d.getMonth()}`;
};

const getDaysInMonth = (date: Date) => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
};

const getFirstDayOfMonth = (date: Date) => {
  return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
};

const formatMonthYear = (date: Date) => {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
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
  const [viewMode, setViewMode] = useState<ViewMode>('queue');
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [dayDetailModal, setDayDetailModal] = useState<DayDetailModalData | null>(null);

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

  const teamLeaves = useMemo(() => {
    return managedRecords.filter((req) => ['P', 'MA', 'CA', 'A'].includes(req.leave_status));
  }, [managedRecords]);

  const getDateRange = (startStr: string, endStr: string) => {
    const dates: string[] = [];
    let current = new Date(startStr);
    const end = new Date(endStr);

    while (current <= end) {
      dates.push(current.toISOString().split('T')[0]);
      current.setDate(current.getDate() + 1);
    }
    return dates;
  };

  const getLeavesForDate = (dateStr: string) => {
    return teamLeaves.filter((req) => {
      const range = getDateRange(req.start_date, req.end_date);
      return range.includes(dateStr);
    });
  };

  const getOverlappingTeamMembers = (dateStr: string) => {
    const leaves = getLeavesForDate(dateStr);
    const employees = new Set(leaves.map((req) => req.employee_id));
    return leaves.map((req) => ({
      name: req.employee_name,
      status: req.leave_status,
      leaveDays: getDateRange(req.start_date, req.end_date).length,
    }));
  };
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
        <p className="text-sm mt-2 text-slate-200 max-w-3xl">Review team leave requests with calendar view. See team member overlaps before approving to prevent resource conflicts.</p>
      </div>

      <ToastStack toasts={toasts} />
      {loading && <WorkspaceLoading message="Loading leave management workspace..." />}

      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => setViewMode('queue')}
          className={`px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${
            viewMode === 'queue'
              ? 'bg-[#002B5C] text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Approval Queue
        </button>
        <button
          onClick={() => setViewMode('calendar')}
          className={`px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${
            viewMode === 'calendar'
              ? 'bg-[#002B5C] text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Calendar View
        </button>
      </div>

      {viewMode === 'queue' ? (
        <>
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
        </>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1))}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
              >
                <ChevronLeft size={18} />
              </button>
              <h3 className="text-lg font-bold text-slate-900 min-w-[200px]">{formatMonthYear(calendarDate)}</h3>
              <button
                onClick={() => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1))}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="grid grid-cols-7 gap-0 border-b border-slate-200">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="p-3 text-center font-semibold text-sm text-slate-600 bg-slate-50 border-r border-slate-200 last:border-r-0">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-0">
              {Array.from({ length: getFirstDayOfMonth(calendarDate) }).map((_, i) => (
                <div key={`empty-${i}`} className="min-h-[100px] bg-slate-50 border-r border-b border-slate-200 p-2" />
              ))}

              {Array.from({ length: getDaysInMonth(calendarDate) }).map((_, dayIndex) => {
                const day = dayIndex + 1;
                const dateStr = `${calendarDate.getFullYear()}-${String(calendarDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const dayLeaves = getLeavesForDate(dateStr);
                const approvedCount = dayLeaves.filter((r) => r.leave_status === 'A').length;
                const pendingCount = dayLeaves.filter((r) => ['P', 'MA', 'CA'].includes(r.leave_status)).length;
                const hasOverlap = dayLeaves.length > 1;
                const uniqueEmployees = new Set(dayLeaves.map(r => r.employee_id));
                const isToday = new Date().toISOString().split('T')[0] === dateStr;

                return (
                  <div 
                    key={day} 
                    onClick={() => dayLeaves.length > 0 && setDayDetailModal({ date: dateStr, leaves: dayLeaves })}
                    className={`min-h-[120px] border-r border-b border-slate-200 p-2 relative transition-all ${
                      dayLeaves.length > 0 ? 'bg-white hover:bg-blue-50 cursor-pointer hover:shadow-md' : 'bg-white'
                    } ${isToday ? 'ring-2 ring-blue-400 ring-inset' : ''} ${hasOverlap ? 'bg-orange-50/30' : ''}`}
                  >
                    <div className={`font-semibold text-sm mb-1 ${isToday ? 'text-blue-600' : 'text-slate-900'}`}>
                      {day}
                    </div>
                    
                    {hasOverlap && (
                      <div className="absolute top-1 right-1 flex items-center gap-1 text-xs bg-orange-500 text-white px-1.5 py-0.5 rounded font-semibold shadow-sm">
                        <AlertTriangle size={12} />
                        {uniqueEmployees.size}
                      </div>
                    )}

                    <div className="space-y-1 text-[10px]">
                      {approvedCount > 0 && (
                        <div className="bg-emerald-500 text-white px-1.5 py-0.5 rounded truncate font-medium">
                          ✓ {approvedCount} Approved
                        </div>
                      )}
                      {pendingCount > 0 && (
                        <div className="bg-amber-500 text-white px-1.5 py-0.5 rounded truncate font-medium">
                          ⏱ {pendingCount} Pending
                        </div>
                      )}
                      {dayLeaves.length > 0 && (
                        <div className="text-slate-700 text-[10px] pt-1 space-y-0.5 max-h-[50px] overflow-y-auto font-medium">
                          {dayLeaves.slice(0, 3).map((req, idx) => (
                            <div key={idx} className="truncate bg-slate-100 px-1 rounded">
                              {req.employee_name.split(' ')[0]}
                            </div>
                          ))}
                          {dayLeaves.length > 3 && (
                            <div className="text-[8px] text-slate-600 bg-slate-200 px-1 rounded">
                              +{dayLeaves.length - 3} more
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-900 mb-3">Leave Legend</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-emerald-500" />
                <span className="text-slate-600">Approved Leaves</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-amber-500" />
                <span className="text-slate-600">Pending Requests</span>
              </div>
              <div className="flex items-center gap-2">
                <AlertTriangle size={12} className="text-orange-600" />
                <span className="text-slate-600">Team Overlaps (Click for details)</span>
              </div>
            </div>
          </div>

          {/* Overlap Warning Summary */}
          {(() => {
            const today = new Date();
            const next30Days = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
            const overlapDays: { date: string; count: number; employees: string[] }[] = [];

            for (let d = new Date(today); d <= next30Days; d.setDate(d.getDate() + 1)) {
              const dateStr = d.toISOString().split('T')[0];
              const dayLeaves = getLeavesForDate(dateStr);
              const uniqueEmployees = Array.from(new Set(dayLeaves.map(r => r.employee_name)));
              
              if (uniqueEmployees.length > 1) {
                overlapDays.push({
                  date: dateStr,
                  count: uniqueEmployees.length,
                  employees: uniqueEmployees
                });
              }
            }

            if (overlapDays.length > 0) {
              return (
                <div className="bg-orange-50 border border-orange-200 rounded-2xl p-5">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="text-orange-600 mt-0.5 flex-shrink-0" size={20} />
                    <div className="flex-1">
                      <h3 className="font-semibold text-orange-900 mb-2">Team Overlap Alert: Next 30 Days</h3>
                      <p className="text-sm text-orange-700 mb-3">
                        Found {overlapDays.length} day{overlapDays.length !== 1 ? 's' : ''} where multiple team members are off simultaneously.
                        Review these before approving overlapping requests.
                      </p>
                      <div className="space-y-2 max-h-[200px] overflow-y-auto">
                        {overlapDays.slice(0, 10).map((day, idx) => (
                          <button
                            key={idx}
                            onClick={() => setDayDetailModal({ date: day.date, leaves: getLeavesForDate(day.date) })}
                            className="w-full flex items-center justify-between p-2 bg-white rounded-lg border border-orange-200 hover:border-orange-400 transition-colors text-left"
                          >
                            <div>
                              <p className="text-sm font-semibold text-slate-900">{formatDate(day.date)}</p>
                              <p className="text-xs text-slate-600">{day.employees.join(', ')}</p>
                            </div>
                            <span className="text-xs font-bold text-orange-700 bg-orange-100 px-2 py-1 rounded">
                              {day.count} off
                            </span>
                          </button>
                        ))}
                        {overlapDays.length > 10 && (
                          <p className="text-xs text-orange-600 text-center pt-1">
                            +{overlapDays.length - 10} more overlap days in the next 30 days
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            }
            return null;
          })()}
        </div>
      )}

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

      {/* Day Detail Modal */}
      {dayDetailModal && (
        <div className="fixed inset-0 z-[60] m-0 p-0 bg-slate-900/40">
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-slate-200 max-h-[80vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-slate-200 p-5 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {formatDate(dayDetailModal.date)}
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    {dayDetailModal.leaves.length} team member{dayDetailModal.leaves.length !== 1 ? 's' : ''} off this day
                  </p>
                </div>
                <button
                  onClick={() => setDayDetailModal(null)}
                  className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-5">
                {dayDetailModal.leaves.length > 1 && (
                  <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-2">
                    <AlertTriangle className="text-orange-600 mt-0.5 flex-shrink-0" size={16} />
                    <div className="text-sm text-orange-700">
                      <strong>Team Overlap:</strong> Multiple team members are scheduled to be off on this day.
                      Consider resource impact before approving additional requests.
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  {dayDetailModal.leaves.map((req) => {
                    const Icon = iconForStatus(req.leave_status);
                    const totalDays = getDateRange(req.start_date, req.end_date).length;
                    return (
                      <div key={req.id} className="border border-slate-200 rounded-xl p-4 hover:border-slate-300 transition-colors">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex-1">
                            <p className="font-semibold text-slate-900">{req.employee_name}</p>
                            <p className="text-sm text-slate-600 mt-0.5">{req.leave_type_description}</p>
                          </div>
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusColor[req.leave_status]}`}>
                            <Icon size={12} />
                            {statusLabel[req.leave_status]}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs mt-3">
                          <div>
                            <p className="text-slate-500">Leave Period</p>
                            <p className="font-medium text-slate-900">
                              {formatDate(req.start_date)} - {formatDate(req.end_date)}
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-500">Total Days</p>
                            <p className="font-medium text-slate-900">{totalDays} day{totalDays !== 1 ? 's' : ''}</p>
                          </div>
                        </div>

                        {getRequestNote(req) && (
                          <div className="mt-3 pt-3 border-t border-slate-100">
                            <p className="text-xs text-slate-500 mb-1">Note:</p>
                            <p className="text-sm text-slate-700">{getRequestNote(req)}</p>
                          </div>
                        )}

                        {['P', 'MA', 'CA'].includes(req.leave_status) && (
                          <div className="mt-3 flex gap-2">
                            <button
                              onClick={() => {
                                setDayDetailModal(null);
                                openReview(req, 'approve');
                              }}
                              className="flex-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold py-2 hover:bg-emerald-700"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => {
                                setDayDetailModal(null);
                                openReview(req, 'decline');
                              }}
                              className="flex-1 rounded-lg bg-rose-600 text-white text-xs font-semibold py-2 hover:bg-rose-700"
                            >
                              Decline
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
