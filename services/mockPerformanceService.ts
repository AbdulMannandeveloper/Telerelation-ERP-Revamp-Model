import { UserRole } from '../types';

export type ReviewerType = 'SELF' | 'MANAGER' | 'PEER' | 'CLIENT';
export type ResponseStatus = 'DRAFT' | 'SUBMITTED';

export interface EmployeeSummary {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  designation: string;
  email: string;
  photo?: string;
}

export interface ClientAccountSummary {
  id: number;
  name: string;
  email: string;
}

export interface TemplateQuestion {
  id: number;
  question_text: string;
  weightage: number;
  options: {
    '1': string;
    '2': string;
    '3': string;
    '4': string;
    '5': string;
  };
}

export interface AppraisalTemplate {
  id: number;
  name: string;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  questions: TemplateQuestion[];
}

export interface AppraisalCycle {
  id: number;
  name: string;
  description: string;
  form_opens: string;
  deadline: string;
  is_active: boolean;
  locked: boolean;
  enable_self_review: boolean;
  enable_manager_review: boolean;
  enable_peer_review: boolean;
  enable_client_review: boolean;
  self_review_weightage: number;
  manager_review_weightage: number;
  peer_review_weightage: number;
  client_review_weightage: number;
  participants: EmployeeSummary[];
  participant_client_map: Record<number, number>;
  self_review_template: AppraisalTemplate | null;
  manager_review_template: AppraisalTemplate | null;
  peer_review_template: AppraisalTemplate | null;
  client_review_template: AppraisalTemplate | null;
  created_at: string;
  updated_at: string;
}

export interface QuestionResponse {
  question_id: number;
  question_text: string;
  question_weightage: number;
  question_options: {
    '1': string;
    '2': string;
    '3': string;
    '4': string;
    '5': string;
  };
  rating: number;
  comment: string;
}

export interface AppraisalResponse {
  id: number;
  cycle: {
    id: number;
    name: string;
    description: string;
    form_opens: string;
    deadline: string;
    is_active: boolean;
  };
  employee: EmployeeSummary;
  reviewer_type: ReviewerType;
  reviewer_user?: number;
  reviewer_client?: number;
  status: ResponseStatus;
  submitted_at?: string;
  created_at: string;
  updated_at: string;
  question_responses: QuestionResponse[];
}

export interface PeerCycleOverview {
  cycle: AppraisalCycle;
  pendingEmployees: EmployeeSummary[];
  completedEmployees: EmployeeSummary[];
}

export interface CycleEmployeeOverview {
  cycle: AppraisalCycle;
  pendingEmployees: EmployeeSummary[];
  completedEmployees: EmployeeSummary[];
}

export interface EmployeeAppraisalWorkspace {
  selfReviewCycles: AppraisalCycle[];
  peerReviewCycles: PeerCycleOverview[];
  peerRequestedCycles: CycleEmployeeOverview[];
  requestablePeerCycles: AppraisalCycle[];
  responses: AppraisalResponse[];
}

export interface ManagerAppraisalWorkspace {
  managerCycles: CycleEmployeeOverview[];
  selfReviewCycles: AppraisalCycle[];
  managerResponses: AppraisalResponse[];
  selfResponses: AppraisalResponse[];
}

export interface ClientAppraisalWorkspace {
  clientCycles: CycleEmployeeOverview[];
  responses: AppraisalResponse[];
}

export interface AdminAppraisalWorkspace {
  employees: EmployeeSummary[];
  clients: ClientAccountSummary[];
  templates: AppraisalTemplate[];
  cycles: AppraisalCycle[];
  responseRecords: AppraisalResponse[];
}

export interface AdminFinalScoresEntry {
  cycle: {
    id: number;
    name: string;
    description: string;
    deadline: string;
    is_active: boolean;
  };
  employee: EmployeeSummary;
  selfScore: number | null;
  managerScore: number | null;
  peerScore: number | null;
  clientScore: number | null;
  finalScore: number;
  reviewsCompleted: {
    self: boolean;
    manager: boolean;
    peer: boolean;
    client: boolean;
  };
}

export interface ReviewComposerContext {
  cycle: AppraisalCycle;
  employee: EmployeeSummary;
  reviewerType: ReviewerType;
  template: AppraisalTemplate;
  existingResponse: AppraisalResponse | null;
  isDeadlinePassed: boolean;
}

export interface UpsertReviewPayload {
  cycle_id: number;
  employee_id: number;
  reviewer_type: ReviewerType;
  question_responses: {
    question_id: number;
    rating: number;
    comment?: string;
  }[];
  status?: ResponseStatus;
}

export interface CreateTemplateQuestionInput {
  question_text: string;
  weightage: number;
  options?: TemplateQuestion['options'];
}

export interface CreateCyclePayload {
  name: string;
  description?: string;
  form_opens: string;
  deadline: string;
  is_active?: boolean;
  enable_self_review: boolean;
  enable_manager_review: boolean;
  enable_peer_review: boolean;
  enable_client_review: boolean;
  self_review_weightage: number;
  manager_review_weightage: number;
  peer_review_weightage: number;
  client_review_weightage: number;
  self_review_template_id?: number | null;
  manager_review_template_id?: number | null;
  peer_review_template_id?: number | null;
  client_review_template_id?: number | null;
  participant_ids: number[];
  participant_client_map: Record<number, number>;
}

const wait = (ms = 160) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const ratingOptions = {
  '1': 'Needs significant improvement',
  '2': 'Developing',
  '3': 'Meets expectations',
  '4': 'Strong',
  '5': 'Outstanding',
} as const;

const employeesDb: EmployeeSummary[] = [
  {
    id: 101,
    first_name: 'Muhammad',
    last_name: 'Asnan',
    full_name: 'Muhammad Asnan',
    designation: 'Frontend Engineer',
    email: 'asnan@telerelation.com',
  },
  {
    id: 102,
    first_name: 'Areeb',
    last_name: 'Hassan',
    full_name: 'Areeb Hassan',
    designation: 'Engineering Manager',
    email: 'areeb@telerelation.com',
  },
  {
    id: 103,
    first_name: 'Sarah',
    last_name: 'Khan',
    full_name: 'Sarah Khan',
    designation: 'Product Designer',
    email: 'sarah.khan@telerelation.com',
  },
  {
    id: 104,
    first_name: 'Bilal',
    last_name: 'Ahmed',
    full_name: 'Bilal Ahmed',
    designation: 'Backend Engineer',
    email: 'bilal@telerelation.com',
  },
  {
    id: 105,
    first_name: 'Zain',
    last_name: 'Ali',
    full_name: 'Zain Ali',
    designation: 'QA Engineer',
    email: 'zain.ali@telerelation.com',
  },
  {
    id: 106,
    first_name: 'Emma',
    last_name: 'Collins',
    full_name: 'Emma Collins',
    designation: 'HR Operations Specialist',
    email: 'emma.collins@telerelation.com',
  },
  {
    id: 108,
    first_name: 'Omar',
    last_name: 'Siddiqui',
    full_name: 'Omar Siddiqui',
    designation: 'Data Analyst',
    email: 'omar@telerelation.com',
  },
];

const clientsDb: ClientAccountSummary[] = [
  {
    id: 1201,
    name: 'Acme Corp',
    email: 'ops@acmecorp.com',
  },
  {
    id: 1202,
    name: 'Global Bank',
    email: 'delivery@globalbank.com',
  },
  {
    id: 1203,
    name: 'Northwind Retail',
    email: 'engagement@northwindretail.com',
  },
];

