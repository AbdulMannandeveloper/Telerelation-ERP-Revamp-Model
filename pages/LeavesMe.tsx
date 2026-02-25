import React, { useEffect, useMemo, useState } from 'react';
import { CalendarClock, CheckCircle2, CircleAlert, ClipboardCheck, Filter, Send, X, XCircle } from 'lucide-react';
import { EmptyState, SearchField, SectionCard, SectionHeader } from '../components/ModernUI';
import { ToastMessage, ToastStack, ToastType } from '../components/ToastStack';
import { WorkspaceLoading } from '../components/WorkspaceLoading';
import { iconForStatus, formatDate, getRequestNote, getSelectedDays } from '../modules/leaves/helpers';
import { statusColor, statusLabel } from '../modules/leaves/constants';
import { mockLeavesService } from '../services/mockLeavesService';
import { LeaveWorkspaceData, UserRole } from '../types';

interface LeavesMeProps {
  userRole: UserRole;
  userId: number;
}

type Step = 1 | 2;

const composerStepDetails: { id: Step; title: string; description: string }[] = [
  { id: 1, title: 'Details', description: 'Leave type and date range' },
  { id: 2, title: 'Note', description: 'Context for approvers' },
];

const initialForm = {
  leave_info_id: '',
  start_date: '',
  end_date: '',
  note: '',
};

