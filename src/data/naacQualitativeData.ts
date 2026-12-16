import { getStoredInstitutionMode } from './institutionHierarchyData';
import type { MetricFormFieldValue } from './naacFrameworkData';

export type QualitativeApprovalStatus =
  | 'draft'
  | 'in_review'
  | 'changes_requested'
  | 'approved';

export interface QualitativeWebLink {
  id: string;
  label: string;
  url: string;
}

export interface QualitativeApprovalHistoryEntry {
  stepNumber: number;
  roleLabel: string;
  actedBy: string;
  actedAt: string;
  action: 'submitted' | 'approved' | 'rejected' | 'resubmitted' | 'reopened';
  note?: string;
  bundledDocCount?: number;
}

export interface NaacQualitativeResponse {
  id: string; // `${cycleId}::${metricCode}`
  cycleId: string;
  metricCode: string;
  criterionCode: string;
  keyIndicatorCode: string;
  answerHtml: string;
  answerPlainText: string;
  wordCount: number;
  wordLimit: number;
  /** Additional Form Builder field values configured in Framework Master */
  customFieldValues?: Record<string, MetricFormFieldValue>;
  additionalWebLinks: QualitativeWebLink[];
  bundledDocumentIds: string[];
  status: QualitativeApprovalStatus;
  workflowId?: string;
  currentStepIndex: number;
  rejectedAtStepIndex?: number;
  feedbackReason?: string;
  authorName: string;
  authorRole: string;
  lastEditedBy: string;
  lastEditedAt: string;
  submittedBy?: string;
  submittedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  version: number;
  approvalHistory: QualitativeApprovalHistoryEntry[];
}

const QUALITATIVE_STORAGE_PREFIX = 'naac_qualitative_responses_v1_';

const getScopedQualitativeKey = (): string => {
  return `${QUALITATIVE_STORAGE_PREFIX}${getStoredInstitutionMode()}`;
};

export const makeQualitativeResponseId = (cycleId: string, metricCode: string): string =>
  `${cycleId}::${metricCode}`;

/**
 * Extract plain text and accurate word count from TipTap HTML
 */