const byEmployeeId = new Map<number, EmployeeSummary>(employeesDb.map((employee) => [employee.id, employee]));

const managerTeamMap: Record<number, number[]> = {
  102: [101, 103, 104, 105],
  900: [101, 102, 103, 104, 105, 106, 108],
};

const clientAssignmentMap: Record<number, number[]> = {
  1201: [101, 103, 104],
  1202: [102, 106],
  1203: [105, 108],
};

let peerNominationsDb = [
  { cycle_id: 701, reviewer_id: 101, reviewee_id: 103 },
  { cycle_id: 701, reviewer_id: 101, reviewee_id: 104 },
  { cycle_id: 701, reviewer_id: 103, reviewee_id: 101 },
  { cycle_id: 701, reviewer_id: 104, reviewee_id: 101 },
  { cycle_id: 701, reviewer_id: 105, reviewee_id: 103 },
];

const templatesDb: AppraisalTemplate[] = [
  {
    id: 201,
    name: 'Self Reflection Template',
    description: 'Employee self evaluation across goals, ownership, and growth areas.',
    is_active: true,
    created_at: '2026-01-02T09:00:00Z',
    updated_at: '2026-01-20T10:00:00Z',
    questions: [
      { id: 9001, question_text: 'How well did you deliver agreed outcomes this cycle?', weightage: 30, options: { ...ratingOptions } },
      { id: 9002, question_text: 'How effectively did you collaborate with cross-functional teams?', weightage: 25, options: { ...ratingOptions } },
      { id: 9003, question_text: 'How proactive were you in solving blockers and risks?', weightage: 20, options: { ...ratingOptions } },
      { id: 9004, question_text: 'How well did you progress on your development goals?', weightage: 25, options: { ...ratingOptions } },
    ],
  },
  {
    id: 202,
    name: 'Manager Review Template',
    description: 'Manager calibration on delivery quality, reliability, and growth readiness.',
    is_active: true,
    created_at: '2026-01-03T09:00:00Z',
    updated_at: '2026-01-20T10:00:00Z',
    questions: [
      { id: 9101, question_text: 'Rate quality and consistency of delivered work.', weightage: 35, options: { ...ratingOptions } },
      { id: 9102, question_text: 'Rate accountability and ownership in execution.', weightage: 25, options: { ...ratingOptions } },
      { id: 9103, question_text: 'Rate communication with team and stakeholders.', weightage: 20, options: { ...ratingOptions } },
      { id: 9104, question_text: 'Rate readiness for next-level responsibilities.', weightage: 20, options: { ...ratingOptions } },
    ],
  },
  {
    id: 203,
    name: 'Peer Feedback Template',
    description: 'Peer perspective on collaboration, communication, and reliability.',
    is_active: true,
    created_at: '2026-01-03T10:00:00Z',
    updated_at: '2026-01-20T10:00:00Z',
    questions: [
      { id: 9201, question_text: 'How dependable is this person for shared work?', weightage: 30, options: { ...ratingOptions } },
      { id: 9202, question_text: 'How clear and effective is communication?', weightage: 25, options: { ...ratingOptions } },
      { id: 9203, question_text: 'How constructive is collaboration behavior?', weightage: 20, options: { ...ratingOptions } },
      { id: 9204, question_text: 'How well do they support team outcomes?', weightage: 25, options: { ...ratingOptions } },
    ],
  },
  {
    id: 204,
    name: 'Client Feedback Template',
    description: 'Client-facing review on delivery quality and partnership strength.',
    is_active: true,
    created_at: '2026-01-04T09:00:00Z',
    updated_at: '2026-01-20T10:00:00Z',
    questions: [
      { id: 9301, question_text: 'How well did this person deliver against expectations?', weightage: 35, options: { ...ratingOptions } },
      { id: 9302, question_text: 'How effective was communication and responsiveness?', weightage: 30, options: { ...ratingOptions } },
      { id: 9303, question_text: 'How strong was solution quality and professionalism?', weightage: 35, options: { ...ratingOptions } },
    ],
  },
];

const templateById = (id: number | null): AppraisalTemplate | null => {
  if (!id) return null;
  return templatesDb.find((template) => template.id === id) ?? null;
};

const cyclesDb: AppraisalCycle[] = [
  {
    id: 701,
    name: 'Q1 2026 Mid-Year Check-In',
    description: 'Primary appraisal cycle for delivery and development calibration.',
    form_opens: '2026-02-05T00:00:00Z',
    deadline: '2026-03-20T23:59:00Z',
    is_active: true,
    locked: false,
    enable_self_review: true,
    enable_manager_review: true,
    enable_peer_review: true,
    enable_client_review: true,
    self_review_weightage: 25,
    manager_review_weightage: 40,
    peer_review_weightage: 20,
    client_review_weightage: 15,
    participants: [101, 102, 103, 104, 105, 106, 108]
      .map((id) => byEmployeeId.get(id))
      .filter((employee): employee is EmployeeSummary => !!employee),
    participant_client_map: {
      101: 1201,
      102: 1202,
      103: 1201,
      104: 1201,
      105: 1203,
      106: 1202,
      108: 1203,
    },
    self_review_template: templateById(201),
    manager_review_template: templateById(202),
    peer_review_template: templateById(203),
    client_review_template: templateById(204),
    created_at: '2026-01-01T09:00:00Z',
    updated_at: '2026-02-02T09:00:00Z',
  },
  {
    id: 702,
    name: 'Q4 2025 Annual Review',
    description: 'Completed annual cycle retained for reference and response history.',
    form_opens: '2025-11-15T00:00:00Z',
    deadline: '2025-12-20T23:59:00Z',
    is_active: false,
    locked: true,
    enable_self_review: true,
    enable_manager_review: true,
    enable_peer_review: false,
    enable_client_review: true,
    self_review_weightage: 30,
    manager_review_weightage: 50,
    peer_review_weightage: 0,
    client_review_weightage: 20,
    participants: [101, 102, 103, 104, 105]
      .map((id) => byEmployeeId.get(id))
      .filter((employee): employee is EmployeeSummary => !!employee),
    participant_client_map: {
      101: 1201,
      102: 1202,
      103: 1201,
      104: 1201,
      105: 1203,
    },
    self_review_template: templateById(201),
    manager_review_template: templateById(202),
    peer_review_template: null,
    client_review_template: templateById(204),
    created_at: '2025-10-25T09:00:00Z',
    updated_at: '2025-12-22T09:00:00Z',
  },
];

let responseIdSeed = 9900;

const buildQuestionResponses = (
  template: AppraisalTemplate,
  ratings: number[],
  commentPrefix: string
): QuestionResponse[] => {
  return template.questions.map((question, index) => ({
    question_id: question.id,
    question_text: question.question_text,
    question_weightage: question.weightage,
    question_options: { ...question.options },
    rating: ratings[index] ?? 3,
    comment: `${commentPrefix} (${question.weightage}% weight)`,
  }));
};

