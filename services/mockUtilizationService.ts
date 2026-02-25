import { UserRole } from '../types';

export type UtilizationStatus = 'pending' | 'approved' | 'declined';

export interface WorkCategory {
  id: number;
  name: string;
}

export interface UtilizationItem {
  category_id: number;
  category_name: string;
  utilization_hours: number;
}

export interface UtilizationRecord {
  id: number;
  date: string;
  employee_id: number;
  employee_name: string;
  manager_id: number;
  manager_name: string;
  status: UtilizationStatus;
  note: string;
  manager_comment: string | null;
  created_at: string;
  items: UtilizationItem[];
  total_hours: number;
}

export interface UtilizationWorkspaceData {
  role_label: string;
  can_submit: boolean;
  can_manage: boolean;
  categories: WorkCategory[];
  my_entries: UtilizationRecord[];
  manager_queue: UtilizationRecord[];
  team_records: UtilizationRecord[];
  metrics: {
    submitted: number;
    approved: number;
    pending: number;
    average_hours: number;
  };
}

export interface CreateUtilizationPayload {
  date: string;
  note: string;
  items: { category_id: number; utilization_hours: number }[];
}

const wait = (ms = 180) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const employees: Record<number, { name: string; manager_id: number; manager_name: string }> = {
  101: { name: 'Muhammad Asnan', manager_id: 102, manager_name: 'Areeb Hassan' },
  102: { name: 'Areeb Hassan', manager_id: 900, manager_name: 'Hira Malik' },
  103: { name: 'Sarah Khan', manager_id: 102, manager_name: 'Areeb Hassan' },
  104: { name: 'Bilal Ahmed', manager_id: 102, manager_name: 'Areeb Hassan' },
  105: { name: 'Zain Ali', manager_id: 102, manager_name: 'Areeb Hassan' },
  106: { name: 'Emma Collins', manager_id: 900, manager_name: 'Hira Malik' },
  900: { name: 'Hira Malik', manager_id: 900, manager_name: 'Hira Malik' },
};

const categoriesDb: WorkCategory[] = [
  { id: 1, name: 'Project Delivery' },
  { id: 2, name: 'Client Communication' },
  { id: 3, name: 'Internal Meetings' },
  { id: 4, name: 'Training & Learning' },
  { id: 5, name: 'Support / Maintenance' },
  { id: 6, name: 'Documentation' },
];

const categoryNameById = (id: number) => categoriesDb.find((item) => item.id === id)?.name || 'Unknown';

let recordsDb: UtilizationRecord[] = [
  {
    id: 11001,
    date: '2026-02-18',
    employee_id: 101,
    employee_name: 'Muhammad Asnan',
    manager_id: 102,
    manager_name: 'Areeb Hassan',
    status: 'approved',
    note: 'Sprint delivery and bug fixes for leaves module.',
    manager_comment: 'Good utilization split and clear notes.',
    created_at: '2026-02-18T18:10:00Z',
    items: [
      { category_id: 1, category_name: 'Project Delivery', utilization_hours: 6 },
      { category_id: 5, category_name: 'Support / Maintenance', utilization_hours: 2 },
    ],
    total_hours: 8,
  },
  {
    id: 11002,
    date: '2026-02-19',
    employee_id: 101,
    employee_name: 'Muhammad Asnan',
    manager_id: 102,
    manager_name: 'Areeb Hassan',
    status: 'pending',
    note: 'Worked on profile and finance module polish.',
    manager_comment: null,
    created_at: '2026-02-19T18:02:00Z',
    items: [
      { category_id: 1, category_name: 'Project Delivery', utilization_hours: 7 },
      { category_id: 3, category_name: 'Internal Meetings', utilization_hours: 1 },
    ],
    total_hours: 8,
  },
  {
    id: 11003,
    date: '2026-02-19',
    employee_id: 103,
    employee_name: 'Sarah Khan',
    manager_id: 102,
    manager_name: 'Areeb Hassan',
    status: 'pending',
    note: 'Design QA and component consistency checks.',
    manager_comment: null,
    created_at: '2026-02-19T17:40:00Z',
    items: [
      { category_id: 1, category_name: 'Project Delivery', utilization_hours: 5 },
      { category_id: 6, category_name: 'Documentation', utilization_hours: 2 },
      { category_id: 3, category_name: 'Internal Meetings', utilization_hours: 1 },
    ],
    total_hours: 8,
  },
  {
    id: 11004,
    date: '2026-02-20',
    employee_id: 104,
    employee_name: 'Bilal Ahmed',
    manager_id: 102,
    manager_name: 'Areeb Hassan',
    status: 'declined',
    note: 'API fixes and staging deployments.',
    manager_comment: 'Please split by actual categories with accurate hours.',
    created_at: '2026-02-20T18:22:00Z',
    items: [{ category_id: 5, category_name: 'Support / Maintenance', utilization_hours: 9 }],
    total_hours: 9,
  },
  {
    id: 11005,
    date: '2026-02-20',
    employee_id: 106,
    employee_name: 'Emma Collins',
    manager_id: 900,
    manager_name: 'Hira Malik',
    status: 'pending',
    note: 'Payroll reconciliation and invoice validation.',
    manager_comment: null,
    created_at: '2026-02-20T17:59:00Z',
    items: [
      { category_id: 1, category_name: 'Project Delivery', utilization_hours: 4 },
      { category_id: 2, category_name: 'Client Communication', utilization_hours: 2 },
      { category_id: 6, category_name: 'Documentation', utilization_hours: 2 },
    ],
    total_hours: 8,
  },
];

