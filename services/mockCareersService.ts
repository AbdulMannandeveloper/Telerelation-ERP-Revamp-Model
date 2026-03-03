import { UserRole } from '../types';

export type JobWorkType = 'remote' | 'hybrid' | 'onsite';
export type JobEmploymentType = 'full-time' | 'part-time' | 'contract' | 'internship';
export type ApplicationStatus = 'new' | 'in-review' | 'shortlisted' | 'interviewed' | 'offered' | 'rejected';
export type ApplicantSource = 'LinkedIn' | 'Referral' | 'Direct' | 'Agency' | 'Unipile';
export type RequisitionStatus = 'pending-los-approval' | 'pending-hr' | 'approved' | 'sourcing' | 'closed';
export type LineOfService = 'TRBuild' | 'TRDev' | 'TRFinance';
export type InterviewStage = 'technical' | 'behavioral' | 'cultural-fit' | 'final';

export interface CareerDepartment {
  id: number;
  name: string;
}

export interface CareerSkill {
  id: number;
  name: string;
}

export interface CareerJobOpening {
  id: number;
  slug: string;
  title: string;
  description: string;
  location: string;
  department: CareerDepartment;
  experience_level: string;
  work_type: JobWorkType;
  employment_type: JobEmploymentType;
  skills_required: CareerSkill[];
  qualifications: string;
  positions: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  hiring_manager_id: number;
  hiring_manager_name: string;
}

export interface CandidateCommunication {
  id: number;
  type: 'email' | 'linkedin' | 'call' | 'meeting';
  subject: string;
  message: string;
  sent_by: string;
  sent_at: string;
}

export interface CandidateInterview {
  id: number;
  stage: InterviewStage;
  interviewer_name: string;
  scheduled_at: string;
  duration_minutes: number;
  video_recording_url?: string;
  feedback: string;
  rating: number;
  status: 'scheduled' | 'completed' | 'cancelled';
}

export interface CandidateWorkExperience {
  company: string;
  role: string;
  duration: string;
}

export interface CareerApplicant {
  id: number;
  name: string;
  email: string;
  city: string;
  contact: string;
  notes: string;
  years_experience: number;
  current_role: string;
  source: ApplicantSource;
  created_at: string;
  referrer_employee_id: number | null;
  linkedin_url?: string;
  work_experience?: CandidateWorkExperience[];
  ai_score?: number;
  tags?: string[];
  communications?: CandidateCommunication[];
  interviews?: CandidateInterview[];
}

export interface CareerJobApplication {
  id: number;
  job_opening: CareerJobOpening | string;
  job_opening_name: string;
  applicant: CareerApplicant;
  resume: string;
  cover_letter: string;
  applied_at: string;
  status: ApplicationStatus;
  updated_at: string;
  notes: string;
  test_score: number | null;
  interview_date: string | null;
  created_by_id: number;
  created_by_name: string;
}

export interface HiringRequisition {
  id: number;
  requested_by_id: number;
  requested_by: string;
  requested_by_type: 'manager' | 'hr' | 'client';
  role_title: string;
  department: string;
  line_of_service: LineOfService;
  budget_range: string;
  open_positions: number;
  priority: 'Normal' | 'High' | 'Critical';
  status: RequisitionStatus;
  requested_at: string;
  target_start_date: string;
  notes: string;
  ai_job_description?: string;
  approved_by_los?: string;
  approved_by_los_at?: string;
}

export interface ClientHiringRequest {
  id: number;
  client_id: number;
  client_name: string;
  role_title: string;
  department: string;
  positions_needed: number;
  budget_code: string;
  urgency: 'Low' | 'Normal' | 'High' | 'Critical';
  special_requirements: string;
  status: 'pending' | 'approved' | 'rejected' | 'requisition_created';
  requested_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
  rejection_reason?: string;
  requisition_id?: number;
}

export interface PipelineBucket {
  status: ApplicationStatus;
  label: string;
  count: number;
}

export interface CareersMetrics {
  openRoles: number;
  activeApplications: number;
  interviewsInProgress: number;
  offersSent: number;
  fillRate: number;
  averageTimeToHireDays: number;
}

export interface DepartmentHiringAnalytics {
  department: string;
  openRoles: number;
  applications: number;
  interviewed: number;
  offered: number;
}

export interface CareersWorkspacePermissions {
  canCreateJobs: boolean;
  canCreateApplicants: boolean;
  canAdvanceStage: boolean;
  canApproveRequisitions: boolean;
}

export interface CareersWorkspaceData {
  roleLabel: string;
  subtitle: string;
  permissions: CareersWorkspacePermissions;
  requisitions: HiringRequisition[];
  jobs: CareerJobOpening[];
  applicants: CareerApplicant[];
  applications: CareerJobApplication[];
  myReferrals: CareerJobApplication[];
  departments: CareerDepartment[];
  skills: CareerSkill[];
  pipeline: PipelineBucket[];
  metrics: CareersMetrics;
  analytics: DepartmentHiringAnalytics[];
}

export interface CreateJobOpeningPayload {
  title: string;
  description: string;
  location: string;
  department_id: number;
  experience_level: string;
  work_type: JobWorkType;
  employment_type: JobEmploymentType;
  skills_required_ids: number[];
  qualifications: string;
  positions: number;
  hiring_manager_id: number;
  hiring_manager_name: string;
  created_by_role: UserRole;
}

export interface CreateCandidateApplicationPayload {
  job_opening_id: number;
  applicant_name: string;
  applicant_email: string;
  applicant_city: string;
  applicant_contact: string;
  notes?: string;
  source: ApplicantSource;
  years_experience: number;
  current_role: string;
  resume?: string;
  cover_letter?: string;
  created_by_id: number;
  created_by_name: string;
  referrer_employee_id?: number | null;
}

const wait = (ms = 180) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const departmentsDb: CareerDepartment[] = [
  { id: 1, name: 'Engineering' },
  { id: 2, name: 'Product Design' },
  { id: 3, name: 'Finance' },
  { id: 4, name: 'People Operations' },
  { id: 5, name: 'Quality Assurance' },
];

