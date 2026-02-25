import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  CheckSquare,
  Clock3,
  Mail,
  Plus,
  X,
} from 'lucide-react';
import { ToastMessage, ToastStack, ToastType } from '../components/ToastStack';
import { UserRole } from '../types';

interface DashboardProps {
  userRole?: UserRole;
  userId?: number;
}

type AnnouncementAudience = 'all' | 'internal' | 'client';
type AnnouncementStep = 1 | 2;

interface AnnouncementRecipient {
  id: number;
  name: string;
  role: UserRole;
}

interface NewsItem {
  id: number;
  title: string;
  summary: string;
  date: string;
  tag: string;
  color: string;
  image: string;
  author: string;
  audience: AnnouncementAudience;
  recipientKeys: string[];
}

interface MailItem {
  from: string;
  subject: string;
  preview: string;
  time: string;
  unread: boolean;
}

interface ActionItem {
  type: string;
  title: string;
  due: string;
  urgent: boolean;
}

interface ScheduleItem {
  id: string;
  title: string;
  detail: string;
  when: string;
  bucket: 'today' | 'upcoming';
}

interface AnnouncementFormState {
  title: string;
  summary: string;
  tag: string;
  image: string;
  imageFileName: string;
  audience: AnnouncementAudience;
  recipientKeys: string[];
}

const fallbackHeroImage =
  'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80';

const defaultUserIdsByRole: Record<UserRole, number> = {
  [UserRole.EMPLOYEE]: 101,
  [UserRole.MANAGER]: 102,
  [UserRole.HR]: 900,
  [UserRole.ADMIN]: 900,
  [UserRole.CLIENT]: 1201,
};

const announcementRecipients: AnnouncementRecipient[] = [
  { id: 101, name: 'Aisha Khan', role: UserRole.EMPLOYEE },
  { id: 102, name: 'Omar Ali', role: UserRole.MANAGER },
  { id: 900, name: 'Fatima Noor', role: UserRole.HR },
  { id: 900, name: 'System Admin', role: UserRole.ADMIN },
  { id: 1201, name: 'Acme Super User', role: UserRole.CLIENT },
];

const audienceDetails: Record<AnnouncementAudience, { label: string; hint: string }> = {
  all: { label: 'All', hint: 'Everyone in ERP' },
  internal: { label: 'Internal', hint: 'Admin, HR, managers, employees' },
  client: { label: 'Client', hint: 'Only client users' },
};

const announcementStepDetails: { id: AnnouncementStep; title: string; description: string }[] = [
  { id: 1, title: 'Content', description: 'Title, summary, and category' },
  { id: 2, title: 'Audience', description: 'Target users and recipients' },
];

const buildRecipientKey = (recipient: Pick<AnnouncementRecipient, 'id' | 'role'>) => `${recipient.role}:${recipient.id}`;

const recipientsForAudience = (audience: AnnouncementAudience) => {
  if (audience === 'internal') {
    return announcementRecipients.filter((recipient) => recipient.role !== UserRole.CLIENT);
  }
  if (audience === 'client') {
    return announcementRecipients.filter((recipient) => recipient.role === UserRole.CLIENT);
  }
  return announcementRecipients;
};

const recipientKeysForAudience = (audience: AnnouncementAudience) => recipientsForAudience(audience).map((recipient) => buildRecipientKey(recipient));

