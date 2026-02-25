import { CheckCircle2, CircleAlert, Clock3, XCircle } from 'lucide-react';
import { LeaveRequest, LegacyLeaveStatus } from '../../types';

export const iconForStatus = (status: LegacyLeaveStatus) => {
  if (['A', 'CA'].includes(status)) return CheckCircle2;
  if (['D', 'MD', 'CR'].includes(status)) return XCircle;
  if (['P', 'MA'].includes(status)) return Clock3;
  return CircleAlert;
};

export const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

export const getSelectedDays = (startDate: string, endDate: string) => {
  if (!startDate || !endDate) return 0;
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return 0;
  const diff = end.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24)) + 1;
};

export const getRequestNote = (req: LeaveRequest) => req.reason?.trim() || req.handoff_note?.trim() || '-';

