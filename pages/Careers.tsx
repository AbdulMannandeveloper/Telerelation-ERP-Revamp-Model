import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  Clock3,
  FileSearch,
  Filter,
  Layers,
  Plus,
  Search,
  Send,
  Sparkles,
  UserRoundPlus,
  Users,
  X,
} from 'lucide-react';
import { EmptyState, SearchField, SectionCard, SectionHeader } from '../components/ModernUI';
import { ToastMessage, ToastStack, ToastType } from '../components/ToastStack';
import {
  ApplicantSource,
  ApplicationStatus,
  CareerJobOpening,
  CareersWorkspaceData,
  ClientHiringRequest,
  CreateCandidateApplicationPayload,
  CreateJobOpeningPayload,
  HiringRequisition,
  JobEmploymentType,
  JobWorkType,
  PipelineBucket,
  RequisitionStatus,
  mockCareersService,
} from '../services/mockCareersService';
import { UserRole } from '../types';

interface CareersProps {
  userRole: UserRole;
  userId: number;
}

type CareersTab = 'requisitions' | 'jobs' | 'applications' | 'applicants' | 'analytics' | 'referrals' | 'client-requests';

interface TabItem {
  id: CareersTab;
  label: string;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

type JobStatusFilter = 'all' | 'active' | 'inactive';
type ApplicationStatusFilter = 'all' | ApplicationStatus;
type SourceFilter = 'all' | ApplicantSource;

interface JobFormState {
  title: string;
  description: string;
  location: string;
  departmentId: string;
  experienceLevel: string;
  workType: JobWorkType;
  employmentType: JobEmploymentType;
  skillIds: string[];
  qualifications: string;
  positions: string;
  hiringManagerName: string;
}

interface CandidateFormState {
  jobOpeningId: string;
  applicantName: string;
  applicantEmail: string;
  applicantCity: string;
  applicantContact: string;
  source: ApplicantSource;
  yearsExperience: string;
  currentRole: string;
  notes: string;
  resume: string;
  coverLetter: string;
}

const roleUserNames: Record<UserRole, string> = {
  [UserRole.EMPLOYEE]: 'Muhammad Asnan',
  [UserRole.MANAGER]: 'Areeb Hassan',
  [UserRole.HR]: 'Hira Malik',
  [UserRole.ADMIN]: 'Super Admin',
  [UserRole.CLIENT]: 'Client User',
};

const applicationStatusLabel: Record<ApplicationStatus, string> = {
  new: 'New',
  'in-review': 'In Review',
  shortlisted: 'Shortlisted',
  interviewed: 'Interviewed',
  offered: 'Offered',
  rejected: 'Rejected',
};

const requisitionStatusLabel: Record<RequisitionStatus, string> = {
  'pending-los-approval': 'Pending Line of Service',
  'pending-hr': 'Pending HR Review',
  approved: 'Approved',
  sourcing: 'Sourcing',
  closed: 'Closed',
};

const applicationStatusTone: Record<ApplicationStatus, string> = {
  new: 'bg-slate-100 text-slate-700',
  'in-review': 'bg-blue-100 text-blue-700',
  shortlisted: 'bg-indigo-100 text-indigo-700',
  interviewed: 'bg-amber-100 text-amber-700',
  offered: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-rose-100 text-rose-700',
};

const requisitionStatusTone: Record<RequisitionStatus, string> = {
  'pending-approval': 'bg-amber-100 text-amber-700',
  approved: 'bg-blue-100 text-blue-700',
  sourcing: 'bg-indigo-100 text-indigo-700',
  closed: 'bg-slate-100 text-slate-700',
};

const pipelineIcon: Record<ApplicationStatus, React.ComponentType<{ size?: number; className?: string }>> = {
  new: FileSearch,
  'in-review': Search,
  shortlisted: Sparkles,
  interviewed: CalendarClock,
  offered: Send,
  rejected: CircleAlert,
};

const createDefaultJobForm = (managerName: string): JobFormState => ({
  title: '',
  description: '',
  location: '',
  departmentId: '',
  experienceLevel: '',
  workType: 'hybrid',
  employmentType: 'full-time',
  skillIds: [],
  qualifications: '',
  positions: '1',
  hiringManagerName: managerName,
});

const createDefaultCandidateForm = (): CandidateFormState => ({
  jobOpeningId: '',
  applicantName: '',
  applicantEmail: '',
  applicantCity: '',
  applicantContact: '',
  source: 'Referral',
  yearsExperience: '2',
  currentRole: '',
  notes: '',
  resume: '',
  coverLetter: '',
});

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatDateTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const compactText = (value: string, max = 140) => {
  const text = value.trim();
  if (!text) return '';
  if (text.length <= max) return text;
  return `${text.slice(0, max).trim()}...`;
};

const workTypeLabel = (value: JobWorkType) => {
  if (value === 'hybrid') return 'Hybrid';
  if (value === 'remote') return 'Remote';
  return 'Onsite';
};

const employmentTypeLabel = (value: JobEmploymentType) => {
  if (value === 'full-time') return 'Full-time';
  if (value === 'part-time') return 'Part-time';
  if (value === 'contract') return 'Contract';
  return 'Internship';
};

const getLineOfServiceApprover = (los: string): string => {
  const approvers: Record<string, string> = {
    TRBuild: 'Rahim (TRBuild)',
    TRDev: 'Saad (TRDev)',
    TRFinance: 'Auraib (TRFinance)',
  };
  return approvers[los] || 'Line of Service Lead';
};

const requisitionActionFor = (status: RequisitionStatus): { next: RequisitionStatus; label: string } | null => {
  if (status === 'pending-los-approval') return { next: 'pending-hr', label: 'Approve (Line of Service)' };
  if (status === 'pending-hr') return { next: 'approved', label: 'Generate Job Description' };
  if (status === 'approved') return { next: 'sourcing', label: 'Publish & Move to Sourcing' };
  if (status === 'sourcing') return { next: 'closed', label: 'Close Requisition' };
  return null;
};

const getTabs = (role: UserRole): TabItem[] => {
  if (role === UserRole.ADMIN || role === UserRole.HR) {
    return [
      { id: 'requisitions', label: 'Requisitions', description: 'Hiring requests and approvals.', icon: Layers },
      { id: 'jobs', label: 'Open Roles', description: 'Manage roles and candidates.', icon: Briefcase },
      { id: 'client-requests', label: 'Client Requests', description: 'Review client hiring requests.', icon: FileSearch },
      { id: 'analytics', label: 'Analytics', description: 'Department hiring metrics.', icon: BarChart3 },
    ];
  }

  if (role === UserRole.MANAGER) {
    return [
      { id: 'requisitions', label: 'Requisitions', description: 'Team requests and approvals.', icon: Layers },
      { id: 'jobs', label: 'Open Roles', description: 'Manage your roles and candidates.', icon: Briefcase },
    ];
  }

  if (role === UserRole.EMPLOYEE) {
    return [
      { id: 'jobs', label: 'Open Roles', description: 'Browse available roles.', icon: Briefcase },
      { id: 'referrals', label: 'My Referrals', description: 'Track your referrals.', icon: Send },
    ];
  }

  if (role === UserRole.CLIENT) {
    return [
      { id: 'client-requests', label: 'Hiring Requests', description: 'Submit and track hiring needs.', icon: FileSearch },
    ];
  }

  return [];
};

export const Careers: React.FC<CareersProps> = ({ userRole, userId }) => {
  const [workspace, setWorkspace] = useState<CareersWorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const tabs = useMemo(() => getTabs(userRole), [userRole]);
  const [activeTab, setActiveTab] = useState<CareersTab>(tabs[0]?.id || 'jobs');

  const [requisitionQuery, setRequisitionQuery] = useState('');
  const [selectedRequisitionId, setSelectedRequisitionId] = useState<number | null>(null);
  const [requisitionActionId, setRequisitionActionId] = useState<number | null>(null);
  const [showJDDialog, setShowJDDialog] = useState(false);
  const [generatedJD, setGeneratedJD] = useState('');
  const [isGeneratingJD, setIsGeneratingJD] = useState(false);
  const [editableJD, setEditableJD] = useState('');
  const [jdRequisition, setJDRequisition] = useState<HiringRequisition | null>(null);

  const [jobQuery, setJobQuery] = useState('');
  const [jobStatusFilter, setJobStatusFilter] = useState<JobStatusFilter>('all');
  const [jobDepartmentFilter, setJobDepartmentFilter] = useState<string>('all');

  const [applicationQuery, setApplicationQuery] = useState('');
  const [applicationStatusFilter, setApplicationStatusFilter] = useState<ApplicationStatusFilter>('all');
  const [applicationJobFilter, setApplicationJobFilter] = useState<string>('all');

  const [applicantQuery, setApplicantQuery] = useState('');
  const [applicantSourceFilter, setApplicantSourceFilter] = useState<SourceFilter>('all');

  const [referralQuery, setReferralQuery] = useState('');

  const [jobDialogOpen, setJobDialogOpen] = useState(false);
  const [jobSubmitting, setJobSubmitting] = useState(false);
  const [jobForm, setJobForm] = useState<JobFormState>(createDefaultJobForm(roleUserNames[userRole]));
  const [jobFormErrors, setJobFormErrors] = useState<Record<string, string>>({});

  const [candidateDialogOpen, setCandidateDialogOpen] = useState(false);
  const [candidateSubmitting, setCandidateSubmitting] = useState(false);
  const [candidateForm, setCandidateForm] = useState<CandidateFormState>(createDefaultCandidateForm());
  const [candidateFormErrors, setCandidateFormErrors] = useState<Record<string, string>>({});

  const [jobActionId, setJobActionId] = useState<number | null>(null);
  const [applicationActionId, setApplicationActionId] = useState<number | null>(null);

  // Requisition creation workflow
  const [showRequisitionDialog, setShowRequisitionDialog] = useState(false);
  const [requisitionForm, setRequisitionForm] = useState({
    role_title: '',
    department: '',
    line_of_service: 'TRDev' as LineOfService,
    budget_range: '',
    open_positions: '1',
    priority: 'Normal' as 'Normal' | 'High' | 'Critical',
    target_start_date: '',
    notes: '',
  });
  const [requisitionSubmitting, setRequisitionSubmitting] = useState(false);

  // Sourcing workflow
  const [showSourcingDialog, setShowSourcingDialog] = useState(false);
  const [scoutingQuery, setScoutingQuery] = useState('');
  const [minExperience, setMinExperience] = useState('3');
  const [scoutedCandidates, setScoutedCandidates] = useState<any[]>([]);
  const [isScounting, setIsScounting] = useState(false);
  const [selectedScoutedCandidates, setSelectedScoutedCandidates] = useState<string[]>([]);
  const [shortlistedCount, setShortlistedCount] = useState(0);

  // LinkedIn outreach
  const [showOutreachDialog, setShowOutreachDialog] = useState(false);
  const [outreachCandidate, setOutreachCandidate] = useState<any | null>(null);
  const [outreachMessage, setOutreachMessage] = useState('');
  const [isGeneratingMessage, setIsGeneratingMessage] = useState(false);

  // Job detail view (see candidates for that job)
  const [showJobDetail, setShowJobDetail] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);

  // Client hiring requests
  const [clientRequests, setClientRequests] = useState<ClientHiringRequest[]>([]);
  const [isLoadingClientRequests, setIsLoadingClientRequests] = useState(false);
  const [showClientRequestDialog, setShowClientRequestDialog] = useState(false);
  const [clientRequestForm, setClientRequestForm] = useState({
    role_title: '',
    department: '',
    positions_needed: '1',
    budget_code: '',
    urgency: 'Normal' as 'Low' | 'Normal' | 'High' | 'Critical',
    special_requirements: '',
  });
  const [isSubmittingClientRequest, setIsSubmittingClientRequest] = useState(false);

  // Candidate profile modal
  const [showApplicantDetail, setShowApplicantDetail] = useState(false);
  const [selectedApplicantId, setSelectedApplicantId] = useState<number | null>(null);
  const [selectedApplicantDetail, setSelectedApplicantDetail] = useState<any | null>(null);
  const [isLoadingApplicantDetail, setIsLoadingApplicantDetail] = useState(false);