const initialNewsData: NewsItem[] = [
  {
    id: 1,
    title: 'Q2 Strategy: Expanding our footprint in APAC',
    summary:
      'Join us this Friday for a special town hall with the leadership team as we unveil our roadmap for the new Singapore and Tokyo offices.',
    date: '2 hrs ago',
    tag: 'Global Announcement',
    color: 'text-blue-600 bg-blue-50',
    image:
      'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
    author: 'Admin',
    audience: 'all',
    recipientKeys: recipientKeysForAudience('all'),
  },
  {
    id: 2,
    title: 'New Travel Expense Policy',
    summary:
      'Effective immediately, all international travel requires VP approval. Per diem rates for London and New York have been adjusted.',
    date: '5 hrs ago',
    tag: 'Policy Update',
    color: 'text-amber-600 bg-amber-50',
    image:
      'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?ixlib=rb-4.0.3&auto=format&fit=crop&w=2074&q=80',
    author: 'HR Dept',
    audience: 'internal',
    recipientKeys: recipientKeysForAudience('internal'),
  },
  {
    id: 3,
    title: 'Client Win: TechCorp',
    summary:
      'We are thrilled to announce a 3-year strategic partnership with TechCorp to lead their digital transformation initiative.',
    date: 'Yesterday',
    tag: 'Sales Win',
    color: 'text-emerald-600 bg-emerald-50',
    image:
      'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-4.0.3&auto=format&fit=crop&w=2032&q=80',
    author: 'Sales Team',
    audience: 'all',
    recipientKeys: recipientKeysForAudience('all'),
  },
  {
    id: 4,
    title: 'Welcome our new Interns',
    summary:
      'Please welcome our Summer 2026 cohort. They will be joining the Data Analytics and Strategy practices.',
    date: 'Feb 20',
    tag: 'People',
    color: 'text-indigo-600 bg-indigo-50',
    image:
      'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?ixlib=rb-4.0.3&auto=format&fit=crop&w=2084&q=80',
    author: 'HR Dept',
    audience: 'internal',
    recipientKeys: recipientKeysForAudience('internal'),
  },
];

const inboxItems: MailItem[] = [
  {
    from: 'David Chen',
    subject: 'Re: Strategy Deck Review',
    preview: 'Looks good, just a few comments on slide 4...',
    time: '10:30 AM',
    unread: true,
  },
  {
    from: 'Google Calendar',
    subject: 'Invitation: Team Sync @ 2pm',
    preview: 'You have been invited to the following event...',
    time: '09:15 AM',
    unread: false,
  },
  {
    from: 'Client: Acme',
    subject: 'Contract Signed',
    preview: 'Please find the attached countersigned SOW...',
    time: 'Yesterday',
    unread: false,
  },
  {
    from: 'HR Support',
    subject: 'Benefits Enrollment',
    preview: 'Open enrollment begins next Monday...',
    time: 'Yesterday',
    unread: false,
  },
];

const roleActions: Record<UserRole, ActionItem[]> = {
  [UserRole.EMPLOYEE]: [
    { type: 'Leave', title: 'Submit annual leave request', due: 'Today', urgent: false },
    { type: 'Utilization', title: 'Log yesterday utilization', due: 'Today', urgent: true },
    { type: 'Development', title: 'Complete academy module: Business communication', due: 'Tomorrow', urgent: false },
    { type: 'Policy', title: 'Acknowledge updated travel policy', due: '3 days', urgent: false },
  ],
  [UserRole.MANAGER]: [
    { type: 'Approval', title: 'Leave Request: Sarah Ahmed', due: 'Today', urgent: true },
    { type: 'Hiring', title: 'Review shortlisted candidates (2)', due: 'Today', urgent: false },
    { type: 'Development', title: 'Assign training plan for new joiner', due: 'Tomorrow', urgent: true },
    { type: 'Utilization', title: 'Approve pending timesheet entries', due: '2 days', urgent: false },
  ],
  [UserRole.HR]: [
    { type: 'Hiring', title: 'Move 3 requisitions to sourcing', due: 'Today', urgent: true },
    { type: 'Onboarding', title: 'Finalize onboarding checklist', due: 'Today', urgent: false },
    { type: 'Policy', title: 'Publish policy acknowledgement batch', due: 'Tomorrow', urgent: false },
    { type: 'Payroll', title: 'Verify pending payroll adjustments', due: '2 days', urgent: true },
  ],
  [UserRole.ADMIN]: [
    { type: 'Governance', title: 'Approve org-wide policy update', due: 'Today', urgent: true },
    { type: 'Finance', title: 'Review client billing exceptions', due: 'Today', urgent: false },
    { type: 'Delivery', title: 'Review module rollout checklist', due: 'Tomorrow', urgent: false },
    { type: 'People Ops', title: 'Confirm structure change request', due: '2 days', urgent: true },
  ],
  [UserRole.CLIENT]: [
    { type: 'Leave', title: 'Review manager-approved leave requests', due: 'Today', urgent: true },
    { type: 'Hiring', title: 'Track assigned hiring requests', due: 'Today', urgent: false },
    { type: 'Billing', title: 'Review invoice awaiting confirmation', due: 'Tomorrow', urgent: false },
    { type: 'Team', title: 'Acknowledge upcoming team availability', due: '3 days', urgent: false },
  ],
};

