import { UserRole } from '../types';

export type InvoiceStatus = 'Draft' | 'Sent' | 'Partially Paid' | 'Paid' | 'Overdue';
export type LeaveApprovalStage = 'Submitted' | 'Manager Approved' | 'Client Approved' | 'HR Approved' | 'Declined';
export type HiringRequestStage = 'Requested' | 'Intake' | 'Sourcing' | 'Interviewing' | 'Client Review' | 'Offer' | 'Closed';

export interface ClientInvoice {
  id: number;
  reference: string;
  project: string;
  issue_date: string;
  due_date: string;
  amount: number;
  paid_amount: number;
  currency: string;
  status: InvoiceStatus;
}

export interface ClientPayment {
  id: number;
  invoice_id: number;
  paid_on: string;
  amount: number;
  method: 'Bank Transfer' | 'Wire' | 'Card';
  reference: string;
}

export interface AssignedTeamMember {
  id: number;
  name: string;
  role: string;
  manager_name: string;
  allocation_percent: number;
  location: string;
  active: boolean;
}

export interface TeamLeaveVisibilityRecord {
  id: number;
  employee_name: string;
  leave_type: 'Annual' | 'Sick' | 'Home';
  start_date: string;
  end_date: string;
  days: number;
  stage: LeaveApprovalStage;
  note: string;
}

export interface CandidateVideoRecord {
  id: number;
  candidate_name: string;
  role_title: string;
  request_id: number;
  submitted_on: string;
  score: number;
  summary: string;
  video_url: string;
}

export interface HiringRequestRecord {
  id: number;
  role_title: string;
  department: string;
  seniority: string;
  headcount: number;
  required_skills: string[];
  stage: HiringRequestStage;
  created_on: string;
  target_start_date: string;
  assigned_client_id: number;
  assigned_client_name: string;
  created_by: string;
  source: 'Client' | 'HR' | 'Manager' | 'Client Manager';
  notes: string;
}

export interface CreateClientHiringRequestPayload {
  role_title: string;
  department: string;
  seniority: string;
  headcount: number;
  required_skills: string;
  target_start_date: string;
  notes: string;
}

export interface ClientWorkspaceData {
  client_id: number;
  client_name: string;
  billing: {
    total_invoiced: number;
    total_paid: number;
    outstanding: number;
    overdue: number;
    invoices: ClientInvoice[];
    payments: ClientPayment[];
  };
  team: {
    assigned_members: AssignedTeamMember[];
    leave_visibility: TeamLeaveVisibilityRecord[];
  };
  candidate_videos: CandidateVideoRecord[];
  hiring_requests: HiringRequestRecord[];
}

const wait = (ms = 180) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const clients = {
  1201: 'Acme Corp',
  1202: 'Global Bank',
};

let invoicesDb: ClientInvoice[] = [
  {
    id: 4001,
    reference: 'INV-2026-101',
    project: 'ERP Modernization',
    issue_date: '2026-01-10',
    due_date: '2026-02-10',
    amount: 24500,
    paid_amount: 24500,
    currency: 'USD',
    status: 'Paid',
  },
  {
    id: 4002,
    reference: 'INV-2026-124',
    project: 'Managed Delivery',
    issue_date: '2026-02-12',
    due_date: '2026-03-12',
    amount: 18400,
    paid_amount: 10000,
    currency: 'USD',
    status: 'Partially Paid',
  },
  {
    id: 4003,
    reference: 'INV-2026-139',
    project: 'Data Reporting Squad',
    issue_date: '2026-02-25',
    due_date: '2026-03-25',
    amount: 21200,
    paid_amount: 0,
    currency: 'USD',
    status: 'Sent',
  },
  {
    id: 4101,
    reference: 'INV-2026-222',
    project: 'Regulatory Reporting',
    issue_date: '2026-01-08',
    due_date: '2026-02-08',
    amount: 31200,
    paid_amount: 0,
    currency: 'USD',
    status: 'Overdue',
  },
];

const invoiceClientMap: Record<number, number> = {
  4001: 1201,
  4002: 1201,
  4003: 1201,
  4101: 1202,
};

