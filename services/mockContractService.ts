import { UserRole } from '../types';

export type ContractStatus = 'Active' | 'Pending Renewal' | 'Expired';
export type ContractType = 'Permanent' | 'Fixed Term' | 'Contractor';

export interface ContractClause {
  id: number;
  title: string;
  legal_text: string;
}

export interface ContractDocument {
  id: number;
  name: string;
  uploaded_at: string;
  size_kb: number;
}

export interface ContractWorkspaceData {
  employee_name: string;
  employee_designation: string;
  status: ContractStatus;
  contract_type: ContractType;
  contract_start_date: string;
  contract_end_date: string | null;
  probation_months: number;
  notice_period_days: number;
  compensation_currency: string;
  monthly_base_pay: number;
  allowances: number;
  clauses: ContractClause[];
  documents: ContractDocument[];
  can_request_update: boolean;
}

const wait = (ms = 180) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const contractDbByUserId: Record<number, ContractWorkspaceData | null> = {
  101: {
    employee_name: 'Muhammad Asnan',
    employee_designation: 'Senior Software Engineer',
    status: 'Active',
    contract_type: 'Permanent',
    contract_start_date: '2023-04-01',
    contract_end_date: null,
    probation_months: 3,
    notice_period_days: 30,
    compensation_currency: 'USD',
    monthly_base_pay: 6200,
    allowances: 500,
    clauses: [
      {
        id: 1,
        title: 'Employment Scope',
        legal_text:
          'The employee is engaged full-time and is responsible for delivering assigned software modules, sprint goals, and production support duties.',
      },
      {
        id: 2,
        title: 'Confidentiality',
        legal_text:
          'The employee will not disclose proprietary company or client information during or after employment unless authorized in writing.',
      },
      {
        id: 3,
        title: 'Notice & Termination',
        legal_text:
          'Either party may terminate this agreement by providing written notice equal to the agreed notice period, subject to local labor laws.',
      },
      {
        id: 4,
        title: 'Leave Policy Alignment',
        legal_text:
          'Paid leave and unpaid leave usage is governed by company leave policies and approved through official ERP workflow.',
      },
    ],
    documents: [
      { id: 9001, name: 'Employment Agreement v2.pdf', uploaded_at: '2025-11-05T10:30:00Z', size_kb: 612 },
      { id: 9002, name: 'NDA Addendum.pdf', uploaded_at: '2025-11-05T10:35:00Z', size_kb: 248 },
    ],
    can_request_update: true,
  },
  102: {
    employee_name: 'Areeb Hassan',
    employee_designation: 'Engineering Manager',
    status: 'Pending Renewal',
    contract_type: 'Fixed Term',
    contract_start_date: '2024-01-01',
    contract_end_date: '2026-03-31',
    probation_months: 0,
    notice_period_days: 60,
    compensation_currency: 'USD',
    monthly_base_pay: 7900,
    allowances: 900,
    clauses: [
      {
        id: 1,
        title: 'Leadership Scope',
        legal_text:
          'Role includes team delivery oversight, client coordination, and quarterly performance review ownership for assigned reports.',
      },
      {
        id: 2,
        title: 'Renewal Condition',
        legal_text:
          'Contract renewal is reviewed no later than 45 days prior to end date and depends on performance and business requirements.',
      },
      {
        id: 3,
        title: 'Notice & Transition',
        legal_text:
          'Notice period is 60 days and must include transfer of leadership responsibilities and active project handover.',
      },
    ],
    documents: [{ id: 9101, name: 'Management Contract 2024-2026.pdf', uploaded_at: '2024-01-02T09:00:00Z', size_kb: 734 }],
    can_request_update: true,
  },
  900: {
    employee_name: 'Hira Malik',
    employee_designation: 'HR Director',
    status: 'Active',
    contract_type: 'Permanent',
    contract_start_date: '2021-06-15',
    contract_end_date: null,
    probation_months: 0,
    notice_period_days: 90,
    compensation_currency: 'USD',
    monthly_base_pay: 9100,
    allowances: 1200,
    clauses: [
      {
        id: 1,
        title: 'Executive HR Scope',
        legal_text:
          'Role covers policy governance, workforce planning, and compliance leadership across internal and client-account teams.',
      },
      {
        id: 2,
        title: 'Data Confidentiality',
        legal_text:
          'Employee data and compensation records must be handled according to privacy and compliance standards.',
      },
      {
        id: 3,
        title: 'Notice & Exit Terms',
        legal_text:
          'Notice period is 90 days with mandatory leadership transition and regulatory compliance handover.',
      },
    ],
    documents: [{ id: 9201, name: 'Executive Employment Agreement.pdf', uploaded_at: '2024-12-11T14:20:00Z', size_kb: 685 }],
    can_request_update: false,
  },
};

const formatMoney = (value: number, currency: string) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);

export const mockContractService = {
  async getMyContract(userId: number, role: UserRole): Promise<ContractWorkspaceData | null> {
    await wait();

    if (role === UserRole.CLIENT || role === UserRole.ADMIN) {
      return null;
    }

    const data = contractDbByUserId[userId] || null;
    return data ? clone(data) : null;
  },

  async requestContractUpdate(userId: number): Promise<{ message: string }> {
    await wait();

    const data = contractDbByUserId[userId];
    if (!data) {
      throw new Error('No contract record found for the current user.');
    }

    if (!data.can_request_update) {
      throw new Error('Contract update request is restricted for this profile.');
    }

    return {
      message: `Contract update request submitted for ${data.employee_name}. Current base pay: ${formatMoney(
        data.monthly_base_pay,
        data.compensation_currency
      )}.`,
    };
  },
};
