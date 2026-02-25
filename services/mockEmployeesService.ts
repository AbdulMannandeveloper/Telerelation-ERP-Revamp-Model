import { UserRole } from '../types';

export interface EmployeeUpdate {
  id: number;
  title: string;
  date: string;
  detail: string;
}

export interface EmployeeRecord {
  id: number;
  first_name: string;
  last_name: string;
  designation: string;
  department: string;
  company: string;
  phone: string;
  email: string;
  location: string;
  employment_type: 'Full Time' | 'Contract';
  date_joined: string;
  left_at: string | null;
  is_active: boolean;
  manager_id: number | null;
  manager_name: string | null;
  total_income: number;
  avatar: string;
  assigned_clients: string[];
  skills: string[];
  updates: EmployeeUpdate[];
}

export interface DepartmentSummary {
  name: string;
  count: number;
}

export interface EmployeeWorkspaceData {
  scopeLabel: string;
  scopeDescription: string;
  employees: EmployeeRecord[];
  organizationEmployees: EmployeeRecord[];
  departmentSummary: DepartmentSummary[];
  metrics: {
    total: number;
    active: number;
    inactive: number;
    averageTenureYears: number;
  };
  canManageRecords: boolean;
  canViewCompensation: boolean;
}

const wait = (ms = 180) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const employeesDb: EmployeeRecord[] = [
  {
    id: 900,
    first_name: 'Hira',
    last_name: 'Malik',
    designation: 'HR Director',
    department: 'Human Resources',
    company: 'Telerelation',
    phone: '+1 (555) 881-0402',
    email: 'hira@telerelation.com',
    location: 'Chicago, IL',
    employment_type: 'Full Time',
    date_joined: '2017-05-18',
    left_at: null,
    is_active: true,
    manager_id: null,
    manager_name: null,
    total_income: 141600,
    avatar: 'https://picsum.photos/seed/employee-900/200/200',
    assigned_clients: ['Acme Corp'],
    skills: ['Workforce Planning', 'Policy Design', 'Compliance'],
    updates: [
      { id: 1, title: 'Policy Refresh', date: '2026-02-10', detail: 'Approved handbook update for leave and attendance.' },
      { id: 2, title: 'Hiring Committee', date: '2026-01-26', detail: 'Reviewed final candidates for engineering roles.' },
    ],
  },
  {
    id: 102,
    first_name: 'Areeb',
    last_name: 'Hassan',
    designation: 'Engineering Manager',
    department: 'Engineering',
    company: 'Telerelation',
    phone: '+1 (555) 987-2040',
    email: 'areeb@telerelation.com',
    location: 'Austin, TX',
    employment_type: 'Full Time',
    date_joined: '2018-07-09',
    left_at: null,
    is_active: true,
    manager_id: 900,
    manager_name: 'Hira Malik',
    total_income: 130800,
    avatar: 'https://picsum.photos/seed/employee-102/200/200',
    assigned_clients: ['Acme Corp', 'Nexa Health'],
    skills: ['Delivery Planning', 'Mentoring', 'Architecture Reviews'],
    updates: [
      { id: 1, title: 'Team Planning', date: '2026-02-15', detail: 'Finalized sprint staffing for ERP module migration.' },
      { id: 2, title: 'Client Review', date: '2026-02-01', detail: 'Aligned engineering roadmap with client stakeholders.' },
    ],
  },
  {
    id: 101,
    first_name: 'Muhammad',
    last_name: 'Asnan',
    designation: 'Senior Software Engineer',
    department: 'Engineering',
    company: 'Telerelation',
    phone: '+1 (555) 123-4567',
    email: 'asnan@telerelation.com',
    location: 'New York, NY',
    employment_type: 'Full Time',
    date_joined: '2019-03-04',
    left_at: null,
    is_active: true,
    manager_id: 102,
    manager_name: 'Areeb Hassan',
    total_income: 101400,
    avatar: 'https://picsum.photos/seed/employee-101/200/200',
    assigned_clients: ['Acme Corp'],
    skills: ['React', 'TypeScript', 'System Design'],
    updates: [
      { id: 1, title: 'Leave Request', date: '2026-02-21', detail: 'Submitted annual leave request for March.' },
      { id: 2, title: 'Module Delivery', date: '2026-02-11', detail: 'Delivered profile module migration to staging.' },
    ],
  },
  {
    id: 103,
    first_name: 'Sarah',
    last_name: 'Khan',
    designation: 'Product Designer',
    department: 'Design',
    company: 'Telerelation',
    phone: '+1 (555) 733-1190',
    email: 'sarah.khan@telerelation.com',
    location: 'Seattle, WA',
    employment_type: 'Full Time',
    date_joined: '2020-09-14',
    left_at: null,
    is_active: true,
    manager_id: 102,
    manager_name: 'Areeb Hassan',
    total_income: 93600,
    avatar: 'https://picsum.photos/seed/employee-103/200/200',
    assigned_clients: ['Acme Corp', 'BlueWave Retail'],
    skills: ['Product Design', 'UX Research', 'Design Systems'],
    updates: [
      { id: 1, title: 'Design QA', date: '2026-02-20', detail: 'Prepared QA handoff for leave workflow screens.' },
      { id: 2, title: 'Usability Session', date: '2026-01-30', detail: 'Ran moderated tests for request composer flow.' },
    ],
  },
  {
    id: 104,
    first_name: 'Bilal',
    last_name: 'Ahmed',
    designation: 'Backend Engineer',
    department: 'Engineering',
    company: 'Telerelation',
    phone: '+1 (555) 455-7721',
    email: 'bilal.ahmed@telerelation.com',
    location: 'Dallas, TX',
    employment_type: 'Full Time',
    date_joined: '2021-06-01',
    left_at: null,
    is_active: true,
    manager_id: 102,
    manager_name: 'Areeb Hassan',
    total_income: 94800,
    avatar: 'https://picsum.photos/seed/employee-104/200/200',
    assigned_clients: ['Acme Corp'],
    skills: ['Node.js', 'API Design', 'PostgreSQL'],
    updates: [
      { id: 1, title: 'API Stability', date: '2026-02-16', detail: 'Patched leave approval API for status transitions.' },
      { id: 2, title: 'Monitoring', date: '2026-02-03', detail: 'Added latency dashboard for ERP core endpoints.' },
    ],
  },
  {
    id: 105,
    first_name: 'Zain',
    last_name: 'Ali',
    designation: 'QA Engineer',
    department: 'Quality Assurance',
    company: 'Telerelation',
    phone: '+1 (555) 211-9444',
    email: 'zain.ali@telerelation.com',
    location: 'Lahore, PK',
    employment_type: 'Full Time',
    date_joined: '2022-02-11',
    left_at: null,
    is_active: true,
    manager_id: 102,
    manager_name: 'Areeb Hassan',
    total_income: 77400,
    avatar: 'https://picsum.photos/seed/employee-105/200/200',
    assigned_clients: ['Acme Corp', 'Nexa Health'],
    skills: ['Automation Testing', 'Regression Planning', 'Test Design'],
    updates: [
      { id: 1, title: 'Regression Suite', date: '2026-02-18', detail: 'Completed regression run for leaves and profile modules.' },
      { id: 2, title: 'Bug Bash', date: '2026-01-28', detail: 'Coordinated UAT fixes with frontend and backend teams.' },
    ],
  },
  {
    id: 106,
    first_name: 'Emma',
    last_name: 'Collins',
    designation: 'Finance Analyst',
    department: 'Finance',
    company: 'Telerelation',
    phone: '+1 (555) 401-2299',
    email: 'emma.collins@telerelation.com',
    location: 'Boston, MA',
    employment_type: 'Contract',
    date_joined: '2023-08-07',
    left_at: null,
    is_active: true,
    manager_id: 900,
    manager_name: 'Hira Malik',
    total_income: 82200,
    avatar: 'https://picsum.photos/seed/employee-106/200/200',
    assigned_clients: ['BlueWave Retail'],
    skills: ['Payroll Controls', 'Variance Analysis', 'Reporting'],
    updates: [
      { id: 1, title: 'Payroll Review', date: '2026-02-14', detail: 'Published payroll reconciliation for February.' },
      { id: 2, title: 'Invoice Audit', date: '2026-01-22', detail: 'Validated invoice mapping for three active clients.' },
    ],
  },
  {
    id: 107,
    first_name: 'Sana',
    last_name: 'Noor',
    designation: 'Operations Lead',
    department: 'Operations',
    company: 'Telerelation',
    phone: '+1 (555) 301-8801',
    email: 'sana.noor@telerelation.com',
    location: 'Karachi, PK',
    employment_type: 'Full Time',
    date_joined: '2019-10-20',
    left_at: '2025-12-31',
    is_active: false,
    manager_id: 900,
    manager_name: 'Hira Malik',
    total_income: 112800,
    avatar: 'https://picsum.photos/seed/employee-107/200/200',
    assigned_clients: [],
    skills: ['Delivery Ops', 'SLA Governance', 'Escalation Handling'],
    updates: [
      { id: 1, title: 'Exit Completed', date: '2025-12-31', detail: 'Offboarding completed and handover confirmed.' },
      { id: 2, title: 'Knowledge Transfer', date: '2025-12-15', detail: 'Transferred operational dashboards to HR ops team.' },
    ],
  },
  {
    id: 108,
    first_name: 'Omar',
    last_name: 'Siddiqui',
    designation: 'Recruiter',
    department: 'Talent Acquisition',
    company: 'Telerelation',
    phone: '+1 (555) 782-6011',
    email: 'omar.siddiqui@telerelation.com',
    location: 'Dubai, UAE',
    employment_type: 'Full Time',
    date_joined: '2024-01-08',
    left_at: null,
    is_active: true,
    manager_id: 900,
    manager_name: 'Hira Malik',
    total_income: 70800,
    avatar: 'https://picsum.photos/seed/employee-108/200/200',
    assigned_clients: ['Nexa Health'],
    skills: ['Talent Sourcing', 'Screening', 'Interview Coordination'],
    updates: [
      { id: 1, title: 'Hiring Pipeline', date: '2026-02-12', detail: 'Moved two candidates to final interview stage.' },
      { id: 2, title: 'Job Brief', date: '2026-01-29', detail: 'Created role brief for frontend engineer opening.' },
    ],
  },
];