const roleSchedules: Record<UserRole, ScheduleItem[]> = {
  [UserRole.EMPLOYEE]: [
    { id: 'emp-1', title: 'Daily standup', detail: 'Engineering team sync', when: '10:00 AM', bucket: 'today' },
    { id: 'emp-2', title: 'Submit leave plan', detail: 'Annual leave for April', when: '4:00 PM', bucket: 'today' },
    { id: 'emp-3', title: 'Learning block', detail: 'Academy: critical thinking', when: 'Tomorrow', bucket: 'upcoming' },
    { id: 'emp-4', title: 'Policy deadline', detail: 'Travel policy acknowledgement', when: 'In 3 days', bucket: 'upcoming' },
  ],
  [UserRole.MANAGER]: [
    { id: 'mgr-1', title: 'Team sync', detail: 'Weekly planning with squad', when: '9:30 AM', bucket: 'today' },
    { id: 'mgr-2', title: 'Approval window', detail: '2 leave requests pending', when: '11:00 AM', bucket: 'today' },
    { id: 'mgr-3', title: 'Candidate panel', detail: 'Backend Engineer interviews', when: 'Tomorrow', bucket: 'upcoming' },
    { id: 'mgr-4', title: 'Development planning', detail: 'Review training plans for team', when: 'In 2 days', bucket: 'upcoming' },
  ],
  [UserRole.HR]: [
    { id: 'hr-1', title: 'Hiring queue review', detail: 'Requisitions and stage updates', when: '10:00 AM', bucket: 'today' },
    { id: 'hr-2', title: 'Onboarding check', detail: '2 new joiners this week', when: '1:00 PM', bucket: 'today' },
    { id: 'hr-3', title: 'Policy publish', detail: 'Acknowledgement cycle launch', when: 'Tomorrow', bucket: 'upcoming' },
    { id: 'hr-4', title: 'Payroll handoff', detail: 'Monthly adjustment lock', when: 'In 2 days', bucket: 'upcoming' },
  ],
  [UserRole.ADMIN]: [
    { id: 'adm-1', title: 'Ops review', detail: 'Cross-module health review', when: '9:00 AM', bucket: 'today' },
    { id: 'adm-2', title: 'Executive sync', detail: 'Delivery and risk update', when: '3:00 PM', bucket: 'today' },
    { id: 'adm-3', title: 'Finance checkpoint', detail: 'Billing and collections summary', when: 'Tomorrow', bucket: 'upcoming' },
    { id: 'adm-4', title: 'Governance checkpoint', detail: 'Access control and audit review', when: 'In 2 days', bucket: 'upcoming' },
  ],
  [UserRole.CLIENT]: [
    { id: 'cli-1', title: 'Team availability review', detail: 'Upcoming leaves for assigned team', when: '10:30 AM', bucket: 'today' },
    { id: 'cli-2', title: 'Role request check', detail: 'Status of active hiring needs', when: '2:30 PM', bucket: 'today' },
    { id: 'cli-3', title: 'Invoice confirmation', detail: 'Review latest billing summary', when: 'Tomorrow', bucket: 'upcoming' },
    { id: 'cli-4', title: 'Resource planning', detail: 'Next-week staffing alignment', when: 'In 3 days', bucket: 'upcoming' },
  ],
};