  // Interview scheduling
  const [showInterviewDialog, setShowInterviewDialog] = useState(false);
  const [interviewApplicationId, setInterviewApplicationId] = useState<number | null>(null);
  const [interviewForm, setInterviewForm] = useState({
    stage: 'technical' as 'technical' | 'behavioral' | 'cultural-fit' | 'final',
    interviewer_name: '',
    scheduled_at: '',
    duration_minutes: '60',
    interviewer_notes: '',
  });
  const [isSchedulingInterview, setIsSchedulingInterview] = useState(false);
  const [lastCalendarInvite, setLastCalendarInvite] = useState('');

  // Analytics data
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);

  const pushToast = (message: string, type: ToastType = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3200);
  };

  const loadWorkspace = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await mockCareersService.getWorkspace(userId, userRole);
      setWorkspace(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load careers workspace.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadWorkspace();
  }, [userId, userRole]);

  useEffect(() => {
    const nextTabs = getTabs(userRole);
    if (nextTabs.length === 0) return;
    setActiveTab(nextTabs[0].id);
  }, [userRole]);

  useEffect(() => {
    if (!tabs.some((tab) => tab.id === activeTab) && tabs.length > 0) {
      setActiveTab(tabs[0].id);
    }
  }, [tabs, activeTab]);

  useEffect(() => {
    setJobForm(createDefaultJobForm(roleUserNames[userRole]));
  }, [userRole]);

  // Load client hiring requests when tab is active
  useEffect(() => {
    if (activeTab === 'client-requests') {
      void loadClientRequests();
    }
  }, [activeTab, userRole]);

  const loadClientRequests = async () => {
    setIsLoadingClientRequests(true);
    try {
      const requests = await mockCareersService.getClientHiringRequests(userRole);
      setClientRequests(requests);
    } catch (err) {
      pushToast('Failed to load client requests', 'error');
    } finally {
      setIsLoadingClientRequests(false);
    }
  };

  const jobs = workspace?.jobs || [];
  const applicants = workspace?.applicants || [];
  const applications = workspace?.applications || [];
  const requisitions = workspace?.requisitions || [];
  const myReferrals = workspace?.myReferrals || [];

  const filteredRequisitions = useMemo(() => {
    const query = requisitionQuery.trim().toLowerCase();
    return requisitions.filter((requisition) => {
      if (!query) return true;
      return (
        requisition.role_title.toLowerCase().includes(query) ||
        requisition.department.toLowerCase().includes(query) ||
        requisition.requested_by.toLowerCase().includes(query) ||
        requisitionStatusLabel[requisition.status].toLowerCase().includes(query)
      );
    });
  }, [requisitions, requisitionQuery]);

  const selectedRequisition = useMemo(() => {
    if (filteredRequisitions.length === 0) return null;

    if (selectedRequisitionId) {
      const row = filteredRequisitions.find((requisition) => requisition.id === selectedRequisitionId);
      if (row) return row;
    }

    return filteredRequisitions[0];
  }, [filteredRequisitions, selectedRequisitionId]);

  const filteredJobs = useMemo(() => {
    const query = jobQuery.trim().toLowerCase();

    return jobs.filter((job) => {
      const matchesQuery =
        query.length === 0 ||
        job.title.toLowerCase().includes(query) ||
        job.location.toLowerCase().includes(query) ||
        job.department.name.toLowerCase().includes(query) ||
        job.skills_required.some((skill) => skill.name.toLowerCase().includes(query));

      const matchesStatus =
        jobStatusFilter === 'all' ||
        (jobStatusFilter === 'active' ? job.is_active : !job.is_active);

      const matchesDepartment = jobDepartmentFilter === 'all' || job.department.id.toString() === jobDepartmentFilter;

      return matchesQuery && matchesStatus && matchesDepartment;
    });
  }, [jobs, jobDepartmentFilter, jobQuery, jobStatusFilter]);

  const filteredApplications = useMemo(() => {
    const query = applicationQuery.trim().toLowerCase();

    return applications.filter((application) => {
      const job = typeof application.job_opening === 'string' ? null : application.job_opening;

      const matchesQuery =
        query.length === 0 ||
        application.applicant.name.toLowerCase().includes(query) ||
        application.applicant.email.toLowerCase().includes(query) ||
        application.job_opening_name.toLowerCase().includes(query) ||
        application.status.toLowerCase().includes(query) ||
        (application.notes || '').toLowerCase().includes(query);

      const matchesStatus = applicationStatusFilter === 'all' || application.status === applicationStatusFilter;

      const matchesJob =
        applicationJobFilter === 'all' ||
        (job ? job.id.toString() === applicationJobFilter : false);

      return matchesQuery && matchesStatus && matchesJob;
    });
  }, [applications, applicationJobFilter, applicationQuery, applicationStatusFilter]);

  const filteredApplicants = useMemo(() => {
    const query = applicantQuery.trim().toLowerCase();

    return applicants.filter((applicant) => {
      const matchesQuery =
        query.length === 0 ||
        applicant.name.toLowerCase().includes(query) ||
        applicant.email.toLowerCase().includes(query) ||
        applicant.current_role.toLowerCase().includes(query) ||
        applicant.city.toLowerCase().includes(query);

      const matchesSource = applicantSourceFilter === 'all' || applicant.source === applicantSourceFilter;

      return matchesQuery && matchesSource;
    });
  }, [applicants, applicantQuery, applicantSourceFilter]);

  const filteredReferrals = useMemo(() => {
    const query = referralQuery.trim().toLowerCase();

    return myReferrals.filter((referral) => {
      if (!query) return true;
      return (
        referral.applicant.name.toLowerCase().includes(query) ||
        referral.job_opening_name.toLowerCase().includes(query) ||
        applicationStatusLabel[referral.status].toLowerCase().includes(query)
      );
    });
  }, [myReferrals, referralQuery]);

  const applicationsByJobId = useMemo(() => {
    const map = new Map<number, number>();

    applications.forEach((application) => {
      const opening = typeof application.job_opening === 'string' ? null : application.job_opening;
      if (!opening) return;
      map.set(opening.id, (map.get(opening.id) || 0) + 1);
    });

    return map;
  }, [applications]);

  const applicationsForSelectedJob = useMemo(() => {
    if (!selectedJobId) return [];
    return applications.filter((application) => {
      const opening = typeof application.job_opening === 'string' ? null : application.job_opening;
      return opening && opening.id === selectedJobId;
    });
  }, [applications, selectedJobId]);

  const selectedJob = useMemo(() => {
    if (!selectedJobId) return null;
    return jobs.find((j) => j.id === selectedJobId) || null;
  }, [jobs, selectedJobId]);

  const pipeline = workspace?.pipeline || [];

  const openJobDialog = (seed?: Partial<JobFormState>) => {
    setJobForm({
      ...createDefaultJobForm(roleUserNames[userRole]),
      ...seed,
    });
    setJobFormErrors({});
    setJobDialogOpen(true);
  };

  const openCandidateDialog = (jobId?: number, seed?: Partial<CandidateFormState>) => {
    setCandidateForm({
      ...createDefaultCandidateForm(),
      jobOpeningId: jobId ? String(jobId) : '',
      source: userRole === UserRole.EMPLOYEE ? 'Referral' : 'Direct',
      ...seed,
    });
    setCandidateFormErrors({});
    setCandidateDialogOpen(true);
  };

  const validateJobForm = () => {
    const errors: Record<string, string> = {};

    if (!jobForm.title.trim()) errors.title = 'Job title is required.';
    if (!jobForm.description.trim()) errors.description = 'Job description is required.';
    if (!jobForm.location.trim()) errors.location = 'Location is required.';
    if (!jobForm.departmentId) errors.departmentId = 'Department is required.';
    if (!jobForm.experienceLevel.trim()) errors.experienceLevel = 'Experience level is required.';
    if (!jobForm.qualifications.trim()) errors.qualifications = 'Qualifications are required.';

    const positionCount = Number(jobForm.positions);
    if (!Number.isFinite(positionCount) || positionCount < 1) {
      errors.positions = 'Position count must be at least 1.';
    }

    if (jobForm.skillIds.length === 0) {
      errors.skillIds = 'Select at least one required skill.';
    }

    setJobFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateCandidateForm = () => {
    const errors: Record<string, string> = {};

    if (!candidateForm.jobOpeningId) errors.jobOpeningId = 'Select a role for this candidate.';
    if (!candidateForm.applicantName.trim()) errors.applicantName = 'Candidate name is required.';

    const email = candidateForm.applicantEmail.trim();
    if (!email) {
      errors.applicantEmail = 'Candidate email is required.';
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      errors.applicantEmail = 'Please enter a valid email address.';
    }

    const years = Number(candidateForm.yearsExperience);
    if (!Number.isFinite(years) || years < 0) {
      errors.yearsExperience = 'Years of experience must be 0 or greater.';
    }

    if (!candidateForm.currentRole.trim()) {
      errors.currentRole = 'Current role is required.';
    }

    setCandidateFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const submitJob = async () => {
    if (!workspace?.permissions.canCreateJobs) {
      pushToast('You do not have permission to create roles.', 'error');
      return;
    }

    if (!validateJobForm()) return;

    const payload: CreateJobOpeningPayload = {
      title: jobForm.title.trim(),
      description: jobForm.description.trim(),
      location: jobForm.location.trim(),
      department_id: Number(jobForm.departmentId),
      experience_level: jobForm.experienceLevel.trim(),
      work_type: jobForm.workType,
      employment_type: jobForm.employmentType,
      skills_required_ids: jobForm.skillIds.map((id) => Number(id)),
      qualifications: jobForm.qualifications.trim(),
      positions: Number(jobForm.positions),
      hiring_manager_id: userId,
      hiring_manager_name: jobForm.hiringManagerName.trim() || roleUserNames[userRole],
      created_by_role: userRole,
    };

    try {
      setJobSubmitting(true);
      await mockCareersService.createJobOpening(payload);
      pushToast('New role created successfully.', 'success');
      setJobDialogOpen(false);
      setJobForm(createDefaultJobForm(roleUserNames[userRole]));
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to create role.', 'error');
    } finally {
      setJobSubmitting(false);
    }
  };

  const submitCandidate = async () => {
    if (!workspace?.permissions.canCreateApplicants) {
      pushToast('You do not have permission to add candidates.', 'error');
      return;
    }

    if (!validateCandidateForm()) return;

    const payload: CreateCandidateApplicationPayload = {
      job_opening_id: Number(candidateForm.jobOpeningId),
      applicant_name: candidateForm.applicantName.trim(),
      applicant_email: candidateForm.applicantEmail.trim(),
      applicant_city: candidateForm.applicantCity.trim(),
      applicant_contact: candidateForm.applicantContact.trim(),
      source: candidateForm.source,
      years_experience: Number(candidateForm.yearsExperience),
      current_role: candidateForm.currentRole.trim(),
      notes: candidateForm.notes.trim(),
      resume: candidateForm.resume.trim(),
      cover_letter: candidateForm.coverLetter.trim(),
      created_by_id: userId,
      created_by_name: roleUserNames[userRole],
      referrer_employee_id: userRole === UserRole.EMPLOYEE ? userId : null,
    };

    try {
      setCandidateSubmitting(true);
      await mockCareersService.createCandidateApplication(payload);
      pushToast('Candidate application created successfully.', 'success');
      setCandidateDialogOpen(false);
      setCandidateForm(createDefaultCandidateForm());
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to create candidate application.', 'error');
    } finally {
      setCandidateSubmitting(false);
    }
  };

  const runRequisitionAction = async (requisition: HiringRequisition) => {
    const action = requisitionActionFor(requisition.status);
    if (!action) return;

    // If moving to pending-hr, approve as Line of Service
    if (action.next === 'pending-hr') {
      const approver = getLineOfServiceApprover(requisition.line_of_service);
      try {
        setRequisitionActionId(requisition.id);
        await mockCareersService.updateRequisitionStatus(userRole, requisition.id, action.next, approver);
        pushToast(`Requisition approved by ${approver} and moved to HR queue.`, 'success');
        await loadWorkspace();
      } catch (err) {
        pushToast(err instanceof Error ? err.message : 'Failed to update requisition.', 'error');
      } finally {
        setRequisitionActionId(null);
      }
      return;
    }

    // If moving from pending-hr to approved, generate AI job description
    if (action.next === 'approved' && requisition.status === 'pending-hr') {
      setJDRequisition(requisition);
      setIsGeneratingJD(true);
      setShowJDDialog(true);
      try {
        const result = await mockCareersService.generateJobDescription(
          requisition.id,
          requisition.role_title,
          requisition.department,
          '3+ years'
        );
        setGeneratedJD(result.description);
        setEditableJD(result.description);
      } catch (err) {
        pushToast(err instanceof Error ? err.message : 'Failed to generate job description.', 'error');
        setShowJDDialog(false);
      } finally {
        setIsGeneratingJD(false);
      }
      return;
    }

    // Standard status update
    try {
      setRequisitionActionId(requisition.id);
      await mockCareersService.updateRequisitionStatus(userRole, requisition.id, action.next);
      pushToast(`Requisition moved to ${requisitionStatusLabel[action.next]}.`, 'success');
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to update requisition.', 'error');
    } finally {
      setRequisitionActionId(null);
    }
  };

  const confirmJobDescription = async () => {
    if (!jdRequisition) return;

    try {
      await mockCareersService.updateRequisitionStatus(userRole, jdRequisition.id, 'approved');
      pushToast('Job description saved and requisition approved!', 'success');
      setShowJDDialog(false);
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to approve requisition.', 'error');
    }
  };

  const submitClientRequest = async () => {
    if (!clientRequestForm.role_title.trim()) {
      pushToast('Role title is required.', 'error');
      return;
    }
    if (!clientRequestForm.department.trim()) {
      pushToast('Department is required.', 'error');
      return;
    }
    if (!clientRequestForm.budget_code.trim()) {
      pushToast('Budget code is required.', 'error');
      return;
    }

    const positions = Number(clientRequestForm.positions_needed);
    if (!Number.isFinite(positions) || positions < 1) {
      pushToast('Positions needed must be at least 1.', 'error');
      return;
    }

    try {
      setIsSubmittingClientRequest(true);
      await mockCareersService.submitClientHiringRequest(
        userId,
        roleUserNames[userRole] || 'Client User',
        clientRequestForm.role_title.trim(),
        clientRequestForm.department.trim(),
        positions,
        clientRequestForm.budget_code.trim(),
        clientRequestForm.urgency,
        clientRequestForm.special_requirements.trim()
      );
      pushToast('Hiring request submitted successfully. HR will review shortly.', 'success');
      setShowClientRequestDialog(false);
      setClientRequestForm({
        role_title: '',
        department: '',
        positions_needed: '1',
        budget_code: '',
        urgency: 'Normal',
        special_requirements: '',
      });
      await loadClientRequests();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to submit hiring request.', 'error');
    } finally {
      setIsSubmittingClientRequest(false);
    }
  };

  const approveClientRequest = async (requestId: number, lineOfService: 'TRDev' | 'TRBuild' | 'TRFinance') => {
    try {
      const approver = roleUserNames[userRole] || 'HR User';
      const requisition = await mockCareersService.approveClientHiringRequest(requestId, approver, lineOfService);
      pushToast(`Client request approved. Requisition #${requisition.id} created.`, 'success');
      await loadClientRequests();
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to approve client request.', 'error');
    }
  };

  const rejectClientRequest = async (requestId: number, reason: string) => {
    if (!reason.trim()) {
      pushToast('Rejection reason is required.', 'error');
      return;
    }

    try {
      const approver = roleUserNames[userRole] || 'HR User';
      await mockCareersService.rejectClientHiringRequest(requestId, approver, reason);
      pushToast('Client request rejected.', 'info');
      await loadClientRequests();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to reject client request.', 'error');
    }
  };

  const prefillRoleFromRequisition = (requisition: HiringRequisition) => {
    const department = workspace?.departments.find((item) => item.name === requisition.department);

    openJobDialog({
      title: requisition.role_title,
      departmentId: department ? String(department.id) : '',
      positions: String(requisition.open_positions),
      description: `Opening created from requisition #${requisition.id}. ${requisition.notes}`,
      experienceLevel: '3+ years',
      qualifications: 'Role-aligned technical and communication requirements.',
      location: 'Remote',
    });
  };

  const toggleJobStatus = async (job: CareerJobOpening) => {
    try {
      setJobActionId(job.id);
      await mockCareersService.setJobActive(userRole, userId, job.id, !job.is_active);
      pushToast(`Role ${job.is_active ? 'closed' : 'reopened'} successfully.`, 'success');
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to update role status.', 'error');
    } finally {
      setJobActionId(null);
    }
  };

  const updateApplicationStatus = async (applicationId: number, nextStatus: ApplicationStatus) => {
    try {
      setApplicationActionId(applicationId);
      await mockCareersService.updateApplicationStatus(userRole, userId, applicationId, nextStatus);
      pushToast('Application stage updated.', 'success');
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to update application stage.', 'error');
    } finally {
      setApplicationActionId(null);
    }
  };

  // Requisition creation
  const submitRequisition = async () => {
    if (!requisitionForm.role_title.trim()) {
      pushToast('Role title is required.', 'error');
      return;
    }

    try {
      setRequisitionSubmitting(true);
      await mockCareersService.createRequisition({
        role_title: requisitionForm.role_title.trim(),
        department: requisitionForm.department.trim(),
        line_of_service: requisitionForm.line_of_service,
        budget_range: requisitionForm.budget_range.trim(),
        open_positions: Number(requisitionForm.open_positions),
        priority: requisitionForm.priority,
        target_start_date: requisitionForm.target_start_date,
        notes: requisitionForm.notes.trim(),
        requested_by: roleUserNames[userRole],
        requested_by_id: userId,
      });
      pushToast('Role requisition created successfully. Awaiting Line of Service approval.', 'success');
      setShowRequisitionDialog(false);
      setRequisitionForm({
        role_title: '',
        department: '',
        line_of_service: 'TRDev',
        budget_range: '',
        open_positions: '1',
        priority: 'Normal',
        target_start_date: '',
        notes: '',
      });
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to create requisition.', 'error');
    } finally {
      setRequisitionSubmitting(false);
    }
  };

  // Candidate sourcing
  const scoutCandidatesHandler = async () => {
    if (!scoutingQuery.trim()) {
      pushToast('Please enter a search query (skills/role).', 'error');
      return;
    }

    try {
      setIsScounting(true);
      const results = await mockCareersService.scoutCandidates(scoutingQuery.trim(), Number(minExperience));
      setScoutedCandidates(results.candidates || []);
      setSelectedScoutedCandidates([]);
      setShortlistedCount(0);
      pushToast(`Found ${(results.candidates || []).length} candidate(s) with matching skills.`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to scout candidates.', 'error');
    } finally {
      setIsScounting(false);
    }
  };

  // Generate LinkedIn outreach
  const generateOutreachMessageHandler = async (candidate: any) => {
    try {
      setIsGeneratingMessage(true);
      setOutreachCandidate(candidate);
      const result = await mockCareersService.generateLinkedInOutreach(
        candidate.name,
        selectedJob?.title || selectedRequisition?.role_title || 'Open Role',
        'Telerelation'
      );
      setOutreachMessage(result.message);
      setShowOutreachDialog(true);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to generate outreach message.', 'error');
    } finally {
      setIsGeneratingMessage(false);
    }
  };

  // Shortlist candidates
  const shortlistCandidates = async () => {
    if (selectedScoutedCandidates.length === 0) {
      pushToast('Please select at least one candidate to shortlist.', 'error');
      return;
    }

    try {
      setIsScounting(true);
      for (const candidate of scoutedCandidates.filter((c) => selectedScoutedCandidates.includes(c.name))) {
        await mockCareersService.createCandidateApplication({
          job_opening_id: selectedRequisition?.id || 1,
          applicant_name: candidate.name,
          applicant_email: candidate.email,
          applicant_city: candidate.city || 'Not provided',
          applicant_contact: candidate.phone || 'Not provided',
          source: 'unipile_scout',
          years_experience: Math.round(candidate.experience_years),
          current_role: candidate.current_role || 'Not provided',
          notes: `Scouted from Unipile. AI Score: ${candidate.ai_score}%`,
          resume: candidate.profile_url || '',
          cover_letter: '',
          created_by_id: userId,
          created_by_name: roleUserNames[userRole],
          referrer_employee_id: null,
        });
      }
      pushToast(`${selectedScoutedCandidates.length} candidate(s) shortlisted and added to pipeline.`, 'success');
      setScoutedCandidates([]);
      setSelectedScoutedCandidates([]);
      setShowSourcingDialog(false);
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to shortlist candidates.', 'error');
    } finally {
      setIsScounting(false);
    }
  };

  // Load applicant detail/profile
  const loadApplicantDetail = async (applicantId: number) => {
    try {
      setIsLoadingApplicantDetail(true);
      setSelectedApplicantId(applicantId);
      setShowApplicantDetail(true);

      const profile = await mockCareersService.getCandidateProfile(applicantId);
      setSelectedApplicantDetail(profile);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load applicant profile.', 'error');
    } finally {
      setIsLoadingApplicantDetail(false);
    }
  };

  // Schedule interview
  const scheduleInterviewHandler = async () => {
    if (!interviewForm.scheduled_at || !interviewForm.interviewer_name.trim()) {
      pushToast('Please fill all interview details.', 'error');
      return;
    }

    try {
      setIsSchedulingInterview(true);
      const result = await mockCareersService.scheduleInterview(
        interviewApplicationId || 0,
        interviewForm.stage,
        interviewForm.interviewer_name.trim(),
        interviewForm.scheduled_at,
        Number(interviewForm.duration_minutes),
        interviewForm.interviewer_notes.trim()
      );

      setLastCalendarInvite(result.calendarInvite);
      if (result.calendarInvite) {
        window.open(result.calendarInvite, '_blank', 'noopener,noreferrer');
      }

      pushToast(
        `Interview scheduled successfully. Calendar invite sent to ${interviewForm.interviewer_name}.`,
        'success'
      );
      setShowInterviewDialog(false);
      setInterviewForm({
        stage: 'technical',
        interviewer_name: '',
        scheduled_at: '',
        duration_minutes: '60',
        interviewer_notes: '',
      });
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to schedule interview.', 'error');
    } finally {
      setIsSchedulingInterview(false);
    }
  };

  // Load analytics data
  const loadAnalytics = async () => {
    try {
      setIsLoadingAnalytics(true);
      const data = await mockCareersService.getHiringAnalytics(userRole);
      setAnalyticsData(data);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load analytics.', 'error');
    } finally {
      setIsLoadingAnalytics(false);
    }
  };

  // Load analytics when tab changes to analytics
  useEffect(() => {
    if (activeTab === 'analytics' && userRole !== UserRole.EMPLOYEE && userRole !== UserRole.MANAGER) {
      void loadAnalytics();
    }
  }, [activeTab, userRole]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-36 rounded-3xl border border-slate-200 bg-white animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-24 rounded-xl border border-slate-200 bg-white animate-pulse" />
          ))}
        </div>
        <div className="h-[420px] rounded-2xl border border-slate-200 bg-white animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <h2 className="text-lg font-semibold text-rose-800">Careers module failed to load</h2>
        <p className="text-sm text-rose-700 mt-2">{error}</p>
        <button
          onClick={() => void loadWorkspace()}
          className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!workspace || tabs.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h2 className="text-xl font-bold text-slate-900">Careers module is not available for this role</h2>
        <p className="text-sm text-slate-500 mt-2">Client users currently do not have access to the internal hiring workspace.</p>
      </div>
    );
  }

  return (
    <div className="module-shell">
      <ToastStack toasts={toasts} />

      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-r from-[#0f172a] via-[#1e3a8a] to-[#1d4ed8] p-8 text-white shadow-sm">
        <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-indigo-300/20 blur-3xl" />
        <div className="absolute -left-8 -bottom-10 h-40 w-40 rounded-full bg-blue-200/20 blur-3xl" />

        <p className="text-xs uppercase tracking-[0.2em] text-slate-200">Talent Engine</p>
        <h1 className="mt-2 text-3xl font-bold">Careers & Hiring</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-200">
          {compactText(`${workspace.roleLabel}. ${workspace.subtitle}`, 110)}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          {workspace.permissions.canCreateJobs && (
            <button
              onClick={() => openJobDialog()}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
            >
              <Plus size={16} /> Create Role
            </button>
          )}
          {workspace.permissions.canCreateApplicants && (
            <button
              onClick={() => openCandidateDialog()}
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20"
            >
              <UserRoundPlus size={16} /> Create Job Application
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Open Roles', value: workspace.metrics.openRoles, icon: Briefcase, tone: 'bg-slate-100 text-slate-700' },
          { label: 'Active Applications', value: workspace.metrics.activeApplications, icon: Users, tone: 'bg-blue-50 text-blue-700' },
          { label: 'Interviews Running', value: workspace.metrics.interviewsInProgress, icon: Clock3, tone: 'bg-amber-50 text-amber-700' },
          { label: 'Offers Sent', value: workspace.metrics.offersSent, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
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

      <SectionCard className="p-2">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-2">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl p-3 text-left transition-all ${
                  active ? 'bg-[#002B5C] text-white shadow-sm' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <tab.icon size={14} /> {tab.label}
                </div>
                {active && <p className="mt-1 text-[11px] leading-tight text-slate-100">{tab.description}</p>}
              </button>
            );
          })}
        </div>
      </SectionCard>

      {activeTab === 'requisitions' && (
        <SectionCard className="overflow-hidden">
          <SectionHeader
            title="Requisitions Queue"
            subtitle="Hiring requests waiting for action."
            icon={Layers}
            actions={
              <div className="flex items-center gap-2 w-full md:w-auto">
                {userRole === UserRole.MANAGER && (
                  <button
                    onClick={() => setShowRequisitionDialog(true)}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
                  >
                    <Plus size={16} /> Create Requisition
                  </button>
                )}
                <SearchField
                  value={requisitionQuery}
                  onChange={(event) => setRequisitionQuery(event.target.value)}
                  placeholder="Search requests"
                  className="flex-1 md:w-[320px]"
                />
              </div>
            }
          />

          <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] min-h-[420px]">
            <div className="border-r border-slate-100 max-h-[520px] overflow-y-auto">
              {filteredRequisitions.length === 0 ? (
                <div className="p-4">
                  <EmptyState title="No requisitions found" description="Try a different search term." icon={Layers} />
                </div>
              ) : (
                filteredRequisitions.map((requisition) => (
                  <button
                    key={requisition.id}
                    onClick={() => setSelectedRequisitionId(requisition.id)}
                    className={`w-full text-left p-4 border-b border-slate-100 transition-colors ${
                      selectedRequisition?.id === requisition.id ? 'bg-blue-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{requisition.role_title}</p>
                        <p className="text-xs text-slate-500 mt-1">{requisition.department} • {requisition.open_positions} openings</p>
                      </div>
                      <span className={`px-2 py-1 text-[10px] font-semibold rounded-full ${requisitionStatusTone[requisition.status]}`}>
                        {requisitionStatusLabel[requisition.status]}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">
                      {requisition.requested_by} • {formatDate(requisition.requested_at)}
                    </p>
                  </button>
                ))
              )}
            </div>

            <div className="p-6">
              {!selectedRequisition && (
                <EmptyState title="Select a requisition" description="Choose a request from the queue to view details." icon={Briefcase} />
              )}

              {selectedRequisition && (
                <div className="space-y-5">
                  <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">{selectedRequisition.role_title}</h3>
                      <p className="text-sm text-slate-500 mt-1">{selectedRequisition.department} • Target {formatDate(selectedRequisition.target_start_date)}</p>
                    </div>

                    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${requisitionStatusTone[selectedRequisition.status]}`}>
                      {requisitionStatusLabel[selectedRequisition.status]}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    {[
                      { label: 'Priority', value: selectedRequisition.priority },
                      { label: 'Budget', value: selectedRequisition.budget_range },
                      { label: 'Positions', value: selectedRequisition.open_positions },
                      { label: 'Owner', value: selectedRequisition.requested_by },
                    ].map((item) => (
                      <div key={item.label} className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                        <p className="metric-label text-slate-500">{item.label}</p>
                        <p className="text-sm font-semibold text-slate-900 mt-1">{item.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Notes</p>
                    <p className="text-sm text-slate-700 mt-2 leading-relaxed">{compactText(selectedRequisition.notes, 260)}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {workspace.permissions.canApproveRequisitions && requisitionActionFor(selectedRequisition.status) && (
                      <button
                        onClick={() => void runRequisitionAction(selectedRequisition)}
                        disabled={requisitionActionId === selectedRequisition.id}
                        className="rounded-lg bg-[#002B5C] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-950 disabled:opacity-60"
                      >
                        {requisitionActionId === selectedRequisition.id
                          ? 'Updating...'
                          : requisitionActionFor(selectedRequisition.status)?.label}
                      </button>
                    )}

                    {workspace.permissions.canCreateJobs && (
                      <button
                        onClick={() => prefillRoleFromRequisition(selectedRequisition)}
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Create Role from Request
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </SectionCard>
      )}

      {activeTab === 'jobs' && (
        <SectionCard className="p-5 space-y-4">
          <SectionHeader
            title="Open Roles"
            subtitle="Manage active and closed hiring roles."
            icon={Briefcase}
            className="border-b-0 px-0 pt-0 pb-1"
            actions={
              <div className="flex items-center gap-2 flex-wrap">
                {userRole !== UserRole.EMPLOYEE && workspace.permissions.canCreateApplicants && (
                  <button
                    onClick={() => setShowSourcingDialog(true)}
                    className="inline-flex items-center gap-2 rounded-lg border border-purple-600 bg-white px-4 py-2 text-sm font-semibold text-purple-600 hover:bg-purple-50"
                  >
                    <Search size={16} /> Source Candidates
                  </button>
                )}
                {userRole !== UserRole.EMPLOYEE && workspace.permissions.canCreateApplicants && (
                  <button
                    onClick={() => openCandidateDialog()}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    Add Candidate
                  </button>
                )}
                {userRole === UserRole.EMPLOYEE && workspace.permissions.canCreateApplicants && (
                  <>
                    <button
                      onClick={() =>
                        openCandidateDialog(undefined, {
                          source: 'Direct',
                          applicantName: roleUserNames[userRole],
                          currentRole: 'Internal Applicant',
                        })
                      }
                      className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      Apply Internally
                    </button>
                    <button
                      onClick={() => openCandidateDialog(undefined, { source: 'Referral' })}
                      className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      Refer Candidate
                    </button>
                  </>
                )}
              </div>
            }
          />

          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <SearchField
              value={jobQuery}
              onChange={(event) => setJobQuery(event.target.value)}
              placeholder="Search roles, location, department, or skill"
              className="flex-1"
            />

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { key: 'all', label: 'All' },
                  { key: 'active', label: 'Active' },
                  { key: 'inactive', label: 'Closed' },
                ] as { key: JobStatusFilter; label: string }[]
              ).map((item) => (
                <button
                  key={item.key}
                  onClick={() => setJobStatusFilter(item.key)}
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${
                    jobStatusFilter === item.key
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <Filter size={12} /> {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Department</label>
              <select
                value={jobDepartmentFilter}
                onChange={(event) => setJobDepartmentFilter(event.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
              >
                <option value="all">All Departments</option>
                {workspace.departments.map((department) => (
                  <option key={department.id} value={department.id.toString()}>
                    {department.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredJobs.length === 0 ? (
              <EmptyState
                className="lg:col-span-2"
                title="No roles found"
                description="Try adjusting status or department filters."
                icon={Briefcase}
              />
            ) : (
              filteredJobs.map((job) => (
                <div
                  key={job.id}
                  onClick={() => {
                    setSelectedJobId(job.id);
                    setShowJobDetail(true);
                  }}
                  className="rounded-2xl border border-slate-100 bg-white p-4 space-y-4 cursor-pointer hover:border-slate-300 hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{job.title}</h3>
                      <p className="text-sm text-slate-500 mt-1">{job.department.name} • {job.location}</p>
                    </div>
                    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${job.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
                      {job.is_active ? 'Active' : 'Closed'}
                    </span>
                  </div>

                  <p className="text-sm text-slate-600">{compactText(job.description, 160)}</p>

                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'Work Type', value: workTypeLabel(job.work_type) },
                      { label: 'Employment', value: employmentTypeLabel(job.employment_type) },
                      { label: 'Applications', value: applicationsByJobId.get(job.id) || 0 },
                    ].map((meta) => (
                      <div key={meta.label} className="rounded-lg border border-slate-100 bg-slate-50 p-2">
                        <p className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold">{meta.label}</p>
                        <p className="text-sm font-semibold text-slate-800 mt-1">{meta.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {job.skills_required.slice(0, 4).map((skill) => (
                      <span key={skill.id} className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                        {skill.name}
                      </span>
                    ))}
                    {job.skills_required.length > 4 && (
                      <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">+{job.skills_required.length - 4}</span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {workspace.permissions.canCreateApplicants && userRole !== UserRole.EMPLOYEE && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openCandidateDialog(job.id);
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Add Candidate
                      </button>
                    )}
                    {workspace.permissions.canCreateApplicants && userRole === UserRole.EMPLOYEE && (
                      <>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openCandidateDialog(job.id, {
                              source: 'Direct',
                              applicantName: roleUserNames[userRole],
                              currentRole: 'Internal Applicant',
                            });
                          }}
                          className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          Apply Internally
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openCandidateDialog(job.id, { source: 'Referral' });
                          }}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Refer Candidate
                        </button>
                      </>
                    )}
                    {workspace.permissions.canCreateJobs && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          void toggleJobStatus(job);
                        }}
                        disabled={jobActionId === job.id}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60 ${
                          job.is_active ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                        }`}
                      >
                        {jobActionId === job.id ? 'Updating...' : job.is_active ? 'Close Role' : 'Reopen Role'}
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </SectionCard>
      )}

      {activeTab === 'applications' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {pipeline.map((item: PipelineBucket) => {
              const Icon = pipelineIcon[item.status];
              return (
                <div key={item.status} className="rounded-xl border border-slate-100 bg-white p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] uppercase tracking-wide text-slate-500 font-semibold">{item.label}</p>
                    <Icon size={15} className="text-slate-500" />
                  </div>
                  <p className="metric-value text-slate-900">{item.count}</p>
                </div>
              );
            })}
          </div>

          <SectionCard className="p-5 space-y-4">
            <SectionHeader
              title="Hiring Pipeline"
              subtitle="Track applications and move candidates through stages."
              icon={Users}
              className="border-b-0 px-0 pt-0 pb-1"
            />

            <div className="flex flex-col lg:flex-row lg:items-center gap-3">
              <SearchField
                value={applicationQuery}
                onChange={(event) => setApplicationQuery(event.target.value)}
                placeholder="Search applicant, role, status, or notes"
                className="flex-1"
              />

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={applicationStatusFilter}
                  onChange={(event) => setApplicationStatusFilter(event.target.value as ApplicationStatusFilter)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="all">All Stages</option>
                  {(Object.keys(applicationStatusLabel) as ApplicationStatus[]).map((status) => (
                    <option key={status} value={status}>
                      {applicationStatusLabel[status]}
                    </option>
                  ))}
                </select>

                <select
                  value={applicationJobFilter}
                  onChange={(event) => setApplicationJobFilter(event.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="all">All Roles</option>
                  {jobs.map((job) => (
                    <option key={job.id} value={job.id.toString()}>
                      {job.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-3">
              {filteredApplications.length === 0 ? (
                <EmptyState title="No applications found" description="Try adjusting stage or role filters." icon={Users} />
              ) : (
                filteredApplications.map((application) => (
                  <div key={application.id} className="rounded-xl border border-slate-100 p-4">
                    <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{application.applicant.name}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          {application.job_opening_name} • Applied {formatDate(application.applied_at)} • Source {application.applicant.source}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`rounded-full px-2 py-1 text-xs font-semibold ${applicationStatusTone[application.status]}`}>
                          {applicationStatusLabel[application.status]}
                        </span>
                        {application.test_score !== null && (
                          <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
                            Test {application.test_score}%
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="mt-3 text-sm text-slate-600">{compactText(application.notes || 'No notes added.', 180)}</p>

                    <div className="mt-4 flex flex-col md:flex-row md:items-center gap-2 flex-wrap">
                      <div className="rounded-lg bg-slate-50 px-2 py-1 text-xs text-slate-500 w-fit">
                        Updated {formatDateTime(application.updated_at)}
                      </div>

                      <div className="flex items-center gap-2 md:ml-auto flex-wrap">
                        {(application.status === 'shortlist' || application.status === 'interview' || application.status === 'offer') && (
                          <button
                            onClick={() => {
                              setInterviewApplicationId(application.id);
                              setLastCalendarInvite('');
                              setShowInterviewDialog(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-cyan-600 bg-white px-3 py-1.5 text-xs font-semibold text-cyan-600 hover:bg-cyan-50"
                          >
                            <CalendarClock size={14} /> Schedule
                          </button>
                        )}

                        {workspace.permissions.canAdvanceStage && (
                          <>
                            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Move Stage</label>
                            <select
                              value={application.status}
                              onChange={(event) => void updateApplicationStatus(application.id, event.target.value as ApplicationStatus)}
                              disabled={applicationActionId === application.id}
                              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm disabled:opacity-60"
                            >
                              {(Object.keys(applicationStatusLabel) as ApplicationStatus[]).map((status) => (
                                <option key={status} value={status}>
                                  {applicationStatusLabel[status]}
                                </option>
                              ))}
                            </select>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </SectionCard>
        </div>
      )}

      {activeTab === 'applicants' && (
        <SectionCard className="p-5 space-y-4">
          <SectionHeader
            title="Applicants Directory"
            subtitle="Candidate profiles and sourcing details."
            icon={UserRoundPlus}
            className="border-b-0 px-0 pt-0 pb-1"
          />

          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <SearchField
              value={applicantQuery}
              onChange={(event) => setApplicantQuery(event.target.value)}
              placeholder="Search candidate, email, role, or city"
              className="flex-1"
            />

            <div className="flex items-center gap-2">
              <label className="text-xs uppercase tracking-wide text-slate-500 font-semibold">Source</label>
              <select
                value={applicantSourceFilter}
                onChange={(event) => setApplicantSourceFilter(event.target.value as SourceFilter)}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="all">All Sources</option>
                {(['LinkedIn', 'Referral', 'Direct', 'Agency'] as ApplicantSource[]).map((source) => (
                  <option key={source} value={source}>
                    {source}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredApplicants.length === 0 ? (
              <EmptyState
                className="xl:col-span-3"
                title="No applicants found"
                description="Try removing filters or search terms."
                icon={UserRoundPlus}
              />
            ) : (
              filteredApplicants.map((applicant) => (
                <div key={applicant.id} className="rounded-xl border border-slate-100 p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{applicant.name}</h3>
                      <p className="text-sm text-slate-500">{applicant.current_role}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600">{applicant.source}</span>
                  </div>

                  <div className="text-sm text-slate-600 space-y-1">
                    <p>{applicant.email}</p>
                    <p>{applicant.contact || 'No contact provided'}</p>
                    <p>{applicant.city || 'No city provided'}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg border border-slate-100 bg-slate-50 p-2">
                      <p className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold">Experience</p>
                      <p className="text-sm font-semibold text-slate-800 mt-1">{applicant.years_experience} yrs</p>
                    </div>
                    <div className="rounded-lg border border-slate-100 bg-slate-50 p-2">
                      <p className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold">Added</p>
                      <p className="text-sm font-semibold text-slate-800 mt-1">{formatDate(applicant.created_at)}</p>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600">{compactText(applicant.notes || 'No notes added.', 160)}</p>

                  <div className="flex gap-2">
                    <button
                      onClick={() => void loadApplicantDetail(applicant.id)}
                      className="flex-1 rounded-lg bg-indigo-50 border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      View Profile
                    </button>
                    {workspace.permissions.canCreateApplicants && (
                      <button
                        onClick={() => openCandidateDialog()}
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        New Application
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </SectionCard>
      )}

      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-4">
          <SectionCard className="p-5">
            <SectionHeader
              title="Department Hiring Load"
              subtitle="Open roles, applications, interviews, and offers by department."
              icon={BarChart3}
              className="border-b-0 px-0 pt-0 pb-1"
            />

            <div className="mt-5 space-y-4">
              {workspace.analytics.map((row) => {
                const maxValue = Math.max(
                  1,
                  ...workspace.analytics.map((item) => Math.max(item.applications, item.openRoles, item.interviewed, item.offered))
                );

                return (
                  <div key={row.department} className="rounded-xl border border-slate-100 p-4">
                    <h3 className="text-sm font-semibold text-slate-900">{row.department}</h3>

                    <div className="mt-3 space-y-2">
                      {[
                        { label: 'Applications', value: row.applications, color: 'bg-blue-500' },
                        { label: 'Open Roles', value: row.openRoles, color: 'bg-slate-500' },
                        { label: 'Interviewed', value: row.interviewed, color: 'bg-amber-500' },
                        { label: 'Offered', value: row.offered, color: 'bg-emerald-500' },
                      ].map((metric) => (
                        <div key={metric.label}>
                          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                            <span>{metric.label}</span>
                            <span className="font-semibold">{metric.value}</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div className={`h-2 ${metric.color}`} style={{ width: `${(metric.value / maxValue) * 100}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionCard>

          <SectionCard className="p-5 space-y-4">
            <SectionHeader
              title="Performance Snapshot"
              subtitle="Hiring velocity highlights."
              icon={CalendarClock}
              className="border-b-0 px-0 pt-0 pb-1"
            />
            <div className="grid grid-cols-1 gap-3">
              {[
                {
                  label: 'Fill Rate',
                  value: `${workspace.metrics.fillRate}%`,
                  note: 'Offers vs active roles',
                  icon: CheckCircle2,
                  tone: 'bg-emerald-50 text-emerald-700',
                },
                {
                  label: 'Avg Time to Hire',
                  value: `${workspace.metrics.averageTimeToHireDays} days`,
                  note: 'Application to offer',
                  icon: Clock3,
                  tone: 'bg-blue-50 text-blue-700',
                },
                {
                  label: 'Interviews Running',
                  value: workspace.metrics.interviewsInProgress,
                  note: 'Candidates in interview loops',
                  icon: CalendarClock,
                  tone: 'bg-amber-50 text-amber-700',
                },
                {
                  label: 'Offers Sent',
                  value: workspace.metrics.offersSent,
                  note: 'Offers in progress',
                  icon: Send,
                  tone: 'bg-indigo-50 text-indigo-700',
                },
              ].map((item) => (
                <div key={item.label} className={`rounded-xl border border-slate-100 p-3 ${item.tone}`}>
                  <div className="flex items-center justify-between">
                    <p className="metric-label">{item.label}</p>
                    <item.icon size={15} />
                  </div>
                  <p className="metric-value">{item.value}</p>
                  <p className="text-xs mt-1 opacity-80">{item.note}</p>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      )}

      {activeTab === 'referrals' && (
        <SectionCard className="p-5 space-y-4">
          <SectionHeader
            title="My Referrals"
            subtitle="Track referred candidates by hiring stage."
            icon={Send}
            className="border-b-0 px-0 pt-0 pb-1"
            actions={
              <button
                onClick={() => openCandidateDialog()}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Refer Candidate
              </button>
            }
          />

          <SearchField
            value={referralQuery}
            onChange={(event) => setReferralQuery(event.target.value)}
            placeholder="Search referrals"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                label: 'Total Referrals',
                value: myReferrals.length,
                tone: 'bg-slate-100 text-slate-700',
                icon: Send,
              },
              {
                label: 'In Progress',
                value: myReferrals.filter((referral) => !['rejected', 'offered'].includes(referral.status)).length,
                tone: 'bg-blue-50 text-blue-700',
                icon: Clock3,
              },
              {
                label: 'Offers',
                value: myReferrals.filter((referral) => referral.status === 'offered').length,
                tone: 'bg-emerald-50 text-emerald-700',
                icon: CheckCircle2,
              },
            ].map((card) => (
              <div key={card.label} className={`rounded-xl border border-slate-100 p-3 ${card.tone}`}>
                <div className="flex items-center justify-between">
                  <p className="metric-label">{card.label}</p>
                  <card.icon size={15} />
                </div>
                <p className="metric-value">{card.value}</p>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            {filteredReferrals.length === 0 ? (
              <EmptyState title="No referrals found" description="Add a referral to get started." icon={Send} />
            ) : (
              filteredReferrals.map((referral) => (
                <div key={referral.id} className="rounded-xl border border-slate-100 p-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{referral.applicant.name}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        {referral.job_opening_name} • Submitted {formatDate(referral.applied_at)}
                      </p>
                    </div>
                    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${applicationStatusTone[referral.status]}`}>
                      {applicationStatusLabel[referral.status]}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-slate-600">{compactText(referral.notes || 'No notes added.', 170)}</p>
                </div>
              ))
            )}
          </div>
        </SectionCard>
      )}

      {activeTab === 'client-requests' && (
        <SectionCard className="p-5 space-y-4">
          <SectionHeader
            title={userRole === UserRole.CLIENT ? 'My Hiring Requests' : 'Client Requests'}
            subtitle={userRole === UserRole.CLIENT ? 'Submit and track hiring needs.' : 'Review and approve client hiring requests.'}
            icon={FileSearch}
            className="border-b-0 px-0 pt-0 pb-1"
            actions={
              userRole === UserRole.CLIENT ? (
                <button
                  onClick={() => setShowClientRequestDialog(true)}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 flex items-center gap-2"
                >
                  <Plus size={16} />
                  Request Hiring
                </button>
              ) : null
            }
          />

          {isLoadingClientRequests ? (
            <div className="text-center py-12 text-slate-500">Loading client requests...</div>
          ) : clientRequests.length === 0 ? (
            <EmptyState 
              title={userRole === UserRole.CLIENT ? 'No requests yet' : 'No client requests'} 
              description={userRole === UserRole.CLIENT ? 'Submit your first hiring request.' : 'No pending client requests to review.'} 
              icon={FileSearch} 
            />
          ) : (
            <div className="space-y-3">
              {clientRequests.map((request) => (
                <div key={request.id} className="rounded-xl border border-slate-200 bg-white p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-bold text-slate-900">{request.role_title}</h4>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                            request.status === 'pending'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : request.status === 'approved' || request.status === 'requisition_created'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {request.status === 'requisition_created' ? 'Requisition Created' : request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                        </span>
                        {request.urgency === 'Critical' && (
                          <span className="rounded-full px-2 py-0.5 text-xs font-semibold bg-red-100 text-red-700 border border-red-200">
                            🔥 Critical
                          </span>
                        )}
                        {request.urgency === 'High' && (
                          <span className="rounded-full px-2 py-0.5 text-xs font-semibold bg-orange-100 text-orange-700 border border-orange-200">
                            High Priority
                          </span>
                        )}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                        <span className="flex items-center gap-1">
                          <Briefcase size={12} />
                          {request.department}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users size={12} />
                          {request.positions_needed} {request.positions_needed === 1 ? 'position' : 'positions'}
                        </span>
                        <span className="flex items-center gap-1">
                          <CalendarClock size={12} />
                          Requested {new Date(request.requested_at).toLocaleDateString()}
                        </span>
                        {userRole !== UserRole.CLIENT && (
                          <span className="flex items-center gap-1 font-semibold">
                            Client: {request.client_name}
                          </span>
                        )}
                      </div>
                      <p className="mt-3 text-sm text-slate-700">
                        <span className="font-semibold">Budget Code:</span> {request.budget_code}
                      </p>
                      {request.special_requirements && (
                        <p className="mt-2 text-sm text-slate-600">
                          <span className="font-semibold">Requirements:</span> {request.special_requirements}
                        </p>
                      )}
                      {request.status === 'rejected' && request.rejection_reason && (
                        <div className="mt-3 rounded-lg bg-rose-50 border border-rose-200 p-3">
                          <p className="text-xs font-semibold text-rose-900 mb-1">Rejection Reason</p>
                          <p className="text-sm text-rose-700">{request.rejection_reason}</p>
                          <p className="text-xs text-rose-600 mt-1">Reviewed by {request.reviewed_by} on {request.reviewed_at ? new Date(request.reviewed_at).toLocaleDateString() : 'N/A'}</p>
                        </div>
                      )}
                      {request.status === 'requisition_created' && request.requisition_id && (
                        <div className="mt-3 rounded-lg bg-blue-50 border border-blue-200 p-3">
                          <p className="text-sm font-semibold text-blue-900">
                            ✓ Requisition #{request.requisition_id} created successfully
                          </p>
                          <p className="text-xs text-blue-700 mt-1">
                            Approved by {request.reviewed_by} on {request.reviewed_at ? new Date(request.reviewed_at).toLocaleDateString() : 'N/A'}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {(userRole === UserRole.HR || userRole === UserRole.ADMIN) && request.status === 'pending' && (
                    <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-3">
                      <div className="flex-1 flex items-center gap-2">
                        <label className="text-xs font-semibold text-slate-600">Line of Service:</label>
                        <select
                          id={`los-${request.id}`}
                          className="text-sm rounded-lg border border-slate-200 px-2 py-1"
                          defaultValue="TRDev"
                        >
                          <option value="TRDev">TRDev</option>
                          <option value="TRBuild">TRBuild</option>
                          <option value="TRFinance">TRFinance</option>
                        </select>
                      </div>
                      <button
                        onClick={() => {
                          const select = document.getElementById(`los-${request.id}`) as HTMLSelectElement;
                          const los = select.value as 'TRDev' | 'TRBuild' | 'TRFinance';
                          void approveClientRequest(request.id, los);
                        }}
                        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 size={14} className="inline mr-1" />
                        Approve
                      </button>
                      <button
                        onClick={() => {
                          const reason = prompt('Enter rejection reason:');
                          if (reason) void rejectClientRequest(request.id, reason);
                        }}
                        className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                      >
                        <CircleAlert size={14} className="inline mr-1" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {jobDialogOpen && (
        <div className="fixed inset-0 z-[76] m-0 p-0 bg-slate-900/45">
          <div className="min-h-full w-full flex items-center justify-center p-4">
            <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Create New Role</h3>
                  <p className="text-sm text-slate-500 mt-1">Add a job opening aligned with department and skill requirements.</p>
                </div>
                <button onClick={() => setJobDialogOpen(false)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
                  <X size={18} />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Job Title</label>
                    <input
                      value={jobForm.title}
                      onChange={(event) => setJobForm((prev) => ({ ...prev, title: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                    {jobFormErrors.title && <p className="mt-1 text-xs text-rose-600">{jobFormErrors.title}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Location</label>
                    <input
                      value={jobForm.location}
                      onChange={(event) => setJobForm((prev) => ({ ...prev, location: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                    {jobFormErrors.location && <p className="mt-1 text-xs text-rose-600">{jobFormErrors.location}</p>}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Job Description</label>
                  <textarea
                    rows={4}
                    value={jobForm.description}
                    onChange={(event) => setJobForm((prev) => ({ ...prev, description: event.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm resize-none"
                  />
                  {jobFormErrors.description && <p className="mt-1 text-xs text-rose-600">{jobFormErrors.description}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Department</label>
                    <select
                      value={jobForm.departmentId}
                      onChange={(event) => setJobForm((prev) => ({ ...prev, departmentId: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    >
                      <option value="">Select department</option>
                      {workspace.departments.map((department) => (
                        <option key={department.id} value={department.id.toString()}>
                          {department.name}
                        </option>
                      ))}
                    </select>
                    {jobFormErrors.departmentId && <p className="mt-1 text-xs text-rose-600">{jobFormErrors.departmentId}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Experience Level</label>
                    <input
                      value={jobForm.experienceLevel}
                      onChange={(event) => setJobForm((prev) => ({ ...prev, experienceLevel: event.target.value }))}
                      placeholder="e.g. 3+ years"
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                    {jobFormErrors.experienceLevel && <p className="mt-1 text-xs text-rose-600">{jobFormErrors.experienceLevel}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Positions</label>
                    <input
                      type="number"
                      min={1}
                      value={jobForm.positions}
                      onChange={(event) => setJobForm((prev) => ({ ...prev, positions: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                    {jobFormErrors.positions && <p className="mt-1 text-xs text-rose-600">{jobFormErrors.positions}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Work Type</label>
                    <select
                      value={jobForm.workType}
                      onChange={(event) => setJobForm((prev) => ({ ...prev, workType: event.target.value as JobWorkType }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    >
                      <option value="remote">Remote</option>
                      <option value="hybrid">Hybrid</option>
                      <option value="onsite">Onsite</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Employment Type</label>
                    <select
                      value={jobForm.employmentType}
                      onChange={(event) => setJobForm((prev) => ({ ...prev, employmentType: event.target.value as JobEmploymentType }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    >
                      <option value="full-time">Full-time</option>
                      <option value="part-time">Part-time</option>
                      <option value="contract">Contract</option>
                      <option value="internship">Internship</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Hiring Manager</label>
                    <input
                      value={jobForm.hiringManagerName}
                      onChange={(event) => setJobForm((prev) => ({ ...prev, hiringManagerName: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Required Skills</label>
                  <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2">
                    {workspace.skills.map((skill) => {
                      const checked = jobForm.skillIds.includes(skill.id.toString());
                      return (
                        <label
                          key={skill.id}
                          className={`rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer ${
                            checked ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-600'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              setJobForm((prev) => {
                                const exists = prev.skillIds.includes(skill.id.toString());
                                return {
                                  ...prev,
                                  skillIds: exists
                                    ? prev.skillIds.filter((id) => id !== skill.id.toString())
                                    : [...prev.skillIds, skill.id.toString()],
                                };
                              });
                            }}
                            className="sr-only"
                          />
                          {skill.name}
                        </label>
                      );
                    })}
                  </div>
                  {jobFormErrors.skillIds && <p className="mt-1 text-xs text-rose-600">{jobFormErrors.skillIds}</p>}
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Qualifications</label>
                  <textarea
                    rows={3}
                    value={jobForm.qualifications}
                    onChange={(event) => setJobForm((prev) => ({ ...prev, qualifications: event.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm resize-none"
                  />
                  {jobFormErrors.qualifications && <p className="mt-1 text-xs text-rose-600">{jobFormErrors.qualifications}</p>}
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setJobDialogOpen(false)}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => void submitJob()}
                    disabled={jobSubmitting}
                    className="rounded-lg bg-[#002B5C] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-950 disabled:opacity-60"
                  >
                    {jobSubmitting ? 'Creating...' : 'Create Role'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {candidateDialogOpen && (
        <div className="fixed inset-0 z-[78] m-0 p-0 bg-slate-900/45">
          <div className="min-h-full w-full flex items-center justify-center p-4">
            <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Create Candidate Application</h3>
                  <p className="text-sm text-slate-500 mt-1">Add candidate details and submit directly to the hiring pipeline.</p>
                </div>
                <button onClick={() => setCandidateDialogOpen(false)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
                  <X size={18} />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Role</label>
                  <select
                    value={candidateForm.jobOpeningId}
                    onChange={(event) => setCandidateForm((prev) => ({ ...prev, jobOpeningId: event.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="">Select role</option>
                    {jobs.filter((job) => job.is_active).map((job) => (
                      <option key={job.id} value={job.id.toString()}>
                        {job.title}
                      </option>
                    ))}
                  </select>
                  {candidateFormErrors.jobOpeningId && <p className="mt-1 text-xs text-rose-600">{candidateFormErrors.jobOpeningId}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Candidate Name</label>
                    <input
                      value={candidateForm.applicantName}
                      onChange={(event) => setCandidateForm((prev) => ({ ...prev, applicantName: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                    {candidateFormErrors.applicantName && <p className="mt-1 text-xs text-rose-600">{candidateFormErrors.applicantName}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Email</label>
                    <input
                      value={candidateForm.applicantEmail}
                      onChange={(event) => setCandidateForm((prev) => ({ ...prev, applicantEmail: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                    {candidateFormErrors.applicantEmail && <p className="mt-1 text-xs text-rose-600">{candidateFormErrors.applicantEmail}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">City</label>
                    <input
                      value={candidateForm.applicantCity}
                      onChange={(event) => setCandidateForm((prev) => ({ ...prev, applicantCity: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Contact</label>
                    <input
                      value={candidateForm.applicantContact}
                      onChange={(event) => setCandidateForm((prev) => ({ ...prev, applicantContact: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Source</label>
                    <select
                      value={candidateForm.source}
                      onChange={(event) => setCandidateForm((prev) => ({ ...prev, source: event.target.value as ApplicantSource }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    >
                      {(['LinkedIn', 'Referral', 'Direct', 'Agency'] as ApplicantSource[]).map((source) => (
                        <option key={source} value={source}>
                          {source}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Years Experience</label>
                    <input
                      type="number"
                      min={0}
                      value={candidateForm.yearsExperience}
                      onChange={(event) => setCandidateForm((prev) => ({ ...prev, yearsExperience: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                    {candidateFormErrors.yearsExperience && <p className="mt-1 text-xs text-rose-600">{candidateFormErrors.yearsExperience}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Current Role</label>
                    <input
                      value={candidateForm.currentRole}
                      onChange={(event) => setCandidateForm((prev) => ({ ...prev, currentRole: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                    {candidateFormErrors.currentRole && <p className="mt-1 text-xs text-rose-600">{candidateFormErrors.currentRole}</p>}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Notes</label>
                  <textarea
                    rows={3}
                    value={candidateForm.notes}
                    onChange={(event) => setCandidateForm((prev) => ({ ...prev, notes: event.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Resume URL (optional)</label>
                    <input
                      value={candidateForm.resume}
                      onChange={(event) => setCandidateForm((prev) => ({ ...prev, resume: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Cover Letter (optional)</label>
                    <input
                      value={candidateForm.coverLetter}
                      onChange={(event) => setCandidateForm((prev) => ({ ...prev, coverLetter: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setCandidateDialogOpen(false)}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => void submitCandidate()}
                    disabled={candidateSubmitting}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {candidateSubmitting ? 'Submitting...' : 'Submit Candidate'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showClientRequestDialog && (
        <div className="fixed inset-0 z-[78] m-0 p-0 bg-slate-900/45">
          <div className="min-h-full w-full flex items-center justify-center p-4">
            <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Request Hiring</h3>
                  <p className="text-sm text-slate-500 mt-1">Submit a hiring request for HR review and approval.</p>
                </div>
                <button onClick={() => setShowClientRequestDialog(false)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
                  <X size={18} />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Role Title *</label>
                    <input
                      value={clientRequestForm.role_title}
                      onChange={(event) => setClientRequestForm((prev) => ({ ...prev, role_title: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      placeholder="e.g., Senior Software Engineer"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Department *</label>
                    <input
                      value={clientRequestForm.department}
                      onChange={(event) => setClientRequestForm((prev) => ({ ...prev, department: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      placeholder="e.g., Engineering"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Positions Needed *</label>
                    <input
                      type="number"
                      min={1}
                      value={clientRequestForm.positions_needed}
                      onChange={(event) => setClientRequestForm((prev) => ({ ...prev, positions_needed: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Budget Code *</label>
                    <input
                      value={clientRequestForm.budget_code}
                      onChange={(event) => setClientRequestForm((prev) => ({ ...prev, budget_code: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      placeholder="e.g., CLIENT-2026-Q1"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Urgency</label>
                    <select
                      value={clientRequestForm.urgency}
                      onChange={(event) => setClientRequestForm((prev) => ({ ...prev, urgency: event.target.value as any }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    >
                      <option value="Low">Low</option>
                      <option value="Normal">Normal</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Special Requirements</label>
                  <textarea
                    rows={4}
                    value={clientRequestForm.special_requirements}
                    onChange={(event) => setClientRequestForm((prev) => ({ ...prev, special_requirements: event.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm resize-none"
                    placeholder="Describe any specific skills, certifications, or experience required..."
                  />
                </div>

                <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
                  <p className="text-xs text-blue-900">
                    <span className="font-semibold">Note:</span> Your request will be reviewed by HR/Admin team. Once approved, an internal requisition will be created and you'll be notified.
                  </p>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setShowClientRequestDialog(false)}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => void submitClientRequest()}
                    disabled={isSubmittingClientRequest}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {isSubmittingClientRequest ? 'Submitting...' : 'Submit Request'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Job Description Dialog */}
      {showJDDialog && jdRequisition && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-6 rounded-t-2xl">
              <div className="flex items-center gap-3">
                <Sparkles className="w-6 h-6" />
                <div>
                  <h2 className="text-2xl font-bold">AI-Generated Job Description</h2>
                  <p className="text-sm text-white/80 mt-1">Review and edit the AI-generated description for {jdRequisition.role_title}</p>
                </div>
              </div>
            </div>

            <div className="px-8 py-6 space-y-6">
              {isGeneratingJD ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4" />
                  <p className="text-gray-600 font-medium">Generating job description with AI...</p>
                  <p className="text-sm text-gray-500 mt-2">Analyzing role requirements and creating compelling content</p>
                </div>
              ) : (
                <>
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                      <Sparkles className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <h3 className="font-semibold text-blue-900">AI-Powered Description</h3>
                        <p className="text-sm text-blue-700 mt-1">
                          This job description was generated using AI based on the role title, department, and requirements. Feel free to edit it before publishing.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">Job Description</label>
                    <textarea
                      value={editableJD}
                      onChange={(e) => setEditableJD(e.target.value)}
                      rows={16}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none font-mono text-sm"
                      placeholder="Edit the job description here..."
                    />
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 rounded-xl p-4">
                    <div>
                      <p className="text-xs text-gray-500 font-medium">Role</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">{jdRequisition.role_title}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-medium">Department</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">{jdRequisition.department}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-medium">Line of Service</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">{jdRequisition.line_of_service}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-medium">Budget</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">{jdRequisition.budget_range}</p>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-8 py-6 flex justify-end gap-3 rounded-b-2xl">
              <button
                onClick={() => setShowJDDialog(false)}
                disabled={isGeneratingJD}
                className="px-6 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={() => void confirmJobDescription()}
                disabled={isGeneratingJD}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium shadow-lg hover:shadow-xl transition disabled:opacity-50"
              >
                Save & Approve Requisition
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Requisition Creation Dialog */}
      {showRequisitionDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl">
            <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-8 py-6 rounded-t-2xl">
              <h2 className="text-2xl font-bold">Create Role Requisition</h2>
              <p className="text-sm text-white/80 mt-1">Request a new role that requires Line of Service approval</p>
            </div>

            <div className="px-8 py-6 space-y-5">
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Role Title *</label>
                  <input
                    type="text"
                    value={requisitionForm.role_title}
                    onChange={(e) => setRequisitionForm({ ...requisitionForm, role_title: e.target.value })}
                    placeholder="e.g., Senior Frontend Developer"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Department *</label>
                  <input
                    type="text"
                    value={requisitionForm.department}
                    onChange={(e) => setRequisitionForm({ ...requisitionForm, department: e.target.value })}
                    placeholder="e.g., Software Development"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Line of Service *</label>
                  <select
                    value={requisitionForm.line_of_service}
                    onChange={(e) => setRequisitionForm({ ...requisitionForm, line_of_service: e.target.value as LineOfService })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="TRBuild">TR Build (Rahim)</option>
                    <option value="TRDev">TR Dev (Saad)</option>
                    <option value="TRFinance">TR Finance (Auraib)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Open Positions *</label>
                  <input
                    type="number"
                    value={requisitionForm.open_positions}
                    onChange={(e) => setRequisitionForm({ ...requisitionForm, open_positions: e.target.value })}
                    min="1"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Budget Range</label>
                  <input
                    type="text"
                    value={requisitionForm.budget_range}
                    onChange={(e) => setRequisitionForm({ ...requisitionForm, budget_range: e.target.value })}
                    placeholder="e.g., $80K - $120K"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Priority</label>
                  <select
                    value={requisitionForm.priority}
                    onChange={(e) => setRequisitionForm({ ...requisitionForm, priority: e.target.value as 'Normal' | 'High' | 'Critical' })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Target Start Date</label>
                <input
                  type="date"
                  value={requisitionForm.target_start_date}
                  onChange={(e) => setRequisitionForm({ ...requisitionForm, target_start_date: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Notes</label>
                <textarea
                  value={requisitionForm.notes}
                  onChange={(e) => setRequisitionForm({ ...requisitionForm, notes: e.target.value })}
                  rows={3}
                  placeholder="Any additional context about the role..."
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
            </div>

            <div className="bg-gray-50 border-t border-gray-200 px-8 py-6 flex justify-end gap-3 rounded-b-2xl">
              <button
                onClick={() => setShowRequisitionDialog(false)}
                disabled={requisitionSubmitting}
                className="px-6 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={() => void submitRequisition()}
                disabled={requisitionSubmitting}
                className="px-6 py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition disabled:opacity-50"
              >
                {requisitionSubmitting ? 'Submitting...' : 'Submit for Approval'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Candidate Sourcing Dialog */}
      {showSourcingDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-6 rounded-t-2xl">
              <div className="flex items-center gap-3">
                <Search className="w-6 h-6" />
                <div>
                  <h2 className="text-2xl font-bold">Source Candidates with Unipile</h2>
                  <p className="text-sm text-white/80 mt-1">Search and scout candidates with AI scoring</p>
                </div>
              </div>
            </div>

            <div className="px-8 py-6 space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Search Skills or Role</label>
                  <input
                    type="text"
                    value={scoutingQuery}
                    onChange={(e) => setScoutingQuery(e.target.value)}
                    placeholder="e.g., React, Node.js, DevOps"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Minimum Experience (years)</label>
                    <input
                      type="number"
                      value={minExperience}
                      onChange={(e) => setMinExperience(e.target.value)}
                      min="0"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={() => void scoutCandidatesHandler()}
                      disabled={isScounting || !scoutingQuery.trim()}
                      className="w-full px-4 py-2.5 rounded-lg bg-purple-600 text-white font-medium hover:bg-purple-700 transition disabled:opacity-50"
                    >
                      {isScounting ? 'Scouting...' : 'Scout Candidates'}
                    </button>
                  </div>
                </div>
              </div>

              {scoutedCandidates.length > 0 && (
                <div className="space-y-4">
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <p className="text-sm text-amber-900">
                      Found {scoutedCandidates.length} candidate(s). Select candidates to shortlist and add to pipeline.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {scoutedCandidates.map((candidate) => (
                      <div key={candidate.name} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition">
                        <div className="flex items-start gap-4">
                          <input
                            type="checkbox"
                            checked={selectedScoutedCandidates.includes(candidate.name)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedScoutedCandidates([...selectedScoutedCandidates, candidate.name]);
                                setShortlistedCount(shortlistedCount + 1);
                              } else {
                                setSelectedScoutedCandidates(selectedScoutedCandidates.filter((n) => n !== candidate.name));
                                setShortlistedCount(Math.max(0, shortlistedCount - 1));
                              }
                            }}
                            className="mt-1"
                          />
                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="font-semibold text-gray-900">{candidate.name}</h3>
                                <p className="text-sm text-gray-600 mt-0.5">{candidate.current_role}</p>
                              </div>
                              <div className="text-right">
                                <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-1">
                                  <Sparkles className="w-4 h-4 text-emerald-600" />
                                  <span className="text-sm font-semibold text-emerald-700">{candidate.ai_score}% match</span>
                                </div>
                              </div>
                            </div>
                            <div className="grid grid-cols-4 gap-3 mt-3 text-sm">
                              <div>
                                <p className="text-xs text-gray-500">Location</p>
                                <p className="font-medium text-gray-900">{candidate.city}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">Experience</p>
                                <p className="font-medium text-gray-900">{candidate.experience_years}yrs</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">Email</p>
                                <p className="font-medium text-gray-900 truncate">{candidate.email}</p>
                              </div>
                              <div>
                                <button
                                  onClick={() => void generateOutreachMessageHandler(candidate)}
                                  className="text-purple-600 hover:text-purple-700 font-medium text-xs"
                                >
                                  LinkedIn Msg
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-8 py-6 flex justify-between gap-3 rounded-b-2xl">
              <div className="flex-1">
                {selectedScoutedCandidates.length > 0 && (
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold text-gray-900">{shortlistedCount}</span> candidate(s) selected for shortlisting
                  </p>
                )}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowSourcingDialog(false)}
                  disabled={isScounting}
                  className="px-6 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition disabled:opacity-50"
                >
                  Close
                </button>
                <button
                  onClick={() => void shortlistCandidates()}
                  disabled={isScounting || selectedScoutedCandidates.length === 0}
                  className="px-6 py-2.5 rounded-lg bg-purple-600 text-white font-medium hover:bg-purple-700 transition disabled:opacity-50"
                >
                  {isScounting ? 'Processing...' : `Shortlist (${shortlistedCount})`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Job Detail Modal - Shows all candidates for a job */}
      {showJobDetail && selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-6 rounded-t-2xl flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Briefcase className="w-6 h-6" />
                <div>
                  <h2 className="text-2xl font-bold">{selectedJob.title}</h2>
                  <p className="text-sm text-white/80 mt-1">{selectedJob.department.name} • {selectedJob.location}</p>
                </div>
              </div>
              <button
                onClick={() => setShowJobDetail(false)}
                className="text-white/60 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>

            <div className="px-8 py-6 space-y-6">
              {/* Job Overview */}
              <div className="grid grid-cols-4 gap-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-xs text-blue-600 font-medium">Status</p>
                  <p className="text-lg font-bold text-blue-900 mt-2">
                    {selectedJob.is_active ? '✓ Active' : '○ Closed'}
                  </p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <p className="text-xs text-purple-600 font-medium">Work Type</p>
                  <p className="text-lg font-bold text-purple-900 mt-2">{workTypeLabel(selectedJob.work_type)}</p>
                </div>
                <div className="bg-emerald-50 rounded-lg p-4">
                  <p className="text-xs text-emerald-600 font-medium">Employment</p>
                  <p className="text-lg font-bold text-emerald-900 mt-2">{employmentTypeLabel(selectedJob.employment_type)}</p>
                </div>
                <div className="bg-amber-50 rounded-lg p-4">
                  <p className="text-xs text-amber-600 font-medium">Applications</p>
                  <p className="text-lg font-bold text-amber-900 mt-2">{applicationsForSelectedJob.length}</p>
                </div>
              </div>

              {/* Job Description */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Job Description</h3>
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{selectedJob.description}</p>
              </div>

              {/* Skills Required */}
              {selectedJob.skills_required.length > 0 && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Required Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.skills_required.map((skill) => (
                      <span key={skill.id} className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Candidates for this Role */}
              <div className="border-t pt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Candidates ({applicationsForSelectedJob.length})
                  </h3>
                  <div className="flex gap-2">
                    {workspace?.permissions.canCreateApplicants && userRole !== UserRole.EMPLOYEE && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openCandidateDialog();
                          setShowJobDetail(false);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
                      >
                        + Add Candidate
                      </button>
                    )}
                    {workspace?.permissions.canCreateApplicants && userRole === UserRole.EMPLOYEE && (
                      <div className="flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openCandidateDialog(selectedJob.id, {
                              source: 'Direct',
                              applicantName: roleUserNames[userRole],
                              currentRole: 'Internal Applicant',
                            });
                            setShowJobDetail(false);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
                        >
                          Apply Internally
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openCandidateDialog(selectedJob.id, { source: 'Referral' });
                            setShowJobDetail(false);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
                        >
                          Refer Candidate
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-3">
                  <p className="text-sm text-blue-800">
                    <span className="font-semibold">LinkedIn / Unipile sourcing:</span> Use <span className="font-semibold">LinkedIn Text</span> on each candidate to preview outreach text for the role you are currently hiring.
                  </p>
                </div>

                {applicationsForSelectedJob.length === 0 ? (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center">
                    <Users className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm text-slate-600">No candidates have applied yet.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {applicationsForSelectedJob.map((application) => (
                      <div
                        key={application.id}
                        className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition bg-white"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div 
                            className="flex-1 cursor-pointer" 
                            onClick={() => {
                              void loadApplicantDetail(application.applicant.id);
                              setShowJobDetail(false);
                            }}
                          >
                            <h4 className="font-semibold text-gray-900 hover:text-indigo-600">{application.applicant.name}</h4>
                            <p className="text-sm text-gray-600 mt-1">{application.applicant.current_role || 'No current role'}</p>
                            <p className="text-xs text-gray-500 mt-2">{application.applicant.email}</p>
                          </div>
                          
                          <div className="flex flex-col gap-2 items-end">
                            {(workspace?.permissions.canAdvanceStage) && (
                              <select
                                value={application.status}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  void updateApplicationStatus(application.id, e.target.value as ApplicationStatus);
                                }}
                                onClick={(e) => e.stopPropagation()}
                                className="text-xs font-semibold px-3 py-1 rounded-full border border-slate-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              >
                                <option value="new">🆕 New</option>
                                <option value="in-review">🔎 In Review</option>
                                <option value="shortlisted">⭐ Shortlisted</option>
                                <option value="interviewed">🎯 Interviewed</option>
                                <option value="offered">💼 Offered</option>
                                <option value="rejected">❌ Rejected</option>
                              </select>
                            )}
                            {!workspace?.permissions.canAdvanceStage && (
                              <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${applicationStatusTone[application.status]}`}>
                                {applicationStatusLabel[application.status]}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-4 gap-3 mt-3 text-sm">
                          <div>
                            <p className="text-xs text-gray-500 font-medium">Experience</p>
                            <p className="text-gray-900 font-semibold">{application.applicant.years_experience}+ years</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 font-medium">Location</p>
                            <p className="text-gray-900 font-semibold">{application.applicant.city || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 font-medium">Applied</p>
                            <p className="text-gray-900 font-semibold">{formatDate(application.applied_at)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 font-medium">Source</p>
                            <p className="text-gray-900 font-semibold">{application.applicant.source}</p>
                          </div>
                        </div>

                        {application.notes && (
                          <p className="text-sm text-gray-600 mt-3 italic border-l-2 border-gray-300 pl-3">"{compactText(application.notes, 120)}"</p>
                        )}

                        <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const subject = encodeURIComponent(`Regarding your application for ${selectedJob.title}`);
                              const body = encodeURIComponent(`Hi ${application.applicant.name},\n\nWe are reviewing your profile for ${selectedJob.title}.\n\nRegards,\nHR Team`);
                              window.open(`mailto:${application.applicant.email}?subject=${subject}&body=${body}`);
                              void mockCareersService.addCandidateCommunication(
                                application.applicant.id,
                                'email',
                                `Application update for ${selectedJob.title}`,
                                'Opened email composer from Open Roles candidate card.',
                                roleUserNames[userRole]
                              );
                            }}
                            className="text-sm font-semibold text-slate-600 hover:text-slate-800 inline-flex items-center gap-1"
                          >
                            <Send size={14} />
                            Send Email
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              void generateOutreachMessageHandler(application.applicant);
                            }}
                            className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                          >
                            <Sparkles size={14} />
                            LinkedIn Text
                          </button>

                          {workspace?.permissions.canAdvanceStage && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setInterviewApplicationId(application.id);
                                setLastCalendarInvite('');
                                setShowInterviewDialog(true);
                              }}
                              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                            >
                              <CalendarClock size={14} />
                              Schedule Interview
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-8 py-6 flex justify-end rounded-b-2xl">
              <button
                onClick={() => setShowJobDetail(false)}
                className="px-6 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LinkedIn Outreach Preview */}
      {showOutreachDialog && outreachCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-8 py-6 rounded-t-2xl">
              <div className="flex items-center gap-3">
                <Sparkles className="w-6 h-6" />
                <div>
                  <h2 className="text-2xl font-bold">LinkedIn Outreach Text</h2>
                  <p className="text-sm text-white/80 mt-1">Auto-generated message for {outreachCandidate.name}</p>
                </div>
              </div>
            </div>

            <div className="px-8 py-6 space-y-4">
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                <p className="text-sm text-blue-800">
                  These candidate details are sourced from LinkedIn/Unipile based on the role you are currently hiring for.
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Message Preview</p>
                <pre className="text-sm text-slate-700 whitespace-pre-wrap font-sans">{outreachMessage}</pre>
              </div>
            </div>

            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-8 py-6 flex justify-end gap-3 rounded-b-2xl">
              <button
                onClick={() => {
                  setShowOutreachDialog(false);
                  setOutreachMessage('');
                }}
                className="px-6 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
              >
                Close
              </button>
              <button
                onClick={() => {
                  if (outreachMessage) {
                    void navigator.clipboard.writeText(outreachMessage);
                    pushToast('LinkedIn text copied.', 'success');
                  }
                }}
                className="px-6 py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition"
              >
                Copy Text
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Candidate Profile Modal */}
      {showApplicantDetail && selectedApplicantDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-8 py-6 rounded-t-2xl flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Users className="w-6 h-6" />
                <div>
                  <h2 className="text-2xl font-bold">{selectedApplicantDetail.name}</h2>
                  <p className="text-sm text-white/80 mt-1">{selectedApplicantDetail.email}</p>
                </div>
              </div>
              <button
                onClick={() => setShowApplicantDetail(false)}
                className="text-white/60 hover:text-white"
              >
                ×
              </button>
            </div>

            {isLoadingApplicantDetail ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4" />
                <p className="text-gray-600 font-medium">Loading candidate profile...</p>
              </div>
            ) : (
              <div className="px-8 py-6 space-y-6">
                {/* Profile Summary */}
                <div className="grid grid-cols-4 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <p className="text-xs text-blue-600 font-medium">AI Score</p>
                    <p className="text-2xl font-bold text-blue-900 mt-2">{selectedApplicantDetail.ai_score}%</p>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4">
                    <p className="text-xs text-purple-600 font-medium">Experience</p>
                    <p className="text-2xl font-bold text-purple-900 mt-2">{selectedApplicantDetail.years_experience}+ yrs</p>
                  </div>
                  <div className="bg-emerald-50 rounded-lg p-4">
                    <p className="text-xs text-emerald-600 font-medium">Location</p>
                    <p className="text-lg font-bold text-emerald-900 mt-2">{selectedApplicantDetail.current_city || 'N/A'}</p>
                  </div>
                  <div className="bg-amber-50 rounded-lg p-4">
                    <p className="text-xs text-amber-600 font-medium">Phone</p>
                    <p className="text-lg font-bold text-amber-900 mt-2">{selectedApplicantDetail.phone || 'N/A'}</p>
                  </div>
                </div>

                {/* Work Experience */}
                {selectedApplicantDetail.work_experience && selectedApplicantDetail.work_experience.length > 0 && (
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Work Experience</h3>
                    <div className="space-y-4">
                      {selectedApplicantDetail.work_experience.map((exp: any, idx: number) => (
                        <div key={idx} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-semibold text-gray-900">{exp.title}</h4>
                              <p className="text-sm text-gray-600">{exp.company}</p>
                            </div>
                            <span className="text-xs font-medium text-gray-500">{exp.duration}</span>
                          </div>
                          {exp.description && <p className="text-sm text-gray-600 mt-2">{exp.description}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Communications */}
                {selectedApplicantDetail.communications && selectedApplicantDetail.communications.length > 0 && (
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Communication History</h3>
                    <div className="space-y-3">
                      {selectedApplicantDetail.communications.map((comm: any, idx: number) => (
                        <div key={idx} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                          <div className="flex justify-between items-start mb-2">
                            <p className="font-medium text-gray-900 capitalize">{comm.type}</p>
                            <span className="text-xs text-gray-500">{formatDateTime(comm.sent_at)}</span>
                          </div>
                          {comm.subject && <p className="text-sm font-medium text-gray-700 mb-1">{comm.subject}</p>}
                          {comm.message && <p className="text-sm text-gray-600">{comm.message}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Interview History */}
                {selectedApplicantDetail.interviews && selectedApplicantDetail.interviews.length > 0 && (
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Interview History</h3>
                    <div className="space-y-3">
                      {selectedApplicantDetail.interviews.map((interview: any, idx: number) => (
                        <div key={idx} className="border border-blue-200 rounded-lg bg-blue-50 p-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-semibold text-gray-900 capitalize">{interview.stage} Interview</p>
                              <p className="text-sm text-gray-600">Interviewer: {interview.interviewer_name}</p>
                            </div>
                            <span className="text-xs font-medium text-gray-500">{formatDateTime(interview.scheduled_at)}</span>
                          </div>
                          {interview.feedback && <p className="text-sm text-gray-700 mt-2">Feedback: {interview.feedback}</p>}
                          {interview.recording_url && (
                            <a href={interview.recording_url} className="text-xs text-blue-600 hover:text-blue-700 mt-2 inline-flex items-center gap-1">
                              View Recording →
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tags */}
                {selectedApplicantDetail.tags && selectedApplicantDetail.tags.length > 0 && (
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedApplicantDetail.tags.map((tag: string, idx: number) => (
                        <span key={idx} className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-8 py-6 flex justify-end rounded-b-2xl">
              <button
                onClick={() => setShowApplicantDetail(false)}
                className="px-6 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interview Scheduling Dialog */}
      {showInterviewDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl">
            <div className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-8 py-6 rounded-t-2xl">
              <div className="flex items-center gap-3">
                <CalendarClock className="w-6 h-6" />
                <div>
                  <h2 className="text-2xl font-bold">Schedule Interview</h2>
                  <p className="text-sm text-white/80 mt-1">Calendar invite will be sent to the interviewer</p>
                </div>
              </div>
            </div>

            <div className="px-8 py-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Interview Stage *</label>
                <select
                  value={interviewForm.stage}
                  onChange={(e) => setInterviewForm({ ...interviewForm, stage: e.target.value as any })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                >
                  <option value="technical">Technical Round</option>
                  <option value="behavioral">Behavioral Round</option>
                  <option value="cultural-fit">Cultural Fit</option>
                  <option value="final">Final Round</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Interviewer Name *</label>
                <input
                  type="text"
                  value={interviewForm.interviewer_name}
                  onChange={(e) => setInterviewForm({ ...interviewForm, interviewer_name: e.target.value })}
                  placeholder="e.g., John Smith"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Date & Time *</label>
                  <input
                    type="datetime-local"
                    value={interviewForm.scheduled_at}
                    onChange={(e) => setInterviewForm({ ...interviewForm, scheduled_at: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Duration (minutes) *</label>
                  <input
                    type="number"
                    value={interviewForm.duration_minutes}
                    onChange={(e) => setInterviewForm({ ...interviewForm, duration_minutes: e.target.value })}
                    min="15"
                    max="180"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Interviewer Notes</label>
                <textarea
                  value={interviewForm.interviewer_notes}
                  onChange={(e) => setInterviewForm({ ...interviewForm, interviewer_notes: e.target.value })}
                  rows={3}
                  placeholder="Add notes for this interview round..."
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent resize-none"
                />
              </div>

              {lastCalendarInvite && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                  <p className="text-sm text-emerald-800">
                    Calendar link created successfully.
                  </p>
                  <a
                    href={lastCalendarInvite}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                  >
                    Open Google Calendar invite →
                  </a>
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <CircleAlert className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-blue-900">Interview Details</h4>
                    <ul className="text-sm text-blue-700 mt-2 space-y-1 list-disc list-inside">
                      <li>Calendar invite will be sent to hr@telerelation.com</li>
                      <li>Interview will be recorded and stored on Google Drive</li>
                      <li>Candidate will receive calendar invite automatically</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 border-t border-gray-200 px-8 py-6 flex justify-end gap-3 rounded-b-2xl">
              <button
                onClick={() => {
                  setShowInterviewDialog(false);
                  setLastCalendarInvite('');
                }}
                disabled={isSchedulingInterview}
                className="px-6 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={() => void scheduleInterviewHandler()}
                disabled={isSchedulingInterview}
                className="px-6 py-2.5 rounded-lg bg-cyan-600 text-white font-medium hover:bg-cyan-700 transition disabled:opacity-50"
              >
                {isSchedulingInterview ? 'Scheduling...' : 'Schedule Interview'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
