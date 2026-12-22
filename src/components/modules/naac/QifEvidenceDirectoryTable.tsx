import React, { useState, useEffect, useRef } from 'react';
import {
  FolderOpen,
  ChevronRight,
  ChevronDown,
  FileText,
  Layers,
  Sparkles,
  Copy,
  Pencil,
  ExternalLink,
  Trash2,
  X,
  Search,
  Plus,
  Upload,
  CheckCircle2,
  Check,
  Eye,
  EyeOff,
  AlertCircle,
  Lock,
  History,
  PenLine,
  Clock,
  MessageSquareWarning,
  Users
} from 'lucide-react';
import {
  NaacEvidenceDocument,
  getStoredNaacDocuments,
  addOrUpdateNaacDocument,
  deleteNaacDocument,
  advanceDocumentWorkflowStep,
  rejectDocumentWorkflowStep,
  resubmitRejectedDocument,
  SAMPLE_PDF_URL
} from '../../../data/naacDmsData';
import { getActiveNaacFrameworkLists } from '../../../data/naacFrameworkData';
import { openFileInNewTab, generateCompiledNaacIndexPdfDataUrl } from '../../../utils/fileHelper';
import {
  getResolvedWorkflowForScope,
  getStageApproversDisplay,
  getWorkflowStepInfoForDocument,
} from '../../../data/approvalWorkflowData';
import { getStoredAuthUser } from '../../../services/authService';
import { ApprovalProgressDots } from '../../common/ApprovalProgressDots';
import { EditActionButton, DeleteActionButton } from '../../common/RowActionButtons';
import { InstitutionLogoBadge } from '../../common/InstitutionLogoBadge';
import {
  getStoredInstitutionMode,
  getActiveInstitutionProfile,
  MULTI_COLLEGE_UNIVERSITY_PROFILE,
  type InstitutionDemoMode,
} from '../../../data/institutionHierarchyData';
import { getStoredUsers } from '../../../data/userRoleData';
import {
  getStoredCriteriaAllocations,
  resolveCriterionOwners,
  resolveMetricOwners,
  type StoredCriteriaAllocations,
} from '../../../data/naacCriteriaAllocationData';
import {
  NaacQualitativeResponse,
  getQualitativeResponsesForCycle,
  submitQualitativePackageForApproval,
  advanceQualitativePackageStep,
  rejectQualitativePackageStep,
} from '../../../data/naacQualitativeData';
import {
  NaacQuantitativeResponse,
  getQuantitativeResponsesForCycle,
  getQnmSchemaForMetric,
  computeQnmSummary,
  summarizeCustomFieldValues,
  submitQuantitativeAnswerForApproval,
  advanceQuantitativeAnswerStep,
  rejectQuantitativeAnswerStep,
} from '../../../data/naacQuantitativeData';
import {
  QualitativeResponseDrawer,
  QualitativeMetricTarget,
} from './QualitativeResponseDrawer';
import { QuantitativeResponseDrawer } from './QuantitativeResponseDrawer';
import { DynamicFieldsSummaryView } from './DynamicFormFieldsRenderer';

interface QifEvidenceDirectoryTableProps {
  cycleId: string;
  cycleNumber: string;
  yearFrom: string;
  yearTo: string;
  regime?: 'raf_7' | 'binary_10';
  initialCriterionCode?: string;
  initialMetricCode?: string;
  initialToastMessage?: string;
  readOnly?: boolean;
}