let responsesDb: AppraisalResponse[] = [
  {
    id: 9501,
    cycle: {
      id: 701,
      name: 'Q1 2026 Mid-Year Check-In',
      description: 'Primary appraisal cycle for delivery and development calibration.',
      form_opens: '2026-02-05T00:00:00Z',
      deadline: '2026-03-20T23:59:00Z',
      is_active: true,
    },
    employee: clone(byEmployeeId.get(101) as EmployeeSummary),
    reviewer_type: 'SELF',
    reviewer_user: 101,
    status: 'SUBMITTED',
    submitted_at: '2026-02-15T11:30:00Z',
    created_at: '2026-02-14T10:00:00Z',
    updated_at: '2026-02-15T11:30:00Z',
    question_responses: buildQuestionResponses(templateById(201) as AppraisalTemplate, [4, 4, 5, 4], 'Strong ownership and steady growth'),
  },
  {
    id: 9502,
    cycle: {
      id: 701,
      name: 'Q1 2026 Mid-Year Check-In',
      description: 'Primary appraisal cycle for delivery and development calibration.',
      form_opens: '2026-02-05T00:00:00Z',
      deadline: '2026-03-20T23:59:00Z',
      is_active: true,
    },
    employee: clone(byEmployeeId.get(103) as EmployeeSummary),
    reviewer_type: 'SELF',
    reviewer_user: 103,
    status: 'DRAFT',
    created_at: '2026-02-18T09:15:00Z',
    updated_at: '2026-02-20T07:45:00Z',
    question_responses: buildQuestionResponses(templateById(201) as AppraisalTemplate, [3, 4, 3, 0], 'Draft in progress'),
  },
  {
    id: 9503,
    cycle: {
      id: 701,
      name: 'Q1 2026 Mid-Year Check-In',
      description: 'Primary appraisal cycle for delivery and development calibration.',
      form_opens: '2026-02-05T00:00:00Z',
      deadline: '2026-03-20T23:59:00Z',
      is_active: true,
    },
    employee: clone(byEmployeeId.get(103) as EmployeeSummary),
    reviewer_type: 'PEER',
    reviewer_user: 101,
    status: 'SUBMITTED',
    submitted_at: '2026-02-17T13:40:00Z',
    created_at: '2026-02-17T12:00:00Z',
    updated_at: '2026-02-17T13:40:00Z',
    question_responses: buildQuestionResponses(templateById(203) as AppraisalTemplate, [4, 4, 5, 4], 'Helpful and collaborative partner'),
  },
  {
    id: 9504,
    cycle: {
      id: 701,
      name: 'Q1 2026 Mid-Year Check-In',
      description: 'Primary appraisal cycle for delivery and development calibration.',
      form_opens: '2026-02-05T00:00:00Z',
      deadline: '2026-03-20T23:59:00Z',
      is_active: true,
    },
    employee: clone(byEmployeeId.get(101) as EmployeeSummary),
    reviewer_type: 'MANAGER',
    reviewer_user: 102,
    status: 'SUBMITTED',
    submitted_at: '2026-02-19T14:20:00Z',
    created_at: '2026-02-19T11:05:00Z',
    updated_at: '2026-02-19T14:20:00Z',
    question_responses: buildQuestionResponses(templateById(202) as AppraisalTemplate, [4, 5, 4, 4], 'Consistent delivery and ownership'),
  },
  {
    id: 9505,
    cycle: {
      id: 701,
      name: 'Q1 2026 Mid-Year Check-In',
      description: 'Primary appraisal cycle for delivery and development calibration.',
      form_opens: '2026-02-05T00:00:00Z',
      deadline: '2026-03-20T23:59:00Z',
      is_active: true,
    },
    employee: clone(byEmployeeId.get(104) as EmployeeSummary),
    reviewer_type: 'MANAGER',
    reviewer_user: 102,
    status: 'SUBMITTED',
    submitted_at: '2026-02-18T10:30:00Z',
    created_at: '2026-02-18T09:30:00Z',
    updated_at: '2026-02-18T10:30:00Z',
    question_responses: buildQuestionResponses(templateById(202) as AppraisalTemplate, [4, 4, 3, 4], 'Reliable backend contribution'),
  },
  {
    id: 9506,
    cycle: {
      id: 701,
      name: 'Q1 2026 Mid-Year Check-In',
      description: 'Primary appraisal cycle for delivery and development calibration.',
      form_opens: '2026-02-05T00:00:00Z',
      deadline: '2026-03-20T23:59:00Z',
      is_active: true,
    },
    employee: clone(byEmployeeId.get(101) as EmployeeSummary),
    reviewer_type: 'CLIENT',
    reviewer_client: 1201,
    status: 'SUBMITTED',
    submitted_at: '2026-02-21T08:20:00Z',
    created_at: '2026-02-21T07:50:00Z',
    updated_at: '2026-02-21T08:20:00Z',
    question_responses: buildQuestionResponses(templateById(204) as AppraisalTemplate, [5, 4, 5], 'Excellent delivery and communication'),
  },
  {
    id: 9507,
    cycle: {
      id: 701,
      name: 'Q1 2026 Mid-Year Check-In',
      description: 'Primary appraisal cycle for delivery and development calibration.',
      form_opens: '2026-02-05T00:00:00Z',
      deadline: '2026-03-20T23:59:00Z',
      is_active: true,
    },
    employee: clone(byEmployeeId.get(102) as EmployeeSummary),
    reviewer_type: 'SELF',
    reviewer_user: 102,
    status: 'SUBMITTED',
    submitted_at: '2026-02-16T12:00:00Z',
    created_at: '2026-02-16T10:10:00Z',
    updated_at: '2026-02-16T12:00:00Z',
    question_responses: buildQuestionResponses(templateById(201) as AppraisalTemplate, [4, 4, 4, 4], 'Focused on team outcomes and coaching'),
  },
  // Manager reviews for more employees (needed for client queue to populate)
  {
    id: 9508,
    cycle: {
      id: 701,
      name: 'Q1 2026 Mid-Year Check-In',
      description: 'Primary appraisal cycle for delivery and development calibration.',
      form_opens: '2026-02-05T00:00:00Z',
      deadline: '2026-03-20T23:59:00Z',
      is_active: true,
    },
    employee: clone(byEmployeeId.get(103) as EmployeeSummary),
    reviewer_type: 'MANAGER',
    reviewer_user: 102,
    status: 'SUBMITTED',
    submitted_at: '2026-02-20T09:00:00Z',
    created_at: '2026-02-19T11:05:00Z',
    updated_at: '2026-02-20T09:00:00Z',
    question_responses: buildQuestionResponses(templateById(202) as AppraisalTemplate, [3, 4, 4, 3], 'Good technical skills with communication opportunities'),
  },
  {
    id: 9509,
    cycle: {
      id: 701,
      name: 'Q1 2026 Mid-Year Check-In',
      description: 'Primary appraisal cycle for delivery and development calibration.',
      form_opens: '2026-02-05T00:00:00Z',
      deadline: '2026-03-20T23:59:00Z',
      is_active: true,
    },
    employee: clone(byEmployeeId.get(102) as EmployeeSummary),
    reviewer_type: 'MANAGER',
    reviewer_user: 102,
    status: 'SUBMITTED',
    submitted_at: '2026-02-21T10:15:00Z',
    created_at: '2026-02-20T14:00:00Z',
    updated_at: '2026-02-21T10:15:00Z',
    question_responses: buildQuestionResponses(templateById(202) as AppraisalTemplate, [4, 4, 5, 4], 'Strong leadership and mentoring abilities'),
  },
  // Pending client reviews - these should show in the client queue
  {
    id: 9510,
    cycle: {
      id: 701,
      name: 'Q1 2026 Mid-Year Check-In',
      description: 'Primary appraisal cycle for delivery and development calibration.',
      form_opens: '2026-02-05T00:00:00Z',
      deadline: '2026-03-20T23:59:00Z',
      is_active: true,
    },
    employee: clone(byEmployeeId.get(104) as EmployeeSummary),
    reviewer_type: 'CLIENT',
    reviewer_client: 1201,
    status: 'SUBMITTED',
    submitted_at: '2026-02-22T13:45:00Z',
    created_at: '2026-02-22T13:00:00Z',
    updated_at: '2026-02-22T13:45:00Z',
    question_responses: buildQuestionResponses(templateById(204) as AppraisalTemplate, [4, 5, 4], 'Excellent responsiveness and problem-solving'),
  },
  {
    id: 9511,
    cycle: {
      id: 701,
      name: 'Q1 2026 Mid-Year Check-In',
      description: 'Primary appraisal cycle for delivery and development calibration.',
      form_opens: '2026-02-05T00:00:00Z',
      deadline: '2026-03-20T23:59:00Z',
      is_active: true,
    },
    employee: clone(byEmployeeId.get(105) as EmployeeSummary),
    reviewer_type: 'CLIENT',
    reviewer_client: 1203,
    status: 'SUBMITTED',
    submitted_at: '2026-02-20T15:20:00Z',
    created_at: '2026-02-20T14:30:00Z',
    updated_at: '2026-02-20T15:20:00Z',
    question_responses: buildQuestionResponses(templateById(204) as AppraisalTemplate, [5, 4, 5], 'Outstanding collaboration and expertise'),
  },
];