const skillsDb: CareerSkill[] = [
  { id: 1, name: 'React' },
  { id: 2, name: 'TypeScript' },
  { id: 3, name: 'Node.js' },
  { id: 4, name: 'Figma' },
  { id: 5, name: 'Payroll Controls' },
  { id: 6, name: 'Automation Testing' },
  { id: 7, name: 'Stakeholder Management' },
  { id: 8, name: 'System Design' },
  { id: 9, name: 'Python' },
  { id: 10, name: 'Communication' },
];

let requisitionsDb: HiringRequisition[] = [
  {
    id: 5101,
    requested_by_id: 102,
    requested_by: 'Areeb Hassan',
    requested_by_type: 'manager',
    role_title: 'Senior Frontend Engineer',
    department: 'Engineering',
    line_of_service: 'TRDev',
    budget_range: '$85k - $105k',
    open_positions: 2,
    priority: 'High',
    status: 'pending-los-approval',
    requested_at: '2026-02-19T09:40:00Z',
    target_start_date: '2026-04-15',
    notes: 'Needed for ERP migration and client dashboard modernization.',
  },
  {
    id: 5102,
    requested_by_id: 900,
    requested_by: 'Hira Malik',
    requested_by_type: 'hr',
    role_title: 'People Operations Specialist',
    department: 'People Operations',
    line_of_service: 'TRBuild',
    budget_range: '$65k - $80k',
    open_positions: 1,
    priority: 'Normal',
    status: 'pending-hr',
    requested_at: '2026-02-10T11:05:00Z',
    target_start_date: '2026-04-01',
    notes: 'Backfill for policy and onboarding operations support.',
    approved_by_los: 'Rahim (TRBuild)',
    approved_by_los_at: '2026-02-11T10:00:00Z',
  },
  {
    id: 5103,
    requested_by_id: 1201,
    requested_by: 'Acme Corp',
    requested_by_type: 'client',
    role_title: 'Data Reporting Analyst',
    department: 'Finance',
    line_of_service: 'TRFinance',
    budget_range: '$70/hr - $85/hr',
    open_positions: 1,
    priority: 'Critical',
    status: 'sourcing',
    requested_at: '2026-02-05T15:20:00Z',
    target_start_date: '2026-03-20',
    notes: 'Client-facing analyst for weekly reporting and reconciliations.',
    approved_by_los: 'Auraib (TRFinance)',
    approved_by_los_at: '2026-02-06T09:15:00Z',
    ai_job_description: 'Data Reporting Analyst responsible for weekly financial reporting, reconciliations, and client presentation of insights.',
  },
  {
    id: 5104,
    requested_by_id: 102,
    requested_by: 'Areeb Hassan',
    requested_by_type: 'manager',
    role_title: 'QA Automation Engineer',
    department: 'Quality Assurance',
    line_of_service: 'TRDev',
    budget_range: '$75k - $92k',
    open_positions: 1,
    priority: 'High',
    status: 'closed',
    requested_at: '2025-12-16T08:30:00Z',
    target_start_date: '2026-02-01',
    notes: 'Filled internally after organizational transfer.',
    approved_by_los: 'Saad (TRDev)',
    approved_by_los_at: '2025-12-17T14:00:00Z',
  },
];

const departmentByName = (name: string) => departmentsDb.find((department) => department.name === name) || departmentsDb[0];
const skillById = (id: number) => skillsDb.find((skill) => skill.id === id);

let jobsDb: CareerJobOpening[] = [
  {
    id: 7001,
    slug: 'senior-frontend-engineer',
    title: 'Senior Frontend Engineer',
    description:
      'Lead implementation of React modules across ERP migration. Partner with design and backend teams to deliver scalable user experiences.',
    location: 'Lahore, PK',
    department: departmentByName('Engineering'),
    experience_level: '5+ years',
    work_type: 'hybrid',
    employment_type: 'full-time',
    skills_required: [1, 2, 8].map((id) => skillById(id)).filter((skill): skill is CareerSkill => Boolean(skill)),
    qualifications: 'Strong React/TypeScript experience and proven ownership of production frontend systems.',
    positions: 2,
    is_active: true,
    created_at: '2026-02-12T10:00:00Z',
    updated_at: '2026-02-19T13:30:00Z',
    hiring_manager_id: 102,
    hiring_manager_name: 'Areeb Hassan',
  },
  {
    id: 7002,
    slug: 'qa-automation-engineer',
    title: 'QA Automation Engineer',
    description: 'Own test automation suite, expand regression coverage, and support release quality gates.',
    location: 'Karachi, PK',
    department: departmentByName('Quality Assurance'),
    experience_level: '3+ years',
    work_type: 'remote',
    employment_type: 'full-time',
    skills_required: [6, 9, 10].map((id) => skillById(id)).filter((skill): skill is CareerSkill => Boolean(skill)),
    qualifications: 'Hands-on API/UI automation experience and practical CI/CD integration knowledge.',
    positions: 1,
    is_active: true,
    created_at: '2026-01-24T10:00:00Z',
    updated_at: '2026-02-08T09:10:00Z',
    hiring_manager_id: 102,
    hiring_manager_name: 'Areeb Hassan',
  },
  {
    id: 7003,
    slug: 'finance-associate-client-billing',
    title: 'Finance Associate (Client Billing)',
    description: 'Support invoice lifecycle, reconcile client payments, and maintain finance reports.',
    location: 'Chicago, IL',
    department: departmentByName('Finance'),
    experience_level: '2-4 years',
    work_type: 'onsite',
    employment_type: 'contract',
    skills_required: [5, 7, 10].map((id) => skillById(id)).filter((skill): skill is CareerSkill => Boolean(skill)),
    qualifications: 'Experience in payroll or receivables operations and strong spreadsheet discipline.',
    positions: 1,
    is_active: true,
    created_at: '2026-02-01T12:20:00Z',
    updated_at: '2026-02-14T16:05:00Z',
    hiring_manager_id: 900,
    hiring_manager_name: 'Hira Malik',
  },
  {
    id: 7004,
    slug: 'people-operations-specialist',
    title: 'People Operations Specialist',
    description: 'Manage onboarding, policy updates, and core employee lifecycle operations.',
    location: 'Dubai, UAE',
    department: departmentByName('People Operations'),
    experience_level: '3+ years',
    work_type: 'hybrid',
    employment_type: 'full-time',
    skills_required: [7, 10].map((id) => skillById(id)).filter((skill): skill is CareerSkill => Boolean(skill)),
    qualifications: 'Experience in HR operations with strong communication and policy execution.',
    positions: 1,
    is_active: false,
    created_at: '2025-12-10T09:00:00Z',
    updated_at: '2026-01-15T15:30:00Z',
    hiring_manager_id: 900,
    hiring_manager_name: 'Hira Malik',
  },
];