const managerTeam: Record<number, number[]> = {
  102: [101, 103, 104, 105],
  900: [102, 101, 103, 104, 105, 106, 107, 108],
};

const clientAssignments: Record<number, number[]> = {
  1201: [101, 103, 104, 105],
};

const deepClone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const fullName = (employee: EmployeeRecord) => `${employee.first_name} ${employee.last_name}`;

const uniqueById = (employees: EmployeeRecord[]) => {
  const result: EmployeeRecord[] = [];
  const seen = new Set<number>();

  for (const employee of employees) {
    if (!seen.has(employee.id)) {
      seen.add(employee.id);
      result.push(employee);
    }
  }

  return result;
};

const yearsSince = (isoDate: string) => {
  const start = new Date(isoDate);
  if (Number.isNaN(start.getTime())) return 0;
  const diff = Date.now() - start.getTime();
  return Math.max(0, diff / (1000 * 60 * 60 * 24 * 365.25));
};

const scopeMeta = (role: UserRole) => {
  if (role === UserRole.ADMIN) {
    return {
      label: 'Organization Directory',
      description: 'Complete workforce records and reporting structure.',
      canManage: true,
      canViewCompensation: true,
    };
  }
  if (role === UserRole.HR) {
    return {
      label: 'People Directory',
      description: 'Organization-wide directory and reporting structure.',
      canManage: true,
      canViewCompensation: false,
    };
  }
  if (role === UserRole.MANAGER) {
    return {
      label: 'People Directory',
      description: 'Browse people across the organization and org hierarchy.',
      canManage: true,
      canViewCompensation: false,
    };
  }
  if (role === UserRole.CLIENT) {
    return {
      label: 'Assigned Team',
      description: 'Employees assigned to your account and current delivery scope.',
      canManage: false,
      canViewCompensation: false,
    };
  }
  return {
    label: 'People Directory',
    description: 'Browse people across the organization and org hierarchy.',
    canManage: false,
    canViewCompensation: false,
  };
};

