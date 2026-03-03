import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Banknote,
  Bell,
  BookOpen,
  Briefcase,
  Calendar,
  ClipboardCheck,
  ChevronDown,
  Command,
  FileText,
  LayoutDashboard,
  LogOut,
  Search,
  UserRoundSearch,
  Users,
} from 'lucide-react';
import { NavCategory, Page, UserRole } from '../types';

type ContextType = 'me' | 'work' | 'manage';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: Page;
  onNavigate: (page: Page) => void;
  userRole: UserRole;
  onLogout: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentPage, onNavigate, userRole, onLogout }) => {
  const [currentContext, setCurrentContext] = useState<ContextType>('me');
  const [activeDropdown, setActiveDropdown] = useState<ContextType | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const navMap: Record<ContextType, NavCategory[]> = {
    me: [
      {
        title: 'Personal',
        items: [
          { label: 'Dashboard', page: Page.DASHBOARD, icon: LayoutDashboard, description: 'My daily overview' },
          {
            label: 'Manage Leaves',
            page: Page.LEAVES_ME,
            icon: Calendar,
            roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR],
            description: 'Request and track your time off',
          },
          {
            label: 'My Profile',
            page: Page.PROFILE,
            icon: Users,
            roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR, UserRole.CLIENT],
            description: 'Personal details and records',
          },
        ],
      },
      {
        title: 'My Records',
        items: [
          {
            label: 'My Contract',
            page: Page.CONTRACT,
            icon: FileText,
            roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR],
            description: 'Employment terms and legal clauses',
          },
          {
            label: 'My Finance',
            page: Page.FINANCE,
            icon: Banknote,
            roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR],
            description: 'Payslips and compensation',
          },
          {
            label: 'My Time Tracking',
            page: Page.UTILIZATION,
            icon: ClipboardCheck,
            roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR],
            description: 'Track my hours across projects',
          },
        ],
      },
      {
        title: 'My Development',
        items: [
          {
            label: 'Performance & Development',
            page: Page.PERFORMANCE,
            icon: Award,
            roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR, UserRole.ADMIN, UserRole.CLIENT],
            description: 'My goals, reviews, and progress',
          },
          {
            label: 'Policies',
            page: Page.POLICIES,
            icon: BookOpen,
            roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR],
            description: 'Read and acknowledge policies',
          },
        ],
      },
    ],
    work: [
      {
        title: 'People & Teams',
        items: [
          {
            label: 'People Directory',
            page: Page.PEOPLE,
            icon: Users,
            roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR, UserRole.ADMIN, UserRole.CLIENT],
            description: 'Find colleagues and org structure',
          },
          {
            label: 'My Team',
            page: Page.MANAGER_TEAM,
            icon: Users,
            roles: [UserRole.MANAGER],
            description: 'Day-to-day team collaboration',
          },
        ],
      },
      {
        title: 'Recruitment & Hiring',
        items: [
          {
            label: 'Careers',
            page: Page.CAREERS,
            icon: UserRoundSearch,
            roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR, UserRole.ADMIN],
            description: 'Browse roles, refer candidates, hiring pipeline',
          },
        ],
      },
      {
        title: 'Content & Learning',
        items: [
          {
            label: 'Content Manager',
            page: Page.CONTENT_MANAGER,
            icon: FileText,
            roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR, UserRole.ADMIN],
            description: 'Create case studies and publications',
          },
          {
            label: 'Academy',
            page: Page.TRAINING_ACADEMY,
            icon: Award,
            roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR, UserRole.ADMIN],
            description: 'Courses, assessments, and certifications',
          },
        ],
      },
      {
        title: 'Operations',
        items: [
          {
            label: 'Resource Allocation',
            page: Page.UTILIZATION,
            icon: ClipboardCheck,
            roles: [UserRole.MANAGER, UserRole.HR, UserRole.ADMIN],
            description: 'Team time tracking and analytics',
          },
          {
            label: 'Finance Operations',
            page: Page.FINANCE,
            icon: Banknote,
            roles: [UserRole.HR, UserRole.ADMIN],
            description: 'Payroll and billing operations',
          },
        ],
      },
      {
        title: 'Client Services',
        items: [
          {
            label: 'Client Workspace',
            page: Page.CLIENT_WORKSPACE,
            icon: Briefcase,
            roles: [UserRole.CLIENT],
            description: 'Billing, team visibility, and hiring',
          },
          {
            label: 'Client Finance',
            page: Page.FINANCE,
            icon: Banknote,
            roles: [UserRole.CLIENT],
            description: 'Invoices and billing details',
          },
        ],
      },
    ],
    manage: [
      {
        title: 'Approvals',
        items: [
          {
            label: 'Leave Approvals',
            page: Page.LEAVES_WORK,
            icon: Calendar,
            roles: [UserRole.MANAGER, UserRole.HR, UserRole.ADMIN, UserRole.CLIENT],
            description: 'Review team leave requests with overlap detection',
          },
        ],
      },
      {
        title: 'Governance',
        items: [
          {
            label: 'People Governance',
            page: Page.PEOPLE,
            icon: Users,
            roles: [UserRole.HR, UserRole.ADMIN],
            description: 'Workforce planning and structure',
          },
          {
            label: 'Performance Management',
            page: Page.PERFORMANCE,
            icon: Award,
            roles: [UserRole.HR, UserRole.ADMIN],
            description: 'Appraisal cycles, templates, and final scores',
          },
          {
            label: 'Employment Contracts',
            page: Page.EMPLOYMENT_CONTRACTS,
            icon: FileText,
            roles: [UserRole.HR, UserRole.ADMIN],
            description: 'Contract generation and governance',
          },
          {
            label: 'Finance Control',
            page: Page.FINANCE,
            icon: Banknote,
            roles: [UserRole.ADMIN],
            description: 'Financial oversight, AP/AR, expense control',
          },
        ],
      },
    ],
  };

  const contextMeta: Record<ContextType, { label: string; icon: typeof Users }> = {
    me: { label: 'Me', icon: Users },
    work: { label: 'Work', icon: Briefcase },
    manage: { label: 'Manage', icon: ClipboardCheck },
  };

  const hasAccess = (roles?: UserRole[]) => {
    if (!roles || roles.length === 0) return true;
    return roles.includes(userRole);
  };

  const visibleCategoriesForContext = (ctx: ContextType) => {
    return navMap[ctx]
      .map((category) => ({
        ...category,
        items: category.items.filter((item) => hasAccess(item.roles)),
      }))
      .filter((category) => category.items.length > 0);
  };

  const splitCategoriesForColumns = (categories: NavCategory[]) => {
    const left: NavCategory[] = [];
    const right: NavCategory[] = [];
    let leftWeight = 0;
    let rightWeight = 0;

    categories.forEach((category) => {
      const categoryWeight = category.items.length + 0.75;
      if (leftWeight <= rightWeight) {
        left.push(category);
        leftWeight += categoryWeight;
      } else {
        right.push(category);
        rightWeight += categoryWeight;
      }
    });

    return [left, right];
  };

  useEffect(() => {
    const pageExistsInCurrentContext = navMap[currentContext].some((category) =>
      category.items.some((item) => item.page === currentPage && hasAccess(item.roles))
    );

    if (pageExistsInCurrentContext) return;

    const findContext = (page: Page): ContextType | null => {
      for (const ctx of ['me', 'work', 'manage'] as ContextType[]) {
        for (const category of navMap[ctx]) {
          if (category.items.some((item) => item.page === page && hasAccess(item.roles))) return ctx;
        }
      }
      return null;
    };

    const ctx = findContext(currentPage);
    if (ctx) setCurrentContext(ctx);
  }, [currentContext, currentPage, userRole]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavigate = (ctx: ContextType, page: Page) => {
    setCurrentContext(ctx);
    onNavigate(page);
    setActiveDropdown(null);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#eef4ff_0%,_#f8fafc_40%,_#f8fafc_100%)] flex flex-col font-sans text-slate-900">
      <div className="bg-white/95 backdrop-blur shadow-sm border-b border-slate-200 sticky top-0 z-50" ref={dropdownRef}>
        <div className="max-w-[1600px] mx-auto px-4 h-16 flex items-center justify-between">
          <button className="flex items-center gap-4 cursor-pointer select-none min-w-[220px]" onClick={() => onNavigate(Page.DASHBOARD)}>
            <span className="text-3xl font-extrabold tracking-tighter text-[#002B5C] lowercase">telerelation</span>
            <div className="h-6 w-px bg-slate-300" />
            <span className="text-slate-500 font-bold text-lg tracking-tight">home</span>
          </button>

          <div className="hidden md:flex items-center gap-8">
            {(['me', 'work', 'manage'] as ContextType[]).map((ctx) => {
              const visibleCategories = visibleCategoriesForContext(ctx);
              const canSeeContext = visibleCategories.length > 0;
              if (!canSeeContext) return null;

              const isActive = currentContext === ctx;
              const isOpen = activeDropdown === ctx;
              const ContextIcon = contextMeta[ctx].icon;
              const columns = ctx === 'manage' ? [visibleCategories] : splitCategoriesForColumns(visibleCategories).filter((column) => column.length > 0);

              return (
                <div key={ctx} className="relative">
                  <button
                    onClick={() => setActiveDropdown(isOpen ? null : ctx)}
                    className={`flex items-center gap-1.5 px-3 py-2 text-sm font-bold transition-all rounded-md ${
                      isActive || isOpen ? 'text-[#002B5C] bg-slate-50' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <ContextIcon size={14} />
                    {contextMeta[ctx].label}
                    <ChevronDown size={14} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isOpen && (
                    <div
                      className={`absolute top-full left-1/2 -translate-x-1/2 mt-3 border border-slate-200 bg-white shadow-xl rounded-xl p-4 z-50 ${
                        ctx === 'manage' ? 'w-[460px]' : 'w-[700px]'
                      }`}
                    >
                      <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-t border-l border-slate-200 rotate-45" />

                      <div className={`grid gap-6 relative z-10 ${ctx === 'manage' ? 'grid-cols-1' : 'grid-cols-2'}`}>
                        {columns.map((column, colIndex) => (
                          <div key={`${ctx}-col-${colIndex}`} className="space-y-6">
                            {column.map((category) => (
                              <div key={category.title} className="space-y-3">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-2">{category.title}</h3>
                                <div className="space-y-1">
                                  {category.items.map((item) => {
                                    const isItemActive = currentPage === item.page;
                                    return (
                                      <button
                                        key={item.label}
                                        onClick={() => handleNavigate(ctx, item.page)}
                                        className={`w-full flex items-start gap-3 p-2 rounded-lg transition-all text-left group ${
                                          isItemActive
                                            ? 'bg-white shadow-sm ring-1 ring-slate-200'
                                            : 'hover:bg-white hover:shadow-sm hover:ring-1 hover:ring-slate-200'
                                        }`}
                                      >
                                        <div
                                          className={`p-2 rounded-md shrink-0 ${
                                            isItemActive
                                              ? 'bg-[#002B5C] text-white'
                                              : 'bg-slate-200 text-slate-500 group-hover:text-[#002B5C] group-hover:bg-slate-100'
                                          }`}
                                        >
                                          <item.icon size={16} />
                                        </div>
                                        <div>
                                          <div className={`text-sm font-bold leading-none mb-1 whitespace-nowrap ${isItemActive ? 'text-[#002B5C]' : 'text-slate-700'}`}>
                                            {item.label}
                                          </div>
                                          {item.description && (
                                            <div className={`text-[10px] font-medium leading-tight ${isItemActive ? 'text-slate-500' : 'text-slate-400'}`}>
                                              {item.description}
                                            </div>
                                          )}
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-4 min-w-[220px] justify-end">
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-slate-400 w-48">
              <Search size={14} />
              <span className="text-xs font-medium flex-1">Search...</span>
              <div className="flex items-center gap-0.5 text-[10px] font-bold bg-slate-200 px-1.5 py-0.5 rounded text-slate-500">
                <Command size={10} /> K
              </div>
            </div>

            <button className="relative text-slate-500 hover:text-[#002B5C]" aria-label="notifications">
              <Bell size={20} />
              <span className="absolute -top-1 -right-0.5 w-2.5 h-2.5 bg-amber-500 rounded-full border-2 border-white" />
            </button>

            <div className="relative">
              <button
                onClick={() => setProfileOpen((prev) => !prev)}
                className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden border border-slate-300 hover:ring-2 hover:ring-[#002B5C] transition-all"
              >
                <img src="https://picsum.photos/90/90" alt="profile" className="w-full h-full object-cover" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-slate-100 z-50 overflow-hidden">
                  <div className="p-3 border-b border-slate-50 bg-slate-50/50">
                    <p className="font-bold text-sm text-slate-900">{userRole}</p>
                    <p className="text-xs text-slate-500">Role simulation</p>
                  </div>
                  <div className="p-1">
                    <button
                      onClick={() => {
                        onNavigate(Page.DASHBOARD);
                        setProfileOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded"
                    >
                      Home
                    </button>
                    <button
                      onClick={onLogout}
                      className="w-full text-left px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 rounded font-medium flex items-center gap-2"
                    >
                      <LogOut size={14} /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="md:hidden border-t border-slate-100 bg-white">
          <div className="px-4 pt-2 pb-1 flex items-center gap-2 overflow-x-auto">
            {(['me', 'work', 'manage'] as ContextType[])
              .filter((ctx) => visibleCategoriesForContext(ctx).length > 0)
              .map((ctx) => (
                <button
                  key={`mobile-${ctx}`}
                  onClick={() => setCurrentContext(ctx)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold capitalize transition-colors ${
                    currentContext === ctx ? 'bg-[#002B5C] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {ctx}
                </button>
              ))}
          </div>
          <div className="px-4 pb-3 flex items-center gap-2 overflow-x-auto">
            {visibleCategoriesForContext(currentContext)
              .flatMap((category) => category.items)
              .map((item) => {
                const isItemActive = currentPage === item.page;
                return (
                  <button
                    key={`mobile-item-${item.label}`}
                    onClick={() => handleNavigate(currentContext, item.page)}
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isItemActive
                        ? 'border-[#002B5C] bg-[#002B5C] text-white'
                        : 'border-slate-200 bg-white text-slate-600'
                    } whitespace-nowrap`}
                  >
                    <item.icon size={13} />
                    {item.label}
                  </button>
                );
              })}
          </div>
        </div>
      </div>

      <main className="erp-main flex-1 max-w-[1600px] w-full mx-auto px-4 py-6">{children}</main>
    </div>
  );
};