export const QifEvidenceDirectoryTable: React.FC<QifEvidenceDirectoryTableProps> = ({
  cycleId,
  cycleNumber,
  yearFrom,
  yearTo,
  regime = 'raf_7',
  initialCriterionCode,
  initialMetricCode,
  initialToastMessage,
  readOnly = false,
}) => {
  const isBinaryRegime = regime === 'binary_10';
  const [demoMode, setDemoMode] = useState<InstitutionDemoMode>(() => getStoredInstitutionMode());
  const [frameworkRevision, setFrameworkRevision] = useState(0);
  const activeFramework = React.useMemo(
    () => getActiveNaacFrameworkLists(demoMode, regime, cycleId),
    [demoMode, regime, cycleId, frameworkRevision]
  );
  const NAAC_CRITERIA_SUMMARY = activeFramework.criteria;
  const KEY_INDICATORS = activeFramework.keyIndicators;
  const NAAC_METRICS_LIST = activeFramework.metrics;
  const isUniversity3Tier = demoMode === 'multi_college_university';
  const activeInstitutionProfile = getActiveInstitutionProfile();
  const [authUser, setAuthUser] = useState(() => getStoredAuthUser());
  const [documents, setDocuments] = useState<NaacEvidenceDocument[]>(() => getStoredNaacDocuments());
  const [qualitativeResponses, setQualitativeResponses] = useState<NaacQualitativeResponse[]>(() =>
    getQualitativeResponsesForCycle(cycleId)
  );
  const [quantitativeResponses, setQuantitativeResponses] = useState<NaacQuantitativeResponse[]>(() =>
    getQuantitativeResponsesForCycle(cycleId)
  );
  const [activeQualitativeMetric, setActiveQualitativeMetric] =
    useState<QualitativeMetricTarget | null>(null);
  const [activeQuantitativeMetric, setActiveQuantitativeMetric] =
    useState<QualitativeMetricTarget | null>(null);
  const [metricTypeFilter, setMetricTypeFilter] = useState<'ALL' | 'QlM' | 'QnM'>('ALL');
  const [myAssignedOnly, setMyAssignedOnly] = useState(false);
  const [allocations, setAllocations] = useState<StoredCriteriaAllocations>(() =>
    getStoredCriteriaAllocations(getStoredInstitutionMode())
  );
  const [activeUsersList, setActiveUsersList] = useState(() =>
    getStoredUsers(getStoredInstitutionMode()).filter((u) => u.status === 'active')
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [criterionFilter, setCriterionFilter] = useState<string>('ALL');
  const isQualitativeCaptureEnabled = !isBinaryRegime;

  // Resolve current non-Super-Admin user ID (works for both Manage Users login and Demo Settings persona switch)
  const effectiveAuthUserId = React.useMemo(() => {
    if (!authUser || authUser.isSuperAdmin) return undefined;
    if (authUser.id) return authUser.id;
    const matched = activeUsersList.find(
      (u) =>
        (authUser.email && u.email.toLowerCase() === authUser.email.toLowerCase()) ||
        (authUser.name && u.name.toLowerCase() === authUser.name.toLowerCase())
    );
    return matched?.id;
  }, [authUser, activeUsersList]);

  // Criteria / Attributes where the logged-in user is assigned as Head or Team member
  const assignedCriterionCodes = React.useMemo(() => {
    if (!effectiveAuthUserId) return new Set<string>();
    const set = new Set<string>();
    NAAC_CRITERIA_SUMMARY.forEach((crit) => {
      const owners = resolveCriterionOwners(
        cycleId,
        regime,
        crit.code,
        allocations,
        activeUsersList,
        demoMode
      );
      if (owners.userIds.includes(effectiveAuthUserId)) {
        set.add(crit.code);
      }
    });
    return set;
  }, [
    effectiveAuthUserId,
    NAAC_CRITERIA_SUMMARY,
    cycleId,
    regime,
    allocations,
    activeUsersList,
    demoMode,
  ]);

  // If this user is assigned to specific Criterion/Attribute team(s), automatically show ONLY those criteria
  const isScopedToAssignedCriteria = false;

  const visibleCriteria = React.useMemo(
    () =>
      isScopedToAssignedCriteria
        ? NAAC_CRITERIA_SUMMARY.filter((c) => assignedCriterionCodes.has(c.code))
        : NAAC_CRITERIA_SUMMARY,
    [isScopedToAssignedCriteria, NAAC_CRITERIA_SUMMARY, assignedCriterionCodes]
  );

  const visibleMetrics = React.useMemo(
    () =>
      isScopedToAssignedCriteria
        ? NAAC_METRICS_LIST.filter((m) => assignedCriterionCodes.has(m.criterionCode))
        : NAAC_METRICS_LIST,
    [isScopedToAssignedCriteria, NAAC_METRICS_LIST, assignedCriterionCodes]
  );

  const qualitativeByMetric = React.useMemo(() => {
    const map = new Map<string, NaacQualitativeResponse>();
    qualitativeResponses.forEach((r) => {
      map.set(r.metricCode, r);
    });
    return map;
  }, [qualitativeResponses]);

  const quantitativeByMetric = React.useMemo(() => {
    const map = new Map<string, NaacQuantitativeResponse>();
    quantitativeResponses.forEach((r) => {
      map.set(r.metricCode, r);
    });
    return map;
  }, [quantitativeResponses]);

  const normalizeUniversitySchoolId = (sid?: string, sname?: string): string | undefined => {
    const id = (sid || '').toLowerCase();
    const nm = (sname || '').toLowerCase();
    if (id === 'school-eng' || id === 'school-tech' || id === 'sch-tech' || nm.includes('engineering') || nm.includes('technology')) {
      return 'school-eng';
    }
    if (id === 'school-biz' || id === 'school-mgmt' || id === 'sch-mgmt' || nm.includes('business') || nm.includes('commerce')) {
      return 'school-biz';
    }
    if (id === 'school-design' || id === 'school-arts' || id === 'sch-arts' || id === 'school-health' || nm.includes('design') || nm.includes('media')) {
      return 'school-design';
    }
    return sid;
  };

  // Determine active user's hierarchical scope level:
  // 'university' -> sees College dropdown (in University mode) or Department dropdown (in Single College mode)
  // 'college'    -> Constituent College Dean / College IQAC: locked to their college, sees Department dropdown
  // 'department' -> Faculty / Dept HOD / Dept IQAC: locked strictly to their own department's documents
  const userScopeLevel: 'university' | 'college' | 'department' = (() => {
    if (!authUser || authUser.isSuperAdmin || (!authUser.id && authUser.username === 'admin')) {
      return 'university';
    }
    const rid = authUser.roleId || '';
    if (['faculty', 'hod', 'department_iqac'].includes(rid)) {
      return 'department';
    }
    if (isUniversity3Tier && ['dean', 'college_iqac'].includes(rid)) {
      return 'college';
    }
    return 'university';
  })();

  // Resolve locked college for College / Department roles in Multi-College University
  const lockedCollegeObj = (() => {
    if (!isUniversity3Tier || userScopeLevel === 'university') return undefined;
    let sid = normalizeUniversitySchoolId(authUser?.schoolId, authUser?.schoolName);
    if (!sid && authUser?.id) {
      const matched = getStoredUsers('multi_college_university').find((u) => u.id === authUser.id);
      const asg = matched?.assignments?.find((a) => Boolean(a.schoolId) || Boolean(a.schoolName));
      sid = normalizeUniversitySchoolId(asg?.schoolId, asg?.schoolName);
    }
    return (
      MULTI_COLLEGE_UNIVERSITY_PROFILE.schools.find((s) => s.id === sid) ||
      MULTI_COLLEGE_UNIVERSITY_PROFILE.schools[0]
    );
  })();

  const [isCollegeDropdownOpen, setIsCollegeDropdownOpen] = useState(false);
  const [naacReadyDocIds, setNaacReadyDocIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('naac_ready_doc_ids');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const toggleNaacReadyDoc = (docId: string) => {
    setNaacReadyDocIds((prev) => {
      const next = prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId];
      try {
        localStorage.setItem('naac_ready_doc_ids', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };
  const [collegeFilter, setCollegeFilter] = useState<string>(() => {
    try {
      return localStorage.getItem('naac_selected_school_filter') || 'ALL';
    } catch {
      return 'ALL';
    }
  });
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');

  // Resolve available departments for the active scope
  const scopedDepartmentsList = (() => {
    if (isUniversity3Tier) {
      if (lockedCollegeObj) return lockedCollegeObj.departments;
      if (collegeFilter !== 'ALL') {
        return (
          MULTI_COLLEGE_UNIVERSITY_PROFILE.schools.find((s) => s.id === collegeFilter)?.departments ||
          []
        );
      }
      return MULTI_COLLEGE_UNIVERSITY_PROFILE.departments;
    }
    return activeInstitutionProfile.departments;
  })();

  // Resolve locked department for Department-level users (Faculty / Dept HOD / Dept IQAC)
  const lockedDepartmentObj = (() => {
    if (userScopeLevel !== 'department') return undefined;
    const pool = lockedCollegeObj ? lockedCollegeObj.departments : activeInstitutionProfile.departments;
    if (authUser?.departmentId) {
      const byId = pool.find((d) => d.id === authUser.departmentId);
      if (byId) return byId;
    }
    let deptName = authUser?.departmentName;
    if (!deptName && authUser?.id) {
      const matched = getStoredUsers(demoMode).find((u) => u.id === authUser.id);
      const asg = matched?.assignments?.find((a) => Boolean(a.departmentName) && a.departmentName !== 'All Departments');
      deptName = asg?.departmentName || matched?.departmentOrSchool;
    }
    if (deptName && deptName !== 'All Departments') {
      const low = deptName.toLowerCase();
      const byName = pool.find(
        (d) =>
          d.name.toLowerCase().includes(low) ||
          low.includes(d.name.replace(/^Department of\s+/i, '').toLowerCase()) ||
          (low.includes('cse') && d.code.toLowerCase() === 'cse')
      );
      if (byName) return byName;
    }
    return pool[0];
  })();

  useEffect(() => {
    const syncScope = () => {
      setDemoMode(getStoredInstitutionMode());
      setAuthUser(getStoredAuthUser());
      setCollegeFilter('ALL');
      setDepartmentFilter('ALL');
      setFrameworkRevision((r) => r + 1);
    };
    const syncFramework = () => setFrameworkRevision((r) => r + 1);
    window.addEventListener('auth-changed', syncScope);
    window.addEventListener('institution-mode-changed', syncScope);
    window.addEventListener('naac-track-framework-updated', syncFramework);
    window.addEventListener('naac-cycle-framework-updated', syncFramework);
    return () => {
      window.removeEventListener('auth-changed', syncScope);
      window.removeEventListener('institution-mode-changed', syncScope);
      window.removeEventListener('naac-track-framework-updated', syncFramework);
      window.removeEventListener('naac-cycle-framework-updated', syncFramework);
    };
  }, []);

  const docMatchesDepartment = (doc: NaacEvidenceDocument, deptId: string, deptName: string): boolean => {
    if (doc.programId === deptId) return true;
    const p = (doc.programName || '').toLowerCase();
    const d = deptName.replace(/^Department of\s+/i, '').toLowerCase();
    if (!p || !d) return false;
    if (p.includes(d) || d.includes(p)) return true;
    const firstWord = d.split(/\s+/)[0];
    return firstWord.length >= 4 && p.includes(firstWord);
  };
  const [showEmptyMetrics, setShowEmptyMetrics] = useState<boolean>(true);

  // Hierarchy expand / collapse state
  const [expandedCrits, setExpandedCrits] = useState<Record<string, boolean>>(() => {
    const defaultFirst = regime === 'binary_10' ? 'Attribute 1' : 'Criterion 1';
    const init: Record<string, boolean> = { [defaultFirst]: true };
    if (initialCriterionCode && initialCriterionCode !== 'ALL') {
      init[initialCriterionCode] = true;
    }
    return init;
  });
  const [expandedKis, setExpandedKis] = useState<Record<string, boolean>>({
    '1.1': true,
  });
  const [expandedMetrics, setExpandedMetrics] = useState<Record<string, boolean>>({
    '1.1.1': true,
    '1.1.2': true,
    '1.1.3': true,
  });

  useEffect(() => {
    const firstCode = regime === 'binary_10' ? 'Attribute 1' : 'Criterion 1';
    setCriterionFilter('ALL');
    setExpandedCrits({ [firstCode]: true });
    setExpandedKis({ '1.1': true });
  }, [regime]);

  // Auto-expand assigned criteria when a team member logs in or switches persona
  useEffect(() => {
    if (!isScopedToAssignedCriteria) return;
    if (criterionFilter !== 'ALL' && !assignedCriterionCodes.has(criterionFilter)) {
      setCriterionFilter('ALL');
    }
    const openCrits: Record<string, boolean> = {};
    const openKis: Record<string, boolean> = {};
    visibleCriteria.forEach((c) => {
      openCrits[c.code] = true;
      const firstKi = KEY_INDICATORS.find(
        (k) => k.criterionCode.toLowerCase() === c.code.toLowerCase()
      );
      if (firstKi) openKis[firstKi.code] = true;
    });
    setExpandedCrits(openCrits);
    setExpandedKis((prev) => ({ ...prev, ...openKis }));
  }, [isScopedToAssignedCriteria, effectiveAuthUserId, visibleCriteria]);

  // Multi-selection state
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);

  // Drag and drop states
  const [dragOverCrit, setDragOverCrit] = useState<string | null>(null);
  const [dragOverKi, setDragOverKi] = useState<string | null>(null);
  const [dragOverMetric, setDragOverMetric] = useState<string | null>(null);
  const [dragCursorPos, setDragCursorPos] = useState<{ x: number; y: number } | null>(null);
  const [recentlyAddedDocIds, setRecentlyAddedDocIds] = useState<string[]>([]);

  // Popover states
  const [openCompiledPopoverId, setOpenCompiledPopoverId] = useState<string | null>(null);
  const [openAiPopoverId, setOpenAiPopoverId] = useState<string | null>(null);

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Compile PDF Modal State
  const [compilePdfModal, setCompilePdfModal] = useState<{
    crit: string;
    ki: string;
    metric: string;
    fileName: string;
    sourceDocs: NaacEvidenceDocument[];
  } | null>(null);

  // Edit Filing Target Modal State
  const [editingDocModal, setEditingDocModal] = useState<{
    docId: string;
    fileName: string;
    crit: string;
    ki: string;
    metric: string;
    aiReason?: string;
  } | null>(null);

  // Upload Evidence Document Modal State (used from top QIF toolbar when no metric is preselected)
  const [uploadModalState, setUploadModalState] = useState<{
    crit: string;
    ki: string;
    metric: string;
    file: File | null;
  } | null>(null);

  // Reject Document (or QlM / QnM Answer) Reason Modal State
  const [rejectModalState, setRejectModalState] = useState<{
    docId: string;
    fileName: string;
    metricCode: string;
    stepIndex: number;
    stepNumber: number;
    roleLabel: string;
    approverName: string;
    workflowId?: string;
    reason: string;
    isQlmAnswer?: boolean;
    isQnmAnswer?: boolean;
  } | null>(null);

  // Re-upload / Resubmit Rejected Document Modal State
  const [reuploadModalState, setReuploadModalState] = useState<{
    docId: string;
    currentFileName: string;
    crit: string;
    ki: string;
    metric: string;
    rejectionReason: string;
    rejectedBy?: string;
    replacementFile: File | null;
    note: string;
  } | null>(null);
  const reuploadFileInputRef = useRef<HTMLInputElement | null>(null);
  const [isModalDropDragging, setIsModalDropDragging] = useState(false);
  const modalFileInputRef = useRef<HTMLInputElement | null>(null);

  const openUploadModal = (targetCrit?: string, targetKi?: string, targetMetric?: string) => {
    const defaultCrit = visibleCriteria[0]?.code || NAAC_CRITERIA_SUMMARY[0]?.code || (isBinaryRegime ? 'Attribute 1' : 'Criterion 1');
    const finalCrit = targetCrit || (criterionFilter !== 'ALL' ? criterionFilter : defaultCrit);
    const kis = KEY_INDICATORS.filter(
      (k) => k.criterionCode.toLowerCase() === finalCrit.toLowerCase()
    );
    const finalKi = targetKi || kis[0]?.code || '1.1';
    const metrics = NAAC_METRICS_LIST.filter(
      (m) => m.criterionCode.toLowerCase() === finalCrit.toLowerCase()
    );
    const finalMetric =
      targetMetric ||
      metrics.find((m) => m.code.startsWith(finalKi))?.code ||
      metrics[0]?.code ||
      '1.1.1';

    setUploadModalState({
      crit: finalCrit,
      ki: finalKi,
      metric: finalMetric,
      file: null,
    });
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadTargetRef = useRef<{ crit: string; ki: string; metric: string } | null>(null);

  // Canonical format helpers (supports both RAF Criterion 1–7 and Binary Attribute 1–10)
  const toCanonicalCrit = (val: string) => {
    if (isBinaryRegime) {
      const m = val?.match(/Attribute\s*(\d+)/i) || val?.match(/Criterion\s*(\d+)/i) || val?.match(/(\d+)/);
      return m ? `Attribute ${m[1]}` : 'Attribute 1';
    }
    const m = val?.match(/Criterion\s*(\d+)/i) || val?.match(/Attribute\s*(\d+)/i) || val?.match(/(\d+)/);
    return m ? `Criterion ${m[1]}` : 'Criterion 1';
  };
  const toCanonicalKi = (val: string) => {
    const m = val?.match(/(\d+\.\d+)/);
    return m ? m[1] : '1.1';
  };
  const toCanonicalMetric = (val: string) => {
    const m = val?.match(/(\d+\.\d+\.\d+)/);
    return m ? m[1] : '1.1.1';
  };

  const [, setWorkflowSyncTick] = useState(0);

  // Sync documents, qualitative answers, and active approval workflow with localStorage
  const refreshDocuments = () => {
    setDocuments(getStoredNaacDocuments());
  };

  const refreshQualitativeResponses = () => {
    setQualitativeResponses(getQualitativeResponsesForCycle(cycleId));
  };

  const refreshQuantitativeResponses = () => {
    setQuantitativeResponses(getQuantitativeResponsesForCycle(cycleId));
  };

  useEffect(() => {
    setQualitativeResponses(getQualitativeResponsesForCycle(cycleId));
    setQuantitativeResponses(getQuantitativeResponsesForCycle(cycleId));
  }, [cycleId, demoMode]);

  useEffect(() => {
    const syncWorkflow = () => setWorkflowSyncTick((t) => t + 1);
    const syncAllQualitative = () => setQualitativeResponses(getQualitativeResponsesForCycle(cycleId));
    const syncAllQuantitative = () =>
      setQuantitativeResponses(getQuantitativeResponsesForCycle(cycleId));
    const syncAllocations = () => {
      const m = getStoredInstitutionMode();
      setAllocations(getStoredCriteriaAllocations(m));
      setActiveUsersList(getStoredUsers(m).filter((u) => u.status === 'active'));
    };
    const syncModeAndDocs = () => {
      const nextMode = getStoredInstitutionMode();
      setDemoMode(nextMode);
      setAuthUser(getStoredAuthUser());
      setDocuments(getStoredNaacDocuments());
      setQualitativeResponses(getQualitativeResponsesForCycle(cycleId));
      setQuantitativeResponses(getQuantitativeResponsesForCycle(cycleId));
      setAllocations(getStoredCriteriaAllocations(nextMode));
      setActiveUsersList(getStoredUsers(nextMode).filter((u) => u.status === 'active'));
      setMyAssignedOnly(false);
      setWorkflowSyncTick((t) => t + 1);
      if (nextMode !== 'multi_college_university') {
        setCollegeFilter('ALL');
      } else {
        const loggedIn = getStoredAuthUser();
        const matched = loggedIn?.id
          ? getStoredUsers('multi_college_university').find((u) => u.id === loggedIn.id)
          : undefined;
        const assignedSchoolId = matched?.assignments?.find((a) => Boolean(a.schoolId))?.schoolId;
        setCollegeFilter(assignedSchoolId || 'ALL');
      }
    };
    window.addEventListener('naac-dms-updated', refreshDocuments);
    window.addEventListener('naac-qualitative-updated', syncAllQualitative);
    window.addEventListener('naac-quantitative-updated', syncAllQuantitative);
    window.addEventListener('naac-allocation-updated', syncAllocations);
    window.addEventListener('approval-workflow-changed', syncWorkflow);
    window.addEventListener('institution-mode-changed', syncModeAndDocs);
    window.addEventListener('auth-changed', syncModeAndDocs);
    window.addEventListener('users-roles-updated', syncWorkflow);
    window.addEventListener('users-roles-updated', syncAllocations);
    window.addEventListener('storage', refreshDocuments);
    window.addEventListener('storage', syncAllQualitative);
    window.addEventListener('storage', syncAllQuantitative);
    window.addEventListener('storage', syncAllocations);
    window.addEventListener('storage', syncWorkflow);
    return () => {
      window.removeEventListener('naac-dms-updated', refreshDocuments);
      window.removeEventListener('naac-qualitative-updated', syncAllQualitative);
      window.removeEventListener('naac-quantitative-updated', syncAllQuantitative);
      window.removeEventListener('naac-allocation-updated', syncAllocations);
      window.removeEventListener('approval-workflow-changed', syncWorkflow);
      window.removeEventListener('institution-mode-changed', syncModeAndDocs);
      window.removeEventListener('auth-changed', syncModeAndDocs);
      window.removeEventListener('users-roles-updated', syncWorkflow);
      window.removeEventListener('users-roles-updated', syncAllocations);
      window.removeEventListener('storage', refreshDocuments);
      window.removeEventListener('storage', syncAllQualitative);
      window.removeEventListener('storage', syncAllQuantitative);
      window.removeEventListener('storage', syncAllocations);
      window.removeEventListener('storage', syncWorkflow);
    };
  }, [cycleId]);

  // Expand target hierarchy if props change (keep criterionFilter as 'ALL' so all 7 criteria remain visible)
  useEffect(() => {
    if (initialCriterionCode && initialCriterionCode !== 'ALL') {
      const canonicalCrit = toCanonicalCrit(initialCriterionCode);
      setExpandedCrits((prev) => ({ ...prev, [canonicalCrit]: true }));
    }
    if (initialMetricCode) {
      const canonicalMetric = toCanonicalMetric(initialMetricCode);
      const parts = canonicalMetric.split('.');
      const parentKi = parts.length >= 2 ? `${parts[0]}.${parts[1]}` : '1.1';
      setExpandedKis((prev) => ({ ...prev, [parentKi]: true }));
      setExpandedMetrics((prev) => ({ ...prev, [canonicalMetric]: true }));
    }
    if (initialToastMessage) {
      setToastMessage(initialToastMessage);
      setTimeout(() => setToastMessage(null), 4500);
    }
  }, [initialCriterionCode, initialMetricCode, initialToastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Process and save newly uploaded file
  const processAndSaveFile = (file: File, targetCritCode: string, targetMetricCode: string) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = (e.target?.result as string) || SAMPLE_PDF_URL;
      const canonicalCrit = toCanonicalCrit(targetCritCode);
      const canonicalMetric = toCanonicalMetric(targetMetricCode);
      const critObj = NAAC_CRITERIA_SUMMARY.find(
        (c) => c.code.toLowerCase() === canonicalCrit.toLowerCase()
      ) || NAAC_CRITERIA_SUMMARY[0];
      const metricObj = NAAC_METRICS_LIST.find((m) => m.code === canonicalMetric);
      const parts = canonicalMetric.split('.');
      const kiCode = parts.length >= 2 ? `${parts[0]}.${parts[1]}` : '1.1';

      const effectiveCollegeIdForUpload =
        lockedCollegeObj?.id || (collegeFilter !== 'ALL' ? collegeFilter : undefined);
      const activeWf = getResolvedWorkflowForScope('naac', effectiveCollegeIdForUpload);
      const step1 = activeWf.stages[0];
      const step1Approver = getStageApproversDisplay(step1);

      const selectedSchoolObj = isUniversity3Tier
        ? lockedCollegeObj ||
          MULTI_COLLEGE_UNIVERSITY_PROFILE.schools.find((s) => s.id === collegeFilter) ||
          MULTI_COLLEGE_UNIVERSITY_PROFILE.schools[0]
        : undefined;

      const selectedDeptObj =
        lockedDepartmentObj ||
        (departmentFilter !== 'ALL'
          ? scopedDepartmentsList.find((d) => d.id === departmentFilter)
          : undefined) ||
        (selectedSchoolObj ? selectedSchoolObj.departments[0] : activeInstitutionProfile.departments[0]);

      const newDocId = `naac-qif-doc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      const newDoc: Partial<NaacEvidenceDocument> = {
        id: newDocId,
        title: file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '),
        description: `Evidence document filed to ${canonicalCrit} › KI ${kiCode} › Metric ${canonicalMetric}`,
        fileName: file.name,
        fileUrl: dataUrl,
        fileSize: `${Math.max(0.4, Number((file.size / (1024 * 1024)).toFixed(1)))} MB`,
        academicYear: yearFrom ? `${yearFrom}-${yearTo.slice(-2)}` : '2024-25',
        criterionId: critObj.id,
        criterionCode: critObj.code,
        keyIndicatorCode: kiCode,
        metricCode: canonicalMetric,
        metricName: metricObj?.name || `Metric ${canonicalMetric} Proof`,
        metricType: metricObj?.metricType || 'QnM',
        schoolId: selectedSchoolObj?.id,
        schoolName: selectedSchoolObj?.name,
        programId: selectedDeptObj?.id,
        programName: selectedDeptObj?.name,
        status: step1 ? 'submitted_to_program' : 'university_verified',
        coordinatorReviewStatus: step1 ? 'pending_review' : 'compiled',
        workflowId: activeWf.id,
        currentStepIndex: 0,
        uploadedBy: getStoredAuthUser()?.name || 'Faculty / Coordinator',
        uploadedAt: new Date().toISOString().split('T')[0],
        cycleId: cycleId,
      };

      addOrUpdateNaacDocument(newDoc);
      refreshDocuments();
      setRecentlyAddedDocIds((prev) => [...prev, newDocId]);
      setTimeout(() => {
        setRecentlyAddedDocIds((prev) => prev.filter((id) => id !== newDocId));
      }, 4500);
      setExpandedCrits((prev) => ({ ...prev, [critObj.code]: true }));
      setExpandedKis((prev) => ({ ...prev, [kiCode]: true }));
      setExpandedMetrics((prev) => ({ ...prev, [canonicalMetric]: true }));
      showToast(
        step1
          ? `Uploaded "${file.name}" → Pending Step 1 Approval: ${step1.roleLabel} (${step1Approver.summary})`
          : `Uploaded & filed to ${critObj.code} › KI ${kiCode} › Metric ${canonicalMetric}: ${file.name}`
      );
    };
    reader.readAsDataURL(file);
  };

  // Handle single or multiple file upload
  const handleFilesSelected = (files: File[], targetCrit?: string, targetKi?: string, targetMetric?: string) => {
    if (files.length === 0) return;
    const finalCrit = targetCrit || (criterionFilter !== 'ALL' ? criterionFilter : 'Criterion 1');
    const finalKi = targetKi || '1.1';
    let finalMetric = targetMetric;
    if (!finalMetric) {
      const match =
        NAAC_METRICS_LIST.find((m) => !m.isLegacy && m.code.startsWith(`${finalKi}.`)) ||
        NAAC_METRICS_LIST.find((m) => !m.isLegacy);
      finalMetric = match ? match.code : '1.1.1';
    }

    files.forEach((file) => {
      processAndSaveFile(file, finalCrit, finalMetric);
    });
  };

  // Drop handlers

  const handleCritDrop = (e: React.DragEvent, critCode: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverCrit(null);
    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;
    const matchingMetric = NAAC_METRICS_LIST.find(
      (m) => !m.isLegacy && m.criterionCode.toLowerCase() === critCode.toLowerCase()
    )?.code || '1.1.1';
    handleFilesSelected(files, critCode, undefined, matchingMetric);
  };

  const handleKiDrop = (e: React.DragEvent, critCode: string, kiCode: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverKi(null);
    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;
    const matchingMetric =
      NAAC_METRICS_LIST.find((m) => !m.isLegacy && m.code.startsWith(`${kiCode}.`))?.code ||
      NAAC_METRICS_LIST.find((m) => !m.isLegacy && m.keyIndicatorCode === kiCode)?.code ||
      `${kiCode}.1`;
    handleFilesSelected(files, critCode, kiCode, matchingMetric);
  };

  const handleMetricDrop = (e: React.DragEvent, critCode: string, kiCode: string, metricCode: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverMetric(null);
    setDragCursorPos(null);
    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;
    handleFilesSelected(files, critCode, kiCode, metricCode);
  };

  // Filter documents by cycle, role scope (University -> College -> Department), criterion & search
  const filteredDocuments = documents.filter((doc) => {
    if (cycleId && !doc.id?.startsWith('apex-') && (doc.cycleId || 'cycle-3') !== cycleId) {
      return false;
    }

    // 1. College Scope Filtering (in Multi-College University mode)
    if (isUniversity3Tier) {
      const effectiveCollegeId =
        lockedCollegeObj?.id || (collegeFilter !== 'ALL' ? collegeFilter : undefined);
      if (effectiveCollegeId && doc.schoolId !== effectiveCollegeId) {
        return false;
      }
      // University-level / Univ Dean view: show only approved documents
      if (userScopeLevel === 'university') {
        const isApproved =
          doc.status === 'university_verified' ||
          doc.status === 'approved_by_school';
        if (!isApproved) {
          return false;
        }
      }
    }

    // 2. Department Scope Filtering (not used in Affiliated College track)
    if (demoMode !== 'affiliated_college') {
      if (userScopeLevel === 'department' && lockedDepartmentObj) {
        if (!docMatchesDepartment(doc, lockedDepartmentObj.id, lockedDepartmentObj.name)) {
          return false;
        }
      } else if (departmentFilter !== 'ALL') {
        const targetDept = scopedDepartmentsList.find((d) => d.id === departmentFilter);
        if (targetDept && !docMatchesDepartment(doc, targetDept.id, targetDept.name)) {
          return false;
        }
      }
    }

    // 3. Assigned Criteria Scoping (team members see only their assigned Criteria / Attributes)
    if (isScopedToAssignedCriteria) {
      const docCrit = toCanonicalCrit(doc.criterionCode || 'Criterion 1');
      if (!assignedCriterionCodes.has(docCrit)) {
        return false;
      }
    }

    if (criterionFilter !== 'ALL') {
      if (toCanonicalCrit(doc.criterionCode || 'Criterion 1') !== criterionFilter) {
        return false;
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = (doc.fileName || doc.title || '').toLowerCase().includes(q);
      const matchCrit = (doc.criterionCode || '').toLowerCase().includes(q);
      const matchMetric = (doc.metricCode || '').toLowerCase().includes(q);
      const matchUploader = (doc.uploadedBy || '').toLowerCase().includes(q);
      return matchName || matchCrit || matchMetric || matchUploader;
    }

    return true;
  });

  // Calculate completeness stats for Gap Analysis badge
  const activeMetricsInScope = NAAC_METRICS_LIST.filter(
    (m) => criterionFilter === 'ALL' || m.criterionCode.toLowerCase() === criterionFilter.toLowerCase()
  );
  const coveredMetricCodes = new Set(
    filteredDocuments.map((d) => toCanonicalMetric(d.metricCode || '1.1.1'))
  );
  const totalMetricsInScope = activeMetricsInScope.length;
  const totalCoveredInScope = activeMetricsInScope.filter((m) => coveredMetricCodes.has(m.code)).length;
  const coveragePercent = totalMetricsInScope > 0 ? Math.round((totalCoveredInScope / totalMetricsInScope) * 100) : 0;

  // Handle Delete
  const handleDelete = (docId: string, docName: string) => {
    if (window.confirm(`Are you sure you want to delete "${docName}" from NAAC Evidence?`)) {
      deleteNaacDocument(docId);
      refreshDocuments();
      setSelectedDocIds((prev) => prev.filter((id) => id !== docId));
      showToast(`Removed evidence: ${docName}`);
    }
  };

  return (
    <div className="space-y-4 text-left">
      {/* Hidden File Input for Direct Metric Document Upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          const target = uploadTargetRef.current;
          if (files.length > 0) {
            handleFilesSelected(files, target?.crit, target?.ki, target?.metric);
          }
          if (fileInputRef.current) fileInputRef.current.value = '';
          uploadTargetRef.current = null;
        }}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50">
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-950 px-4 py-3 rounded-xl shadow-xl flex items-center justify-between text-xs font-semibold gap-3 animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button
              onClick={() => setToastMessage(null)}
              className="text-emerald-800 hover:text-emerald-950 p-1 rounded-md hover:bg-emerald-100 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Hierarchy Card matching Filed NAAC Evidence Directory (Flat continuous table) */}
      <div className="bg-white border border-gray-200/90 rounded-xl overflow-hidden shadow-2xs">
        {/* Row 1: Primary Search & Upload Action Bar */}
        <div className="px-3.5 py-3 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3 bg-white">
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isBinaryRegime
                  ? 'Search by file name, attribute, or metric (e.g. 1.1.1 or ABC)...'
                  : 'Search by file name, criterion, or metric (e.g. 1.1.2 or Syllabus)...'
              }
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:border-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">

            <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold whitespace-nowrap shrink-0">
              {filteredDocuments.length} Documents
            </span>

            {/* Direct Upload Document Button */}
            {!readOnly && (
              <button
                type="button"
                onClick={() => openUploadModal()}
                className="px-3.5 py-1.5 bg-[#1d4ed8] hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs cursor-pointer inline-flex items-center gap-1.5 transition-all hover:shadow active:scale-95 shrink-0"
                title="Upload and file new evidence document"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Upload Document</span>
              </button>
            )}
          </div>
        </div>

        {/* Row 2: Clean Filter & View Controls Strip */}
        <div className="px-3.5 py-2 border-b border-gray-200/80 flex flex-wrap items-center justify-between gap-2.5 bg-slate-50/70">
          <div className="flex flex-wrap items-center gap-2">
            {/* Expand All / Collapse All */}
            <div className="inline-flex items-center rounded-lg border border-gray-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => {
                  const allCrits: Record<string, boolean> = {};
                  const allKis: Record<string, boolean> = {};
                  const allMets: Record<string, boolean> = {};
                  NAAC_CRITERIA_SUMMARY.forEach((c) => {
                    allCrits[c.code] = true;
                  });
                  KEY_INDICATORS.forEach((k) => {
                    allKis[k.code] = true;
                  });
                  NAAC_METRICS_LIST.forEach((m) => {
                    allMets[m.code] = true;
                  });
                  setExpandedCrits(allCrits);
                  setExpandedKis(allKis);
                  setExpandedMetrics(allMets);
                }}
                className="px-2.5 py-1 text-[11px] font-semibold text-gray-700 hover:text-blue-700 hover:bg-slate-50 rounded-md transition-colors cursor-pointer"
              >
                Expand All
              </button>
              <span className="text-gray-300">|</span>
              <button
                type="button"
                onClick={() => {
                  setExpandedCrits({});
                  setExpandedKis({});
                  setExpandedMetrics({});
                }}
                className="px-2.5 py-1 text-[11px] font-semibold text-gray-700 hover:text-blue-700 hover:bg-slate-50 rounded-md transition-colors cursor-pointer"
              >
                Collapse All
              </button>
            </div>

            {/* My Assigned Filter Toggle (only when not already auto-scoped to assigned criteria) */}
            {false && !isScopedToAssignedCriteria && !(isUniversity3Tier && userScopeLevel === 'university') && authUser?.id && (() => {
              const myAssignedMetricCount = NAAC_METRICS_LIST.filter((m) =>
                resolveMetricOwners(
                  cycleId,
                  regime,
                  m.criterionCode,
                  m.code,
                  allocations,
                  activeUsersList,
                  demoMode
                ).userIds.includes(authUser?.id || '')
              ).length;
              if (myAssignedMetricCount === 0 && !myAssignedOnly) return null;
              return (
                <button
                  type="button"
                  onClick={() => {
                    const next = !myAssignedOnly;
                    setMyAssignedOnly(next);
                    if (next) {
                      const openCrits: Record<string, boolean> = {};
                      const openKis: Record<string, boolean> = {};
                      NAAC_CRITERIA_SUMMARY.forEach((c) => {
                        openCrits[c.code] = true;
                      });
                      KEY_INDICATORS.forEach((k) => {
                        openKis[k.code] = true;
                      });
                      setExpandedCrits(openCrits);
                      setExpandedKis(openKis);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    myAssignedOnly
                      ? 'bg-[#0f2748] text-white border-[#0f2748] shadow-2xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200'
                  }`}
                  title="Show only Criteria, Attributes, and Metrics assigned to you in Framework Allocation"
                >
                  <Users className="w-3 h-3" />
                  <span>My Assigned ({myAssignedMetricCount})</span>
                </button>
              );
            })()}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Role-Aware Scope Filter */}
            {isScopedToAssignedCriteria && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">
                <span>Assigned: {Array.from(assignedCriterionCodes).join(', ')}</span>
              </span>
            )}

            {isUniversity3Tier && userScopeLevel === 'university' && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-gray-500 whitespace-nowrap">
                  College:
                </span>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsCollegeDropdownOpen((prev) => !prev)}
                    className="inline-flex items-center gap-2 px-2.5 py-1 text-xs font-semibold bg-white border border-blue-200 rounded-lg hover:border-blue-400 cursor-pointer text-blue-900 max-w-[230px]"
                  >
                    {collegeFilter !== 'ALL' && (
                      <InstitutionLogoBadge unitId={collegeFilter} size={16} />
                    )}
                    <span className="truncate">
                      {collegeFilter === 'ALL'
                        ? 'All Constituent Colleges'
                        : MULTI_COLLEGE_UNIVERSITY_PROFILE.schools.find((s) => s.id === collegeFilter)?.name || 'Select College'}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  </button>

                  {isCollegeDropdownOpen && (
                    <div className="absolute left-0 top-full mt-1 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-1 z-50">
                      <button
                        type="button"
                        onClick={() => {
                          setCollegeFilter('ALL');
                          setDepartmentFilter('ALL');
                          setIsCollegeDropdownOpen(false);
                        }}
                        className={`w-full px-3 py-2 text-left text-xs font-semibold flex items-center gap-2 hover:bg-blue-50 cursor-pointer ${
                          collegeFilter === 'ALL' ? 'bg-blue-50 text-blue-800' : 'text-slate-700'
                        }`}
                      >
                        <span>All Constituent Colleges</span>
                      </button>
                      {MULTI_COLLEGE_UNIVERSITY_PROFILE.schools.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setCollegeFilter(s.id);
                            setDepartmentFilter('ALL');
                            setIsCollegeDropdownOpen(false);
                          }}
                          className={`w-full px-3 py-2 text-left text-xs font-semibold flex items-center gap-2 hover:bg-blue-50 cursor-pointer ${
                            collegeFilter === s.id ? 'bg-blue-50 text-blue-800' : 'text-slate-700'
                          }`}
                        >
                          <InstitutionLogoBadge unitId={s.id} size={18} />
                          <span className="truncate">{s.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {demoMode !== 'affiliated_college' &&
              (userScopeLevel === 'college' ||
                (!isUniversity3Tier && userScopeLevel === 'university') ||
                (isUniversity3Tier && userScopeLevel === 'university' && collegeFilter !== 'ALL')) && (
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-gray-500 whitespace-nowrap">
                    Department:
                  </span>
                  <select
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                    className="px-2.5 py-1 text-xs font-semibold bg-white border border-gray-200 rounded-lg outline-none focus:border-blue-500 cursor-pointer text-gray-800 max-w-[210px]"
                  >
                    <option value="ALL">All Departments</option>
                    {scopedDepartmentsList.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name.replace(/^Department of\s+/i, '')}
                      </option>
                    ))}
                  </select>
                </div>
              )}

            {demoMode !== 'affiliated_college' &&
              userScopeLevel === 'department' &&
              lockedDepartmentObj && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 whitespace-nowrap">
                  <span className="text-slate-400">Dept:</span>
                  <span>{lockedDepartmentObj.name.replace(/^Department of\s+/i, '')}</span>
                </span>
              )}

            {/* Question Type Dropdown (All / QlM / QnM) for RAF 7 Criteria */}
            {isQualitativeCaptureEnabled && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-gray-500 whitespace-nowrap">
                  Question Type:
                </span>
                <select
                  value={metricTypeFilter}
                  onChange={(e) => {
                    const typeOpt = e.target.value as 'ALL' | 'QlM' | 'QnM';
                    setMetricTypeFilter(typeOpt);
                    if (typeOpt !== 'ALL') {
                      const openCrits: Record<string, boolean> = {};
                      const openKis: Record<string, boolean> = {};
                      NAAC_CRITERIA_SUMMARY.forEach((c) => {
                        openCrits[c.code] = true;
                      });
                      KEY_INDICATORS.forEach((k) => {
                        openKis[k.code] = true;
                      });
                      setExpandedCrits(openCrits);
                      setExpandedKis(openKis);
                    }
                  }}
                  className="px-2.5 py-1 text-xs font-semibold bg-white border border-gray-200 rounded-lg outline-none focus:border-blue-500 cursor-pointer text-gray-900"
                >
                  <option value="ALL">All ({visibleMetrics.length})</option>
                  <option value="QlM">
                    QlM — Qualitative ({visibleMetrics.filter((m) => m.metricType === 'QlM').length})
                  </option>
                  <option value="QnM">
                    QnM — Quantitative ({visibleMetrics.filter((m) => m.metricType === 'QnM').length})
                  </option>
                </select>
              </div>
            )}

            {/* Criterion / Attribute Filter Dropdown (hidden when user is scoped to a single Criterion) */}
            {visibleCriteria.length > 1 && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-gray-500 whitespace-nowrap">
                  {isBinaryRegime ? 'Attribute:' : 'Criterion:'}
                </span>
                <select
                  value={criterionFilter}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCriterionFilter(val);
                    if (val !== 'ALL') {
                      setExpandedCrits((prev) => ({ ...prev, [val]: true }));
                    }
                  }}
                  className="px-2.5 py-1 text-xs font-semibold bg-white border border-gray-200 rounded-lg outline-none focus:border-blue-500 cursor-pointer text-gray-900 max-w-[220px]"
                >
                  <option value="ALL">
                    {isScopedToAssignedCriteria
                      ? `All Assigned (${visibleCriteria.length})`
                      : isBinaryRegime
                      ? 'All Attributes (1–10)'
                      : 'All Criteria (1–7)'}
                  </option>
                  {visibleCriteria.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}: {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Selection Action Bar for "Compile as One PDF" */}
        {selectedDocIds.length > 0 && (
          <div className="px-4 py-2.5 bg-blue-50/90 border-b border-blue-200 flex flex-wrap items-center justify-between gap-3 animate-in fade-in">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded-full bg-[#1d4ed8] text-white text-xs font-bold">
                {selectedDocIds.length} Selected
              </span>
              <span className="text-xs font-medium text-blue-950">
                Select multiple evidence files to merge into a single PDF with a shareable NAAC SSR Portal link.
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedDocIds([])}
                className="px-2.5 py-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900 bg-white border border-gray-300 rounded-lg cursor-pointer transition-colors"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => {
                  const selectedDocs = filteredDocuments.filter((d) =>
                    selectedDocIds.includes(d.id)
                  );
                  if (selectedDocs.length === 0) return;
                  const firstDoc = selectedDocs[0];
                  const defCrit = toCanonicalCrit(firstDoc.criterionCode || 'Criterion 1');
                  const defMetric = toCanonicalMetric(firstDoc.metricCode || '1.1.1');
                  const parts = defMetric.split('.');
                  const defKi =
                    firstDoc.keyIndicatorCode ||
                    (parts.length >= 2 ? `${parts[0]}.${parts[1]}` : '1.1');
                  setCompilePdfModal({
                    crit: defCrit,
                    ki: defKi,
                    metric: defMetric,
                    fileName: `Metric_${defMetric.replace(/\./g, '_')}_Compiled_SSR_Evidence_${selectedDocs.length}Files.pdf`,
                    sourceDocs: selectedDocs,
                  });
                }}
                className="px-3.5 py-1.5 bg-[#1d4ed8] hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer inline-flex items-center gap-1.5 transition-colors"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Compile as One PDF ({selectedDocIds.length})</span>
              </button>
            </div>
          </div>
        )}

        {/* 4-Tier Tree Structure: Criterion -> Key Indicator -> Metric Header -> Documents with Tree Guides */}
        <div className="divide-y divide-gray-200">
          {visibleCriteria.filter(
            (crit) => criterionFilter === 'ALL' || crit.code === criterionFilter
          ).map((crit) => {
            const docsInCrit = filteredDocuments.filter(
              (d) => toCanonicalCrit(d.criterionCode || 'Criterion 1') === crit.code
            );

            // If searching and this criterion has 0 matches, hide empty criterion row
            if (searchQuery.trim() && docsInCrit.length === 0) {
              return null;
            }

            // If "My Assigned" filter is active, hide criteria with zero assigned metrics for this user
            if (myAssignedOnly && authUser?.id) {
              const hasAssignedInCrit = NAAC_METRICS_LIST.some(
                (m) =>
                  m.criterionCode.toLowerCase() === crit.code.toLowerCase() &&
                  resolveMetricOwners(
                    cycleId,
                    regime,
                    crit.code,
                    m.code,
                    allocations,
                    activeUsersList,
                    demoMode
                  ).userIds.includes(authUser?.id || '')
              );
              if (!hasAssignedInCrit) {
                return null;
              }
            }

            const isCritExpanded =
              Boolean(searchQuery.trim()) ||
              Boolean(expandedCrits[crit.code]);

            // Registered KIs under this Criterion
            const registeredKisInCrit = KEY_INDICATORS.filter(
              (k) => k.criterionCode.toLowerCase() === crit.code.toLowerCase()
            );

            const isCritDragOver = dragOverCrit === crit.code;

            return (
              <div key={crit.code} className="bg-white">
                {/* TIER 1: CRITERION FOLDER ROW (Solid Slate Bar) */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragOverCrit(crit.code);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragOverCrit(null);
                  }}
                  onDrop={(e) => handleCritDrop(e, crit.code)}
                  onClick={() =>
                    setExpandedCrits((prev) => ({
                      ...prev,
                      [crit.code]: !isCritExpanded,
                    }))
                  }
                  className={`px-4 py-2.5 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors border-b ${
                    isCritDragOver
                      ? 'bg-blue-100/90 ring-2 ring-blue-500'
                      : isCritExpanded
                      ? 'bg-slate-100 hover:bg-slate-200/70 border-slate-300'
                      : 'bg-white hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isCritExpanded ? (
                      <ChevronDown className="w-4 h-4 text-slate-700 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <FolderOpen className="w-4 h-4 text-blue-600 shrink-0" />
                    <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {crit.code}: {crit.name}
                    </span>
                    {isCritDragOver && (
                      <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold animate-pulse">
                        Drop to file into {crit.code}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden md:inline-block px-2 py-0.5 rounded-md bg-slate-200/70 text-slate-700 text-[10.5px] font-bold">
                      {crit.weightage} pts
                    </span>
                    <span className="hidden sm:inline-block text-[11px] font-semibold text-gray-500">
                      {registeredKisInCrit.length}{' '}
                      {isBinaryRegime
                        ? registeredKisInCrit.length === 1
                          ? 'Indicator'
                          : 'Indicators'
                        : registeredKisInCrit.length === 1
                        ? 'Key Indicator'
                        : 'Key Indicators'}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                        docsInCrit.length > 0
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-gray-50 text-gray-400 border-gray-200'
                      }`}
                    >
                      {docsInCrit.length} {docsInCrit.length === 1 ? 'Doc' : 'Docs'}
                    </span>
                  </div>
                </div>

                {/* TIER 2: KEY INDICATORS */}
                {isCritExpanded && (
                  <div className="divide-y divide-gray-100 border-t border-gray-200/80">
                    {registeredKisInCrit.length === 0 ? (
                      <div className="py-4 px-10 text-xs text-gray-400 italic bg-gray-50/40">
                        No indicators registered under {crit.code}.
                      </div>
                    ) : (
                      registeredKisInCrit.map((kiInfo) => {
                        const kiCode = kiInfo.code;
                        const kiDocs = docsInCrit.filter((d) => {
                          const mCode = toCanonicalMetric(d.metricCode || '1.1.1');
                          const kCode = d.keyIndicatorCode || (mCode.split('.').length >= 2 ? `${mCode.split('.')[0]}.${mCode.split('.')[1]}` : '1.1');
                          return kCode === kiCode;
                        });

                        const isKiExpanded =
                          Boolean(searchQuery.trim()) ||
                          Boolean(expandedKis[kiCode]);

                        const kiDocIds = kiDocs.map((d) => d.id);
                        const selectedCountInKi = kiDocIds.filter((id) =>
                          selectedDocIds.includes(id)
                        ).length;
                        const isAllKiSelected =
                          kiDocIds.length > 0 && selectedCountInKi === kiDocIds.length;

                        const isKiDragOver = dragOverKi === kiCode;

                        // Retrieve official NAAC metrics for this Key Indicator
                        const officialMetricsForKi = NAAC_METRICS_LIST.filter(
                          (m) => m.code.startsWith(kiCode + '.') || (kiInfo.metricCodes && kiInfo.metricCodes.includes(m.code))
                        );

                        // Also identify any custom/extra metric codes present in documents
                        const officialCodesSet = new Set(officialMetricsForKi.map((m) => m.code));
                        const extraMetricCodes = Array.from(
                          new Set(
                            kiDocs
                              .map((d) => toCanonicalMetric(d.metricCode || '1.1.1'))
                              .filter((mCode) => !officialCodesSet.has(mCode))
                          )
                        );

                        const allMetricsForKi: typeof officialMetricsForKi = [
                          ...officialMetricsForKi,
                          ...extraMetricCodes.map((code) => ({
                            id: `extra-metric-${code}`,
                            code,
                            name: `Metric ${code} Evidence`,
                            criterionId: crit.id,
                            criterionCode: crit.code,
                            keyIndicatorCode: kiCode,
                            metricType: 'QnM' as const,
                            weightage: 0,
                            description: 'Uploaded Supporting Evidence',
                          })),
                        ]
                          .filter(
                            (m) =>
                              !isQualitativeCaptureEnabled ||
                              metricTypeFilter === 'ALL' ||
                              m.metricType === metricTypeFilter
                          )
                          .filter((m) => {
                            if (!myAssignedOnly || !authUser?.id) return true;
                            return resolveMetricOwners(
                              cycleId,
                              regime,
                              crit.code,
                              m.code,
                              allocations,
                              activeUsersList,
                              demoMode
                            ).userIds.includes(authUser?.id || '');
                          })
                          .sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }));

                        if (
                          ((isQualitativeCaptureEnabled && metricTypeFilter !== 'ALL') ||
                            myAssignedOnly) &&
                          allMetricsForKi.length === 0
                        ) {
                          return null;
                        }

                        return (
                          <div key={kiCode} className="bg-white">
                            {/* TIER 2: KEY INDICATOR HEADER (Soft Blue Bar, Checkbox at pl-8) */}
                            <div
                              onDragOver={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setDragOverKi(kiCode);
                              }}
                              onDragLeave={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setDragOverKi(null);
                              }}
                              onDrop={(e) => handleKiDrop(e, crit.code, kiCode)}
                              onClick={() =>
                                setExpandedKis((prev) => ({
                                  ...prev,
                                  [kiCode]: !isKiExpanded,
                                }))
                              }
                              className={`pl-8 pr-4 py-2.5 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors border-y ${
                                isKiDragOver
                                  ? 'bg-blue-100/90 ring-2 ring-blue-500'
                                  : isKiExpanded
                                  ? 'bg-blue-50/60 hover:bg-blue-50/90 border-blue-100'
                                  : 'bg-white hover:bg-blue-50/30 border-gray-100'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={isAllKiSelected}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) => {
                                    e.stopPropagation();
                                    if (isAllKiSelected) {
                                      setSelectedDocIds((prev) =>
                                        prev.filter((id) => !kiDocIds.includes(id))
                                      );
                                    } else {
                                      setSelectedDocIds((prev) =>
                                        Array.from(new Set([...prev, ...kiDocIds]))
                                      );
                                      setExpandedKis((prev) => ({
                                        ...prev,
                                        [kiCode]: true,
                                      }));
                                    }
                                  }}
                                  disabled={kiDocIds.length === 0}
                                  className="w-3.5 h-3.5 rounded border-gray-300 text-[#1d4ed8] focus:ring-blue-500 accent-[#1d4ed8] cursor-pointer shrink-0 disabled:opacity-30"
                                  title={kiDocIds.length > 0 ? `Select all ${kiDocIds.length} documents in KI ${kiCode}` : 'No documents in this indicator yet'}
                                />
                                {isKiExpanded ? (
                                  <ChevronDown className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                                ) : (
                                  <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                                )}
                                <span className="font-mono text-[11px] font-bold text-blue-900 bg-white border border-blue-200 px-2 py-0.5 rounded shadow-2xs shrink-0">
                                  {isBinaryRegime ? `IND ${kiCode}` : `KI ${kiCode}`}
                                </span>
                                <span className="text-xs font-bold text-slate-900 truncate">
                                  {kiInfo.name}
                                </span>
                                {isKiDragOver && (
                                  <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold animate-pulse">
                                    Drop to file into {isBinaryRegime ? 'IND' : 'KI'} {kiCode}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <span className="text-[11px] font-medium text-blue-900/70">
                                  {allMetricsForKi.length} {allMetricsForKi.length === 1 ? 'Metric' : 'Metrics'}
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-white border border-blue-200 text-[11px] font-bold text-blue-800">
                                  {kiDocs.length} {kiDocs.length === 1 ? 'Doc' : 'Docs'}
                                </span>
                              </div>
                            </div>

                            {/* TIER 3 & 4: METRICS & DOCUMENTS */}
                            {isKiExpanded && (
                              <div className="border-t border-gray-100 divide-y divide-gray-100 bg-white">
                                {allMetricsForKi.map((metric) => {
                                  if (
                                    isQualitativeCaptureEnabled &&
                                    metricTypeFilter !== 'ALL' &&
                                    metric.metricType !== metricTypeFilter
                                  ) {
                                    return null;
                                  }

                                  const configuredFields =
                                    Array.isArray(metric.answerConfig?.fields) &&
                                    metric.answerConfig.fields.length > 0
                                      ? metric.answerConfig.fields
                                      : null;
                                  const metricHasRichTextField =
                                    !configuredFields ||
                                    configuredFields.some((f) => f.type === 'rich_text');
                                  const qlmNonRichFields = configuredFields
                                    ? configuredFields.filter((f) => f.type !== 'rich_text')
                                    : [];

                                  const hasConfiguredAnswerFields =
                                    !Array.isArray(metric.answerConfig?.fields) ||
                                    metric.answerConfig.fields.length > 0;
                                  const isQlmMetric =
                                    isQualitativeCaptureEnabled &&
                                    hasConfiguredAnswerFields &&
                                    metric.metricType === 'QlM';
                                  const isQnmMetric =
                                    isQualitativeCaptureEnabled &&
                                    hasConfiguredAnswerFields &&
                                    metric.metricType === 'QnM';
                                  const qlmResponse = isQlmMetric
                                    ? qualitativeByMetric.get(metric.code)
                                    : undefined;
                                  const qnmResponse = isQnmMetric
                                    ? quantitativeByMetric.get(metric.code)
                                    : undefined;
                                  const qlmCustomSummary =
                                    qlmResponse && qlmNonRichFields.length > 0
                                      ? summarizeCustomFieldValues(
                                          qlmNonRichFields,
                                          qlmResponse.customFieldValues || {}
                                        )
                                      : null;
                                  const hasQlmRichAnswer = Boolean(
                                    qlmResponse &&
                                      metricHasRichTextField &&
                                      qlmResponse.wordCount > 0
                                  );
                                  const hasQlmAnswer = Boolean(
                                    hasQlmRichAnswer || qlmCustomSummary?.hasAnyInput
                                  );
                                  const qnmCustomSummary =
                                    qnmResponse && configuredFields
                                      ? summarizeCustomFieldValues(
                                          configuredFields,
                                          qnmResponse.customFieldValues || {}
                                        )
                                      : null;
                                  const hasQnmAnswer = Boolean(
                                    qnmResponse &&
                                      (configuredFields
                                        ? Boolean(qnmCustomSummary?.hasAnyInput) ||
                                          Boolean(qnmResponse.remarks?.trim())
                                        : (qnmResponse.computedDisplay &&
                                            qnmResponse.computedDisplay !== '—') ||
                                          Boolean(qnmResponse.remarks?.trim()) ||
                                          qnmResponse.yearEntries?.some(
                                            (y) =>
                                              y.numerator.trim() !== '' ||
                                              y.denominator.trim() !== ''
                                          ) ||
                                          (qnmResponse.selectedChecklistItems?.length || 0) > 0 ||
                                          Boolean(qnmResponse.selectedOption))
                                  );
                                  const hasAnyAnswer = hasQlmAnswer || hasQnmAnswer;

                                  const metricDocs = kiDocs.filter(
                                    (d) => toCanonicalMetric(d.metricCode || '1.1.1') === metric.code
                                  );

                                  // If searching and this metric has 0 docs and query doesn't match metric, hide
                                  if (searchQuery.trim()) {
                                    const q = searchQuery.toLowerCase();
                                    const metricMatches =
                                      metric.code.toLowerCase().includes(q) ||
                                      metric.name.toLowerCase().includes(q) ||
                                      (qlmResponse?.answerPlainText || '').toLowerCase().includes(q) ||
                                      (qnmResponse?.computedDisplay || '').toLowerCase().includes(q);
                                    if (metricDocs.length === 0 && !metricMatches) {
                                      return null;
                                    }
                                  }

                                  // If hiding empty metrics and 0 docs (and no answer), hide
                                  if (!showEmptyMetrics && metricDocs.length === 0 && !hasAnyAnswer) {
                                    return null;
                                  }

                                  const metricTargetPayload: QualitativeMetricTarget = {
                                    code: metric.code,
                                    name: metric.name,
                                    criterionId: metric.criterionId || crit.id,
                                    criterionCode: metric.criterionCode || crit.code,
                                    keyIndicatorCode: kiCode,
                                    weightage: metric.weightage,
                                    description: metric.description,
                                    answerConfig: metric.answerConfig,
                                    isLegacy: metric.isLegacy,
                                  };

                                  const openQlmDrawer = () => {
                                    setActiveQualitativeMetric(metricTargetPayload);
                                  };

                                  const openQnmDrawer = () => {
                                    setActiveQuantitativeMetric(metricTargetPayload);
                                  };

                                  const isMetricExpanded =
                                    Boolean(searchQuery.trim()) ||
                                    expandedMetrics[metric.code] !== false; // default open

                                  const metricDocIds = metricDocs.map((d) => d.id);
                                  const selectedCountInMetric = metricDocIds.filter((id) =>
                                    selectedDocIds.includes(id)
                                  ).length;
                                  const isAllMetricSelected =
                                    metricDocIds.length > 0 &&
                                    selectedCountInMetric === metricDocIds.length;

                                  const isThisMetricDragOver = dragOverMetric === metric.code;

                                  // Sort documents for this metric: Newly added first approach
                                   const sortedMetricDocs = [...metricDocs].sort((a, b) => {
                                     // 1. Newly dropped / uploaded files appear first at the top
                                     const aIsRecent = recentlyAddedDocIds.includes(a.id);
                                     const bIsRecent = recentlyAddedDocIds.includes(b.id);
                                     if (aIsRecent && !bIsRecent) return -1;
                                     if (!aIsRecent && bIsRecent) return 1;

                                     // 2. Compiled master PDFs next
                                     if (a.isCompiledPdf && !b.isCompiledPdf) return -1;
                                     if (!a.isCompiledPdf && b.isCompiledPdf) return 1;

                                     // 3. Newest uploaded date first
                                     const dateA = a.uploadedAt || '';
                                     const dateB = b.uploadedAt || '';
                                     if (dateA !== dateB) {
                                       return dateB.localeCompare(dateA);
                                     }

                                     // 4. Alphabetical fallback
                                     return (a.fileName || a.title).localeCompare(b.fileName || b.title);
                                   });

                                  return (
                                    <div
                                      key={`metric-section-${metric.code}`}
                                      onDragEnter={(e) => {
                                        if (metric.isLegacy) return;
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setDragOverMetric(metric.code);
                                        setDragCursorPos({ x: e.clientX, y: e.clientY });
                                      }}
                                      onDragOver={(e) => {
                                        if (metric.isLegacy) return;
                                        e.preventDefault();
                                        e.stopPropagation();
                                        if (dragOverMetric !== metric.code) {
                                          setDragOverMetric(metric.code);
                                        }
                                        setDragCursorPos({ x: e.clientX, y: e.clientY });
                                      }}
                                      className="relative bg-white"
                                    >
                                      {/* Smooth, Flicker-Free Full Metric Drop Overlay (With Center Confirmation Card) */}
                                      {!metric.isLegacy && isThisMetricDragOver && (
                                        <div
                                          onDragOver={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setDragCursorPos({ x: e.clientX, y: e.clientY });
                                          }}
                                          onDragLeave={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setDragOverMetric(null);
                                            setDragCursorPos(null);
                                          }}
                                          onDrop={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setDragOverMetric(null);
                                            setDragCursorPos(null);
                                            handleMetricDrop(e, crit.code, kiCode, metric.code);
                                          }}
                                          className="absolute inset-0 z-30 bg-blue-50/90 border-2 border-dashed border-blue-500 rounded-lg flex items-center justify-center p-4 text-blue-950 pointer-events-auto select-none shadow-md backdrop-blur-[1px]"
                                        >
                                          {/* Center of the area confirmation card */}
                                          <div className="px-5 py-3 rounded-xl bg-white border-2 border-blue-500 shadow-xl flex items-center gap-3 text-blue-950 pointer-events-none">
                                            <Upload className="w-5 h-5 text-blue-700 animate-bounce" />
                                            <span className="text-xs sm:text-sm font-bold">
                                              Drop file here to attach to Metric {metric.code}
                                            </span>
                                            <span className="text-[11px] font-semibold text-blue-800 bg-blue-50 border border-blue-300 px-2.5 py-0.5 rounded shadow-2xs">
                                              Release to Upload
                                            </span>
                                          </div>
                                        </div>
                                      )}
                                      {/* TIER 3: METRIC SUB-HEADER (Distinct Slate/Gray Bar at pl-12) */}
                                      <div
                                        onClick={() => {
                                          if (metricDocs.length > 0 || hasAnyAnswer) {
                                            setExpandedMetrics((prev) => ({
                                              ...prev,
                                              [metric.code]: !isMetricExpanded,
                                            }));
                                          }
                                        }}
                                        className={`pl-12 pr-4 py-2 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors border-y ${
                                          metric.isLegacy
                                            ? 'bg-slate-100/80 hover:bg-slate-100 border-slate-200'
                                            : isThisMetricDragOver
                                            ? 'bg-blue-100/90 ring-2 ring-blue-500'
                                            : metricDocs.length > 0 || hasAnyAnswer
                                            ? 'bg-slate-50/70 hover:bg-slate-100/70 border-slate-200'
                                            : 'bg-amber-50/70 hover:bg-amber-100/60 border-amber-200/80'
                                        }`}
                                      >
                                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                          <input
                                            type="checkbox"
                                            checked={isAllMetricSelected}
                                            onClick={(e) => e.stopPropagation()}
                                            onChange={(e) => {
                                              e.stopPropagation();
                                              if (isAllMetricSelected) {
                                                setSelectedDocIds((prev) =>
                                                  prev.filter((id) => !metricDocIds.includes(id))
                                                );
                                              } else {
                                                setSelectedDocIds((prev) =>
                                                  Array.from(new Set([...prev, ...metricDocIds]))
                                                );
                                                setExpandedMetrics((prev) => ({
                                                  ...prev,
                                                  [metric.code]: true,
                                                }));
                                              }
                                            }}
                                            disabled={metricDocIds.length === 0}
                                            className="w-3.5 h-3.5 rounded border-gray-300 text-[#1d4ed8] focus:ring-blue-500 accent-[#1d4ed8] cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                                            title={
                                              metricDocIds.length > 0
                                                ? `Select all ${metricDocIds.length} files in Metric ${metric.code}`
                                                : 'No documents attached'
                                            }
                                          />

                                          {metricDocs.length > 0 || hasAnyAnswer ? (
                                            isMetricExpanded ? (
                                              <ChevronDown className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                                            ) : (
                                              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                            )
                                          ) : (
                                            <span className="w-3.5 h-3.5 flex items-center justify-center shrink-0" title="No documents filed under this metric">
                                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                                            </span>
                                          )}

                                          <span className="font-mono text-[11px] font-bold text-slate-900 bg-white border border-slate-300 px-2.5 py-0.5 rounded shadow-2xs shrink-0">
                                            Metric {metric.code}
                                          </span>

                                          <span
                                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border shrink-0 ${
                                              metric.metricType === 'QlM'
                                                ? 'bg-violet-50 border-violet-200 text-violet-800 font-bold'
                                                : 'bg-white border-slate-200 text-slate-700'
                                            }`}
                                          >
                                            {metric.metricType}
                                          </span>

                                          {typeof metric.weightage === 'number' && metric.weightage > 0 && (
                                            <span className="hidden lg:inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200/80 text-indigo-700 shrink-0">
                                              {metric.weightage} pts
                                            </span>
                                          )}

                                          {/* FULL METRIC TITLE */}
                                          <span
                                            className={`text-xs font-bold truncate ${
                                              metric.isLegacy ? 'text-slate-500 line-through' : 'text-slate-800'
                                            }`}
                                            title={metric.name}
                                          >
                                            {metric.name}
                                          </span>

                                          {metric.isLegacy && (
                                            <span
                                              title={`Closed${metric.closedBy ? ` by ${metric.closedBy}` : ''} on ${metric.closedAt || 'prior date'}${
                                                metric.supersededByCode
                                                  ? ` — replaced by Metric ${metric.supersededByCode} for new uploads`
                                                  : ''
                                              }`}
                                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold shrink-0"
                                            >
                                              <Lock className="w-2.5 h-2.5" />
                                              <span>
                                                Legacy · Closed {metric.closedAt || ''}
                                                {metric.closedBy ? ` by ${metric.closedBy}` : ''}
                                                {metric.supersededByCode ? ` → ${metric.supersededByCode}` : ''}
                                              </span>
                                            </span>
                                          )}

                                          {!metric.isLegacy && metricDocs.length === 0 && !hasAnyAnswer && (
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold shrink-0 shadow-2xs">
                                              <AlertCircle className="w-3 h-3 text-amber-700" />
                                              <span>
                                                {isQualitativeCaptureEnabled && hasConfiguredAnswerFields
                                                  ? 'No Answer or Evidence'
                                                  : 'No Evidence Attached'}
                                              </span>
                                            </span>
                                          )}
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                          {/* Answer button (always visible & clickable on RAF 7 Criteria; drawer opens read-only when submitted/approved) */}
                                          {false && isQlmMetric && !metric.isLegacy && (
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                openQlmDrawer();
                                              }}
                                              className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-300 hover:border-slate-400 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 shadow-2xs cursor-pointer transition-colors shrink-0"
                                              title={
                                                qlmResponse?.status === 'approved'
                                                  ? 'View approved answer'
                                                  : qlmResponse?.status === 'in_review'
                                                  ? 'View submitted answer'
                                                  : `${hasQlmAnswer ? 'Edit' : 'Write'} Answer for Metric ${metric.code}`
                                              }
                                            >
                                              <PenLine className="w-3 h-3 text-slate-500" />
                                              <span>Answer</span>
                                            </button>
                                          )}
                                          {false && isQnmMetric && !metric.isLegacy && (
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                openQnmDrawer();
                                              }}
                                              className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-300 hover:border-slate-400 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 shadow-2xs cursor-pointer transition-colors shrink-0"
                                              title={
                                                qnmResponse?.status === 'approved'
                                                  ? 'View approved answer'
                                                  : qnmResponse?.status === 'in_review'
                                                  ? 'View submitted answer'
                                                  : `${hasQnmAnswer ? 'Edit' : 'Write'} Answer for Metric ${metric.code}`
                                              }
                                            >
                                              <PenLine className="w-3 h-3 text-slate-500" />
                                              <span>Answer</span>
                                            </button>
                                          )}

                                          {/* Direct Upload Document button (hidden for Closed Legacy metrics) */}
                                          {metric.isLegacy ? (
                                            <span
                                              title={`Closed on ${metric.closedAt || ''} — upload new documents under Metric ${metric.supersededByCode || 'active replacement'}`}
                                              className="px-2 py-1 bg-slate-200/80 text-slate-600 rounded-md text-[10.5px] font-bold inline-flex items-center gap-1 shrink-0"
                                            >
                                              <Lock className="w-3 h-3" />
                                              <span>Read-only</span>
                                            </span>
                                          ) : !readOnly ? (
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                uploadTargetRef.current = {
                                                  crit: crit.code,
                                                  ki: kiCode,
                                                  metric: metric.code,
                                                };
                                                fileInputRef.current?.click();
                                              }}
                                              className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-300 hover:border-slate-400 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 shadow-2xs cursor-pointer transition-colors shrink-0"
                                              title={`Upload supporting document for Metric ${metric.code}`}
                                            >
                                              <Upload className="w-3 h-3 text-slate-500" />
                                              <span>Upload Document</span>
                                            </button>
                                          ) : null}

                                          {/* Compile button if multiple selected */}
                                          {selectedCountInMetric > 1 && (
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                const selectedInMetricDocs = sortedMetricDocs.filter((d) =>
                                                  selectedDocIds.includes(d.id)
                                                );
                                                if (selectedInMetricDocs.length === 0) return;
                                                setCompilePdfModal({
                                                  crit: crit.code,
                                                  ki: kiCode,
                                                  metric: metric.code,
                                                  fileName: `Metric_${metric.code.replace(/\./g, '_')}_Compiled_SSR_Evidence_${selectedInMetricDocs.length}Files.pdf`,
                                                  sourceDocs: selectedInMetricDocs,
                                                });
                                              }}
                                              className="px-2 py-0.5 bg-[#1d4ed8] hover:bg-blue-800 text-white text-[11px] font-bold rounded shadow-2xs cursor-pointer inline-flex items-center gap-1 transition-colors"
                                            >
                                              <Layers className="w-3 h-3" />
                                              <span>Compile ({selectedCountInMetric})</span>
                                            </button>
                                          )}

                                          <span
                                            className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${
                                              metricDocs.length > 0
                                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                                : 'bg-gray-100 text-gray-500 border-gray-200'
                                            }`}
                                          >
                                            {metricDocs.length} {metricDocs.length === 1 ? 'Doc' : 'Docs'}
                                          </span>
                                        </div>
                                      </div>

                                      {/* EXPANDED METRIC CONTENT: Clearly separated ANSWER card + SUPPORTING DOCUMENTS card (RAF 7 Criteria) */}
                                      {isMetricExpanded &&
                                        (hasAnyAnswer || sortedMetricDocs.length > 0) &&
                                        (() => {
                                          const renderAnswerCard = () => {
                                            if (!hasAnyAnswer) return null;
                                            const ansWf = getResolvedWorkflowForScope(
                                              'naac',
                                              isUniversity3Tier && collegeFilter !== 'ALL'
                                                ? collegeFilter
                                                : undefined
                                            );
                                            const ansStages =
                                              ansWf.isEnabled === false ? [] : ansWf.stages || [];
                                            const hasActiveAnsFlow = ansStages.length > 0;
                                            const loggedIn = getStoredAuthUser();

                                            // ─── QlM ANSWER CARD ───
                                            if (isQlmMetric && hasQlmAnswer && qlmResponse) {
                                              const qlmStepIdx = qlmResponse.currentStepIndex ?? 0;
                                              const qlmActiveStage =
                                                ansStages[qlmStepIdx] || ansStages[0];
                                              const qlmStageApprovers =
                                                getStageApproversDisplay(qlmActiveStage);
                                              const qlmStatus = qlmResponse.status || 'draft';
                                              const qlmIsDraft = qlmStatus === 'draft';
                                              const qlmIsApproved = qlmStatus === 'approved';
                                              const qlmIsRejected =
                                                qlmStatus === 'changes_requested';
                                              const qlmIsPending = qlmStatus === 'in_review';
                                              const qlmAssignedIds =
                                                qlmActiveStage?.userIds &&
                                                qlmActiveStage.userIds.length > 0
                                                  ? qlmActiveStage.userIds
                                                  : qlmActiveStage?.userId
                                                  ? [qlmActiveStage.userId]
                                                  : [];
                                              const canActOnQlmStep =
                                                qlmIsPending &&
                                                Boolean(qlmActiveStage) &&
                                                (!loggedIn ||
                                                  loggedIn.isSuperAdmin ||
                                                  (Boolean(loggedIn.id) &&
                                                    qlmAssignedIds.includes(loggedIn.id!)) ||
                                                  (loggedIn.roleId === qlmActiveStage?.roleId &&
                                                    (loggedIn.permission === 'Approver' ||
                                                      loggedIn.permission === 'Admin' ||
                                                      !loggedIn.permission)));
                                              const qlmActingApprover =
                                                loggedIn && !loggedIn.isSuperAdmin
                                                  ? loggedIn.name
                                                  : qlmStageApprovers.summary || 'Approver';

                                              return (
                                                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                                                  {/* Card Header */}
                                                  <div className="px-3.5 py-2 bg-slate-50/80 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                                                    <div className="flex items-center gap-2 min-w-0">
                                                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 shrink-0">
                                                        Answer
                                                      </span>
                                                      {hasQlmRichAnswer && (
                                                        <>
                                                          <span className="text-slate-300">·</span>
                                                          <span className="text-[10.5px] text-slate-500 font-medium shrink-0">
                                                            {qlmResponse.wordCount} /{' '}
                                                            {qlmResponse.wordLimit} words
                                                          </span>
                                                        </>
                                                      )}
                                                    </div>

                                                    <div className="flex items-center gap-3 shrink-0">
                                                      {qlmIsDraft ? (
                                                        <div className="inline-flex items-center gap-1.5">
                                                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-300 text-[10px] font-bold">
                                                            Draft
                                                          </span>
                                                          {!metric.isLegacy && (
                                                            <button
                                                              type="button"
                                                              onClick={(e) => {
                                                                e.stopPropagation();
                                                                submitQualitativePackageForApproval({
                                                                  cycleId,
                                                                  metricCode: metric.code,
                                                                  criterionCode:
                                                                    metric.criterionCode || crit.code,
                                                                  keyIndicatorCode: kiCode,
                                                                  answerHtml: qlmResponse.answerHtml,
                                                                  wordLimitOverride: qlmResponse.wordLimit,
                                                                  customFieldValues: qlmResponse.customFieldValues,
                                                                  additionalWebLinks:
                                                                    qlmResponse.additionalWebLinks || [],
                                                                  submittedBy:
                                                                    loggedIn?.name || 'IQAC Coordinator',
                                                                  submittedRole:
                                                                    loggedIn?.role || 'Coordinator',
                                                                  workflowId: ansWf.id,
                                                                  autoApprove: !hasActiveAnsFlow,
                                                                });
                                                                refreshQualitativeResponses();
                                                                if (!hasActiveAnsFlow) {
                                                                  showToast(
                                                                    `Submitted Metric ${metric.code} Answer`
                                                                  );
                                                                } else {
                                                                  const firstStage = ansStages[0];
                                                                  const firstApp =
                                                                    getStageApproversDisplay(firstStage);
                                                                  showToast(
                                                                    `Submitted Metric ${metric.code} Answer → Pending Step 1: ${
                                                                      firstStage?.roleLabel || 'Reviewer'
                                                                    } (${firstApp.summary})`
                                                                  );
                                                                }
                                                              }}
                                                              className="px-2 py-0.5 bg-[#1d4ed8] hover:bg-blue-800 text-white rounded-md text-[10px] font-bold cursor-pointer transition-colors shadow-2xs"
                                                              title="Submit Draft Answer"
                                                            >
                                                              Submit
                                                            </button>
                                                          )}
                                                        </div>
                                                      ) : !hasActiveAnsFlow ? (
                                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                                                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                                                          <span>Submitted</span>
                                                        </span>
                                                      ) : (
                                                        <div className="inline-flex items-center gap-1.5">
                                                          <ApprovalProgressDots
                                                            workflow={ansWf}
                                                            currentStepIndex={qlmStepIdx}
                                                            isCompleted={qlmIsApproved}
                                                            isRejected={qlmIsRejected}
                                                            rejectedAtStepIndex={
                                                              qlmResponse.rejectedAtStepIndex
                                                            }
                                                            rejectionReason={
                                                              qlmResponse.feedbackReason
                                                            }
                                                          />

                                                          {canActOnQlmStep && qlmActiveStage && (
                                                            <div className="inline-flex items-center gap-1">
                                                              <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                  e.stopPropagation();
                                                                  const res =
                                                                    advanceQualitativePackageStep(
                                                                      cycleId,
                                                                      metric.code,
                                                                      ansStages.length,
                                                                      qlmStepIdx,
                                                                      qlmActiveStage.roleLabel ||
                                                                        'Reviewer',
                                                                      qlmActingApprover,
                                                                      ansWf.id
                                                                    );
                                                                  refreshQualitativeResponses();
                                                                  if (res.isNowFinalApproved) {
                                                                    showToast(
                                                                      `Approved by ${qlmActingApprover} — Metric ${metric.code} Answer is now Approved!`
                                                                    );
                                                                  } else {
                                                                    const nextStage =
                                                                      ansStages[res.nextStepIndex];
                                                                    const nextApp =
                                                                      getStageApproversDisplay(
                                                                        nextStage
                                                                      );
                                                                    showToast(
                                                                      `Step ${qlmStepIdx + 1} approved by ${qlmActingApprover} → Pending Step ${
                                                                        res.nextStepIndex + 1
                                                                      }: ${nextStage?.roleLabel} (${nextApp.summary})`
                                                                    );
                                                                  }
                                                                }}
                                                                className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                                                                title={`Approve Answer Step ${qlmStepIdx + 1}`}
                                                              >
                                                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                                                                <span>Approve</span>
                                                              </button>
                                                              <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                  e.stopPropagation();
                                                                  setRejectModalState({
                                                                    docId: qlmResponse.id,
                                                                    fileName: `Metric ${metric.code} — QlM Answer`,
                                                                    metricCode: metric.code,
                                                                    stepIndex: qlmStepIdx,
                                                                    stepNumber: qlmStepIdx + 1,
                                                                    roleLabel:
                                                                      qlmActiveStage.roleLabel ||
                                                                      'Reviewer',
                                                                    approverName: qlmActingApprover,
                                                                    workflowId: ansWf.id,
                                                                    reason: '',
                                                                    isQlmAnswer: true,
                                                                  });
                                                                }}
                                                                className="px-2 py-0.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-md text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                                                                title={`Reject Answer Step ${qlmStepIdx + 1}`}
                                                              >
                                                                <X className="w-2.5 h-2.5 stroke-[3]" />
                                                                <span>Reject</span>
                                                              </button>
                                                            </div>
                                                          )}

                                                          {qlmIsRejected && (
                                                            <button
                                                              type="button"
                                                              onClick={(e) => {
                                                                e.stopPropagation();
                                                                openQlmDrawer();
                                                              }}
                                                              className="px-2 py-0.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-md text-[10px] font-bold cursor-pointer transition-colors"
                                                            >
                                                              Revise
                                                            </button>
                                                          )}
                                                        </div>
                                                      )}

                                                      <span className="text-[11px] text-slate-400 hidden sm:inline whitespace-nowrap">
                                                        {qlmResponse.lastEditedBy} &bull;{' '}
                                                        {qlmResponse.lastEditedAt.split('T')[0]}
                                                      </span>
                                                    </div>
                                                  </div>

                                                  {/* Complete Formatted QlM Answer (only when metric includes a Rich Text field) */}
                                                  {hasQlmRichAnswer && (
                                                    <div
                                                      className="px-4 py-3 text-xs text-slate-700 leading-relaxed whitespace-normal break-words [&_h3]:text-xs [&_h3]:font-bold [&_h3]:text-slate-900 [&_h3]:mt-2 [&_h3]:mb-1 [&_p]:my-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
                                                      dangerouslySetInnerHTML={{
                                                        __html: qlmResponse.answerHtml,
                                                      }}
                                                    />
                                                  )}
                                                  {qlmResponse.customFieldValues &&
                                                    qlmNonRichFields.length > 0 &&
                                                    qlmCustomSummary?.hasAnyInput && (
                                                      <div
                                                        className={
                                                          hasQlmRichAnswer
                                                            ? 'px-4 pb-3 pt-2 border-t border-slate-100'
                                                            : 'px-4 py-3'
                                                        }
                                                      >
                                                        <DynamicFieldsSummaryView
                                                          fields={qlmNonRichFields}
                                                          values={qlmResponse.customFieldValues}
                                                        />
                                                      </div>
                                                    )}
                                                </div>
                                              );
                                            }

                                            // ─── QnM ANSWER CARD ───
                                            if (isQnmMetric && hasQnmAnswer && qnmResponse) {
                                              const qnmStepIdx = qnmResponse.currentStepIndex ?? 0;
                                              const qnmActiveStage =
                                                ansStages[qnmStepIdx] || ansStages[0];
                                              const qnmStageApprovers =
                                                getStageApproversDisplay(qnmActiveStage);
                                              const qnmStatus = qnmResponse.status || 'draft';
                                              const qnmIsDraft = qnmStatus === 'draft';
                                              const qnmIsApproved = qnmStatus === 'approved';
                                              const qnmIsRejected =
                                                qnmStatus === 'changes_requested';
                                              const qnmIsPending = qnmStatus === 'in_review';
                                              const qnmAssignedIds =
                                                qnmActiveStage?.userIds &&
                                                qnmActiveStage.userIds.length > 0
                                                  ? qnmActiveStage.userIds
                                                  : qnmActiveStage?.userId
                                                  ? [qnmActiveStage.userId]
                                                  : [];
                                              const canActOnQnmStep =
                                                qnmIsPending &&
                                                Boolean(qnmActiveStage) &&
                                                (!loggedIn ||
                                                  loggedIn.isSuperAdmin ||
                                                  (Boolean(loggedIn.id) &&
                                                    qnmAssignedIds.includes(loggedIn.id!)) ||
                                                  (loggedIn.roleId === qnmActiveStage?.roleId &&
                                                    (loggedIn.permission === 'Approver' ||
                                                      loggedIn.permission === 'Admin' ||
                                                      !loggedIn.permission)));
                                              const qnmActingApprover =
                                                loggedIn && !loggedIn.isSuperAdmin
                                                  ? loggedIn.name
                                                  : qnmStageApprovers.summary || 'Approver';

                                              const schema = getQnmSchemaForMetric(
                                                metric.code,
                                                metric.name,
                                                metric.answerConfig
                                              );
                                              const summary = computeQnmSummary(
                                                schema,
                                                qnmResponse.yearEntries || [],
                                                qnmResponse.selectedChecklistItems || [],
                                                qnmResponse.selectedOption
                                              );

                                              return (
                                                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                                                  {/* Card Header */}
                                                  <div className="px-3.5 py-2 bg-slate-50/80 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                                                    <div className="flex items-center gap-2 min-w-0">
                                                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 shrink-0">
                                                        Answer
                                                      </span>
                                                      {(() => {
                                                        const badgeText = configuredFields
                                                          ? qnmCustomSummary?.display
                                                          : qnmResponse.computedDisplay;
                                                        return badgeText && badgeText !== '—' ? (
                                                          <>
                                                            <span className="text-slate-300">·</span>
                                                            <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-900 border border-blue-200 text-[11px] font-extrabold">
                                                              {badgeText}
                                                            </span>
                                                          </>
                                                        ) : null;
                                                      })()}
                                                    </div>

                                                    <div className="flex items-center gap-3 shrink-0">
                                                      {qnmIsDraft ? (
                                                        <div className="inline-flex items-center gap-1.5">
                                                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-300 text-[10px] font-bold">
                                                            Draft
                                                          </span>
                                                          {!metric.isLegacy &&
                                                            (summary.hasValue ||
                                                              Boolean(
                                                                qnmResponse.customFieldValues &&
                                                                  Object.keys(
                                                                    qnmResponse.customFieldValues
                                                                  ).length > 0
                                                              )) && (
                                                            <button
                                                              type="button"
                                                              onClick={(e) => {
                                                                e.stopPropagation();
                                                                submitQuantitativeAnswerForApproval({
                                                                  cycleId,
                                                                  metricCode: metric.code,
                                                                  criterionCode:
                                                                    metric.criterionCode || crit.code,
                                                                  keyIndicatorCode: kiCode,
                                                                  inputKind: qnmResponse.inputKind,
                                                                  yearEntries:
                                                                    qnmResponse.yearEntries || [],
                                                                  selectedChecklistItems:
                                                                    qnmResponse.selectedChecklistItems ||
                                                                    [],
                                                                  selectedOption:
                                                                    qnmResponse.selectedOption,
                                                                  computedDisplay:
                                                                    qnmResponse.customFieldValues
                                                                      ? qnmResponse.computedDisplay
                                                                      : summary.display,
                                                                  customFieldValues:
                                                                    qnmResponse.customFieldValues,
                                                                  remarks: qnmResponse.remarks,
                                                                  submittedBy:
                                                                    loggedIn?.name || 'IQAC Coordinator',
                                                                  submittedRole:
                                                                    loggedIn?.role || 'Coordinator',
                                                                  workflowId: ansWf.id,
                                                                  autoApprove: !hasActiveAnsFlow,
                                                                });
                                                                refreshQuantitativeResponses();
                                                                if (!hasActiveAnsFlow) {
                                                                  showToast(
                                                                    `Submitted Metric ${metric.code} Answer`
                                                                  );
                                                                } else {
                                                                  const firstStage = ansStages[0];
                                                                  const firstApp =
                                                                    getStageApproversDisplay(firstStage);
                                                                  showToast(
                                                                    `Submitted Metric ${metric.code} Answer → Pending Step 1: ${
                                                                      firstStage?.roleLabel || 'Reviewer'
                                                                    } (${firstApp.summary})`
                                                                  );
                                                                }
                                                              }}
                                                              className="px-2 py-0.5 bg-[#1d4ed8] hover:bg-blue-800 text-white rounded-md text-[10px] font-bold cursor-pointer transition-colors shadow-2xs"
                                                              title="Submit Draft Answer"
                                                            >
                                                              Submit
                                                            </button>
                                                          )}
                                                        </div>
                                                      ) : !hasActiveAnsFlow ? (
                                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                                                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                                                          <span>Submitted</span>
                                                        </span>
                                                      ) : (
                                                        <div className="inline-flex items-center gap-1.5">
                                                          <ApprovalProgressDots
                                                            workflow={ansWf}
                                                            currentStepIndex={qnmStepIdx}
                                                            isCompleted={qnmIsApproved}
                                                            isRejected={qnmIsRejected}
                                                            rejectedAtStepIndex={
                                                              qnmResponse.rejectedAtStepIndex
                                                            }
                                                            rejectionReason={
                                                              qnmResponse.feedbackReason
                                                            }
                                                          />

                                                          {canActOnQnmStep && qnmActiveStage && (
                                                            <div className="inline-flex items-center gap-1">
                                                              <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                  e.stopPropagation();
                                                                  const res =
                                                                    advanceQuantitativeAnswerStep(
                                                                      cycleId,
                                                                      metric.code,
                                                                      ansStages.length,
                                                                      qnmStepIdx,
                                                                      qnmActiveStage.roleLabel ||
                                                                        'Reviewer',
                                                                      qnmActingApprover,
                                                                      ansWf.id
                                                                    );
                                                                  refreshQuantitativeResponses();
                                                                  if (res.isNowFinalApproved) {
                                                                    showToast(
                                                                      `Approved by ${qnmActingApprover} — Metric ${metric.code} QnM Answer is now Approved!`
                                                                    );
                                                                  } else {
                                                                    const nextStage =
                                                                      ansStages[res.nextStepIndex];
                                                                    const nextApp =
                                                                      getStageApproversDisplay(
                                                                        nextStage
                                                                      );
                                                                    showToast(
                                                                      `Step ${qnmStepIdx + 1} approved by ${qnmActingApprover} → Pending Step ${
                                                                        res.nextStepIndex + 1
                                                                      }: ${nextStage?.roleLabel} (${nextApp.summary})`
                                                                    );
                                                                  }
                                                                }}
                                                                className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                                                                title={`Approve QnM Answer Step ${qnmStepIdx + 1}`}
                                                              >
                                                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                                                                <span>Approve</span>
                                                              </button>
                                                              <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                  e.stopPropagation();
                                                                  setRejectModalState({
                                                                    docId: qnmResponse.id,
                                                                    fileName: `Metric ${metric.code} — QnM Answer`,
                                                                    metricCode: metric.code,
                                                                    stepIndex: qnmStepIdx,
                                                                    stepNumber: qnmStepIdx + 1,
                                                                    roleLabel:
                                                                      qnmActiveStage.roleLabel ||
                                                                      'Reviewer',
                                                                    approverName: qnmActingApprover,
                                                                    workflowId: ansWf.id,
                                                                    reason: '',
                                                                    isQnmAnswer: true,
                                                                  });
                                                                }}
                                                                className="px-2 py-0.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-md text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                                                                title={`Reject QnM Answer Step ${qnmStepIdx + 1}`}
                                                              >
                                                                <X className="w-2.5 h-2.5 stroke-[3]" />
                                                                <span>Reject</span>
                                                              </button>
                                                            </div>
                                                          )}

                                                          {qnmIsRejected && (
                                                            <button
                                                              type="button"
                                                              onClick={(e) => {
                                                                e.stopPropagation();
                                                                openQnmDrawer();
                                                              }}
                                                              className="px-2 py-0.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-md text-[10px] font-bold cursor-pointer transition-colors"
                                                            >
                                                              Revise
                                                            </button>
                                                          )}
                                                        </div>
                                                      )}

                                                      <span className="text-[11px] text-slate-400 hidden sm:inline whitespace-nowrap">
                                                        {qnmResponse.lastEditedBy} &bull;{' '}
                                                        {qnmResponse.lastEditedAt.split('T')[0]}
                                                      </span>
                                                    </div>
                                                  </div>

                                                  {/* Compact QnM Data Breakdown */}
                                                  <div className="px-4 py-2.5 space-y-2 text-xs">
                                                    {configuredFields ? (
                                                      qnmResponse.customFieldValues && (
                                                        <DynamicFieldsSummaryView
                                                          fields={configuredFields}
                                                          values={qnmResponse.customFieldValues}
                                                        />
                                                      )
                                                    ) : (
                                                      <>
                                                        {summary.perYearLabels.length > 0 && (
                                                          <div className="flex flex-wrap items-center gap-2">
                                                            {summary.perYearLabels.map((yr) => (
                                                              <div
                                                                key={yr.year}
                                                                className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px] flex items-center gap-1.5"
                                                              >
                                                                <span className="font-mono text-slate-500 font-semibold">
                                                                  {yr.year}:
                                                                </span>
                                                                <span className="font-bold text-slate-900">
                                                                  {yr.valueText}
                                                                </span>
                                                              </div>
                                                            ))}
                                                          </div>
                                                        )}

                                                        {qnmResponse.inputKind === 'option_checklist' &&
                                                          qnmResponse.selectedChecklistItems?.length >
                                                            0 && (
                                                            <div className="flex flex-wrap gap-1.5">
                                                              {qnmResponse.selectedChecklistItems.map(
                                                                (item) => (
                                                                  <span
                                                                    key={item}
                                                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-[11px] text-slate-700 font-medium"
                                                                  >
                                                                    <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                                                                    <span>{item}</span>
                                                                  </span>
                                                                )
                                                              )}
                                                            </div>
                                                          )}
                                                      </>
                                                    )}

                                                    {qnmResponse.remarks && (
                                                      <p className="text-[11px] text-slate-500">
                                                        Notes: {qnmResponse.remarks}
                                                      </p>
                                                    )}
                                                  </div>
                                                </div>
                                              );
                                            }

                                            return null;
                                          };

                                          const renderDocumentsSection = () => {
                                            if (sortedMetricDocs.length === 0) return null;

                                            const shouldGroupByCollege =
                                              isUniversity3Tier &&
                                              userScopeLevel === 'university';

                                            const getCollegeTheme = (schoolId: string) => {
                                              if (schoolId === 'school-biz') {
                                                return {
                                                  barBg:
                                                    'bg-emerald-50/55 border-l-2 border-l-emerald-500',
                                                  titleText: 'text-emerald-950',
                                                  codePill:
                                                    'bg-emerald-100/80 text-emerald-800 border-emerald-200',
                                                  countPill:
                                                    'bg-white text-emerald-700 border-emerald-200',
                                                };
                                              }
                                              if (schoolId === 'school-design') {
                                                return {
                                                  barBg:
                                                    'bg-purple-50/55 border-l-2 border-l-purple-500',
                                                  titleText: 'text-purple-950',
                                                  codePill:
                                                    'bg-purple-100/80 text-purple-800 border-purple-200',
                                                  countPill:
                                                    'bg-white text-purple-700 border-purple-200',
                                                };
                                              }
                                              return {
                                                barBg:
                                                  'bg-blue-50/55 border-l-2 border-l-blue-500',
                                                titleText: 'text-blue-950',
                                                codePill:
                                                  'bg-blue-100/80 text-blue-800 border-blue-200',
                                                countPill:
                                                  'bg-white text-blue-700 border-blue-200',
                                              };
                                            };

                                        const renderDocumentRow = (
                                          doc: NaacEvidenceDocument,
                                          rowIndentClass: string
                                        ) => {
                                          const isAiUploaded = Boolean(
                                            doc.aiAutoFiled || doc.aiReason
                                          );
                                          const isPopoverOpen = openAiPopoverId === doc.id;
                                          const isCompiledPopoverOpen =
                                            openCompiledPopoverId === doc.id;
                                          const isDocChecked = selectedDocIds.includes(doc.id);
                                          const isRecentlyAdded = recentlyAddedDocIds.includes(doc.id);

                                          return (
                                            <div
                                              key={doc.id}
                                              className={`${rowIndentClass} pr-4 py-2 flex items-center justify-between gap-3 text-xs transition-all duration-1000 ${
                                                isRecentlyAdded
                                                  ? 'bg-emerald-50/90 border-y border-emerald-300 ring-1 ring-emerald-400'
                                                  : doc.isCompiledPdf
                                                  ? 'bg-blue-50/40 hover:bg-blue-50/60'
                                                  : isDocChecked
                                                  ? 'bg-blue-50/25 hover:bg-blue-50/40'
                                                  : 'bg-white hover:bg-blue-50/30'
                                              }`}
                                            >
                                                  {/* Tree Connector + Checkbox + File Format Badge + Filename + Size */}
                                                  <div className="flex items-center gap-2.5 min-w-0 flex-1 flex-wrap sm:flex-nowrap">
                                                    <input
                                                      type="checkbox"
                                                      checked={isDocChecked}
                                                      onChange={() => {
                                                        setSelectedDocIds((prev) =>
                                                          prev.includes(doc.id)
                                                            ? prev.filter((id) => id !== doc.id)
                                                            : [...prev, doc.id]
                                                        );
                                                      }}
                                                      className="w-3.5 h-3.5 rounded border-gray-300 text-[#1d4ed8] focus:ring-blue-500 accent-[#1d4ed8] cursor-pointer shrink-0"
                                                    />

                                                    {/* Metric Number Badge */}
                                                    <span
                                                      className="font-mono text-[11px] font-bold text-blue-700 bg-blue-50/80 border border-blue-200/90 px-2 py-0.5 rounded shadow-2xs shrink-0"
                                                      title={`Metric ${toCanonicalMetric(doc.metricCode || metric.code)}`}
                                                    >
                                                      {toCanonicalMetric(doc.metricCode || metric.code)}
                                                    </span>

                                                    <FileText className="w-3.5 h-3.5 shrink-0 text-blue-600" />
                                                    
                                                    {/* Filename with distinct file link styling */}
                                                    <span
                                                      onClick={() => openFileInNewTab(doc.fileUrl)}
                                                      className={`font-medium hover:text-blue-700 hover:underline cursor-pointer truncate max-w-md ${
                                                        doc.isCompiledPdf
                                                          ? 'text-blue-950 font-bold'
                                                          : 'text-slate-800'
                                                      }`}
                                                      title={doc.fileName || doc.title}
                                                    >
                                                      {doc.fileName || doc.title}
                                                    </span>

                                                    {isRecentlyAdded && (
                                                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-bold animate-pulse inline-flex items-center gap-1 shrink-0">
                                                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                                        <span>Just Added</span>
                                                      </span>
                                                    )}

                                                    {/* File Size badge */}
                                                    <span className="text-[10px] text-slate-400 font-normal shrink-0">
                                                      ({doc.fileSize || '1.8 MB'})
                                                    </span>

                                                    {/* Compiled PDF Badge + Popover */}
                                                    {doc.isCompiledPdf && (
                                                      <div className="relative group inline-block shrink-0">
                                                        <button
                                                          type="button"
                                                          onClick={(e) => {
                                                            e.stopPropagation();
                                                            setOpenCompiledPopoverId(
                                                              isCompiledPopoverOpen ? null : doc.id
                                                            );
                                                          }}
                                                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-[10px] font-bold cursor-pointer transition-colors"
                                                          title="Hover or click to view merged files in this compiled PDF"
                                                        >
                                                          <Layers className="w-2.5 h-2.5 text-blue-600" />
                                                          <span>
                                                            Compiled PDF (
                                                            {doc.compiledSourceFiles?.length || 1} files)
                                                          </span>
                                                        </button>

                                                        {doc.compiledSourceFiles &&
                                                          doc.compiledSourceFiles.length > 0 && (
                                                            <div
                                                              className={`absolute left-0 bottom-full mb-2 w-72 sm:w-80 p-3 rounded-xl bg-slate-900 text-white text-[11px] leading-relaxed shadow-xl border border-slate-700 z-30 transition-all ${
                                                                isCompiledPopoverOpen
                                                                  ? 'opacity-100 visible translate-y-0'
                                                                  : 'opacity-0 invisible translate-y-1 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 pointer-events-none'
                                                              }`}
                                                            >
                                                              <div className="font-bold text-indigo-300 text-[10px] uppercase tracking-wider mb-1.5 pb-1 border-b border-slate-700/80 flex items-center justify-between">
                                                                <span>Merged Source Documents</span>
                                                                <span>
                                                                  {doc.compiledSourceFiles.length} Files
                                                                </span>
                                                              </div>
                                                              <ol className="list-decimal list-inside space-y-1 text-slate-200">
                                                                {doc.compiledSourceFiles.map(
                                                                  (srcName, sIdx) => (
                                                                    <li
                                                                      key={sIdx}
                                                                      className="truncate"
                                                                      title={srcName}
                                                                    >
                                                                      {srcName}
                                                                    </li>
                                                                  )
                                                                )}
                                                              </ol>
                                                            </div>
                                                          )}
                                                      </div>
                                                    )}

                                                    {/* Interactive AI Filed Badge */}
                                                    {isAiUploaded && doc.aiReason && (
                                                      <div className="relative group inline-block shrink-0">
                                                        <button
                                                          type="button"
                                                          onClick={(e) => {
                                                            e.stopPropagation();
                                                            setOpenAiPopoverId(
                                                              isPopoverOpen ? null : doc.id
                                                            );
                                                          }}
                                                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-bold cursor-pointer transition-colors"
                                                          title="Hover or click to view AI filing reasoning"
                                                        >
                                                          <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                                                          <span>AI Filed</span>
                                                        </button>

                                                        <div
                                                          className={`absolute left-0 bottom-full mb-2 w-72 sm:w-80 p-3 rounded-xl bg-slate-900 text-white text-[11px] leading-relaxed shadow-xl border border-slate-700 z-30 transition-all ${
                                                            isPopoverOpen
                                                              ? 'opacity-100 visible translate-y-0'
                                                              : 'opacity-0 invisible translate-y-1 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 pointer-events-none'
                                                          }`}
                                                        >
                                                          <div className="flex items-center justify-between gap-2 mb-1 pb-1 border-b border-slate-700/80">
                                                            <span className="font-bold text-amber-300 flex items-center gap-1 text-[10px] uppercase tracking-wider">
                                                              <Sparkles className="w-3 h-3 text-amber-400" />
                                                              AI Reasoning
                                                            </span>
                                                            {isPopoverOpen && (
                                                              <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                  e.stopPropagation();
                                                                  setOpenAiPopoverId(null);
                                                                }}
                                                                className="text-slate-400 hover:text-white cursor-pointer"
                                                              >
                                                                <X className="w-3 h-3" />
                                                              </button>
                                                            )}
                                                          </div>
                                                          <p className="text-slate-200 font-normal">
                                                            {doc.aiReason}
                                                          </p>
                                                        </div>
                                                      </div>
                                                    )}
                                                  </div>

                                                    {/* Right Side: Approval Dots, Uploader, Date & Actions */}
                                                  <div className="flex items-center gap-3 shrink-0">

                                                    {/* Per-document NAAC Ready toggle for Univ IQAC Coordinator */}
                                                    {isScopedToAssignedCriteria && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">
                <span>Assigned: {Array.from(assignedCriterionCodes).join(', ')}</span>
              </span>
            )}

            {isUniversity3Tier && userScopeLevel === 'university' && (
                                                      <button
                                                        type="button"
                                                        onClick={(e) => {
                                                          e.stopPropagation();
                                                          toggleNaacReadyDoc(doc.id);
                                                        }}
                                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors cursor-pointer ${
                                                          naacReadyDocIds.includes(doc.id)
                                                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                                            : 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100'
                                                        }`}
                                                      >
                                                        <span>{naacReadyDocIds.includes(doc.id) ? 'NAAC Ready ✓' : 'Mark as NAAC Ready'}</span>
                                                      </button>
                                                    )}

                                                    {/* Dynamic Approval Progress Dots + Role-Gated Approve / Reject Actions (hidden for Univ Dean / University level) */}
                                                    {!(isUniversity3Tier && userScopeLevel === 'university') && (() => {
                                                      const uploaderUser = activeUsersList.find(
                                                        (u) =>
                                                          (doc.submittedByFacultyId && u.id === doc.submittedByFacultyId) ||
                                                          (doc.uploadedBy && u.name === doc.uploadedBy)
                                                      );
                                                      const uploaderRoleId = uploaderUser?.roleIds?.[0];
                                                      const activeWf = getResolvedWorkflowForScope(
                                                        'naac',
                                                        isUniversity3Tier ? doc.schoolId : undefined,
                                                        undefined,
                                                        uploaderRoleId
                                                      );
                                                      if (activeWf.isEnabled === false || (activeWf.stages?.length || 0) === 0) {
                                                        return null;
                                                      }
                                                      const stepInfo = getWorkflowStepInfoForDocument(
                                                        doc.status,
                                                        doc.coordinatorReviewStatus,
                                                        activeWf,
                                                        doc.currentStepIndex
                                                      );
                                                      const approverName = stepInfo.approvers?.summary || 'Assigned Approver';
                                                      const isRejected =
                                                        doc.status === 'changes_requested' ||
                                                        doc.coordinatorReviewStatus === 'rejected' ||
                                                        doc.coordinatorReviewStatus === 'changes_requested';

                                                      const loggedIn = getStoredAuthUser();
                                                      const assignedIds = stepInfo.currentStage?.userIds && stepInfo.currentStage.userIds.length > 0
                                                        ? stepInfo.currentStage.userIds
                                                        : stepInfo.currentStage?.userId ? [stepInfo.currentStage.userId] : [];
                                                      const canActOnStep =
                                                        !stepInfo.isCompleted &&
                                                        !isRejected &&
                                                        Boolean(stepInfo.currentStage) &&
                                                        (
                                                          !loggedIn ||
                                                          loggedIn.isSuperAdmin ||
                                                          (Boolean(loggedIn.id) && assignedIds.includes(loggedIn.id!)) ||
                                                          (loggedIn.roleId === stepInfo.currentStage?.roleId &&
                                                            (loggedIn.permission === 'Approver' || loggedIn.permission === 'Admin' || !loggedIn.permission))
                                                        );
                                                      const actingApproverName = loggedIn && !loggedIn.isSuperAdmin ? loggedIn.name : approverName;

                                                      return (
                                                        <div className="inline-flex items-center gap-1.5">
                                                          <ApprovalProgressDots
                                                            workflow={activeWf}
                                                            currentStepIndex={stepInfo.stepIndex}
                                                            isCompleted={stepInfo.isCompleted}
                                                            isRejected={isRejected}
                                                            rejectedAtStepIndex={doc.rejectedAtStepIndex}
                                                            rejectionReason={doc.coordinatorFeedback}
                                                          />

                                                          {canActOnStep && stepInfo.currentStage && (
                                                            <div className="inline-flex items-center gap-1">
                                                              <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                  e.stopPropagation();
                                                                  const res = advanceDocumentWorkflowStep(
                                                                    doc.id,
                                                                    stepInfo.totalSteps,
                                                                    stepInfo.stepIndex,
                                                                    stepInfo.currentStage?.roleLabel || 'Reviewer',
                                                                    actingApproverName,
                                                                    activeWf.id
                                                                  );
                                                                  refreshDocuments();
                                                                  if (res.isNowFinalVerified) {
                                                                    showToast(`Approved by ${actingApproverName} — Document is now Approved!`);
                                                                  } else {
                                                                    const nextStage = activeWf.stages[res.nextStepIndex];
                                                                    const nextApp = getStageApproversDisplay(nextStage);
                                                                    showToast(
                                                                      `Step ${stepInfo.stepNumber} approved by ${actingApproverName} → Now Pending Step ${res.nextStepIndex + 1}: ${nextStage?.roleLabel} (${nextApp.summary})`
                                                                    );
                                                                  }
                                                                }}
                                                                className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                                                                title={`Approve Step ${stepInfo.stepNumber} as ${actingApproverName}`}
                                                              >
                                                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                                                                <span>Approve</span>
                                                              </button>
                                                              <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                  e.stopPropagation();
                                                                  setRejectModalState({
                                                                    docId: doc.id,
                                                                    fileName: doc.fileName || doc.title,
                                                                    metricCode: toCanonicalMetric(doc.metricCode || metric.code),
                                                                    stepIndex: stepInfo.stepIndex,
                                                                    stepNumber: stepInfo.stepNumber,
                                                                    roleLabel: stepInfo.currentStage?.roleLabel || 'Reviewer',
                                                                    approverName: actingApproverName,
                                                                    workflowId: activeWf.id,
                                                                    reason: '',
                                                                  });
                                                                }}
                                                                className="px-1.5 py-0.5 bg-white hover:bg-red-50 text-red-600 border border-red-200 hover:border-red-300 rounded-md text-[10px] font-bold inline-flex items-center gap-0.5 cursor-pointer transition-colors"
                                                                title={`Reject Step ${stepInfo.stepNumber} as ${actingApproverName}`}
                                                              >
                                                                <X className="w-2.5 h-2.5 stroke-[2.5]" />
                                                                <span>Reject</span>
                                                              </button>
                                                            </div>
                                                          )}

                                                          {isRejected && (
                                                            <button
                                                              type="button"
                                                              onClick={(e) => {
                                                                e.stopPropagation();
                                                                const lastRejection = [...(doc.approvalHistory || [])]
                                                                  .reverse()
                                                                  .find((h) => h.action === 'rejected');
                                                                setReuploadModalState({
                                                                  docId: doc.id,
                                                                  currentFileName: doc.fileName || doc.title,
                                                                  crit: crit.code,
                                                                  ki: kiCode,
                                                                  metric: toCanonicalMetric(doc.metricCode || metric.code),
                                                                  rejectionReason:
                                                                    doc.coordinatorFeedback ||
                                                                    lastRejection?.note ||
                                                                    'Changes requested by approver.',
                                                                  rejectedBy: lastRejection
                                                                    ? `${lastRejection.approvedBy} (${lastRejection.roleLabel})`
                                                                    : undefined,
                                                                  replacementFile: null,
                                                                  note: '',
                                                                });
                                                              }}
                                                              className="px-2 py-0.5 bg-white hover:bg-gray-50 text-gray-700 hover:text-gray-900 border border-gray-300 hover:border-gray-400 rounded-md text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                                                              title="View rejection reason, replace file, and resubmit for approval"
                                                            >
                                                              <Upload className="w-2.5 h-2.5 text-gray-500" />
                                                              <span>Re-upload</span>
                                                            </button>
                                                          )}
                                                        </div>
                                                      );
                                                    })()}

                                                    <div className="hidden md:flex items-center gap-2 text-[11px] text-gray-500">
                                                      <span className="truncate max-w-[140px]">
                                                        {doc.uploadedBy || 'Faculty / IQAC'}
                                                      </span>
                                                      <span>&bull;</span>
                                                      <span>{(doc.uploadedAt || '').split('T')[0]}</span>
                                                    </div>

                                                    <div className="inline-flex items-center gap-1">
                                                      <button
                                                        type="button"
                                                        onClick={(e) => {
                                                          e.stopPropagation();
                                                          const docShareUrl =
                                                            doc.naacPortalUrl ||
                                                            `${window.location.origin}/?naacDoc=${encodeURIComponent(
                                                              doc.id
                                                            )}&file=${encodeURIComponent(
                                                              (doc.fileName || doc.title || 'document.pdf').replace(
                                                                /\s+/g,
                                                                '_'
                                                              )
                                                            )}`;
                                                          navigator.clipboard?.writeText(docShareUrl);
                                                          showToast(`Copied document link: ${docShareUrl}`);
                                                        }}
                                                        className="p-1.5 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg cursor-pointer transition-colors"
                                                        title="Copy Document Link for NAAC Portal"
                                                      >
                                                        <Copy className="w-3.5 h-3.5" />
                                                      </button>
                                                      <EditActionButton
                                                        onClick={() =>
                                                          setEditingDocModal({
                                                            docId: doc.id,
                                                            fileName: doc.fileName || doc.title,
                                                            crit: crit.code,
                                                            ki: kiCode,
                                                            metric: metric.code,
                                                            aiReason: isAiUploaded
                                                              ? doc.aiReason
                                                              : undefined,
                                                          })
                                                        }
                                                        title="Edit Criterion, Key Indicator & Metric"
                                                      />
                                                      <button
                                                        type="button"
                                                        onClick={() => openFileInNewTab(doc.fileUrl)}
                                                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer transition-colors"
                                                        title="Open Document"
                                                      >
                                                        <ExternalLink className="w-4 h-4" />
                                                      </button>
                                                      <DeleteActionButton
                                                        onClick={() =>
                                                          handleDelete(
                                                            doc.id,
                                                            doc.fileName || doc.title
                                                          )
                                                        }
                                                        title="Delete Document"
                                                      />
                                                    </div>
                                                  </div>
                                                </div>
                                              );
                                            };

                                        const docsInner = !shouldGroupByCollege ? (
                                          <div className="divide-y divide-gray-100 bg-white">
                                            {sortedMetricDocs.map((doc) =>
                                              renderDocumentRow(
                                                doc,
                                                isQualitativeCaptureEnabled ? 'pl-3.5' : 'pl-16'
                                              )
                                            )}
                                          </div>
                                        ) : (() => {
                                          const collegeGroups: {
                                            schoolId: string;
                                            schoolName: string;
                                            schoolCode: string;
                                            docs: NaacEvidenceDocument[];
                                          }[] = [];

                                          const assignedIds = new Set<string>();
                                          MULTI_COLLEGE_UNIVERSITY_PROFILE.schools.forEach((school) => {
                                            const matched = sortedMetricDocs.filter(
                                              (d) =>
                                                normalizeUniversitySchoolId(d.schoolId, d.schoolName) ===
                                                school.id
                                            );
                                            if (matched.length > 0) {
                                              matched.forEach((m) => assignedIds.add(m.id));
                                              collegeGroups.push({
                                                schoolId: school.id,
                                                schoolName: school.name,
                                                schoolCode: school.code,
                                                docs: matched,
                                              });
                                            }
                                          });

                                          const remainingDocs = sortedMetricDocs.filter(
                                            (d) => !assignedIds.has(d.id)
                                          );
                                          if (remainingDocs.length > 0) {
                                            const existingEng = collegeGroups.find(
                                              (g) => g.schoolId === 'school-eng'
                                            );
                                            if (existingEng) {
                                              existingEng.docs = [...existingEng.docs, ...remainingDocs];
                                            } else {
                                              collegeGroups.push({
                                                schoolId: 'school-eng',
                                                schoolName: 'College of Engineering',
                                                schoolCode: 'COE',
                                                docs: remainingDocs,
                                              });
                                            }
                                          }

                                          return (
                                            <div className="bg-white divide-y divide-slate-200/80">
                                              {collegeGroups.map((group) => {
                                                const theme = getCollegeTheme(group.schoolId);
                                                const groupDocIds = group.docs.map((d) => d.id);
                                                const isAllGroupSelected =
                                                  groupDocIds.length > 0 &&
                                                  groupDocIds.every((id) =>
                                                    selectedDocIds.includes(id)
                                                  );

                                                return (
                                                  <div
                                                    key={group.schoolId}
                                                    className="divide-y divide-gray-100"
                                                  >
                                                    {/* College Logo Sub-Header */}
                                                    <div
                                                      className={`${
                                                        isQualitativeCaptureEnabled ? 'pl-3.5' : 'pl-16'
                                                      } pr-4 py-1.5 flex items-center justify-between gap-2 ${theme.barBg}`}
                                                    >
                                                      <div className="flex items-center gap-2 min-w-0">
                                                        <input
                                                          type="checkbox"
                                                          checked={isAllGroupSelected}
                                                          onChange={() => {
                                                            if (isAllGroupSelected) {
                                                              setSelectedDocIds((prev) =>
                                                                prev.filter(
                                                                  (id) => !groupDocIds.includes(id)
                                                                )
                                                              );
                                                            } else {
                                                              setSelectedDocIds((prev) =>
                                                                Array.from(
                                                                  new Set([...prev, ...groupDocIds])
                                                                )
                                                              );
                                                            }
                                                          }}
                                                          className="w-3.5 h-3.5 rounded border-gray-300 text-[#1d4ed8] focus:ring-blue-500 accent-[#1d4ed8] cursor-pointer shrink-0"
                                                          title={`Select all ${group.docs.length} docs from ${group.schoolName}`}
                                                        />
                                                        <InstitutionLogoBadge
                                                          unitId={group.schoolId}
                                                          size={20}
                                                        />
                                                        <span
                                                          className={`text-xs font-bold truncate ${theme.titleText}`}
                                                        >
                                                          {group.schoolName}
                                                        </span>
                                                        <span
                                                          className={`px-1.5 py-0.5 rounded border text-[10px] font-bold shrink-0 ${theme.codePill}`}
                                                        >
                                                          {group.schoolCode}
                                                        </span>
                                                      </div>

                                                      <span
                                                        className={`px-2 py-0.5 rounded-full border text-[10.5px] font-bold shrink-0 ${theme.countPill}`}
                                                      >
                                                        {group.docs.length}{' '}
                                                        {group.docs.length === 1 ? 'Doc' : 'Docs'}
                                                      </span>
                                                    </div>

                                                    {/* Clubbed Documents of this College */}
                                                    {group.docs.map((doc) =>
                                                      renderDocumentRow(
                                                        doc,
                                                        isQualitativeCaptureEnabled
                                                          ? 'pl-7'
                                                          : 'pl-20'
                                                      )
                                                    )}
                                                  </div>
                                                );
                                              })}
                                            </div>
                                          );
                                        })();

                                        if (!isQualitativeCaptureEnabled) {
                                          return docsInner;
                                        }

                                        return (
                                          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                                            <div className="px-3.5 py-1.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
                                              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                                                Supporting Documents ({sortedMetricDocs.length})
                                              </span>
                                            </div>
                                            {docsInner}
                                          </div>
                                        );
                                      };

                                      if (!isQualitativeCaptureEnabled) {
                                        return renderDocumentsSection();
                                      }

                                      return (
                                        <div className="bg-slate-50/55 pl-14 pr-4 py-3 space-y-2.5 border-b border-slate-200">
                                          {renderAnswerCard()}
                                          {renderDocumentsSection()}
                                        </div>
                                      );
                                    })()}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Compile as One PDF Drawer */}
      {compilePdfModal && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in cursor-pointer"
            onClick={() => setCompilePdfModal(null)}
          />
          <div className="relative w-full max-w-xl md:max-w-2xl h-full bg-white shadow-2xl flex flex-col border-l border-gray-200 animate-in slide-in-from-right duration-300 z-10 text-left">
            <div className="px-6 py-4 border-b border-gray-200 bg-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#1d4ed8] text-white flex items-center justify-center shrink-0 shadow-2xs">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    Compile as One PDF for NAAC SSR Portal
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Merging {compilePdfModal.sourceDocs.length} selected documents into a single compiled PDF &amp; portal link
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCompilePdfModal(null)}
                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {/* Included Files List */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Included Documents ({compilePdfModal.sourceDocs.length} Files in Compilation Order)
                </label>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 max-h-36 overflow-y-auto space-y-1.5">
                  {compilePdfModal.sourceDocs.map((sDoc, idx) => (
                    <div
                      key={sDoc.id}
                      className="flex items-center justify-between gap-2 text-xs bg-white px-2.5 py-1.5 rounded-lg border border-gray-200/80"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-700 font-bold text-[10px] flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="font-medium text-gray-800 truncate">
                          {sDoc.fileName || sDoc.title}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Compiled File Name */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Compiled PDF File Name
                </label>
                <input
                  type="text"
                  value={compilePdfModal.fileName}
                  onChange={(e) =>
                    setCompilePdfModal({
                      ...compilePdfModal,
                      fileName: e.target.value,
                    })
                  }
                  className="w-full text-xs font-semibold px-3 py-2 border border-gray-300 rounded-xl bg-white text-gray-900 outline-none focus:border-indigo-500"
                />
              </div>

              {/* Destination Criterion / Attribute, Key Indicator / Indicator & Metric */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">
                    {isBinaryRegime ? '1. Attribute' : '1. Criterion'}
                  </label>
                  <select
                    value={compilePdfModal.crit}
                    onChange={(e) => {
                      const nextCrit = toCanonicalCrit(e.target.value);
                      const kis = KEY_INDICATORS.filter(
                        (k) => k.criterionCode.toLowerCase() === nextCrit.toLowerCase()
                      );
                      const nextKi = kis[0]?.code || '1.1';
                      const metrics = NAAC_METRICS_LIST.filter(
                        (m) => m.criterionCode.toLowerCase() === nextCrit.toLowerCase()
                      );
                      const nextMetric =
                        metrics.find((m) => m.code.startsWith(`${nextKi}.`))?.code ||
                        metrics[0]?.code ||
                        '1.1.1';
                      setCompilePdfModal({
                        ...compilePdfModal,
                        crit: nextCrit,
                        ki: nextKi,
                        metric: nextMetric,
                        fileName: `Metric_${nextMetric.replace(/\./g, '_')}_Compiled_SSR_Evidence_${compilePdfModal.sourceDocs.length}Files.pdf`,
                      });
                    }}
                    className="w-full text-xs font-semibold px-2.5 py-2 border border-gray-300 rounded-xl bg-white text-gray-800 outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    {NAAC_CRITERIA_SUMMARY.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">
                    {isBinaryRegime ? '2. Indicator' : '2. Key Indicator'}
                  </label>
                  <select
                    value={compilePdfModal.ki}
                    onChange={(e) => {
                      const nextKi = toCanonicalKi(e.target.value);
                      const metrics = NAAC_METRICS_LIST.filter(
                        (m) =>
                          m.criterionCode.toLowerCase() ===
                          compilePdfModal.crit.toLowerCase()
                      );
                      const nextMetric =
                        metrics.find((m) => m.code.startsWith(`${nextKi}.`))?.code ||
                        metrics[0]?.code ||
                        '1.1.1';
                      setCompilePdfModal({
                        ...compilePdfModal,
                        ki: nextKi,
                        metric: nextMetric,
                        fileName: `Metric_${nextMetric.replace(/\./g, '_')}_Compiled_SSR_Evidence_${compilePdfModal.sourceDocs.length}Files.pdf`,
                      });
                    }}
                    className="w-full text-xs font-semibold px-2.5 py-2 border border-gray-300 rounded-xl bg-white text-gray-800 outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    {KEY_INDICATORS.filter(
                      (k) =>
                        k.criterionCode.toLowerCase() ===
                        compilePdfModal.crit.toLowerCase()
                    ).map((ki) => (
                      <option key={ki.code} value={ki.code}>
                        {isBinaryRegime ? 'IND' : 'KI'} {ki.code}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">
                    3. Metric
                  </label>
                  <select
                    value={compilePdfModal.metric}
                    onChange={(e) => {
                      const nextMetric = toCanonicalMetric(e.target.value);
                      const parts = nextMetric.split('.');
                      const parentKi =
                        parts.length >= 2
                          ? `${parts[0]}.${parts[1]}`
                          : compilePdfModal.ki;
                      setCompilePdfModal({
                        ...compilePdfModal,
                        ki: parentKi,
                        metric: nextMetric,
                        fileName: `Metric_${nextMetric.replace(/\./g, '_')}_Compiled_SSR_Evidence_${compilePdfModal.sourceDocs.length}Files.pdf`,
                      });
                    }}
                    className="w-full text-xs font-semibold px-2.5 py-2 border border-gray-300 rounded-xl bg-white text-gray-800 outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    {NAAC_METRICS_LIST.filter(
                      (m) =>
                        m.criterionCode.toLowerCase() ===
                        compilePdfModal.crit.toLowerCase()
                    ).map((m) => (
                      <option key={m.code} value={m.code}>
                        {m.code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-gray-200 flex items-center justify-between shrink-0">
              <span className="text-[11px] text-gray-500 font-medium">
                Generates Index PDF with working NAAC links
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCompilePdfModal(null)}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-200 cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const finalFileName =
                      compilePdfModal.fileName.trim().endsWith('.pdf')
                        ? compilePdfModal.fileName.trim()
                        : `${compilePdfModal.fileName.trim()}.pdf`;

                    const compiledDocId = `compiled-${Date.now()}`;
                    const portalUrl = `${window.location.origin}/?naacDoc=${encodeURIComponent(
                      compiledDocId
                    )}&file=${encodeURIComponent(finalFileName)}`;

                    const critObj = NAAC_CRITERIA_SUMMARY.find(
                      (c) =>
                        c.code.toLowerCase() ===
                        compilePdfModal.crit.toLowerCase()
                    );
                    const metricObj = NAAC_METRICS_LIST.find(
                      (m) => m.code === compilePdfModal.metric
                    );
                    const cycleLabel = `${cycleNumber} (${yearFrom} to ${yearTo})`;

                    const generatedPdfDataUrl = generateCompiledNaacIndexPdfDataUrl({
                      cycleTitle: cycleLabel,
                      criterionCode: compilePdfModal.crit,
                      keyIndicatorCode: compilePdfModal.ki,
                      metricCode: compilePdfModal.metric,
                      metricName:
                        metricObj?.name ||
                        `Metric ${compilePdfModal.metric} Compiled Evidence`,
                      compiledFileName: finalFileName,
                      documents: compilePdfModal.sourceDocs.map((d) => ({
                        id: d.id,
                        title: d.title,
                        fileName: d.fileName || d.title,
                        fileSize: d.fileSize || '1.8 MB',
                        uploadedBy: d.uploadedBy || 'IQAC / Faculty',
                        uploadedAt: d.uploadedAt,
                        fileUrl: d.fileUrl,
                      })),
                    });

                    const kbSize = Math.max(
                      28,
                      Math.round((generatedPdfDataUrl.length * 0.75) / 1024) + 24
                    );

                    addOrUpdateNaacDocument({
                      id: compiledDocId,
                      title: finalFileName.replace(/\.pdf$/i, ''),
                      fileName: finalFileName,
                      fileSize: `${kbSize} KB (Index PDF)`,
                      fileUrl: generatedPdfDataUrl,
                      criterionCode: compilePdfModal.crit,
                      criterionId: critObj?.id || 'crit-1',
                      keyIndicatorCode: compilePdfModal.ki,
                      metricCode: compilePdfModal.metric,
                      metricName:
                        metricObj?.name ||
                        `Metric ${compilePdfModal.metric} Compiled Evidence`,
                      metricType: metricObj?.metricType || 'QnM',
                      uploadedBy: 'IQAC Coordinator',
                      uploadedAt: new Date().toISOString().split('T')[0],
                      status: 'university_verified',
                      cycleId: cycleId,
                      isCompiledPdf: true,
                      compiledSourceFiles: compilePdfModal.sourceDocs.map(
                        (d) => d.fileName || d.title
                      ),
                      naacPortalUrl: portalUrl,
                    });

                    navigator.clipboard?.writeText(portalUrl);
                    refreshDocuments();
                    setExpandedCrits((prev) => ({
                      ...prev,
                      [compilePdfModal.crit]: true,
                    }));
                    setExpandedKis((prev) => ({
                      ...prev,
                      [compilePdfModal.ki]: true,
                    }));
                    setExpandedMetrics((prev) => ({
                      ...prev,
                      [compilePdfModal.metric]: true,
                    }));
                    setSelectedDocIds([]);
                    setCompilePdfModal(null);
                    openFileInNewTab(generatedPdfDataUrl, finalFileName);
                    showToast(
                      `Compiled Index PDF (${kbSize} KB) generated & NAAC link copied!`
                    );
                  }}
                  className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-[#1d4ed8] hover:bg-blue-800 shadow-2xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Generate Compiled PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Filing Destination Drawer */}
      {editingDocModal && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in cursor-pointer"
            onClick={() => setEditingDocModal(null)}
          />
          <div className="relative w-full max-w-xl md:max-w-2xl h-full bg-white shadow-2xl flex flex-col border-l border-gray-200 animate-in slide-in-from-right duration-300 z-10 text-left">
            <div className="px-6 py-4 border-b border-gray-200 bg-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm font-bold text-gray-900">
                  Edit Filing Destination
                </h3>
                <p className="text-xs text-gray-500 truncate max-w-md mt-0.5 font-medium">
                  {editingDocModal.fileName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingDocModal(null)}
                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {/* Criterion / Attribute Selection */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {isBinaryRegime ? '1. Target Attribute' : '1. Target Criterion'}
                </label>
                <select
                  value={editingDocModal.crit}
                  onChange={(e) => {
                    const nextCrit = toCanonicalCrit(e.target.value);
                    const kis = KEY_INDICATORS.filter(
                      (k) => k.criterionCode.toLowerCase() === nextCrit.toLowerCase()
                    );
                    const nextKi = kis[0]?.code || '1.1';
                    const metrics = NAAC_METRICS_LIST.filter(
                      (m) => m.criterionCode.toLowerCase() === nextCrit.toLowerCase()
                    );
                    const nextMetric =
                      metrics.find((m) => m.code.startsWith(`${nextKi}.`))?.code ||
                      metrics[0]?.code ||
                      '1.1.1';
                    setEditingDocModal({
                      ...editingDocModal,
                      crit: nextCrit,
                      ki: nextKi,
                      metric: nextMetric,
                    });
                  }}
                  className="w-full text-xs font-semibold px-3 py-2 border border-gray-300 rounded-xl bg-white text-gray-900 outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {visibleCriteria.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}: {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Key Indicator / Indicator Selection */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {isBinaryRegime ? '2. Indicator' : '2. Key Indicator'}
                </label>
                <select
                  value={editingDocModal.ki}
                  onChange={(e) => {
                    const nextKi = toCanonicalKi(e.target.value);
                    const metrics = NAAC_METRICS_LIST.filter(
                      (m) =>
                        m.criterionCode.toLowerCase() ===
                        editingDocModal.crit.toLowerCase()
                    );
                    const nextMetric =
                      metrics.find((m) => m.code.startsWith(`${nextKi}.`))?.code ||
                      metrics[0]?.code ||
                      '1.1.1';
                    setEditingDocModal({
                      ...editingDocModal,
                      ki: nextKi,
                      metric: nextMetric,
                    });
                  }}
                  className="w-full text-xs font-semibold px-3 py-2 border border-gray-300 rounded-xl bg-white text-gray-900 outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {KEY_INDICATORS.filter(
                    (k) =>
                      k.criterionCode.toLowerCase() ===
                      editingDocModal.crit.toLowerCase()
                  ).map((ki) => (
                    <option key={ki.code} value={ki.code}>
                      {isBinaryRegime ? 'IND' : 'KI'} {ki.code}: {ki.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Metric Selection */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  3. Specific Metric
                </label>
                <select
                  value={editingDocModal.metric}
                  onChange={(e) => {
                    const nextMetric = toCanonicalMetric(e.target.value);
                    const parts = nextMetric.split('.');
                    const parentKi =
                      parts.length >= 2
                        ? `${parts[0]}.${parts[1]}`
                        : editingDocModal.ki;
                    setEditingDocModal({
                      ...editingDocModal,
                      ki: parentKi,
                      metric: nextMetric,
                    });
                  }}
                  className="w-full text-xs font-semibold px-3 py-2 border border-gray-300 rounded-xl bg-white text-gray-900 outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {NAAC_METRICS_LIST.filter(
                    (m) =>
                      m.criterionCode.toLowerCase() ===
                      editingDocModal.crit.toLowerCase()
                  ).map((m) => (
                    <option key={m.code} value={m.code}>
                      {m.code} ({m.metricType}) — {m.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-gray-200 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setEditingDocModal(null)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const critObj = NAAC_CRITERIA_SUMMARY.find(
                    (c) =>
                      c.code.toLowerCase() ===
                      editingDocModal.crit.toLowerCase()
                  );
                  const metricObj = NAAC_METRICS_LIST.find(
                    (m) => m.code === editingDocModal.metric
                  );
                  addOrUpdateNaacDocument({
                    id: editingDocModal.docId,
                    criterionCode: editingDocModal.crit,
                    criterionId: critObj?.id || 'crit-1',
                    keyIndicatorCode: editingDocModal.ki,
                    metricCode: editingDocModal.metric,
                    metricName:
                      metricObj?.name ||
                      `${editingDocModal.metric} Evidence Proof`,
                  });
                  refreshDocuments();
                  showToast(
                    `Updated destination to ${editingDocModal.crit} › KI ${editingDocModal.ki} › Metric ${editingDocModal.metric}`
                  );
                  setEditingDocModal(null);
                }}
                className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-[#1d4ed8] hover:bg-blue-800 shadow-2xs cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Evidence Document Drawer */}
      {uploadModalState && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in cursor-pointer"
            onClick={() => setUploadModalState(null)}
          />
          <div className="relative w-full max-w-xl md:max-w-2xl h-full bg-white shadow-2xl flex flex-col border-l border-gray-200 animate-in slide-in-from-right duration-300 z-10 text-left">
            <div className="px-6 py-4 border-b border-gray-200 bg-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#1d4ed8] text-white flex items-center justify-center shrink-0 shadow-2xs">
                  <Upload className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    Upload NAAC Evidence Document
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    File evidence under {isBinaryRegime ? 'Attribute, Indicator, and Metric' : 'Criterion, Key Indicator, and Metric'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setUploadModalState(null)}
                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {/* Criterion / Attribute Selection */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {isBinaryRegime ? '1. Target Attribute' : '1. Target Criterion'}
                </label>
                <select
                  value={uploadModalState.crit}
                  onChange={(e) => {
                    const nextCrit = toCanonicalCrit(e.target.value);
                    const kis = KEY_INDICATORS.filter(
                      (k) => k.criterionCode.toLowerCase() === nextCrit.toLowerCase()
                    );
                    const nextKi = kis[0]?.code || '1.1';
                    const metrics = NAAC_METRICS_LIST.filter(
                      (m) => m.criterionCode.toLowerCase() === nextCrit.toLowerCase()
                    );
                    const nextMetric =
                      metrics.find((m) => m.code.startsWith(`${nextKi}.`))?.code ||
                      metrics[0]?.code ||
                      '1.1.1';
                    setUploadModalState({
                      ...uploadModalState,
                      crit: nextCrit,
                      ki: nextKi,
                      metric: nextMetric,
                    });
                  }}
                  className="w-full text-xs font-semibold px-3 py-2 border border-gray-300 rounded-xl bg-white text-gray-900 outline-none focus:border-blue-500 cursor-pointer"
                >
                  {visibleCriteria.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}: {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Key Indicator / Indicator Selection */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {isBinaryRegime ? '2. Indicator' : '2. Key Indicator (KI)'}
                </label>
                <select
                  value={uploadModalState.ki}
                  onChange={(e) => {
                    const nextKi = toCanonicalKi(e.target.value);
                    const metrics = NAAC_METRICS_LIST.filter(
                      (m) =>
                        m.criterionCode.toLowerCase() ===
                        uploadModalState.crit.toLowerCase()
                    );
                    const nextMetric =
                      metrics.find((m) => m.code.startsWith(`${nextKi}.`))?.code ||
                      metrics[0]?.code ||
                      '1.1.1';
                    setUploadModalState({
                      ...uploadModalState,
                      ki: nextKi,
                      metric: nextMetric,
                    });
                  }}
                  className="w-full text-xs font-semibold px-3 py-2 border border-gray-300 rounded-xl bg-white text-gray-900 outline-none focus:border-blue-500 cursor-pointer"
                >
                  {KEY_INDICATORS.filter(
                    (k) =>
                      k.criterionCode.toLowerCase() ===
                      uploadModalState.crit.toLowerCase()
                  ).map((ki) => (
                    <option key={ki.code} value={ki.code}>
                      {isBinaryRegime ? 'IND' : 'KI'} {ki.code}: {ki.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Metric Selection */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  3. Metric
                </label>
                <select
                  value={uploadModalState.metric}
                  onChange={(e) => {
                    const nextMetric = toCanonicalMetric(e.target.value);
                    const parts = nextMetric.split('.');
                    const parentKi =
                      parts.length >= 2
                        ? `${parts[0]}.${parts[1]}`
                        : uploadModalState.ki;
                    setUploadModalState({
                      ...uploadModalState,
                      ki: parentKi,
                      metric: nextMetric,
                    });
                  }}
                  className="w-full text-xs font-semibold px-3 py-2 border border-gray-300 rounded-xl bg-white text-gray-900 outline-none focus:border-blue-500 cursor-pointer"
                >
                  {NAAC_METRICS_LIST.filter(
                    (m) =>
                      !m.isLegacy &&
                      m.criterionCode.toLowerCase() ===
                        uploadModalState.crit.toLowerCase()
                  ).map((m) => (
                    <option key={m.code} value={m.code}>
                      Metric {m.code} ({m.metricType}) — {m.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* File Attachment Area */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  4. Select Evidence File (PDF)
                </label>
                <input
                  ref={modalFileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.xlsx,.xls,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    if (file) {
                      setUploadModalState((prev) => (prev ? { ...prev, file } : null));
                    }
                    if (modalFileInputRef.current) modalFileInputRef.current.value = '';
                  }}
                />

                {!uploadModalState.file ? (
                  <div
                    onClick={() => modalFileInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsModalDropDragging(true);
                    }}
                    onDragLeave={() => setIsModalDropDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsModalDropDragging(false);
                      const file = Array.from(e.dataTransfer.files)[0] || null;
                      if (file) {
                        setUploadModalState((prev) => (prev ? { ...prev, file } : null));
                      }
                    }}
                    className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                      isModalDropDragging
                        ? 'border-blue-600 bg-blue-50/80 shadow-inner'
                        : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50/40 bg-gray-50/50'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-800">
                        Click to browse or drop your PDF here
                      </p>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        Accepts standard PDF documents up to 25 MB
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="border border-blue-200 bg-blue-50/70 rounded-xl p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-gray-900 truncate">
                          {uploadModalState.file.name}
                        </p>
                        <p className="text-[11px] text-gray-500">
                          {(uploadModalState.file.size / (1024 * 1024)).toFixed(2)} MB &bull; Ready to file
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setUploadModalState((prev) => (prev ? { ...prev, file: null } : null))
                      }
                      className="p-1 text-gray-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Remove file"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-gray-200 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setUploadModalState(null)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!uploadModalState.file}
                onClick={() => {
                  if (!uploadModalState.file) return;
                  processAndSaveFile(
                    uploadModalState.file,
                    uploadModalState.crit,
                    uploadModalState.metric
                  );
                  setUploadModalState(null);
                }}
                className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-[#1d4ed8] hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-2xs cursor-pointer inline-flex items-center gap-1.5 transition-all"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload &amp; File Evidence</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* REJECT DOCUMENT REASON MODAL                                        */}
      {/* =================================================================== */}
      {rejectModalState && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4 animate-in fade-in duration-150"
          onClick={() => setRejectModalState(null)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-4 bg-white border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">
                  {rejectModalState.isQlmAnswer
                    ? 'Reject QlM Answer'
                    : rejectModalState.isQnmAnswer
                    ? 'Reject QnM Answer'
                    : 'Reject Document'}
                </h3>
                <p className="text-[11px] text-gray-500">
                  Step {rejectModalState.stepNumber}: {rejectModalState.roleLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRejectModalState(null)}
                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4">
              {/* Document Summary */}
              <div className="p-3 rounded-xl bg-slate-50 border border-gray-200 flex items-center gap-2.5">
                <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-gray-900 truncate">
                    {rejectModalState.fileName}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Metric {rejectModalState.metricCode} &bull; Rejecting as{' '}
                    <strong className="text-gray-700">{rejectModalState.approverName}</strong>
                  </p>
                </div>
              </div>

              {/* Reason Textarea */}
              <div>
                <label className="block text-xs font-bold text-gray-800 mb-1.5">
                  Rejection Reason <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={6}
                  autoFocus
                  value={rejectModalState.reason}
                  onChange={(e) =>
                    setRejectModalState((prev) =>
                      prev ? { ...prev, reason: e.target.value } : null
                    )
                  }
                  placeholder="Write reason for rejection..."
                  className="w-full min-h-[130px] px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 resize-y"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 bg-slate-50 border-t border-gray-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModalState(null)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-100 cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!rejectModalState.reason.trim()}
                onClick={() => {
                  if (!rejectModalState.reason.trim()) return;
                  if (rejectModalState.isQlmAnswer) {
                    rejectQualitativePackageStep(
                      cycleId,
                      rejectModalState.metricCode,
                      rejectModalState.stepIndex,
                      rejectModalState.roleLabel,
                      rejectModalState.approverName,
                      rejectModalState.workflowId,
                      rejectModalState.reason.trim()
                    );
                    refreshQualitativeResponses();
                  } else if (rejectModalState.isQnmAnswer) {
                    rejectQuantitativeAnswerStep(
                      cycleId,
                      rejectModalState.metricCode,
                      rejectModalState.stepIndex,
                      rejectModalState.roleLabel,
                      rejectModalState.approverName,
                      rejectModalState.workflowId,
                      rejectModalState.reason.trim()
                    );
                    refreshQuantitativeResponses();
                  } else {
                    rejectDocumentWorkflowStep(
                      rejectModalState.docId,
                      rejectModalState.stepIndex,
                      rejectModalState.roleLabel,
                      rejectModalState.approverName,
                      rejectModalState.workflowId,
                      rejectModalState.reason.trim()
                    );
                    refreshDocuments();
                  }
                  showToast(
                    `Rejected "${rejectModalState.fileName}" at Step ${rejectModalState.stepNumber}`
                  );
                  setRejectModalState(null);
                }}
                className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-2xs cursor-pointer transition-colors"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* RE-UPLOAD & RESUBMIT REJECTED DOCUMENT MODAL                        */}
      {/* =================================================================== */}
      {reuploadModalState && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4 animate-in fade-in duration-150"
          onClick={() => setReuploadModalState(null)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* White Header */}
            <div className="px-5 py-4 bg-white border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Re-upload &amp; Resubmit Document</h3>
                <p className="text-[11px] text-gray-500">
                  Address the feedback below and resubmit for approval
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReuploadModalState(null)}
                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4">
              {/* Rejection Reason Display */}
              <div className="p-3.5 rounded-xl bg-red-50/70 border border-red-200 space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-red-700">Rejection Feedback</span>
                  {reuploadModalState.rejectedBy && (
                    <span className="text-red-600/80 font-medium">{reuploadModalState.rejectedBy}</span>
                  )}
                </div>
                <p className="text-xs text-gray-800 leading-relaxed">
                  {reuploadModalState.rejectionReason}
                </p>
              </div>

              {/* Replace File Picker */}
              <div>
                <label className="block text-xs font-bold text-gray-800 mb-1.5">
                  Upload Corrected File
                </label>
                <input
                  ref={reuploadFileInputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    setReuploadModalState((prev) =>
                      prev ? { ...prev, replacementFile: f } : null
                    );
                  }}
                />
                <div
                  onClick={() => reuploadFileInputRef.current?.click()}
                  className="p-4 rounded-xl border-2 border-dashed border-gray-300 hover:border-blue-500 hover:bg-blue-50/30 transition-all cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Upload className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-900 truncate">
                        {reuploadModalState.replacementFile
                          ? reuploadModalState.replacementFile.name
                          : `Current: ${reuploadModalState.currentFileName}`}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {reuploadModalState.replacementFile
                          ? `${(reuploadModalState.replacementFile.size / (1024 * 1024)).toFixed(2)} MB • Click to change file`
                          : 'Click to browse and replace with updated document'}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-gray-300 text-[11px] font-bold text-gray-700 shrink-0">
                    Choose File
                  </span>
                </div>
              </div>

              {/* Metric Mapping (in case rejected for wrong metric) */}
              <div>
                <label className="block text-xs font-bold text-gray-800 mb-1.5">
                  NAAC Metric
                </label>
                <select
                  value={reuploadModalState.metric}
                  onChange={(e) => {
                    const newMetric = e.target.value;
                    const metricObj = NAAC_METRICS_LIST.find((m) => m.code === newMetric);
                    const parts = newMetric.split('.');
                    setReuploadModalState((prev) =>
                      prev
                        ? {
                            ...prev,
                            metric: newMetric,
                            crit: metricObj?.criterionCode || prev.crit,
                            ki: parts.length >= 2 ? `${parts[0]}.${parts[1]}` : prev.ki,
                          }
                        : null
                    );
                  }}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-800 focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  {NAAC_METRICS_LIST.filter(
                    (m) => !m.isLegacy || m.code === reuploadModalState.metric
                  ).map((m) => (
                    <option key={m.code} value={m.code} disabled={Boolean(m.isLegacy)}>
                      Metric {m.code} — {m.name}{m.isLegacy ? ' (Closed Legacy)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Optional Note to Approver */}
              <div>
                <label className="block text-xs font-bold text-gray-800 mb-1.5">
                  Note to Approver (Optional)
                </label>
                <textarea
                  rows={3}
                  value={reuploadModalState.note}
                  onChange={(e) =>
                    setReuploadModalState((prev) =>
                      prev ? { ...prev, note: e.target.value } : null
                    )
                  }
                  placeholder="e.g., Added Principal signature and college seal on page 2..."
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 resize-y"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 bg-slate-50 border-t border-gray-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setReuploadModalState(null)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-100 cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const activeWf = getResolvedWorkflowForScope('naac');
                  const loggedIn = getStoredAuthUser();
                  const finalizeResubmit = (fileDataUrl?: string) => {
                    resubmitRejectedDocument(reuploadModalState.docId, {
                      fileName: reuploadModalState.replacementFile?.name,
                      fileUrl: fileDataUrl,
                      fileSize: reuploadModalState.replacementFile
                        ? `${Math.max(
                            0.4,
                            Number((reuploadModalState.replacementFile.size / (1024 * 1024)).toFixed(1))
                          )} MB`
                        : undefined,
                      criterionCode: reuploadModalState.crit,
                      keyIndicatorCode: reuploadModalState.ki,
                      metricCode: reuploadModalState.metric,
                      resubmittedBy: loggedIn?.name,
                      note: reuploadModalState.note.trim() || undefined,
                      workflowId: activeWf.id,
                    });
                    refreshDocuments();
                    const s1 = getStageApproversDisplay(activeWf.stages[0]);
                    showToast(
                      `Resubmitted "${
                        reuploadModalState.replacementFile?.name || reuploadModalState.currentFileName
                      }" → Back in Step 1 Approval (${s1.summary})`
                    );
                    setReuploadModalState(null);
                  };

                  if (reuploadModalState.replacementFile) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      finalizeResubmit((ev.target?.result as string) || SAMPLE_PDF_URL);
                    };
                    reader.readAsDataURL(reuploadModalState.replacementFile);
                  } else {
                    finalizeResubmit(undefined);
                  }
                }}
                className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-2xs cursor-pointer transition-colors"
              >
                Resubmit for Approval
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Qualitative & Quantitative Answer Drawers (RAF 7 Criteria) */}
      {isQualitativeCaptureEnabled && (
        <>
          <QualitativeResponseDrawer
            isOpen={Boolean(activeQualitativeMetric)}
            onClose={() => setActiveQualitativeMetric(null)}
            cycleId={cycleId}
            yearFrom={yearFrom}
            yearTo={yearTo}
            metric={activeQualitativeMetric}
            existingResponse={
              activeQualitativeMetric
                ? qualitativeByMetric.get(activeQualitativeMetric.code)
                : undefined
            }
            metricDocuments={
              activeQualitativeMetric
                ? filteredDocuments.filter(
                    (d) =>
                      toCanonicalMetric(d.metricCode || '1.1.1') === activeQualitativeMetric.code
                  )
                : []
            }
            workflow={getResolvedWorkflowForScope(
              'naac',
              isUniversity3Tier && collegeFilter !== 'ALL' ? collegeFilter : undefined
            )}
            defaultSchoolId={
              isUniversity3Tier
                ? lockedCollegeObj?.id ||
                  (collegeFilter !== 'ALL'
                    ? collegeFilter
                    : MULTI_COLLEGE_UNIVERSITY_PROFILE.schools[0]?.id)
                : activeInstitutionProfile.id
            }
            defaultSchoolName={
              isUniversity3Tier
                ? lockedCollegeObj?.name ||
                  MULTI_COLLEGE_UNIVERSITY_PROFILE.schools.find((s) => s.id === collegeFilter)
                    ?.name ||
                  MULTI_COLLEGE_UNIVERSITY_PROFILE.schools[0]?.name
                : activeInstitutionProfile.name
            }
            defaultProgramId={
              lockedDepartmentObj?.id ||
              (departmentFilter !== 'ALL' ? departmentFilter : scopedDepartmentsList[0]?.id) ||
              'prog-cse'
            }
            defaultProgramName={
              lockedDepartmentObj?.name ||
              scopedDepartmentsList.find((d) => d.id === departmentFilter)?.name ||
              scopedDepartmentsList[0]?.name ||
              'Academic Department'
            }
            onUpdated={(msg) => {
              refreshDocuments();
              refreshQualitativeResponses();
              showToast(msg);
            }}
          />

          <QuantitativeResponseDrawer
            isOpen={Boolean(activeQuantitativeMetric)}
            onClose={() => setActiveQuantitativeMetric(null)}
            cycleId={cycleId}
            yearFrom={yearFrom}
            yearTo={yearTo}
            metric={activeQuantitativeMetric}
            existingResponse={
              activeQuantitativeMetric
                ? quantitativeByMetric.get(activeQuantitativeMetric.code)
                : undefined
            }
            workflow={getResolvedWorkflowForScope(
              'naac',
              isUniversity3Tier && collegeFilter !== 'ALL' ? collegeFilter : undefined
            )}
            onUpdated={(msg) => {
              refreshQuantitativeResponses();
              showToast(msg);
            }}
          />
        </>
      )}

      {/* Floating Cursor Drop Tooltip (Follows mouse directly under the document being held) */}
      {dragOverMetric && dragCursorPos && (
        <div
          style={{
            position: 'fixed',
            left: dragCursorPos.x + 16,
            top: dragCursorPos.y + 24,
            pointerEvents: 'none',
            zIndex: 9999,
          }}
          className="px-3 py-1.5 rounded-lg bg-slate-900/95 text-white text-xs font-bold shadow-2xl border border-blue-400 flex items-center gap-2 select-none pointer-events-none animate-in fade-in zoom-in-95 duration-100"
        >
          <Upload className="w-3.5 h-3.5 text-blue-400 animate-bounce shrink-0" />
          <span>Dropping into Metric {dragOverMetric}</span>
        </div>
      )}
    </div>
  );
};