const createEmptyAnnouncementForm = (): AnnouncementFormState => ({
  title: '',
  summary: '',
  tag: '',
  image: '',
  imageFileName: '',
  audience: 'all',
  recipientKeys: recipientKeysForAudience('all'),
});

const getTagTone = (tag: string) => {
  const normalized = tag.trim().toLowerCase();
  if (normalized.includes('policy')) return 'text-amber-600 bg-amber-50';
  if (normalized.includes('win') || normalized.includes('sales')) return 'text-emerald-600 bg-emerald-50';
  if (normalized.includes('people') || normalized.includes('hr')) return 'text-indigo-600 bg-indigo-50';
  return 'text-blue-600 bg-blue-50';
};

export const Dashboard: React.FC<DashboardProps> = ({ userRole, userId }) => {
  const role = userRole || UserRole.EMPLOYEE;
  const resolvedUserId = userId ?? defaultUserIdsByRole[role];
  const viewerRecipientKey = buildRecipientKey({ id: resolvedUserId, role });
  const canPublishAnnouncements = role === UserRole.ADMIN;
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [newsItems, setNewsItems] = useState<NewsItem[]>(initialNewsData);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [announcementDialogOpen, setAnnouncementDialogOpen] = useState(false);
  const [announcementForm, setAnnouncementForm] = useState<AnnouncementFormState>(createEmptyAnnouncementForm);
  const [announcementErrors, setAnnouncementErrors] = useState<Record<string, string>>({});
  const [announcementStep, setAnnouncementStep] = useState<AnnouncementStep>(1);
  const [imageInputKey, setImageInputKey] = useState(1);

  const actionItems = useMemo(() => roleActions[role] || roleActions[UserRole.EMPLOYEE], [role]);
  const scheduleItems = useMemo(() => roleSchedules[role] || roleSchedules[UserRole.EMPLOYEE], [role]);
  const visibleNewsItems = useMemo(() => {
    if (role === UserRole.ADMIN) {
      return newsItems;
    }
    return newsItems.filter((item) => item.recipientKeys.includes(viewerRecipientKey));
  }, [newsItems, role, viewerRecipientKey]);
  const availableRecipients = useMemo(
    () => recipientsForAudience(announcementForm.audience),
    [announcementForm.audience]
  );

  const todayItems = useMemo(() => scheduleItems.filter((item) => item.bucket === 'today'), [scheduleItems]);
  const upcomingItems = useMemo(() => scheduleItems.filter((item) => item.bucket === 'upcoming'), [scheduleItems]);

  useEffect(() => {
    if (!visibleNewsItems.length) {
      setSelectedNews(null);
      return;
    }
    setSelectedNews((current) => {
      if (current && visibleNewsItems.some((item) => item.id === current.id)) {
        return current;
      }
      return visibleNewsItems[0];
    });
  }, [visibleNewsItems]);

  const pushToast = (message: string, type: ToastType = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3200);
  };

  const validateStepOne = () => {
    const errors: Record<string, string> = {};
    if (!announcementForm.title.trim()) errors.title = 'Title is required.';
    if (!announcementForm.summary.trim()) errors.summary = 'Summary is required.';
    if (!announcementForm.tag.trim()) errors.tag = 'Category is required.';
    setAnnouncementErrors((prev) => {
      const { title, summary, tag, ...remaining } = prev;
      return { ...remaining, ...errors };
    });
    return Object.keys(errors).length === 0;
  };

  const validateStepTwo = () => {
    const errors: Record<string, string> = {};
    if (!announcementForm.recipientKeys.length) errors.recipients = 'Select at least one recipient.';
    setAnnouncementErrors((prev) => {
      const { recipients, ...remaining } = prev;
      return { ...remaining, ...errors };
    });
    return Object.keys(errors).length === 0;
  };

  const clearAnnouncementError = (field: string) => {
    setAnnouncementErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const moveAnnouncementNext = () => {
    if (announcementStep !== 1) return;
    if (!validateStepOne()) return;
    setAnnouncementStep(2);
  };

  const handleAudienceChange = (audience: AnnouncementAudience) => {
    setAnnouncementForm((prev) => ({
      ...prev,
      audience,
      recipientKeys: recipientKeysForAudience(audience),
    }));
    setAnnouncementErrors((prev) => {
      const { recipients, ...remaining } = prev;
      return remaining;
    });
  };

  const toggleRecipient = (recipientKey: string) => {
    setAnnouncementForm((prev) => {
      const alreadySelected = prev.recipientKeys.includes(recipientKey);
      const nextRecipientKeys = alreadySelected
        ? prev.recipientKeys.filter((key) => key !== recipientKey)
        : [...prev.recipientKeys, recipientKey];

      return {
        ...prev,
        recipientKeys: nextRecipientKeys,
      };
    });
    setAnnouncementErrors((prev) => {
      const { recipients, ...remaining } = prev;
      return remaining;
    });
  };

  const createAnnouncement = () => {
    if (!validateStepOne() || !validateStepTwo()) return;

    const tag = announcementForm.tag.trim();
    const uniqueRecipientKeys = Array.from(new Set(announcementForm.recipientKeys));
    const newAnnouncement: NewsItem = {
      id: Date.now(),
      title: announcementForm.title.trim(),
      summary: announcementForm.summary.trim(),
      date: 'Just now',
      tag,
      color: getTagTone(tag),
      image: announcementForm.image.trim() || fallbackHeroImage,
      author: 'Admin',
      audience: announcementForm.audience,
      recipientKeys: uniqueRecipientKeys,
    };

    setNewsItems((prev) => [newAnnouncement, ...prev]);
    setSelectedNews(newAnnouncement);
    setAnnouncementDialogOpen(false);
    setAnnouncementForm(createEmptyAnnouncementForm());
    setAnnouncementErrors({});
    setAnnouncementStep(1);
    setImageInputKey((prev) => prev + 1);
    pushToast(`Announcement published to ${audienceDetails[announcementForm.audience].label.toLowerCase()} audience.`, 'success');
  };

  const handleAnnouncementImageUpload = async (file: File | null) => {
    if (!file) {
      setAnnouncementForm((prev) => ({ ...prev, image: '', imageFileName: '' }));
      return;
    }

    if (!file.type.startsWith('image/')) {
      pushToast('Please upload a valid image file.', 'error');
      return;
    }

    if (file.size > 3.5 * 1024 * 1024) {
      pushToast('Please upload an image smaller than 3.5MB for the demo.', 'error');
      return;
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read image.'));
      reader.onload = () => resolve(String(reader.result || ''));
      reader.readAsDataURL(file);
    });

    setAnnouncementForm((prev) => ({ ...prev, image: dataUrl, imageFileName: file.name }));
  };

  return (
    <div className="module-shell">
      <ToastStack toasts={toasts} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-auto lg:h-[420px]">
        {selectedNews ? (
          <div className="lg:col-span-2 relative rounded-3xl overflow-hidden shadow-sm group cursor-pointer transition-all duration-500">
            <img
              src={selectedNews.image}
              alt={selectedNews.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/40 to-transparent opacity-90" />
            <div className="absolute bottom-0 left-0 p-8 text-white w-full">
              <div className="flex justify-between items-end">
                <div className="max-w-2xl">
                  <span className="px-3 py-1 bg-white/20 backdrop-blur-md text-xs font-bold uppercase tracking-wider rounded-full mb-3 inline-block border border-white/30">
                    {selectedNews.tag}
                  </span>
                  <h2 className="text-3xl md:text-4xl font-bold mb-3 leading-tight drop-shadow-lg">{selectedNews.title}</h2>
                  <p className="text-slate-200 mb-6 font-light text-sm md:text-base line-clamp-2">{selectedNews.summary}</p>
                  <div className="flex items-center gap-4 flex-wrap">
                    <button className="flex items-center gap-2 px-6 py-2.5 bg-white text-[#0f172a] rounded-xl font-semibold hover:bg-slate-100 transition-colors text-sm">
                      Read Full Story <ArrowRight size={16} />
                    </button>
                    <span className="text-xs text-slate-300">Posted by {selectedNews.author} • {selectedNews.date}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-100 via-slate-50 to-white p-8 flex flex-col justify-end">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Latest Updates</span>
            <h2 className="mt-3 text-2xl font-bold text-slate-900">No updates available yet</h2>
            <p className="mt-2 text-sm text-slate-600">
              Once announcements are published for your account, they will appear here.
            </p>
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col overflow-hidden">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center gap-2">
            <h3 className="font-bold text-slate-800">Latest Updates</h3>
            <div className="flex items-center gap-2">
              {canPublishAnnouncements && (
                <button
                  onClick={() => {
                    setAnnouncementForm(createEmptyAnnouncementForm());
                    setAnnouncementErrors({});
                    setAnnouncementStep(1);
                    setAnnouncementDialogOpen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#002B5C] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-950"
                >
                  <Plus size={12} />
                  Add
                </button>
              )}
              <span className="text-[10px] font-medium text-slate-500 bg-white px-2 py-1 rounded border border-slate-200">Archive</span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {visibleNewsItems.length ? (
              visibleNewsItems.map((news) => (
                <div
                  key={news.id}
                  onClick={() => setSelectedNews(news)}
                  className={`p-3 rounded-xl transition-all cursor-pointer group mb-1 border border-transparent ${
                    selectedNews?.id === news.id ? 'bg-slate-50 border-slate-200 shadow-sm' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${news.color}`}>{news.tag}</span>
                    <span className="text-[10px] text-slate-400">{news.date}</span>
                  </div>
                  <h4 className={`text-sm font-semibold leading-snug ${selectedNews?.id === news.id ? 'text-indigo-600' : 'text-slate-800'}`}>
                    {news.title}
                  </h4>
                </div>
              ))
            ) : (
              <div className="h-full flex items-center justify-center px-3 text-center">
                <p className="text-xs text-slate-500">No announcements are shared with your account yet.</p>
              </div>
            )}
          </div>
          <div className="p-3 border-t border-slate-100 text-center">
            <button className="text-xs font-semibold text-slate-500 hover:text-indigo-600">View All Updates</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col h-80">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="bg-red-50 p-1.5 rounded text-red-600">
                <Mail size={16} />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">My Inbox</h3>
            </div>
            <span className="text-[10px] bg-slate-100 px-2 py-1 rounded text-slate-500">Synced: 2m ago</span>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
            {inboxItems.map((email) => (
              <div key={`${email.from}-${email.subject}`} className="p-3 hover:bg-slate-50 cursor-pointer transition-colors group">
                <div className="flex justify-between items-center mb-0.5">
                  <span className={`text-xs font-bold ${email.unread ? 'text-slate-900' : 'text-slate-600'}`}>{email.from}</span>
                  <span className="text-[10px] text-slate-400">{email.time}</span>
                </div>
                <p className={`text-xs truncate ${email.unread ? 'font-semibold text-slate-800' : 'text-slate-600'}`}>{email.subject}</p>
                <p className="text-[10px] text-slate-400 truncate mt-0.5">{email.preview}</p>
              </div>
            ))}
          </div>
          <div className="p-2 text-center border-t border-slate-100">
            <button className="text-xs font-bold text-indigo-600 hover:underline">Open Gmail</button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col h-80">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-50 p-1.5 rounded text-indigo-600">
                <CheckSquare size={16} />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">Action Center</h3>
            </div>
            <span className="text-xs font-bold text-slate-900 bg-indigo-100 px-2 py-0.5 rounded-full">{actionItems.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
            {actionItems.map((task) => (
              <div key={`${task.type}-${task.title}`} className="p-4 flex items-center justify-between group hover:bg-slate-50">
                <div className="flex items-start gap-3">
                  <div className={`w-2 h-2 mt-1.5 rounded-full ${task.urgent ? 'bg-red-500' : 'bg-slate-300'}`} />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{task.title}</p>
                    <p className="text-xs text-slate-500">{task.type} • Due {task.due}</p>
                  </div>
                </div>
                <button className="text-xs font-bold text-slate-400 group-hover:text-indigo-600 border border-slate-200 group-hover:border-indigo-600 px-2 py-1 rounded transition-all">
                  View
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <CalendarClock size={16} />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">My Day & Upcoming</h3>
              <p className="text-xs text-slate-500">Your schedule and near-term priorities by role.</p>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <p className="metric-label text-slate-500">Today</p>
            <div className="mt-3 space-y-3">
              {todayItems.map((item) => (
                <div key={item.id} className="rounded-lg border border-slate-100 bg-white p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-500 mt-1">{item.detail}</p>
                    </div>
                    <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 rounded-full px-2 py-1">{item.when}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <p className="metric-label text-slate-500">Upcoming</p>
            <div className="mt-3 space-y-3">
              {upcomingItems.map((item) => (
                <div key={item.id} className="rounded-lg border border-slate-100 bg-white p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-500 mt-1">{item.detail}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 bg-slate-100 rounded-full px-2 py-1">
                      <Clock3 size={12} />
                      {item.when}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {announcementDialogOpen && (
        <div className="fixed inset-0 z-[76] bg-slate-900/45">
          <div className="absolute inset-0 overflow-y-auto">
            <div className="flex min-h-full items-start justify-center p-4 md:p-6">
              <div className="w-full max-w-3xl max-h-[calc(100vh-2rem)] md:max-h-[calc(100vh-3rem)] rounded-2xl border border-slate-200 bg-white shadow-2xl flex flex-col overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">Add Announcement</h3>
                    <p className="text-sm text-slate-500 mt-1">This update will appear in Latest Updates on the homepage.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAnnouncementDialogOpen(false);
                      setAnnouncementStep(1);
                    }}
                    className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="px-5 pt-4">
                  <div className="grid grid-cols-2 gap-2">
                    {announcementStepDetails.map((stepItem) => (
                      <div
                        key={stepItem.id}
                        className={`rounded-lg border px-3 py-2 ${
                          stepItem.id === announcementStep
                            ? 'border-indigo-300 bg-indigo-50'
                            : stepItem.id < announcementStep
                              ? 'border-emerald-200 bg-emerald-50'
                              : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <p
                          className={`text-xs font-semibold ${
                            stepItem.id === announcementStep ? 'text-indigo-700' : stepItem.id < announcementStep ? 'text-emerald-700' : 'text-slate-500'
                          }`}
                        >
                          Step {stepItem.id}: {stepItem.title}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{stepItem.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-5 pt-4">
                  {announcementStep === 1 && (
                    <div className="space-y-4">
                      <div>
                        <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Title</label>
                        <input
                          value={announcementForm.title}
                          onChange={(event) => {
                            setAnnouncementForm((prev) => ({ ...prev, title: event.target.value }));
                            clearAnnouncementError('title');
                          }}
                          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                          placeholder="Enter announcement title"
                        />
                        {announcementErrors.title && <p className="mt-1 text-xs text-rose-600">{announcementErrors.title}</p>}
                      </div>

                      <div>
                        <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Summary</label>
                        <textarea
                          rows={4}
                          value={announcementForm.summary}
                          onChange={(event) => {
                            setAnnouncementForm((prev) => ({ ...prev, summary: event.target.value }));
                            clearAnnouncementError('summary');
                          }}
                          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm resize-none"
                          placeholder="Add a concise announcement summary"
                        />
                        {announcementErrors.summary && <p className="mt-1 text-xs text-rose-600">{announcementErrors.summary}</p>}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Category</label>
                          <input
                            value={announcementForm.tag}
                            onChange={(event) => {
                              setAnnouncementForm((prev) => ({ ...prev, tag: event.target.value }));
                              clearAnnouncementError('tag');
                            }}
                            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                            placeholder="e.g. Policy Update"
                          />
                          {announcementErrors.tag && <p className="mt-1 text-xs text-rose-600">{announcementErrors.tag}</p>}
                        </div>

                        <div>
                          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Header Image (optional)</label>
                          <div className="mt-1 rounded-lg border border-slate-200 bg-white p-3">
                            <div className="flex items-center justify-between gap-2">
                              <input
                                key={imageInputKey}
                                type="file"
                                accept="image/*"
                                onChange={(event) => void handleAnnouncementImageUpload(event.target.files?.[0] || null)}
                                className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-slate-800"
                              />
                              {!!announcementForm.image && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAnnouncementForm((prev) => ({ ...prev, image: '', imageFileName: '' }));
                                    setImageInputKey((prev) => prev + 1);
                                  }}
                                  className="shrink-0 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                  Remove
                                </button>
                              )}
                            </div>

                            <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                              <span className="truncate">{announcementForm.imageFileName ? announcementForm.imageFileName : 'PNG / JPG recommended (max 3.5MB)'}</span>
                              {!!announcementForm.image && <span className="font-semibold text-emerald-700">Ready</span>}
                            </div>

                            {!!announcementForm.image && (
                              <div className="mt-3 overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
                                <img src={announcementForm.image} alt="Announcement preview" className="h-24 w-full object-cover" />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {announcementStep === 2 && (
                    <div className="space-y-4">
                      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                        <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Audience</label>
                        <p className="text-xs text-slate-500 mt-1">Choose who should receive this announcement.</p>
                        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2">
                          {(Object.keys(audienceDetails) as AnnouncementAudience[]).map((audience) => {
                            const isActive = announcementForm.audience === audience;
                            return (
                              <button
                                key={audience}
                                type="button"
                                onClick={() => handleAudienceChange(audience)}
                                className={`rounded-lg border px-3 py-2 text-left transition ${
                                  isActive
                                    ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                }`}
                              >
                                <p className="text-xs font-semibold">{audienceDetails[audience].label}</p>
                                <p className="text-[11px] mt-0.5 opacity-90">{audienceDetails[audience].hint}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-white p-4">
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <div>
                            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Recipients</label>
                            <p className="text-xs text-slate-500 mt-1">{announcementForm.recipientKeys.length} selected</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setAnnouncementForm((prev) => ({
                                  ...prev,
                                  recipientKeys: recipientKeysForAudience(prev.audience),
                                }))
                              }
                              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                            >
                              Select all
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setAnnouncementForm((prev) => ({
                                  ...prev,
                                  recipientKeys: [],
                                }))
                              }
                              className="text-xs font-semibold text-slate-500 hover:text-slate-700"
                            >
                              Clear
                            </button>
                          </div>
                        </div>
                        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                          {availableRecipients.map((recipient) => {
                            const recipientKey = buildRecipientKey(recipient);
                            const isChecked = announcementForm.recipientKeys.includes(recipientKey);
                            return (
                              <label
                                key={recipientKey}
                                className={`flex items-center gap-3 rounded-lg border px-3 py-2 cursor-pointer transition ${
                                  isChecked ? 'border-indigo-200 bg-indigo-50/70' : 'border-slate-200 bg-white hover:bg-slate-50'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => toggleRecipient(recipientKey)}
                                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                <span className="min-w-0">
                                  <p className="text-sm font-semibold text-slate-800 truncate">{recipient.name}</p>
                                  <p className="text-xs text-slate-500">{recipient.role}</p>
                                </span>
                              </label>
                            );
                          })}
                        </div>
                        {announcementErrors.recipients && <p className="mt-2 text-xs text-rose-600">{announcementErrors.recipients}</p>}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-5 py-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (announcementStep === 1) return;
                      setAnnouncementStep(1);
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                    disabled={announcementStep === 1}
                  >
                    Back
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAnnouncementDialogOpen(false);
                        setAnnouncementStep(1);
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Cancel
                    </button>

                    {announcementStep === 1 ? (
                      <button
                        type="button"
                        onClick={moveAnnouncementNext}
                        className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900"
                      >
                        Next
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={createAnnouncement}
                        className="rounded-lg bg-[#002B5C] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-950"
                      >
                        Publish Announcement
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
