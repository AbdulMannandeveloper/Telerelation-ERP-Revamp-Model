import { UserRole } from '../types';

export type CourseStatus = 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
export type AssessmentStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'PASSED' | 'FAILED';

export interface Course {
  id: number;
  title: string;
  description: string;
  category: string;
  status: CourseStatus;
  instructor: { id: number; name: string };
  duration: number; // in hours
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  modules: CourseModule[];
  prerequisites: number[]; // other course IDs
  createdAt: string;
  updatedAt: string;
}

export interface CourseModule {
  id: number;
  title: string;
  content: string;
  slidesUrl?: string; // Google Slides embed URL
  duration: number; // in minutes
  resources: string[];
  order: number;
}

export interface CourseEnrollment {
  id: number;
  courseId: number;
  userId: number;
  userName: string;
  userEmail: string;
  enrolledAt: string;
  completedAt: string | null;
  progressPercent: number;
  lastAccessedAt: string;
}

export interface Assessment {
  id: number;
  courseId: number;
  title: string;
  passingScore: number; // 0-100
  totalQuestions: number;
  timeLimit: number; // in minutes
}

export interface AssessmentAttempt {
  id: number;
  assessmentId: number;
  userId: number;
  userName: string;
  status: AssessmentStatus;
  score: number | null;
  passedAt: string | null;
  startedAt: string;
  completedAt: string | null;
}

export interface Certification {
  id: number;
  courseId: number;
  userId: number;
  userName: string;
  certificateId: string;
  awardedAt: string;
  expiresAt: string | null;
}

export interface RejectionTrainingPlan {
  id: number;
  candidateId: number;
  candidateName: string;
  rejectionReason: string;
  recommendedCourses: number[];
  createdAt: string;
  completedAt: string | null;
  completionPercent: number;
}

export interface TrainingWorkspace {
  courses: Course[];
  enrollments: CourseEnrollment[];
  assessmentAttempts: AssessmentAttempt[];
  certifications: Certification[];
  rejectionPlans: RejectionTrainingPlan[];
  stats: {
    totalCourses: number;
    activeEnrollments: number;
    completedCourses: number;
    certifications: number;
  };
}

const wait = () => new Promise((resolve) => setTimeout(resolve, Math.random() * 300 + 100));