const toCycleSummary = (cycle: AppraisalCycle) => ({
  id: cycle.id,
  name: cycle.name,
  description: cycle.description,
  form_opens: cycle.form_opens,
  deadline: cycle.deadline,
  is_active: cycle.is_active,
});

const calculateScore = (response: AppraisalResponse) => {
  return response.question_responses.reduce((total, item) => {
    const weighted = (item.rating / 5) * item.question_weightage;
    return total + weighted;
  }, 0);
};

const cycleById = (cycleId: number): AppraisalCycle => {
  const cycle = cyclesDb.find((row) => row.id === cycleId);
  if (!cycle) {
    throw new Error('Appraisal cycle not found.');
  }
  return cycle;
};

const getTemplateForReviewer = (cycle: AppraisalCycle, reviewerType: ReviewerType): AppraisalTemplate => {
  if (reviewerType === 'SELF' && cycle.self_review_template) return cycle.self_review_template;
  if (reviewerType === 'MANAGER' && cycle.manager_review_template) return cycle.manager_review_template;
  if (reviewerType === 'PEER' && cycle.peer_review_template) return cycle.peer_review_template;
  if (reviewerType === 'CLIENT' && cycle.client_review_template) return cycle.client_review_template;

  const fallback = cycle.self_review_template || cycle.manager_review_template || cycle.peer_review_template || cycle.client_review_template;
  if (!fallback) {
    throw new Error('No template configured for this cycle.');
  }

  return fallback;
};

const isReviewEnabled = (cycle: AppraisalCycle, reviewerType: ReviewerType) => {
  if (reviewerType === 'SELF') return cycle.enable_self_review;
  if (reviewerType === 'MANAGER') return cycle.enable_manager_review;
  if (reviewerType === 'PEER') return cycle.enable_peer_review;
  return cycle.enable_client_review;
};

const isCycleWindowOpen = (cycle: AppraisalCycle) => {
  const now = Date.now();
  const start = new Date(cycle.form_opens).getTime();
  const end = new Date(cycle.deadline).getTime();
  return now >= start && now <= end;
};

const findResponse = (
  cycleId: number,
  employeeId: number,
  reviewerType: ReviewerType,
  userId: number,
  role: UserRole
): AppraisalResponse | null => {
  return (
    responsesDb.find((row) => {
      if (row.cycle.id !== cycleId) return false;
      if (row.employee.id !== employeeId) return false;
      if (row.reviewer_type !== reviewerType) return false;

      if (reviewerType === 'CLIENT') {
        return row.reviewer_client === userId;
      }

      if (reviewerType === 'SELF' && role === UserRole.EMPLOYEE) {
        return row.reviewer_user === userId && row.employee.id === userId;
      }

      return row.reviewer_user === userId;
    }) ?? null
  );
};

const employeeById = (employeeId: number): EmployeeSummary => {
  const employee = byEmployeeId.get(employeeId);
  if (!employee) {
    throw new Error('Employee not found.');
  }
  return employee;
};

const canManagerReviewEmployee = (managerId: number, employeeId: number) => {
  const team = managerTeamMap[managerId] || [];
  return team.includes(employeeId);
};

const canClientReviewEmployee = (cycle: AppraisalCycle, clientId: number, employeeId: number) => {
  const mappedClientId = cycle.participant_client_map?.[employeeId];
  const hasExplicitClientMapping = !!cycle.participant_client_map && Object.keys(cycle.participant_client_map).length > 0;

  if (typeof mappedClientId === 'number') {
    return mappedClientId === clientId;
  }

  if (hasExplicitClientMapping) {
    return false;
  }

  const assigned = clientAssignmentMap[clientId] || [];
  return assigned.includes(employeeId);
};

const canPeerReviewEmployee = (reviewerId: number, cycleId: number, employeeId: number) => {
  return peerNominationsDb.some(
    (nomination) => nomination.cycle_id === cycleId && nomination.reviewer_id === reviewerId && nomination.reviewee_id === employeeId
  );
};

const managerReviewSubmitted = (cycleId: number, employeeId: number) => {
  return responsesDb.some(
    (response) =>
      response.cycle.id === cycleId &&
      response.employee.id === employeeId &&
      response.reviewer_type === 'MANAGER' &&
      response.status === 'SUBMITTED'
  );
};

const responseSort = (a: AppraisalResponse, b: AppraisalResponse) => {
  const aDate = new Date(a.submitted_at || a.updated_at).getTime();
  const bDate = new Date(b.submitted_at || b.updated_at).getTime();
  return bDate - aDate;
};

const normalizeQuestionResponses = (template: AppraisalTemplate, payload: UpsertReviewPayload): QuestionResponse[] => {
  return template.questions.map((question) => {
    const answer = payload.question_responses.find((item) => item.question_id === question.id);

    if (!answer || answer.rating < 1 || answer.rating > 5) {
      throw new Error('Please rate every question before submitting.');
    }

    return {
      question_id: question.id,
      question_text: question.question_text,
      question_weightage: question.weightage,
      question_options: { ...question.options },
      rating: answer.rating,
      comment: answer.comment?.trim() || '',
    };
  });
};

const verifyPermission = (role: UserRole, userId: number, cycle: AppraisalCycle, reviewerType: ReviewerType, employeeId: number) => {
  if (!isReviewEnabled(cycle, reviewerType)) {
    throw new Error('This review type is not enabled for the selected cycle.');
  }

  if (!isCycleWindowOpen(cycle)) {
    throw new Error('Review window is closed for this cycle.');
  }

  if (reviewerType === 'SELF') {
    if (userId !== employeeId) {
      throw new Error('You can only submit your own self review.');
    }
    return;
  }

  if (reviewerType === 'MANAGER') {
    if (role !== UserRole.MANAGER && role !== UserRole.ADMIN && role !== UserRole.HR) {
      throw new Error('Only manager/HR/admin can submit manager reviews.');
    }

    if (role === UserRole.MANAGER && !canManagerReviewEmployee(userId, employeeId)) {
      throw new Error('Selected employee is not in your reporting team.');
    }

    return;
  }

  if (reviewerType === 'PEER') {
    if (!canPeerReviewEmployee(userId, cycle.id, employeeId)) {
      throw new Error('Peer nomination not found for this employee.');
    }
    return;
  }

  if (reviewerType === 'CLIENT') {
    if (!canClientReviewEmployee(cycle, userId, employeeId)) {
      throw new Error('Employee is not assigned to your client account.');
    }

    if (!managerReviewSubmitted(cycle.id, employeeId)) {
      throw new Error('Client reviews open after manager review is submitted.');
    }
  }
};