const employeesForRole = (userId: number, role: UserRole) => {
  if (role === UserRole.ADMIN || role === UserRole.HR || role === UserRole.MANAGER || role === UserRole.EMPLOYEE) {
    return employeesDb;
  }

  if (role === UserRole.CLIENT) {
    const assignedIds = clientAssignments[userId] || [];
    return employeesDb.filter((employee) => assignedIds.includes(employee.id));
  }

  const me = employeesDb.find((employee) => employee.id === userId);
  if (!me) return [];

  const peers = employeesDb.filter((employee) => employee.manager_id && employee.manager_id === me.manager_id);
  const manager = me.manager_id ? employeesDb.find((employee) => employee.id === me.manager_id) : null;
  return uniqueById([...peers, me, ...(manager ? [manager] : [])]);
};

const summarizeDepartments = (employees: EmployeeRecord[]) => {
  const counts = new Map<string, number>();

  for (const employee of employees) {
    counts.set(employee.department, (counts.get(employee.department) || 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
};

export const mockEmployeesService = {
  async getWorkspace(userId: number, role: UserRole): Promise<EmployeeWorkspaceData> {
    await wait();
    const scoped = employeesForRole(userId, role).sort((a, b) => Number(b.is_active) - Number(a.is_active) || fullName(a).localeCompare(fullName(b)));
    const orgHierarchy = employeesDb.slice().sort((a, b) => {
      if (a.manager_id === null && b.manager_id !== null) return -1;
      if (a.manager_id !== null && b.manager_id === null) return 1;
      return fullName(a).localeCompare(fullName(b));
    });
    const active = scoped.filter((employee) => employee.is_active).length;
    const averageTenureYears =
      scoped.length === 0 ? 0 : Number((scoped.reduce((sum, employee) => sum + yearsSince(employee.date_joined), 0) / scoped.length).toFixed(1));
    const scope = scopeMeta(role);

    return deepClone({
      scopeLabel: scope.label,
      scopeDescription: scope.description,
      employees: scoped,
      organizationEmployees: orgHierarchy,
      departmentSummary: summarizeDepartments(scoped),
      metrics: {
        total: scoped.length,
        active,
        inactive: scoped.length - active,
        averageTenureYears,
      },
      canManageRecords: scope.canManage,
      canViewCompensation: scope.canViewCompensation,
    });
  },
};