let paymentsDb: ClientPayment[] = [
  {
    id: 5001,
    invoice_id: 4001,
    paid_on: '2026-02-02',
    amount: 24500,
    method: 'Bank Transfer',
    reference: 'PMT-ACME-001',
  },
  {
    id: 5002,
    invoice_id: 4002,
    paid_on: '2026-03-01',
    amount: 10000,
    method: 'Wire',
    reference: 'PMT-ACME-002',
  },
];

const teamByClientId: Record<number, AssignedTeamMember[]> = {
  1201: [
    { id: 101, name: 'Muhammad Asnan', role: 'Senior Software Engineer', manager_name: 'Areeb Hassan', allocation_percent: 100, location: 'Lahore, PK', active: true },
    { id: 103, name: 'Sarah Khan', role: 'Product Designer', manager_name: 'Areeb Hassan', allocation_percent: 75, location: 'Seattle, US', active: true },
    { id: 104, name: 'Bilal Ahmed', role: 'Backend Engineer', manager_name: 'Areeb Hassan', allocation_percent: 60, location: 'Dallas, US', active: true },
    { id: 105, name: 'Zain Ali', role: 'QA Engineer', manager_name: 'Areeb Hassan', allocation_percent: 80, location: 'Lahore, PK', active: true },
  ],
  1202: [{ id: 106, name: 'Emma Collins', role: 'Finance Analyst', manager_name: 'Hira Malik', allocation_percent: 70, location: 'Boston, US', active: true }],
};

const leavesByClientId: Record<number, TeamLeaveVisibilityRecord[]> = {
  1201: [
    { id: 6001, employee_name: 'Muhammad Asnan', leave_type: 'Annual', start_date: '2026-03-18', end_date: '2026-03-20', days: 3, stage: 'Manager Approved', note: 'Family event travel.' },
    { id: 6002, employee_name: 'Sarah Khan', leave_type: 'Sick', start_date: '2026-02-24', end_date: '2026-02-24', days: 1, stage: 'Client Approved', note: 'Medical rest day.' },
    { id: 6003, employee_name: 'Zain Ali', leave_type: 'Home', start_date: '2026-02-28', end_date: '2026-02-28', days: 1, stage: 'Submitted', note: 'Work from home due to transport issue.' },
  ],
  1202: [
    { id: 6101, employee_name: 'Emma Collins', leave_type: 'Annual', start_date: '2026-03-11', end_date: '2026-03-14', days: 4, stage: 'HR Approved', note: 'Pre-planned vacation.' },
  ],
};

let hiringRequestsDb: HiringRequestRecord[] = [
  {
    id: 7001,
    role_title: 'Senior Frontend Engineer',
    department: 'Engineering',
    seniority: 'Senior',
    headcount: 2,
    required_skills: ['React', 'TypeScript', 'System Design'],
    stage: 'Interviewing',
    created_on: '2026-02-05',
    target_start_date: '2026-04-10',
    assigned_client_id: 1201,
    assigned_client_name: 'Acme Corp',
    created_by: 'Hira Malik',
    source: 'HR',
    notes: 'Priority request for ERP roadmap delivery milestones.',
  },
  {
    id: 7002,
    role_title: 'QA Automation Engineer',
    department: 'Quality Assurance',
    seniority: 'Mid',
    headcount: 1,
    required_skills: ['Automation Testing', 'Playwright', 'API Testing'],
    stage: 'Client Review',
    created_on: '2026-02-14',
    target_start_date: '2026-03-30',
    assigned_client_id: 1201,
    assigned_client_name: 'Acme Corp',
    created_by: 'Areeb Hassan',
    source: 'Manager',
    notes: 'Needed to stabilize regression for concurrent module release.',
  },
  {
    id: 7101,
    role_title: 'Data Reporting Analyst',
    department: 'Finance',
    seniority: 'Mid',
    headcount: 1,
    required_skills: ['SQL', 'Power BI', 'Stakeholder Communication'],
    stage: 'Sourcing',
    created_on: '2026-02-01',
    target_start_date: '2026-03-20',
    assigned_client_id: 1202,
    assigned_client_name: 'Global Bank',
    created_by: 'Client Manager',
    source: 'Client Manager',
    notes: 'Support weekly regulatory reporting and client-side analysis.',
  },
];