const upsertResponse = (role: UserRole, userId: number, payload: UpsertReviewPayload): AppraisalResponse => {
  const cycle = cycleById(payload.cycle_id);
  const employee = employeeById(payload.employee_id);

  verifyPermission(role, userId, cycle, payload.reviewer_type, payload.employee_id);

  const template = getTemplateForReviewer(cycle, payload.reviewer_type);
  const questionResponses = normalizeQuestionResponses(template, payload);
  const now = new Date().toISOString();

  const existing = findResponse(payload.cycle_id, payload.employee_id, payload.reviewer_type, userId, role);

  if (existing) {
    const updated: AppraisalResponse = {
      ...existing,
      cycle: toCycleSummary(cycle),
      employee: clone(employee),
      question_responses: questionResponses,
      status: payload.status || 'SUBMITTED',
      submitted_at: (payload.status || 'SUBMITTED') === 'SUBMITTED' ? now : existing.submitted_at,
      updated_at: now,
    };

    responsesDb = responsesDb.map((row) => (row.id === existing.id ? updated : row));
    return clone(updated);
  }

  responseIdSeed += 1;

  const created: AppraisalResponse = {
    id: responseIdSeed,
    cycle: toCycleSummary(cycle),
    employee: clone(employee),
    reviewer_type: payload.reviewer_type,
    reviewer_user: payload.reviewer_type === 'CLIENT' ? undefined : userId,
    reviewer_client: payload.reviewer_type === 'CLIENT' ? userId : undefined,
    status: payload.status || 'SUBMITTED',
    submitted_at: (payload.status || 'SUBMITTED') === 'SUBMITTED' ? now : undefined,
    created_at: now,
    updated_at: now,
    question_responses: questionResponses,
  };

  responsesDb = [created, ...responsesDb];
  return clone(created);
};

const getSelfReviewCyclesForEmployee = (userId: number) => {
  return cyclesDb.filter(
    (cycle) => cycle.enable_self_review && cycle.participants.some((participant) => participant.id === userId)
  );
};

const getPeerCyclesForEmployee = (userId: number): PeerCycleOverview[] => {
  const nominations = peerNominationsDb.filter((nomination) => nomination.reviewer_id === userId);
  const cycleIds = Array.from(new Set(nominations.map((nomination) => nomination.cycle_id)));

  return cycleIds
    .map((cycleId) => {
      const cycle = cycleById(cycleId);
      if (!cycle.enable_peer_review) return null;

      const nominatedEmployees = nominations
        .filter((nomination) => nomination.cycle_id === cycleId)
        .map((nomination) => employeeById(nomination.reviewee_id));

      const completed = nominatedEmployees.filter((employee) => {
        const response = findResponse(cycle.id, employee.id, 'PEER', userId, UserRole.EMPLOYEE);
        return response?.status === 'SUBMITTED';
      });

      const pending = nominatedEmployees.filter((employee) => !completed.some((item) => item.id === employee.id));

      return {
        cycle,
        pendingEmployees: pending,
        completedEmployees: completed,
      };
    })
    .filter((entry): entry is PeerCycleOverview => !!entry);
};

const getPeerRequestedCyclesForEmployee = (userId: number): CycleEmployeeOverview[] => {
  const requests = peerNominationsDb.filter((nomination) => nomination.reviewee_id === userId);
  const cycleIds = Array.from(new Set(requests.map((nomination) => nomination.cycle_id)));

  return cycleIds
    .map((cycleId) => {
      const cycle = cycleById(cycleId);
      if (!cycle.enable_peer_review) return null;

      const reviewers = requests
        .filter((request) => request.cycle_id === cycleId)
        .map((request) => employeeById(request.reviewer_id));

      const completed = reviewers.filter((reviewer) => {
        const response = responsesDb.find(
          (row) =>
            row.cycle.id === cycle.id &&
            row.employee.id === userId &&
            row.reviewer_type === 'PEER' &&
            row.reviewer_user === reviewer.id &&
            row.status === 'SUBMITTED'
        );
        return !!response;
      });

      const pending = reviewers.filter((reviewer) => !completed.some((item) => item.id === reviewer.id));

      return {
        cycle,
        pendingEmployees: pending,
        completedEmployees: completed,
      };
    })
    .filter((entry): entry is CycleEmployeeOverview => !!entry);
};

const getRequestablePeerCyclesForEmployee = (userId: number): AppraisalCycle[] => {
  return cyclesDb.filter(
    (cycle) => cycle.enable_peer_review && cycle.participants.some((participant) => participant.id === userId)
  );
};

const getManagerCycles = (managerId: number): CycleEmployeeOverview[] => {
  const teamIds = managerTeamMap[managerId] || [];

  return cyclesDb
    .filter((cycle) => cycle.enable_manager_review && cycle.participants.some((participant) => teamIds.includes(participant.id)))
    .map((cycle) => {
      const teamMembers = cycle.participants.filter((participant) => teamIds.includes(participant.id));

      const completed = teamMembers.filter((employee) => {
        const response = findResponse(cycle.id, employee.id, 'MANAGER', managerId, UserRole.MANAGER);
        return response?.status === 'SUBMITTED';
      });

      const pending = teamMembers.filter((employee) => !completed.some((item) => item.id === employee.id));

      return {
        cycle,
        pendingEmployees: pending,
        completedEmployees: completed,
      };
    });
};

const getClientCycles = (clientId: number): CycleEmployeeOverview[] => {
  const assigned = clientAssignmentMap[clientId] || [];

  return cyclesDb
    .filter(
      (cycle) =>
        cycle.enable_client_review &&
        cycle.participants.some((participant) => {
          const mappedClientId = cycle.participant_client_map?.[participant.id];
          if (typeof mappedClientId === 'number') return mappedClientId === clientId;
          return assigned.includes(participant.id);
        })
    )
    .map((cycle) => {
      const eligible = cycle.participants.filter((participant) => {
        const mappedClientId = cycle.participant_client_map?.[participant.id];
        const assignedToClient = typeof mappedClientId === 'number' ? mappedClientId === clientId : assigned.includes(participant.id);
        if (!assignedToClient) return false;
        return managerReviewSubmitted(cycle.id, participant.id);
      });

      const completed = eligible.filter((employee) => {
        const response = findResponse(cycle.id, employee.id, 'CLIENT', clientId, UserRole.CLIENT);
        return response?.status === 'SUBMITTED';
      });

      const pending = eligible.filter((employee) => !completed.some((item) => item.id === employee.id));

      return {
        cycle,
        pendingEmployees: pending,
        completedEmployees: completed,
      };
    });
};

const filterResponses = (
  responses: AppraisalResponse[],
  options?: { reviewerType?: ReviewerType | 'ALL'; status?: ResponseStatus | 'ALL'; query?: string }
) => {
  const reviewerType = options?.reviewerType || 'ALL';
  const status = options?.status || 'ALL';
  const query = options?.query?.trim().toLowerCase() || '';

  return responses
    .filter((response) => {
      if (reviewerType !== 'ALL' && response.reviewer_type !== reviewerType) return false;
      if (status !== 'ALL' && response.status !== status) return false;

      if (!query) return true;

      return (
        response.employee.full_name.toLowerCase().includes(query) ||
        response.cycle.name.toLowerCase().includes(query) ||
        response.reviewer_type.toLowerCase().includes(query)
      );
    })
    .sort(responseSort);
};