let applicantsDb: CareerApplicant[] = [
  {
    id: 3001,
    name: 'Laiqa Ali',
    email: 'laiqa.ali@email.com',
    city: 'Lahore',
    contact: '+92-300-000-1111',
    notes: 'Strong communication and ownership in panel screening.',
    years_experience: 4,
    current_role: 'Frontend Engineer',
    source: 'LinkedIn',
    created_at: '2026-02-03T09:30:00Z',
    referrer_employee_id: null,
  },
  {
    id: 3002,
    name: 'Umar Bin Shakil',
    email: 'umar.shakil@email.com',
    city: 'Islamabad',
    contact: '+92-300-000-2222',
    notes: 'Excellent test automation portfolio and practical tooling depth.',
    years_experience: 5,
    current_role: 'QA Automation Engineer',
    source: 'Direct',
    created_at: '2026-02-05T14:20:00Z',
    referrer_employee_id: null,
  },
  {
    id: 3003,
    name: 'Ejaz Ahmad',
    email: 'ejaz.ahmad@email.com',
    city: 'Karachi',
    contact: '+92-300-000-3333',
    notes: 'Candidate has relevant receivables background in B2B SaaS.',
    years_experience: 3,
    current_role: 'Billing Analyst',
    source: 'Agency',
    created_at: '2026-02-08T10:05:00Z',
    referrer_employee_id: null,
  },
  {
    id: 3004,
    name: 'Hina Raza',
    email: 'hina.raza@email.com',
    city: 'Lahore',
    contact: '+92-300-000-4444',
    notes: 'Referred by internal engineering team member.',
    years_experience: 2,
    current_role: 'Frontend Developer',
    source: 'Referral',
    created_at: '2026-02-16T08:20:00Z',
    referrer_employee_id: 101,
  },
  {
    id: 3005,
    name: 'Maha Khan',
    email: 'maha.khan@email.com',
    city: 'Rawalpindi',
    contact: '+92-300-000-5555',
    notes: 'People operations experience across onboarding and policy rollouts.',
    years_experience: 4,
    current_role: 'HR Specialist',
    source: 'LinkedIn',
    created_at: '2026-01-19T10:40:00Z',
    referrer_employee_id: null,
  },
];

const applicantById = (id: number) => applicantsDb.find((applicant) => applicant.id === id);
const jobById = (id: number) => jobsDb.find((job) => job.id === id);

let applicationsDb: CareerJobApplication[] = [
  {
    id: 9001,
    job_opening: clone(jobsDb[0]),
    job_opening_name: jobsDb[0].title,
    applicant: clone(applicantsDb[0]),
    resume: '/mock-resumes/laiqa-ali.pdf',
    cover_letter: 'Interested in leading frontend delivery for ERP modules.',
    applied_at: '2026-02-04T09:30:00Z',
    status: 'in-review',
    updated_at: '2026-02-15T10:10:00Z',
    notes: 'Strong round-one discussion. Proceeding to technical review.',
    test_score: 82,
    interview_date: null,
    created_by_id: 900,
    created_by_name: 'Hira Malik',
  },
  {
    id: 9002,
    job_opening: clone(jobsDb[1]),
    job_opening_name: jobsDb[1].title,
    applicant: clone(applicantsDb[1]),
    resume: '/mock-resumes/umar-shakil.pdf',
    cover_letter: 'Focused on automation quality and CI reliability.',
    applied_at: '2026-02-06T11:10:00Z',
    status: 'shortlisted',
    updated_at: '2026-02-16T12:40:00Z',
    notes: 'Shortlisted after strong coding task submission.',
    test_score: 91,
    interview_date: '2026-02-27',
    created_by_id: 900,
    created_by_name: 'Hira Malik',
  },
  {
    id: 9003,
    job_opening: clone(jobsDb[2]),
    job_opening_name: jobsDb[2].title,
    applicant: clone(applicantsDb[2]),
    resume: '/mock-resumes/ejaz-ahmad.pdf',
    cover_letter: 'Hands-on invoice and reconciliation specialist.',
    applied_at: '2026-02-08T12:30:00Z',
    status: 'interviewed',
    updated_at: '2026-02-20T09:00:00Z',
    notes: 'Client interview completed; waiting for final decision.',
    test_score: 78,
    interview_date: '2026-02-20',
    created_by_id: 900,
    created_by_name: 'Hira Malik',
  },
  {
    id: 9004,
    job_opening: clone(jobsDb[0]),
    job_opening_name: jobsDb[0].title,
    applicant: clone(applicantsDb[3]),
    resume: '/mock-resumes/hina-raza.pdf',
    cover_letter: 'Referred candidate interested in frontend engineering role.',
    applied_at: '2026-02-16T09:00:00Z',
    status: 'new',
    updated_at: '2026-02-16T09:00:00Z',
    notes: 'Internal referral by employee.',
    test_score: null,
    interview_date: null,
    created_by_id: 101,
    created_by_name: 'Muhammad Asnan',
  },
  {
    id: 9005,
    job_opening: clone(jobsDb[2]),
    job_opening_name: jobsDb[2].title,
    applicant: clone(applicantsDb[4]),
    resume: '/mock-resumes/maha-khan.pdf',
    cover_letter: 'Interest in people and finance operations collaboration.',
    applied_at: '2026-01-21T08:15:00Z',
    status: 'offered',
    updated_at: '2026-02-18T13:00:00Z',
    notes: 'Offer shared and pending acceptance.',
    test_score: 88,
    interview_date: '2026-02-12',
    created_by_id: 900,
    created_by_name: 'Hira Malik',
  },
];

