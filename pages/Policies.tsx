import React, { useEffect, useMemo, useState } from 'react';
import {
  BookCheck,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Download,
  FileText,
  Filter,
  Plus,
  ShieldCheck,
  X,
  Edit2,
  History,
} from 'lucide-react';
import { EmptyState, SearchField, SectionCard, SectionHeader } from '../components/ModernUI';
import { ToastMessage, ToastStack, ToastType } from '../components/ToastStack';
import { CreatePolicyPayload, PolicyCategory, PolicyRecord, PolicyStatus, PoliciesWorkspaceData, PolicyVersionHistory, PolicyRevision, mockPoliciesService } from '../services/mockPoliciesService';
import { UserRole } from '../types';

interface PoliciesProps {
  userRole: UserRole;
  userId: number;
}

type CategoryFilter = 'all' | PolicyCategory;
type StatusFilter = 'all' | PolicyStatus;

interface CreatePolicyFormState {
  title: string;
  description: string;
  category: PolicyCategory;
  effective_date: string;
  document: string;
  requires_acknowledgement: boolean;
}

const statusTone: Record<PolicyStatus, string> = {
  Active: 'bg-emerald-100 text-emerald-700',
  Archived: 'bg-slate-100 text-slate-700',
};

const categoryTone: Record<PolicyCategory, string> = {
  HR: 'bg-blue-50 text-blue-700',
  Security: 'bg-rose-50 text-rose-700',
  Finance: 'bg-emerald-50 text-emerald-700',
  Operations: 'bg-amber-50 text-amber-700',
  Engineering: 'bg-indigo-50 text-indigo-700',
};

