import React from 'react';
import { EmployeeRecord } from '../services/mockEmployeesService';

interface OrganizationHierarchyChartProps {
  rows: EmployeeRecord[][];
  selectedEmployeeId: number | null;
  onSelectEmployee: (employeeId: number) => void;
}

const fullName = (employee: EmployeeRecord) => `${employee.first_name} ${employee.last_name}`;

const getDepartmentColor = (department: string): { bg: string; border: string; text: string } => {
  const colorMap: Record<string, { bg: string; border: string; text: string }> = {
    'Engineering': { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700' },
    'Product': { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700' },
    'Design': { bg: 'bg-pink-50', border: 'border-pink-200', text: 'text-pink-700' },
    'Sales': { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700' },
    'Marketing': { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700' },
    'HR': { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700' },
    'Finance': { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700' },
    'Operations': { bg: 'bg-cyan-50', border: 'border-cyan-200', text: 'text-cyan-700' },
  };
  return colorMap[department] || { bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-700' };
};

export const OrganizationHierarchyChart: React.FC<OrganizationHierarchyChartProps> = ({
  rows,
  selectedEmployeeId,
  onSelectEmployee,
}) => {
  if (rows.length === 0) {
    return (
      <div className="bg-white border border-slate-100 rounded-xl p-8 text-center text-slate-500">
        No organization hierarchy data available.
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {/* Legend */}
      <div className="bg-gradient-to-r from-slate-50 to-white rounded-lg border border-slate-100 p-4 mb-6">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Organization Levels</p>
        <div className="flex flex-wrap gap-4">
          {rows.map((row, index) => (
            <div key={`level-${index}`} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{
                backgroundColor: `hsl(${(index * 40) % 360}, 70%, 50%)`,
              }} />
              <span className="text-xs text-slate-600 font-medium">
                Level {index + 1} ({row.length} people)
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Hierarchy Chart */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 overflow-x-auto">
        <div className="min-w-[900px] flex flex-col items-center">
          {rows.map((row, rowIndex) => (
            <React.Fragment key={`org-row-${rowIndex}`}>
              {/* Row of employees */}
              <div className={`flex justify-center ${rowIndex === 0 ? 'gap-0' : 'gap-4 md:gap-8'} w-full`}>
                {row.map((employee) => {
                  const colors = getDepartmentColor(employee.department);
                  const isSelected = employee.id === selectedEmployeeId;
                  
                  return (
                    <button
                      key={employee.id}
                      onClick={() => onSelectEmployee(employee.id)}
                      className={`flex flex-col items-center transition-all ${
                        rowIndex === 0 ? 'w-56' : 'w-48'
                      } ${
                        isSelected
                          ? 'ring-2 ring-indigo-500 ring-offset-2'
                          : ''
                      }`}
                    >
                      {/* Card */}
                      <div
                        className={`w-full ${colors.bg} border-2 ${colors.border} rounded-xl p-4 shadow-sm hover:shadow-md transition-all cursor-pointer`}
                      >
                        {/* Level indicator */}
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                            Level {rowIndex + 1}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white border" style={{
                            borderColor: `var(--color-${rowIndex})`,
                            color: 'currentColor'
                          }}>
                            {employee.department}
                          </span>
                        </div>

                        {/* Profile */}
                        <div className="flex flex-col items-center">
                          <img
                            src={employee.avatar}
                            className={`${rowIndex === 0 ? 'w-14 h-14' : 'w-12 h-12'} rounded-full object-cover mb-3 border-2 border-white shadow-sm`}
                            alt={fullName(employee)}
                          />
                          <p className={`font-bold text-center text-slate-900 ${rowIndex === 0 ? 'text-sm' : 'text-xs'}`}>
                            {fullName(employee)}
                          </p>
                          <p className={`${colors.text} text-center font-semibold ${rowIndex === 0 ? 'text-xs mt-1' : 'text-[11px] mt-0.5'}`}>
                            {employee.designation}
                          </p>
                        </div>

                        {/* Status indicator */}
                        <div className="mt-3 flex justify-center">
                          <span className={`text-[10px] font-semibold px-2 py-1 rounded-full ${
                            employee.is_active
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}>
                            {employee.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Connector lines */}
              {rowIndex < rows.length - 1 && (
                <div className="flex flex-col items-center py-4">
                  {/* Vertical line down from current level */}
                  <div className="w-px h-8 bg-gradient-to-b from-slate-300 to-slate-200" />

                  {/* Horizontal line connecting to next level */}
                  {rows[rowIndex + 1].length > 1 && (
                    <div
                      className="relative h-8"
                      style={{
                        width: `${Math.max(300, rows[rowIndex + 1].length * 200)}px`,
                      }}
                    >
                      {/* Main horizontal connector */}
                      <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent" />

                      {/* Vertical connectors to each employee in next level */}
                      {rows[rowIndex + 1].map((employee, index) => {
                        const divisor = Math.max(1, rows[rowIndex + 1].length - 1);
                        const leftPercent = `${(index / divisor) * 100}%`;
                        return (
                          <div
                            key={`connector-${employee.id}`}
                            className="absolute top-0 w-px h-6 bg-slate-300 hover:bg-indigo-400 transition-colors"
                            style={{ left: leftPercent }}
                          />
                        );
                      })}
                    </div>
                  )}

                  {/* Single connector for single child */}
                  {rows[rowIndex + 1].length === 1 && (
                    <div className="w-px h-6 bg-slate-300" />
                  )}
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Department Summary */}
      <div className="mt-6 bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg border border-slate-100 p-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Department Breakdown</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Array.from(
            rows.reduce((acc, row) => {
              for (const emp of row) {
                acc.set(emp.department, (acc.get(emp.department) || 0) + 1);
              }
              return acc;
            }, new Map<string, number>())
          )
            .sort((a, b) => b[1] - a[1])
            .map(([dept, count]) => {
              const colors = getDepartmentColor(dept);
              return (
                <div key={dept} className={`${colors.bg} border ${colors.border} rounded-lg p-3 text-center`}>
                  <p className={`text-xs font-semibold ${colors.text}`}>{count}</p>
                  <p className="text-[10px] text-slate-600 mt-1">{dept}</p>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};