let clientRequestsDb: ClientHiringRequest[] = [
  {
    id: 3001,
    client_id: 1201,
    client_name: 'Acme Corp',
    role_title: 'DevOps Engineer',
    department: 'Infrastructure',
    positions_needed: 2,
    budget_code: 'ACME-INFRA-2026',
    urgency: 'High',
    special_requirements: 'Must have AWS certification and Kubernetes experience. Will work directly with our cloud migration team.',
    status: 'pending',
    requested_at: '2026-03-01T10:30:00Z',
  },
  {
    id: 3002,
    client_id: 1202,
    client_name: 'Beta Solutions',
    role_title: 'Full Stack Developer',
    department: 'Software Development',
    positions_needed: 1,
    budget_code: 'BETA-DEV-Q1-2026',
    urgency: 'Normal',
    special_requirements: 'Need someone with healthcare/HIPAA compliance experience. React and Node.js stack.',
    status: 'pending',
    requested_at: '2026-03-02T14:15:00Z',
  },
  {
    id: 3003,
    client_id: 1203,
    client_name: 'Gamma Industries',
    role_title: 'Data Analyst',
    department: 'Business Intelligence',
    positions_needed: 1,
    budget_code: 'GAMMA-ANALYTICS-2026',
    urgency: 'Critical',
    special_requirements: 'Strong SQL, PowerBI, and financial reporting skills required. Will handle weekly executive reporting.',
    status: 'approved',
    requested_at: '2026-02-25T09:00:00Z',
    reviewed_at: '2026-02-26T11:30:00Z',
    reviewed_by: 'Hira Malik',
    requisition_id: 5103,
  },
  {
    id: 3004,
    client_id: 1204,
    client_name: 'Delta Logistics',
    role_title: 'Project Manager',
    department: 'Project Management',
    positions_needed: 1,
    budget_code: 'DELTA-PM-2026',
    urgency: 'Low',
    special_requirements: 'PMP certified, 5+ years experience with supply chain projects. Hybrid work expected.',
    status: 'rejected',
    requested_at: '2026-02-20T16:45:00Z',
    reviewed_at: '2026-02-22T10:00:00Z',
    reviewed_by: 'Hira Malik',
    rejection_reason: 'Budget code not yet approved. Please resubmit once finance approves DELTA-PM-2026.',
  },
];

const roleSubtitle = (role: UserRole) => {
  if (role === UserRole.ADMIN) return 'End-to-end hiring control across requisitions, roles, and candidate pipeline.';
  if (role === UserRole.HR) return 'Talent operations workspace for hiring decisions and pipeline progression.';
  if (role === UserRole.MANAGER) return 'Track your team hiring requests, assigned roles, and interview pipeline.';
  if (role === UserRole.EMPLOYEE) return 'Discover open opportunities and manage your candidate referrals.';
  return 'Careers workspace is not enabled for this role.';
};

const roleLabel = (role: UserRole) => {
  if (role === UserRole.ADMIN) return 'Super Admin Hiring Console';
  if (role === UserRole.HR) return 'HR Talent Workspace';
  if (role === UserRole.MANAGER) return 'Manager Hiring Workspace';
  if (role === UserRole.EMPLOYEE) return 'Employee Referral Hub';
  return 'Careers';
};

const rolePermissions = (role: UserRole): CareersWorkspacePermissions => {
  if (role === UserRole.ADMIN || role === UserRole.HR) {
    return {
      canCreateJobs: true,
      canCreateApplicants: true,
      canAdvanceStage: true,
      canApproveRequisitions: true,
    };
  }

  if (role === UserRole.MANAGER) {
    return {
      canCreateJobs: false,
      canCreateApplicants: true,
      canAdvanceStage: true,
      canApproveRequisitions: false,
    };
  }

  if (role === UserRole.EMPLOYEE) {
    return {
      canCreateJobs: false,
      canCreateApplicants: true,
      canAdvanceStage: false,
      canApproveRequisitions: false,
    };
  }

  return {
    canCreateJobs: false,
    canCreateApplicants: false,
    canAdvanceStage: false,
    canApproveRequisitions: false,
  };
};

const displayStatusLabel: Record<ApplicationStatus, string> = {
  new: 'New',
  'in-review': 'In Review',
  shortlisted: 'Shortlisted',
  interviewed: 'Interviewed',
  offered: 'Offered',
  rejected: 'Rejected',
};

const pipelineFrom = (applications: CareerJobApplication[]): PipelineBucket[] => {
  const countByStatus = new Map<ApplicationStatus, number>();
  applications.forEach((application) => {
    const existing = countByStatus.get(application.status) || 0;
    countByStatus.set(application.status, existing + 1);
  });

  return (
    ['new', 'in-review', 'shortlisted', 'interviewed', 'offered', 'rejected'] as ApplicationStatus[]
  ).map((status) => ({
    status,
    label: displayStatusLabel[status],
    count: countByStatus.get(status) || 0,
  }));
};

const metricsFrom = (jobs: CareerJobOpening[], applications: CareerJobApplication[]): CareersMetrics => {
  const openRoles = jobs.filter((job) => job.is_active).length;
  const activeApplications = applications.filter((application) => application.status !== 'rejected').length;
  const interviewsInProgress = applications.filter((application) => application.status === 'interviewed').length;
  const offersSent = applications.filter((application) => application.status === 'offered').length;

  const offeredCount = offersSent;
  const hiredProxy = offersSent;
  const fillRate = openRoles === 0 ? 0 : Number(((hiredProxy / openRoles) * 100).toFixed(1));

  const averageTimeToHireDays = (() => {
    const offeredApplications = applications.filter((application) => application.status === 'offered');
    if (offeredApplications.length === 0) return 0;

    const totalDays = offeredApplications.reduce((sum, application) => {
      const appliedAt = new Date(application.applied_at).getTime();
      const updatedAt = new Date(application.updated_at).getTime();
      if (Number.isNaN(appliedAt) || Number.isNaN(updatedAt) || updatedAt < appliedAt) return sum;
      const days = Math.round((updatedAt - appliedAt) / (1000 * 60 * 60 * 24));
      return sum + days;
    }, 0);

    return Math.round(totalDays / offeredApplications.length);
  })();

  return {
    openRoles,
    activeApplications,
    interviewsInProgress,
    offersSent,
    fillRate,
    averageTimeToHireDays,
  };
};

