import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, CalendarDays, CheckCircle2, CircleAlert, ClipboardCheck, Filter, Plus, Send, X } from 'lucide-react';
import { EmptyState, SearchField, SectionCard, SectionHeader } from '../components/ModernUI';
import { ToastMessage, ToastStack, ToastType } from '../components/ToastStack';
import { CreateUtilizationPayload, UtilizationRecord, WorkCategory, mockUtilizationService } from '../services/mockUtilizationService';
import { UserRole } from '../types';

interface EmployeeUtilizationProps {
  userRole: UserRole;
  userId: number;
}

type TabId = 'my' | 'queue' | 'records';

const statusTone: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  declined: 'bg-rose-100 text-rose-700',
};

const statusLabel: Record<string, string> = {
  pending: 'Pending',
  approved: 'Approved',
  declined: 'Declined',
};

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const defaultItems = () => [{ category_id: '', utilization_hours: '' }];

export const EmployeeUtilization: React.FC<EmployeeUtilizationProps> = ({ userRole, userId }) => {
  const [loading, setLoading] = useState(true);
  const [workspace, setWorkspace] = useState<Awaited<ReturnType<typeof mockUtilizationService.getWorkspace>>>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [activeTab, setActiveTab] = useState<TabId>('my');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'declined'>('all');

  const [date, setDate] = useState('');
  const [note, setNote] = useState('');
  const [items, setItems] = useState<{ category_id: string; utilization_hours: string }[]>(defaultItems());
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const [reviewTarget, setReviewTarget] = useState<UtilizationRecord | null>(null);
  const [reviewAction, setReviewAction] = useState<'approved' | 'declined'>('approved');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewing, setReviewing] = useState(false);

  const pushToast = (message: string, type: ToastType = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((toast) => toast.id !== id)), 3200);
  };

  const loadWorkspace = async () => {
    setLoading(true);
    try {
      const data = await mockUtilizationService.getWorkspace(userId, userRole);
      setWorkspace(data);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load utilization module.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const now = new Date();
    setDate(now.toISOString().slice(0, 10));
    void loadWorkspace();
  }, [userId, userRole]);

  useEffect(() => {
    if (!workspace) return;
    const defaultTab: TabId = workspace.can_manage ? 'queue' : 'my';
    setActiveTab(defaultTab);
  }, [workspace?.can_manage]);

  const tabs = useMemo(() => {
    if (!workspace) return [] as { id: TabId; label: string; desc: string }[];
    const base = [{ id: 'my' as TabId, label: 'My Entries', desc: 'Submit and track your utilization' }];
    if (workspace.can_manage) {
      base.push({ id: 'queue', label: 'Approval Queue', desc: 'Pending team submissions' });
      base.push({ id: 'records', label: 'Team Records', desc: 'Search approved and declined history' });
    }
    return base;
  }, [workspace]);

  const filteredQueue = useMemo(() => {
    if (!workspace) return [];
    const query = searchTerm.trim().toLowerCase();
    return workspace.manager_queue.filter((entry) => {
      if (!query) return true;
      return entry.employee_name.toLowerCase().includes(query) || entry.note.toLowerCase().includes(query);
    });
  }, [workspace, searchTerm]);

  const filteredRecords = useMemo(() => {
    if (!workspace) return [];
    const query = searchTerm.trim().toLowerCase();
    return workspace.team_records.filter((entry) => {
      const matchesQuery =
        query.length === 0 ||
        entry.employee_name.toLowerCase().includes(query) ||
        entry.note.toLowerCase().includes(query) ||
        entry.manager_name.toLowerCase().includes(query);

      const matchesStatus = statusFilter === 'all' || entry.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [workspace, searchTerm, statusFilter]);

  const addItem = () => setItems((prev) => [...prev, { category_id: '', utilization_hours: '' }]);

  const updateItem = (index: number, key: 'category_id' | 'utilization_hours', value: string) => {
    setItems((prev) => prev.map((row, rowIndex) => (rowIndex === index ? { ...row, [key]: value } : row)));
  };

  const removeItem = (index: number) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((_, rowIndex) => rowIndex !== index) : prev));
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!date) errors.date = 'Date is required.';
    if (!note.trim()) errors.note = 'Work note is required.';

    const cleanItems = items.filter((row) => row.category_id && Number(row.utilization_hours) > 0);
    if (cleanItems.length === 0) errors.items = 'Add at least one category with hours.';

    const total = cleanItems.reduce((sum, row) => sum + Number(row.utilization_hours), 0);
    if (total > 12) errors.items = 'Total hours cannot exceed 12.';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const submitUtilization = async () => {
    if (!workspace?.can_submit) return;
    if (!validateForm()) return;

    const payload: CreateUtilizationPayload = {
      date,
      note: note.trim(),
      items: items
        .filter((row) => row.category_id && Number(row.utilization_hours) > 0)
        .map((row) => ({ category_id: Number(row.category_id), utilization_hours: Number(row.utilization_hours) })),
    };

    try {
      setSubmitting(true);
      await mockUtilizationService.submitMyUtilization(userId, userRole, payload);
      pushToast('Utilization submitted successfully.', 'success');
      setNote('');
      setItems(defaultItems());
      setFormErrors({});
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to submit utilization.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const openReview = (entry: UtilizationRecord, action: 'approved' | 'declined') => {
    setReviewTarget(entry);
    setReviewAction(action);
    setReviewComment('');
    setReviewError(null);
  };

  const submitReview = async () => {
    if (!reviewTarget) return;
    if (!reviewComment.trim()) {
      setReviewError('Please add a review comment.');
      return;
    }

    try {
      setReviewing(true);
      await mockUtilizationService.reviewUtilization(userRole, userId, reviewTarget.id, reviewAction, reviewComment.trim());
      pushToast(`Entry ${reviewAction === 'approved' ? 'approved' : 'declined'}.`, 'success');
      setReviewTarget(null);
      await loadWorkspace();
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Failed to submit review.');
    } finally {
      setReviewing(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-36 rounded-3xl border border-slate-200 bg-white animate-pulse" />
        <div className="h-[420px] rounded-2xl border border-slate-200 bg-white animate-pulse" />
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8">
        <h1 className="text-2xl font-bold text-slate-900">Employee Utilization</h1>
        <p className="mt-2 text-sm text-slate-500">Utilization module is not available for this role.</p>
      </div>
    );
  }

  const categories = workspace.categories as WorkCategory[];

  return (
    <div className="module-shell">
      <ToastStack toasts={toasts} />

      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-r from-[#0f172a] to-[#1e3a8a] p-8 text-white shadow-sm">
        <div className="absolute -right-8 -top-10 h-44 w-44 rounded-full bg-indigo-300/20 blur-3xl" />
        <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Resource Allocation</p>
        <h1 className="mt-2 text-3xl font-bold">Project Time Tracking</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-200">{workspace.role_label}. Track how your time is distributed across multiple projects and work categories.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Submitted', value: workspace.metrics.submitted, icon: Send, tone: 'bg-slate-100 text-slate-700' },
          { label: 'Approved', value: workspace.metrics.approved, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
          { label: 'Pending', value: workspace.metrics.pending, icon: CircleAlert, tone: 'bg-amber-50 text-amber-700' },
          { label: 'Avg Hours', value: workspace.metrics.average_hours, icon: BarChart3, tone: 'bg-blue-50 text-blue-700' },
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

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-2">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl p-3 text-left transition-all ${
                activeTab === tab.id ? 'bg-[#002B5C] text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <p className="text-sm font-semibold">{tab.label}</p>
              <p className={`text-[11px] mt-1 ${activeTab === tab.id ? 'text-slate-100' : 'text-slate-500'}`}>{tab.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'my' && (
        <div className="space-y-4">
          {workspace.can_submit && (
            <SectionCard className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Submit Utilization</h2>
                <button onClick={addItem} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  <Plus size={13} /> Add Row
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Date</label>
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                  {formErrors.date && <p className="mt-1 text-xs text-rose-600">{formErrors.date}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Work Note</label>
                  <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What did you work on?" className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                  {formErrors.note && <p className="mt-1 text-xs text-rose-600">{formErrors.note}</p>}
                </div>
              </div>

              <div className="space-y-2">
                {items.map((item, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-[1fr_140px_100px] gap-2 items-center">
                    <select value={item.category_id} onChange={(e) => updateItem(index, 'category_id', e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
                      <option value="">Select category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                    <input type="number" min={1} max={12} value={item.utilization_hours} onChange={(e) => updateItem(index, 'utilization_hours', e.target.value)} placeholder="Hours" className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                    <button onClick={() => removeItem(index)} disabled={items.length === 1} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50">Remove</button>
                  </div>
                ))}
                {formErrors.items && <p className="text-xs text-rose-600">{formErrors.items}</p>}
              </div>

              <button onClick={() => void submitUtilization()} disabled={submitting} className="rounded-lg bg-[#002B5C] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-950 disabled:opacity-60">
                {submitting ? 'Submitting...' : 'Submit Entry'}
              </button>
            </SectionCard>
          )}

          <SectionCard className="p-5 space-y-3">
            <SectionHeader title="My History" subtitle="Recent submissions and status." className="border-b-0 px-0 pt-0 pb-1" />
            {workspace.my_entries.length === 0 && (
              <EmptyState title="No utilization entries yet" description="Your submitted records will appear here." />
            )}
            {workspace.my_entries.map((entry) => (
              <div key={entry.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between">
                  <p className="text-sm font-semibold text-slate-900">{formatDate(entry.date)} • {entry.total_hours} hrs</p>
                  <span className={`rounded-full px-2 py-1 text-xs font-semibold ${statusTone[entry.status]}`}>{statusLabel[entry.status]}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{entry.note}</p>
              </div>
            ))}
          </SectionCard>
        </div>
      )}

      {activeTab === 'queue' && (
        <SectionCard className="p-5 space-y-4">
          <SectionHeader
            title="Approval Queue"
            subtitle="Pending submissions needing review."
            className="border-b-0 px-0 pt-0 pb-1"
            actions={
              <SearchField
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search employee or note"
                className="w-full md:w-[320px]"
              />
            }
          />

          {filteredQueue.length === 0 && <EmptyState title="No pending entries" description="Queue is clear right now." />}

          {filteredQueue.map((entry) => (
            <div key={entry.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{entry.employee_name}</p>
                  <p className="text-xs text-slate-500 mt-1">{formatDate(entry.date)} • {entry.total_hours} hrs</p>
                </div>
                <span className={`rounded-full px-2 py-1 text-xs font-semibold ${statusTone[entry.status]}`}>{statusLabel[entry.status]}</span>
              </div>
              <p className="mt-2 text-sm text-slate-600">{entry.note}</p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => openReview(entry, 'approved')} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">Approve</button>
                <button onClick={() => openReview(entry, 'declined')} className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700">Decline</button>
              </div>
            </div>
          ))}
        </SectionCard>
      )}

      {activeTab === 'records' && (
        <SectionCard className="p-5 space-y-4">
          <SectionHeader title="Team Records" subtitle="Approved and declined history." className="border-b-0 px-0 pt-0 pb-1" />
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <SearchField
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search employee or note"
              className="flex-1"
            />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'all' | 'pending' | 'approved' | 'declined')} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="declined">Declined</option>
            </select>
            <button onClick={() => { setSearchTerm(''); setStatusFilter('all'); }} className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 hover:border-slate-300"><Filter size={12}/> Reset</button>
          </div>

          {filteredRecords.length === 0 && <EmptyState title="No records found" description="Try resetting filters." />}

          {filteredRecords.map((entry) => (
            <div key={entry.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{entry.employee_name} • {formatDate(entry.date)}</p>
                  <p className="text-xs text-slate-500 mt-1">Reviewed by {entry.manager_name} • {entry.total_hours} hrs</p>
                </div>
                <span className={`rounded-full px-2 py-1 text-xs font-semibold ${statusTone[entry.status]}`}>{statusLabel[entry.status]}</span>
              </div>
              <p className="mt-2 text-sm text-slate-600">{entry.note}</p>
              {entry.manager_comment && <p className="mt-1 text-xs text-slate-500">Manager note: {entry.manager_comment}</p>}
            </div>
          ))}
        </SectionCard>
      )}

      {reviewTarget && (
        <div className="fixed inset-0 z-[81] m-0 p-0 bg-slate-900/45">
          <div className="min-h-full w-full flex items-center justify-center p-4">
            <div className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">{reviewAction === 'approved' ? 'Approve' : 'Decline'} Utilization</h3>
                <button onClick={() => setReviewTarget(null)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100"><X size={16} /></button>
              </div>
              <div className="p-5 space-y-3">
                <p className="text-sm text-slate-600">{reviewTarget.employee_name} • {formatDate(reviewTarget.date)} • {reviewTarget.total_hours} hrs</p>
                <textarea value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} placeholder="Add review comment" rows={4} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm resize-none" />
                {reviewError && <p className="text-xs text-rose-600">{reviewError}</p>}
                <div className="flex justify-end gap-2">
                  <button onClick={() => setReviewTarget(null)} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
                  <button onClick={() => void submitReview()} disabled={reviewing} className={`rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 ${reviewAction === 'approved' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'}`}>
                    {reviewing ? 'Submitting...' : reviewAction === 'approved' ? 'Approve' : 'Decline'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
