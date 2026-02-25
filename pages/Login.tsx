import React from 'react';
import { ArrowRight, Briefcase, Calendar, Globe, Shield, Users } from 'lucide-react';
import { UserRole } from '../types';

interface LoginProps {
  onLogin: (role: UserRole) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const roles = [
    {
      role: UserRole.EMPLOYEE,
      title: 'Employee',
      description: 'Request leave, track status, and manage personal records.',
      icon: Calendar,
      tone: 'bg-slate-100 text-slate-700',
      accent: 'from-slate-500 to-slate-700',
    },
    {
      role: UserRole.MANAGER,
      title: 'Manager',
      description: 'Manage approvals, direct reports, and delivery execution.',
      icon: Briefcase,
      tone: 'bg-blue-100 text-blue-700',
      accent: 'from-blue-500 to-indigo-700',
    },
    {
      role: UserRole.HR,
      title: 'HR Director',
      description: 'Handle workforce operations, compliance, and final leave approvals.',
      icon: Users,
      tone: 'bg-emerald-100 text-emerald-700',
      accent: 'from-emerald-500 to-teal-700',
    },
    {
      role: UserRole.ADMIN,
      title: 'Super Admin',
      description: 'System-wide control over people, finance, and governance.',
      icon: Shield,
      tone: 'bg-indigo-100 text-indigo-700',
      accent: 'from-indigo-500 to-violet-700',
    },
    {
      role: UserRole.CLIENT,
      title: 'Client User',
      description: 'Access billing, assigned team, leave visibility, and hiring tracker.',
      icon: Globe,
      tone: 'bg-amber-100 text-amber-700',
      accent: 'from-amber-500 to-orange-700',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl grid-cols-1 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-[1.05fr_1fr]">
        <section className="relative overflow-hidden bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#1e3a8a] p-8 text-white sm:p-10">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />
          <div className="absolute -bottom-16 -left-8 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
          <p className="text-xs uppercase tracking-[0.25em] text-slate-300">Telerelation ERP</p>
          <h1 className="mt-4 max-w-xl text-4xl font-extrabold tracking-tight sm:text-5xl">One workspace for every role.</h1>
          <p className="mt-4 max-w-lg text-sm text-slate-200 sm:text-base">
            NewDesign-aligned experience focused on clean flows, clear approvals, and role-based operational control.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {[
              'Modern leave approval flow',
              'Role-based people and finance access',
              'Client workspace for billing and hiring',
              'Unified module-level UX patterns',
            ].map((item) => (
              <div key={item} className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-200 backdrop-blur-sm">
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="p-6 sm:p-8 lg:p-10">
          <div className="mb-6">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Sign in as</h2>
            <p className="mt-1 text-sm text-slate-500">Choose a role to simulate the full ERP experience.</p>
          </div>

          <div className="space-y-3">
            {roles.map((item) => (
              <button
                key={item.role}
                onClick={() => onLogin(item.role)}
                className="group relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
              >
                <div
                  className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.accent} opacity-0 transition-opacity group-hover:opacity-100`}
                />
                <div className="flex items-start justify-between gap-3">
                  <div className={`inline-flex rounded-lg p-2 ${item.tone}`}>
                    <item.icon size={18} />
                  </div>
                  <ArrowRight size={16} className="text-slate-300 transition-colors group-hover:text-slate-500" />
                </div>
                <p className="mt-3 text-sm font-bold text-slate-900">{item.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{item.description}</p>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
