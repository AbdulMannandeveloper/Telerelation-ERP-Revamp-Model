import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Layers, Network, Users, XCircle } from 'lucide-react';
import { EmptyState, SearchField, SectionCard, SectionHeader } from '../components/ModernUI';
import { WorkspaceLoading } from '../components/WorkspaceLoading';
import { EmployeeRecord, mockEmployeesService } from '../services/mockEmployeesService';
import { UserRole } from '../types';

interface ManagerTeamProps {
  userRole: UserRole;
  userId: number;
}

const fullName = (employee: EmployeeRecord) => `${employee.first_name} ${employee.last_name}`;

const yearsSince = (isoDate: string) => {
  const start = new Date(isoDate);
  if (Number.isNaN(start.getTime())) return 0;
  return Math.max(0, (Date.now() - start.getTime()) / (1000 * 60 * 60 * 24 * 365.25));
};

export const ManagerTeam: React.FC<ManagerTeamProps> = ({ userRole, userId }) => {
  const [allEmployees, setAllEmployees] = useState<EmployeeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const workspace = await mockEmployeesService.getWorkspace(userId, userRole);
      setAllEmployees(workspace.organizationEmployees);
      setLoading(false);
    };
    load();
  }, [userId, userRole]);

  const directReports = useMemo(() => {
    return allEmployees.filter((employee) => employee.manager_id === userId);
  }, [allEmployees, userId]);

  const filteredReports = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return directReports;
    return directReports.filter((employee) => {
      return (
        fullName(employee).toLowerCase().includes(query) ||
        employee.designation.toLowerCase().includes(query) ||
        employee.department.toLowerCase().includes(query)
      );
    });
  }, [directReports, searchTerm]);

  const metrics = useMemo(() => {
    const active = directReports.filter((employee) => employee.is_active).length;
    const directReportIds = new Set(directReports.map((employee) => employee.id));
    const leads = new Set(
      allEmployees.filter((employee) => employee.manager_id && directReportIds.has(employee.manager_id)).map((employee) => employee.manager_id)
    ).size;
    const avgTenure =
      directReports.length === 0
        ? 0
        : Number((directReports.reduce((sum, employee) => sum + yearsSince(employee.date_joined), 0) / directReports.length).toFixed(1));
    return { total: directReports.length, active, inactive: directReports.length - active, leads, avgTenure };
  }, [allEmployees, directReports]);

  return (
    <div className="module-shell">
      {loading && <WorkspaceLoading message="Loading manager team workspace..." />}

      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-r from-[#0f172a] to-[#1e3a8a] p-8 text-white shadow-sm">
        <div className="absolute -right-8 -top-10 h-44 w-44 rounded-full bg-indigo-300/20 blur-3xl" />
        <h1 className="text-3xl font-bold">My Team</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-200">
          Team workspace for managers to track direct reports and team health.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Direct Reports', value: metrics.total, icon: Users, tone: 'bg-slate-100 text-slate-700' },
          { label: 'Active', value: metrics.active, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
          { label: 'Inactive', value: metrics.inactive, icon: XCircle, tone: 'bg-rose-50 text-rose-700' },
          { label: 'Team Leads', value: metrics.leads, icon: Layers, tone: 'bg-blue-50 text-blue-700' },
          { label: 'Avg Tenure', value: `${metrics.avgTenure} yrs`, icon: Network, tone: 'bg-indigo-50 text-indigo-700' },
        ].map((card) => (
          <div key={card.label} className={`metric-card ${card.tone}`}>
            <div className="flex items-center justify-between">
              <p className="metric-label">{card.label}</p>
              <card.icon size={16} />
            </div>
            <p className="metric-value">{card.value}</p>
          </div>
        ))}
      </div>

      <SectionCard className="p-5">
        <SectionHeader
          title="Direct Report Directory"
          subtitle="Quick access to your reporting team."
          className="border-b-0 px-0 pt-0 pb-3"
          actions={
            <SearchField
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search name, role, department"
              className="w-full md:w-[320px]"
            />
          }
        />

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {!loading && filteredReports.length === 0 && (
            <EmptyState title="No team members found" description="Try broadening your search." className="md:col-span-2 xl:col-span-3" />
          )}
          {filteredReports.map((employee) => (
            <div key={employee.id} className="rounded-xl border border-slate-200 p-4">
              <p className="font-semibold text-slate-900">{fullName(employee)}</p>
              <p className="text-xs text-indigo-700 font-medium mt-1">{employee.designation}</p>
              <p className="text-xs text-slate-500 mt-1">{employee.department}</p>
              <div className="mt-3 flex items-center justify-between">
                <span
                  className={`text-[10px] font-semibold px-2 py-1 rounded-full ${
                    employee.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {employee.is_active ? 'Active' : 'Inactive'}
                </span>
                <span className="text-xs text-slate-500">{employee.location}</span>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
};
