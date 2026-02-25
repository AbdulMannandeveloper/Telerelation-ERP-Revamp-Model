import React, { useEffect, useMemo, useState } from 'react';
import { Building2, CheckCircle2, Mail, Phone, Users } from 'lucide-react';
import { EmptyState, SearchField, SectionCard, SectionHeader } from '../components/ModernUI';
import { WorkspaceLoading } from '../components/WorkspaceLoading';
import { EmployeeRecord, mockEmployeesService } from '../services/mockEmployeesService';
import { UserRole } from '../types';

interface ClientTeamProps {
  userRole: UserRole;
  userId: number;
}

const fullName = (employee: EmployeeRecord) => `${employee.first_name} ${employee.last_name}`;

export const ClientTeam: React.FC<ClientTeamProps> = ({ userRole, userId }) => {
  const [members, setMembers] = useState<EmployeeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const workspace = await mockEmployeesService.getWorkspace(userId, userRole);
      setMembers(workspace.employees);
      setLoading(false);
    };
    load();
  }, [userId, userRole]);

  const filteredMembers = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return members;
    return members.filter((employee) => {
      return (
        fullName(employee).toLowerCase().includes(query) ||
        employee.designation.toLowerCase().includes(query) ||
        employee.department.toLowerCase().includes(query)
      );
    });
  }, [members, searchTerm]);

  const activeCount = members.filter((employee) => employee.is_active).length;
  const departments = new Set(members.map((employee) => employee.department)).size;

  return (
    <div className="module-shell">
      {loading && <WorkspaceLoading message="Loading client delivery team..." />}

      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-r from-[#0f172a] to-[#1e3a8a] p-8 text-white shadow-sm">
        <div className="absolute -right-8 -top-10 h-44 w-44 rounded-full bg-indigo-300/20 blur-3xl" />
        <h1 className="text-3xl font-bold">Delivery Team</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-200">
          People currently assigned to your account and active delivery engagements.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Assigned Members', value: members.length, icon: Users, tone: 'bg-slate-100 text-slate-700' },
          { label: 'Active Now', value: activeCount, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
          { label: 'Departments', value: departments, icon: Building2, tone: 'bg-blue-50 text-blue-700' },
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
          title="Team Directory"
          subtitle="Assigned members for your account."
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

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {!loading && filteredMembers.length === 0 && (
            <EmptyState title="No assigned team members" description="Try a different search term." className="sm:col-span-2 xl:col-span-3" />
          )}

          {filteredMembers.map((employee) => (
            <div key={employee.id} className="rounded-xl border border-slate-200 p-4 bg-white">
              <div className="flex items-center gap-3">
                <img src={employee.avatar} alt={fullName(employee)} className="w-11 h-11 rounded-full object-cover border border-slate-200" />
                <div>
                  <p className="font-semibold text-slate-900">{fullName(employee)}</p>
                  <p className="text-xs text-indigo-700 font-medium">{employee.designation}</p>
                </div>
              </div>

              <div className="mt-3 text-xs text-slate-500 space-y-1">
                <p>{employee.department}</p>
                <p>{employee.location}</p>
                <p>Manager: {employee.manager_name || '-'}</p>
              </div>

              <div className="mt-3 flex gap-2">
                <button className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-2 py-2 text-xs font-semibold text-slate-700">
                  <Mail size={14} /> Email
                </button>
                <button className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-2 py-2 text-xs font-semibold text-slate-700">
                  <Phone size={14} /> Call
                </button>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
};
