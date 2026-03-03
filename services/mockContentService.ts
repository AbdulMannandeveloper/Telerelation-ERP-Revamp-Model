import { UserRole } from '../types';

export type ContentStatus = 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'PUBLISHED' | 'REJECTED';
export type ContentType = 'case-study' | 'research' | 'publication' | 'blog' | 'whitepaper';

export interface ContentSubmission {
  id: number;
  title: string;
  type: ContentType;
  description: string;
  author: {
    id: number;
    name: string;
    department: string;
  };
  coAuthors: { id: number; name: string }[];
  content: string;
  status: ContentStatus;
  submittedAt: string | null;
  reviewedAt: string | null;
  reviewedBy?: { id: number; name: string };
  reviewComments?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContentWorkspace {
  submissions: ContentSubmission[];
  approvalQueue: ContentSubmission[];
  publishedContent: ContentSubmission[];
  stats: {
    totalSubmissions: number;
    pendingReview: number;
    published: number;
    thisMonthtSubmissions: number;
  };
}

const wait = () => new Promise((resolve) => setTimeout(resolve, Math.random() * 300 + 100));

const contentDb: ContentSubmission[] = [
  {
    id: 1,
    title: 'Digital Transformation in Pakistani Organizations',
    type: 'case-study',
    description: 'A comprehensive case study on how leading organizations are implementing digital transformation strategies.',
    author: { id: 101, name: 'Amara Khan', department: 'Research' },
    coAuthors: [{ id: 102, name: 'Sarah Chen' }],
    content: 'Digital transformation requires more than just technology... This case study explores organizational change...',
    status: 'PUBLISHED',
    submittedAt: '2026-02-15T10:00:00Z',
    reviewedAt: '2026-02-18T14:30:00Z',
    reviewedBy: { id: 900, name: 'Admin User' },
    createdAt: '2026-02-10T09:00:00Z',
    updatedAt: '2026-02-18T14:30:00Z',
  },
  {
    id: 2,
    title: 'Remote Work Best Practices for Tech Teams',
    type: 'research',
    description: 'Research findings on effective remote work practices for distributed tech teams.',
    author: { id: 104, name: 'James Wilson', department: 'HR' },
    coAuthors: [],
    content: 'Our research surveyed 500+ remote workers across 50 organizations...',
    status: 'APPROVED',
    submittedAt: '2026-02-20T11:00:00Z',
    reviewedAt: '2026-02-22T09:15:00Z',
    reviewedBy: { id: 900, name: 'Admin User' },
    createdAt: '2026-02-15T10:00:00Z',
    updatedAt: '2026-02-22T09:15:00Z',
  },
  {
    id: 3,
    title: 'AI in HR: Opportunities and Risks',
    type: 'whitepaper',
    description: 'Whitepaper examining AI adoption in HR functions and associated considerations.',
    author: { id: 103, name: 'Kiran Sharma', department: 'HR' },
    coAuthors: [{ id: 105, name: 'Emily Grant' }],
    content: 'Artificial Intelligence is transforming HR operations in unprecedented ways...',
    status: 'SUBMITTED',
    submittedAt: '2026-02-25T13:00:00Z',
    reviewedAt: null,
    createdAt: '2026-02-18T10:00:00Z',
    updatedAt: '2026-02-25T13:00:00Z',
  },
  {
    id: 4,
    title: 'Building High-Performance Teams in Dynamic Markets',
    type: 'publication',
    description: 'Publication on team building strategies in rapidly changing business environments.',
    author: { id: 106, name: 'Fatima Ali', department: 'Development' },
    coAuthors: [],
    content: 'High-performance teams require continuous adaptation and development...',
    status: 'DRAFT',
    submittedAt: null,
    reviewedAt: null,
    createdAt: '2026-02-28T14:00:00Z',
    updatedAt: '2026-03-01T10:30:00Z',
  },
  {
    id: 5,
    title: 'Cybersecurity Essentials for Remote Workers',
    type: 'case-study',
    description: 'Case study on implementing security best practices for distributed teams.',
    author: { id: 108, name: 'Hassan Ahmed', department: 'IT' },
    coAuthors: [],
    content: 'Security in remote work environments presents unique challenges...',
    status: 'REJECTED',
    submittedAt: '2026-02-12T09:00:00Z',
    reviewedAt: '2026-02-14T16:00:00Z',
    reviewedBy: { id: 900, name: 'Admin User' },
    reviewComments: 'Please expand on implementation details and include more examples from Pakistani context.',
    createdAt: '2026-02-05T08:00:00Z',
    updatedAt: '2026-02-14T16:00:00Z',
  },
];

export const mockContentService = {
  async getWorkspace(userId: number, userRole: UserRole): Promise<ContentWorkspace> {
    await wait();

    const userSubmissions = contentDb.filter((content) => content.author.id === userId);
    const approvalQueue = contentDb.filter((content) => content.status === 'SUBMITTED');
    const publishedContent = contentDb.filter((content) => content.status === 'PUBLISHED');

    const thisMonth = new Date();
    thisMonth.setDate(1);
    const thisMonthSubmissions = userSubmissions.filter(
      (content) => new Date(content.submittedAt || content.createdAt) >= thisMonth
    ).length;

    return {
      submissions: userSubmissions,
      approvalQueue: userRole === UserRole.ADMIN || userRole === UserRole.HR ? approvalQueue : [],
      publishedContent,
      stats: {
        totalSubmissions: userSubmissions.length,
        pendingReview: userSubmissions.filter((c) => c.status === 'SUBMITTED').length,
        published: userSubmissions.filter((c) => c.status === 'PUBLISHED').length,
        thisMonthtSubmissions: thisMonthSubmissions,
      },
    };
  },

  async submitContent(userId: number, submission: Partial<ContentSubmission>): Promise<ContentSubmission> {
    await wait();

    const newContent: ContentSubmission = {
      id: Math.max(...contentDb.map((c) => c.id), 0) + 1,
      title: submission.title || 'Untitled',
      type: submission.type || 'blog',
      description: submission.description || '',
      author: submission.author || { id: userId, name: 'Unknown', department: 'Unknown' },
      coAuthors: submission.coAuthors || [],
      content: submission.content || '',
      status: 'SUBMITTED',
      submittedAt: new Date().toISOString(),
      reviewedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    contentDb.push(newContent);
    return newContent;
  },

  async updateSubmission(contentId: number, updates: Partial<ContentSubmission>): Promise<ContentSubmission> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    Object.assign(content, updates, { updatedAt: new Date().toISOString() });
    return content;
  },

  async approveContent(contentId: number, approverId: number, approverName: string): Promise<ContentSubmission> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    content.status = 'APPROVED';
    content.reviewedAt = new Date().toISOString();
    content.reviewedBy = { id: approverId, name: approverName };
    content.updatedAt = new Date().toISOString();

    return content;
  },

  async rejectContent(contentId: number, approverId: number, approverName: string, comments: string): Promise<ContentSubmission> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    content.status = 'REJECTED';
    content.reviewedAt = new Date().toISOString();
    content.reviewedBy = { id: approverId, name: approverName };
    content.reviewComments = comments;
    content.updatedAt = new Date().toISOString();

    return content;
  },

  async publishContent(contentId: number): Promise<ContentSubmission> {
    await wait();

    const content = contentDb.find((c) => c.id === contentId);
    if (!content) throw new Error('Content not found');

    content.status = 'PUBLISHED';
    content.updatedAt = new Date().toISOString();

    return content;
  },
};
