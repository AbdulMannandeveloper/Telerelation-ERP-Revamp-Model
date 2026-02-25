import { UserRole } from '../types';

const wait = (ms = 160) => new Promise((resolve) => setTimeout(resolve, ms));

export type ProfileTab = 'overview' | 'docs' | 'engagement' | 'performance';

export interface CareerEntry {
  id: number;
  title: string;
  period: string;
  summary: string;
  current?: boolean;
}

export interface ContractRecord {
  id: number;
  title: string;
  signedOn: string;
}

export interface PayslipRecord {
  id: number;
  month: string;
  processedOn: string;
  amount: string;
  year: number;
}

export interface AppraisalRecord {
  id: number;
  cycle: string;
  reviewer: string;
  summary: string;
  result: string;
  completed: boolean;
}

export interface ClientMetric {
  id: number;
  label: string;
  value: string;
}

export interface ClientContact {
  id: number;
  name: string;
  role: string;
  email: string;
}

export interface TeamMemberSnapshot {
  id: number;
  name: string;
  role: string;
  availability: 'Available' | 'On Leave' | 'Limited';
}

export interface ProfileWorkspaceData {
  name: string;
  title: string;
  avatar: string;
  contactEmail: string;
  contactPhone: string;
  location: string;
  joinedOn: string;
  skills: string[];
  timeline: CareerEntry[];
  contracts: ContractRecord[];
  payslips: PayslipRecord[];
  appraisals: AppraisalRecord[];
  clientMetrics: ClientMetric[];
  clientContacts: ClientContact[];
  assignedTeam: TeamMemberSnapshot[];
}

const internalProfiles: Record<number, Omit<ProfileWorkspaceData, 'title'>> = {
  101: {
    name: 'Muhammad Asnan',
    avatar: 'https://picsum.photos/seed/profile-101/220/220',
    contactEmail: 'asnan@telerelation.com',
    contactPhone: '+1 (555) 123-4567',
    location: 'New York, NY',
    joinedOn: 'March 2019',
    skills: ['TypeScript', 'React', 'System Design', 'Team Collaboration', 'API Integrations', 'Documentation'],
    timeline: [
      {
        id: 1,
        title: 'Senior Software Engineer',
        period: '2024 - Present',
        summary: 'Leading ERP frontend modernization and driving module migration from legacy UI.',
        current: true,
      },
      {
        id: 2,
        title: 'Software Engineer',
        period: '2021 - 2024',
        summary: 'Built employee-facing modules and improved end-to-end leave and payroll user flows.',
      },
    ],
    contracts: [{ id: 1, title: 'Full Time Employment Contract', signedOn: 'Jan 12, 2024' }],
    payslips: [
      { id: 1, month: 'February 2026', processedOn: 'Feb 28', amount: '$8,450.00', year: 2026 },
      { id: 2, month: 'January 2026', processedOn: 'Jan 31', amount: '$8,450.00', year: 2026 },
      { id: 3, month: 'December 2025', processedOn: 'Dec 31', amount: '$8,100.00', year: 2025 },
    ],
    appraisals: [
      {
        id: 1,
        cycle: '2025 Annual Review',
        reviewer: 'Areeb Hassan',
        summary: 'Consistent delivery and strong ownership in cross-team initiatives.',
        result: 'Exceeds Expectations',
        completed: true,
      },
      {
        id: 2,
        cycle: '2024 Mid-Year Review',
        reviewer: 'Hira Malik',
        summary: 'Solid execution and improved stakeholder communication.',
        result: 'Completed',
        completed: false,
      },
    ],
    clientMetrics: [],
    clientContacts: [],
    assignedTeam: [],
  },
  102: {
    name: 'Areeb Hassan',
    avatar: 'https://picsum.photos/seed/profile-102/220/220',
    contactEmail: 'areeb@telerelation.com',
    contactPhone: '+1 (555) 987-2040',
    location: 'Austin, TX',
    joinedOn: 'July 2018',
    skills: ['People Management', 'Delivery Planning', 'Performance Reviews', 'Resource Allocation', 'Client Communication'],
    timeline: [
      {
        id: 1,
        title: 'Engineering Manager',
        period: '2023 - Present',
        summary: 'Managing product engineering squads and delivery quality for ERP modules.',
        current: true,
      },
      {
        id: 2,
        title: 'Team Lead',
        period: '2020 - 2023',
        summary: 'Coordinated project execution and mentored engineers across product teams.',
      },
    ],
    contracts: [{ id: 1, title: 'Leadership Employment Agreement', signedOn: 'Apr 03, 2023' }],
    payslips: [
      { id: 1, month: 'February 2026', processedOn: 'Feb 28', amount: '$10,900.00', year: 2026 },
      { id: 2, month: 'January 2026', processedOn: 'Jan 31', amount: '$10,900.00', year: 2026 },
      { id: 3, month: 'December 2025', processedOn: 'Dec 31', amount: '$10,500.00', year: 2025 },
    ],
    appraisals: [
      {
        id: 1,
        cycle: '2025 Leadership Review',
        reviewer: 'Hira Malik',
        summary: 'Excellent team leadership and decision quality during high-pressure releases.',
        result: 'Exceeds Expectations',
        completed: true,
      },
      {
        id: 2,
        cycle: '2024 Year-End Review',
        reviewer: 'Executive Panel',
        summary: 'Strong growth in execution discipline and mentorship impact.',
        result: 'Completed',
        completed: false,
      },
    ],
    clientMetrics: [],
    clientContacts: [],
    assignedTeam: [],
  },
  900: {
    name: 'Hira Malik',
    avatar: 'https://picsum.photos/seed/profile-900/220/220',
    contactEmail: 'hira@telerelation.com',
    contactPhone: '+1 (555) 881-0402',
    location: 'Chicago, IL',
    joinedOn: 'May 2017',
    skills: ['HR Operations', 'Policy Design', 'Workforce Planning', 'Compliance', 'Performance Governance'],
    timeline: [
      {
        id: 1,
        title: 'HR Director',
        period: '2022 - Present',
        summary: 'Driving people operations strategy and final governance on leave and appraisal cycles.',
        current: true,
      },
      {
        id: 2,
        title: 'Senior HR Manager',
        period: '2019 - 2022',
        summary: 'Scaled HR processes and introduced performance calibration frameworks.',
      },
    ],
    contracts: [{ id: 1, title: 'Executive Employment Contract', signedOn: 'Sep 08, 2022' }],
    payslips: [
      { id: 1, month: 'February 2026', processedOn: 'Feb 28', amount: '$11,800.00', year: 2026 },
      { id: 2, month: 'January 2026', processedOn: 'Jan 31', amount: '$11,800.00', year: 2026 },
      { id: 3, month: 'December 2025', processedOn: 'Dec 31', amount: '$11,450.00', year: 2025 },
    ],
    appraisals: [
      {
        id: 1,
        cycle: '2025 Leadership Review',
        reviewer: 'Board Review Committee',
        summary: 'Improved policy compliance and reduced HR process lead time across teams.',
        result: 'Exceeds Expectations',
        completed: true,
      },
      {
        id: 2,
        cycle: '2024 Mid-Year Review',
        reviewer: 'Executive Committee',
        summary: 'Good execution and strong change management across HR transformation initiatives.',
        result: 'Completed',
        completed: false,
      },
    ],
    clientMetrics: [],
    clientContacts: [],
    assignedTeam: [],
  },
};

