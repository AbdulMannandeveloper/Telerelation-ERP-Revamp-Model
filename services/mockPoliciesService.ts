import { UserRole } from '../types';

export type PolicyStatus = 'Active' | 'Archived';
export type PolicyCategory = 'HR' | 'Security' | 'Finance' | 'Operations' | 'Engineering';

export interface PolicyRecord {
  id: number;
  title: string;
  description: string;
  category: PolicyCategory;
  status: PolicyStatus;
  version: string;
  effective_date: string;
  owner_team: string;
  document: string;
  uploaded_at: string;
  requires_acknowledgement: boolean;
}

export interface PoliciesWorkspaceData {
  role_label: string;
  can_publish: boolean;
  policies: PolicyRecord[];
  acknowledged_policy_ids: number[];
  metrics: {
    total: number;
    active: number;
    requiresAcknowledgement: number;
    acknowledged: number;
  };
}

export interface CreatePolicyPayload {
  title: string;
  description: string;
  category: PolicyCategory;
  effective_date: string;
  document: string;
  requires_acknowledgement: boolean;
}

const wait = (ms = 180) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

let policiesDb: PolicyRecord[] = [
  {
    id: 8001,
    title: 'Leave & Attendance Policy',
    description: 'Defines leave categories, approval flow, attendance expectations, and escalation process.',
    category: 'HR',
    status: 'Active',
    version: 'v3.2',
    effective_date: '2026-01-15',
    owner_team: 'People Operations',
    document: '/mock-docs/leave-attendance-policy.pdf',
    uploaded_at: '2026-01-10T09:20:00Z',
    requires_acknowledgement: true,
  },
  {
    id: 8002,
    title: 'Information Security Standard',
    description: 'Covers credential handling, device security, incident reporting, and secure development requirements.',
    category: 'Security',
    status: 'Active',
    version: 'v2.8',
    effective_date: '2025-11-01',
    owner_team: 'Security Office',
    document: '/mock-docs/information-security-standard.pdf',
    uploaded_at: '2025-10-20T15:05:00Z',
    requires_acknowledgement: true,
  },
  {
    id: 8003,
    title: 'Expense Reimbursement Policy',
    description: 'Clarifies eligible expenses, approval limits, and submission timelines for reimbursements.',
    category: 'Finance',
    status: 'Active',
    version: 'v1.9',
    effective_date: '2025-12-01',
    owner_team: 'Finance',
    document: '/mock-docs/expense-reimbursement-policy.pdf',
    uploaded_at: '2025-11-25T11:00:00Z',
    requires_acknowledgement: false,
  },
  {
    id: 8004,
    title: 'Delivery Escalation Runbook',
    description: 'Operational steps for priority incidents, communication cadence, and response ownership.',
    category: 'Operations',
    status: 'Active',
    version: 'v1.4',
    effective_date: '2026-02-05',
    owner_team: 'Operations',
    document: '/mock-docs/delivery-escalation-runbook.pdf',
    uploaded_at: '2026-02-01T08:40:00Z',
    requires_acknowledgement: true,
  },
  {
    id: 8005,
    title: 'Legacy Password Rotation Guideline',
    description: 'Retired guideline replaced by information security standard and SSO controls.',
    category: 'Security',
    status: 'Archived',
    version: 'v1.0',
    effective_date: '2023-06-01',
    owner_team: 'Security Office',
    document: '/mock-docs/legacy-password-rotation.pdf',
    uploaded_at: '2023-05-20T12:10:00Z',
    requires_acknowledgement: false,
  },
];

let acknowledgementsByUserId: Record<number, number[]> = {
  101: [8002],
  102: [8001, 8002, 8003],
  900: [8001, 8002, 8003, 8004],
};

const canPublish = (role: UserRole) => role === UserRole.HR || role === UserRole.ADMIN;

const roleLabel = (role: UserRole) => {
  if (role === UserRole.ADMIN) return 'Policy Governance Console';
  if (role === UserRole.HR) return 'HR Policy Workspace';
  if (role === UserRole.MANAGER) return 'Manager Policy View';
  if (role === UserRole.EMPLOYEE) return 'Employee Policy View';
  return 'Policies';
};

const metricsFrom = (policies: PolicyRecord[], acknowledgedIds: number[]) => {
  const active = policies.filter((policy) => policy.status === 'Active').length;
  const requiresAcknowledgement = policies.filter((policy) => policy.status === 'Active' && policy.requires_acknowledgement).length;
  const acknowledged = policies.filter(
    (policy) => policy.status === 'Active' && policy.requires_acknowledgement && acknowledgedIds.includes(policy.id)
  ).length;

  return {
    total: policies.length,
    active,
    requiresAcknowledgement,
    acknowledged,
  };
};

export const mockPoliciesService = {
  async getWorkspace(userId: number, role: UserRole): Promise<PoliciesWorkspaceData | null> {
    await wait();

    if (role === UserRole.CLIENT) return null;

    const policies = clone(policiesDb).sort((a, b) => new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime());
    const acknowledged_policy_ids = clone(acknowledgementsByUserId[userId] || []);

    return {
      role_label: roleLabel(role),
      can_publish: canPublish(role),
      policies,
      acknowledged_policy_ids,
      metrics: metricsFrom(policies, acknowledged_policy_ids),
    };
  },

  async acknowledgePolicy(userId: number, policyId: number): Promise<void> {
    await wait();

    const policy = policiesDb.find((item) => item.id === policyId);
    if (!policy || policy.status !== 'Active') {
      throw new Error('Policy was not found or is not active.');
    }

    if (!policy.requires_acknowledgement) {
      return;
    }

    const existing = acknowledgementsByUserId[userId] || [];
    if (existing.includes(policyId)) return;

    acknowledgementsByUserId[userId] = [...existing, policyId];
  },

  async publishPolicy(role: UserRole, payload: CreatePolicyPayload): Promise<PolicyRecord> {
    await wait();

    if (!canPublish(role)) {
      throw new Error('You do not have permission to publish policies.');
    }

    const id = Math.max(0, ...policiesDb.map((policy) => policy.id)) + 1;
    const nextVersion = `v1.0`;

    const record: PolicyRecord = {
      id,
      title: payload.title.trim(),
      description: payload.description.trim(),
      category: payload.category,
      status: 'Active',
      version: nextVersion,
      effective_date: payload.effective_date,
      owner_team: role === UserRole.ADMIN ? 'Admin' : 'People Operations',
      document: payload.document.trim() || `/mock-docs/policy-${id}.pdf`,
      uploaded_at: new Date().toISOString(),
      requires_acknowledgement: payload.requires_acknowledgement,
    };

    policiesDb = [record, ...policiesDb];
    return clone(record);
  },
};
