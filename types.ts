import type { ElementType } from 'react';

export enum UserRole {
  ADMIN = 'Super Admin',
  HR = 'Human Resources',
  MANAGER = 'Manager',
  EMPLOYEE = 'Employee',
  CLIENT = 'Client User',
}

export enum Page {
  DASHBOARD = 'dashboard',
  CLIENT_WORKSPACE = 'client-workspace',
  PROFILE = 'profile',
  CONTRACT = 'contract',
  EMPLOYMENT_CONTRACTS = 'employment-contracts',
  POLICIES = 'policies',
  UTILIZATION = 'utilization',
  LEAVES_ME = 'leaves-me',
  LEAVES_WORK = 'leaves-work',
  MANAGER_TEAM = 'manager-team',
  CLIENT_TEAM = 'client-team',
  PERFORMANCE = 'performance',
  FINANCE = 'finance',
  CAREERS = 'careers',
  REPORTS = 'reports',
  PEOPLE = 'people',
  CONTENT_MANAGER = 'content-manager',
  TRAINING_ACADEMY = 'training-academy',
}

export interface NavCategory {
  title: string;
  items: {
    label: string;
    page: Page;
    icon: ElementType;
    description?: string;
    roles?: UserRole[];
  }[];
}

export type LegacyLeaveStatus = 'P' | 'A' | 'D' | 'MA' | 'MD' | 'CA' | 'CR';

export interface LeaveBalance {
  id: number;
  leave_type: number;
  leave_type_description: string;
  max_leaves_allowed: number;
  remaining_leaves: number;
  period_start: string;
  period_end: string;
}

export interface LeaveRequest {
  id: number;
  employee_id: number;
  employee_name: string;
  leave_info_id: number;
  leave_type_description: string;
  start_date: string;
  end_date: string;
  leave_status: LegacyLeaveStatus;
  reason: string;
  handoff_note: string;
  comments: string | null;
  requested_at: string;
}

export interface LeaveWorkspaceData {
  balances: LeaveBalance[];
  myRequests: LeaveRequest[];
  managerQueue: LeaveRequest[];
  clientQueue: LeaveRequest[];
  hrQueue: LeaveRequest[];
  managedRecords: LeaveRequest[];
}
