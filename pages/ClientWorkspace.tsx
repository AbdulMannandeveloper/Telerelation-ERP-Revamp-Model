import React, { useEffect, useMemo, useState } from 'react';
import {
  BadgeDollarSign,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  FileVideo,
  Filter,
  PlayCircle,
  Plus,
  Send,
  Users,
  X,
} from 'lucide-react';
import { EmptyState, SearchField, SectionCard, SectionHeader } from '../components/ModernUI';
import { ToastMessage, ToastStack, ToastType } from '../components/ToastStack';
import {
  CreateClientHiringRequestPayload,
  HiringRequestRecord,
  HiringRequestStage,
  LeaveApprovalStage,
  mockClientModuleService,
} from '../services/mockClientModuleService';
import { UserRole } from '../types';

interface ClientWorkspaceProps {
  userRole: UserRole;
  userId: number;
}

type TabId = 'billing' | 'team' | 'videos' | 'hiring';

const requestStageTone: Record<HiringRequestStage, string> = {
  Requested: 'bg-slate-100 text-slate-700',
  Intake: 'bg-blue-100 text-blue-700',
  Sourcing: 'bg-indigo-100 text-indigo-700',
  Interviewing: 'bg-amber-100 text-amber-700',
  'Client Review': 'bg-purple-100 text-purple-700',
  Offer: 'bg-emerald-100 text-emerald-700',
  Closed: 'bg-slate-200 text-slate-700',
};

const leaveStageTone: Record<LeaveApprovalStage, string> = {
  Submitted: 'bg-slate-100 text-slate-700',
  'Manager Approved': 'bg-blue-100 text-blue-700',
  'Client Approved': 'bg-indigo-100 text-indigo-700',
  'HR Approved': 'bg-emerald-100 text-emerald-700',
  Declined: 'bg-rose-100 text-rose-700',
};

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const formatCurrency = (value: number, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value);

const stageOrder: HiringRequestStage[] = ['Requested', 'Intake', 'Sourcing', 'Interviewing', 'Client Review', 'Offer', 'Closed'];

interface RequestFormState {
  role_title: string;
  department: string;
  seniority: string;
  headcount: string;
  required_skills: string;
  target_start_date: string;
  notes: string;
}

const defaultRequestForm = (): RequestFormState => ({
  role_title: '',
  department: '',
  seniority: '',
  headcount: '1',
  required_skills: '',
  target_start_date: '',
  notes: '',
});

