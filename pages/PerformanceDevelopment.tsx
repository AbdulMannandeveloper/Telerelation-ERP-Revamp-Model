import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Building2,
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  ClipboardCheck,
  Eye,
  FileText,
  Filter,
  Layers,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { ToastMessage, ToastStack, ToastType } from '../components/ToastStack';
import { WorkspaceLoading } from '../components/WorkspaceLoading';
import {
  AdminAppraisalWorkspace,
  AdminFinalScoresEntry,
  AppraisalCycle,
  AppraisalResponse,
  AppraisalTemplate,
  ClientAccountSummary,
  ClientAppraisalWorkspace,
  CreateCyclePayload,
  EmployeeSummary,
  EmployeeAppraisalWorkspace,
  ManagerAppraisalWorkspace,
  ResponseStatus,
  ReviewComposerContext,
  ReviewerType,
  UpsertReviewPayload,
  mockPerformanceService,
} from '../services/mockPerformanceService';
import { UserRole } from '../types';

interface PerformanceDevelopmentProps {
  userRole: UserRole;
  userId: number;
}

type AppraisalTab =
  | 'employee-self'
  | 'employee-peer'
  | 'employee-responses'
  | 'manager-queue'
  | 'manager-self'
  | 'manager-responses'
  | 'client-queue'
  | 'client-responses'
  | 'admin-templates'
  | 'admin-cycles'
  | 'admin-records'
  | 'admin-scores';

interface TabItem {
  id: AppraisalTab;
  label: string;
  description: string;
}

const reviewerLabel: Record<ReviewerType, string> = {
  SELF: 'Self Review',
  MANAGER: 'Manager Review',
  PEER: 'Peer Review',
  CLIENT: 'Client Review',
};

const responseStatusTone: Record<ResponseStatus, string> = {
  DRAFT: 'bg-amber-100 text-amber-700',
  SUBMITTED: 'bg-emerald-100 text-emerald-700',
};

