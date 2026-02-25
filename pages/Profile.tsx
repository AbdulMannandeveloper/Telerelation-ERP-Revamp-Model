import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  Download,
  Edit3,
  FileCheck,
  FileText,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { WorkspaceLoading } from '../components/WorkspaceLoading';
import { mockProfileService, ProfileTab, ProfileWorkspaceData } from '../services/mockProfileService';
import { UserRole } from '../types';

interface ProfileProps {
  userRole: UserRole;
  userId: number;
  initialTab?: ProfileTab;
}

const internalTabs: { id: ProfileTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'docs', label: 'Contracts & Payslips' },
  { id: 'performance', label: 'Performance & Development' },
];

const clientTabs: { id: ProfileTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'engagement', label: 'Engagement' },
  { id: 'performance', label: 'Reviews' },
];

export const Profile: React.FC<ProfileProps> = ({ userRole, userId, initialTab = 'overview' }) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>(initialTab);
  const [workspace, setWorkspace] = useState<ProfileWorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);

  const isClient = userRole === UserRole.CLIENT;
  const isAdmin = userRole === UserRole.ADMIN;
  const tabs = useMemo(() => (isClient ? clientTabs : internalTabs), [isClient]);

  useEffect(() => {
    if (tabs.some((tab) => tab.id === initialTab)) {
      setActiveTab(initialTab);
      return;
    }
    setActiveTab(tabs[0].id);
  }, [initialTab, tabs]);

  useEffect(() => {
    if (isAdmin) {
      setLoading(false);
      setWorkspace(null);
      return;
    }

    const load = async () => {
      setLoading(true);
      const data = await mockProfileService.getWorkspace(userId, userRole);
      setWorkspace(data);
      setLoading(false);
    };
    load();
  }, [isAdmin, userId, userRole]);

  if (isAdmin) {
    return (
      <div className="module-shell">
        <div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 to-slate-700 p-8 text-white">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Admin Workspace</p>
          <h1 className="mt-2 text-3xl font-bold">Super Admin</h1>
          <p className="mt-3 max-w-2xl text-slate-200">
            Personal profile is not applicable for Super Admin. Use manage modules for system control, people ops, and global settings.
          </p>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'People Ops', value: 'Manage organizational records' },
              { label: 'System Controls', value: 'Configure ERP governance controls' },
              { label: 'Audit Controls', value: 'Track governance events' },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-white/20 bg-white/10 p-4">
                <p className="text-sm font-semibold">{item.label}</p>
                <p className="text-xs text-slate-200 mt-1">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return <WorkspaceLoading message="Loading profile workspace..." />;
  }

  if (!workspace) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">Profile</h1>
        <p className="mt-2 text-sm text-slate-500">Profile data is currently unavailable for this user.</p>
      </div>
    );
  }

  return (
    <div className="module-shell">
      <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm">
        <div className="relative h-44 md:h-56 bg-gradient-to-r from-orange-300 via-pink-400 to-indigo-500">
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/20 via-transparent to-slate-900/10" />
          <div className="absolute top-4 right-4">
            <button className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-md text-white rounded-lg text-sm font-medium hover:bg-white/30 transition-colors">
              <Edit3 size={16} /> Edit Cover
            </button>
          </div>
        </div>

        <div className="px-6 py-5 md:px-8 md:py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div className="flex items-center gap-4 md:gap-5 min-w-0">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl border border-slate-200 shadow-sm overflow-hidden bg-white shrink-0">
                <img src={workspace.avatar} alt="Profile" className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0">
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 truncate">{workspace.name}</h1>
                <p className="text-slate-500 font-medium text-base md:text-lg truncate">{workspace.title}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 shadow-sm transition-all flex items-center gap-2">
                <Users size={16} /> {isClient ? 'Team View' : 'Org Chart'}
              </button>
              <button className="px-5 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 shadow-md transition-all flex items-center gap-2">
                <Edit3 size={16} /> Edit Profile
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="border-b border-slate-200 mt-6">
        <div className="flex gap-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-4 text-sm font-medium transition-colors relative ${
                activeTab === tab.id ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-t-full" />}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-4">
        <div className="module-shell">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Contact Information</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-slate-600">
                <Mail size={18} className="text-indigo-500" />
                <span>{workspace.contactEmail}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-600">
                <Phone size={18} className="text-indigo-500" />
                <span>{workspace.contactPhone}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-600">
                <MapPin size={18} className="text-indigo-500" />
                <span>{workspace.location}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-600">
                <Calendar size={18} className="text-indigo-500" />
                <span>{isClient ? 'Partner since' : 'Joined'} {workspace.joinedOn}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">{isClient ? 'Focus Areas' : 'Skills & Expertise'}</h3>
            <div className="flex flex-wrap gap-2">
              {workspace.skills.map((skill) => (
                <span key={skill} className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-sm font-medium">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'overview' && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-6">{isClient ? 'Partnership Timeline' : 'Career Timeline'}</h3>
              <div className="space-y-8 pl-2">
                {workspace.timeline.map((row) => (
                  <div key={row.id} className={`relative pl-6 border-l-2 ${row.current ? 'border-indigo-100' : 'border-slate-100'}`}>
                    <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full ${row.current ? 'bg-indigo-600 ring-4 ring-indigo-50' : 'bg-slate-300'}`} />
                    <h4 className="text-base font-bold text-slate-900">{row.title}</h4>
                    <span className={`text-sm font-medium ${row.current ? 'text-indigo-600' : 'text-slate-500'}`}>{row.period}</span>
                    <p className="text-slate-600 text-sm mt-2">{row.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'docs' && !isClient && (
            <div className="module-shell">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <FileCheck className="text-indigo-600" size={20} />
                  Contracts
                </h3>
                <div className="space-y-3">
                  {workspace.contracts.map((doc) => (
                    <div key={doc.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-white rounded-lg border border-slate-200 text-indigo-600">
                          <FileText size={24} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{doc.title}</p>
                          <p className="text-sm text-slate-500">Signed on {doc.signedOn}</p>
                        </div>
                      </div>
                      <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-full transition-all">
                        <Download size={20} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Briefcase className="text-emerald-600" size={20} />
                  Payslips
                </h3>
                <div className="space-y-3">
                  {workspace.payslips.length === 0 && <p className="text-sm text-slate-500">No payslips available.</p>}
                  {workspace.payslips.map((slip) => (
                    <div
                      key={slip.id}
                      className="flex justify-between items-center p-4 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer border border-transparent hover:border-slate-100"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs">PDF</div>
                        <div>
                          <p className="font-medium text-slate-900">{slip.month}</p>
                          <p className="text-xs text-slate-500">Processed: {slip.processedOn}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <span className="font-mono font-medium text-slate-700">{slip.amount}</span>
                        <Download size={18} className="text-slate-400" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'engagement' && isClient && (
            <div className="module-shell">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {workspace.clientMetrics.map((item) => (
                  <div key={item.id} className="rounded-xl border border-slate-100 p-4 bg-slate-50">
                    <p className="metric-label text-slate-500">{item.label}</p>
                    <p className="metric-value text-slate-900">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <FileCheck className="text-indigo-600" size={20} />
                  Client Documents
                </h3>
                <div className="space-y-3">
                  {workspace.contracts.map((doc) => (
                    <div key={doc.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                      <div>
                        <p className="font-bold text-slate-900">{doc.title}</p>
                        <p className="text-sm text-slate-500">Signed on {doc.signedOn}</p>
                      </div>
                      <Download size={18} className="text-slate-400" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Users className="text-emerald-600" size={20} />
                  Assigned Team
                </h3>
                <div className="space-y-3">
                  {workspace.assignedTeam.map((member) => (
                    <div key={member.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
                      <div>
                        <p className="font-semibold text-slate-900">{member.name}</p>
                        <p className="text-sm text-slate-500">{member.role}</p>
                      </div>
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded-full ${
                          member.availability === 'Available'
                            ? 'bg-emerald-100 text-emerald-700'
                            : member.availability === 'Limited'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {member.availability}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'performance' && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Award className="text-amber-500" size={20} />
                {isClient ? 'Delivery Reviews' : 'Performance Reviews'}
              </h3>
              <div className="relative pl-8 space-y-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {workspace.appraisals.map((row) => (
                  <div key={row.id} className={`relative ${row.completed ? '' : 'opacity-70'}`}>
                    <div
                      className={`absolute -left-[29px] top-1 w-6 h-6 rounded-full border-4 border-white flex items-center justify-center ${
                        row.completed ? 'bg-green-500' : 'bg-slate-300'
                      }`}
                    >
                      {row.completed && <CheckCircle2 size={12} className="text-white" />}
                    </div>
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <p className="font-bold text-slate-900 text-lg">{row.cycle}</p>
                        <p className="text-sm text-slate-500">Reviewer: {row.reviewer}</p>
                      </div>
                      <span
                        className={`text-xs font-bold px-2 py-1 rounded ${
                          row.completed ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {row.result}
                      </span>
                    </div>
                    <p className="mt-2 text-slate-600 text-sm">{row.summary}</p>
                    <button className="mt-3 text-sm font-semibold text-indigo-600 hover:underline">Download Full Report</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {isClient && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <ShieldCheck className="text-indigo-600" size={20} />
            Client Contacts
          </h3>
          <div className="space-y-3">
            {workspace.clientContacts.map((contact) => (
              <div key={contact.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
                <div>
                  <p className="font-semibold text-slate-900">{contact.name}</p>
                  <p className="text-sm text-slate-500">{contact.role}</p>
                </div>
                <p className="text-sm text-slate-600">{contact.email}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
