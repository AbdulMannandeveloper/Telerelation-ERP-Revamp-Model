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

export interface AllContractsListItem {
  employee_id: number;
  employee_name: string;
  designation: string;
  contract_type: string;
  status: string;
  start_date: string;
  end_date: string | null;
  renewal_due_days: number | null;
}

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

  // HR Functions for Employment Contracts Management
  async getAllContracts(): Promise<AllContractsListItem[]> {
    await wait();

    const calculateRenewalDays = (endDate: string | null): number | null => {
      if (!endDate) return null;
      const end = new Date(endDate);
      const today = new Date();
      const diff = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return diff;
    };

    const contracts: AllContractsListItem[] = Object.entries(contractDbByUserId).map(([id, data]) => ({
      employee_id: Number(id),
      employee_name: data.employee_name,
      designation: data.employee_designation,
      contract_type: data.contract_type,
      status: data.status,
      start_date: data.contract_start_date,
      end_date: data.contract_end_date,
      renewal_due_days: calculateRenewalDays(data.contract_end_date),
    }));

    return clone(contracts);
  },

  async getContractDetails(employeeId: number): Promise<ContractWorkspaceData | null> {
    await wait();
    const data = contractDbByUserId[employeeId] || null;
    return data ? clone(data) : null;
  },

  async uploadSignedContract(
    employeeId: number,
    fileName: string,
    fileSizeKb: number
  ): Promise<{ message: string }> {
    await wait();

    const contract = contractDbByUserId[employeeId];
    if (!contract) {
      throw new Error('Contract not found for this employee.');
    }

    const newDoc: ContractDocument = {
      id: Date.now(),
      name: fileName,
      uploaded_at: new Date().toISOString(),
      size_kb: fileSizeKb,
    };

    contract.documents.push(newDoc);

    return {
      message: `Signed contract "${fileName}" uploaded successfully for ${contract.employee_name}.`,
    };
  },

  async createContract(
    employeeId: number,
    employeeName: string,
    designation: string,
    contractType: 'Permanent' | 'Fixed Term' | 'Contractor',
    startDate: string,
    endDate: string | null,
    probationMonths: number,
    noticeDays: number,
    currency: string,
    basePay: number,
    allowances: number,
    clauses: Array<{ title: string; legal_text: string }>
  ): Promise<{ message: string }> {
    await wait();

    if (contractDbByUserId[employeeId]) {
      throw new Error('Contract already exists for this employee.');
    }

    contractDbByUserId[employeeId] = {
      employee_name: employeeName,
      employee_designation: designation,
      status: 'Active',
      contract_type: contractType,
      contract_start_date: startDate,
      contract_end_date: endDate,
      probation_months: probationMonths,
      notice_period_days: noticeDays,
      compensation_currency: currency,
      monthly_base_pay: basePay,
      allowances: allowances,
      clauses: clauses.map((c, idx) => ({ id: idx + 1, ...c })),
      documents: [],
      can_request_update: true,
    };

    return {
      message: `Employment contract created successfully for ${employeeName}.`,
    };
  },
};