export const extractPlainTextAndWordCount = (
  html: string
): { plainText: string; wordCount: number } => {
  if (!html || !html.trim()) {
    return { plainText: '', wordCount: 0 };
  }
  const withSpaces = html
    .replace(/<\/(p|div|li|h1|h2|h3|h4|h5|h6|br|tr)>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();

  if (!withSpaces) {
    return { plainText: '', wordCount: 0 };
  }
  const words = withSpaces.split(/\s+/).filter(Boolean);
  return { plainText: withSpaces, wordCount: words.length };
};

/**
 * NAAC SSR word limits for QlM metrics:
 * - 7.2.1 (Best Practices) and 7.3.1 (Institutional Distinctiveness) allow up to 1,000 words
 * - All standard RAF QlM metrics have a 500-word ceiling
 */
export const getWordLimitForMetric = (metricCode: string): number => {
  if (metricCode === '7.2.1' || metricCode === '7.3.1') {
    return 1000;
  }
  return 500;
};

/**
 * NAAC-aligned drafting guidance & optional starter template for QlM metrics
 */
export const getQualitativeGuidanceForMetric = (
  metricCode: string
): {
  hint: string;
  templateLabel?: string;
  templateHtml?: string;
} => {
  if (metricCode === '7.2.1') {
    return {
      hint: 'Describe two institutional best practices in the official NAAC format: Title, Objectives, Context, Practice, Evidence of Success, and Problems Encountered.',
      templateLabel: 'Insert NAAC Best Practice Format',
      templateHtml:
        '<h3>Best Practice 1: [Title of the Practice]</h3><p><strong>1. Objectives of the Practice:</strong> </p><p><strong>2. The Context:</strong> </p><p><strong>3. The Practice:</strong> </p><p><strong>4. Evidence of Success:</strong> </p><p><strong>5. Problems Encountered and Resources Required:</strong> </p><h3>Best Practice 2: [Title of the Practice]</h3><p><strong>1. Objectives of the Practice:</strong> </p><p><strong>2. The Context:</strong> </p><p><strong>3. The Practice:</strong> </p><p><strong>4. Evidence of Success:</strong> </p><p><strong>5. Problems Encountered and Resources Required:</strong> </p>',
    };
  }
  if (metricCode === '7.3.1') {
    return {
      hint: 'Portray the performance of the institution in one area distinctive to its priority and thrust (up to 1,000 words), supported by institutional links and evidence.',
      templateLabel: 'Insert Distinctiveness Structure',
      templateHtml:
        '<p><strong>Institutional Vision &amp; Thrust Area:</strong> </p><p><strong>Key Initiatives &amp; Implementation:</strong> </p><p><strong>Measurable Outcomes &amp; Community Impact:</strong> </p>',
    };
  }
  if (metricCode === '1.1.1') {
    return {
      hint: 'Explain how the institution ensures effective curriculum planning and delivery: academic calendar, timetable allocation, lesson plans, pedagogical monitoring, and continuous internal assessment.',
      templateLabel: 'Insert 1.1.1 Outline',
      templateHtml:
        '<p><strong>Curriculum Planning &amp; Academic Calendar:</strong> </p><p><strong>Structured Delivery &amp; Lesson Plans:</strong> </p><p><strong>Monitoring, Feedback &amp; Continuous Improvement:</strong> </p>',
    };
  }
  return {
    hint: 'Write a concise, evidence-backed narrative within the NAAC word limit. Supporting documents uploaded to this metric are shown below for reference.',
    templateLabel: 'Insert Structured Outline',
    templateHtml:
      '<p><strong>Institutional Policy &amp; Mechanism:</strong> </p><p><strong>Key Initiatives &amp; Execution:</strong> </p><p><strong>Outcomes &amp; Supporting Evidence:</strong> </p>',
  };
};

export const getStoredQualitativeResponses = (): NaacQualitativeResponse[] => {
  try {
    const raw = localStorage.getItem(getScopedQualitativeKey());
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveAllQualitativeResponses = (items: NaacQualitativeResponse[]): void => {
  try {
    localStorage.setItem(getScopedQualitativeKey(), JSON.stringify(items));
  } catch (err) {
    console.warn('Could not save qualitative responses to localStorage', err);
  }
  window.dispatchEvent(new Event('naac-qualitative-updated'));
  window.dispatchEvent(new Event('storage'));
};

export const getQualitativeResponsesForCycle = (cycleId: string): NaacQualitativeResponse[] => {
  return getStoredQualitativeResponses().filter((r) => r.cycleId === cycleId);
};

export const getQualitativeResponseForMetric = (
  cycleId: string,
  metricCode: string
): NaacQualitativeResponse | undefined => {
  const targetId = makeQualitativeResponseId(cycleId, metricCode);
  return getStoredQualitativeResponses().find((r) => r.id === targetId);
};

/**
 * Save or update a QlM qualitative answer draft + bundled supporting document IDs
 */
export const saveQualitativeDraft = (payload: {
  cycleId: string;
  metricCode: string;
  criterionCode: string;
  keyIndicatorCode: string;
  answerHtml: string;
  wordLimitOverride?: number;
  customFieldValues?: Record<string, MetricFormFieldValue>;
  additionalWebLinks: QualitativeWebLink[];
  bundledDocumentIds: string[];
  editorName: string;
  editorRole: string;
}): NaacQualitativeResponse => {
  const all = getStoredQualitativeResponses();
  const id = makeQualitativeResponseId(payload.cycleId, payload.metricCode);
  const existingIdx = all.findIndex((r) => r.id === id);
  const now = new Date().toISOString();
  const { plainText, wordCount } = extractPlainTextAndWordCount(payload.answerHtml);
  const wordLimit = payload.wordLimitOverride || getWordLimitForMetric(payload.metricCode);

  const cleanLinks = (payload.additionalWebLinks || []).filter(
    (l) => l.url.trim().length > 0 || l.label.trim().length > 0
  );

  if (existingIdx >= 0) {
    const prev = all[existingIdx];
    const updated: NaacQualitativeResponse = {
      ...prev,
      criterionCode: payload.criterionCode,
      keyIndicatorCode: payload.keyIndicatorCode,
      answerHtml: payload.answerHtml,
      answerPlainText: plainText,
      wordCount,
      wordLimit,
      customFieldValues: payload.customFieldValues,
      additionalWebLinks: cleanLinks,
      bundledDocumentIds: Array.from(new Set(payload.bundledDocumentIds)),
      lastEditedBy: payload.editorName,
      lastEditedAt: now,
    };
    all[existingIdx] = updated;
    saveAllQualitativeResponses(all);
    return updated;
  }

  const created: NaacQualitativeResponse = {
    id,
    cycleId: payload.cycleId,
    metricCode: payload.metricCode,
    criterionCode: payload.criterionCode,
    keyIndicatorCode: payload.keyIndicatorCode,
    answerHtml: payload.answerHtml,
    answerPlainText: plainText,
    wordCount,
    wordLimit,
    customFieldValues: payload.customFieldValues,
    additionalWebLinks: cleanLinks,
    bundledDocumentIds: Array.from(new Set(payload.bundledDocumentIds)),
    status: 'draft',
    currentStepIndex: 0,
    authorName: payload.editorName,
    authorRole: payload.editorRole,
    lastEditedBy: payload.editorName,
    lastEditedAt: now,
    version: 1,
    approvalHistory: [],
  };

  all.push(created);
  saveAllQualitativeResponses(all);
  return created;
};

/**
 * Submit (or resubmit) a Qualitative Answer for independent multi-stage approval
 * (Supporting documents keep their own completely separate approval status)
 */
export const submitQualitativePackageForApproval = (payload: {
  cycleId: string;
  metricCode: string;
  criterionCode: string;
  keyIndicatorCode: string;
  answerHtml: string;
  wordLimitOverride?: number;
  customFieldValues?: Record<string, MetricFormFieldValue>;
  additionalWebLinks: QualitativeWebLink[];
  bundledDocumentIds?: string[];
  submittedBy: string;
  submittedRole: string;
  workflowId?: string;
  submissionNote?: string;
  autoApprove?: boolean;
}): NaacQualitativeResponse => {
  const all = getStoredQualitativeResponses();
  const id = makeQualitativeResponseId(payload.cycleId, payload.metricCode);
  const existingIdx = all.findIndex((r) => r.id === id);
  const now = new Date().toISOString();
  const { plainText, wordCount } = extractPlainTextAndWordCount(payload.answerHtml);
  const wordLimit = payload.wordLimitOverride || getWordLimitForMetric(payload.metricCode);
  const cleanLinks = (payload.additionalWebLinks || []).filter(
    (l) => l.url.trim().length > 0 || l.label.trim().length > 0
  );

  const prev = existingIdx >= 0 ? all[existingIdx] : undefined;
  const isResubmission = prev?.status === 'changes_requested';
  const nextVersion = isResubmission ? (prev?.version || 1) + 1 : prev?.version || 1;

  const historyEntry: QualitativeApprovalHistoryEntry = {
    stepNumber: 1,
    roleLabel: isResubmission ? 'Author Resubmission' : 'Answer Submission',
    actedBy: payload.submittedBy,
    actedAt: now,
    action: isResubmission ? 'resubmitted' : 'submitted',
    note:
      payload.submissionNote?.trim() ||
      (isResubmission
        ? 'Revised and resubmitted qualitative answer for approval'
        : 'Submitted qualitative answer for approval'),
  };

  const nextResponse: NaacQualitativeResponse = {
    id,
    cycleId: payload.cycleId,
    metricCode: payload.metricCode,
    criterionCode: payload.criterionCode,
    keyIndicatorCode: payload.keyIndicatorCode,
    answerHtml: payload.answerHtml,
    answerPlainText: plainText,
    wordCount,
    wordLimit,
    customFieldValues: payload.customFieldValues,
    additionalWebLinks: cleanLinks,
    bundledDocumentIds: [],
    status: payload.autoApprove ? 'approved' : 'in_review',
    workflowId: payload.workflowId,
    currentStepIndex: 0,
    rejectedAtStepIndex: undefined,
    feedbackReason: undefined,
    authorName: prev?.authorName || payload.submittedBy,
    authorRole: prev?.authorRole || payload.submittedRole,
    lastEditedBy: payload.submittedBy,
    lastEditedAt: now,
    submittedBy: payload.submittedBy,
    submittedAt: now,
    approvedBy: payload.autoApprove ? payload.submittedBy : undefined,
    approvedAt: payload.autoApprove ? now : undefined,
    version: nextVersion,
    approvalHistory: [...(prev?.approvalHistory || []), historyEntry],
  };

  if (existingIdx >= 0) {
    all[existingIdx] = nextResponse;
  } else {
    all.push(nextResponse);
  }
  saveAllQualitativeResponses(all);

  return nextResponse;
};

/**
 * Advance a Qualitative Answer by 1 workflow stage (independent of supporting documents)
 */
export const advanceQualitativePackageStep = (
  cycleId: string,
  metricCode: string,
  totalSteps: number,
  currentStepIndex: number,
  roleLabel: string,
  approverName: string,
  workflowId?: string,
  note?: string
): { isNowFinalApproved: boolean; nextStepIndex: number; syncedDocCount: number } => {
  const all = getStoredQualitativeResponses();
  const id = makeQualitativeResponseId(cycleId, metricCode);
  const idx = all.findIndex((r) => r.id === id);
  const nextStepIndex = currentStepIndex + 1;
  const isNowFinalApproved = nextStepIndex >= Math.max(1, totalSteps);
  const now = new Date().toISOString();

  if (idx < 0) {
    return { isNowFinalApproved: false, nextStepIndex, syncedDocCount: 0 };
  }

  const target = all[idx];

  target.workflowId = workflowId || target.workflowId;
  target.currentStepIndex = nextStepIndex;
  target.rejectedAtStepIndex = undefined;
  target.feedbackReason = undefined;
  if (isNowFinalApproved) {
    target.status = 'approved';
    target.approvedBy = approverName;
    target.approvedAt = now;
  } else {
    target.status = 'in_review';
  }
  target.approvalHistory = [
    ...(target.approvalHistory || []),
    {
      stepNumber: currentStepIndex + 1,
      roleLabel,
      actedBy: approverName,
      actedAt: now,
      action: 'approved',
      note: note?.trim() || 'Approved qualitative answer',
    },
  ];

  all[idx] = target;
  saveAllQualitativeResponses(all);

  return { isNowFinalApproved, nextStepIndex, syncedDocCount: 0 };
};

/**
 * Request changes / reject a Qualitative Answer (independent of supporting documents)
 */
export const rejectQualitativePackageStep = (
  cycleId: string,
  metricCode: string,
  currentStepIndex: number,
  roleLabel: string,
  reviewerName: string,
  workflowId?: string,
  reason: string = 'Changes requested by reviewer'
): { syncedDocCount: number } => {
  const all = getStoredQualitativeResponses();
  const id = makeQualitativeResponseId(cycleId, metricCode);
  const idx = all.findIndex((r) => r.id === id);
  const now = new Date().toISOString();

  if (idx < 0) return { syncedDocCount: 0 };

  const target = all[idx];
  const cleanReason = reason.trim() || 'Changes requested by reviewer';

  target.workflowId = workflowId || target.workflowId;
  target.currentStepIndex = currentStepIndex;
  target.rejectedAtStepIndex = currentStepIndex;
  target.status = 'changes_requested';
  target.feedbackReason = cleanReason;
  target.approvalHistory = [
    ...(target.approvalHistory || []),
    {
      stepNumber: currentStepIndex + 1,
      roleLabel,
      actedBy: reviewerName,
      actedAt: now,
      action: 'rejected',
      note: cleanReason,
    },
  ];

  all[idx] = target;
  saveAllQualitativeResponses(all);

  return { syncedDocCount: 0 };
};

/**
 * Reopen an approved or in-review qualitative answer back to draft for revisions
 */
export const reopenQualitativeResponseToDraft = (
  cycleId: string,
  metricCode: string,
  editorName: string
): void => {
  const all = getStoredQualitativeResponses();
  const id = makeQualitativeResponseId(cycleId, metricCode);
  const idx = all.findIndex((r) => r.id === id);
  if (idx < 0) return;

  const now = new Date().toISOString();
  const target = all[idx];
  target.status = 'draft';
  target.currentStepIndex = 0;
  target.rejectedAtStepIndex = undefined;
  target.lastEditedBy = editorName;
  target.lastEditedAt = now;
  target.approvalHistory = [
    ...(target.approvalHistory || []),
    {
      stepNumber: 1,
      roleLabel: 'Reopened for Editing',
      actedBy: editorName,
      actedAt: now,
      action: 'reopened',
      note: 'Reopened qualitative response as editable draft',
      bundledDocCount: target.bundledDocumentIds?.length || 0,
    },
  ];

  all[idx] = target;
  saveAllQualitativeResponses(all);
};

/**
 * Reset all qualitative responses for the active demo mode back to editable Draft
 */
export const resetQualitativeDemoData = (): void => {
  const all = getStoredQualitativeResponses();
  if (all.length === 0) return;
  const reset = all.map((r) => ({
    ...r,
    status: 'draft' as QualitativeApprovalStatus,
    currentStepIndex: 0,
    rejectedAtStepIndex: undefined,
    feedbackReason: undefined,
    approvedBy: undefined,
    approvedAt: undefined,
    approvalHistory: [],
  }));
  saveAllQualitativeResponses(reset);
};

/**
 * Summary stats for QlM narratives within an SSR cycle
 */
export const getQualitativeStatsForCycle = (
  cycleId: string,
  qlmMetricCodes: string[]
): {
  total: number;
  approved: number;
  inReview: number;
  changesRequested: number;
  draft: number;
  notStarted: number;
  answeredCount: number;
} => {
  const responses = getQualitativeResponsesForCycle(cycleId);
  const byCode = new Map(responses.map((r) => [r.metricCode, r]));
  let approved = 0;
  let inReview = 0;
  let changesRequested = 0;
  let draft = 0;
  let notStarted = 0;

  qlmMetricCodes.forEach((code) => {
    const r = byCode.get(code);
    if (!r || r.wordCount === 0) {
      notStarted += 1;
    } else if (r.status === 'approved') {
      approved += 1;
    } else if (r.status === 'in_review') {
      inReview += 1;
    } else if (r.status === 'changes_requested') {
      changesRequested += 1;
    } else {
      draft += 1;
    }
  });

  const total = qlmMetricCodes.length;
  return {
    total,
    approved,
    inReview,
    changesRequested,
    draft,
    notStarted,
    answeredCount: total - notStarted,
  };
};

// End of qualitative response store