const clientProfile: Omit<ProfileWorkspaceData, 'title'> = {
  name: 'Acme Client Admin',
  avatar: 'https://picsum.photos/seed/profile-1201/220/220',
  contactEmail: 'client.admin@acme.com',
  contactPhone: '+1 (555) 440-1020',
  location: 'San Francisco, CA',
  joinedOn: 'January 2022',
  skills: ['Delivery Governance', 'Resource Planning', 'Risk Review', 'Vendor Coordination', 'Stakeholder Reporting'],
  timeline: [
    {
      id: 1,
      title: 'Client Program Lead',
      period: '2022 - Present',
      summary: 'Overseeing delivery governance and multi-stage leave approvals for assigned teams.',
      current: true,
    },
    {
      id: 2,
      title: 'Operations Specialist',
      period: '2019 - 2022',
      summary: 'Managed service quality reporting and quarterly planning across vendor teams.',
    },
  ],
  contracts: [
    { id: 1, title: 'Master Services Agreement (MSA)', signedOn: 'Jan 20, 2022' },
    { id: 2, title: 'Statement of Work - ERP Delivery', signedOn: 'Feb 03, 2026' },
  ],
  payslips: [],
  appraisals: [
    {
      id: 1,
      cycle: '2025 Partner Review',
      reviewer: 'Account Director',
      summary: 'Strong coordination and decision clarity in cross-company approval workflows.',
      result: 'Exceeds Expectations',
      completed: true,
    },
    {
      id: 2,
      cycle: '2024 Partner Review',
      reviewer: 'Account Director',
      summary: 'Consistent contribution to delivery alignment and risk visibility.',
      result: 'Completed',
      completed: false,
    },
  ],
  clientMetrics: [
    { id: 1, label: 'Active Projects', value: '4' },
    { id: 2, label: 'Assigned Team', value: '12 Members' },
    { id: 3, label: 'Pending Leave Approvals', value: '3' },
    { id: 4, label: 'Avg SLA Compliance', value: '97.4%' },
  ],
  clientContacts: [
    { id: 1, name: 'Hira Malik', role: 'HR Director', email: 'hira@telerelation.com' },
    { id: 2, name: 'Areeb Hassan', role: 'Engineering Manager', email: 'areeb@telerelation.com' },
    { id: 3, name: 'Muhammad Asnan', role: 'Senior Software Engineer', email: 'asnan@telerelation.com' },
  ],
  assignedTeam: [
    { id: 101, name: 'Muhammad Asnan', role: 'Senior Software Engineer', availability: 'Available' },
    { id: 103, name: 'Sarah Khan', role: 'Product Designer', availability: 'Limited' },
    { id: 104, name: 'Bilal Ahmed', role: 'Backend Engineer', availability: 'On Leave' },
  ],
};

const titleByRole: Record<UserRole, string> = {
  [UserRole.EMPLOYEE]: 'Senior Software Engineer',
  [UserRole.MANAGER]: 'Engineering Manager',
  [UserRole.HR]: 'HR Director',
  [UserRole.ADMIN]: 'Super Admin',
  [UserRole.CLIENT]: 'Client Program Lead',
};

export const mockProfileService = {
  async getWorkspace(userId: number, role: UserRole): Promise<ProfileWorkspaceData> {
    await wait();
    if (role === UserRole.CLIENT) {
      return {
        ...clientProfile,
        title: titleByRole[role],
      };
    }

    const base = internalProfiles[userId] || internalProfiles[101];
    return {
      ...base,
      title: titleByRole[role],
    };
  },
};

