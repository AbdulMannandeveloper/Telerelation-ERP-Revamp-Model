import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Layers, Network, Users, XCircle, X, Calendar, Award, Banknote, FileText, AlertCircle } from 'lucide-react';
import { EmptyState, SearchField, SectionCard, SectionHeader } from '../components/ModernUI';
import { WorkspaceLoading } from '../components/WorkspaceLoading';
import { EmployeeRecord, mockEmployeesService } from '../services/mockEmployeesService';
import { mockLeavesService, LeaveRequest } from '../services/mockLeavesService';
import { mockFinanceService } from '../services/mockFinanceService';
import { mockPerformanceService } from '../services/mockPerformanceService';
import { mockContractService } from '../services/mockContractService';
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
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeRecord | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [employeeDetails, setEmployeeDetails] = useState<{
    employee: EmployeeRecord;
    contract: any;
    salary: any;
    leaveBalance: any;
    leaveRequests: LeaveRequest[];
    performanceScore: any;
  } | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const workspace = await mockEmployeesService.getWorkspace(userId, userRole);
      setAllEmployees(workspace.organizationEmployees);
      setLoading(false);
    };
    load();
  }, [userId, userRole]);

  const loadEmployeeDetails = async (employee: EmployeeRecord) => {
    setSelectedEmployee(employee);
    setDetailsLoading(true);
    try {
      const [contract, salary, leaveBalance, leaveRequests, performanceScore] = await Promise.all([
        mockContractService.getContractDetails(employee.id),
        mockFinanceService.getEmployeeSalary(employee.id).catch(() => null),
        mockLeavesService.getLeaveBalance(employee.id).catch(() => null),
        mockLeavesService.getEmployeeLeaveRequests(employee.id).catch(() => []),
        mockPerformanceService.getEmployeeFinalScore(1, employee.id).catch(() => null), // Try latest cycle
      ]);

      setEmployeeDetails({
        employee,
        contract,
        salary,
        leaveBalance,
        leaveRequests: leaveRequests || [],
        performanceScore,
      });
    } catch (err) {
      console.error('Failed to load employee details:', err);
      setEmployeeDetails({
        employee,
        contract: null,
        salary: null,
        leaveBalance: null,
        leaveRequests: [],
        performanceScore: null,
      });
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetails = () => {
    setSelectedEmployee(null);
    setEmployeeDetails(null);
  };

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
            <button
              key={employee.id}
              onClick={() => void loadEmployeeDetails(employee)}
              className="rounded-xl border border-slate-200 p-4 text-left hover:border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer"
            >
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
            </button>
          ))}
        </div>
      </SectionCard>

      {/* Employee Details Modal */}
      {selectedEmployee && (
        <div className="fixed inset-0 z-50 m-0 p-0 bg-slate-900/45">
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-4xl rounded-2xl border border-slate-200 bg-white shadow-xl max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 sticky top-0 bg-white">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{fullName(selectedEmployee)}</h2>
                  <p className="text-xs text-slate-500 mt-1">{selectedEmployee.designation} • {selectedEmployee.department}</p>
                </div>
                <button onClick={closeDetails} className="text-slate-400 hover:text-slate-600">
                  <X size={20} />
                </button>
              </div>

              {detailsLoading && <WorkspaceLoading message="Loading employee details..." />}

              {!detailsLoading && employeeDetails && (
                <div className="p-6 space-y-6">
                  {/* Contract & Employment */}
                  <div className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center gap-2 mb-4">
                      <FileText size={18} className="text-blue-600" />
                      <h3 className="font-bold text-slate-900">Employment Contract</h3>
                    </div>
                    {employeeDetails.contract ? (
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-slate-500 text-xs mb-1">Contract Type</p>
                          <p className="font-semibold text-slate-900">{employeeDetails.contract.contract_type || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-xs mb-1">Start Date</p>
                          <p className="font-semibold text-slate-900">
                            {employeeDetails.contract.start_date ? new Date(employeeDetails.contract.start_date).toLocaleDateString() : 'N/A'}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-xs mb-1">End Date</p>
                          <p className="font-semibold text-slate-900">
                            {employeeDetails.contract.end_date ? new Date(employeeDetails.contract.end_date).toLocaleDateString() : 'On-going'}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-xs mb-1">Status</p>
                          <p className="font-semibold text-emerald-700">{employeeDetails.contract.status || 'Active'}</p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">No contract information available.</p>
                    )}
                  </div>

                  {/* Salary & Compensation */}
                  <div className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center gap-2 mb-4">
                      <Banknote size={18} className="text-emerald-600" />
                      <h3 className="font-bold text-slate-900">Compensation</h3>
                    </div>
                    {employeeDetails.salary ? (
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-slate-500 text-xs mb-1">Base Salary</p>
                          <p className="font-semibold text-slate-900">
                            {employeeDetails.salary.base_salary ? `$${employeeDetails.salary.base_salary.toLocaleString()}` : 'N/A'}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-xs mb-1">Currency</p>
                          <p className="font-semibold text-slate-900">{employeeDetails.salary.currency || 'USD'}</p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-xs mb-1">Pay Frequency</p>
                          <p className="font-semibold text-slate-900">{employeeDetails.salary.pay_frequency || 'Monthly'}</p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-xs mb-1">Last Updated</p>
                          <p className="font-semibold text-slate-900">
                            {employeeDetails.salary.updated_at ? new Date(employeeDetails.salary.updated_at).toLocaleDateString() : 'N/A'}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">No salary information available.</p>
                    )}
                  </div>

                  {/* Leave Balance */}
                  <div className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center gap-2 mb-4">
                      <Calendar size={18} className="text-indigo-600" />
                      <h3 className="font-bold text-slate-900">Leave Balance</h3>
                    </div>
                    {employeeDetails.leaveBalance ? (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        {[
                          { key: 'annual_leave_balance', label: 'Annual Leave' },
                          { key: 'sick_leave_balance', label: 'Sick Leave' },
                          { key: 'casual_leave_balance', label: 'Casual Leave' },
                          { key: 'emergency_leave_balance', label: 'Emergency Leave' },
                        ].map(({ key, label }) => (
                          <div key={key} className="bg-slate-50 p-3 rounded-lg text-center">
                            <p className="text-xs text-slate-500 mb-1">{label}</p>
                            <p className="font-bold text-slate-900 text-lg">
                              {(employeeDetails.leaveBalance as any)[key] ?? '-'}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">No leave balance information available.</p>
                    )}
                  </div>

                  {/* Current Leave Requests */}
                  <div className="rounded-xl border border-slate-200 p-4">
                    <h3 className="font-bold text-slate-900 mb-3">Pending Leave Requests</h3>
                    {employeeDetails.leaveRequests && employeeDetails.leaveRequests.length > 0 ? (
                      <div className="space-y-2">
                        {employeeDetails.leaveRequests
                          .filter((req: any) => req.status === 'PENDING')
                          .slice(0, 5)
                          .map((request: any, idx: number) => (
                            <div key={idx} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                              <div>
                                <p className="text-sm font-semibold text-slate-900">{request.leave_type || 'Leave Request'}</p>
                                <p className="text-xs text-slate-500 mt-1">
                                  {request.from_date && request.to_date
                                    ? `${new Date(request.from_date).toLocaleDateString()} - ${new Date(request.to_date).toLocaleDateString()}`
                                    : 'Date TBD'}
                                </p>
                              </div>
                              <span className="text-xs font-semibold px-2 py-1 rounded bg-amber-200 text-amber-800">Pending</span>
                            </div>
                          ))}
                        {employeeDetails.leaveRequests.filter((req: any) => req.status === 'PENDING').length === 0 && (
                          <p className="text-xs text-slate-500">No pending leave requests.</p>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">No leave requests found.</p>
                    )}
                  </div>

                  {/* Performance Score */}
                  <div className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center gap-2 mb-4">
                      <Award size={18} className="text-purple-600" />
                      <h3 className="font-bold text-slate-900">Performance Score</h3>
                    </div>
                    {employeeDetails.performanceScore ? (
                      <div className="text-center py-4">
                        <p className="text-4xl font-bold text-purple-600">{employeeDetails.performanceScore.finalScore.toFixed(1)}%</p>
                        <p className="text-xs text-slate-500 mt-2">Latest appraisal final score</p>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">No performance score available yet.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