const mapWorkspaceResponses = (responses: AppraisalResponse[]) => clone(responses.sort(responseSort));

const defaultTemplateQuestions = (questionBase: number): TemplateQuestion[] => [
  {
    id: questionBase + 1,
    question_text: 'Performance against committed goals',
    weightage: 40,
    options: { ...ratingOptions },
  },
  {
    id: questionBase + 2,
    question_text: 'Collaboration and communication quality',
    weightage: 30,
    options: { ...ratingOptions },
  },
  {
    id: questionBase + 3,
    question_text: 'Growth and development progress',
    weightage: 30,
    options: { ...ratingOptions },
  },
];

const createTemplateWithQuestions = (
  name: string,
  description: string,
  questions: CreateTemplateQuestionInput[]
): AppraisalTemplate => {
  const now = new Date().toISOString();
  const nextId = Math.max(0, ...templatesDb.map((template) => template.id)) + 1;
  const questionBase = nextId * 100;
  const normalizedQuestions = questions.length
    ? questions.map((question, index) => ({
        id: questionBase + index + 1,
        question_text: question.question_text.trim(),
        weightage: Number(question.weightage),
        options: question.options ? { ...question.options } : { ...ratingOptions },
      }))
    : defaultTemplateQuestions(questionBase);

  const template: AppraisalTemplate = {
    id: nextId,
    name,
    description,
    is_active: true,
    created_at: now,
    updated_at: now,
    questions: normalizedQuestions,
  };

  templatesDb.unshift(template);
  return template;
};

const getRequiredTemplate = (templateId: number | null | undefined, reviewTypeLabel: string): AppraisalTemplate => {
  if (!templateId) {
    throw new Error(`${reviewTypeLabel} template is required when this review type is enabled.`);
  }

  const template = templateById(templateId);
  if (!template) {
    throw new Error(`${reviewTypeLabel} template not found.`);
  }

  if (!template.is_active) {
    throw new Error(`${reviewTypeLabel} template must be active.`);
  }

  return template;
};

const getEmployeeReviewScoreByType = (
  cycleId: number,
  employeeId: number,
  reviewerType: 'SELF' | 'MANAGER' | 'PEER' | 'CLIENT'
): number | null => {
  const responses = responsesDb.filter(
    (response) =>
      response.cycle.id === cycleId &&
      response.employee.id === employeeId &&
      response.reviewer_type === reviewerType &&
      response.status === 'SUBMITTED'
  );

  if (responses.length === 0) return null;

  const total = responses.reduce((sum, response) => sum + calculateScore(response), 0);
  return Number((total / responses.length).toFixed(2));
};

const getEmployeeFinalScore = (cycleId: number, employeeId: number) => {
  const cycle = cycleById(cycleId);

  const selfScore = getEmployeeReviewScoreByType(cycleId, employeeId, 'SELF');
  const managerScore = getEmployeeReviewScoreByType(cycleId, employeeId, 'MANAGER');
  const peerScore = getEmployeeReviewScoreByType(cycleId, employeeId, 'PEER');
  const clientScore = getEmployeeReviewScoreByType(cycleId, employeeId, 'CLIENT');

  const weightedSelf = cycle.enable_self_review && selfScore !== null ? (selfScore * cycle.self_review_weightage) / 100 : 0;
  const weightedManager =
    cycle.enable_manager_review && managerScore !== null ? (managerScore * cycle.manager_review_weightage) / 100 : 0;
  const weightedPeer = cycle.enable_peer_review && peerScore !== null ? (peerScore * cycle.peer_review_weightage) / 100 : 0;
  const weightedClient =
    cycle.enable_client_review && clientScore !== null ? (clientScore * cycle.client_review_weightage) / 100 : 0;

  return {
    cycleId,
    employeeId,
    selfScore,
    managerScore,
    peerScore,
    clientScore,
    finalScore: Number((weightedSelf + weightedManager + weightedPeer + weightedClient).toFixed(2)),
  };
};

const hasCompletedReview = (cycleId: number, employeeId: number, reviewerType: ReviewerType): boolean => {
  return responsesDb.some(
    (response) =>
      response.cycle.id === cycleId &&
      response.employee.id === employeeId &&
      response.reviewer_type === reviewerType &&
      response.status === 'SUBMITTED'
  );
};

const getAdminFinalScoresData = (): AdminFinalScoresEntry[] => {
  const results: AdminFinalScoresEntry[] = [];

  for (const cycle of cyclesDb) {
    for (const employee of cycle.participants) {
      const score = getEmployeeFinalScore(cycle.id, employee.id);
      
      const reviewsCompleted = {
        self: cycle.enable_self_review ? hasCompletedReview(cycle.id, employee.id, 'SELF') : true,
        manager: cycle.enable_manager_review ? hasCompletedReview(cycle.id, employee.id, 'MANAGER') : true,
        peer: cycle.enable_peer_review ? hasCompletedReview(cycle.id, employee.id, 'PEER') : true,
        client: cycle.enable_client_review && canClientReviewEmployee(cycle.id, employee.id) 
          ? hasCompletedReview(cycle.id, employee.id, 'CLIENT') 
          : true,
      };

      results.push({
        cycle: {
          id: cycle.id,
          name: cycle.name,
          description: cycle.description,
          deadline: cycle.deadline,
          is_active: cycle.is_active,
        },
        employee: clone(employee),
        selfScore: score.selfScore,
        managerScore: score.managerScore,
        peerScore: score.peerScore,
        clientScore: score.clientScore,
        finalScore: score.finalScore,
        reviewsCompleted,
      });
    }
  }

  return results.sort((a, b) => {
    // Sort by cycle (newest first), then by final score (highest first)
    const cycleCompare = b.cycle.id - a.cycle.id;
    if (cycleCompare !== 0) return cycleCompare;
    return b.finalScore - a.finalScore;
  });
};