const coursesDb: Course[] = [
  {
    id: 101,
    title: 'Critical Thinking & Problem Solving',
    description: 'Develop advanced critical thinking skills to analyze complex problems and find innovative solutions.',
    category: 'Professional Skills',
    status: 'ACTIVE',
    instructor: { id: 900, name: 'Admin User' },
    duration: 8,
    difficulty: 'intermediate',
    modules: [
      { id: 1, title: 'Introduction to Critical Thinking', content: 'Fundamentals of analytical thinking...', duration: 45, resources: ['overview.pdf'], order: 1 },
      { id: 2, title: 'Analysis Frameworks', content: 'Common frameworks for problem analysis...', duration: 60, resources: ['frameworks.pdf', 'examples.xlsx'], order: 2 },
      { id: 3, title: 'Case Studies & Application', content: 'Real-world case studies and practice...', duration: 90, resources: ['cases.pdf'], order: 3 },
    ],
    prerequisites: [],
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-02-01T14:00:00Z',
  },
  {
    id: 102,
    title: 'Business Communication Excellence',
    description: 'Master written, verbal, and presentation skills for professional environments.',
    category: 'Professional Skills',
    status: 'ACTIVE',
    instructor: { id: 900, name: 'Admin User' },
    duration: 10,
    difficulty: 'beginner',
    modules: [
      { id: 4, title: 'Written Communication Fundamentals', content: 'Email, reports, and documentation best practices...', duration: 60, resources: ['writing-guide.pdf'], order: 1 },
      { id: 5, title: 'Verbal Communication & Presentation', content: 'Speaking, listening, and presentation techniques...', duration: 75, resources: ['presentation-tips.pdf'], order: 2 },
      { id: 6, title: 'Cross-Cultural Communication', content: 'Communicating across cultural boundaries...', duration: 60, resources: ['culture-guide.pdf'], order: 3 },
      { id: 7, title: 'Professional Writing Workshop', content: 'Hands-on practice with feedback...', duration: 90, resources: ['workshop-materials.pdf'], order: 4 },
    ],
    prerequisites: [],
    createdAt: '2026-01-20T10:00:00Z',
    updatedAt: '2026-02-05T14:00:00Z',
  },
  {
    id: 103,
    title: 'Professional Conduct & Ethics',
    description: 'Understanding workplace ethics, compliance, and professional standards.',
    category: 'Compliance',
    status: 'ACTIVE',
    instructor: { id: 900, name: 'Admin User' },
    duration: 4,
    difficulty: 'beginner',
    modules: [
      { id: 8, title: 'Ethics and Professional Standards', content: 'Core ethical principles in business...', duration: 60, resources: ['ethics-101.pdf'], order: 1 },
      { id: 9, title: 'Compliance Requirements', content: 'Legal and regulatory requirements...', duration: 45, resources: ['compliance.pdf'], order: 2 },
    ],
    prerequisites: [],
    createdAt: '2026-01-25T10:00:00Z',
    updatedAt: '2026-02-10T14:00:00Z',
  },
  {
    id: 104,
    title: 'Interview Skills Masterclass',
    description: 'Prepare for and excel in job interviews with proven techniques.',
    category: 'Career Development',
    status: 'ACTIVE',
    instructor: { id: 900, name: 'Admin User' },
    duration: 6,
    difficulty: 'beginner',
    modules: [
      { id: 10, title: 'Interview Preparation', content: 'Research, practice, and mental preparation...', duration: 60, resources: ['prep-guide.pdf'], order: 1 },
      { id: 11, title: 'Answering Common Questions', content: 'Strategies for tricky questions...', duration: 75, resources: ['questions.pdf', 'responses.pdf'], order: 2 },
      { id: 12, title: 'Interview Day Tips & Techniques', content: 'Final preparations and techniques...', duration: 45, resources: ['day-of-guide.pdf'], order: 3 },
    ],
    prerequisites: [],
    createdAt: '2026-02-01T10:00:00Z',
    updatedAt: '2026-02-15T14:00:00Z',
  },
  {
    id: 105,
    title: 'Professional Resume Writing',
    description: 'Create an impressive resume that stands out to recruiters.',
    category: 'Career Development',
    status: 'ACTIVE',
    instructor: { id: 900, name: 'Admin User' },
    duration: 5,
    difficulty: 'beginner',
    modules: [
      { id: 13, title: 'Resume Structure & Format', content: 'Formatting and organization best practices...', duration: 45, resources: ['format-guide.pdf', 'templates.docx'], order: 1 },
      { id: 14, title: 'Content Development', content: 'Writing compelling achievements and skills...', duration: 60, resources: ['content-guide.pdf', 'examples.pdf'], order: 2 },
      { id: 15, title: 'Review & Polish', content: 'Final review, proofreading, and optimization...', duration: 30, resources: ['checklist.pdf'], order: 3 },
    ],
    prerequisites: [],
    createdAt: '2026-02-05T10:00:00Z',
    updatedAt: '2026-02-18T14:00:00Z',
  },
];

const enrollmentsDb: CourseEnrollment[] = [
  {
    id: 1,
    courseId: 101,
    userId: 101,
    userName: 'Amara Khan',
    userEmail: 'amara@company.com',
    enrolledAt: '2026-02-15T10:00:00Z',
    completedAt: null,
    progressPercent: 65,
    lastAccessedAt: '2026-03-02T14:30:00Z',
  },
  {
    id: 2,
    courseId: 102,
    userId: 102,
    userName: 'Sarah Chen',
    userEmail: 'sarah@company.com',
    enrolledAt: '2026-02-10T10:00:00Z',
    completedAt: '2026-02-28T15:00:00Z',
    progressPercent: 100,
    lastAccessedAt: '2026-02-28T15:00:00Z',
  },
  {
    id: 3,
    courseId: 104,
    userId: 103,
    userName: 'Kiran Sharma',
    userEmail: 'kiran@company.com',
    enrolledAt: '2026-02-20T10:00:00Z',
    completedAt: null,
    progressPercent: 35,
    lastAccessedAt: '2026-03-01T10:00:00Z',
  },
];

const assessmentAttemptsDb: AssessmentAttempt[] = [
  {
    id: 1,
    assessmentId: 201,
    userId: 102,
    userName: 'Sarah Chen',
    status: 'PASSED',
    score: 88,
    passedAt: '2026-02-28T14:30:00Z',
    startedAt: '2026-02-28T13:00:00Z',
    completedAt: '2026-02-28T14:30:00Z',
  },
];

const certificationsDb: Certification[] = [
  {
    id: 1,
    courseId: 102,
    userId: 102,
    userName: 'Sarah Chen',
    certificateId: 'CERT-BC-2026-001',
    awardedAt: '2026-02-28T15:00:00Z',
    expiresAt: '2028-02-28T15:00:00Z',
  },
];