const createDefaultForm = (): CreatePolicyFormState => ({
  title: '',
  description: '',
  category: 'HR',
  effective_date: '',
  document: '',
  requires_acknowledgement: true,
});

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const Policies: React.FC<PoliciesProps> = ({ userRole, userId }) => {
  const [loading, setLoading] = useState(true);
  const [workspace, setWorkspace] = useState<PoliciesWorkspaceData | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createForm, setCreateForm] = useState<CreatePolicyFormState>(createDefaultForm());
  const [createErrors, setCreateErrors] = useState<Record<string, string>>({});

  const [acknowledgingId, setAcknowledgingId] = useState<number | null>(null);

  const [editingPolicyId, setEditingPolicyId] = useState<number | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState<CreatePolicyFormState>(createDefaultForm());
  const [editErrors, setEditErrors] = useState<Record<string, string>>({});
  const [editSubmitting, setEditSubmitting] = useState(false);

  const [versionHistoryOpen, setVersionHistoryOpen] = useState(false);
  const [selectedPolicyForHistory, setSelectedPolicyForHistory] = useState<PolicyRecord | null>(null);
  const [versionHistory, setVersionHistory] = useState<PolicyVersionHistory | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const [viewPolicyOpen, setViewPolicyOpen] = useState(false);
  const [selectedPolicyForView, setSelectedPolicyForView] = useState<PolicyRecord | null>(null);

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
      const data = await mockPoliciesService.getWorkspace(userId, userRole);
      setWorkspace(data);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load policies workspace.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadWorkspace();
  }, [userId, userRole]);

  const policies = workspace?.policies || [];
  const acknowledged = workspace?.acknowledged_policy_ids || [];

  const filteredPolicies = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return policies.filter((policy) => {
      const matchesQuery =
        query.length === 0 ||
        policy.title.toLowerCase().includes(query) ||
        policy.description.toLowerCase().includes(query) ||
        policy.owner_team.toLowerCase().includes(query) ||
        policy.category.toLowerCase().includes(query);

      const matchesCategory = categoryFilter === 'all' || policy.category === categoryFilter;
      const matchesStatus = statusFilter === 'all' || policy.status === statusFilter;

      return matchesQuery && matchesCategory && matchesStatus;
    });
  }, [categoryFilter, policies, searchTerm, statusFilter]);

  const pendingAcknowledgements = useMemo(
    () =>
      policies.filter((policy) => policy.status === 'Active' && policy.requires_acknowledgement && !acknowledged.includes(policy.id)).length,
    [acknowledged, policies]
  );

  const acknowledgePolicy = async (policyId: number) => {
    try {
      setAcknowledgingId(policyId);
      await mockPoliciesService.acknowledgePolicy(userId, policyId);
      pushToast('Policy acknowledged successfully.', 'success');
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to acknowledge policy.', 'error');
    } finally {
      setAcknowledgingId(null);
    }
  };

  const openCreateDialog = () => {
    setCreateForm(createDefaultForm());
    setCreateErrors({});
    setCreateDialogOpen(true);
  };

  const validateCreateForm = () => {
    const errors: Record<string, string> = {};

    if (!createForm.title.trim()) errors.title = 'Policy title is required.';
    if (!createForm.description.trim()) errors.description = 'Policy description is required.';
    if (!createForm.effective_date) errors.effective_date = 'Effective date is required.';

    setCreateErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const submitPolicy = async () => {
    if (!workspace?.can_publish) {
      pushToast('You do not have permission to publish policies.', 'error');
      return;
    }

    if (!validateCreateForm()) return;

    const payload: CreatePolicyPayload = {
      title: createForm.title.trim(),
      description: createForm.description.trim(),
      category: createForm.category,
      effective_date: createForm.effective_date,
      document: createForm.document.trim(),
      requires_acknowledgement: createForm.requires_acknowledgement,
    };

    try {
      setCreateSubmitting(true);
      await mockPoliciesService.publishPolicy(userRole, payload);
      pushToast('Policy published successfully.', 'success');
      setCreateDialogOpen(false);
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to publish policy.', 'error');
    } finally {
      setCreateSubmitting(false);
    }
  };

  const openEditDialog = (policy: PolicyRecord) => {
    setEditingPolicyId(policy.id);
    setEditForm({
      title: policy.title,
      description: policy.description,
      category: policy.category,
      effective_date: policy.effective_date,
      document: policy.document,
      requires_acknowledgement: policy.requires_acknowledgement,
    });
    setEditErrors({});
    setEditDialogOpen(true);
  };

  const validateEditForm = () => {
    const errors: Record<string, string> = {};

    if (!editForm.title.trim()) errors.title = 'Policy title is required.';
    if (!editForm.description.trim()) errors.description = 'Policy description is required.';
    if (!editForm.effective_date) errors.effective_date = 'Effective date is required.';

    setEditErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const submitEditPolicy = async () => {
    if (!workspace?.can_publish || !editingPolicyId) {
      pushToast('You do not have permission to edit policies.', 'error');
      return;
    }

    if (!validateEditForm()) return;

    const payload: CreatePolicyPayload = {
      title: editForm.title.trim(),
      description: editForm.description.trim(),
      category: editForm.category,
      effective_date: editForm.effective_date,
      document: editForm.document.trim(),
      requires_acknowledgement: editForm.requires_acknowledgement,
    };

    try {
      setEditSubmitting(true);
      await mockPoliciesService.editPolicy(userRole, editingPolicyId, payload);
      pushToast('Policy updated successfully.', 'success');
      setEditDialogOpen(false);
      setEditingPolicyId(null);
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to update policy.', 'error');
    } finally {
      setEditSubmitting(false);
    }
  };

  const openVersionHistory = async (policy: PolicyRecord) => {
    setSelectedPolicyForHistory(policy);
    setVersionHistoryOpen(true);
    setLoadingHistory(true);

    try {
      const history = await mockPoliciesService.getVersionHistory(policy.id);
      setVersionHistory(history);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load version history.', 'error');
    } finally {
      setLoadingHistory(false);
    }
  };

  const openViewPolicy = (policy: PolicyRecord) => {
    setSelectedPolicyForView(policy);
    setViewPolicyOpen(true);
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
        <h1 className="text-2xl font-bold text-slate-900">Policies</h1>
        <p className="mt-2 text-sm text-slate-500">Policies module is not available for this role.</p>
      </div>
    );
  }

  return (
    <div className="module-shell">
      <ToastStack toasts={toasts} />

      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-r from-[#0f172a] to-[#1e3a8a] p-8 text-white shadow-sm">
        <div className="absolute -right-8 -top-10 h-44 w-44 rounded-full bg-indigo-300/20 blur-3xl" />

        <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Policy Library</p>
        <h1 className="mt-2 text-3xl font-bold">Policies</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-200">{workspace.role_label}. Centralized policies and acknowledgements.</p>

        {workspace.can_publish && (
          <button
            onClick={openCreateDialog}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
          >
            <Plus size={16} /> Publish Policy
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Policies', value: workspace.metrics.total, icon: BookOpen, tone: 'bg-slate-100 text-slate-700' },
          { label: 'Active', value: workspace.metrics.active, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
          { label: 'Needs Acknowledgement', value: pendingAcknowledgements, icon: CircleAlert, tone: 'bg-amber-50 text-amber-700' },
          { label: 'Acknowledged', value: workspace.metrics.acknowledged, icon: BookCheck, tone: 'bg-blue-50 text-blue-700' },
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

      <SectionCard className="p-5 space-y-4">
        <SectionHeader title="Policy Records" subtitle="Browse, filter, and acknowledge policies." className="border-b-0 px-0 pt-0 pb-1" />
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <SearchField
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search title, category, owner, keyword"
            className="flex-1"
          />

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value as CategoryFilter)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="all">All Categories</option>
              {(['HR', 'Security', 'Finance', 'Operations', 'Engineering'] as PolicyCategory[]).map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="all">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Archived">Archived</option>
            </select>

            <button
              onClick={() => {
                setSearchTerm('');
                setCategoryFilter('all');
                setStatusFilter('all');
              }}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 hover:border-slate-300"
            >
              <Filter size={12} /> Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredPolicies.length === 0 && (
            <EmptyState title="No policies found" description="Try adjusting filters." className="lg:col-span-2" />
          )}

          {filteredPolicies.map((policy: PolicyRecord) => {
            const isAcknowledged = acknowledged.includes(policy.id);
            const acknowledgementRequired = policy.status === 'Active' && policy.requires_acknowledgement;

            return (
              <div key={policy.id} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{policy.title}</h3>
                    <p className="text-sm text-slate-500 mt-1">{policy.owner_team} • Version {policy.version}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2 py-1 text-[11px] font-semibold ${categoryTone[policy.category]}`}>{policy.category}</span>
                    <span className={`rounded-full px-2 py-1 text-[11px] font-semibold ${statusTone[policy.status]}`}>{policy.status}</span>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">{policy.description}</p>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-2">
                    <p className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold">Effective Date</p>
                    <p className="text-sm font-semibold text-slate-800 mt-1">{formatDate(policy.effective_date)}</p>
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-2">
                    <p className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold">Uploaded</p>
                    <p className="text-sm font-semibold text-slate-800 mt-1">{formatDate(policy.uploaded_at)}</p>
                  </div>openViewPolicy(policy
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => pushToast(`Mock preview for ${policy.title}.`, 'info')}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <FileText size={14} /> View Policy
                  </button>
                  <button
                    onClick={() => pushToast(`Mock download for ${policy.document}.`, 'info')}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Download size={14} /> Download
                  </button>

                  {workspace.can_publish && (
                    <>
                      <button
                        onClick={() => openEditDialog(policy)}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Edit2 size={14} /> Edit
                      </button>
                      <button
                        onClick={() => openVersionHistory(policy)}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <History size={14} /> History
                      </button>
                    </>
                  )}
                  {acknowledgementRequired && !isAcknowledged && (
                    <button
                      onClick={() => void acknowledgePolicy(policy.id)}
                      disabled={acknowledgingId === policy.id}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#002B5C] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-950 disabled:opacity-60"
                    >
                      <ShieldCheck size={14} /> {acknowledgingId === policy.id ? 'Saving...' : 'Acknowledge'}
                    </button>
                  )}

                  {acknowledgementRequired && isAcknowledged && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 size={13} /> Acknowledged
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>

      {createDialogOpen && (
        <div className="fixed inset-0 z-[79] m-0 p-0 bg-slate-900/45">
          <div className="min-h-full w-full flex items-center justify-center p-4">
            <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Publish Policy</h3>
                  <p className="text-sm text-slate-500 mt-1">Create a new policy record for internal distribution.</p>
                </div>
                <button onClick={() => setCreateDialogOpen(false)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
                  <X size={18} />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Policy Title</label>
                  <input
                    value={createForm.title}
                    onChange={(event) => setCreateForm((prev) => ({ ...prev, title: event.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                  {createErrors.title && <p className="mt-1 text-xs text-rose-600">{createErrors.title}</p>}
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Description</label>
                  <textarea
                    rows={4}
                    value={createForm.description}
                    onChange={(event) => setCreateForm((prev) => ({ ...prev, description: event.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm resize-none"
                  />
                  {createErrors.description && <p className="mt-1 text-xs text-rose-600">{createErrors.description}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Category</label>
                    <select
                      value={createForm.category}
                      onChange={(event) => setCreateForm((prev) => ({ ...prev, category: event.target.value as PolicyCategory }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    >
                      {(['HR', 'Security', 'Finance', 'Operations', 'Engineering'] as PolicyCategory[]).map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Effective Date</label>
                    <input
                      type="date"
                      value={createForm.effective_date}
                      onChange={(event) => setCreateForm((prev) => ({ ...prev, effective_date: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                    {createErrors.effective_date && <p className="mt-1 text-xs text-rose-600">{createErrors.effective_date}</p>}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Document URL (optional for mock)</label>
                  <input
                    value={createForm.document}
                    onChange={(event) => setCreateForm((prev) => ({ ...prev, document: event.target.value }))}
                    placeholder="/mock-docs/new-policy.pdf"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={createForm.requires_acknowledgement}
                    onChange={(event) =>
                      setCreateForm((prev) => ({
                        ...prev,
                        requires_acknowledgement: event.target.checked,
                      }))
                    }
                  />
                  Require acknowledgement from users
                </label>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setCreateDialogOpen(false)}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => void submitPolicy()}
                    disabled={createSubmitting}
                    className="rounded-lg bg-[#002B5C] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-950 disabled:opacity-60"
                  >
                    {createSubmitting ? 'Publishing...' : 'Publish Policy'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {editDialogOpen && (
        <div className="fixed inset-0 z-[79] m-0 p-0 bg-slate-900/45">
          <div className="min-h-full w-full flex items-center justify-center p-4">
            <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Edit Policy</h3>
                  <p className="text-sm text-slate-500 mt-1">Update policy details and create new version.</p>
                </div>
                <button onClick={() => setEditDialogOpen(false)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
                  <X size={18} />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Policy Title</label>
                  <input
                    value={editForm.title}
                    onChange={(event) => setEditForm((prev) => ({ ...prev, title: event.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                  {editErrors.title && <p className="mt-1 text-xs text-rose-600">{editErrors.title}</p>}
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Description</label>
                  <textarea
                    rows={4}
                    value={editForm.description}
                    onChange={(event) => setEditForm((prev) => ({ ...prev, description: event.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm resize-none"
                  />
                  {editErrors.description && <p className="mt-1 text-xs text-rose-600">{editErrors.description}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Category</label>
                    <select
                      value={editForm.category}
                      onChange={(event) => setEditForm((prev) => ({ ...prev, category: event.target.value as PolicyCategory }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    >
                      {(['HR', 'Security', 'Finance', 'Operations', 'Engineering'] as PolicyCategory[]).map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Effective Date</label>
                    <input
                      type="date"
                      value={editForm.effective_date}
                      onChange={(event) => setEditForm((prev) => ({ ...prev, effective_date: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                    {editErrors.effective_date && <p className="mt-1 text-xs text-rose-600">{editErrors.effective_date}</p>}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Document URL (optional for mock)</label>
                  <input
                    value={editForm.document}
                    onChange={(event) => setEditForm((prev) => ({ ...prev, document: event.target.value }))}
                    placeholder="/mock-docs/policy.pdf"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={editForm.requires_acknowledgement}
                    onChange={(event) =>
                      setEditForm((prev) => ({
                        ...prev,
                        requires_acknowledgement: event.target.checked,
                      }))
                    }
                  />
                  Require acknowledgement from users
                </label>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setEditDialogOpen(false)}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => void submitEditPolicy()}
                    disabled={editSubmitting}
                    className="rounded-lg bg-[#002B5C] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-950 disabled:opacity-60"
                  >
                    {editSubmitting ? 'Updating...' : 'Update Policy'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {versionHistoryOpen && selectedPolicyForHistory && (
        <div className="fixed inset-0 z-[78] m-0 p-0 bg-slate-900/45">
          <div className="min-h-full w-full flex items-center justify-center p-4">
            <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Version History</h3>
                  <p className="text-sm text-slate-500 mt-1">{selectedPolicyForHistory.title}</p>
                </div>
                <button onClick={() => setVersionHistoryOpen(false)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
                  <X size={18} />
                </button>
              </div>

              <div className="p-5">
                {loadingHistory ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-24 rounded-lg bg-slate-100 animate-pulse" />
                    ))}
                  </div>
                ) : versionHistory && versionHistory.revisions.length > 0 ? (
                  <div className="space-y-3">
                    {versionHistory.revisions.map((revision: PolicyRevision, index: number) => (
                      <div key={`${revision.version}-${index}`} className="rounded-lg border border-slate-200 p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <span className="inline-block bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-semibold">
                              {revision.version}
                            </span>
                            <span className="text-xs text-slate-600">
                              Updated by <strong>{revision.last_modified_by}</strong>
                            </span>
                          </div>
                          <span className="text-xs text-slate-500">{formatDate(revision.uploaded_at)}</span>
                        </div>

                        <div className="pl-12 space-y-1">
                          <h4 className="text-sm font-semibold text-slate-800">{revision.title}</h4>
                          <p className="text-xs text-slate-600 line-clamp-2">{revision.description}</p>
                          {revision.change_summary && (
                            <p className="text-xs text-blue-600 pt-1">
                              <strong>Changes:</strong> {revision.change_summary}
                            </p>
                          )}
                          <div className="pt-2 flex flex-wrap gap-2">
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${categoryTone[revision.category]}`}>
                              {revision.category}
                            </span>
                            <span className="text-[10px] text-slate-500 bg-slate-100 rounded-full px-2 py-0.5">
                              Effective: {formatDate(revision.effective_date)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-sm text-slate-500">No revision history available for this policy.</p>
                  </div>
                )}

      {viewPolicyOpen && selectedPolicyForView && (
        <div className="fixed inset-0 z-[79] m-0 p-0 bg-slate-900/45">
          <div className="min-h-full w-full flex items-center justify-center p-4">
            <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <div className="flex items-center gap-3">
                  <div className="bg-[#002B5C] p-2 rounded-lg">
                    <FileText size={20} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{selectedPolicyForView.title}</h3>
                    <p className="text-sm text-slate-500 mt-0.5">Version {selectedPolicyForView.version}</p>
                  </div>
                </div>
                <button onClick={() => setViewPolicyOpen(false)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Policy Metadata */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold mb-1">Category</p>
                    <span className={`inline-block rounded-full px-2 py-1 text-xs font-semibold ${categoryTone[selectedPolicyForView.category]}`}>
                      {selectedPolicyForView.category}
                    </span>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold mb-1">Status</p>
                    <span className={`inline-block rounded-full px-2 py-1 text-xs font-semibold ${statusTone[selectedPolicyForView.status]}`}>
                      {selectedPolicyForView.status}
                    </span>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold mb-1">Effective Date</p>
                    <p className="text-sm font-semibold text-slate-800">{formatDate(selectedPolicyForView.effective_date)}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold mb-1">Owner Team</p>
                    <p className="text-sm font-semibold text-slate-800">{selectedPolicyForView.owner_team}</p>
                  </div>
                </div>

                {/* Policy Description */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                  <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-3">Policy Overview</h4>
                  <p className="text-sm text-slate-700 leading-relaxed">{selectedPolicyForView.description}</p>
                </div>

                {/* Policy Content (Demo) */}
                <div className="rounded-xl border border-slate-200 p-5 space-y-4">
                  <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Policy Details</h4>
                  
                  <div className="space-y-4 text-sm text-slate-700">
                    <div>
                      <h5 className="font-bold text-slate-900 mb-2">1. Purpose</h5>
                      <p className="leading-relaxed">
                        This policy establishes guidelines and procedures to ensure compliance with organizational standards and regulatory requirements. 
                        All employees must familiarize themselves with and adhere to these guidelines.
                      </p>
                    </div>

                    <div>
                      <h5 className="font-bold text-slate-900 mb-2">2. Scope</h5>
                      <p className="leading-relaxed">
                        This policy applies to all employees, contractors, and third-party vendors who have access to company resources. 
                        Compliance is mandatory and subject to review.
                      </p>
                    </div>

                    <div>
                      <h5 className="font-bold text-slate-900 mb-2">3. Key Requirements</h5>
                      <ul className="list-disc list-inside space-y-1 ml-2">
                        <li>All personnel must complete required training within 30 days of policy effective date</li>
                        <li>Regular reviews and updates will be conducted on an annual basis</li>
                        <li>Non-compliance may result in disciplinary action</li>
                        <li>Questions should be directed to the policy owner team</li>
                      </ul>
                    </div>

                    <div>
                      <h5 className="font-bold text-slate-900 mb-2">4. Responsibilities</h5>
                      <p className="leading-relaxed">
                        Employees are responsible for understanding and adhering to this policy. Managers must ensure their teams 
                        receive appropriate training and support. The {selectedPolicyForView.owner_team} team maintains oversight and enforcement.
                      </p>
                    </div>

                    <div>
                      <h5 className="font-bold text-slate-900 mb-2">5. Compliance & Enforcement</h5>
                      <p className="leading-relaxed">
                        Violations of this policy will be treated seriously and may result in disciplinary action, up to and including 
                        termination of employment. All incidents must be reported immediately to management or HR.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Document Reference */}
                <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-slate-200 p-2 rounded">
                        <FileText size={20} className="text-slate-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Official Policy Document</p>
                        <p className="text-xs text-slate-500 mt-0.5">{selectedPolicyForView.document}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => pushToast(`Mock download for ${selectedPolicyForView.document}`, 'info')}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Download size={14} /> Download PDF
                    </button>
                  </div>
                </div>

                {/* Acknowledgement Section */}
                {selectedPolicyForView.requires_acknowledgement && (
                  <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
                    <div className="flex items-start gap-3">
                      <ShieldCheck size={20} className="text-blue-600 mt-0.5" />
                      <div>
                        <h5 className="font-bold text-blue-900 mb-1">Acknowledgement Required</h5>
                        <p className="text-sm text-blue-700">
                          This policy requires your acknowledgement. By acknowledging, you confirm that you have read, 
                          understood, and agree to comply with this policy.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Metadata Footer */}
                <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                  <div>
                    <span className="font-semibold">Uploaded:</span> {formatDate(selectedPolicyForView.uploaded_at)}
                  </div>
                  {selectedPolicyForView.last_modified_at && (
                    <div>
                      <span className="font-semibold">Last Modified:</span> {formatDate(selectedPolicyForView.last_modified_at)}
                      {selectedPolicyForView.last_modified_by && <span> by {selectedPolicyForView.last_modified_by}</span>}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