const createCycleRecord = (data: CreateCyclePayload): AppraisalCycle => {
  const name = data.name.trim();
  const description = data.description?.trim() || '';
  const opens = new Date(data.form_opens);
  const deadline = new Date(data.deadline);

  if (!name) {
    throw new Error('Cycle name is required.');
  }

  if (Number.isNaN(opens.getTime())) {
    throw new Error('Form opens date is invalid.');
  }

  if (Number.isNaN(deadline.getTime())) {
    throw new Error('Deadline is invalid.');
  }

  if (opens.getTime() >= deadline.getTime()) {
    throw new Error('Form opens date must be before deadline.');
  }

  const enabledReviewCount = [
    data.enable_self_review,
    data.enable_manager_review,
    data.enable_peer_review,
    data.enable_client_review,
  ].filter(Boolean).length;

  if (enabledReviewCount === 0) {
    throw new Error('Enable at least one review type.');
  }

  const selfWeight = data.enable_self_review ? Number(data.self_review_weightage) : 0;
  const managerWeight = data.enable_manager_review ? Number(data.manager_review_weightage) : 0;
  const peerWeight = data.enable_peer_review ? Number(data.peer_review_weightage) : 0;
  const clientWeight = data.enable_client_review ? Number(data.client_review_weightage) : 0;

  if (data.enable_self_review && (!Number.isFinite(selfWeight) || selfWeight <= 0)) {
    throw new Error('Self review weightage must be greater than 0.');
  }
  if (data.enable_manager_review && (!Number.isFinite(managerWeight) || managerWeight <= 0)) {
    throw new Error('Manager review weightage must be greater than 0.');
  }
  if (data.enable_peer_review && (!Number.isFinite(peerWeight) || peerWeight <= 0)) {
    throw new Error('Peer review weightage must be greater than 0.');
  }
  if (data.enable_client_review && (!Number.isFinite(clientWeight) || clientWeight <= 0)) {
    throw new Error('Client review weightage must be greater than 0.');
  }

  const totalWeightage = selfWeight + managerWeight + peerWeight + clientWeight;
  if (Math.abs(totalWeightage - 100) > 0.01) {
    throw new Error(`Total weightage must be exactly 100. Current: ${Number(totalWeightage.toFixed(2))}.`);
  }

  const uniqueParticipantIds = Array.from(
    new Set(
      (data.participant_ids || [])
        .map((id) => Number(id))
        .filter((id) => Number.isInteger(id) && id > 0)
    )
  );

  if (uniqueParticipantIds.length === 0) {
    throw new Error('Please select at least one participant.');
  }

  const participants = uniqueParticipantIds.map((participantId) => {
    const participant = byEmployeeId.get(participantId);
    if (!participant) {
      throw new Error(`Participant with id ${participantId} not found.`);
    }
    return clone(participant);
  });

  const participantClientMapInput = data.participant_client_map || {};
  const allowedClientIds = new Set(clientsDb.map((client) => client.id));
  const participantClientMap = uniqueParticipantIds.reduce<Record<number, number>>((accumulator, participantId) => {
    const rawValue = participantClientMapInput[participantId];
    if (rawValue === undefined || rawValue === null || rawValue === 0) {
      return accumulator;
    }

    const mappedClient = Number(rawValue);
    if (!Number.isInteger(mappedClient) || !allowedClientIds.has(mappedClient)) {
      const participant = byEmployeeId.get(participantId);
      const participantName = participant?.full_name || `Participant ${participantId}`;
      throw new Error(`Please assign a valid client for ${participantName}.`);
    }

    accumulator[participantId] = mappedClient;
    return accumulator;
  }, {});

  if (data.enable_client_review && Object.keys(participantClientMap).length === 0) {
    throw new Error('Client review is enabled but no employee is linked to a client for this cycle.');
  }

  const selfTemplate = data.enable_self_review ? getRequiredTemplate(data.self_review_template_id, 'Self review') : null;
  const managerTemplate = data.enable_manager_review ? getRequiredTemplate(data.manager_review_template_id, 'Manager review') : null;
  const peerTemplate = data.enable_peer_review ? getRequiredTemplate(data.peer_review_template_id, 'Peer review') : null;
  const clientTemplate = data.enable_client_review ? getRequiredTemplate(data.client_review_template_id, 'Client review') : null;

  const now = new Date().toISOString();
  const nextId = Math.max(0, ...cyclesDb.map((cycle) => cycle.id)) + 1;

  const cycle: AppraisalCycle = {
    id: nextId,
    name,
    description,
    form_opens: opens.toISOString(),
    deadline: deadline.toISOString(),
    is_active: data.is_active !== false,
    locked: false,
    enable_self_review: data.enable_self_review,
    enable_manager_review: data.enable_manager_review,
    enable_peer_review: data.enable_peer_review,
    enable_client_review: data.enable_client_review,
    self_review_weightage: selfWeight,
    manager_review_weightage: managerWeight,
    peer_review_weightage: peerWeight,
    client_review_weightage: clientWeight,
    participants,
    participant_client_map: participantClientMap,
    self_review_template: selfTemplate ? clone(selfTemplate) : null,
    manager_review_template: managerTemplate ? clone(managerTemplate) : null,
    peer_review_template: peerTemplate ? clone(peerTemplate) : null,
    client_review_template: clientTemplate ? clone(clientTemplate) : null,
    created_at: now,
    updated_at: now,
  };

  cyclesDb.unshift(cycle);
  return cycle;
};

