import type { LegacyLeaveStatus } from '../../types';

export const statusLabel: Record<LegacyLeaveStatus, string> = {
  P: 'Submitted',
  MA: 'Manager Approved',
  MD: 'Manager Declined',
  A: 'Approved',
  D: 'Declined',
  CA: 'Client Approved',
  CR: 'Client Rejected',
};

export const statusColor: Record<LegacyLeaveStatus, string> = {
  P: 'bg-amber-100 text-amber-700',
  MA: 'bg-blue-100 text-blue-700',
  MD: 'bg-rose-100 text-rose-700',
  A: 'bg-emerald-100 text-emerald-700',
  D: 'bg-rose-100 text-rose-700',
  CA: 'bg-green-100 text-green-700',
  CR: 'bg-rose-100 text-rose-700',
};
