import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  DollarSign,
  Filter,
  LayoutGrid,
  List,
  Mail,
  Network,
  Phone,
  Search,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { ToastMessage, ToastStack, ToastType } from '../components/ToastStack';
import { WorkspaceLoading } from '../components/WorkspaceLoading';
import { EmployeeRecord, EmployeeWorkspaceData, mockEmployeesService } from '../services/mockEmployeesService';
import { UserRole } from '../types';

interface EmployeesProps {
  userRole: UserRole;
  userId: number;
}

type StatusFilter = 'all' | 'active' | 'inactive';
type ViewMode = 'table' | 'cards' | 'org';

const fullName = (employee: EmployeeRecord) => `${employee.first_name} ${employee.last_name}`;

const initials = (employee: EmployeeRecord) => `${employee.first_name[0] || ''}${employee.last_name[0] || ''}`.toUpperCase();

const formatDate = (value: string | null) => {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);

const tenureLabel = (dateJoined: string) => {
  const start = new Date(dateJoined);
  if (Number.isNaN(start.getTime())) return '-';
  const years = Math.max(0, (Date.now() - start.getTime()) / (1000 * 60 * 60 * 24 * 365.25));
  return `${years.toFixed(1)} yrs`;
};

export const Employees: React.FC<EmployeesProps> = ({ userRole, userId }) => {
  const isAdmin = userRole === UserRole.ADMIN;
  const [workspace, setWorkspace] = useState<EmployeeWorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = (message: string, type: ToastType = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3200);
  };

  const loadWorkspace = async () => {
    setLoading(true);
    try {
      const data = await mockEmployeesService.getWorkspace(userId, userRole);
      setWorkspace(data);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load employee module.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, [userRole, userId]);

  const employees = workspace?.employees || [];
  const orgEmployees = workspace?.organizationEmployees || [];

  const departments = useMemo(() => {
    return ['all', ...workspace?.departmentSummary.map((department) => department.name) || []];
  }, [workspace?.departmentSummary]);

  const filteredEmployees = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return employees.filter((employee) => {
      const matchesQuery =
        query.length === 0 ||
        fullName(employee).toLowerCase().includes(query) ||
        employee.designation.toLowerCase().includes(query) ||
        employee.department.toLowerCase().includes(query) ||
        employee.phone.toLowerCase().includes(query) ||
        employee.email.toLowerCase().includes(query);

      const matchesStatus = statusFilter === 'all' || (statusFilter === 'active' ? employee.is_active : !employee.is_active);
      const matchesDepartment = departmentFilter === 'all' || employee.department === departmentFilter;

      return matchesQuery && matchesStatus && matchesDepartment;
    });
  }, [employees, searchTerm, statusFilter, departmentFilter]);

  const selectedEmployee = useMemo(
    () => orgEmployees.find((employee) => employee.id === selectedEmployeeId) || null,
    [orgEmployees, selectedEmployeeId]
  );

  const orgRows = useMemo(() => {
    if (orgEmployees.length === 0) return [] as EmployeeRecord[][];
    const ids = new Set(orgEmployees.map((employee) => employee.id));
    const reportsByManager = new Map<number, EmployeeRecord[]>();

    for (const employee of orgEmployees) {
      if (!employee.manager_id) continue;
      const existing = reportsByManager.get(employee.manager_id) || [];
      existing.push(employee);
      reportsByManager.set(employee.manager_id, existing);
    }

    for (const [, reports] of reportsByManager) {
      reports.sort((a, b) => fullName(a).localeCompare(fullName(b)));
    }

    let currentLevel = orgEmployees
      .filter((employee) => !employee.manager_id || !ids.has(employee.manager_id))
      .sort((a, b) => fullName(a).localeCompare(fullName(b)));
    const visited = new Set<number>();
    const rows: EmployeeRecord[][] = [];

    while (currentLevel.length > 0) {
      const level = currentLevel.filter((employee) => !visited.has(employee.id));
      if (level.length === 0) break;
      rows.push(level);
      level.forEach((employee) => visited.add(employee.id));
      currentLevel = level.flatMap((employee) => reportsByManager.get(employee.id) || []);
    }

    const remaining = orgEmployees.filter((employee) => !visited.has(employee.id));
    if (remaining.length > 0) {
      rows.push(remaining.sort((a, b) => fullName(a).localeCompare(fullName(b))));
    }

    return rows;
  }, [orgEmployees]);

  return (
    <div className="module-shell">
      <ToastStack toasts={toasts} />
      {loading && <WorkspaceLoading message="Loading people workspace..." />}

      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-r from-[#0f172a] to-[#1e3a8a] p-8 text-white shadow-sm">
        <div className="absolute -right-8 -top-10 h-44 w-44 rounded-full bg-indigo-300/20 blur-3xl" />
        <h1 className="text-3xl font-bold">People Directory</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-200">
          {workspace?.scopeLabel ? `${workspace.scopeLabel}. ` : ''}
          {workspace?.scopeDescription || 'Search, review, and explore your employee network.'}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {workspace?.canManageRecords && (
            <button
              onClick={() => pushToast('Employee onboarding form will be connected to backend next.', 'info')}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900"
            >
              <UserPlus size={16} /> Add Employee
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'In Scope', value: workspace?.metrics.total || 0, icon: Users, tone: 'bg-slate-100 text-slate-700' },
          { label: 'Active', value: workspace?.metrics.active || 0, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
          { label: 'Inactive', value: workspace?.metrics.inactive || 0, icon: XCircle, tone: 'bg-rose-50 text-rose-700' },
          {
            label: 'Avg Tenure',
            value: `${workspace?.metrics.averageTenureYears || 0} yrs`,
            icon: Calendar,
            tone: 'bg-blue-50 text-blue-700',
          },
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

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 md:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 flex-1">
            <Search size={15} className="text-slate-400" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by name, role, phone, or email"
              className="w-full text-sm outline-none bg-transparent"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: 'all', label: 'All' },
                { key: 'active', label: 'Active' },
                { key: 'inactive', label: 'Inactive' },
              ] as { key: StatusFilter; label: string }[]
            ).map((item) => (
              <button
                key={item.key}
                onClick={() => setStatusFilter(item.key)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold border transition-colors ${
                  statusFilter === item.key
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                <Filter size={12} />
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Department</label>
            <select
              value={departmentFilter}
              onChange={(event) => setDepartmentFilter(event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-700"
            >
              {departments.map((department) => (
                <option key={department} value={department}>
                  {department === 'all' ? 'All Departments' : department}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
            {(
              [
                { key: 'table', label: 'Table', icon: List },
                { key: 'cards', label: 'Cards', icon: LayoutGrid },
                { key: 'org', label: 'Org', icon: Network },
              ] as { key: ViewMode; label: string; icon: React.ElementType }[]
            ).map((item) => (
              <button
                key={item.key}
                onClick={() => setViewMode(item.key)}
                className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  viewMode === item.key ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'
                }`}
              >
                <item.icon size={14} />
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {viewMode === 'table' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-100">
                <th className="py-3 px-4 font-semibold">Employee</th>
                <th className="py-3 px-4 font-semibold">Designation</th>
                <th className="py-3 px-4 font-semibold">Department</th>
                <th className="py-3 px-4 font-semibold">Manager</th>
                <th className="py-3 px-4 font-semibold">Joined</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                {isAdmin && <th className="py-3 px-4 font-semibold">Contact</th>}
                {isAdmin && <th className="py-3 px-4 font-semibold">Compensation</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!loading && filteredEmployees.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 8 : 6} className="py-8 text-center text-slate-500">
                    No employees found for the selected filters.
                  </td>
                </tr>
              )}

              {filteredEmployees.map((employee) => (
                <tr key={employee.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => setSelectedEmployeeId(employee.id)}>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img src={employee.avatar} alt={fullName(employee)} className="w-9 h-9 rounded-full object-cover border border-slate-200" />
                      <div>
                        <p className="font-semibold text-slate-900">{fullName(employee)}</p>
                        <p className="text-xs text-slate-500">{employee.department}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{employee.designation}</td>
                  <td className="py-3 px-4 text-slate-700">{employee.department}</td>
                  <td className="py-3 px-4 text-slate-700">{employee.manager_name || '-'}</td>
                  <td className="py-3 px-4 text-slate-700">{formatDate(employee.date_joined)}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${
                        employee.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {employee.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="py-3 px-4 text-slate-700">
                      <p>{employee.email}</p>
                      <p className="text-xs text-slate-500">{employee.phone}</p>
                    </td>
                  )}
                  {isAdmin && <td className="py-3 px-4 text-slate-700">{formatCurrency(employee.total_income)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {!loading && filteredEmployees.length === 0 && (
            <div className="col-span-full bg-white border border-slate-100 rounded-xl p-8 text-center text-slate-500">
              No employees found for the selected filters.
            </div>
          )}

          {filteredEmployees.map((employee) => (
            <button
              key={employee.id}
              onClick={() => setSelectedEmployeeId(employee.id)}
              className="text-left bg-white rounded-2xl border border-slate-100 shadow-sm p-4 hover:shadow-md hover:border-indigo-200 transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <img src={employee.avatar} alt={fullName(employee)} className="w-11 h-11 rounded-full object-cover border border-slate-200" />
                  <div>
                    <p className="font-semibold text-slate-900">{fullName(employee)}</p>
                    <p className="text-xs text-indigo-700 font-medium">{employee.designation}</p>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-semibold px-2 py-1 rounded-full ${
                    employee.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {employee.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-600">
                <div className="rounded-lg bg-slate-50 p-2">
                  <p className="text-[10px] uppercase text-slate-400">Department</p>
                  <p className="font-medium mt-1">{employee.department}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-2">
                  <p className="text-[10px] uppercase text-slate-400">Joined</p>
                  <p className="font-medium mt-1">{formatDate(employee.date_joined)}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-2">
                  <p className="text-[10px] uppercase text-slate-400">Manager</p>
                  <p className="font-medium mt-1">{employee.manager_name || '-'}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-2">
                  <p className="text-[10px] uppercase text-slate-400">Tenure</p>
                  <p className="font-medium mt-1">{tenureLabel(employee.date_joined)}</p>
                </div>
                {isAdmin && (
                  <div className="rounded-lg bg-slate-50 p-2 col-span-2">
                    <p className="text-[10px] uppercase text-slate-400">Compensation</p>
                    <p className="font-medium mt-1">{formatCurrency(employee.total_income)}</p>
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {viewMode === 'org' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 overflow-x-auto">
          {!loading && orgRows.length === 0 && (
            <div className="bg-white border border-slate-100 rounded-xl p-8 text-center text-slate-500">
              No organization hierarchy data available.
            </div>
          )}

          <div className="min-w-[900px] flex flex-col items-center">
            {orgRows.map((row, rowIndex) => (
              <React.Fragment key={`org-row-${rowIndex}`}>
                <div className={`flex justify-center ${rowIndex === 0 ? 'gap-0' : 'gap-4 md:gap-8'} w-full`}>
                  {row.map((employee) => (
                    <button
                      key={employee.id}
                      onClick={() => setSelectedEmployeeId(employee.id)}
                      className={`flex flex-col items-center bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md hover:border-indigo-300 transition-all ${
                        rowIndex === 0 ? 'p-4 w-52' : 'p-3 w-44'
                      }`}
                    >
                      <img
                        src={employee.avatar}
                        className={`${rowIndex === 0 ? 'w-12 h-12' : 'w-10 h-10'} rounded-full object-cover mb-2 border border-slate-200`}
                        alt={fullName(employee)}
                      />
                      <p className={`font-bold text-slate-900 text-center ${rowIndex === 0 ? 'text-sm' : 'text-xs'}`}>{fullName(employee)}</p>
                      <p className={`text-indigo-600 text-center ${rowIndex === 0 ? 'text-xs' : 'text-[11px]'}`}>{employee.designation}</p>
                    </button>
                  ))}
                </div>

                {rowIndex < orgRows.length - 1 && (
                  <div className="flex flex-col items-center py-3">
                    <div className="w-px h-6 bg-slate-300" />
                    {orgRows[rowIndex + 1].length > 1 && (
                      <div className="relative h-5" style={{ width: `${Math.max(260, orgRows[rowIndex + 1].length * 190)}px` }}>
                        <div className="absolute left-0 right-0 top-0 h-px bg-slate-300" />
                        {orgRows[rowIndex + 1].map((employee, index) => {
                          const divisor = Math.max(1, orgRows[rowIndex + 1].length - 1);
                          const leftPercent = `${(index / divisor) * 100}%`;
                          return <div key={`connector-${employee.id}`} className="absolute top-0 w-px h-5 bg-slate-300" style={{ left: leftPercent }} />;
                        })}
                      </div>
                    )}
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {selectedEmployee && (
        <div className="fixed inset-0 z-[70] m-0 p-0">
          <button
            type="button"
            onClick={() => setSelectedEmployeeId(null)}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            aria-label="Close detail drawer"
          />
          <aside className="absolute right-0 top-0 h-full w-full max-w-[460px] bg-white border-l border-slate-200 shadow-2xl overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img src={selectedEmployee.avatar} alt={fullName(selectedEmployee)} className="w-14 h-14 rounded-full object-cover border border-slate-200" />
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{fullName(selectedEmployee)}</h3>
                  <p className="text-sm text-indigo-700 font-medium">{selectedEmployee.designation}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEmployeeId(null)}
                className="p-2 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <p className="text-[10px] uppercase tracking-wide text-slate-400">Status</p>
                  <p className={`mt-1 text-sm font-semibold ${selectedEmployee.is_active ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {selectedEmployee.is_active ? 'Active' : 'Inactive'}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <p className="text-[10px] uppercase tracking-wide text-slate-400">Tenure</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">{tenureLabel(selectedEmployee.date_joined)}</p>
                </div>
              </div>

              {isAdmin && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-slate-400">Contact</h4>
                  <div className="flex items-center gap-2 text-sm text-slate-700">
                    <Mail size={15} className="text-indigo-600" />
                    {selectedEmployee.email}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-700">
                    <Phone size={15} className="text-indigo-600" />
                    {selectedEmployee.phone}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wide text-slate-400">Employment</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="rounded-lg border border-slate-100 p-2 flex items-center gap-2 text-slate-700">
                    <Building2 size={14} className="text-slate-400" />
                    {selectedEmployee.department}
                  </div>
                  <div className="rounded-lg border border-slate-100 p-2 flex items-center gap-2 text-slate-700">
                    <Briefcase size={14} className="text-slate-400" />
                    {selectedEmployee.employment_type}
                  </div>
                  <div className="rounded-lg border border-slate-100 p-2 flex items-center gap-2 text-slate-700">
                    <Calendar size={14} className="text-slate-400" />
                    Joined {formatDate(selectedEmployee.date_joined)}
                  </div>
                  <div className="rounded-lg border border-slate-100 p-2 flex items-center gap-2 text-slate-700">
                    <Users size={14} className="text-slate-400" />
                    {selectedEmployee.manager_name || 'No manager'}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wide text-slate-400">Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedEmployee.skills.map((skill) => (
                    <span key={skill} className="px-2 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {isAdmin && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-slate-400">Assigned Clients</h4>
                  {selectedEmployee.assigned_clients.length === 0 ? (
                    <p className="text-sm text-slate-500">No active client assignments.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {selectedEmployee.assigned_clients.map((client) => (
                        <span key={client} className="px-2 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                          {client}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wide text-slate-400">Recent Timeline</h4>
                <div className="relative pl-5 space-y-4 before:absolute before:left-1.5 before:top-1 before:bottom-1 before:w-0.5 before:bg-slate-200">
                  {selectedEmployee.updates.map((update) => (
                    <div key={update.id} className="relative">
                      <div className="absolute -left-[16px] top-1 w-3 h-3 rounded-full bg-indigo-600" />
                      <p className="text-sm font-semibold text-slate-900">{update.title}</p>
                      <p className="text-[11px] text-slate-500">{formatDate(update.date)}</p>
                      <p className="text-sm text-slate-600 mt-1">{update.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className={`sticky bottom-0 border-t border-slate-100 bg-white p-4 grid gap-2 ${isAdmin ? 'grid-cols-2' : 'grid-cols-1'}`}>
              <button
                type="button"
                onClick={() => pushToast(`Message sent to ${fullName(selectedEmployee)}.`, 'success')}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700"
              >
                <Mail size={15} /> Message
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => pushToast('Compensation report opened.', 'info')}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white"
                >
                  <DollarSign size={15} /> Compensation
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

    </div>
  );
};