const candidateVideosDb: CandidateVideoRecord[] = [
  {
    id: 8001,
    candidate_name: 'Laiqa Ali',
    role_title: 'Senior Frontend Engineer',
    request_id: 7001,
    submitted_on: '2026-02-21',
    score: 88,
    summary: 'Clear communication, strong React architecture thinking.',
    video_url: 'https://example.com/video/8001',
  },
  {
    id: 8002,
    candidate_name: 'Umar Bin Shakil',
    role_title: 'QA Automation Engineer',
    request_id: 7002,
    submitted_on: '2026-02-22',
    score: 91,
    summary: 'Practical automation strategy and strong debugging approach.',
    video_url: 'https://example.com/video/8002',
  },
];

const invoicesForClient = (clientId: number) =>
  invoicesDb.filter((invoice) => invoiceClientMap[invoice.id] === clientId);

const paymentsForClient = (clientId: number) => {
  const invoiceIds = new Set(invoicesForClient(clientId).map((invoice) => invoice.id));
  return paymentsDb.filter((payment) => invoiceIds.has(payment.invoice_id));
};

const billingSummary = (clientId: number) => {
  const invoices = invoicesForClient(clientId);
  const payments = paymentsForClient(clientId);
  const total_invoiced = invoices.reduce((sum, row) => sum + row.amount, 0);
  const total_paid = invoices.reduce((sum, row) => sum + row.paid_amount, 0);
  const outstanding = Math.max(0, total_invoiced - total_paid);
  const overdue = invoices.filter((invoice) => invoice.status === 'Overdue').reduce((sum, row) => sum + (row.amount - row.paid_amount), 0);

  return {
    total_invoiced,
    total_paid,
    outstanding,
    overdue,
    invoices,
    payments,
  };
};

const requestsForClient = (clientId: number) => hiringRequestsDb.filter((request) => request.assigned_client_id === clientId);

const videosForClient = (clientId: number) => {
  const requestIds = new Set(requestsForClient(clientId).map((request) => request.id));
  return candidateVideosDb.filter((video) => requestIds.has(video.request_id));
};

export const mockClientModuleService = {
  async getWorkspace(userId: number, role: UserRole): Promise<ClientWorkspaceData | null> {
    await wait();

    if (role !== UserRole.CLIENT) return null;

    const clientId = userId;
    const clientName = clients[clientId as keyof typeof clients] || `Client ${clientId}`;

    return {
      client_id: clientId,
      client_name: clientName,
      billing: clone(billingSummary(clientId)),
      team: {
        assigned_members: clone(teamByClientId[clientId] || []),
        leave_visibility: clone(leavesByClientId[clientId] || []),
      },
      candidate_videos: clone(videosForClient(clientId)),
      hiring_requests: clone(requestsForClient(clientId)).sort((a, b) => new Date(b.created_on).getTime() - new Date(a.created_on).getTime()),
    };
  },

  async createClientHiringRequest(userId: number, role: UserRole, payload: CreateClientHiringRequestPayload): Promise<HiringRequestRecord> {
    await wait();

    if (role !== UserRole.CLIENT) {
      throw new Error('Only client users can submit requests in this workspace.');
    }

    if (!payload.role_title.trim()) throw new Error('Role title is required.');
    if (!payload.department.trim()) throw new Error('Department is required.');
    if (!payload.seniority.trim()) throw new Error('Seniority is required.');
    if (!payload.target_start_date) throw new Error('Target start date is required.');
    if (!payload.required_skills.trim()) throw new Error('Required skills are required.');

    const clientName = clients[userId as keyof typeof clients] || `Client ${userId}`;

    const record: HiringRequestRecord = {
      id: Math.max(0, ...hiringRequestsDb.map((request) => request.id)) + 1,
      role_title: payload.role_title.trim(),
      department: payload.department.trim(),
      seniority: payload.seniority.trim(),
      headcount: Math.max(1, payload.headcount),
      required_skills: payload.required_skills.split(',').map((skill) => skill.trim()).filter(Boolean),
      stage: 'Requested',
      created_on: new Date().toISOString().slice(0, 10),
      target_start_date: payload.target_start_date,
      assigned_client_id: userId,
      assigned_client_name: clientName,
      created_by: `${clientName} Super User`,
      source: 'Client',
      notes: payload.notes.trim() || 'New hiring request from client portal.',
    };

    hiringRequestsDb = [record, ...hiringRequestsDb];
    return clone(record);
  },
};