const analyticsFrom = (jobs: CareerJobOpening[], applications: CareerJobApplication[]): DepartmentHiringAnalytics[] => {
  return departmentsDb.map((department) => {
    const departmentJobs = jobs.filter((job) => job.department.id === department.id);
    const jobIds = new Set(departmentJobs.map((job) => job.id));

    const departmentApplications = applications.filter((application) => {
      const value = application.job_opening;
      if (typeof value === 'string') {
        return departmentJobs.some((job) => job.slug === value);
      }
      return jobIds.has(value.id);
    });

    return {
      department: department.name,
      openRoles: departmentJobs.filter((job) => job.is_active).length,
      applications: departmentApplications.length,
      interviewed: departmentApplications.filter((application) => application.status === 'interviewed').length,
      offered: departmentApplications.filter((application) => application.status === 'offered').length,
    };
  });
};

const normalizeApplicationReferences = (application: CareerJobApplication): CareerJobApplication => {
  const openingRef = application.job_opening;
  const job =
    typeof openingRef === 'string'
      ? jobsDb.find((item) => item.slug === openingRef)
      : jobsDb.find((item) => item.id === openingRef.id);
  const applicant = applicantsDb.find((item) => item.id === application.applicant.id);

  return {
    ...application,
    job_opening: clone(job || application.job_opening),
    job_opening_name: (job || (typeof application.job_opening === 'string' ? null : application.job_opening))?.title || application.job_opening_name,
    applicant: clone(applicant || application.applicant),
  };
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const uniqueSlug = (value: string) => {
  const base = slugify(value) || 'job-opening';
  let current = base;
  let index = 1;

  while (jobsDb.some((job) => job.slug === current)) {
    index += 1;
    current = `${base}-${index}`;
  }

  return current;
};

const nextNumericId = <T extends { id: number }>(rows: T[]) => {
  if (rows.length === 0) return 1;
  return Math.max(...rows.map((row) => row.id)) + 1;
};

const statusTransitions: Record<ApplicationStatus, ApplicationStatus[]> = {
  new: ['in-review', 'rejected'],
  'in-review': ['shortlisted', 'rejected'],
  shortlisted: ['interviewed', 'rejected'],
  interviewed: ['offered', 'rejected'],
  offered: ['offered', 'rejected'],
  rejected: ['rejected'],
};

const canManageJob = (role: UserRole, userId: number, job: CareerJobOpening) => {
  if (role === UserRole.ADMIN || role === UserRole.HR) return true;
  return role === UserRole.MANAGER && job.hiring_manager_id === userId;
};

const scopeData = (userId: number, role: UserRole) => {
  const permissions = rolePermissions(role);

  const allApplications = applicationsDb.map((application) => normalizeApplicationReferences(application));

  if (role === UserRole.ADMIN || role === UserRole.HR) {
    return {
      requisitions: clone(requisitionsDb),
      jobs: clone(jobsDb),
      applicants: clone(applicantsDb),
      applications: clone(allApplications),
      myReferrals: clone(allApplications.filter((application) => application.created_by_id === userId)),
      permissions,
    };
  }

  if (role === UserRole.MANAGER) {
    const managerJobs = jobsDb.filter((job) => job.hiring_manager_id === userId);
    const managerJobIds = new Set(managerJobs.map((job) => job.id));

    const managerApplications = allApplications.filter((application) => {
      const value = application.job_opening;
      if (typeof value === 'string') {
        return managerJobs.some((job) => job.slug === value);
      }
      return managerJobIds.has(value.id);
    });

    const applicantIds = new Set(managerApplications.map((application) => application.applicant.id));
    const managerApplicants = applicantsDb.filter((applicant) => applicantIds.has(applicant.id));

    return {
      requisitions: clone(requisitionsDb.filter((requisition) => requisition.requested_by_id === userId || requisition.status === 'pending-los-approval')),
      jobs: clone(managerJobs),
      applicants: clone(managerApplicants),
      applications: clone(managerApplications),
      myReferrals: clone(managerApplications.filter((application) => application.created_by_id === userId)),
      permissions,
    };
  }

  if (role === UserRole.EMPLOYEE) {
    const referralApplications = allApplications.filter((application) => application.created_by_id === userId);
    const referralApplicantIds = new Set(referralApplications.map((application) => application.applicant.id));

    return {
      requisitions: [] as HiringRequisition[],
      jobs: clone(jobsDb.filter((job) => job.is_active)),
      applicants: clone(applicantsDb.filter((applicant) => applicant.referrer_employee_id === userId || referralApplicantIds.has(applicant.id))),
      applications: clone(referralApplications),
      myReferrals: clone(referralApplications),
      permissions,
    };
  }

  return {
    requisitions: [] as HiringRequisition[],
    jobs: [] as CareerJobOpening[],
    applicants: [] as CareerApplicant[],
    applications: [] as CareerJobApplication[],
    myReferrals: [] as CareerJobApplication[],
    permissions,
  };
};

const toWorkspace = (userId: number, role: UserRole): CareersWorkspaceData => {
  const scoped = scopeData(userId, role);
  return {
    roleLabel: roleLabel(role),
    subtitle: roleSubtitle(role),
    permissions: scoped.permissions,
    requisitions: scoped.requisitions,
    jobs: scoped.jobs,
    applicants: scoped.applicants,
    applications: scoped.applications,
    myReferrals: scoped.myReferrals,
    departments: clone(departmentsDb),
    skills: clone(skillsDb),
    pipeline: pipelineFrom(scoped.applications),
    metrics: metricsFrom(scoped.jobs, scoped.applications),
    analytics: analyticsFrom(scoped.jobs, scoped.applications),
  };
};

export const mockCareersService = {
  async getWorkspace(userId: number, role: UserRole): Promise<CareersWorkspaceData> {
    await wait();
    return toWorkspace(userId, role);
  },

  async createJobOpening(payload: CreateJobOpeningPayload): Promise<CareerJobOpening> {
    await wait();

    if (![UserRole.ADMIN, UserRole.HR, UserRole.MANAGER].includes(payload.created_by_role)) {
      throw new Error('You are not allowed to create job openings.');
    }

    const department = departmentsDb.find((item) => item.id === payload.department_id);
    if (!department) {
      throw new Error('Department was not found.');
    }

    const skills = payload.skills_required_ids
      .map((skillId) => skillsDb.find((skill) => skill.id === skillId))
      .filter((skill): skill is CareerSkill => Boolean(skill));

    const nowIso = new Date().toISOString();
    const opening: CareerJobOpening = {
      id: nextNumericId(jobsDb),
      slug: uniqueSlug(payload.title),
      title: payload.title.trim(),
      description: payload.description.trim(),
      location: payload.location.trim(),
      department,
      experience_level: payload.experience_level.trim(),
      work_type: payload.work_type,
      employment_type: payload.employment_type,
      skills_required: skills,
      qualifications: payload.qualifications.trim(),
      positions: payload.positions,
      is_active: true,
      created_at: nowIso,
      updated_at: nowIso,
      hiring_manager_id: payload.hiring_manager_id,
      hiring_manager_name: payload.hiring_manager_name,
    };

    jobsDb = [opening, ...jobsDb];
    return clone(opening);
  },

  async setJobActive(role: UserRole, userId: number, jobId: number, isActive: boolean): Promise<CareerJobOpening> {
    await wait();

    const target = jobsDb.find((job) => job.id === jobId);
    if (!target) {
      throw new Error('Job opening was not found.');
    }

    if (!canManageJob(role, userId, target)) {
      throw new Error('You are not allowed to update this role.');
    }

    target.is_active = isActive;
    target.updated_at = new Date().toISOString();

    applicationsDb = applicationsDb.map((application) => {
      const opening = typeof application.job_opening === 'string' ? null : application.job_opening;
      if (opening && opening.id === target.id) {
        return { ...application, job_opening: clone(target), job_opening_name: target.title, updated_at: new Date().toISOString() };
      }
      return application;
    });

    return clone(target);
  },

  async createCandidateApplication(payload: CreateCandidateApplicationPayload): Promise<CareerJobApplication> {
    await wait();

    const opening = jobsDb.find((job) => job.id === payload.job_opening_id);
    if (!opening) {
      throw new Error('Selected job opening was not found.');
    }

    if (!opening.is_active) {
      throw new Error('Selected role is closed. Please choose an active role.');
    }

    const existingApplicant = applicantsDb.find((applicant) => applicant.email.toLowerCase() === payload.applicant_email.trim().toLowerCase());

    const applicant: CareerApplicant =
      existingApplicant ||
      {
        id: nextNumericId(applicantsDb),
        name: payload.applicant_name.trim(),
        email: payload.applicant_email.trim().toLowerCase(),
        city: payload.applicant_city.trim(),
        contact: payload.applicant_contact.trim(),
        notes: payload.notes?.trim() || '',
        years_experience: payload.years_experience,
        current_role: payload.current_role.trim(),
        source: payload.source,
        created_at: new Date().toISOString(),
        referrer_employee_id: payload.referrer_employee_id ?? null,
      };

    if (!existingApplicant) {
      applicantsDb = [applicant, ...applicantsDb];
    }

    const duplicate = applicationsDb.some((application) => {
      const value = application.job_opening;
      const jobId = typeof value === 'string' ? jobsDb.find((job) => job.slug === value)?.id : value.id;
      return jobId === opening.id && application.applicant.id === applicant.id && application.status !== 'rejected';
    });

    if (duplicate) {
      throw new Error('This applicant already has an active application for the selected role.');
    }

    const nowIso = new Date().toISOString();
    const application: CareerJobApplication = {
      id: nextNumericId(applicationsDb),
      job_opening: clone(opening),
      job_opening_name: opening.title,
      applicant: clone(applicant),
      resume: payload.resume?.trim() || '/mock-resumes/new-candidate.pdf',
      cover_letter: payload.cover_letter?.trim() || 'Submitted via careers workspace.',
      applied_at: nowIso,
      status: 'new',
      updated_at: nowIso,
      notes: payload.notes?.trim() || '',
      test_score: null,
      interview_date: null,
      created_by_id: payload.created_by_id,
      created_by_name: payload.created_by_name,
    };

    applicationsDb = [application, ...applicationsDb];
    return clone(application);
  },

  async updateApplicationStatus(
    role: UserRole,
    userId: number,
    applicationId: number,
    nextStatus: ApplicationStatus,
    note?: string
  ): Promise<CareerJobApplication> {
    await wait();

    if (![UserRole.ADMIN, UserRole.HR, UserRole.MANAGER].includes(role)) {
      throw new Error('You are not allowed to update application stage.');
    }

    const target = applicationsDb.find((application) => application.id === applicationId);
    if (!target) {
      throw new Error('Application not found.');
    }

    const openingRef = target.job_opening;
    const currentJob =
      typeof openingRef === 'string'
        ? jobsDb.find((job) => job.slug === openingRef)
        : jobsDb.find((job) => job.id === openingRef.id);

    if (!currentJob) {
      throw new Error('Application is linked to an invalid role.');
    }

    if (role === UserRole.MANAGER && currentJob.hiring_manager_id !== userId) {
      throw new Error('Managers can only update applications for their own roles.');
    }

    const allowed = statusTransitions[target.status] || [];
    if (!allowed.includes(nextStatus)) {
      throw new Error(`Cannot move application from ${displayStatusLabel[target.status]} to ${displayStatusLabel[nextStatus]}.`);
    }

    target.status = nextStatus;
    target.updated_at = new Date().toISOString();

    if (note && note.trim()) {
      target.notes = note.trim();
    }

    if (nextStatus === 'interviewed' && !target.interview_date) {
      target.interview_date = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    }

    if (nextStatus === 'offered' && target.test_score === null) {
      target.test_score = 85;
    }

    return clone(normalizeApplicationReferences(target));
  },

  async updateRequisitionStatus(
    role: UserRole,
    requisitionId: number,
    nextStatus: RequisitionStatus,
    approverName?: string
  ): Promise<HiringRequisition> {
    await wait();

    if (![UserRole.ADMIN, UserRole.HR].includes(role)) {
      throw new Error('Only HR and Super Admin can update requisition status.');
    }

    const target = requisitionsDb.find((requisition) => requisition.id === requisitionId);
    if (!target) {
      throw new Error('Requisition not found.');
    }

    target.status = nextStatus;

    if (nextStatus === 'pending-hr' && approverName) {
      target.approved_by_los = approverName;
      target.approved_by_los_at = new Date().toISOString();
      target.notes = `${target.notes} \n\nLine of Service approved by ${approverName}.`;
    }

    if (nextStatus === 'approved') {
      target.notes = `${target.notes} \n\nHR approval granted for role activation.`;
    }

    return clone(target);
  },

  async generateJobDescription(
    requisitionId: number,
    roleTitle: string,
    department: string,
    experienceLevel: string
  ): Promise<{ description: string }> {
    await wait(600);

    // AI-generated job description simulation
    const jdTemplate = `We are seeking a talented ${roleTitle} to join our ${department} team. This role requires ${experienceLevel} of experience and will involve driving key initiatives, collaborating with cross-functional teams, and delivering high-impact results.\n\nKey Responsibilities:\n• Lead technical design and implementation of scalable solutions\n• Collaborate with product managers and designers to deliver features\n• Mentor junior team members and contribute to team growth\n• Participate in code reviews and maintain engineering standards\n\nRequired Qualifications:\n• ${experienceLevel} of professional experience in ${department}\n• Strong technical skills and problem-solving abilities\n• Excellent communication and collaboration skills\n• Proven track record of delivering high-quality work`;

    const requisition = requisitionsDb.find((r) => r.id === requisitionId);
    if (requisition) {
      requisition.ai_job_description = jdTemplate;
    }

    return { description: jdTemplate };
  },

  async scheduleInterview(
    applicationId: number,
    stage: InterviewStage,
    interviewerName: string,
    scheduledAt: string,
    durationMinutes: number,
    interviewerNotes?: string
  ): Promise<{ message: string; calendarInvite: string }> {
    await wait();

    // Simulate creating calendar invite and storing in Drive
    const calendarInvite = `https://calendar.google.com/event?action=TEMPLATE&text=Interview+${stage}&dates=${scheduledAt}`;

    const application = applicationsDb.find((item) => item.id === applicationId);
    if (application) {
      application.interview_date = scheduledAt;
      application.updated_at = new Date().toISOString();
      application.status = 'interviewed';
      application.notes = interviewerNotes?.trim()
        ? `${application.notes}\nInterviewer notes: ${interviewerNotes.trim()}`
        : application.notes;

      const applicant = applicantsDb.find((item) => item.id === application.applicant.id);
      if (applicant) {
        if (!applicant.interviews) applicant.interviews = [];
        applicant.interviews.push({
          id: Math.floor(Math.random() * 100000),
          stage,
          interviewer_name: interviewerName,
          scheduled_at: scheduledAt,
          duration_minutes: durationMinutes,
          feedback: interviewerNotes?.trim() || 'Interview scheduled. Feedback pending.',
          rating: 0,
          status: 'scheduled',
        });

        if (!applicant.communications) applicant.communications = [];
        applicant.communications.push({
          id: Math.floor(Math.random() * 100000),
          type: 'meeting',
          subject: `${stage} interview scheduled`,
          message: `Interview with ${interviewerName} scheduled for ${scheduledAt}.`,
          sent_by: 'System',
          sent_at: new Date().toISOString(),
        });
      }
    }

    return {
      message: `Interview scheduled successfully. Calendar invite sent to hr@telerelation.com and candidate.`,
      calendarInvite,
    };
  },

  async getHiringAnalytics(): Promise<{
    timeToHireDays: number;
    funnelConversion: { stage: string; count: number; conversionRate: number }[];
  }> {
    await wait();

    return {
      timeToHireDays: 42,
      funnelConversion: [
        { stage: 'Applied', count: 156, conversionRate: 100 },
        { stage: 'In Review', count: 89, conversionRate: 57 },
        { stage: 'Shortlisted', count: 34, conversionRate: 22 },
        { stage: 'Interviewed', count: 18, conversionRate: 12 },
        { stage: 'Offered', count: 8, conversionRate: 5 },
      ],
    };
  },

  async createRequisition(payload: {
    requested_by_id: number;
    requested_by: string;
    requested_by_type: 'manager' | 'hr' | 'client';
    role_title: string;
    department: string;
    line_of_service: LineOfService;
    budget_range: string;
    open_positions: number;
    priority: 'Normal' | 'High' | 'Critical';
    target_start_date: string;
    notes: string;
  }): Promise<HiringRequisition> {
    await wait();

    const newRequisition: HiringRequisition = {
      id: nextNumericId(requisitionsDb),
      requested_by_id: payload.requested_by_id,
      requested_by: payload.requested_by,
      requested_by_type: payload.requested_by_type,
      role_title: payload.role_title.trim(),
      department: payload.department,
      line_of_service: payload.line_of_service,
      budget_range: payload.budget_range,
      open_positions: payload.open_positions,
      priority: payload.priority,
      status: 'pending-los-approval',
      requested_at: new Date().toISOString(),
      target_start_date: payload.target_start_date,
      notes: payload.notes.trim(),
    };

    requisitionsDb = [newRequisition, ...requisitionsDb];
    return clone(newRequisition);
  },

  async scoutCandidates(query: string, minExperience: number): Promise<{
    candidates: Array<{
      name: string;
      email: string;
      city: string;
      linkedin_url: string;
      years_experience: number;
      current_role: string;
      ai_score: number;
      skills: string[];
    }>;
  }> {
    await wait(800);

    // Simulate Unipile API search
    const mockCandidates = [
      {
        name: 'Zain Malik',
        email: 'zain.malik@linkedin.com',
        city: 'Lahore',
        linkedin_url: 'https://linkedin.com/in/zainmalik',
        years_experience: 6,
        current_role: 'Senior Full Stack Engineer',
        ai_score: 92,
        skills: ['React', 'Node.js', 'TypeScript', 'System Design'],
      },
      {
        name: 'Fatima Hassan',
        email: 'fatima.h@linkedin.com',
        city: 'Karachi',
        linkedin_url: 'https://linkedin.com/in/fatimahassan',
        years_experience: 4,
        current_role: 'Frontend Developer',
        ai_score: 85,
        skills: ['React', 'TypeScript', 'UI/UX', 'Figma'],
      },
      {
        name: 'Ahmed Khan',
        email: 'ahmed.khan@linkedin.com',
        city: 'Islamabad',
        linkedin_url: 'https://linkedin.com/in/ahmedkhan',
        years_experience: 7,
        current_role: 'Tech Lead',
        ai_score: 88,
        skills: ['React', 'Node.js', 'AWS', 'Team Leadership'],
      },
    ].filter(c => c.years_experience >= minExperience);

    return { candidates: mockCandidates };
  },

  async generateLinkedInOutreach(candidateName: string, roleTitle: string, companyName: string): Promise<{ message: string }> {
    await wait(400);

    const message = `Hi ${candidateName},\n\nI came across your profile and was impressed by your experience. We're currently hiring for a ${roleTitle} role at ${companyName}, and I think you'd be a great fit.\n\nThe role involves working with modern tech stacks and collaborating with talented teams on impactful projects. I'd love to share more details if you're interested.\n\nWould you be open to a quick chat?\n\nBest regards,\nHR Team @ ${companyName}`;

    return { message };
  },

  async getCandidateProfile(applicantId: number): Promise<CareerApplicant | null> {
    await wait();

    const applicant = applicantsDb.find(a => a.id === applicantId);
    if (!applicant) return null;

    // Enrich with additional data
    const enriched: CareerApplicant = {
      ...applicant,
      work_experience: applicant.work_experience || [
        { company: 'Tech Solutions Ltd', role: applicant.current_role, duration: '2020 - Present' },
        { company: 'Digital Innovations', role: 'Software Engineer', duration: '2018 - 2020' },
      ],
      communications: applicant.communications || [
        {
          id: 1,
          type: 'linkedin',
          subject: 'Initial Outreach',
          message: 'Initial LinkedIn connection and role introduction',
          sent_by: 'Hira Malik',
          sent_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ],
      interviews: applicant.interviews || [],
      tags: applicant.tags || ['strong-technical', 'good-culture-fit'],
      ai_score: applicant.ai_score || Math.floor(Math.random() * 20) + 80,
    };

    return clone(enriched);
  },

  async addCandidateCommunication(
    applicantId: number,
    type: 'email' | 'linkedin' | 'call' | 'meeting',
    subject: string,
    message: string,
    sentBy: string
  ): Promise<{ success: boolean }> {
    await wait();

    const applicant = applicantsDb.find(a => a.id === applicantId);
    if (!applicant) throw new Error('Applicant not found');

    const communication: CandidateCommunication = {
      id: Math.floor(Math.random() * 10000),
      type,
      subject,
      message,
      sent_by: sentBy,
      sent_at: new Date().toISOString(),
    };

    if (!applicant.communications) {
      applicant.communications = [];
    }
    applicant.communications.push(communication);

    return { success: true };
  },

  async getClientHiringRequests(userRole: UserRole): Promise<ClientHiringRequest[]> {
    await wait();

    if (userRole === UserRole.CLIENT) {
      // Clients only see their own requests - mock returns sample
      return clientRequestsDb.slice(0, 2);
    }

    // HR and Admin see all requests
    if ([UserRole.HR, UserRole.ADMIN].includes(userRole)) {
      return clone(clientRequestsDb);
    }

    return [];
  },

  async submitClientHiringRequest(
    clientId: number,
    clientName: string,
    roleTitle: string,
    department: string,
    positionsNeeded: number,
    budgetCode: string,
    urgency: 'Low' | 'Normal' | 'High' | 'Critical',
    specialRequirements: string
  ): Promise<ClientHiringRequest> {
    await wait();

    const request: ClientHiringRequest = {
      id: Math.max(...clientRequestsDb.map(r => r.id), 0) + 1,
      client_id: clientId,
      client_name: clientName,
      role_title: roleTitle,
      department,
      positions_needed: positionsNeeded,
      budget_code: budgetCode,
      urgency,
      special_requirements: specialRequirements,
      status: 'pending',
      requested_at: new Date().toISOString(),
    };

    clientRequestsDb.push(request);
    return clone(request);
  },

  async approveClientHiringRequest(
    requestId: number,
    approverName: string,
    lineOfService: LineOfService = 'TRDev'
  ): Promise<HiringRequisition> {
    await wait();

    const request = clientRequestsDb.find(r => r.id === requestId);
    if (!request) throw new Error('Client request not found');

    // Create internal requisition from approved client request
    const requisition: HiringRequisition = {
      id: Math.max(...requisitionsDb.map(r => r.id), 0) + 1,
      role_title: request.role_title,
      department: request.department,
      line_of_service: lineOfService,
      budget_range: request.budget_code,
      open_positions: request.positions_needed,
      priority: request.urgency as 'Normal' | 'High' | 'Critical',
      status: 'pending-los-approval',
      requested_by: request.client_name,
      requested_by_id: request.client_id,
      requested_by_type: 'client',
      requested_at: new Date().toISOString(),
      target_start_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      notes: `Client Request #${requestId}: ${request.special_requirements}`,
    };

    requisitionsDb.push(requisition);

    // Update client request status
    request.status = 'requisition_created';
    request.reviewed_at = new Date().toISOString();
    request.reviewed_by = approverName;
    request.requisition_id = requisition.id;

    return clone(requisition);
  },

  async rejectClientHiringRequest(
    requestId: number,
    approverName: string,
    reason: string
  ): Promise<{ success: boolean }> {
    await wait();

    const request = clientRequestsDb.find(r => r.id === requestId);
    if (!request) throw new Error('Client request not found');

    request.status = 'rejected';
    request.reviewed_at = new Date().toISOString();
    request.reviewed_by = approverName;
    request.rejection_reason = reason;

    return { success: true };
  },
};