export const ClientWorkspace: React.FC<ClientWorkspaceProps> = ({ userRole, userId }) => {
  const [loading, setLoading] = useState(true);
  const [workspace, setWorkspace] = useState<Awaited<ReturnType<typeof mockClientModuleService.getWorkspace>>>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [activeTab, setActiveTab] = useState<TabId>('billing');
  const [searchTerm, setSearchTerm] = useState('');

  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [requestSubmitting, setRequestSubmitting] = useState(false);
  const [requestForm, setRequestForm] = useState<RequestFormState>(defaultRequestForm());
  const [requestErrors, setRequestErrors] = useState<Record<string, string>>({});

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
      const data = await mockClientModuleService.getWorkspace(userId, userRole);
      setWorkspace(data);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load client workspace.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadWorkspace();
  }, [userRole, userId]);

  const filteredRequests = useMemo(() => {
    if (!workspace) return [];
    const query = searchTerm.trim().toLowerCase();
    if (!query) return workspace.hiring_requests;

    return workspace.hiring_requests.filter((request) => {
      return (
        request.role_title.toLowerCase().includes(query) ||
        request.department.toLowerCase().includes(query) ||
        request.stage.toLowerCase().includes(query) ||
        request.source.toLowerCase().includes(query)
      );
    });
  }, [workspace, searchTerm]);

  const filteredVideos = useMemo(() => {
    if (!workspace) return [];
    const query = searchTerm.trim().toLowerCase();
    if (!query) return workspace.candidate_videos;

    return workspace.candidate_videos.filter((video) => {
      return video.candidate_name.toLowerCase().includes(query) || video.role_title.toLowerCase().includes(query);
    });
  }, [workspace, searchTerm]);

  const filteredTeam = useMemo(() => {
    if (!workspace) return [];
    const query = searchTerm.trim().toLowerCase();
    if (!query) return workspace.team.assigned_members;

    return workspace.team.assigned_members.filter((member) => {
      return member.name.toLowerCase().includes(query) || member.role.toLowerCase().includes(query) || member.manager_name.toLowerCase().includes(query);
    });
  }, [workspace, searchTerm]);

  const validateRequest = () => {
    const errors: Record<string, string> = {};
    if (!requestForm.role_title.trim()) errors.role_title = 'Role title is required.';
    if (!requestForm.department.trim()) errors.department = 'Department is required.';
    if (!requestForm.seniority.trim()) errors.seniority = 'Seniority is required.';
    if (!requestForm.required_skills.trim()) errors.required_skills = 'Required skills are required.';
    if (!requestForm.target_start_date) errors.target_start_date = 'Target start date is required.';

    const headcount = Number(requestForm.headcount);
    if (!Number.isFinite(headcount) || headcount < 1) errors.headcount = 'Headcount must be at least 1.';

    setRequestErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const submitRequest = async () => {
    if (!validateRequest()) return;

    const payload: CreateClientHiringRequestPayload = {
      role_title: requestForm.role_title.trim(),
      department: requestForm.department.trim(),
      seniority: requestForm.seniority.trim(),
      headcount: Number(requestForm.headcount),
      required_skills: requestForm.required_skills.trim(),
      target_start_date: requestForm.target_start_date,
      notes: requestForm.notes.trim(),
    };

    try {
      setRequestSubmitting(true);
      await mockClientModuleService.createClientHiringRequest(userId, userRole, payload);
      pushToast('Hiring request submitted successfully.', 'success');
      setRequestDialogOpen(false);
      setRequestForm(defaultRequestForm());
      setRequestErrors({});
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to create hiring request.', 'error');
    } finally {
      setRequestSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-36 rounded-3xl border border-slate-200 bg-white animate-pulse" />
        <div className="h-[460px] rounded-2xl border border-slate-200 bg-white animate-pulse" />
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8">
        <h1 className="text-2xl font-bold text-slate-900">Client Workspace</h1>
        <p className="mt-2 text-sm text-slate-500">This module is available only for client users.</p>
      </div>
    );
  }

  return (
    <div className="module-shell">
      <ToastStack toasts={toasts} />

      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-r from-[#0f172a] to-[#1e3a8a] p-8 text-white shadow-sm">
        <div className="absolute -right-8 -top-10 h-44 w-44 rounded-full bg-indigo-300/20 blur-3xl" />

        <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Client Portal</p>
        <h1 className="mt-2 text-3xl font-bold">{workspace.client_name} Workspace</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-200">Billing, team visibility, and hiring progress in one place.</p>

        <button
          onClick={() => setRequestDialogOpen(true)}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
        >
          <Plus size={16} /> New Hiring Request
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Invoiced', value: formatCurrency(workspace.billing.total_invoiced), icon: BadgeDollarSign, tone: 'bg-slate-100 text-slate-700' },
          { label: 'Paid', value: formatCurrency(workspace.billing.total_paid), icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
          { label: 'Outstanding', value: formatCurrency(workspace.billing.outstanding), icon: CircleAlert, tone: 'bg-amber-50 text-amber-700' },
          { label: 'Assigned Team', value: workspace.team.assigned_members.length, icon: Users, tone: 'bg-blue-50 text-blue-700' },
        ].map((card) => (
          <div key={card.label} className={`metric-card ${card.tone}`}>
            <div className="flex items-center justify-between">
              <p className="metric-label">{card.label}</p>
              <card.icon size={16} />
            </div>
            <p className="metric-value leading-tight">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-2">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
          {[
            { id: 'billing', label: 'Billing', desc: 'Invoices, payments, and summary', icon: BadgeDollarSign },
            { id: 'team', label: 'Team & Leaves', desc: 'Assigned people and leave visibility', icon: Users },
            { id: 'videos', label: 'Candidate Videos', desc: 'Review role-related candidate videos', icon: FileVideo },
            { id: 'hiring', label: 'Hiring Tracker', desc: 'Track requests end-to-end', icon: Briefcase },
          ].map((tab) => {
            const isActive = activeTab === (tab.id as TabId);
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as TabId);
                  setSearchTerm('');
                }}
                className={`rounded-xl p-3 text-left transition-all ${isActive ? 'bg-[#002B5C] text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
              >
                <div className="text-sm font-semibold flex items-center gap-1.5">
                  <tab.icon size={14} /> {tab.label}
                </div>
                <p className={`mt-1 text-[11px] ${isActive ? 'text-slate-100' : 'text-slate-500'}`}>{tab.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {(activeTab === 'team' || activeTab === 'videos' || activeTab === 'hiring') && (
        <div className="bg-white rounded-xl border border-slate-200 p-2 flex items-center gap-2">
          <SearchField
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search role, person, stage, keyword"
            className="flex-1 border-transparent bg-white"
          />
          <button onClick={() => setSearchTerm('')} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-700">
            <Filter size={12} /> Clear
          </button>
        </div>
      )}

      {activeTab === 'billing' && (
        <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-4">
          <SectionCard className="p-5 space-y-3">
            <SectionHeader title="Invoices" className="border-b-0 px-0 pt-0 pb-1" />
            {workspace.billing.invoices.map((invoice) => (
              <div key={invoice.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{invoice.reference} • {invoice.project}</p>
                    <p className="text-xs text-slate-500 mt-1">Issued {formatDate(invoice.issue_date)} • Due {formatDate(invoice.due_date)}</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">{invoice.status}</span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
                  <div className="rounded-lg bg-slate-50 border border-slate-100 p-2">
                    <p className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold">Amount</p>
                    <p className="mt-1 font-semibold text-slate-800">{formatCurrency(invoice.amount, invoice.currency)}</p>
                  </div>
                  <div className="rounded-lg bg-slate-50 border border-slate-100 p-2">
                    <p className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold">Paid</p>
                    <p className="mt-1 font-semibold text-slate-800">{formatCurrency(invoice.paid_amount, invoice.currency)}</p>
                  </div>
                  <div className="rounded-lg bg-slate-50 border border-slate-100 p-2">
                    <p className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold">Balance</p>
                    <p className="mt-1 font-semibold text-slate-800">{formatCurrency(invoice.amount - invoice.paid_amount, invoice.currency)}</p>
                  </div>
                </div>
              </div>
            ))}
          </SectionCard>

          <SectionCard className="p-5 space-y-3">
            <SectionHeader title="Recent Payments" className="border-b-0 px-0 pt-0 pb-1" />
            {workspace.billing.payments.length === 0 && <EmptyState title="No payments recorded" description="Payments will appear here once received." />}
            {workspace.billing.payments.map((payment) => (
              <div key={payment.id} className="rounded-xl border border-slate-200 p-3">
                <p className="text-sm font-semibold text-slate-900">{formatCurrency(payment.amount)}</p>
                <p className="text-xs text-slate-500 mt-1">{payment.method} • {formatDate(payment.paid_on)}</p>
                <p className="text-xs text-slate-400 mt-1">Ref: {payment.reference}</p>
              </div>
            ))}
          </SectionCard>
        </div>
      )}

      {activeTab === 'team' && (
        <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Assigned Team</h2>
            {filteredTeam.map((member) => (
              <div key={member.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{member.name}</p>
                    <p className="text-xs text-slate-500 mt-1">{member.role} • Manager: {member.manager_name}</p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700">{member.allocation_percent}% allocation</span>
                </div>
                <p className="mt-2 text-xs text-slate-500">{member.location}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Leave Visibility</h2>
            {workspace.team.leave_visibility.map((leave) => (
              <div key={leave.id} className="rounded-xl border border-slate-200 p-3">
                <p className="text-sm font-semibold text-slate-900">{leave.employee_name} • {leave.leave_type}</p>
                <p className="text-xs text-slate-500 mt-1">{formatDate(leave.start_date)} - {formatDate(leave.end_date)} • {leave.days} day(s)</p>
                <span className={`mt-2 inline-flex rounded-full px-2 py-1 text-xs font-semibold ${leaveStageTone[leave.stage]}`}>{leave.stage}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'videos' && (
        <SectionCard className="p-5 space-y-3">
          <SectionHeader title="Candidate Videos" subtitle="Video responses for requested roles." className="border-b-0 px-0 pt-0 pb-1" />

          {filteredVideos.length === 0 && <EmptyState title="No candidate videos" description="No videos match this search." />}

          {filteredVideos.map((video) => (
            <div key={video.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{video.candidate_name}</p>
                  <p className="text-xs text-slate-500 mt-1">{video.role_title} • Submitted {formatDate(video.submitted_on)}</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">Score {video.score}%</span>
              </div>
              <p className="mt-2 text-sm text-slate-600">{video.summary}</p>
              <button
                onClick={() => pushToast(`Mock video playback: ${video.video_url}`, 'info')}
                className="mt-3 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <PlayCircle size={14} /> Watch Candidate Video
              </button>
            </div>
          ))}
        </SectionCard>
      )}

      {activeTab === 'hiring' && (
        <SectionCard className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Hiring Request Tracker</h2>
            <button onClick={() => setRequestDialogOpen(true)} className="inline-flex items-center gap-2 rounded-lg bg-[#002B5C] px-3 py-2 text-sm font-semibold text-white hover:bg-blue-950">
              <Plus size={14} /> New Request
            </button>
          </div>

          {filteredRequests.length === 0 && <EmptyState title="No hiring requests" description="No requests match this search." />}

          {filteredRequests.map((request: HiringRequestRecord) => {
            const stageIndex = stageOrder.indexOf(request.stage);
            return (
              <div key={request.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">#{request.id} • {request.role_title}</p>
                    <p className="text-xs text-slate-500 mt-1">{request.department} • {request.seniority} • {request.headcount} headcount</p>
                    <p className="text-xs text-slate-500 mt-1">Created by {request.created_by} ({request.source}) • Target {formatDate(request.target_start_date)}</p>
                  </div>
                  <span className={`rounded-full px-2 py-1 text-xs font-semibold ${requestStageTone[request.stage]}`}>{request.stage}</span>
                </div>

                <p className="mt-2 text-sm text-slate-600">Skills: {request.required_skills.join(', ')}</p>
                <p className="mt-1 text-sm text-slate-600">{request.notes}</p>

                <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50 p-2">
                  <div className="flex items-center gap-2 overflow-x-auto">
                    {stageOrder.map((stage, index) => {
                      const done = index <= stageIndex;
                      return (
                        <div key={stage} className="flex items-center gap-2 shrink-0">
                          <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${done ? 'bg-[#002B5C] text-white' : 'bg-slate-200 text-slate-500'}`}>
                            {stage}
                          </span>
                          {index < stageOrder.length - 1 && <Send size={11} className={done ? 'text-[#002B5C]' : 'text-slate-300'} />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </SectionCard>
      )}

      {requestDialogOpen && (
        <div className="fixed inset-0 z-[82] m-0 p-0 bg-slate-900/45">
          <div className="min-h-full w-full flex items-center justify-center p-4">
            <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Create Hiring Request</h3>
                  <p className="text-sm text-slate-500 mt-1">Submit a role request and track it end-to-end.</p>
                </div>
                <button onClick={() => setRequestDialogOpen(false)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
                  <X size={18} />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Role Title</label>
                    <input value={requestForm.role_title} onChange={(e) => setRequestForm((p) => ({ ...p, role_title: e.target.value }))} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                    {requestErrors.role_title && <p className="mt-1 text-xs text-rose-600">{requestErrors.role_title}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Department</label>
                    <input value={requestForm.department} onChange={(e) => setRequestForm((p) => ({ ...p, department: e.target.value }))} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                    {requestErrors.department && <p className="mt-1 text-xs text-rose-600">{requestErrors.department}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Seniority</label>
                    <input value={requestForm.seniority} onChange={(e) => setRequestForm((p) => ({ ...p, seniority: e.target.value }))} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                    {requestErrors.seniority && <p className="mt-1 text-xs text-rose-600">{requestErrors.seniority}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Headcount</label>
                    <input type="number" min={1} value={requestForm.headcount} onChange={(e) => setRequestForm((p) => ({ ...p, headcount: e.target.value }))} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                    {requestErrors.headcount && <p className="mt-1 text-xs text-rose-600">{requestErrors.headcount}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Target Start</label>
                    <input type="date" value={requestForm.target_start_date} onChange={(e) => setRequestForm((p) => ({ ...p, target_start_date: e.target.value }))} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                    {requestErrors.target_start_date && <p className="mt-1 text-xs text-rose-600">{requestErrors.target_start_date}</p>}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Required Skills (comma separated)</label>
                  <input value={requestForm.required_skills} onChange={(e) => setRequestForm((p) => ({ ...p, required_skills: e.target.value }))} placeholder="React, TypeScript, Node.js" className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                  {requestErrors.required_skills && <p className="mt-1 text-xs text-rose-600">{requestErrors.required_skills}</p>}
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Notes</label>
                  <textarea rows={3} value={requestForm.notes} onChange={(e) => setRequestForm((p) => ({ ...p, notes: e.target.value }))} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm resize-none" />
                </div>

                <div className="flex justify-end gap-2">
                  <button onClick={() => setRequestDialogOpen(false)} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
                  <button onClick={() => void submitRequest()} disabled={requestSubmitting} className="rounded-lg bg-[#002B5C] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-950 disabled:opacity-60">
                    {requestSubmitting ? 'Submitting...' : 'Submit Request'}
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
