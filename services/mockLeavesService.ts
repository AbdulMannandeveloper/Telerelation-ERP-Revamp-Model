import { LeaveBalance, LeaveRequest, LeaveWorkspaceData, UserRole } from '../types';

const wait = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms));

const employeeNames: Record<number, string> = {
  101: 'Muhammad Asnan',
  102: 'Areeb Hassan',
  103: 'Sarah Khan',
  104: 'Bilal Ahmed',
  900: 'Hira Malik',
  1201: 'Acme Client Admin',
};

const managerTeam: Record<number, number[]> = {
  102: [101, 103, 104],
};

const clientAssignments: Record<number, number[]> = {
  1201: [101, 103, 104],
};

let balancesByEmployee: Record<number, LeaveBalance[]> = {
  101: [
    {
      id: 5001,
      leave_type: 1,
      leave_type_description: 'Annual Leave',
      max_leaves_allowed: 20,
      remaining_leaves: 12,
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
    {
      id: 5002,
      leave_type: 2,
      leave_type_description: 'Sick Leave',
      max_leaves_allowed: 10,
      remaining_leaves: 5,
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
    {
      id: 5003,
      leave_type: 3,
      leave_type_description: 'Home Leave',
      max_leaves_allowed: 24,
      remaining_leaves: 16,
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
  ],
  102: [
    {
      id: 5101,
      leave_type: 1,
      leave_type_description: 'Annual Leave',
      max_leaves_allowed: 24,
      remaining_leaves: 18,
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
    {
      id: 5102,
      leave_type: 2,
      leave_type_description: 'Sick Leave',
      max_leaves_allowed: 10,
      remaining_leaves: 7,
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
    {
      id: 5103,
      leave_type: 3,
      leave_type_description: 'Home Leave',
      max_leaves_allowed: 24,
      remaining_leaves: 18,
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
  ],
  103: [
    {
      id: 5301,
      leave_type: 1,
      leave_type_description: 'Annual Leave',
      max_leaves_allowed: 20,
      remaining_leaves: 14,
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
    {
      id: 5302,
      leave_type: 2,
      leave_type_description: 'Sick Leave',
      max_leaves_allowed: 10,
      remaining_leaves: 8,
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
    {
      id: 5303,
      leave_type: 3,
      leave_type_description: 'Home Leave',
      max_leaves_allowed: 24,
      remaining_leaves: 19,
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
  ],
  104: [
    {
      id: 5402,
      leave_type: 1,
      leave_type_description: 'Annual Leave',
      max_leaves_allowed: 20,
      remaining_leaves: 15,
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
    {
      id: 5401,
      leave_type: 2,
      leave_type_description: 'Sick Leave',
      max_leaves_allowed: 10,
      remaining_leaves: 6,
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
    {
      id: 5403,
      leave_type: 3,
      leave_type_description: 'Home Leave',
      max_leaves_allowed: 24,
      remaining_leaves: 20,
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
  ],
  900: [
    {
      id: 5901,
      leave_type: 1,
      leave_type_description: 'Annual Leave',
      max_leaves_allowed: 24,
      remaining_leaves: 16,
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
    {
      id: 5902,
      leave_type: 2,
      leave_type_description: 'Sick Leave',
      max_leaves_allowed: 10,
      remaining_leaves: 9,
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
    {
      id: 5903,
      leave_type: 3,
      leave_type_description: 'Home Leave',
      max_leaves_allowed: 24,
      remaining_leaves: 19,
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
  ],
  1201: [
    {
      id: 6201,
      leave_type: 1,
      leave_type_description: 'Annual Leave',
      max_leaves_allowed: 20,
      remaining_leaves: 18,
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
    {
      id: 6202,
      leave_type: 2,
      leave_type_description: 'Sick Leave',
      max_leaves_allowed: 10,
      remaining_leaves: 9,
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
    {
      id: 6203,
      leave_type: 3,
      leave_type_description: 'Home Leave',
      max_leaves_allowed: 24,
      remaining_leaves: 22,
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
  ],
};

let requests: LeaveRequest[] = [
  {
    id: 7001,
    employee_id: 101,
    employee_name: 'Muhammad Asnan',
    leave_info_id: 5002,
    leave_type_description: 'Sick Leave',
    start_date: '2026-02-12',
    end_date: '2026-02-13',
    leave_status: 'A',
    reason: 'Flu and rest',
    handoff_note: 'Code review queue handed over to Bilal.',
    comments: 'Approved. Get well soon.',
    requested_at: '2026-02-10T09:30:00.000Z',
  },
  {
    id: 7002,
    employee_id: 101,
    employee_name: 'Muhammad Asnan',
    leave_info_id: 5001,
    leave_type_description: 'Annual Leave',
    start_date: '2026-03-20',
    end_date: '2026-03-25',
    leave_status: 'P',
    reason: 'Family trip',
    handoff_note: 'Sprint handoff document is updated in Notion.',
    comments: null,
    requested_at: '2026-02-21T11:10:00.000Z',
  },
  {
    id: 7003,
    employee_id: 103,
    employee_name: 'Sarah Khan',
    leave_info_id: 5301,
    leave_type_description: 'Annual Leave',
    start_date: '2026-02-26',
    end_date: '2026-02-28',
    leave_status: 'MA',
    reason: 'Family event',
    handoff_note: 'Design QA handoff shared in Jira ticket.',
    comments: 'Manager approved. Awaiting HR.',
    requested_at: '2026-02-20T07:45:00.000Z',
  },
  {
    id: 7004,
    employee_id: 104,
    employee_name: 'Bilal Ahmed',
    leave_info_id: 5401,
    leave_type_description: 'Sick Leave',
    start_date: '2026-02-08',
    end_date: '2026-02-09',
    leave_status: 'MD',
    reason: 'Medical checkup',
    handoff_note: 'Database support plan was not provided.',
    comments: 'Declined due to release risk.',
    requested_at: '2026-02-07T09:10:00.000Z',
  },
];

let requestId = 7100;

const sortDesc = (rows: LeaveRequest[]) => rows.sort((a, b) => new Date(b.requested_at).getTime() - new Date(a.requested_at).getTime());

const workingDays = (start: string, end: string) => {
  const startDate = new Date(start);
  const endDate = new Date(end);
  if (endDate < startDate) return 0;

  let count = 0;
  const current = new Date(startDate);

  while (current <= endDate) {
    const day = current.getDay();
    if (day !== 0 && day !== 6) count += 1;
    current.setDate(current.getDate() + 1);
  }

  return count;
};

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

export const mockLeavesService = {
  async getWorkspace(employeeId: number, role: UserRole): Promise<LeaveWorkspaceData> {
    await wait();

    const myRequests = sortDesc(requests.filter((item) => item.employee_id === employeeId));

    const managerQueue = role === UserRole.ADMIN
      ? sortDesc(requests.filter((item) => item.leave_status === 'P'))
      : role === UserRole.MANAGER
        ? sortDesc(requests.filter((item) => managerTeam[employeeId]?.includes(item.employee_id) && item.leave_status === 'P'))
        : [];

    const clientQueue = role === UserRole.ADMIN
      ? sortDesc(requests.filter((item) => item.leave_status === 'MA'))
      : role === UserRole.CLIENT
        ? sortDesc(requests.filter((item) => clientAssignments[employeeId]?.includes(item.employee_id) && item.leave_status === 'MA'))
        : [];

    const hrQueue = role === UserRole.ADMIN || role === UserRole.HR
      ? sortDesc(requests.filter((item) => item.leave_status === 'CA'))
      : [];

    const managedRecords = role === UserRole.ADMIN || role === UserRole.HR
      ? sortDesc(requests.slice())
      : role === UserRole.MANAGER
        ? sortDesc(requests.filter((item) => managerTeam[employeeId]?.includes(item.employee_id)))
        : role === UserRole.CLIENT
          ? sortDesc(requests.filter((item) => clientAssignments[employeeId]?.includes(item.employee_id)))
          : [];

    return clone({
      balances: balancesByEmployee[employeeId] || [],
      myRequests,
      managerQueue,
      clientQueue,
      hrQueue,
      managedRecords,
    });
  },

  async submitRequest(employeeId: number, payload: {
    leave_info_id: number;
    start_date: string;
    end_date: string;
    reason: string;
    handoff_note: string;
  }) {
    await wait();

    const balance = (balancesByEmployee[employeeId] || []).find((item) => item.id === payload.leave_info_id);

    if (!balance) {
      throw new Error('Leave type assignment not found for this employee.');
    }

    const days = workingDays(payload.start_date, payload.end_date);

    if (days <= 0) {
      throw new Error('Leave request must include at least one working day.');
    }

    if (days > balance.remaining_leaves) {
      throw new Error('Requested days exceed remaining balance.');
    }

    const leave: LeaveRequest = {
      id: requestId,
      employee_id: employeeId,
      employee_name: employeeNames[employeeId] || 'Unknown Employee',
      leave_info_id: payload.leave_info_id,
      leave_type_description: balance.leave_type_description,
      start_date: payload.start_date,
      end_date: payload.end_date,
      leave_status: 'P',
      reason: payload.reason,
      handoff_note: payload.handoff_note,
      comments: null,
      requested_at: new Date().toISOString(),
    };

    requests.push(leave);
    requestId += 1;

    return clone(leave);
  },

  async reviewRequest(role: UserRole, reviewerId: number, leaveId: number, action: 'approve' | 'decline', comment: string) {
    await wait();

    const leave = requests.find((item) => item.id === leaveId);

    if (!leave) {
      throw new Error('Leave request not found.');
    }

    if (role === UserRole.MANAGER) {
      const team = managerTeam[reviewerId] || [];
      if (!team.includes(leave.employee_id) || leave.leave_status !== 'P') {
        throw new Error('Manager can only review pending requests from own team.');
      }

      leave.leave_status = action === 'approve' ? 'MA' : 'MD';
      leave.comments = comment || null;
      return clone(leave);
    }

    if (role === UserRole.CLIENT) {
      const assignedEmployees = clientAssignments[reviewerId] || [];
      if (!assignedEmployees.includes(leave.employee_id) || leave.leave_status !== 'MA') {
        throw new Error('Client can only review manager-approved requests from assigned employees.');
      }

      leave.leave_status = action === 'approve' ? 'CA' : 'CR';
      leave.comments = comment || null;
      return clone(leave);
    }

    if (role === UserRole.HR) {
      if (leave.leave_status !== 'CA') {
        throw new Error('HR can only review client-approved requests.');
      }

      leave.leave_status = action === 'approve' ? 'A' : 'D';
      leave.comments = comment || null;

      if (action === 'approve') {
        const balance = (balancesByEmployee[leave.employee_id] || []).find((item) => item.id === leave.leave_info_id);
        if (balance) {
          balance.remaining_leaves = Math.max(0, balance.remaining_leaves - workingDays(leave.start_date, leave.end_date));
        }
      }

      return clone(leave);
    }

    if (role === UserRole.ADMIN) {
      if (leave.leave_status === 'P') {
        leave.leave_status = action === 'approve' ? 'MA' : 'MD';
        leave.comments = comment || null;
        return clone(leave);
      }

      if (leave.leave_status === 'MA') {
        leave.leave_status = action === 'approve' ? 'CA' : 'CR';
        leave.comments = comment || null;
        return clone(leave);
      }

      if (leave.leave_status === 'CA') {
        leave.leave_status = action === 'approve' ? 'A' : 'D';
        leave.comments = comment || null;

        if (action === 'approve') {
          const balance = (balancesByEmployee[leave.employee_id] || []).find((item) => item.id === leave.leave_info_id);
          if (balance) {
            balance.remaining_leaves = Math.max(0, balance.remaining_leaves - workingDays(leave.start_date, leave.end_date));
          }
        }

        return clone(leave);
      }

      throw new Error('This request is not in a reviewable stage.');
    }

    throw new Error('This role does not have review permissions.');
  },
};