const rejectionPlansDb: RejectionTrainingPlan[] = [
  {
    id: 1,
    candidateId: 5001,
    candidateName: 'Muhammad Hassan',
    rejectionReason: 'Weak communication skills and interview performance',
    recommendedCourses: [102, 104],
    createdAt: '2026-01-15T10:00:00Z',
    completedAt: null,
    completionPercent: 50,
  },
  {
    id: 2,
    candidateId: 5002,
    candidateName: 'Zara Ahmed',
    rejectionReason: 'Insufficient analytical thinking and problem-solving approach',
    recommendedCourses: [101, 103],
    createdAt: '2026-01-20T10:00:00Z',
    completedAt: '2026-02-20T15:00:00Z',
    completionPercent: 100,
  },
];

export const mockTrainingService = {
  async getWorkspace(userId: number, userRole: UserRole): Promise<TrainingWorkspace> {
    await wait();

    const userEnrollments = enrollmentsDb.filter((e) => e.userId === userId);
    const completedCourses = userEnrollments.filter((e) => e.completedAt).length;
    const userAttempts = assessmentAttemptsDb.filter((a) => a.userId === userId);
    const userCertifications = certificationsDb.filter((c) => c.userId === userId);

    return {
      courses: coursesDb,
      enrollments: userEnrollments,
      assessmentAttempts: userAttempts,
      certifications: userCertifications,
      rejectionPlans: userRole === UserRole.HR || userRole === UserRole.ADMIN ? rejectionPlansDb : [],
      stats: {
        totalCourses: coursesDb.length,
        activeEnrollments: userEnrollments.length,
        completedCourses,
        certifications: userCertifications.length,
      },
    };
  },

  async enrollCourse(userId: number, courseId: number, userName: string, userEmail: string): Promise<CourseEnrollment> {
    await wait();

    const enrollment: CourseEnrollment = {
      id: Math.max(...enrollmentsDb.map((e) => e.id), 0) + 1,
      courseId,
      userId,
      userName,
      userEmail,
      enrolledAt: new Date().toISOString(),
      completedAt: null,
      progressPercent: 0,
      lastAccessedAt: new Date().toISOString(),
    };

    enrollmentsDb.push(enrollment);
    return enrollment;
  },

  async updateProgress(enrollmentId: number, progressPercent: number): Promise<CourseEnrollment> {
    await wait();

    const enrollment = enrollmentsDb.find((e) => e.id === enrollmentId);
    if (!enrollment) throw new Error('Enrollment not found');

    enrollment.progressPercent = progressPercent;
    enrollment.lastAccessedAt = new Date().toISOString();

    if (progressPercent === 100 && !enrollment.completedAt) {
      enrollment.completedAt = new Date().toISOString();
    }

    return enrollment;
  },

  async submitAssessment(
    assessmentId: number,
    userId: number,
    userName: string,
    score: number,
    passingScore: number
  ): Promise<AssessmentAttempt> {
    await wait();

    const passed = score >= passingScore;
    const attempt: AssessmentAttempt = {
      id: Math.max(...assessmentAttemptsDb.map((a) => a.id), 0) + 1,
      assessmentId,
      userId,
      userName,
      status: passed ? 'PASSED' : 'FAILED',
      score,
      passedAt: passed ? new Date().toISOString() : null,
      startedAt: new Date(Date.now() - 60000).toISOString(),
      completedAt: new Date().toISOString(),
    };

    assessmentAttemptsDb.push(attempt);

    // Award certification if course assessment passed
    if (passed) {
      const assessment = { id: assessmentId, courseId: 102, passingScore } as any; // simplified
      const certification: Certification = {
        id: Math.max(...certificationsDb.map((c) => c.id), 0) + 1,
        courseId: 102,
        userId,
        userName,
        certificateId: `CERT-${Date.now()}`,
        awardedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      };
      certificationsDb.push(certification);
    }

    return attempt;
  },

  async assignTrainingPlan(
    candidateId: number,
    candidateName: string,
    rejectionReason: string,
    courseIds: number[]
  ): Promise<RejectionTrainingPlan> {
    await wait();

    const plan: RejectionTrainingPlan = {
      id: Math.max(...rejectionPlansDb.map((p) => p.id), 0) + 1,
      candidateId,
      candidateName,
      rejectionReason,
      recommendedCourses: courseIds,
      createdAt: new Date().toISOString(),
      completedAt: null,
      completionPercent: 0,
    };

    rejectionPlansDb.push(plan);
    return plan;
  },

  async markPlanComplete(planId: number): Promise<RejectionTrainingPlan> {
    await wait();

    const plan = rejectionPlansDb.find((p) => p.id === planId);
    if (!plan) throw new Error('Training plan not found');

    plan.completedAt = new Date().toISOString();
    plan.completionPercent = 100;

    return plan;
  },
};