const managerTeamIds: Record<number, number[]> = {
  102: [101, 103, 104, 105],
  900: [102, 101, 103, 104, 105, 106],
};

const roleLabel = (role: UserRole) => {
  if (role === UserRole.EMPLOYEE) return 'My Utilization';
  if (role === UserRole.MANAGER) return 'Manager Utilization Workspace';
  if (role === UserRole.HR) return 'HR Utilization Oversight';
  if (role === UserRole.ADMIN) return 'Utilization Governance Console';
  return 'Utilization';
};

const canSubmit = (role: UserRole) => [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR, UserRole.ADMIN].includes(role);
const canManage = (role: UserRole) => [UserRole.MANAGER, UserRole.HR, UserRole.ADMIN].includes(role);

const scopeRecords = (userId: number, role: UserRole) => {
  const myEntries = recordsDb.filter((item) => item.employee_id === userId);

  if (role === UserRole.MANAGER) {
    const teamIds = new Set(managerTeamIds[userId] || []);
    const team = recordsDb.filter((item) => teamIds.has(item.employee_id));
    return {
      myEntries,
      queue: team.filter((item) => item.status === 'pending'),
      teamRecords: team,
    };
  }

  if (role === UserRole.HR || role === UserRole.ADMIN) {
    return {
      myEntries,
      queue: recordsDb.filter((item) => item.status === 'pending'),
      teamRecords: [...recordsDb],
    };
  }

  return {
    myEntries,
    queue: [] as UtilizationRecord[],
    teamRecords: [] as UtilizationRecord[],
  };
};

const metricsFrom = (entries: UtilizationRecord[]) => {
  const submitted = entries.length;
  const approved = entries.filter((item) => item.status === 'approved').length;
  const pending = entries.filter((item) => item.status === 'pending').length;
  const average_hours =
    entries.length === 0 ? 0 : Number((entries.reduce((sum, item) => sum + item.total_hours, 0) / entries.length).toFixed(1));

  return {
    submitted,
    approved,
    pending,
    average_hours,
  };
};

export const mockUtilizationService = {
  async getWorkspace(userId: number, role: UserRole): Promise<UtilizationWorkspaceData | null> {
    await wait();

    if (role === UserRole.CLIENT) return null;

    const scoped = scopeRecords(userId, role);

    return {
      role_label: roleLabel(role),
      can_submit: canSubmit(role),
      can_manage: canManage(role),
      categories: clone(categoriesDb),
      my_entries: clone(scoped.myEntries).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      manager_queue: clone(scoped.queue).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
      team_records: clone(scoped.teamRecords).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      metrics: metricsFrom(scoped.myEntries),
    };
  },

  async submitMyUtilization(userId: number, role: UserRole, payload: CreateUtilizationPayload): Promise<UtilizationRecord> {
    await wait();

    if (!canSubmit(role)) {
      throw new Error('You do not have permission to submit utilization.');
    }

    if (!payload.date) {
      throw new Error('Date is required.');
    }

    if (!payload.note.trim()) {
      throw new Error('Please add a short work note.');
    }

    if (payload.items.length === 0) {
      throw new Error('Add at least one utilization item.');
    }

    const mappedItems = payload.items
      .filter((item) => item.category_id && item.utilization_hours > 0)
      .map((item) => ({
        category_id: item.category_id,
        category_name: categoryNameById(item.category_id),
        utilization_hours: item.utilization_hours,
      }));

    if (mappedItems.length === 0) {
      throw new Error('Please enter valid category and hours.');
    }

    const total_hours = mappedItems.reduce((sum, item) => sum + item.utilization_hours, 0);
    if (total_hours > 12) {
      throw new Error('Total utilization hours cannot exceed 12 for a day.');
    }

    const employee = employees[userId] || {
      name: `Employee ${userId}`,
      manager_id: 900,
      manager_name: 'Hira Malik',
    };

    const record: UtilizationRecord = {
      id: Math.max(0, ...recordsDb.map((item) => item.id)) + 1,
      date: payload.date,
      employee_id: userId,
      employee_name: employee.name,
      manager_id: employee.manager_id,
      manager_name: employee.manager_name,
      status: 'pending',
      note: payload.note.trim(),
      manager_comment: null,
      created_at: new Date().toISOString(),
      items: mappedItems,
      total_hours,
    };

    recordsDb = [record, ...recordsDb];
    return clone(record);
  },

  async reviewUtilization(
    role: UserRole,
    userId: number,
    recordId: number,
    action: 'approved' | 'declined',
    comment: string
  ): Promise<UtilizationRecord> {
    await wait();

    if (!canManage(role)) {
      throw new Error('You do not have permission to review utilization entries.');
    }

    const record = recordsDb.find((item) => item.id === recordId);
    if (!record) {
      throw new Error('Utilization entry not found.');
    }

    if (record.status !== 'pending') {
      throw new Error('This entry has already been reviewed.');
    }

    if (!comment.trim()) {
      throw new Error('Please add a review comment.');
    }

    if (role === UserRole.MANAGER) {
      const teamIds = new Set(managerTeamIds[userId] || []);
      if (!teamIds.has(record.employee_id)) {
        throw new Error('Managers can review only their team entries.');
      }
    }

    record.status = action;
    record.manager_comment = comment.trim();

    return clone(record);
  },
};