const ratingTone = (rating: number) => {
  if (rating >= 4.5) return 'text-emerald-600';
  if (rating >= 3.5) return 'text-blue-600';
  if (rating >= 2.5) return 'text-amber-600';
  return 'text-rose-600';
};

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatDateTime = (value?: string) => {
  if (!value) return '-';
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

const getDefaultTab = (role: UserRole): AppraisalTab => {
  if (role === UserRole.EMPLOYEE) return 'employee-self';
  if (role === UserRole.MANAGER) return 'manager-queue';
  if (role === UserRole.CLIENT) return 'client-queue';
  return 'admin-templates';
};

const getTabs = (role: UserRole): TabItem[] => {
  if (role === UserRole.EMPLOYEE) {
    return [
      {
        id: 'employee-self',
        label: 'Self Reviews',
        description: 'Complete and track your self review cycles.',
      },
      {
        id: 'employee-peer',
        label: 'Peer Reviews',
        description: 'Submit peer feedback for nominated coworkers.',
      },
      {
        id: 'employee-responses',
        label: 'My Responses',
        description: 'Review submitted and draft responses by cycle.',
      },
    ];
  }

  if (role === UserRole.MANAGER) {
    return [
      {
        id: 'manager-queue',
        label: 'Team Queue',
        description: 'Manage manager reviews for your assigned team.',
      },
      {
        id: 'manager-self',
        label: 'My Self Reviews',
        description: 'Complete your own self reviews by cycle.',
      },
      {
        id: 'manager-responses',
        label: 'Submitted',
        description: 'View submitted manager and self responses.',
      },
    ];
  }

  if (role === UserRole.CLIENT) {
    return [
      {
        id: 'client-queue',
        label: 'Client Queue',
        description: 'Manager-approved reviews waiting for client feedback.',
      },
      {
        id: 'client-responses',
        label: 'Submitted',
        description: 'Review your submitted client feedback history.',
      },
    ];
  }

  return [
    {
      id: 'admin-templates',
      label: 'Template Builder',
      description: 'Manage active templates used by appraisal cycles.',
    },
    {
      id: 'admin-cycles',
      label: 'Appraisal Cycles',
      description: 'Control cycle status and review-type configuration.',
    },
    {
      id: 'admin-records',
      label: 'Response Records',
      description: 'Search and audit responses across all review types.',
    },
    {
      id: 'admin-scores',
      label: 'Final Scores',
      description: 'View all employee final scores across all appraisal cycles.',
    },
  ];
};

const cycleOpenForEditing = (cycle: AppraisalCycle) => {
  const now = Date.now();
  const opens = new Date(cycle.form_opens).getTime();
  const deadline = new Date(cycle.deadline).getTime();
  return now >= opens && now <= deadline;
};

const getRoleBannerTitle = (role: UserRole) => {
  if (role === UserRole.EMPLOYEE) return 'My Performance & Development';
  if (role === UserRole.MANAGER) return 'Manager Performance Workspace';
  if (role === UserRole.CLIENT) return 'Client Performance Workspace';
  if (role === UserRole.HR) return 'HR Performance Operations';
  return 'Performance & Development Console';
};

const getRoleBannerSubtitle = (role: UserRole) => {
  if (role === UserRole.EMPLOYEE) return 'Self and peer appraisal cycles with weighted response submissions.';
  if (role === UserRole.MANAGER) return 'Manage team review queue, manager responses, and self-review status.';
  if (role === UserRole.CLIENT) return 'Submit client-side feedback after manager evaluation is completed.';
  if (role === UserRole.HR) return 'Oversee templates, cycle governance, and complete appraisal records.';
  return 'Oversee appraisal templates, cycle governance, and response data.';
};

interface ComposerState {
  open: boolean;
  loading: boolean;
  submitting: boolean;
  context: ReviewComposerContext | null;
  error: string | null;
  answers: Record<number, { rating: number; comment: string }>;
  fieldErrors: Record<number, string>;
}

const initialComposerState: ComposerState = {
  open: false,
  loading: false,
  submitting: false,
  context: null,
  error: null,
  answers: {},
  fieldErrors: {},
};

const scoreFromAnswers = (context: ReviewComposerContext | null, answers: Record<number, { rating: number; comment: string }>) => {
  if (!context) return 0;
  const total = context.template.questions.reduce((sum, question) => {
    const rating = answers[question.id]?.rating || 0;
    return sum + (rating / 5) * question.weightage;
  }, 0);
  return Number(total.toFixed(2));
};

interface TemplateDraftQuestion {
  id: number;
  question_text: string;
  weightage: string;
}

const createTemplateDraftQuestion = (): TemplateDraftQuestion => ({
  id: Date.now() + Math.floor(Math.random() * 1000),
  question_text: '',
  weightage: '',
});

type CycleReviewDraftKey = 'self' | 'manager' | 'peer' | 'client';

interface CycleReviewDraftRow {
  enabled: boolean;
  templateId: string;
  weightage: string;
}

interface CycleReviewDraft {
  self: CycleReviewDraftRow;
  manager: CycleReviewDraftRow;
  peer: CycleReviewDraftRow;
  client: CycleReviewDraftRow;
}

const cycleReviewSections: { key: CycleReviewDraftKey; label: string; helper: string }[] = [
  { key: 'self', label: 'Self Review', helper: 'Employee self-evaluation form.' },
  { key: 'manager', label: 'Manager Review', helper: 'Reporting manager evaluation.' },
  { key: 'peer', label: 'Peer Review', helper: 'Peer nominations and feedback.' },
  { key: 'client', label: 'Client Review', helper: 'Client-side evaluation after manager submission.' },
];

const toDateTimeLocalValue = (date: Date) => {
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return offsetDate.toISOString().slice(0, 16);
};

const createInitialCycleReviewDraft = (defaultTemplateId: string): CycleReviewDraft => ({
  self: { enabled: true, templateId: defaultTemplateId, weightage: '50' },
  manager: { enabled: true, templateId: defaultTemplateId, weightage: '50' },
  peer: { enabled: false, templateId: defaultTemplateId, weightage: '0' },
  client: { enabled: false, templateId: defaultTemplateId, weightage: '0' },
});

export const PerformanceDevelopment: React.FC<PerformanceDevelopmentProps> = ({ userRole, userId }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [employeeWorkspace, setEmployeeWorkspace] = useState<EmployeeAppraisalWorkspace | null>(null);
  const [managerWorkspace, setManagerWorkspace] = useState<ManagerAppraisalWorkspace | null>(null);
  const [clientWorkspace, setClientWorkspace] = useState<ClientAppraisalWorkspace | null>(null);
  const [adminWorkspace, setAdminWorkspace] = useState<AdminAppraisalWorkspace | null>(null);
  const [adminScores, setAdminScores] = useState<AdminFinalScoresEntry[] | null>(null);
  const [adminScoresLoading, setAdminScoresLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AppraisalTab>(getDefaultTab(userRole));

  const [queueQuery, setQueueQuery] = useState('');
  const [responseQuery, setResponseQuery] = useState('');

  const [templateQuery, setTemplateQuery] = useState('');
  const [cycleQuery, setCycleQuery] = useState('');
  const [recordQuery, setRecordQuery] = useState('');
  const [recordTypeFilter, setRecordTypeFilter] = useState<ReviewerType | 'ALL'>('ALL');
  const [recordStatusFilter, setRecordStatusFilter] = useState<ResponseStatus | 'ALL'>('ALL');
  const [scoresQuery, setScoresQuery] = useState('');
  const [selectedScoresCycle, setSelectedScoresCycle] = useState<string>('all');

  const [composer, setComposer] = useState<ComposerState>(initialComposerState);
  const [viewResponse, setViewResponse] = useState<AppraisalResponse | null>(null);

  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [templateDescription, setTemplateDescription] = useState('');
  const [templateQuestions, setTemplateQuestions] = useState<TemplateDraftQuestion[]>([createTemplateDraftQuestion()]);
  const [templateError, setTemplateError] = useState<string | null>(null);
  const [templateSubmitting, setTemplateSubmitting] = useState(false);

  const [cycleDialogOpen, setCycleDialogOpen] = useState(false);
  const [selectedPeerRequestCycleId, setSelectedPeerRequestCycleId] = useState<string>('');
  const [selectedPeerColleagueId, setSelectedPeerColleagueId] = useState<string>('');
  const [peerRequestSubmitting, setPeerRequestSubmitting] = useState(false);
  const [cycleName, setCycleName] = useState('');
  const [cycleDescription, setCycleDescription] = useState('');
  const [cycleFormOpens, setCycleFormOpens] = useState('');
  const [cycleDeadline, setCycleDeadline] = useState('');
  const [cycleIsActive, setCycleIsActive] = useState(true);
  const [cycleReviewDraft, setCycleReviewDraft] = useState<CycleReviewDraft>(createInitialCycleReviewDraft(''));
  const [cycleParticipants, setCycleParticipants] = useState<number[]>([]);
  const [cycleParticipantClientMap, setCycleParticipantClientMap] = useState<Record<number, string>>({});
  const [cycleParticipantQuery, setCycleParticipantQuery] = useState('');
  const [cycleError, setCycleError] = useState<string | null>(null);
  const [cycleSubmitting, setCycleSubmitting] = useState(false);
  const [managerPeerCycleId, setManagerPeerCycleId] = useState<string>('');
  const [managerPeerRevieweeId, setManagerPeerRevieweeId] = useState<string>('');
  const [managerPeerReviewerId, setManagerPeerReviewerId] = useState<string>('');
  const [managerPeerAssigning, setManagerPeerAssigning] = useState(false);

  const tabs = useMemo(() => getTabs(userRole), [userRole]);

  useEffect(() => {
    setActiveTab(getDefaultTab(userRole));
  }, [userRole]);

  const pushToast = (message: string, type: ToastType = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((previous) => [...previous, { id, type, message }]);

    window.setTimeout(() => {
      setToasts((previous) => previous.filter((toast) => toast.id !== id));
    }, 3400);
  };

  const loadWorkspace = async () => {
    setLoading(true);
    setError(null);

    try {
      if (userRole === UserRole.EMPLOYEE) {
        const workspace = await mockPerformanceService.getEmployeeWorkspace(userId);
        setEmployeeWorkspace(workspace);
        setManagerWorkspace(null);
        setClientWorkspace(null);
        setAdminWorkspace(null);
      } else if (userRole === UserRole.MANAGER) {
        const workspace = await mockPerformanceService.getManagerWorkspace(userId);
        setManagerWorkspace(workspace);
        setEmployeeWorkspace(null);
        setClientWorkspace(null);
        setAdminWorkspace(null);
      } else if (userRole === UserRole.CLIENT) {
        const workspace = await mockPerformanceService.getClientWorkspace(userId);
        setClientWorkspace(workspace);
        setEmployeeWorkspace(null);
        setManagerWorkspace(null);
        setAdminWorkspace(null);
      } else {
        const workspace = await mockPerformanceService.getAdminWorkspace();
        setAdminWorkspace(workspace);
        setEmployeeWorkspace(null);
        setManagerWorkspace(null);
        setClientWorkspace(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load performance workspace.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadWorkspace();
  }, [userRole, userId]);

  useEffect(() => {
    if (activeTab === 'admin-scores' && adminScores === null && (userRole === UserRole.ADMIN || userRole === UserRole.HR)) {
      void loadAdminScores();
    }
  }, [activeTab, adminScores, userRole]);

  const openComposer = async (input: { cycleId: number; reviewerType: ReviewerType; employeeId: number }) => {
    setComposer({
      open: true,
      loading: true,
      submitting: false,
      context: null,
      error: null,
      answers: {},
      fieldErrors: {},
    });

    try {
      const context = await mockPerformanceService.getReviewComposerContext({
        role: userRole,
        userId,
        cycleId: input.cycleId,
        reviewerType: input.reviewerType,
        employeeId: input.employeeId,
      });

      const answers: Record<number, { rating: number; comment: string }> = {};

      context.template.questions.forEach((question) => {
        const existing = context.existingResponse?.question_responses.find((item) => item.question_id === question.id);
        answers[question.id] = {
          rating: existing?.rating || 0,
          comment: existing?.comment || '',
        };
      });

      setComposer({
        open: true,
        loading: false,
        submitting: false,
        context,
        error: null,
        answers,
        fieldErrors: {},
      });
    } catch (err) {
      setComposer((previous) => ({
        ...previous,
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to load review form.',
      }));
    }
  };

  const closeComposer = () => {
    setComposer(initialComposerState);
  };

  const submitComposer = async () => {
    if (!composer.context) return;

    const fieldErrors: Record<number, string> = {};

    composer.context.template.questions.forEach((question) => {
      const rating = composer.answers[question.id]?.rating || 0;
      if (rating < 1 || rating > 5) {
        fieldErrors[question.id] = 'Please select a rating.';
      }
    });

    if (Object.keys(fieldErrors).length > 0) {
      setComposer((previous) => ({
        ...previous,
        fieldErrors,
        error: 'Please complete all required ratings before submitting.',
      }));
      return;
    }

    const payload: UpsertReviewPayload = {
      cycle_id: composer.context.cycle.id,
      employee_id: composer.context.employee.id,
      reviewer_type: composer.context.reviewerType,
      status: 'SUBMITTED',
      question_responses: composer.context.template.questions.map((question) => ({
        question_id: question.id,
        rating: composer.answers[question.id]?.rating || 1,
        comment: composer.answers[question.id]?.comment?.trim() || '',
      })),
    };

    try {
      setComposer((previous) => ({ ...previous, submitting: true, error: null }));
      await mockPerformanceService.submitReview(userRole, userId, payload);
      pushToast('Review submitted successfully.', 'success');
      closeComposer();
      await loadWorkspace();
    } catch (err) {
      setComposer((previous) => ({
        ...previous,
        submitting: false,
        error: err instanceof Error ? err.message : 'Failed to submit review.',
      }));
    }
  };

  const openResponseDetails = (response: AppraisalResponse) => {
    setViewResponse(response);
  };

  const closeResponseDetails = () => {
    setViewResponse(null);
  };

  const resetTemplateDialog = () => {
    setTemplateName('');
    setTemplateDescription('');
    setTemplateQuestions([createTemplateDraftQuestion()]);
    setTemplateError(null);
  };

  const openTemplateDialog = () => {
    resetTemplateDialog();
    setTemplateDialogOpen(true);
  };

  const closeTemplateDialog = () => {
    setTemplateDialogOpen(false);
    setTemplateError(null);
  };

  const addTemplateQuestion = () => {
    setTemplateQuestions((previous) => [...previous, createTemplateDraftQuestion()]);
  };

  const removeTemplateQuestion = (questionId: number) => {
    setTemplateQuestions((previous) => {
      if (previous.length === 1) return previous;
      return previous.filter((question) => question.id !== questionId);
    });
  };

  const updateTemplateQuestion = (questionId: number, field: 'question_text' | 'weightage', value: string) => {
    setTemplateQuestions((previous) =>
      previous.map((question) => (question.id === questionId ? { ...question, [field]: value } : question))
    );
  };

  const templateWeightageTotal = templateQuestions.reduce((sum, question) => {
    const parsed = Number(question.weightage);
    return sum + (Number.isFinite(parsed) ? parsed : 0);
  }, 0);
  const templateWeightageRemaining = 100 - templateWeightageTotal;

  const activeCycleTemplateOptions = useMemo(() => {
    return (adminWorkspace?.templates || []).filter((template) => template.is_active);
  }, [adminWorkspace?.templates]);

  const cycleParticipantOptions = useMemo<EmployeeSummary[]>(() => {
    return adminWorkspace?.employees || [];
  }, [adminWorkspace?.employees]);

  const cycleClientOptions = useMemo<ClientAccountSummary[]>(() => {
    return adminWorkspace?.clients || [];
  }, [adminWorkspace?.clients]);

  const filteredCycleParticipants = useMemo(() => {
    const query = cycleParticipantQuery.trim().toLowerCase();
    if (!query) return cycleParticipantOptions;

    return cycleParticipantOptions.filter((employee) => {
      return (
        employee.full_name.toLowerCase().includes(query) ||
        employee.designation.toLowerCase().includes(query) ||
        employee.email.toLowerCase().includes(query)
      );
    });
  }, [cycleParticipantOptions, cycleParticipantQuery]);

  const selectedCycleParticipants = useMemo(() => {
    const selectedIds = new Set(cycleParticipants);
    return cycleParticipantOptions.filter((participant) => selectedIds.has(participant.id));
  }, [cycleParticipantOptions, cycleParticipants]);

  const cycleWeightageTotal = cycleReviewSections.reduce((total, section) => {
    const row = cycleReviewDraft[section.key];
    if (!row.enabled) return total;
    const parsed = Number(row.weightage);
    return total + (Number.isFinite(parsed) ? parsed : 0);
  }, 0);
  const cycleWeightageRemaining = 100 - cycleWeightageTotal;
  const allCycleParticipantsSelected =
    cycleParticipantOptions.length > 0 && cycleParticipants.length === cycleParticipantOptions.length;
  const cycleClientAssignmentsComplete =
    !cycleReviewDraft.client.enabled ||
    (cycleParticipants.length > 0 &&
      cycleParticipants.some((participantId) => {
        const selectedClientId = Number(cycleParticipantClientMap[participantId]);
        return Number.isInteger(selectedClientId) && cycleClientOptions.some((client) => client.id === selectedClientId);
      }));

  const resetCycleDialog = () => {
    const defaultTemplateId = activeCycleTemplateOptions[0]?.id?.toString() || '';
    const defaultClientId = cycleClientOptions[0]?.id?.toString() || '';
    const now = new Date();
    const twoWeeksLater = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    const defaultParticipants = cycleParticipantOptions.map((participant) => participant.id);
    const defaultClientMap = defaultParticipants.reduce<Record<number, string>>((accumulator, participantId) => {
      accumulator[participantId] = defaultClientId;
      return accumulator;
    }, {});

    setCycleName('');
    setCycleDescription('');
    setCycleFormOpens(toDateTimeLocalValue(now));
    setCycleDeadline(toDateTimeLocalValue(twoWeeksLater));
    setCycleIsActive(true);
    setCycleReviewDraft(createInitialCycleReviewDraft(defaultTemplateId));
    setCycleParticipants(defaultParticipants);
    setCycleParticipantClientMap(defaultClientMap);
    setCycleParticipantQuery('');
    setCycleError(null);
  };

  const openCycleDialog = () => {
    resetCycleDialog();
    setCycleDialogOpen(true);
  };

  const closeCycleDialog = () => {
    setCycleDialogOpen(false);
    setCycleError(null);
  };

  const updateCycleReview = (key: CycleReviewDraftKey, updates: Partial<CycleReviewDraftRow>) => {
    setCycleReviewDraft((previous) => ({
      ...previous,
      [key]: {
        ...previous[key],
        ...updates,
      },
    }));
  };

  const toggleCycleReview = (key: CycleReviewDraftKey) => {
    setCycleReviewDraft((previous) => {
      const current = previous[key];
      const nextEnabled = !current.enabled;
      const defaultTemplateId = activeCycleTemplateOptions[0]?.id?.toString() || '';

      return {
        ...previous,
        [key]: {
          ...current,
          enabled: nextEnabled,
          templateId: nextEnabled ? current.templateId || defaultTemplateId : current.templateId,
          weightage: nextEnabled ? (current.weightage === '0' ? '' : current.weightage) : '0',
        },
      };
    });
  };

  const toggleCycleParticipant = (participantId: number) => {
    const defaultClientId = cycleClientOptions[0]?.id?.toString() || '';

    setCycleParticipants((previous) => {
      const isSelected = previous.includes(participantId);
      if (isSelected) {
        setCycleParticipantClientMap((currentMap) => {
          const updatedMap = { ...currentMap };
          delete updatedMap[participantId];
          return updatedMap;
        });
        return previous.filter((id) => id !== participantId);
      }

      setCycleParticipantClientMap((currentMap) => ({
        ...currentMap,
        [participantId]: currentMap[participantId] || defaultClientId,
      }));
      return [...previous, participantId];
    });
  };

  const toggleAllCycleParticipants = () => {
    const defaultClientId = cycleClientOptions[0]?.id?.toString() || '';

    if (allCycleParticipantsSelected) {
      setCycleParticipants([]);
      setCycleParticipantClientMap({});
      return;
    }

    const participantIds = cycleParticipantOptions.map((participant) => participant.id);
    const nextClientMap = participantIds.reduce<Record<number, string>>((accumulator, participantId) => {
      accumulator[participantId] = cycleParticipantClientMap[participantId] || defaultClientId;
      return accumulator;
    }, {});

    setCycleParticipants(participantIds);
    setCycleParticipantClientMap(nextClientMap);
  };

  const updateParticipantClient = (participantId: number, clientId: string) => {
    setCycleParticipantClientMap((previous) => ({
      ...previous,
      [participantId]: clientId,
    }));
  };

  const createCycle = async () => {
    const name = cycleName.trim();
    const description = cycleDescription.trim();

    if (!name) {
      setCycleError('Cycle name is required.');
      return;
    }

    if (!cycleFormOpens || !cycleDeadline) {
      setCycleError('Form opens date and deadline are required.');
      return;
    }

    const opensDate = new Date(cycleFormOpens);
    const deadlineDate = new Date(cycleDeadline);

    if (Number.isNaN(opensDate.getTime()) || Number.isNaN(deadlineDate.getTime())) {
      setCycleError('Please select valid form opens and deadline dates.');
      return;
    }

    if (opensDate.getTime() >= deadlineDate.getTime()) {
      setCycleError('Form opens date must be before deadline.');
      return;
    }

    const enabledSections = cycleReviewSections.filter((section) => cycleReviewDraft[section.key].enabled);
    if (enabledSections.length === 0) {
      setCycleError('Enable at least one review type.');
      return;
    }

    const parsedWeights: Record<CycleReviewDraftKey, number> = {
      self: 0,
      manager: 0,
      peer: 0,
      client: 0,
    };

    for (const section of enabledSections) {
      const config = cycleReviewDraft[section.key];
      const parsedWeight = Number(config.weightage);

      if (!config.templateId) {
        setCycleError(`${section.label} template is required.`);
        return;
      }

      if (!Number.isFinite(parsedWeight) || parsedWeight <= 0) {
        setCycleError(`${section.label} weightage must be greater than 0.`);
        return;
      }

      parsedWeights[section.key] = parsedWeight;
    }

    const totalWeightage = enabledSections.reduce((sum, section) => sum + parsedWeights[section.key], 0);
    if (Math.abs(totalWeightage - 100) > 0.01) {
      setCycleError(`Total weightage must be exactly 100. Current: ${Number(totalWeightage.toFixed(2))}.`);
      return;
    }

    if (cycleParticipants.length === 0) {
      setCycleError('Please select at least one participant.');
      return;
    }

    if (cycleReviewDraft.client.enabled && cycleClientOptions.length === 0) {
      setCycleError('No clients available. Add a client before creating a cycle with client reviews.');
      return;
    }

    const participantClientMap: Record<number, number> = {};
    for (const participantId of cycleParticipants) {
      const selectedClient = Number(cycleParticipantClientMap[participantId]);
      if (Number.isInteger(selectedClient) && cycleClientOptions.some((client) => client.id === selectedClient)) {
        participantClientMap[participantId] = selectedClient;
      }
    }

    if (cycleReviewDraft.client.enabled && Object.keys(participantClientMap).length === 0) {
      setCycleError('Client review is enabled. Map at least one employee to a client or disable client review for this cycle.');
      return;
    }

    const payload: CreateCyclePayload = {
      name,
      description,
      form_opens: opensDate.toISOString(),
      deadline: deadlineDate.toISOString(),
      is_active: cycleIsActive,
      enable_self_review: cycleReviewDraft.self.enabled,
      enable_manager_review: cycleReviewDraft.manager.enabled,
      enable_peer_review: cycleReviewDraft.peer.enabled,
      enable_client_review: cycleReviewDraft.client.enabled,
      self_review_weightage: cycleReviewDraft.self.enabled ? parsedWeights.self : 0,
      manager_review_weightage: cycleReviewDraft.manager.enabled ? parsedWeights.manager : 0,
      peer_review_weightage: cycleReviewDraft.peer.enabled ? parsedWeights.peer : 0,
      client_review_weightage: cycleReviewDraft.client.enabled ? parsedWeights.client : 0,
      self_review_template_id: cycleReviewDraft.self.enabled ? Number(cycleReviewDraft.self.templateId) : null,
      manager_review_template_id: cycleReviewDraft.manager.enabled ? Number(cycleReviewDraft.manager.templateId) : null,
      peer_review_template_id: cycleReviewDraft.peer.enabled ? Number(cycleReviewDraft.peer.templateId) : null,
      client_review_template_id: cycleReviewDraft.client.enabled ? Number(cycleReviewDraft.client.templateId) : null,
      participant_ids: cycleParticipants,
      participant_client_map: participantClientMap,
    };

    try {
      setCycleSubmitting(true);
      setCycleError(null);
      await mockPerformanceService.createCycle(payload);
      pushToast('Cycle created successfully.', 'success');
      closeCycleDialog();
      await loadWorkspace();
    } catch (err) {
      setCycleError(err instanceof Error ? err.message : 'Failed to create cycle.');
    } finally {
      setCycleSubmitting(false);
    }
  };

  const createTemplate = async () => {
    const name = templateName.trim();
    const description = templateDescription.trim();

    if (!name) {
      setTemplateError('Template name is required.');
      return;
    }

    if (templateQuestions.length === 0) {
      setTemplateError('Please add at least one question.');
      return;
    }

    const normalizedQuestions = templateQuestions.map((question) => ({
      question_text: question.question_text.trim(),
      weightage: Number(question.weightage),
    }));

    if (normalizedQuestions.some((question) => !question.question_text)) {
      setTemplateError('Each question must include text.');
      return;
    }

    if (normalizedQuestions.some((question) => !Number.isFinite(question.weightage) || question.weightage <= 0)) {
      setTemplateError('Each question must have weightage greater than 0.');
      return;
    }

    const totalWeightage = normalizedQuestions.reduce((sum, question) => sum + question.weightage, 0);
    if (Math.round(totalWeightage) !== 100) {
      setTemplateError(`Total question weightage must be exactly 100. Current: ${totalWeightage}.`);
      return;
    }

    try {
      setTemplateSubmitting(true);
      setTemplateError(null);
      await mockPerformanceService.createTemplate({ name, description, questions: normalizedQuestions });
      pushToast('Template created successfully.', 'success');
      closeTemplateDialog();
      resetTemplateDialog();
      await loadWorkspace();
    } catch (err) {
      setTemplateError(err instanceof Error ? err.message : 'Failed to create template.');
    } finally {
      setTemplateSubmitting(false);
    }
  };

  const toggleTemplate = async (template: AppraisalTemplate) => {
    try {
      await mockPerformanceService.setTemplateActive(template.id, !template.is_active);
      pushToast(`Template ${template.is_active ? 'deactivated' : 'activated'}.`, 'success');
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to update template.', 'error');
    }
  };

  const toggleCycleActive = async (cycle: AppraisalCycle) => {
    try {
      await mockPerformanceService.setCycleActive(cycle.id, !cycle.is_active);
      pushToast(cycle.is_active ? 'Cycle moved to inactive.' : 'Cycle activated.', 'success');
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to update cycle status.', 'error');
    }
  };

  const roleStats = useMemo(() => {
    if (userRole === UserRole.EMPLOYEE && employeeWorkspace) {
      const selfSubmitted = employeeWorkspace.responses.filter((response) => response.reviewer_type === 'SELF' && response.status === 'SUBMITTED').length;
      const selfOpen = employeeWorkspace.selfReviewCycles.length - selfSubmitted;
      const peerPending = employeeWorkspace.peerReviewCycles.reduce((total, cycle) => total + cycle.pendingEmployees.length, 0);
      const submitted = employeeWorkspace.responses.filter((response) => response.status === 'SUBMITTED').length;
      const cycles = new Set([
        ...employeeWorkspace.selfReviewCycles.map((cycle) => cycle.id),
        ...employeeWorkspace.peerReviewCycles.map((entry) => entry.cycle.id),
      ]).size;

      return [
        { label: 'Self Open', value: Math.max(0, selfOpen), tone: 'bg-blue-50 text-blue-700', icon: ClipboardCheck },
        { label: 'Peer Pending', value: peerPending, tone: 'bg-amber-50 text-amber-700', icon: CircleAlert },
        { label: 'Submitted', value: submitted, tone: 'bg-emerald-50 text-emerald-700', icon: CheckCircle2 },
        { label: 'Active Cycles', value: cycles, tone: 'bg-slate-100 text-slate-700', icon: Award },
      ];
    }

    if (userRole === UserRole.MANAGER && managerWorkspace) {
      const pending = managerWorkspace.managerCycles.reduce((total, cycle) => total + cycle.pendingEmployees.length, 0);
      const completed = managerWorkspace.managerCycles.reduce((total, cycle) => total + cycle.completedEmployees.length, 0);
      const submitted = managerWorkspace.managerResponses.filter((response) => response.status === 'SUBMITTED').length;
      const selfOpen = managerWorkspace.selfReviewCycles.length - managerWorkspace.selfResponses.filter((response) => response.status === 'SUBMITTED').length;

      return [
        { label: 'Pending Team Reviews', value: pending, tone: 'bg-amber-50 text-amber-700', icon: Users },
        { label: 'Completed Team', value: completed, tone: 'bg-emerald-50 text-emerald-700', icon: UserCheck },
        { label: 'Submitted', value: submitted, tone: 'bg-blue-50 text-blue-700', icon: Send },
        { label: 'Self Open', value: Math.max(0, selfOpen), tone: 'bg-slate-100 text-slate-700', icon: Sparkles },
      ];
    }

    if (userRole === UserRole.CLIENT && clientWorkspace) {
      const pending = clientWorkspace.clientCycles.reduce((total, cycle) => total + cycle.pendingEmployees.length, 0);
      const completed = clientWorkspace.clientCycles.reduce((total, cycle) => total + cycle.completedEmployees.length, 0);
      const submitted = clientWorkspace.responses.filter((response) => response.status === 'SUBMITTED').length;

      return [
        { label: 'Client Queue', value: pending, tone: 'bg-amber-50 text-amber-700', icon: ClipboardCheck },
        { label: 'Completed', value: completed, tone: 'bg-emerald-50 text-emerald-700', icon: CheckCircle2 },
        { label: 'Submitted', value: submitted, tone: 'bg-blue-50 text-blue-700', icon: FileText },
        { label: 'Assigned Cycles', value: clientWorkspace.clientCycles.length, tone: 'bg-slate-100 text-slate-700', icon: Layers },
      ];
    }

    if (adminWorkspace) {
      const activeCycles = adminWorkspace.cycles.filter((cycle) => cycle.is_active).length;
      const activeTemplates = adminWorkspace.templates.filter((template) => template.is_active).length;
      const submitted = adminWorkspace.responseRecords.filter((response) => response.status === 'SUBMITTED').length;

      return [
        { label: 'Active Cycles', value: activeCycles, tone: 'bg-blue-50 text-blue-700', icon: CalendarClock },
        { label: 'Active Templates', value: activeTemplates, tone: 'bg-emerald-50 text-emerald-700', icon: Layers },
        { label: 'Submitted Responses', value: submitted, tone: 'bg-amber-50 text-amber-700', icon: Send },
        { label: 'Total Cycles', value: adminWorkspace.cycles.length, tone: 'bg-slate-100 text-slate-700', icon: Award },
      ];
    }

    return [];
  }, [userRole, employeeWorkspace, managerWorkspace, clientWorkspace, adminWorkspace]);

  const allRoleResponses = useMemo(() => {
    if (userRole === UserRole.EMPLOYEE) return employeeWorkspace?.responses || [];
    if (userRole === UserRole.MANAGER) return [...(managerWorkspace?.managerResponses || []), ...(managerWorkspace?.selfResponses || [])];
    if (userRole === UserRole.CLIENT) return clientWorkspace?.responses || [];
    return adminWorkspace?.responseRecords || [];
  }, [userRole, employeeWorkspace, managerWorkspace, clientWorkspace, adminWorkspace]);

  const filteredRoleResponses = useMemo(() => {
    const query = responseQuery.trim().toLowerCase();

    return allRoleResponses
      .filter((response) => {
        if (!query) return true;

        return (
          response.employee.full_name.toLowerCase().includes(query) ||
          response.cycle.name.toLowerCase().includes(query) ||
          reviewerLabel[response.reviewer_type].toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        const aTime = new Date(a.submitted_at || a.updated_at).getTime();
        const bTime = new Date(b.submitted_at || b.updated_at).getTime();
        return bTime - aTime;
      });
  }, [allRoleResponses, responseQuery]);

  const filteredTemplates = useMemo(() => {
    const query = templateQuery.trim().toLowerCase();
    const rows = adminWorkspace?.templates || [];

    if (!query) return rows;

    return rows.filter((template) => {
      return (
        template.name.toLowerCase().includes(query) ||
        template.description.toLowerCase().includes(query)
      );
    });
  }, [adminWorkspace?.templates, templateQuery]);

  const filteredCycles = useMemo(() => {
    const query = cycleQuery.trim().toLowerCase();
    const rows = adminWorkspace?.cycles || [];

    if (!query) return rows;

    return rows.filter((cycle) => {
      return (
        cycle.name.toLowerCase().includes(query) ||
        cycle.description.toLowerCase().includes(query)
      );
    });
  }, [adminWorkspace?.cycles, cycleQuery]);

  const filteredRecords = useMemo(() => {
    const query = recordQuery.trim().toLowerCase();
    const rows = adminWorkspace?.responseRecords || [];

    return rows
      .filter((response) => {
        if (recordTypeFilter !== 'ALL' && response.reviewer_type !== recordTypeFilter) return false;
        if (recordStatusFilter !== 'ALL' && response.status !== recordStatusFilter) return false;

        if (!query) return true;

        return (
          response.employee.full_name.toLowerCase().includes(query) ||
          response.cycle.name.toLowerCase().includes(query) ||
          reviewerLabel[response.reviewer_type].toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        const aTime = new Date(a.submitted_at || a.updated_at).getTime();
        const bTime = new Date(b.submitted_at || b.updated_at).getTime();
        return bTime - aTime;
      });
  }, [adminWorkspace?.responseRecords, recordQuery, recordTypeFilter, recordStatusFilter]);

  const queueQueryValue = queueQuery.trim().toLowerCase();

  const employeeSelfCards = useMemo(() => {
    if (!employeeWorkspace) return [] as AppraisalCycle[];

    return employeeWorkspace.selfReviewCycles.filter((cycle) => {
      if (!queueQueryValue) return true;
      return cycle.name.toLowerCase().includes(queueQueryValue) || cycle.description.toLowerCase().includes(queueQueryValue);
    });
  }, [employeeWorkspace, queueQueryValue]);

  const employeePeerCards = useMemo(() => {
    if (!employeeWorkspace) return [];

    return employeeWorkspace.peerReviewCycles.filter((entry) => {
      if (!queueQueryValue) return true;
      return entry.cycle.name.toLowerCase().includes(queueQueryValue) || entry.cycle.description.toLowerCase().includes(queueQueryValue);
    });
  }, [employeeWorkspace, queueQueryValue]);

  const selectedPeerRequestCycle = useMemo(() => {
    if (!employeeWorkspace || !selectedPeerRequestCycleId) return null;
    return employeeWorkspace.requestablePeerCycles.find((cycle) => cycle.id === Number(selectedPeerRequestCycleId)) || null;
  }, [employeeWorkspace, selectedPeerRequestCycleId]);

  const requestablePeerColleagues = useMemo(() => {
    if (!selectedPeerRequestCycle) return [] as EmployeeSummary[];
    return selectedPeerRequestCycle.participants.filter((participant) => participant.id !== userId);
  }, [selectedPeerRequestCycle, userId]);

  const managerQueueCards = useMemo(() => {
    if (!managerWorkspace) return [];

    return managerWorkspace.managerCycles.filter((entry) => {
      if (!queueQueryValue) return true;
      return entry.cycle.name.toLowerCase().includes(queueQueryValue) || entry.cycle.description.toLowerCase().includes(queueQueryValue);
    });
  }, [managerWorkspace, queueQueryValue]);

  const selectedManagerPeerCycle = useMemo(() => {
    if (!managerPeerCycleId) return null;
    return managerQueueCards.find((entry) => entry.cycle.id === Number(managerPeerCycleId)) || null;
  }, [managerQueueCards, managerPeerCycleId]);

  const managerPeerRevieweeOptions = useMemo(() => {
    if (!selectedManagerPeerCycle) return [] as EmployeeSummary[];
    return [...selectedManagerPeerCycle.pendingEmployees, ...selectedManagerPeerCycle.completedEmployees];
  }, [selectedManagerPeerCycle]);

  const managerPeerReviewerOptions = useMemo(() => {
    if (!selectedManagerPeerCycle || !managerPeerRevieweeId) return [] as EmployeeSummary[];
    const revieweeId = Number(managerPeerRevieweeId);
    return selectedManagerPeerCycle.cycle.participants.filter((employee) => employee.id !== revieweeId);
  }, [selectedManagerPeerCycle, managerPeerRevieweeId]);

  const clientQueueCards = useMemo(() => {
    if (!clientWorkspace) return [];

    return clientWorkspace.clientCycles.filter((entry) => {
      if (!queueQueryValue) return true;
      return entry.cycle.name.toLowerCase().includes(queueQueryValue) || entry.cycle.description.toLowerCase().includes(queueQueryValue);
    });
  }, [clientWorkspace, queueQueryValue]);

  const findResponseFor = (
    responses: AppraisalResponse[],
    cycleId: number,
    employeeId: number,
    reviewerType: ReviewerType
  ) => {
    return responses.find(
      (response) =>
        response.cycle.id === cycleId &&
        response.employee.id === employeeId &&
        response.reviewer_type === reviewerType &&
        response.status === 'SUBMITTED'
    );
  };

  const submitManagerPeerAssignment = async () => {
    if (!managerPeerCycleId || !managerPeerRevieweeId || !managerPeerReviewerId) {
      pushToast('Select cycle, reviewee and peer reviewer.', 'error');
      return;
    }

    try {
      setManagerPeerAssigning(true);
      await mockPerformanceService.assignPeerNomination(
        userId,
        Number(managerPeerCycleId),
        Number(managerPeerRevieweeId),
        Number(managerPeerReviewerId)
      );
      pushToast('Peer reviewer assigned successfully.', 'success');
      setManagerPeerReviewerId('');
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to assign peer reviewer.', 'error');
    } finally {
      setManagerPeerAssigning(false);
    }
  };

  const downloadManagerCycleReport = async (cycleId: number, cycleName: string) => {
    try {
      const rows = await mockPerformanceService.getManagerCycleReport(userId, cycleId);
      const header = ['Employee', 'Self Score', 'Manager Score', 'Peer Score', 'Client Score', 'Final Score'];
      const csvRows = rows.map((row) => [
        row.employee.full_name,
        row.selfScore ?? '',
        row.managerScore ?? '',
        row.peerScore ?? '',
        row.clientScore ?? '',
        row.finalScore,
      ]);

      const csv = [header, ...csvRows]
        .map((cols) => cols.map((col) => `"${String(col ?? '').replaceAll('"', '""')}"`).join(','))
        .join('\n');

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${cycleName.replace(/\s+/g, '_')}_manager_report.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(link.href);
      pushToast('Report downloaded.', 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to download report.', 'error');
    }
  };

  const viewEmployeeFinalScore = async (cycleId: number, employeeId: number, employeeName: string) => {
    try {
      const score = await mockPerformanceService.getEmployeeFinalScore(cycleId, employeeId);
      pushToast(`${employeeName} final score: ${score.finalScore.toFixed(2)}%`, 'info');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load final score.', 'error');
    }
  };

  const loadAdminScores = async () => {
    setAdminScoresLoading(true);
    try {
      const scores = await mockPerformanceService.getAdminFinalScoresDashboard();
      setAdminScores(scores);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load admin scores dashboard.', 'error');
    } finally {
      setAdminScoresLoading(false);
    }
  };

  const downloadAdminCycleReport = async (cycleId: number, cycleName: string) => {
    try {
      const rows = await mockPerformanceService.getAdminCycleReport(cycleId);
      const header = ['Employee', 'Self Score', 'Manager Score', 'Peer Score', 'Client Score', 'Final Score', 'Reviews Complete'];
      const csvRows = rows.map((row) => [
        row.employee.full_name,
        row.selfScore ?? '',
        row.managerScore ?? '',
        row.peerScore ?? '',
        row.clientScore ?? '',
        row.finalScore,
        Object.values(row.reviewsCompleted).every(Boolean) ? 'Yes' : 'Pending',
      ]);

      const csv = [header, ...csvRows]
        .map((cols) => cols.map((col) => `"${String(col ?? '').replaceAll('"', '""')}"`).join(','))
        .join('\n');

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${cycleName.replace(/\s+/g, '_')}_admin_report.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(link.href);
      pushToast('Report downloaded.', 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to download admin report.', 'error');
    }
  };

  const renderResponseList = (rows: AppraisalResponse[]) => {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Response History</h3>
            <p className="text-sm text-slate-500 mt-1">Search submitted or draft responses and open the full breakdown.</p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 w-full md:w-[320px]">
            <Search size={15} className="text-slate-400" />
            <input
              value={responseQuery}
              onChange={(event) => setResponseQuery(event.target.value)}
              placeholder="Search by employee, cycle, review type"
              className="w-full text-sm bg-transparent outline-none"
            />
          </div>
        </div>

        {userRole === UserRole.EMPLOYEE && activeTab === 'employee-responses' && (
          <div className="mx-6 mt-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
            <span className="font-semibold">Client feedback visibility:</span> Client reviews are not directly visible in employee responses by default. HR/Admin controls release and visibility policy.
          </div>
        )}

        <div className="p-6 space-y-3">
          {rows.length === 0 && <p className="text-sm text-slate-500">No responses found for current filters.</p>}

          {rows.map((response) => {
            const score = mockPerformanceService.calculateResponseScore(response);
            return (
              <div key={response.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{response.cycle.name}</p>
                    <p className="text-xs text-slate-500 mt-1">{response.cycle.description}</p>
                    <p className="text-xs text-slate-500 mt-2">
                      {response.employee.full_name} • {reviewerLabel[response.reviewer_type]}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${responseStatusTone[response.status]}`}>
                      {response.status}
                    </span>
                    <span className={`text-sm font-bold ${ratingTone(score)}`}>{score.toFixed(2)}%</span>
                    <button
                      onClick={() => openResponseDetails(response)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300"
                    >
                      <Eye size={13} /> View
                    </button>
                  </div>
                </div>
                <div className="mt-3 text-xs text-slate-500">Submitted: {formatDateTime(response.submitted_at)}</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderEmployeeSelf = () => {
    if (!employeeWorkspace) return null;

    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Self Reviews</h3>
            <p className="text-sm text-slate-500 mt-1">Cycle-based self reviews aligned to the current appraisal template.</p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 w-full md:w-[320px]">
            <Search size={15} className="text-slate-400" />
            <input
              value={queueQuery}
              onChange={(event) => setQueueQuery(event.target.value)}
              placeholder="Search self review cycles"
              className="w-full text-sm bg-transparent outline-none"
            />
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {employeeSelfCards.length === 0 && <p className="text-sm text-slate-500">No self review cycles available.</p>}

          {employeeSelfCards.map((cycle) => {
            const response = findResponseFor(employeeWorkspace.responses, cycle.id, userId, 'SELF');
            const draft = employeeWorkspace.responses.find(
              (row) => row.cycle.id === cycle.id && row.employee.id === userId && row.reviewer_type === 'SELF' && row.status === 'DRAFT'
            );

            const editable = cycleOpenForEditing(cycle);

            return (
              <div key={cycle.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{cycle.name}</p>
                    <p className="text-xs text-slate-500 mt-1">{cycle.description}</p>
                  </div>
                  {response ? (
                    <span className="inline-flex rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700">Submitted</span>
                  ) : draft ? (
                    <span className="inline-flex rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-700">Draft</span>
                  ) : editable ? (
                    <span className="inline-flex rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700">Open</span>
                  ) : (
                    <span className="inline-flex rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">Closed</span>
                  )}
                </div>

                <div className="mt-3 text-xs text-slate-500 space-y-1">
                  <p>Opens: {formatDate(cycle.form_opens)}</p>
                  <p>Deadline: {formatDate(cycle.deadline)}</p>
                </div>

                <div className="mt-4 flex gap-2">
                  {response ? (
                    <button
                      onClick={() => openResponseDetails(response)}
                      className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
                    >
                      View Response
                    </button>
                  ) : (
                    <button
                      onClick={() => void openComposer({ cycleId: cycle.id, reviewerType: 'SELF', employeeId: userId })}
                      disabled={!editable}
                      className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {draft ? 'Continue Draft' : 'Fill Self Review'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderEmployeePeer = () => {
    if (!employeeWorkspace) return null;

    const submitPeerReviewRequest = async () => {
      if (!selectedPeerRequestCycleId) {
        pushToast('Select a cycle first.', 'error');
        return;
      }
      if (!selectedPeerColleagueId) {
        pushToast('Select a colleague first.', 'error');
        return;
      }

      try {
        setPeerRequestSubmitting(true);
        await mockPerformanceService.requestPeerReview(userId, Number(selectedPeerRequestCycleId), Number(selectedPeerColleagueId));
        pushToast('Peer review request sent successfully.', 'success');
        setSelectedPeerColleagueId('');
        await loadWorkspace();
      } catch (err) {
        pushToast(err instanceof Error ? err.message : 'Failed to request peer review.', 'error');
      } finally {
        setPeerRequestSubmitting(false);
      }
    };

    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Peer Reviews</h3>
            <p className="text-sm text-slate-500 mt-1">Nominated peer reviews by cycle with pending and completed status.</p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 w-full md:w-[320px]">
            <Search size={15} className="text-slate-400" />
            <input
              value={queueQuery}
              onChange={(event) => setQueueQuery(event.target.value)}
              placeholder="Search peer review cycles"
              className="w-full text-sm bg-transparent outline-none"
            />
          </div>
        </div>

        <div className="px-6 pt-4">
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
            <p className="text-sm font-semibold text-indigo-900">Request Review from Colleagues</p>
            <p className="text-xs text-indigo-700 mt-1">Pick a cycle and colleague you worked with to request peer feedback for your appraisal.</p>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2">
              <select
                value={selectedPeerRequestCycleId}
                onChange={(event) => {
                  setSelectedPeerRequestCycleId(event.target.value);
                  setSelectedPeerColleagueId('');
                }}
                className="rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm"
              >
                <option value="">Select cycle</option>
                {employeeWorkspace.requestablePeerCycles.map((cycle) => (
                  <option key={cycle.id} value={cycle.id.toString()}>
                    {cycle.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedPeerColleagueId}
                onChange={(event) => setSelectedPeerColleagueId(event.target.value)}
                disabled={!selectedPeerRequestCycleId}
                className="rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm disabled:opacity-60"
              >
                <option value="">Select colleague</option>
                {requestablePeerColleagues.map((employee) => (
                  <option key={employee.id} value={employee.id.toString()}>
                    {employee.full_name} • {employee.designation}
                  </option>
                ))}
              </select>

              <button
                onClick={() => void submitPeerReviewRequest()}
                disabled={peerRequestSubmitting}
                className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {peerRequestSubmitting ? 'Requesting...' : 'Request Peer Review'}
              </button>
            </div>
          </div>
        </div>

        <div className="px-6 pt-4 space-y-3">
          <p className="text-sm font-semibold text-slate-900">Reviews Requested From Colleagues</p>
          {employeeWorkspace.peerRequestedCycles.length === 0 ? (
            <p className="text-xs text-slate-500">No colleague requests sent yet.</p>
          ) : (
            employeeWorkspace.peerRequestedCycles.map((entry) => (
              <div key={`requested-${entry.cycle.id}`} className="rounded-lg border border-slate-200 p-3">
                <p className="text-sm font-semibold text-slate-900">{entry.cycle.name}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  <span className="inline-flex rounded-full bg-amber-100 px-2 py-1 font-semibold text-amber-700">Pending {entry.pendingEmployees.length}</span>
                  <span className="inline-flex rounded-full bg-emerald-100 px-2 py-1 font-semibold text-emerald-700">Completed {entry.completedEmployees.length}</span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 space-y-4">
          {employeePeerCards.length === 0 && <p className="text-sm text-slate-500">No peer nominations available.</p>}

          {employeePeerCards.map((entry) => (
            <div key={entry.cycle.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{entry.cycle.name}</p>
                  <p className="text-xs text-slate-500 mt-1">{entry.cycle.description}</p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="inline-flex rounded-full bg-amber-100 px-2 py-1 font-semibold text-amber-700">Pending {entry.pendingEmployees.length}</span>
                  <span className="inline-flex rounded-full bg-emerald-100 px-2 py-1 font-semibold text-emerald-700">Completed {entry.completedEmployees.length}</span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-lg border border-amber-100 bg-amber-50/40 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Pending Reviews</p>
                  <div className="mt-3 space-y-2">
                    {entry.pendingEmployees.length === 0 && <p className="text-xs text-slate-500">No pending employees.</p>}
                    {entry.pendingEmployees.map((employee) => (
                      <div
                        key={`${entry.cycle.id}-${employee.id}-pending`}
                        className="flex items-center justify-between gap-2 rounded-lg border border-amber-100 bg-amber-50 p-2"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{employee.full_name}</p>
                          <p className="text-xs text-slate-500">{employee.designation}</p>
                        </div>
                        <button
                          onClick={() => void openComposer({ cycleId: entry.cycle.id, reviewerType: 'PEER', employeeId: employee.id })}
                          disabled={!cycleOpenForEditing(entry.cycle)}
                          className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Review
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-emerald-100 bg-emerald-50/40 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Completed Reviews</p>
                  <div className="mt-3 space-y-2">
                    {entry.completedEmployees.length === 0 && <p className="text-xs text-slate-500">No completed responses yet.</p>}
                    {entry.completedEmployees.map((employee) => {
                      const response = findResponseFor(employeeWorkspace.responses, entry.cycle.id, employee.id, 'PEER');
                      return (
                        <div
                          key={`${entry.cycle.id}-${employee.id}-completed`}
                          className="flex items-center justify-between gap-2 rounded-lg border border-emerald-100 bg-emerald-50 p-2"
                        >
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{employee.full_name}</p>
                            <p className="text-xs text-slate-500">{employee.designation}</p>
                          </div>
                          <button
                            onClick={() => response && openResponseDetails(response)}
                            disabled={!response}
                            className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm hover:border-emerald-300 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Eye size={12} /> View
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderManagerQueue = () => {
    if (!managerWorkspace) return null;

    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Team Review Queue</h3>
            <p className="text-sm text-slate-500 mt-1">Review assigned team members and track completed manager responses.</p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 w-full md:w-[320px]">
            <Search size={15} className="text-slate-400" />
            <input
              value={queueQuery}
              onChange={(event) => setQueueQuery(event.target.value)}
              placeholder="Search manager queue"
              className="w-full text-sm bg-transparent outline-none"
            />
          </div>
        </div>

        <div className="px-6 pt-4">
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
            <p className="text-sm font-semibold text-indigo-900">Assign Peer Reviewers</p>
            <p className="text-xs text-indigo-700 mt-1">Manager can assign peers for employees in the selected cycle.</p>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-2">
              <select
                value={managerPeerCycleId}
                onChange={(event) => {
                  setManagerPeerCycleId(event.target.value);
                  setManagerPeerRevieweeId('');
                  setManagerPeerReviewerId('');
                }}
                className="rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm"
              >
                <option value="">Select cycle</option>
                {managerQueueCards.map((entry) => (
                  <option key={entry.cycle.id} value={entry.cycle.id.toString()}>{entry.cycle.name}</option>
                ))}
              </select>

              <select
                value={managerPeerRevieweeId}
                onChange={(event) => {
                  setManagerPeerRevieweeId(event.target.value);
                  setManagerPeerReviewerId('');
                }}
                disabled={!managerPeerCycleId}
                className="rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm disabled:opacity-60"
              >
                <option value="">Select reviewee</option>
                {managerPeerRevieweeOptions.map((employee) => (
                  <option key={employee.id} value={employee.id.toString()}>
                    {employee.full_name}
                  </option>
                ))}
              </select>

              <select
                value={managerPeerReviewerId}
                onChange={(event) => setManagerPeerReviewerId(event.target.value)}
                disabled={!managerPeerRevieweeId}
                className="rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm disabled:opacity-60"
              >
                <option value="">Select peer reviewer</option>
                {managerPeerReviewerOptions.map((employee) => (
                  <option key={employee.id} value={employee.id.toString()}>
                    {employee.full_name}
                  </option>
                ))}
              </select>

              <button
                onClick={() => void submitManagerPeerAssignment()}
                disabled={managerPeerAssigning}
                className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {managerPeerAssigning ? 'Assigning...' : 'Assign Peer'}
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {managerQueueCards.length === 0 && <p className="text-sm text-slate-500">No manager review cycles available.</p>}

          {managerQueueCards.map((entry) => (
            <div key={entry.cycle.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{entry.cycle.name}</p>
                  <p className="text-xs text-slate-500 mt-1">{entry.cycle.description}</p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="inline-flex rounded-full bg-amber-100 px-2 py-1 font-semibold text-amber-700">Pending {entry.pendingEmployees.length}</span>
                  <span className="inline-flex rounded-full bg-emerald-100 px-2 py-1 font-semibold text-emerald-700">Completed {entry.completedEmployees.length}</span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-lg border border-amber-100 bg-amber-50/40 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Pending Employees</p>
                  <div className="mt-3 space-y-2">
                    {entry.pendingEmployees.length === 0 && <p className="text-xs text-slate-500">No pending manager reviews.</p>}
                    {entry.pendingEmployees.map((employee) => (
                      <div
                        key={`${entry.cycle.id}-${employee.id}-manager-pending`}
                        className="flex items-center justify-between gap-2 rounded-lg border border-amber-100 bg-amber-50 p-2"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{employee.full_name}</p>
                          <p className="text-xs text-slate-500">{employee.designation}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => void viewEmployeeFinalScore(entry.cycle.id, employee.id, employee.full_name)}
                            className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300"
                          >
                            Total Score
                          </button>
                          <button
                            onClick={() => void openComposer({ cycleId: entry.cycle.id, reviewerType: 'MANAGER', employeeId: employee.id })}
                            disabled={!cycleOpenForEditing(entry.cycle)}
                            className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Review
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-emerald-100 bg-emerald-50/40 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Completed Reviews</p>
                  <div className="mt-3 space-y-2">
                    {entry.completedEmployees.length === 0 && <p className="text-xs text-slate-500">No completed manager reviews.</p>}
                    {entry.completedEmployees.map((employee) => {
                      const response = findResponseFor(managerWorkspace.managerResponses, entry.cycle.id, employee.id, 'MANAGER');
                      return (
                        <div
                          key={`${entry.cycle.id}-${employee.id}-manager-complete`}
                          className="flex items-center justify-between gap-2 rounded-lg border border-emerald-100 bg-emerald-50 p-2"
                        >
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{employee.full_name}</p>
                            <p className="text-xs text-slate-500">{employee.designation}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => void viewEmployeeFinalScore(entry.cycle.id, employee.id, employee.full_name)}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300"
                            >
                              Total Score
                            </button>
                            <button
                              onClick={() => response && openResponseDetails(response)}
                              disabled={!response}
                              className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm hover:border-emerald-300 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Eye size={12} /> View
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderManagerSelf = () => {
    if (!managerWorkspace) return null;

    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">My Self Reviews</h3>
            <p className="text-sm text-slate-500 mt-1">Manager self reviews follow the same employee appraisal cycle.</p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 w-full md:w-[320px]">
            <Search size={15} className="text-slate-400" />
            <input
              value={queueQuery}
              onChange={(event) => setQueueQuery(event.target.value)}
              placeholder="Search manager self cycles"
              className="w-full text-sm bg-transparent outline-none"
            />
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {managerWorkspace.selfReviewCycles.length === 0 && <p className="text-sm text-slate-500">No self review cycles found.</p>}

          {managerWorkspace.selfReviewCycles
            .filter((cycle) => {
              if (!queueQueryValue) return true;
              return cycle.name.toLowerCase().includes(queueQueryValue) || cycle.description.toLowerCase().includes(queueQueryValue);
            })
            .map((cycle) => {
              const response = findResponseFor(managerWorkspace.selfResponses, cycle.id, userId, 'SELF');
              const editable = cycleOpenForEditing(cycle);

              return (
                <div key={cycle.id} className="rounded-xl border border-slate-200 p-4">
                  <p className="text-sm font-semibold text-slate-900">{cycle.name}</p>
                  <p className="text-xs text-slate-500 mt-1">{cycle.description}</p>

                  <div className="mt-3 text-xs text-slate-500 space-y-1">
                    <p>Opens: {formatDate(cycle.form_opens)}</p>
                    <p>Deadline: {formatDate(cycle.deadline)}</p>
                  </div>

                  <div className="mt-4">
                    {response ? (
                      <button
                        onClick={() => openResponseDetails(response)}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
                      >
                        View Submitted Self Review
                      </button>
                    ) : (
                      <button
                        onClick={() => void openComposer({ cycleId: cycle.id, reviewerType: 'SELF', employeeId: userId })}
                        disabled={!editable}
                        className="w-full rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Fill Self Review
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    );
  };

  const renderClientQueue = () => {
    if (!clientWorkspace) return null;

    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Client Queue</h3>
            <p className="text-sm text-slate-500 mt-1">Manager-approved requests waiting for client review.</p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 w-full md:w-[320px]">
            <Search size={15} className="text-slate-400" />
            <input
              value={queueQuery}
              onChange={(event) => setQueueQuery(event.target.value)}
              placeholder="Search client queue"
              className="w-full text-sm bg-transparent outline-none"
            />
          </div>
        </div>

        <div className="p-6 space-y-4">
          {clientQueueCards.length === 0 && <p className="text-sm text-slate-500">No client review cycles available.</p>}

          {clientQueueCards.map((entry) => (
            <div key={entry.cycle.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{entry.cycle.name}</p>
                  <p className="text-xs text-slate-500 mt-1">{entry.cycle.description}</p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="inline-flex rounded-full bg-amber-100 px-2 py-1 font-semibold text-amber-700">Pending {entry.pendingEmployees.length}</span>
                  <span className="inline-flex rounded-full bg-emerald-100 px-2 py-1 font-semibold text-emerald-700">Completed {entry.completedEmployees.length}</span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-lg border border-amber-100 bg-amber-50/40 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Pending Client Feedback</p>
                  <div className="mt-3 space-y-2">
                    {entry.pendingEmployees.length === 0 && <p className="text-xs text-slate-500">No pending client feedback.</p>}
                    {entry.pendingEmployees.map((employee) => (
                      <div
                        key={`${entry.cycle.id}-${employee.id}-client-pending`}
                        className="flex items-center justify-between gap-2 rounded-lg border border-amber-100 bg-amber-50 p-2"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{employee.full_name}</p>
                          <p className="text-xs text-slate-500">{employee.designation}</p>
                        </div>
                        <button
                          onClick={() => void openComposer({ cycleId: entry.cycle.id, reviewerType: 'CLIENT', employeeId: employee.id })}
                          disabled={!cycleOpenForEditing(entry.cycle)}
                          className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Review
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-emerald-100 bg-emerald-50/40 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Completed Client Reviews</p>
                  <div className="mt-3 space-y-2">
                    {entry.completedEmployees.length === 0 && <p className="text-xs text-slate-500">No completed client responses.</p>}
                    {entry.completedEmployees.map((employee) => {
                      const response = findResponseFor(clientWorkspace.responses, entry.cycle.id, employee.id, 'CLIENT');
                      return (
                        <div
                          key={`${entry.cycle.id}-${employee.id}-client-complete`}
                          className="flex items-center justify-between gap-2 rounded-lg border border-emerald-100 bg-emerald-50 p-2"
                        >
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{employee.full_name}</p>
                            <p className="text-xs text-slate-500">{employee.designation}</p>
                          </div>
                          <button
                            onClick={() => response && openResponseDetails(response)}
                            disabled={!response}
                            className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm hover:border-emerald-300 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Eye size={12} /> View
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderTemplatesTab = () => {
    if (!adminWorkspace) return null;

    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Template Builder</h3>
            <p className="text-sm text-slate-500 mt-1">Manage active/inactive templates used by appraisal cycles.</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 w-[280px]">
              <Search size={15} className="text-slate-400" />
              <input
                value={templateQuery}
                onChange={(event) => setTemplateQuery(event.target.value)}
                placeholder="Search templates"
                className="w-full text-sm bg-transparent outline-none"
              />
            </div>
            <button
              onClick={openTemplateDialog}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus size={15} /> Create Template
            </button>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredTemplates.length === 0 && <p className="text-sm text-slate-500">No templates found.</p>}

          {filteredTemplates.map((template) => (
            <div key={template.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{template.name}</p>
                  <p className="text-xs text-slate-500 mt-1">{template.description}</p>
                </div>
                <span
                  className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                    template.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {template.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="mt-3 text-xs text-slate-500">
                <p>Questions: {template.questions.length}</p>
                <p>Updated: {formatDate(template.updated_at)}</p>
              </div>

              <div className="mt-4">
                <button
                  onClick={() => void toggleTemplate(template)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
                >
                  {template.is_active ? 'Set Inactive' : 'Set Active'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderCyclesTab = () => {
    if (!adminWorkspace) return null;

    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Appraisal Cycles</h3>
            <p className="text-sm text-slate-500 mt-1">Control cycle status and review-type configuration.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 w-full md:w-[320px]">
              <Search size={15} className="text-slate-400" />
              <input
                value={cycleQuery}
                onChange={(event) => setCycleQuery(event.target.value)}
                placeholder="Search cycles"
                className="w-full text-sm bg-transparent outline-none"
              />
            </div>
            <button
              onClick={openCycleDialog}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus size={15} /> Create Cycle
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {filteredCycles.length === 0 && <p className="text-sm text-slate-500">No cycles found.</p>}

          {filteredCycles.map((cycle) => (
            <div key={cycle.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{cycle.name}</p>
                  <p className="text-xs text-slate-500 mt-1">{cycle.description}</p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className={`inline-flex rounded-full px-2 py-1 font-semibold ${cycle.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                    {cycle.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              <div className="mt-3 text-xs text-slate-500 grid grid-cols-2 lg:grid-cols-5 gap-2">
                <p>Form Opens: {formatDate(cycle.form_opens)}</p>
                <p>Deadline: {formatDate(cycle.deadline)}</p>
                <p>Participants: {cycle.participants.length}</p>
                <p>Client Links: {Object.keys(cycle.participant_client_map || {}).length}</p>
                <p>
                  Weights: S {cycle.self_review_weightage}% • M {cycle.manager_review_weightage}% • P {cycle.peer_review_weightage}% • C {cycle.client_review_weightage}%
                </p>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {cycle.enable_self_review && <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600">Self Enabled</span>}
                {cycle.enable_manager_review && <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600">Manager Enabled</span>}
                {cycle.enable_peer_review && <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600">Peer Enabled</span>}
                {cycle.enable_client_review && <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600">Client Enabled</span>}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => void toggleCycleActive(cycle)}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-slate-300"
                >
                  <Sparkles size={14} /> {cycle.is_active ? 'Set Inactive' : 'Set Active'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderRecordsTab = () => {
    if (!adminWorkspace) return null;

    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Response Records</h3>
            <p className="text-sm text-slate-500 mt-1">Search response timeline across self, manager, peer, and client reviews.</p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 w-full md:w-[320px]">
            <Search size={15} className="text-slate-400" />
            <input
              value={recordQuery}
              onChange={(event) => setRecordQuery(event.target.value)}
              placeholder="Search records"
              className="w-full text-sm bg-transparent outline-none"
            />
          </div>
        </div>

        <div className="px-6 pt-4 flex flex-wrap gap-2">
          {(['ALL', 'SELF', 'MANAGER', 'PEER', 'CLIENT'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setRecordTypeFilter(type)}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                recordTypeFilter === type
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              <Filter size={12} /> {type === 'ALL' ? 'All Types' : reviewerLabel[type]}
            </button>
          ))}

          {(['ALL', 'SUBMITTED', 'DRAFT'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setRecordStatusFilter(status)}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                recordStatusFilter === status
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              <Filter size={12} /> {status === 'ALL' ? 'All Statuses' : status}
            </button>
          ))}
        </div>

        <div className="p-6 space-y-3">
          {filteredRecords.length === 0 && <p className="text-sm text-slate-500">No appraisal records found.</p>}

          {filteredRecords.map((response) => {
            const score = mockPerformanceService.calculateResponseScore(response);
            return (
              <div key={response.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{response.cycle.name}</p>
                    <p className="text-xs text-slate-500 mt-1">{response.cycle.description}</p>
                    <p className="text-xs text-slate-500 mt-2">
                      {response.employee.full_name} • {reviewerLabel[response.reviewer_type]}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${responseStatusTone[response.status]}`}>
                      {response.status}
                    </span>
                    <span className={`text-sm font-bold ${ratingTone(score)}`}>{score.toFixed(2)}%</span>
                    <button
                      onClick={() => openResponseDetails(response)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300"
                    >
                      <Eye size={13} /> View
                    </button>
                  </div>
                </div>

                <div className="mt-3 text-xs text-slate-500">Submitted: {formatDateTime(response.submitted_at)}</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderScoresTab = () => {
    if (adminScoresLoading || adminScores === null) {
      return <WorkspaceLoading message="Loading final scores dashboard..." />;
    }

    const cycles = adminWorkspace?.cycles || [];
    const filteredScores = adminScores.filter((entry) => {
      const matchesQuery =
        scoresQuery === '' ||
        entry.employee.full_name.toLowerCase().includes(scoresQuery.toLowerCase()) ||
        entry.cycle.name.toLowerCase().includes(scoresQuery.toLowerCase());
      
      const matchesCycle = selectedScoresCycle === 'all' || entry.cycle.id === Number(selectedScoresCycle);
      
      return matchesQuery && matchesCycle;
    });

    const groupedByCycle = filteredScores.reduce((acc, entry) => {
      if (!acc[entry.cycle.id]) {
        acc[entry.cycle.id] = {
          cycle: entry.cycle,
          entries: [],
        };
      }
      acc[entry.cycle.id].entries.push(entry);
      return acc;
    }, {} as Record<number, { cycle: typeof filteredScores[0]['cycle']; entries: typeof filteredScores }>);

    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-6 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-900">Employee Final Scores Dashboard</h3>
          <p className="text-sm text-slate-500 mt-1">View all employee final scores across all appraisal cycles with completion status.</p>
        </div>

        <div className="px-6 pt-4 space-y-3">
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 flex-1 min-w-[250px]">
              <Search size={15} className="text-slate-400" />
              <input
                value={scoresQuery}
                onChange={(event) => setScoresQuery(event.target.value)}
                placeholder="Search by employee or cycle name"
                className="w-full text-sm bg-transparent outline-none"
              />
            </div>

            <select
              value={selectedScoresCycle}
              onChange={(event) => setSelectedScoresCycle(event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              <option value="all">All Cycles</option>
              {cycles.map((cycle) => (
                <option key={cycle.id} value={cycle.id}>
                  {cycle.name}
                </option>
              ))}
            </select>

            <button
              onClick={() => void loadAdminScores()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {Object.keys(groupedByCycle).length === 0 && (
            <p className="text-sm text-slate-500">No final scores found matching your filters.</p>
          )}

          {Object.values(groupedByCycle)
            .sort((a, b) => b.cycle.id - a.cycle.id)
            .map(({ cycle, entries }) => (
              <div key={cycle.id} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-base font-bold text-slate-900">{cycle.name}</h4>
                    <p className="text-xs text-slate-500 mt-1">{cycle.description}</p>
                  </div>
                  <button
                    onClick={() => void downloadAdminCycleReport(cycle.id, cycle.name)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300"
                  >
                    Download CSV
                  </button>
                </div>

                <div className="grid gap-3">
                  {entries.map((entry) => {
                    const allReviewsComplete = Object.values(entry.reviewsCompleted).every(Boolean);
                    return (
                      <div key={`${entry.cycle.id}-${entry.employee.id}`} className="rounded-xl border border-slate-200 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{entry.employee.full_name}</p>
                            <p className="text-xs text-slate-500 mt-1">{entry.employee.designation}</p>
                          </div>

                          <div className="flex items-center gap-3">
                            {!allReviewsComplete && (
                              <span className="inline-flex rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-700">
                                Reviews Pending
                              </span>
                            )}
                            {allReviewsComplete && (
                              <span className="inline-flex rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700">
                                Complete
                              </span>
                            )}
                            <span className={`text-lg font-bold ${ratingTone(entry.finalScore)}`}>
                              {entry.finalScore.toFixed(2)}%
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                          <div className="flex items-center justify-between p-2 rounded bg-slate-50">
                            <span className="text-slate-600">Self:</span>
                            <span className="font-semibold text-slate-900">
                              {entry.selfScore !== null ? `${entry.selfScore.toFixed(1)}%` : 'N/A'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between p-2 rounded bg-slate-50">
                            <span className="text-slate-600">Manager:</span>
                            <span className="font-semibold text-slate-900">
                              {entry.managerScore !== null ? `${entry.managerScore.toFixed(1)}%` : 'N/A'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between p-2 rounded bg-slate-50">
                            <span className="text-slate-600">Peer:</span>
                            <span className="font-semibold text-slate-900">
                              {entry.peerScore !== null ? `${entry.peerScore.toFixed(1)}%` : 'N/A'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between p-2 rounded bg-slate-50">
                            <span className="text-slate-600">Client:</span>
                            <span className="font-semibold text-slate-900">
                              {entry.clientScore !== null ? `${entry.clientScore.toFixed(1)}%` : 'N/A'}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
        </div>
      </div>
    );
  };

  const renderTabContent = () => {
    if (activeTab === 'employee-self') return renderEmployeeSelf();
    if (activeTab === 'employee-peer') return renderEmployeePeer();
    if (activeTab === 'employee-responses') return renderResponseList(filteredRoleResponses);

    if (activeTab === 'manager-queue') return renderManagerQueue();
    if (activeTab === 'manager-self') return renderManagerSelf();
    if (activeTab === 'manager-responses') return renderResponseList(filteredRoleResponses);

    if (activeTab === 'client-queue') return renderClientQueue();
    if (activeTab === 'client-responses') return renderResponseList(filteredRoleResponses);

    if (activeTab === 'admin-templates') return renderTemplatesTab();
    if (activeTab === 'admin-cycles') return renderCyclesTab();
    if (activeTab === 'admin-scores') return renderScoresTab();
    return renderRecordsTab();
  };

  const composerReadOnly =
    !!composer.context &&
    (composer.context.isDeadlinePassed || !cycleOpenForEditing(composer.context.cycle));

  const composerScore = scoreFromAnswers(composer.context, composer.answers);

  return (
    <div className="module-shell">
      <ToastStack toasts={toasts} />

      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-r from-[#021f3c] via-[#0a4a7a] to-[#2563eb] p-8 text-white shadow-sm">
        <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-cyan-200/25 blur-3xl" />
        <p className="text-xs uppercase tracking-[0.2em] text-slate-100">Performance & Development</p>
        <h1 className="mt-2 text-3xl font-bold">{getRoleBannerTitle(userRole)}</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-100">{getRoleBannerSubtitle(userRole)}</p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {roleStats.map((card) => (
          <div key={card.label} className={`metric-card ${card.tone}`}>
            <div className="flex items-center justify-between">
              <p className="metric-label">{card.label}</p>
              <card.icon size={16} />
            </div>
            <p className="metric-value">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-3 border-b border-slate-100 flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="px-6 pt-4 pb-1">
          <p className="text-sm text-slate-500">{tabs.find((tab) => tab.id === activeTab)?.description}</p>
        </div>

        <div className="p-6 pt-4">
          {loading ? <WorkspaceLoading message="Loading appraisal workspace..." /> : renderTabContent()}
        </div>
      </div>

      {composer.open && (
        <div className="fixed inset-0 z-[70] m-0 p-0 bg-slate-900/45">
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-5xl rounded-2xl border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Review Composer</h3>
                  <p className="text-xs text-slate-500 mt-1">Weighted appraisal form aligned to selected cycle template.</p>
                </div>
                <button
                  type="button"
                  onClick={closeComposer}
                  className="text-slate-500 hover:text-slate-700"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="max-h-[78vh] overflow-y-auto p-5">
                {composer.loading && <p className="text-sm text-slate-500">Loading review form...</p>}

                {!composer.loading && composer.error && (
                  <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                    {composer.error}
                  </div>
                )}

                {!composer.loading && composer.context && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-slate-200 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{composer.context.cycle.name}</p>
                          <p className="text-xs text-slate-500 mt-1">{composer.context.cycle.description}</p>
                          <p className="text-xs text-slate-500 mt-2">
                            Employee: {composer.context.employee.full_name} • {reviewerLabel[composer.context.reviewerType]}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 text-xs">
                          <span className={`inline-flex rounded-full px-2 py-1 font-semibold ${composerReadOnly ? 'bg-slate-100 text-slate-600' : 'bg-blue-100 text-blue-700'}`}>
                            {composerReadOnly ? 'Read Only' : 'Editable'}
                          </span>
                          <span className="inline-flex rounded-full bg-indigo-100 px-2 py-1 font-semibold text-indigo-700">
                            Score {composerScore.toFixed(2)}%
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 text-xs text-slate-500">
                        Deadline: {formatDate(composer.context.cycle.deadline)}
                      </div>
                    </div>

                    {composer.context.template.questions.map((question, index) => (
                      <div key={question.id} className="rounded-xl border border-slate-200 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {index + 1}. {question.question_text}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">Weightage: {question.weightage}%</p>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                          {[1, 2, 3, 4, 5].map((rating) => {
                            const selected = composer.answers[question.id]?.rating === rating;

                            return (
                              <button
                                key={`${question.id}-${rating}`}
                                type="button"
                                onClick={() => {
                                  if (composerReadOnly) return;
                                  setComposer((previous) => ({
                                    ...previous,
                                    answers: {
                                      ...previous.answers,
                                      [question.id]: {
                                        rating,
                                        comment: previous.answers[question.id]?.comment || '',
                                      },
                                    },
                                    fieldErrors: {
                                      ...previous.fieldErrors,
                                      [question.id]: '',
                                    },
                                  }));
                                }}
                                disabled={composerReadOnly}
                                className={`h-10 w-10 rounded-lg border text-sm font-semibold transition-colors ${
                                  selected
                                    ? 'border-indigo-600 bg-indigo-600 text-white'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                                } disabled:cursor-not-allowed disabled:opacity-60`}
                              >
                                {rating}
                              </button>
                            );
                          })}
                        </div>

                        {composer.fieldErrors[question.id] && (
                          <p className="mt-2 text-xs font-medium text-rose-600">{composer.fieldErrors[question.id]}</p>
                        )}

                        <div className="mt-3">
                          <label className="text-xs font-semibold text-slate-500">Comment</label>
                          <textarea
                            value={composer.answers[question.id]?.comment || ''}
                            onChange={(event) => {
                              if (composerReadOnly) return;
                              const value = event.target.value;
                              setComposer((previous) => ({
                                ...previous,
                                answers: {
                                  ...previous.answers,
                                  [question.id]: {
                                    rating: previous.answers[question.id]?.rating || 0,
                                    comment: value,
                                  },
                                },
                              }));
                            }}
                            disabled={composerReadOnly}
                            rows={2}
                            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-300"
                            placeholder="Optional comment"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-4">
                <button
                  onClick={closeComposer}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
                >
                  Cancel
                </button>

                <button
                  onClick={() => void submitComposer()}
                  disabled={composer.loading || composer.submitting || composerReadOnly || !composer.context}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send size={14} /> {composer.submitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {viewResponse && (
        <div className="fixed inset-0 z-[72] m-0 p-0 bg-slate-900/45">
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-4xl rounded-2xl border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Response Details</h3>
                  <p className="text-xs text-slate-500 mt-1">Review submitted ratings and comments by question weight.</p>
                </div>
                <button
                  type="button"
                  onClick={closeResponseDetails}
                  className="text-slate-500 hover:text-slate-700"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="max-h-[78vh] overflow-y-auto p-5 space-y-4">
                <div className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{viewResponse.cycle.name}</p>
                      <p className="text-xs text-slate-500 mt-1">{viewResponse.cycle.description}</p>
                      <p className="text-xs text-slate-500 mt-2">
                        {viewResponse.employee.full_name} • {reviewerLabel[viewResponse.reviewer_type]}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${responseStatusTone[viewResponse.status]}`}>
                        {viewResponse.status}
                      </span>
                      <span className={`text-sm font-bold ${ratingTone(mockPerformanceService.calculateResponseScore(viewResponse))}`}>
                        {mockPerformanceService.calculateResponseScore(viewResponse).toFixed(2)}%
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-slate-500">Submitted: {formatDateTime(viewResponse.submitted_at)}</p>
                </div>

                {viewResponse.question_responses.map((item, index) => (
                  <div key={`${viewResponse.id}-${item.question_id}`} className="rounded-xl border border-slate-200 p-4">
                    <p className="text-sm font-semibold text-slate-900">
                      {index + 1}. {item.question_text}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">Weightage: {item.question_weightage}%</p>

                    <div className="mt-3 flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <span
                          key={`${item.question_id}-${rating}`}
                          className={`h-8 w-8 rounded-md border text-xs font-semibold flex items-center justify-center ${
                            item.rating === rating
                              ? 'border-indigo-600 bg-indigo-600 text-white'
                              : 'border-slate-200 bg-white text-slate-500'
                          }`}
                        >
                          {rating}
                        </span>
                      ))}
                    </div>

                    {item.comment && (
                      <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">{item.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {cycleDialogOpen && (
        <div className="fixed inset-0 z-[73] m-0 p-0 bg-slate-900/45">
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-5xl rounded-2xl border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Create Appraisal Cycle</h3>
                  <p className="text-xs text-slate-500 mt-1">Configure review flow, templates, weights, and participants.</p>
                </div>
                <button
                  type="button"
                  onClick={closeCycleDialog}
                  className="text-slate-500 hover:text-slate-700"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="max-h-[78vh] overflow-y-auto p-5 space-y-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="text-xs font-semibold text-slate-500">Cycle Name</label>
                    <input
                      value={cycleName}
                      onChange={(event) => setCycleName(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-300"
                      placeholder="Example: Q2 2026 Performance Cycle"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="text-xs font-semibold text-slate-500">Description</label>
                    <textarea
                      value={cycleDescription}
                      onChange={(event) => setCycleDescription(event.target.value)}
                      rows={3}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-300"
                      placeholder="Cycle objective and scope"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-500">Form Opens</label>
                    <input
                      type="datetime-local"
                      value={cycleFormOpens}
                      onChange={(event) => setCycleFormOpens(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-300"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-500">Deadline</label>
                    <input
                      type="datetime-local"
                      value={cycleDeadline}
                      onChange={(event) => setCycleDeadline(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-300"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Review Configuration</p>
                      <p className="text-xs text-slate-500 mt-1">Choose enabled reviews, assign templates, and split total weightage to 100%.</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          Math.abs(cycleWeightageTotal - 100) <= 0.01
                            ? 'bg-emerald-100 text-emerald-700'
                            : cycleWeightageTotal > 100
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        Total {Number(cycleWeightageTotal.toFixed(2))}%
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                        Remaining {Number(cycleWeightageRemaining.toFixed(2))}%
                      </span>
                    </div>
                  </div>

                  {activeCycleTemplateOptions.length === 0 && (
                    <div className="px-4 pt-3">
                      <p className="text-sm font-medium text-rose-600">No active templates found. Activate or create a template first.</p>
                    </div>
                  )}

                  <div className="p-4 space-y-3">
                    {cycleReviewSections.map((section) => {
                      const row = cycleReviewDraft[section.key];
                      return (
                        <div key={section.key} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                                <input
                                  type="checkbox"
                                  checked={row.enabled}
                                  onChange={() => toggleCycleReview(section.key)}
                                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                {section.label}
                              </label>
                              <p className="mt-1 text-xs text-slate-500">{section.helper}</p>
                            </div>
                            <span
                              className={`inline-flex rounded-full px-2 py-1 text-[11px] font-semibold ${
                                row.enabled ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {row.enabled ? 'Enabled' : 'Disabled'}
                            </span>
                          </div>

                          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-[1fr_140px]">
                            <div>
                              <label className="text-xs font-semibold text-slate-500">Template</label>
                              <select
                                value={row.templateId}
                                onChange={(event) => updateCycleReview(section.key, { templateId: event.target.value })}
                                disabled={!row.enabled || activeCycleTemplateOptions.length === 0}
                                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-300 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                <option value="">Select template</option>
                                {activeCycleTemplateOptions.map((template) => (
                                  <option key={`${section.key}-${template.id}`} value={template.id}>
                                    {template.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="text-xs font-semibold text-slate-500">Weightage %</label>
                              <input
                                type="number"
                                min={0}
                                max={100}
                                step={1}
                                value={row.weightage}
                                onChange={(event) => updateCycleReview(section.key, { weightage: event.target.value })}
                                disabled={!row.enabled}
                                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-300 disabled:cursor-not-allowed disabled:opacity-60"
                                placeholder="0"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Participants</p>
                      <p className="text-xs text-slate-500 mt-1">
                        Select employees included in this cycle. {cycleParticipants.length} selected.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                          cycleClientAssignmentsComplete
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {cycleClientAssignmentsComplete ? 'Client Mapping Complete' : 'Client Mapping Pending'}
                      </span>
                      <button
                        type="button"
                        onClick={toggleAllCycleParticipants}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300"
                      >
                        {allCycleParticipantsSelected ? 'Clear All' : 'Select All'}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 p-4 xl:grid-cols-[1.1fr_0.9fr]">
                    <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
                      <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
                        <Search size={15} className="text-slate-400" />
                        <input
                          value={cycleParticipantQuery}
                          onChange={(event) => setCycleParticipantQuery(event.target.value)}
                          placeholder="Search participants"
                          className="w-full text-sm bg-transparent outline-none"
                        />
                      </div>

                      <div className="mt-3 max-h-[260px] overflow-y-auto space-y-2 pr-1">
                        {filteredCycleParticipants.length === 0 && (
                          <p className="text-sm text-slate-500">No participants found for this search.</p>
                        )}
                        {filteredCycleParticipants.map((participant) => {
                          const selected = cycleParticipants.includes(participant.id);
                          return (
                            <label
                              key={participant.id}
                              className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2 text-sm transition-colors ${
                                selected
                                  ? 'border-indigo-200 bg-indigo-50/80'
                                  : 'border-slate-200 bg-white hover:border-slate-300'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={selected}
                                onChange={() => toggleCycleParticipant(participant.id)}
                                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                              />
                              <span className="min-w-0">
                                <span className="block font-semibold text-slate-900">{participant.full_name}</span>
                                <span className="block truncate text-xs text-slate-500">
                                  {participant.designation} • {participant.email}
                                </span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-white p-3">
                      <div className="flex items-center gap-2">
                        <Building2 size={14} className="text-slate-500" />
                        <p className="text-sm font-semibold text-slate-900">Client Assignment</p>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">Map only employees that should receive client review in this cycle. Others can be excluded.</p>

                      <div className="mt-3 max-h-[260px] overflow-y-auto space-y-2 pr-1">
                        {selectedCycleParticipants.length === 0 && (
                          <p className="text-sm text-slate-500">Select participants to assign clients.</p>
                        )}
                        {selectedCycleParticipants.map((participant) => (
                          <div key={`client-map-${participant.id}`} className="rounded-lg border border-slate-200 bg-slate-50/60 p-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-900">{participant.full_name}</p>
                                <p className="truncate text-xs text-slate-500">{participant.designation}</p>
                              </div>
                              <select
                                value={cycleParticipantClientMap[participant.id] || ''}
                                onChange={(event) => updateParticipantClient(participant.id, event.target.value)}
                                className="w-[185px] rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-indigo-300"
                              >
                                <option value="">No client in this cycle</option>
                                {cycleClientOptions.map((client) => (
                                  <option key={`participant-${participant.id}-client-${client.id}`} value={client.id}>
                                    {client.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={cycleIsActive}
                    onChange={(event) => setCycleIsActive(event.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  Set cycle as active on creation
                </label>

                {cycleError && <p className="text-sm font-medium text-rose-600">{cycleError}</p>}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-4">
                <button
                  onClick={closeCycleDialog}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
                >
                  Cancel
                </button>
                <button
                  onClick={() => void createCycle()}
                  disabled={cycleSubmitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Plus size={14} /> {cycleSubmitting ? 'Creating...' : 'Create Cycle'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {templateDialogOpen && (
        <div className="fixed inset-0 z-[74] m-0 p-0 bg-slate-900/45">
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <h3 className="text-lg font-bold text-slate-900">Create Template</h3>
                <button
                  type="button"
                  onClick={closeTemplateDialog}
                  className="text-slate-500 hover:text-slate-700"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="max-h-[72vh] overflow-y-auto p-5 space-y-5">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Template Name</label>
                  <input
                    value={templateName}
                    onChange={(event) => setTemplateName(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-300"
                    placeholder="Example: Leadership 360 Template"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500">Description</label>
                  <textarea
                    value={templateDescription}
                    onChange={(event) => setTemplateDescription(event.target.value)}
                    rows={3}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-300"
                    placeholder="Template purpose and evaluation focus"
                  />
                </div>

                <div className="rounded-xl border border-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Questions</p>
                      <p className="text-xs text-slate-500 mt-1">Add weighted questions for this template. Total must be exactly 100%.</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          Math.round(templateWeightageTotal) === 100
                            ? 'bg-emerald-100 text-emerald-700'
                            : templateWeightageTotal > 100
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        Total {templateWeightageTotal}%
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                        Remaining {templateWeightageRemaining}%
                      </span>
                      <button
                        type="button"
                        onClick={addTemplateQuestion}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        <Plus size={13} /> Add Question
                      </button>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    {templateQuestions.map((question, index) => (
                      <div key={question.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Question {index + 1}</p>
                          <button
                            type="button"
                            onClick={() => removeTemplateQuestion(question.id)}
                            disabled={templateQuestions.length === 1}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 size={12} /> Remove
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_140px]">
                          <div>
                            <label className="text-xs font-semibold text-slate-500">Question Text</label>
                            <input
                              value={question.question_text}
                              onChange={(event) => updateTemplateQuestion(question.id, 'question_text', event.target.value)}
                              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-300"
                              placeholder="Example: How well did this person deliver outcomes this cycle?"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-semibold text-slate-500">Weightage %</label>
                            <input
                              type="number"
                              min={1}
                              max={100}
                              step={1}
                              value={question.weightage}
                              onChange={(event) => updateTemplateQuestion(question.id, 'weightage', event.target.value)}
                              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-300"
                              placeholder="0"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {templateError && <p className="text-sm font-medium text-rose-600">{templateError}</p>}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-4">
                <button
                  onClick={closeTemplateDialog}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
                >
                  Cancel
                </button>
                <button
                  onClick={() => void createTemplate()}
                  disabled={templateSubmitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Plus size={14} /> {templateSubmitting ? 'Creating...' : 'Create Template'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