export const LeavesMe: React.FC<LeavesMeProps> = ({ userRole, userId }) => {
  const [workspace, setWorkspace] = useState<LeaveWorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [timelineSearchTerm, setTimelineSearchTerm] = useState('');
  const [timelineFilter, setTimelineFilter] = useState<'all' | 'submitted' | 'awaiting-client' | 'approved' | 'declined'>('all');
  const [requestOpen, setRequestOpen] = useState(false);
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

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
      pushToast(err instanceof Error ? err.message : 'Failed to load leave workspace', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, [userId, userRole]);

  const myStats = useMemo(() => {
    const rows = workspace?.myRequests || [];
    return {
      submitted: rows.filter((r) => r.leave_status === 'P').length,
      awaitingClient: rows.filter((r) => r.leave_status === 'MA').length,
      approved: rows.filter((r) => ['A', 'CA'].includes(r.leave_status)).length,
      declined: rows.filter((r) => ['D', 'MD', 'CR'].includes(r.leave_status)).length,
    };
  }, [workspace?.myRequests]);

  const filteredTimeline = useMemo(() => {
    const rows = workspace?.myRequests || [];
    const query = timelineSearchTerm.trim().toLowerCase();

    return rows.filter((req) => {
      const matchesQuery =
        !query ||
        req.leave_type_description.toLowerCase().includes(query) ||
        getRequestNote(req).toLowerCase().includes(query) ||
        statusLabel[req.leave_status].toLowerCase().includes(query);

      let matchesFilter = true;
      if (timelineFilter === 'submitted') matchesFilter = req.leave_status === 'P';
      if (timelineFilter === 'awaiting-client') matchesFilter = req.leave_status === 'MA';
      if (timelineFilter === 'approved') matchesFilter = ['A', 'CA'].includes(req.leave_status);
      if (timelineFilter === 'declined') matchesFilter = ['D', 'MD', 'CR'].includes(req.leave_status);

      return matchesQuery && matchesFilter;
    });
  }, [workspace?.myRequests, timelineSearchTerm, timelineFilter]);

  const selectedDays = useMemo(() => getSelectedDays(form.start_date, form.end_date), [form.start_date, form.end_date]);

  const openComposer = () => {
    setStep(1);
    setForm(initialForm);
    setFormError(null);
    setRequestOpen(true);
  };

  const closeComposer = () => {
    setRequestOpen(false);
    setStep(1);
    setForm(initialForm);
    setFormError(null);
  };

  const moveNext = () => {
    if (!form.leave_info_id || !form.start_date || !form.end_date) {
      setFormError('Please select leave type and date range first.');
      return;
    }
    if (new Date(form.end_date) < new Date(form.start_date)) {
      setFormError('End date must be after start date.');
      return;
    }
    setFormError(null);
    setStep(2);
  };

  const submitRequest = async () => {
    if (!form.note.trim()) {
      setFormError('Please add a request note.');
      return;
    }

    if (form.note.trim().length < 10) {
      setFormError('Please add a bit more detail in the note.');
      return;
    }

    try {
      setSubmitting(true);
      setFormError(null);
      await mockLeavesService.submitRequest(userId, {
        leave_info_id: Number(form.leave_info_id),
        start_date: form.start_date,
        end_date: form.end_date,
        handoff_note: form.note,
        reason: form.note,
      });
      pushToast('Leave request submitted successfully.', 'success');
      closeComposer();
      await loadWorkspace();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to submit leave request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="module-shell">
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-r from-[#0f172a] to-[#1e3a8a] p-8 text-white shadow-sm">
        <div className="absolute -right-8 -top-10 h-44 w-44 rounded-full bg-indigo-300/20 blur-3xl" />
        <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Leave Workspace</p>
        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">My Leaves</h1>
            <p className="text-sm mt-2 text-slate-200 max-w-3xl">Request time off and track status in one place.</p>
          </div>
          <button
            onClick={openComposer}
            className="self-start sm:self-auto px-4 py-2.5 bg-white text-slate-900 font-semibold rounded-lg text-sm hover:bg-slate-100 shadow-sm inline-flex items-center gap-2"
          >
            <CalendarClock size={16} /> Compose Request
          </button>
        </div>
      </div>

      <ToastStack toasts={toasts} />
      {loading && <WorkspaceLoading message="Loading leave workspace..." />}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Submitted', value: myStats.submitted, tone: 'bg-amber-50 text-amber-700', icon: ClipboardCheck },
          { label: 'Awaiting', value: myStats.awaitingClient, tone: 'bg-blue-50 text-blue-700', icon: CircleAlert },
          { label: 'Approved', value: myStats.approved, tone: 'bg-emerald-50 text-emerald-700', icon: CheckCircle2 },
          { label: 'Declined', value: myStats.declined, tone: 'bg-rose-50 text-rose-700', icon: XCircle },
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

      {(workspace?.balances || []).length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(workspace?.balances || []).map((item) => (
            <div key={item.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500" />
              <h3 className="text-slate-500 font-medium text-sm mb-2">{item.leave_type_description}</h3>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-bold text-slate-900">{item.remaining_leaves}</span>
                <span className="text-slate-400 mb-1">/ {item.max_leaves_allowed} days left</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
                <div
                  className="h-full bg-indigo-500"
                  style={{ width: `${Math.max(0, ((item.max_leaves_allowed - item.remaining_leaves) / item.max_leaves_allowed) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <SectionCard>
        <SectionHeader
          title="Request Timeline"
          subtitle="Submission history and approval progress."
          actions={
            <SearchField
              value={timelineSearchTerm}
              onChange={(e) => setTimelineSearchTerm(e.target.value)}
              placeholder="Search leave type, note, status"
              className="w-full md:w-[320px]"
            />
          }
        />

        <div className="px-6 pt-4 flex flex-wrap gap-2">
          {[
            { key: 'all' as const, label: 'All' },
            { key: 'submitted' as const, label: 'Submitted' },
            { key: 'awaiting-client' as const, label: 'Awaiting' },
            { key: 'approved' as const, label: 'Approved' },
            { key: 'declined' as const, label: 'Declined' },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setTimelineFilter(item.key)}
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold border transition-colors ${
                timelineFilter === item.key
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              <Filter size={12} className="mr-1" />
              {item.label}
            </button>
          ))}
        </div>

        <div className="divide-y divide-slate-100">
          {!loading && filteredTimeline.length === 0 && (
            <div className="p-6">
              <EmptyState title="No timeline records" description="Adjust filters or search to find requests." />
            </div>
          )}

          {filteredTimeline.map((req) => {
            const Icon = iconForStatus(req.leave_status);
            return (
              <div key={req.id} className="p-5 hover:bg-slate-50 transition-colors">
                <div className="flex flex-wrap justify-between items-start gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">{req.leave_type_description}</p>
                    <p className="text-sm text-slate-500 mt-1">
                      {formatDate(req.start_date)} - {formatDate(req.end_date)}
                    </p>
                    <p className="text-sm text-slate-500 mt-2">Note: {getRequestNote(req)}</p>
                  </div>
                  <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusColor[req.leave_status]}`}>
                    <Icon size={14} />
                    {statusLabel[req.leave_status]}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>

      {requestOpen && (
        <div className="fixed inset-0 z-[60] m-0 p-0 bg-slate-900/40">
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-slate-200 p-5">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-900">Request Composer</h3>
              <button type="button" className="text-slate-500 hover:text-slate-700" onClick={closeComposer}>
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-4">
              {composerStepDetails.map((stepItem) => (
                <div
                  key={stepItem.id}
                  className={`rounded-lg border px-3 py-2 ${
                    stepItem.id === step
                      ? 'border-indigo-300 bg-indigo-50'
                      : stepItem.id < step
                        ? 'border-emerald-200 bg-emerald-50'
                        : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <p
                    className={`text-xs font-semibold ${
                      stepItem.id === step ? 'text-indigo-700' : stepItem.id < step ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    Step {stepItem.id}: {stepItem.title}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{stepItem.description}</p>
                </div>
              ))}
            </div>

            {step === 1 && (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Leave Type</label>
                  <select
                    value={form.leave_info_id}
                    onChange={(e) => setForm((prev) => ({ ...prev, leave_info_id: e.target.value }))}
                    className="w-full mt-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="">Select leave type</option>
                    {(workspace?.balances || []).map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.leave_type_description} ({item.remaining_leaves} remaining)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-500">Start Date</label>
                    <input
                      type="date"
                      value={form.start_date}
                      onChange={(e) => setForm((prev) => ({ ...prev, start_date: e.target.value }))}
                      className="w-full mt-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500">End Date</label>
                    <input
                      type="date"
                      value={form.end_date}
                      onChange={(e) => setForm((prev) => ({ ...prev, end_date: e.target.value }))}
                      className="w-full mt-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {selectedDays > 0 && (
                  <div className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-sm text-blue-700">
                    Selected duration: <span className="font-semibold">{selectedDays}</span> day{selectedDays > 1 ? 's' : ''}
                  </div>
                )}
              </div>
            )}

            {step === 2 && (
              <div>
                <label className="text-xs font-semibold text-slate-500">Request Note</label>
                <textarea
                  value={form.note}
                  onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
                  className="w-full mt-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  rows={5}
                  placeholder="Add any details that help the approvers understand this request."
                />
              </div>
            )}

            {formError && (
              <div className="mt-3 rounded-lg border border-rose-100 bg-rose-50 text-rose-700 px-3 py-2 text-sm">
                {formError}
              </div>
            )}

            <div className="mt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  if (step === 1) return;
                  setFormError(null);
                  setStep(1);
                }}
                className="px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 disabled:opacity-40"
                disabled={step === 1}
              >
                Back
              </button>

              {step < 2 ? (
                <button type="button" onClick={moveNext} className="px-3 py-2 rounded-lg bg-slate-800 text-sm font-semibold text-white">
                  Next
                </button>
              ) : (
                <button
                  type="button"
                  onClick={submitRequest}
                  disabled={submitting}
                  className="px-3 py-2 rounded-lg bg-indigo-600 text-sm font-semibold text-white inline-flex items-center gap-1 disabled:opacity-60"
                >
                  <Send size={14} /> {submitting ? 'Submitting...' : 'Submit'}
                </button>
              )}
            </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