export const mockPerformanceService = {
  async getEmployeeWorkspace(userId: number): Promise<EmployeeAppraisalWorkspace> {
    await wait();

    const selfReviewCycles = getSelfReviewCyclesForEmployee(userId);
    const peerReviewCycles = getPeerCyclesForEmployee(userId);
    const peerRequestedCycles = getPeerRequestedCyclesForEmployee(userId);
    const requestablePeerCycles = getRequestablePeerCyclesForEmployee(userId);
    const responses = responsesDb.filter(
      (response) => response.reviewer_user === userId && (response.reviewer_type === 'SELF' || response.reviewer_type === 'PEER')
    );

    return clone({
      selfReviewCycles,
      peerReviewCycles,
      peerRequestedCycles,
      requestablePeerCycles,
      responses: mapWorkspaceResponses(responses),
    });
  },

  async requestPeerReview(requesterUserId: number, cycleId: number, colleagueId: number): Promise<{ success: boolean }> {
    await wait(120);

    const cycle = cycleById(cycleId);
    if (!cycle.enable_peer_review) {
      throw new Error('Peer review is not enabled for this cycle.');
    }

    if (requesterUserId === colleagueId) {
      throw new Error('You cannot request a peer review from yourself.');
    }

    const requesterInCycle = cycle.participants.some((participant) => participant.id === requesterUserId);
    const colleagueInCycle = cycle.participants.some((participant) => participant.id === colleagueId);

    if (!requesterInCycle || !colleagueInCycle) {
      throw new Error('Both requester and colleague must belong to this cycle.');
    }

    const alreadyRequested = peerNominationsDb.some(
      (nomination) =>
        nomination.cycle_id === cycleId &&
        nomination.reviewer_id === colleagueId &&
        nomination.reviewee_id === requesterUserId
    );

    if (alreadyRequested) {
      throw new Error('Peer review already requested from this colleague for the selected cycle.');
    }

    peerNominationsDb.push({
      cycle_id: cycleId,
      reviewer_id: colleagueId,
      reviewee_id: requesterUserId,
    });

    return { success: true };
    },

    async assignPeerNomination(managerUserId: number, cycleId: number, revieweeId: number, reviewerId: number): Promise<{ success: boolean }> {
      await wait(120);

      if (revieweeId === reviewerId) {
        throw new Error('Reviewer and reviewee must be different employees.');
      }

      const cycle = cycleById(cycleId);
      if (!cycle.enable_peer_review) {
        throw new Error('Peer review is not enabled for this cycle.');
      }

      if (!canManagerReviewEmployee(managerUserId, revieweeId)) {
        throw new Error('You can assign peer reviewers only for your reporting employees.');
      }

      const revieweeInCycle = cycle.participants.some((participant) => participant.id === revieweeId);
      const reviewerInCycle = cycle.participants.some((participant) => participant.id === reviewerId);
      if (!revieweeInCycle || !reviewerInCycle) {
        throw new Error('Both reviewer and reviewee must belong to the selected cycle.');
      }

      const alreadyAssigned = peerNominationsDb.some(
        (nomination) =>
          nomination.cycle_id === cycleId &&
          nomination.reviewer_id === reviewerId &&
          nomination.reviewee_id === revieweeId
      );

      if (alreadyAssigned) {
        throw new Error('Peer nomination already exists for this reviewer and employee.');
      }

      peerNominationsDb.push({
        cycle_id: cycleId,
        reviewer_id: reviewerId,
        reviewee_id: revieweeId,
      });

      return { success: true };
    },

    async getEmployeeFinalScore(cycleId: number, employeeId: number) {
      await wait(100);
      return clone(getEmployeeFinalScore(cycleId, employeeId));
    },

    async getManagerCycleReport(managerUserId: number, cycleId: number): Promise<
      Array<{
        employee: EmployeeSummary;
        selfScore: number | null;
        managerScore: number | null;
        peerScore: number | null;
        clientScore: number | null;
        finalScore: number;
      }>
    > {
      await wait(120);

      const cycle = cycleById(cycleId);
      const teamIds = managerTeamMap[managerUserId] || [];
      const employees = cycle.participants.filter((participant) => teamIds.includes(participant.id));

      const rows = employees
        .map((employee) => {
          const score = getEmployeeFinalScore(cycleId, employee.id);
          return {
            employee: clone(employee),
            selfScore: score.selfScore,
            managerScore: score.managerScore,
            peerScore: score.peerScore,
            clientScore: score.clientScore,
            finalScore: score.finalScore,
          };
        })
        .sort((a, b) => b.finalScore - a.finalScore);

      return clone(rows);
    },

  async getManagerWorkspace(userId: number): Promise<ManagerAppraisalWorkspace> {
    await wait();

    const managerCycles = getManagerCycles(userId);
    const selfReviewCycles = getSelfReviewCyclesForEmployee(userId);

    const managerResponses = responsesDb.filter(
      (response) => response.reviewer_user === userId && response.reviewer_type === 'MANAGER'
    );

    const selfResponses = responsesDb.filter(
      (response) => response.reviewer_user === userId && response.reviewer_type === 'SELF'
    );

    return clone({
      managerCycles,
      selfReviewCycles,
      managerResponses: mapWorkspaceResponses(managerResponses),
      selfResponses: mapWorkspaceResponses(selfResponses),
    });
  },

  async getClientWorkspace(userId: number): Promise<ClientAppraisalWorkspace> {
    await wait();

    const clientCycles = getClientCycles(userId);
    const responses = responsesDb.filter(
      (response) => response.reviewer_type === 'CLIENT' && response.reviewer_client === userId
    );

    return clone({
      clientCycles,
      responses: mapWorkspaceResponses(responses),
    });
  },

  async getAdminWorkspace(): Promise<AdminAppraisalWorkspace> {
    await wait();

    return clone({
      employees: employeesDb,
      clients: clientsDb,
      templates: templatesDb,
      cycles: cyclesDb,
      responseRecords: responsesDb.sort(responseSort),
    });
  },

  async getReviewComposerContext(input: {
    role: UserRole;
    userId: number;
    cycleId: number;
    reviewerType: ReviewerType;
    employeeId: number;
  }): Promise<ReviewComposerContext> {
    await wait(120);

    const cycle = cycleById(input.cycleId);
    const employee = employeeById(input.employeeId);
    const template = getTemplateForReviewer(cycle, input.reviewerType);

    if (!cycle.participants.some((participant) => participant.id === employee.id)) {
      throw new Error('Employee is not part of this appraisal cycle.');
    }

    const existingResponse = findResponse(input.cycleId, input.employeeId, input.reviewerType, input.userId, input.role);

    return clone({
      cycle,
      employee,
      reviewerType: input.reviewerType,
      template,
      existingResponse,
      isDeadlinePassed: new Date(cycle.deadline).getTime() < Date.now(),
    });
  },

  async submitReview(
    role: UserRole,
    userId: number,
    payload: UpsertReviewPayload
  ): Promise<AppraisalResponse> {
    await wait(140);
    return upsertResponse(role, userId, payload);
  },

  async getResponseById(responseId: number): Promise<AppraisalResponse | null> {
    await wait(120);
    const response = responsesDb.find((row) => row.id === responseId);
    return response ? clone(response) : null;
  },

  async filterResponseRecords(options?: {
    reviewerType?: ReviewerType | 'ALL';
    status?: ResponseStatus | 'ALL';
    query?: string;
  }): Promise<AppraisalResponse[]> {
    await wait(100);
    return clone(filterResponses(responsesDb, options));
  },

  async createTemplate(data: { name: string; description: string; questions?: CreateTemplateQuestionInput[] }): Promise<AppraisalTemplate> {
    await wait(130);

    if (!data.name.trim()) {
      throw new Error('Template name is required.');
    }

    const questions = data.questions || [];
    if (questions.length === 0) {
      throw new Error('Please add at least one question.');
    }

    questions.forEach((question) => {
      if (!question.question_text.trim()) {
        throw new Error('Each question must include text.');
      }
      if (!Number.isFinite(question.weightage) || Number(question.weightage) <= 0) {
        throw new Error('Each question must have weightage greater than 0.');
      }
    });

    const totalWeightage = questions.reduce((sum, question) => sum + Number(question.weightage), 0);
    if (Math.round(totalWeightage) !== 100) {
      throw new Error(`Total question weightage must be exactly 100. Current: ${totalWeightage}.`);
    }

    const template = createTemplateWithQuestions(data.name.trim(), data.description.trim(), questions);
    return clone(template);
  },

  async createCycle(data: CreateCyclePayload): Promise<AppraisalCycle> {
    await wait(140);
    const cycle = createCycleRecord(data);
    return clone(cycle);
  },

  async setTemplateActive(templateId: number, isActive: boolean): Promise<AppraisalTemplate> {
    await wait(100);

    const template = templatesDb.find((entry) => entry.id === templateId);
    if (!template) throw new Error('Template not found.');

    template.is_active = isActive;
    template.updated_at = new Date().toISOString();
    return clone(template);
  },

  async setCycleActive(cycleId: number, active: boolean): Promise<AppraisalCycle> {
    await wait(120);

    const cycle = cyclesDb.find((entry) => entry.id === cycleId);
    if (!cycle) throw new Error('Cycle not found.');

    cycle.is_active = active;
    cycle.updated_at = new Date().toISOString();
    return clone(cycle);
  },

  async getAdminFinalScoresDashboard(): Promise<AdminFinalScoresEntry[]> {
    await wait(140);
    return clone(getAdminFinalScoresData());
  },

  async getAdminCycleReport(cycleId: number): Promise<
    Array<{
      employee: EmployeeSummary;
      selfScore: number | null;
      managerScore: number | null;
      peerScore: number | null;
      clientScore: number | null;
      finalScore: number;
      reviewsCompleted: {
        self: boolean;
        manager: boolean;
        peer: boolean;
        client: boolean;
      };
    }>
  > {
    await wait(120);

    const cycle = cycleById(cycleId);
    
    const rows = cycle.participants.map((employee) => {
      const score = getEmployeeFinalScore(cycleId, employee.id);
      
      const reviewsCompleted = {
        self: cycle.enable_self_review ? hasCompletedReview(cycleId, employee.id, 'SELF') : true,
        manager: cycle.enable_manager_review ? hasCompletedReview(cycleId, employee.id, 'MANAGER') : true,
        peer: cycle.enable_peer_review ? hasCompletedReview(cycleId, employee.id, 'PEER') : true,
        client: cycle.enable_client_review && canClientReviewEmployee(cycleId, employee.id) 
          ? hasCompletedReview(cycleId, employee.id, 'CLIENT') 
          : true,
      };

      return {
        employee: clone(employee),
        selfScore: score.selfScore,
        managerScore: score.managerScore,
        peerScore: score.peerScore,
        clientScore: score.clientScore,
        finalScore: score.finalScore,
        reviewsCompleted,
      };
    }).sort((a, b) => b.finalScore - a.finalScore);

    return clone(rows);
  },

  calculateResponseScore,
};

function calculateResponseScore(response: AppraisalResponse): number {
  return Number(calculateScore(response).toFixed(2));
}
