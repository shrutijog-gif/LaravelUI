import React, { useState, useEffect, useRef } from 'react';
import {
  FolderTree,
  Plus,
  ChevronRight,
  ChevronDown,
  Edit2,
  Trash2,
  Download,
  Upload,
  RotateCcw,
  Check,
  X,
  FileText,
  Sliders,
  ExternalLink,
  HelpCircle,
  Sparkles,
  Home,
  ArrowRight,
  Building2,
  GraduationCap,
  Stethoscope,
  Landmark,
  ShieldCheck,
  ArrowLeft,
  Lock,
  History,
  AlertTriangle,
  GitBranch,
  CheckCircle2,
} from 'lucide-react';
import { EditActionButton, DeleteActionButton } from '../../common/RowActionButtons';
import {
  NaacFrameworkProfile,
  NaacCriterionMaster,
  NaacKeyIndicatorMaster,
  NaacMetricMaster,
  NaacSubMetricMaster,
  NaacFrameworkType,
  AVAILABLE_FRAMEWORK_PRESETS,
  CollegeTrackId,
  RegimeId,
  COLLEGE_TRACKS,
  getTrackRegimeFramework,
  saveTrackRegimeFramework,
  resetTrackRegimeFramework,
  getCycleFrameworkSnapshot,
  saveCycleFrameworkSnapshot,
  cloneMasterFrameworkToCycle,
  exportFrameworkToJson,
  importFrameworkFromJson,
  type NaacFrameworkVersionSnapshot,
  type FrameworkSnapshotAction,
  getMasterSnapshotHistoryKey,
  getCycleSnapshotHistoryKey,
  getFrameworkSnapshots,
  recordFrameworkSnapshot,
} from '../../../data/naacFrameworkData';
import { getFormFieldsForMetric } from '../../../data/naacQuantitativeData';
import { AnswerFieldsBuilderSection, createNewFormField } from './AnswerFieldsDrawer';
import {
  getStoredNaacCycles,
  getStoredNaacDocuments,
  filterDocumentsForCycle,
  NaacSsrCycle,
  NaacEvidenceDocument,
} from '../../../data/naacDmsData';
import { getStoredInstitutionMode } from '../../../data/institutionHierarchyData';
import { getStoredAuthUser } from '../../../services/authService';

export interface CycleFrameworkContext {
  cycle: NaacSsrCycle;
  onBackToCycle: () => void;
}

interface NaacFrameworkMasterProps {
  initialCycleId?: string | null;
  onNavigateToCycle?: (cycleId: string) => void;
  onNavigateToQuickDrop?: () => void;
  cycleContext?: CycleFrameworkContext | null;
}

export const NaacFrameworkMaster: React.FC<NaacFrameworkMasterProps> = ({
  initialCycleId,
  onNavigateToCycle,
  onNavigateToQuickDrop,
  cycleContext = null,
}) => {
  const isCycleMode = Boolean(cycleContext);
  const activeCycle = cycleContext?.cycle || null;
  const isCycleLocked = false;
  const cycleRegime: RegimeId = activeCycle?.regime === 'binary_10' ? 'binary_10' : 'raf_7';
  const todayStr = new Date().toISOString().slice(0, 10);

  const getCurrentEditorName = (): string => {
    const u = getStoredAuthUser();
    return u?.name || u?.username || 'IQAC Admin';
  };

  const formatAuditDate = (dateStr?: string): string => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const resolveTrackFromDemoMode = (): CollegeTrackId => {
    const mode = getStoredInstitutionMode();
    if (mode === 'autonomous_college') return 'autonomous';
    if (mode === 'multi_college_university') return 'university';
    return 'affiliated';
  };

  // 1. College Track & Regime Selection (locked to cycle when in Cycle Snapshot Mode)
  const [demoMode, setDemoMode] = useState(() => getStoredInstitutionMode());
  const [selectedTrack, setSelectedTrack] = useState<CollegeTrackId>(resolveTrackFromDemoMode);
  const [selectedRegime, setSelectedRegime] = useState<RegimeId>(isCycleMode ? cycleRegime : 'raf_7');
  const activeRegime: RegimeId = isCycleMode ? cycleRegime : selectedRegime;
  const isBinaryRegime = activeRegime === 'binary_10';

  useEffect(() => {
    if (isCycleMode) {
      setSelectedRegime(cycleRegime);
    }
  }, [isCycleMode, cycleRegime]);

  useEffect(() => {
    const handleModeChange = () => {
      setDemoMode(getStoredInstitutionMode());
      setSelectedTrack(resolveTrackFromDemoMode());
    };
    window.addEventListener('institution-mode-changed', handleModeChange);
    return () => window.removeEventListener('institution-mode-changed', handleModeChange);
  }, []);

  // Documents filed in this cycle (used for audit guardrails in Cycle Snapshot Mode)
  const [allDocs, setAllDocs] = useState<NaacEvidenceDocument[]>(() => getStoredNaacDocuments());
  useEffect(() => {
    if (!isCycleMode) return;
    const syncDocs = () => setAllDocs(getStoredNaacDocuments());
    window.addEventListener('naac-dms-updated', syncDocs);
    window.addEventListener('storage', syncDocs);
    return () => {
      window.removeEventListener('naac-dms-updated', syncDocs);
      window.removeEventListener('storage', syncDocs);
    };
  }, [isCycleMode]);

  const cycleDocs = React.useMemo(() => {
    if (!isCycleMode || !activeCycle) return [];
    return filterDocumentsForCycle(allDocs, activeCycle.id);
  }, [isCycleMode, activeCycle, allDocs]);

  const docStatsByMetric = React.useMemo(() => {
    const map: Record<string, { total: number; verified: number }> = {};
    cycleDocs.forEach((d) => {
      const code = d.metricCode;
      if (!code) return;
      if (!map[code]) map[code] = { total: 0, verified: 0 };
      map[code].total += 1;
      if (d.status === 'university_verified') map[code].verified += 1;
    });
    return map;
  }, [cycleDocs]);

  // 2. Active Framework State (Master Template OR Cycle Snapshot)
  const [framework, setFramework] = useState<NaacFrameworkProfile>(() =>
    isCycleMode && activeCycle
      ? getCycleFrameworkSnapshot(activeCycle.id, getStoredInstitutionMode(), cycleRegime)
      : getTrackRegimeFramework(selectedTrack, selectedRegime)
  );

  // Active Criterion for Column 1 Drilldown
  const [selectedCritId, setSelectedCritId] = useState<string>(() => {
    return framework.criteria[0]?.id || '';
  });

  // Active Key Indicator for Column 2 Drilldown
  const [selectedKiId, setSelectedKiId] = useState<string>(() => {
    return framework.criteria[0]?.indicators[0]?.id || '';
  });

  // Track expanded state for metrics (default: all collapsed)
  const [expandedMetricIds, setExpandedMetricIds] = useState<Record<string, boolean>>({});

  const toggleMetricExpanded = (metricId: string) => {
    setExpandedMetricIds((prev) => ({
      ...prev,
      [metricId]: !prev[metricId],
    }));
  };

  const snapshotHistoryKey =
    isCycleMode && activeCycle
      ? getCycleSnapshotHistoryKey(demoMode, activeCycle.id)
      : getMasterSnapshotHistoryKey(selectedTrack, selectedRegime);

  const [snapshots, setSnapshots] = useState<NaacFrameworkVersionSnapshot[]>(() =>
    getFrameworkSnapshots(snapshotHistoryKey)
  );
  const [viewingSnapshot, setViewingSnapshot] = useState<NaacFrameworkVersionSnapshot | null>(null);
  const [isSnapshotDropdownOpen, setIsSnapshotDropdownOpen] = useState(false);
  const snapshotDropdownRef = useRef<HTMLDivElement>(null);

  // Explicit Edit Mode + Draft Batching State (Default = Clean View Mode)
  const [isEditMode, setIsEditMode] = useState(false);
  const [draftFramework, setDraftFramework] = useState<NaacFrameworkProfile | null>(null);
  const [pendingChanges, setPendingChanges] = useState<string[]>([]);
  const [isSaveSnapshotModalOpen, setIsSaveSnapshotModalOpen] = useState(false);
  const [snapshotNoteInput, setSnapshotNoteInput] = useState('');
  const defaultAcademicYear = (() => {
    if (isCycleMode && activeCycle?.yearFrom) return activeCycle.yearFrom;
    const yr = new Date().getFullYear();
    return `${yr}-${String((yr + 1) % 100).padStart(2, '0')}`;
  })();
  const [snapshotEffectiveYearInput, setSnapshotEffectiveYearInput] = useState<string>(defaultAcademicYear);

  const SNAPSHOT_ACADEMIC_YEARS = React.useMemo(() => {
    const list: string[] = [];
    for (let y = 2015; y <= 2032; y++) {
      list.push(`${y}-${String((y + 1) % 100).padStart(2, '0')}`);
    }
    if (activeCycle?.yearFrom && !list.includes(activeCycle.yearFrom)) list.push(activeCycle.yearFrom);
    if (activeCycle?.yearTo && !list.includes(activeCycle.yearTo)) list.push(activeCycle.yearTo);
    return list.sort().reverse();
  }, [activeCycle?.yearFrom, activeCycle?.yearTo]);

  const getSnapshotYearLabel = (snap: NaacFrameworkVersionSnapshot): string => {
    if (snap.effectiveFromYear) {
      return `From ${snap.effectiveFromYear}`;
    }
    const d = new Date(snap.timestamp);
    if (!isNaN(d.getTime())) {
      const y = d.getFullYear();
      return `From ${y}-${String((y + 1) % 100).padStart(2, '0')}`;
    }
    return `From ${defaultAcademicYear}`;
  };

  // Sync framework & snapshot history on track/regime or cycle context change
  useEffect(() => {
    const loaded =
      isCycleMode && activeCycle
        ? getCycleFrameworkSnapshot(activeCycle.id, demoMode, cycleRegime)
        : getTrackRegimeFramework(selectedTrack, selectedRegime);
    setFramework(loaded);
    setViewingSnapshot(null);
    setIsEditMode(false);
    setDraftFramework(null);
    setPendingChanges([]);
    setSnapshots(getFrameworkSnapshots(snapshotHistoryKey));
    const firstCrit = loaded.criteria[0];
    if (firstCrit) {
      setSelectedCritId(firstCrit.id);
      setSelectedKiId(firstCrit.indicators[0]?.id || '');
    } else {
      setSelectedCritId('');
      setSelectedKiId('');
    }
  }, [isCycleMode, activeCycle?.id, cycleRegime, demoMode, selectedTrack, selectedRegime, snapshotHistoryKey]);

  // College Track Selector Dropdown state
  const [isTrackDropdownOpen, setIsTrackDropdownOpen] = useState(false);
  const trackDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (trackDropdownRef.current && !trackDropdownRef.current.contains(e.target as Node)) {
        setIsTrackDropdownOpen(false);
      }
      if (snapshotDropdownRef.current && !snapshotDropdownRef.current.contains(e.target as Node)) {
        setIsSnapshotDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Toast State
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);
  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Modals State
  const [editingCriterion, setEditingCriterion] = useState<{ isNew: boolean; data: NaacCriterionMaster } | null>(null);
  const [editingKi, setEditingKi] = useState<{ isNew: boolean; critId: string; data: NaacKeyIndicatorMaster } | null>(null);
  const [editingMetric, setEditingMetric] = useState<{
    isNew: boolean;
    critId: string;
    kiId: string;
    data: NaacMetricMaster;
    originalCode?: string;
    originalName?: string;
    docCount?: number;
    verifiedCount?: number;
  } | null>(null);
  const [metricEditStrategy, setMetricEditStrategy] = useState<'close_and_create' | 'update_in_place'>('close_and_create');
  const [metricEditError, setMetricEditError] = useState<string | null>(null);
  const [editingSubMetric, setEditingSubMetric] = useState<{ isNew: boolean; critId: string; kiId: string; metricId: string; data: NaacSubMetricMaster } | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Working framework (draft copy while in Edit Mode, live otherwise)
  const workingFramework = isEditMode && draftFramework ? draftFramework : framework;

  // All metric codes currently present in working framework (for uniqueness check)
  const existingMetricCodesSet = React.useMemo(() => {
    const s = new Set<string>();
    workingFramework.criteria.forEach((c) =>
      c.indicators.forEach((ki) =>
        ki.metrics.forEach((m) => s.add(m.code.trim().toLowerCase()))
      )
    );
    return s;
  }, [workingFramework]);

  const suggestRevisionCode = (baseCode: string): string => {
    const cleanBase = baseCode.replace(/-R\d*$/i, '');
    let candidate = `${cleanBase}-R`;
    let counter = 2;
    while (existingMetricCodesSet.has(candidate.toLowerCase())) {
      candidate = `${cleanBase}-R${counter}`;
      counter += 1;
    }
    return candidate;
  };

  // Helper to open Edit Metric Modal with live Cycle doc audit check
  const openEditMetricModal = (critId: string, kiId: string, metric: NaacMetricMaster) => {
    setMetricEditError(null);
    const stats = isCycleMode ? docStatsByMetric[metric.code] || { total: 0, verified: 0 } : { total: 0, verified: 0 };
    if (isCycleMode && stats.total > 0) {
      setMetricEditStrategy('close_and_create');
      setEditingMetric({
        isNew: false,
        critId,
        kiId,
        data: { ...metric, code: suggestRevisionCode(metric.code) },
        originalCode: metric.code,
        originalName: metric.name,
        docCount: stats.total,
        verifiedCount: stats.verified,
      });
    } else {
      setMetricEditStrategy('update_in_place');
      setEditingMetric({
        isNew: false,
        critId,
        kiId,
        data: { ...metric },
        originalCode: metric.code,
        originalName: metric.name,
        docCount: stats.total,
        verifiedCount: stats.verified,
      });
    }
  };

  // Guard against accidental navigation away with unsaved edits
  const confirmDiscardIfDirty = (): boolean => {
    if (isEditMode && pendingChanges.length > 0) {
      return window.confirm(
        `You have ${pendingChanges.length} unsaved change${pendingChanges.length !== 1 ? 's' : ''}. Discard them and exit Edit Mode?`
      );
    }
    return true;
  };

  const handleEnterEditMode = () => {
    setViewingSnapshot(null);
    setDraftFramework(JSON.parse(JSON.stringify(framework)));
    setPendingChanges([]);
    setIsEditMode(true);
  };

  const handleCancelEditMode = () => {
    if (!confirmDiscardIfDirty()) return;
    setIsEditMode(false);
    setDraftFramework(null);
    setPendingChanges([]);
  };

  // Stage an edit inside the current Edit Mode draft (persisted only when Save Snapshot is clicked)
  const applyDraftChange = (updated: NaacFrameworkProfile, changeSummary: string) => {
    setDraftFramework(updated);
    setPendingChanges((prev) => [...prev, changeSummary]);
  };

  // Framework Save helper (Commits live framework & records ONE batch snapshot)
  const handleSaveFramework = (
    updated: NaacFrameworkProfile,
    changeMeta?: {
      changeSummary: string;
      effectiveFromYear?: string;
      changesList?: string[];
      note?: string;
      itemCode?: string;
      actionType: FrameworkSnapshotAction;
    }
  ) => {
    const previousProfile = framework;
    setFramework(updated);
    setViewingSnapshot(null);
    setIsEditMode(false);
    setDraftFramework(null);
    setPendingChanges([]);
    if (isCycleMode && activeCycle) {
      saveCycleFrameworkSnapshot(activeCycle.id, demoMode, updated);
    } else {
      saveTrackRegimeFramework(selectedTrack, selectedRegime, updated);
    }
    if (changeMeta) {
      const nextSnaps = recordFrameworkSnapshot(snapshotHistoryKey, {
        editedBy: getCurrentEditorName(),
        effectiveFromYear: changeMeta.effectiveFromYear || defaultAcademicYear,
        baselineEffectiveFromYear: activeCycle?.yearFrom || '2023-24',
        changeSummary: changeMeta.changeSummary,
        changesList: changeMeta.changesList,
        note: changeMeta.note,
        itemCode: changeMeta.itemCode,
        actionType: changeMeta.actionType,
        profile: updated,
        baselineProfile: previousProfile,
      });
      setSnapshots(nextSnaps);
      return nextSnaps[0] || null;
    }
    return null;
  };

  // Commit all batched draft changes as a single Snapshot
  const handleCommitSnapshot = () => {
    if (!draftFramework || pendingChanges.length === 0) return;
    const trimmedNote = snapshotNoteInput.trim();
    if (!trimmedNote) return;
    const chosenYear = snapshotEffectiveYearInput || defaultAcademicYear;
    const defaultSummary =
      pendingChanges.length === 1
        ? pendingChanges[0]
        : `${pendingChanges.length} changes (${pendingChanges.slice(0, 2).join(', ')}${pendingChanges.length > 2 ? '…' : ''})`;
    const savedSnap = handleSaveFramework(draftFramework, {
      changeSummary: trimmedNote || defaultSummary,
      effectiveFromYear: chosenYear,
      changesList: [...pendingChanges],
      note: trimmedNote || undefined,
      actionType: 'edited',
    });
    setIsSaveSnapshotModalOpen(false);
    setSnapshotNoteInput('');
    showToast(
      savedSnap
        ? `Saved Snapshot (${getSnapshotYearLabel(savedSnap)} · ${pendingChanges.length} change${pendingChanges.length !== 1 ? 's' : ''})!`
        : 'Saved framework snapshot!'
    );
  };

  // Load any historical snapshot (or null to return to Current Live) into the workspace
  const handleSelectSnapshot = (snap: NaacFrameworkVersionSnapshot | null) => {
    if (!confirmDiscardIfDirty()) return;
    setIsEditMode(false);
    setDraftFramework(null);
    setPendingChanges([]);
    setViewingSnapshot(snap);
    setIsSnapshotDropdownOpen(false);
    const targetProfile = snap ? snap.profile : framework;
    // Keep currently selected Criterion & KI if present in the loaded snapshot
    const matchedCrit =
      targetProfile.criteria.find((c) => c.id === selectedCritId) || targetProfile.criteria[0];
    if (matchedCrit) {
      setSelectedCritId(matchedCrit.id);
      const matchedKi =
        matchedCrit.indicators.find((k) => k.id === selectedKiId) || matchedCrit.indicators[0];
      setSelectedKiId(matchedKi?.id || '');
    } else {
      setSelectedCritId('');
      setSelectedKiId('');
    }
    if (snap) {
      showToast(`Loaded Snapshot (${getSnapshotYearLabel(snap)} · ${snap.changeSummary})`, 'info');
    } else {
      showToast('Returned to Current Live Framework', 'info');
    }
  };

  // Restore the currently previewed snapshot as the live framework
  const handleRestoreSnapshot = (snap: NaacFrameworkVersionSnapshot) => {
    const restored: NaacFrameworkProfile = JSON.parse(JSON.stringify(snap.profile));
    const yrLabel = getSnapshotYearLabel(snap);
    handleSaveFramework(restored, {
      changeSummary: `Restored snapshot (${yrLabel}: ${snap.changeSummary})`,
      effectiveFromYear: snap.effectiveFromYear || defaultAcademicYear,
      actionType: 'restored',
    });
    showToast(`Restored snapshot (${yrLabel}) as live framework!`);
  };

  // Displayed profile (historical preview snapshot > Edit Mode draft > live framework)
  const displayedFramework = viewingSnapshot ? viewingSnapshot.profile : workingFramework;
  const isReadOnlyPreview = Boolean(viewingSnapshot) || !isEditMode;

  // Total Weightage check (reflects whichever snapshot or draft is currently displayed)
  const totalWeightage = displayedFramework.criteria.reduce((sum, c) => sum + (c.weightage || 0), 0);

  // Criterion CRUD (Stages into draft while in Edit Mode)
  const handleSaveCriterion = () => {
    if (!editingCriterion) return;
    const { isNew, data } = editingCriterion;
    let nextCriteria = [...workingFramework.criteria];
    if (isNew) {
      const newId = `crit-custom-${Date.now()}`;
      nextCriteria.push({ ...data, id: newId, indicators: [] });
      setSelectedCritId(newId);
      setSelectedKiId('');
    } else {
      nextCriteria = nextCriteria.map((c) => (c.id === data.id ? { ...c, ...data } : c));
    }
    applyDraftChange(
      { ...workingFramework, criteria: nextCriteria },
      isNew ? `Added ${data.code}` : `Edited ${data.code}`
    );
    setEditingCriterion(null);
    showToast(`${isNew ? 'Added' : 'Updated'} ${data.code} (unsaved — click Save Snapshot)`, 'info');
  };

  const handleDeleteCriterion = (critId: string, code: string) => {
    if (isCycleMode) {
      const targetCrit = workingFramework.criteria.find((c) => c.id === critId);
      const docsInside = (targetCrit?.indicators || []).reduce(
        (sum, ki) => sum + ki.metrics.reduce((mSum, m) => mSum + (docStatsByMetric[m.code]?.total || 0), 0),
        0
      );
      if (docsInside > 0) {
        showToast(`Cannot delete ${code}: ${docsInside} document(s) are already filed under it in this cycle.`, 'error');
        return;
      }
    }
    if (!window.confirm(`Delete ${code} and all its indicators?`)) return;
    const nextCriteria = workingFramework.criteria.filter((c) => c.id !== critId);
    applyDraftChange({ ...workingFramework, criteria: nextCriteria }, `Deleted ${code}`);
    if (selectedCritId === critId) {
      const firstCrit = nextCriteria[0];
      setSelectedCritId(firstCrit?.id || '');
      setSelectedKiId(firstCrit?.indicators[0]?.id || '');
    }
    showToast(`Deleted ${code} (unsaved — click Save Snapshot)`, 'info');
  };

  // KI CRUD (Stages into draft while in Edit Mode)
  const handleSaveKi = () => {
    if (!editingKi) return;
    const { isNew, critId, data } = editingKi;
    let createdKiId = data.id;
    const nextCriteria = workingFramework.criteria.map((c) => {
      if (c.id !== critId) return c;
      let nextKis = [...c.indicators];
      if (isNew) {
        createdKiId = `ki-custom-${Date.now()}`;
        nextKis.push({ ...data, id: createdKiId, metrics: [] });
      } else {
        nextKis = nextKis.map((ki) => (ki.id === data.id ? { ...ki, ...data } : ki));
      }
      return { ...c, indicators: nextKis };
    });
    const labelPrefix = isBinaryRegime ? 'IND' : 'KI';
    applyDraftChange(
      { ...workingFramework, criteria: nextCriteria },
      isNew ? `Added ${labelPrefix} ${data.code}` : `Edited ${labelPrefix} ${data.code}`
    );
    setSelectedKiId(createdKiId);
    setEditingKi(null);
    showToast(`${isNew ? 'Added' : 'Updated'} ${labelPrefix} ${data.code} (unsaved — click Save Snapshot)`, 'info');
  };

  const handleDeleteKi = (critId: string, kiId: string, code: string) => {
    if (isCycleMode) {
      const targetKi = workingFramework.criteria
        .find((c) => c.id === critId)
        ?.indicators.find((k) => k.id === kiId);
      const docsInside = (targetKi?.metrics || []).reduce(
        (sum, m) => sum + (docStatsByMetric[m.code]?.total || 0),
        0
      );
      if (docsInside > 0) {
        showToast(`Cannot delete Indicator ${code}: ${docsInside} document(s) are already filed under it.`, 'error');
        return;
      }
    }
    if (!window.confirm(`Delete ${isBinaryRegime ? 'Indicator' : 'Key Indicator'} ${code}?`)) return;
    const nextCriteria = workingFramework.criteria.map((c) => {
      if (c.id !== critId) return c;
      return { ...c, indicators: c.indicators.filter((ki) => ki.id !== kiId) };
    });
    const labelPrefix = isBinaryRegime ? 'IND' : 'KI';
    applyDraftChange({ ...workingFramework, criteria: nextCriteria }, `Deleted ${labelPrefix} ${code}`);
    if (selectedKiId === kiId) {
      const firstAvailable = nextCriteria.find((c) => c.indicators.length > 0)?.indicators[0]?.id || '';
      setSelectedKiId(firstAvailable);
    }
    showToast(`Deleted ${labelPrefix} ${code} (unsaved — click Save Snapshot)`, 'info');
  };

  // Metric CRUD (Stages into draft with Cycle Snapshot Before/After Audit Guardrail)
  const handleSaveMetric = () => {
    if (!editingMetric) return;
    const { isNew, critId, kiId, data, originalCode, originalName, docCount = 0 } = editingMetric;
    const trimmedCode = data.code.trim();
    const trimmedName = data.name.trim();

    if (!trimmedCode || !trimmedName) {
      setMetricEditError('Both Metric Code and Metric Official Question Text are required.');
      return;
    }

    // Cycle Mode + Existing Docs + Close Legacy & Create New
    if (isCycleMode && !isNew && docCount > 0 && metricEditStrategy === 'close_and_create') {
      const prevCode = originalCode || data.code;
      if (trimmedCode.toLowerCase() === prevCode.trim().toLowerCase()) {
        setMetricEditError(
          `New metric code must differ from closed legacy Metric ${prevCode} so pre-edit and post-edit documents stay separated.`
        );
        return;
      }
      if (existingMetricCodesSet.has(trimmedCode.toLowerCase())) {
        setMetricEditError(`Metric code "${trimmedCode}" already exists in this cycle.`);
        return;
      }

      const nextCriteria = workingFramework.criteria.map((c) => {
        if (c.id !== critId) return c;
        return {
          ...c,
          indicators: c.indicators.map((ki) => {
            if (ki.id !== kiId) return ki;
            const nextMetrics: NaacMetricMaster[] = [];
            ki.metrics.forEach((m) => {
              if (m.id === data.id) {
                // Close old metric as read-only legacy
                nextMetrics.push({
                  ...m,
                  isLegacy: true,
                  closedAt: todayStr,
                  closedBy: getCurrentEditorName(),
                  supersededByCode: trimmedCode,
                });
                // Insert new active replacement right below it
                nextMetrics.push({
                  ...m,
                  id: `m-rev-${Date.now()}`,
                  code: trimmedCode,
                  name: trimmedName,
                  metricType: data.metricType,
                  weightage: Number(data.weightage) || 0,
                  description: data.description || '',
                  answerConfig: data.answerConfig,
                  isLegacy: false,
                  closedAt: undefined,
                  closedBy: undefined,
                  supersededByCode: undefined,
                  auditNote: `Effective ${todayStr} • Replaced legacy Metric ${prevCode}`,
                  subMetrics: m.subMetrics ? JSON.parse(JSON.stringify(m.subMetrics)) : [],
                });
              } else {
                nextMetrics.push(m);
              }
            });
            return { ...ki, metrics: nextMetrics };
          }),
        };
      });

      applyDraftChange(
        { ...workingFramework, criteria: nextCriteria },
        `Closed Legacy Metric ${prevCode} → Created ${trimmedCode}`
      );
      setEditingMetric(null);
      setMetricEditError(null);
      showToast(
        `Staged Legacy split ${prevCode} → ${trimmedCode} (click Save Snapshot to commit)`,
        'info'
      );
      return;
    }

    // Standard New Metric, Master Edit, Direct Cycle Edit (0 docs), or Update In Place (with docs)
    const prevCode = originalCode || data.code;
    const codeChanged = isNew || trimmedCode.toLowerCase() !== prevCode.trim().toLowerCase();
    if (codeChanged && existingMetricCodesSet.has(trimmedCode.toLowerCase())) {
      setMetricEditError(`Metric code "${trimmedCode}" already exists in this framework.`);
      return;
    }

    const prevTitle = originalName || data.name;
    const auditNoteForUpdate =
      isCycleMode && !isNew && docCount > 0
        ? trimmedName !== prevTitle
          ? `Originally "${prevTitle}" • Updated on ${todayStr}`
          : data.auditNote || `Clarified on ${todayStr}`
        : data.auditNote;

    const nextCriteria = workingFramework.criteria.map((c) => {
      if (c.id !== critId) return c;
      const nextKis = c.indicators.map((ki) => {
        if (ki.id !== kiId) return ki;
        let nextMetrics = [...ki.metrics];
        if (isNew) {
          nextMetrics.push({
            ...data,
            code: trimmedCode,
            name: trimmedName,
            id: `m-custom-${Date.now()}`,
            subMetrics: [],
          });
        } else {
          nextMetrics = nextMetrics.map((m) =>
            m.id === data.id
              ? {
                  ...m,
                  ...data,
                  code: isCycleMode && docCount > 0 ? m.code : trimmedCode,
                  name: trimmedName,
                  ...(auditNoteForUpdate ? { auditNote: auditNoteForUpdate } : {}),
                }
              : m
          );
        }
        return { ...ki, metrics: nextMetrics };
      });
      return { ...c, indicators: nextKis };
    });
    const finalMetricCode = isCycleMode && docCount > 0 ? prevCode : trimmedCode;
    applyDraftChange(
      { ...workingFramework, criteria: nextCriteria },
      isNew ? `Added Metric ${trimmedCode}` : `Edited Metric ${finalMetricCode}`
    );
    setEditingMetric(null);
    setMetricEditError(null);
    showToast(
      `${isNew ? 'Added' : 'Updated'} Metric ${finalMetricCode} (unsaved — click Save Snapshot)`,
      'info'
    );
  };

  const handleDeleteMetric = (critId: string, kiId: string, metricId: string, code: string) => {
    if (isCycleMode) {
      const stats = docStatsByMetric[code];
      if (stats && stats.total > 0) {
        showToast(
          `Cannot delete Metric ${code} (${stats.total} doc${stats.total > 1 ? 's' : ''} filed). Click Edit → "Close Legacy & Create New" instead.`,
          'error'
        );
        return;
      }
    }
    if (!window.confirm(`Delete Metric ${code}?`)) return;
    const nextCriteria = workingFramework.criteria.map((c) => {
      if (c.id !== critId) return c;
      const nextKis = c.indicators.map((ki) => {
        if (ki.id !== kiId) return ki;
        return { ...ki, metrics: ki.metrics.filter((m) => m.id !== metricId) };
      });
      return { ...c, indicators: nextKis };
    });
    applyDraftChange({ ...workingFramework, criteria: nextCriteria }, `Deleted Metric ${code}`);
    showToast(`Deleted Metric ${code} (unsaved — click Save Snapshot)`, 'info');
  };

  // Sub-Metric CRUD (Stages into draft while in Edit Mode)
  const handleSaveSubMetric = () => {
    if (!editingSubMetric) return;
    const { isNew, critId, kiId, metricId, data } = editingSubMetric;
    const nextCriteria = workingFramework.criteria.map((c) => {
      if (c.id !== critId) return c;
      const nextKis = c.indicators.map((ki) => {
        if (ki.id !== kiId) return ki;
        const nextMetrics = ki.metrics.map((m) => {
          if (m.id !== metricId) return m;
          let nextSub = [...(m.subMetrics || [])];
          if (isNew) {
            nextSub.push({ ...data, id: `sm-custom-${Date.now()}` });
          } else {
            nextSub = nextSub.map((sm) => (sm.id === data.id ? { ...sm, ...data } : sm));
          }
          return { ...m, subMetrics: nextSub };
        });
        return { ...ki, metrics: nextMetrics };
      });
      return { ...c, indicators: nextKis };
    });
    applyDraftChange(
      { ...workingFramework, criteria: nextCriteria },
      isNew ? `Added Sub-Metric ${data.code}` : `Edited Sub-Metric ${data.code}`
    );
    setEditingSubMetric(null);
    showToast(`${isNew ? 'Added' : 'Updated'} Sub-Metric ${data.code} (unsaved — click Save Snapshot)`, 'info');
  };

  const handleDeleteSubMetric = (critId: string, kiId: string, metricId: string, subId: string) => {
    const nextCriteria = workingFramework.criteria.map((c) => {
      if (c.id !== critId) return c;
      const nextKis = c.indicators.map((ki) => {
        if (ki.id !== kiId) return ki;
        const nextMetrics = ki.metrics.map((m) => {
          if (m.id !== metricId) return m;
          return { ...m, subMetrics: (m.subMetrics || []).filter((sm) => sm.id !== subId) };
        });
        return { ...ki, metrics: nextMetrics };
      });
      return { ...c, indicators: nextKis };
    });
    applyDraftChange({ ...workingFramework, criteria: nextCriteria }, 'Deleted Sub-Metric');
    showToast('Deleted Sub-Metric (unsaved — click Save Snapshot)', 'info');
  };

  // Reset Defaults for active track & regime (or re-clone Master Template in Cycle Mode)
  const handleResetToDefault = () => {
    const clean =
      isCycleMode && activeCycle
        ? cloneMasterFrameworkToCycle(activeCycle.id, demoMode, cycleRegime)
        : resetTrackRegimeFramework(selectedTrack, selectedRegime);
    setFramework(clean);
    setSelectedCritId(clean.criteria[0]?.id || '');
    setSelectedKiId(clean.criteria[0]?.indicators[0]?.id || '');
    setResetConfirmOpen(false);
    showToast(
      isCycleMode && activeCycle
        ? `Re-synced ${activeCycle.cycleNumber} snapshot with current Master Template.`
        : `Reset ${clean.name} to official NAAC guidelines!`
    );
  };

  // Export JSON
  const handleExportJson = () => {
    const jsonStr = exportFrameworkToJson(framework);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = isCycleMode && activeCycle
      ? `naac_cycle_${activeCycle.id}_${activeRegime}.json`
      : `naac_master_${selectedTrack}_${activeRegime}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported Framework JSON');
  };

  // Import JSON
  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        if (!parsed || !Array.isArray(parsed.criteria)) {
          throw new Error('Invalid framework JSON: missing criteria array');
        }
        handleSaveFramework(parsed, {
          changeSummary: `Imported custom framework JSON (${parsed.name || 'Custom'})`,
          actionType: 'imported',
        });
        setSelectedCritId(parsed.criteria[0]?.id || '');
        setSelectedKiId(parsed.criteria[0]?.indicators[0]?.id || '');
        showToast('Imported custom framework!');
      } catch (err: any) {
        showToast(`Failed to import JSON: ${err.message}`, 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Icon helper for college tracks
  const getTrackIcon = (iconName: string, isSelected: boolean) => {
    const cls = `w-5 h-5 ${isSelected ? 'text-white' : 'text-slate-600'}`;
    switch (iconName) {
      case 'Building2':
        return <Building2 className={cls} />;
      case 'GraduationCap':
        return <GraduationCap className={cls} />;
      case 'Stethoscope':
        return <Stethoscope className={cls} />;
      case 'Landmark':
        return <Landmark className={cls} />;
      default:
        return <FolderTree className={cls} />;
    }
  };

  const currentTrack = COLLEGE_TRACKS.find((t) => t.id === selectedTrack) || COLLEGE_TRACKS[0];

  // Active Criterion for Column 1 Drilldown (uses whichever snapshot is currently loaded)
  const activeCriterion: NaacCriterionMaster | null =
    displayedFramework.criteria.find((c) => c.id === selectedCritId) ||
    displayedFramework.criteria[0] ||
    null;

  // Active Key Indicator under the active Criterion
  let activeKi: NaacKeyIndicatorMaster | null = null;
  if (activeCriterion) {
    activeKi =
      activeCriterion.indicators.find((ki) => ki.id === selectedKiId) ||
      activeCriterion.indicators[0] ||
      null;
  }
  const activeKiParentCriterion = activeCriterion;

  const handleSelectCriterion = (crit: NaacCriterionMaster) => {
    setSelectedCritId(crit.id);
    if (crit.indicators.length > 0) {
      setSelectedKiId(crit.indicators[0].id);
    } else {
      setSelectedKiId('');
    }
  };

  return (
    <div className="w-full space-y-5 animate-in fade-in pb-16 text-slate-800">
      {/* Toast Alert */}
      {toastMsg && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-lg text-xs font-bold animate-in fade-in slide-in-from-bottom-2 ${
            toastMsg.type === 'error'
              ? 'bg-rose-600 text-white'
              : toastMsg.type === 'info'
              ? 'bg-blue-600 text-white'
              : 'bg-emerald-600 text-white'
          }`}
        >
          <Check className="w-4 h-4" />
          <span>{toastMsg.text}</span>
        </div>
      )}

      {/* Breadcrumb matching overall CMS NAAC pages */}
      <div className="flex items-center gap-2 text-xs font-semibold text-gray-600 flex-wrap">
        <Home className="w-3.5 h-3.5 text-gray-500" />
        <span>/</span>
        {isCycleMode && cycleContext && activeCycle ? (
          <>
            <button
              type="button"
              onClick={cycleContext.onBackToCycle}
              className="hover:text-blue-600 underline cursor-pointer"
            >
              SSR Cycles
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={cycleContext.onBackToCycle}
              className="hover:text-blue-600 underline cursor-pointer"
            >
              {activeCycle.cycleNumber} ({activeCycle.yearFrom} to {activeCycle.yearTo})
            </button>
            <span>/</span>
            <span className="text-gray-900 font-bold">Customize Cycle Framework</span>
          </>
        ) : (
          <>
            <span
              onClick={onNavigateToQuickDrop}
              className="hover:text-blue-600 cursor-pointer"
            >
              NAAC
            </span>
            <span>/</span>
            <span className="text-gray-900 font-bold">Key Indicator Framework Master</span>
          </>
        )}
      </div>

      {/* Standard CMS Page Heading Bar (Title Left + College Track Dropdown Right) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <div className="flex items-center gap-3 flex-wrap">
          {isCycleMode && cycleContext && activeCycle && (
            <button
              type="button"
              onClick={() => {
                if (!confirmDiscardIfDirty()) return;
                cycleContext.onBackToCycle();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 hover:text-blue-700 border border-gray-200 hover:border-blue-300 text-xs font-bold shadow-2xs transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to {activeCycle.cycleNumber}</span>
            </button>
          )}
          <h1 className="text-lg sm:text-xl font-bold text-gray-900">
            {isCycleMode && activeCycle
              ? `Customize Framework — ${activeCycle.cycleNumber}`
              : 'Key Indicator Framework Master'}
          </h1>
        </div>

        {/* Right Corner: Locked Cycle Track (in Cycle Mode) OR College Track Dropdown (in Master Mode) */}
        {isCycleMode && activeCycle ? (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs shadow-2xs w-fit">
            <div className="p-1 rounded-md bg-[#0f2748] text-white shrink-0">
              {getTrackIcon(currentTrack.iconName, true)}
            </div>
            <div className="text-left">
              <span className="block text-[9.5px] text-gray-400 font-medium leading-none">
                {activeCycle.yearFrom} to {activeCycle.yearTo}
              </span>
              <span className="text-xs font-bold text-gray-900 leading-tight">
                {currentTrack.name}
              </span>
            </div>
          </div>
        ) : (
          <div className="relative w-fit" ref={trackDropdownRef}>
            <button
              type="button"
              onClick={() => setIsTrackDropdownOpen(!isTrackDropdownOpen)}
              className="inline-flex items-center gap-2.5 px-3 py-1.5 bg-white hover:bg-slate-50 border border-gray-200 rounded-lg text-xs font-bold text-gray-800 transition-colors cursor-pointer shadow-2xs"
            >
              <div className="p-1 rounded-md bg-blue-600 text-white shrink-0">
                {getTrackIcon(currentTrack.iconName, true)}
              </div>
              <div className="text-left">
                <span className="block text-[9.5px] text-gray-400 font-medium leading-none">College Track</span>
                <span className="text-xs font-bold text-gray-900 leading-tight">{currentTrack.name}</span>
              </div>
              <ChevronDown className={`w-3.5 h-3.5 text-gray-500 transition-transform ml-1 ${isTrackDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {isTrackDropdownOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-72 bg-white rounded-xl border border-gray-200 shadow-xl z-40 p-1.5 space-y-1 animate-in fade-in">
                <div className="px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-gray-400 border-b border-gray-100 mb-1">
                  Select College Type
                </div>
                {COLLEGE_TRACKS.map((t) => {
                  const isCur = t.id === selectedTrack;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        if (!confirmDiscardIfDirty()) return;
                        setSelectedTrack(t.id);
                        setIsTrackDropdownOpen(false);
                      }}
                      className={`w-full p-2 rounded-lg text-left transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        isCur ? 'bg-blue-50 text-blue-900 font-bold' : 'hover:bg-slate-50 text-gray-700 font-medium'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className={`p-1.5 rounded-md shrink-0 ${isCur ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                          {getTrackIcon(t.iconName, isCur)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs truncate">{t.name}</div>
                          <div className="text-[10px] text-gray-400 font-normal truncate">{t.badge}</div>
                        </div>
                      </div>
                      {isCur && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* SINGLE-LINE TOP BAR: Regime Tabs + Snapshots + Weightage Stats + Edit     */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-xl border border-gray-200/90 shadow-2xs px-3 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {isCycleMode && activeCycle ? (
            <>
              {/* Locked Cycle Regime Badge */}
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold ${
                  isBinaryRegime
                    ? 'bg-purple-50 text-purple-800 border-purple-200'
                    : 'bg-blue-50 text-blue-800 border-blue-200'
                }`}
              >
                <Lock className="w-3.5 h-3.5 opacity-70" />
                <span>
                  {isBinaryRegime
                    ? '⭐ 10 Attributes (Binary / MBGA)'
                    : '📊 7 Criteria (NAAC RAF)'}
                </span>
              </div>

              {/* Cycle Total Filed Docs Pill */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                <FileText className="w-3.5 h-3.5 text-emerald-600" />
                <span>{cycleDocs.length} Filed Docs</span>
              </div>
            </>
          ) : (
            /* Accreditation Framework Dropdown */
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Framework:</span>
              <select
                value={selectedRegime}
                onChange={(e) => {
                  const next = e.target.value as 'raf_7' | 'binary_10';
                  if (next === selectedRegime) return;
                  if (!confirmDiscardIfDirty()) return;
                  setSelectedRegime(next);
                }}
                className="px-3 py-1.5 text-xs font-bold text-slate-900 bg-white border border-slate-200 rounded-xl shadow-2xs outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value="raf_7">RAF · 7 Criteria (1000 Pts)</option>
                <option value="binary_10">Binary · 10 Attributes (2024+)</option>
              </select>
            </div>
          )}
        </div>

        {/* 3. Live Stats Tally + Version Snapshots Dropdown */}
        <div className="flex items-center gap-2 text-xs flex-wrap">
          {/* Snapshots Button & Change History Dropdown (right beside Total: 1000 Pts) */}
          <div className="relative" ref={snapshotDropdownRef}>
            <button
              type="button"
              onClick={() => setIsSnapshotDropdownOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-bold transition-colors cursor-pointer shadow-2xs ${
                viewingSnapshot
                  ? 'bg-amber-100 text-amber-900 border-amber-400 hover:bg-amber-200/70'
                  : 'bg-white hover:bg-slate-50 text-slate-700 hover:text-blue-700 border-gray-300 hover:border-blue-300'
              }`}
              title="Inspect or load previous framework snapshots"
            >
              <History className={`w-3.5 h-3.5 ${viewingSnapshot ? 'text-amber-700' : 'text-blue-600'}`} />
              <span>
                {viewingSnapshot ? getSnapshotYearLabel(viewingSnapshot) : 'Snapshots'}
              </span>
              {snapshots.length > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                    viewingSnapshot
                      ? 'bg-amber-700 text-white'
                      : 'bg-blue-50 text-blue-700 border border-blue-200'
                  }`}
                >
                  {snapshots.length}
                </span>
              )}
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-70 transition-transform ${
                  isSnapshotDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isSnapshotDropdownOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-80 sm:w-96 bg-white rounded-xl border border-gray-200 shadow-2xl z-40 overflow-hidden animate-in fade-in">
                <div className="px-3.5 py-2.5 bg-slate-50 border-b border-gray-200 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-gray-900">
                      Framework Snapshots
                    </div>
                    <div className="text-[10.5px] text-gray-500">
                      Select any change to load that snapshot here
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-gray-200 text-gray-600">
                    {snapshots.length} saved
                  </span>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
                  {/* Current Live Version Entry */}
                  <button
                    type="button"
                    onClick={() => handleSelectSnapshot(null)}
                    className={`w-full px-3.5 py-2.5 text-left transition-colors flex items-start justify-between gap-2 cursor-pointer ${
                      !viewingSnapshot
                        ? 'bg-emerald-50/70'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-600 text-white">
                          Live
                        </span>
                        <span className="text-xs font-bold text-gray-900">
                          Current Live Framework
                        </span>
                      </div>
                      <p className="text-[10.5px] text-gray-500 truncate">
                        {snapshots[0]
                          ? `Latest: ${snapshots[0].changeSummary}`
                          : 'Official NAAC Default (no edits recorded yet)'}
                      </p>
                    </div>
                    {!viewingSnapshot && (
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    )}
                  </button>

                  {snapshots.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-gray-400">
                      No edit snapshots recorded yet. Any edit, addition, or deletion here will automatically capture a point-in-time snapshot.
                    </div>
                  ) : (
                    snapshots.map((snap) => {
                      const isLoaded = viewingSnapshot?.id === snap.id;
                      const badgeStyles =
                        snap.actionType === 'baseline'
                          ? 'bg-slate-100 text-slate-700 border-slate-200'
                          : snap.actionType === 'legacy_split'
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : snap.actionType === 'deleted'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : snap.actionType === 'added'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : snap.actionType === 'restored'
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200';
                      const actionLabel =
                        snap.actionType === 'baseline'
                          ? 'Baseline'
                          : snap.actionType === 'legacy_split'
                          ? 'Legacy Split'
                          : snap.actionType === 'deleted'
                          ? 'Deleted'
                          : snap.actionType === 'added'
                          ? 'Added'
                          : snap.actionType === 'restored'
                          ? 'Restored'
                          : snap.actionType === 'imported'
                          ? 'Imported'
                          : 'Edited';

                      return (
                        <button
                          key={snap.id}
                          type="button"
                          onClick={() => handleSelectSnapshot(snap)}
                          className={`w-full px-3.5 py-2.5 text-left transition-colors flex items-start justify-between gap-2 cursor-pointer ${
                            isLoaded
                              ? 'bg-amber-50/90'
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="min-w-0 space-y-1 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-[#0f2748] text-white">
                                {getSnapshotYearLabel(snap)}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.2 rounded border ${badgeStyles}`}
                              >
                                {actionLabel}
                              </span>
                              <span className="text-[10px] text-gray-400">
                                {snap.displayTime}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-gray-800 leading-snug line-clamp-2">
                              {snap.changeSummary}
                            </p>
                            {snap.changesList && snap.changesList.length > 0 && (
                              <div className="flex flex-wrap gap-1 pt-0.5">
                                {snap.changesList.slice(0, 3).map((item, idx) => (
                                  <span
                                    key={idx}
                                    className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 text-[9.5px] font-medium truncate max-w-[160px]"
                                  >
                                    {item}
                                  </span>
                                ))}
                                {snap.changesList.length > 3 && (
                                  <span className="text-[9.5px] font-semibold text-slate-400">
                                    +{snap.changesList.length - 3} more
                                  </span>
                                )}
                              </div>
                            )}
                            <p className="text-[10.5px] text-gray-500">
                              Saved by <strong className="font-semibold text-gray-700">{snap.editedBy}</strong>
                            </p>
                          </div>
                          {isLoaded && (
                            <Check className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 bg-blue-50 text-blue-800 border border-blue-200 px-2.5 py-1 rounded-lg font-bold">
            <span>Total:</span>
            <span className="font-extrabold text-blue-900">{totalWeightage} Pts</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-50 text-gray-700 border border-gray-200 px-2.5 py-1 rounded-lg font-medium">
            <span className="font-bold text-gray-900">{displayedFramework.criteria.length}</span>
            <span>{activeRegime === 'binary_10' ? 'Attributes' : 'Criteria'}</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-50 text-gray-700 border border-gray-200 px-2.5 py-1 rounded-lg font-medium">
            <span className="font-bold text-gray-900">
              {displayedFramework.criteria.reduce((sum, c) => sum + c.indicators.length, 0)}
            </span>
            <span>{activeRegime === 'binary_10' ? 'Indicators' : 'Key Indicators'}</span>
          </div>

          {/* Primary Mode Action: Edit Framework (View Mode only — Save/Discard live in the Edit Mode bar) */}
          {!viewingSnapshot && !isEditMode && (
            <button
              type="button"
              onClick={handleEnterEditMode}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#1d4ed8] hover:bg-blue-800 text-white font-bold shadow-2xs transition-colors cursor-pointer ml-0.5"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit Framework</span>
            </button>
          )}
        </div>
      </div>

      {/* Unmistakable Amber Edit Mode Action Bar */}
      {isEditMode && !viewingSnapshot && (
        <div className="px-4 py-3 rounded-xl bg-amber-50 border-2 border-amber-400 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-600 text-white text-[11px] font-extrabold uppercase tracking-wide shrink-0 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <span>Editing Draft</span>
            </span>

            {pendingChanges.length === 0 ? (
              <span className="text-xs font-medium text-amber-950">
                Use the <strong>pencil icons</strong> or <strong>+ Add</strong> buttons below to edit. Changes stay in draft until you click <strong>Save Snapshot</strong>.
              </span>
            ) : (
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <span className="px-2 py-0.5 rounded-full bg-white text-amber-900 border border-amber-300 text-[11px] font-bold shrink-0">
                  {pendingChanges.length} unsaved change{pendingChanges.length !== 1 ? 's' : ''}
                </span>
                <span className="text-xs font-medium text-amber-950 truncate">
                  {pendingChanges.slice(-2).join(' · ')}
                  {pendingChanges.length > 2 ? ` (+${pendingChanges.length - 2} earlier)` : ''}
                </span>
              </div>
            )}

            {totalWeightage !== 1000 && (
              <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300 text-[10.5px] font-bold shrink-0">
                Total Weightage: {totalWeightage} / 1000 Pts
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
            <button
              type="button"
              onClick={handleCancelEditMode}
              className="px-3 py-1.5 rounded-lg border border-amber-300 bg-white hover:bg-amber-100/60 text-amber-950 text-xs font-bold transition-colors cursor-pointer"
            >
              Discard &amp; Exit
            </button>
            <button
              type="button"
              disabled={pendingChanges.length === 0}
              onClick={() => {
                setSnapshotNoteInput('');
                setSnapshotEffectiveYearInput(defaultAcademicYear);
                setIsSaveSnapshotModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>
                Save Snapshot{pendingChanges.length > 0 ? ` (${pendingChanges.length})` : ''}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Historical Snapshot Preview Banner (shown when a past snapshot is loaded from the dropdown) */}
      {viewingSnapshot && (
        <div className="px-4 py-3 rounded-xl bg-amber-50 border-2 border-amber-300 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-start gap-2.5 min-w-0">
            <History className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-950 space-y-0.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded bg-amber-700 text-white text-[10px] font-extrabold">
                  {getSnapshotYearLabel(viewingSnapshot)}
                </span>
                <span className="font-bold">{viewingSnapshot.changeSummary}</span>
              </div>
              <p className="text-[11px] text-amber-800">
                Captured by <strong className="font-semibold">{viewingSnapshot.editedBy}</strong> on {viewingSnapshot.displayTime} · Read-only preview (your live framework is unchanged until you restore).
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleRestoreSnapshot(viewingSnapshot)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold shadow-2xs transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore This Snapshot</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectSnapshot(null)}
              className="px-3 py-1.5 rounded-lg bg-white hover:bg-amber-100/70 text-amber-900 border border-amber-300 text-xs font-bold transition-colors cursor-pointer"
            >
              Back to Live
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* THREE-COLUMN WORKSPACE: 1) CRITERIA ➔ 2) KEY INDICATORS ➔ 3) METRICS      */}
      {/* Connected by Active Visual Pointer Triangles (▶)                          */}
      {/* ========================================================================= */}
      <div
        className={`grid grid-cols-1 lg:grid-cols-12 gap-4 w-full items-start transition-all ${
          isEditMode && !viewingSnapshot
            ? 'p-3.5 rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/20'
            : ''
        }`}
      >
        {/* ========================================================================= */}
        {/* COLUMN 1 (3 Cols): CRITERIA / ATTRIBUTES LIST                             */}
        {/* ========================================================================= */}
        <div className="lg:col-span-3 space-y-2.5">
          {/* Column Header & Actions */}
          <div className="flex items-center justify-between pb-1 min-h-[40px]">
            <div className="min-w-0 flex-1 pr-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-sm font-bold text-gray-900">
                  1. {activeRegime === 'binary_10' ? 'Attributes' : 'Criteria'}
                </h3>
                <span className="px-1.5 py-0.2 rounded font-bold text-[10px] bg-slate-100 text-slate-700 border border-slate-200">
                  {totalWeightage} Pts
                </span>
              </div>
              <p className="text-[10px] text-gray-500 font-medium truncate">
                {displayedFramework.criteria.length} Level-1 sections
              </p>
            </div>
            {!isReadOnlyPreview && (
              <button
                type="button"
                onClick={() =>
                  setEditingCriterion({
                    isNew: true,
                    data: {
                      id: '',
                      code: activeRegime === 'binary_10' ? `Attribute ${framework.criteria.length + 1}` : `Criterion ${framework.criteria.length + 1}`,
                      name: '',
                      weightage: 100,
                      indicators: [],
                    },
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-2xs cursor-pointer transition-colors shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            )}
          </div>

          {/* Criteria Cards */}
          <div className="space-y-2">
            {displayedFramework.criteria.map((criterion) => {
              const isCritSelected = criterion.id === activeCriterion?.id;

              return (
                <div
                  key={criterion.id}
                  onClick={() => handleSelectCriterion(criterion)}
                  className={`relative rounded-xl border transition-all cursor-pointer select-none p-3 ${
                    isCritSelected
                      ? 'bg-white border-slate-200 border-l-4 border-l-blue-600 shadow-xs text-slate-900 z-10'
                      : 'bg-white hover:bg-slate-50/70 border-slate-200/90 hover:border-slate-300 text-slate-800'
                  }`}
                >
                  {/* Connecting Pointer Triangle pointing to Column 2 */}
                  {isCritSelected && (
                    <div className="hidden lg:block absolute -right-2.5 top-1/2 -translate-y-1/2 w-0 h-0 border-y-[7px] border-y-transparent border-l-[10px] border-l-blue-600 z-20" />
                  )}

                  {/* Header Row: Code badge + Points + Actions */}
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 border ${
                        isCritSelected
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {criterion.code}
                    </span>

                    <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200 font-bold text-[10px]">
                        {criterion.weightage} Pts
                      </span>

                      {!isReadOnlyPreview && (
                        <>
                          <EditActionButton
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingCriterion({ isNew: false, data: criterion });
                            }}
                            title={`Edit ${criterion.code}`}
                          />
                          {displayedFramework.criteria.length > 1 && (
                            <DeleteActionButton
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteCriterion(criterion.id, criterion.code);
                              }}
                              title={`Delete ${criterion.code}`}
                            />
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {/* Title (Wraps naturally, full width) */}
                  <h4 className="text-xs font-bold leading-snug break-words mt-1.5">
                    {criterion.name}
                  </h4>

                  {/* Meta Bar */}
                  <div className="flex items-center justify-between text-[10px] text-gray-400 mt-2 pt-1.5 border-t border-gray-100/80">
                    <span>
                      {criterion.indicators.length}{' '}
                      {isBinaryRegime
                        ? criterion.indicators.length === 1
                          ? 'Indicator'
                          : 'Indicators'
                        : criterion.indicators.length === 1
                        ? 'Key Indicator'
                        : 'Key Indicators'}
                    </span>
                    <span>
                      {criterion.indicators.reduce((sum, k) => sum + (k.weightage || 0), 0)} Pts Total
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* COLUMN 2 (3 Cols - Same Width as Col 1): KEY INDICATORS FOR ACTIVE CRIT   */}
        {/* ========================================================================= */}
        <div className="lg:col-span-3 space-y-2.5">
          {/* Column Header & Actions - Matches Col 1 exact height for perfect alignment */}
          <div className="flex items-center justify-between pb-1 min-h-[40px]">
            <div className="min-w-0 flex-1 pr-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-sm font-bold text-gray-900">
                  2. {isBinaryRegime ? 'Indicators' : 'Key Indicators'}
                </h3>
                {activeCriterion && (
                  <span className="px-1.5 py-0.2 rounded font-bold text-[10px] bg-slate-100 text-slate-700 border border-slate-200">
                    {activeCriterion.indicators.reduce((sum, k) => sum + (k.weightage || 0), 0)} / {activeCriterion.weightage} Pts
                  </span>
                )}
              </div>
              <p className="text-[10px] text-gray-500 font-medium truncate">
                Under {activeCriterion?.code} ({activeCriterion?.indicators.length || 0} Indicators)
              </p>
            </div>
            {!isReadOnlyPreview && (
              <button
                type="button"
                onClick={() => {
                  if (!activeCriterion) return;
                  setEditingKi({
                    isNew: true,
                    critId: activeCriterion.id,
                    data: {
                      id: '',
                      code: `${activeCriterion.code.replace(/[^0-9]/g, '') || '1'}.${activeCriterion.indicators.length + 1}`,
                      name: '',
                      weightage: 20,
                      metrics: [],
                    },
                  });
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-2xs transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isBinaryRegime ? 'Add Ind' : 'Add KI'}</span>
              </button>
            )}
          </div>

          {/* Key Indicators List - Cards start at the EXACT SAME horizontal level as Col 1 */}
          <div className="space-y-2">
            {!activeCriterion || activeCriterion.indicators.length === 0 ? (
              <div className="bg-white rounded-xl border border-dashed border-gray-300 p-6 text-center text-xs text-gray-400 space-y-2">
                <p>
                  No {isBinaryRegime ? 'Indicators' : 'Key Indicators'} under {activeCriterion?.code} yet.
                </p>
                {!isReadOnlyPreview && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!activeCriterion) return;
                      setEditingKi({
                        isNew: true,
                        critId: activeCriterion.id,
                        data: {
                          id: '',
                          code: `${activeCriterion.code.replace(/[^0-9]/g, '') || '1'}.1`,
                          name: '',
                          weightage: 20,
                          metrics: [],
                        },
                      });
                    }}
                    className="inline-flex items-center gap-1 text-blue-600 font-bold hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add First {isBinaryRegime ? 'Indicator' : 'Key Indicator'}</span>
                  </button>
                )}
              </div>
            ) : (
              activeCriterion.indicators.map((ki) => {
                const isKiSelected = ki.id === activeKi?.id;

                return (
                  <div
                    key={ki.id}
                    onClick={() => setSelectedKiId(ki.id)}
                    className={`relative rounded-xl border transition-all cursor-pointer select-none p-3 ${
                      isKiSelected
                        ? 'bg-white border-slate-200 border-l-4 border-l-blue-600 shadow-xs text-slate-900 z-10'
                        : 'bg-white hover:bg-slate-50/70 border-slate-200/90 hover:border-slate-300 text-slate-800'
                    }`}
                  >
                    {/* Connecting Pointer Triangle pointing to Column 3 */}
                    {isKiSelected && (
                      <div className="hidden lg:block absolute -right-2.5 top-1/2 -translate-y-1/2 w-0 h-0 border-y-[7px] border-y-transparent border-l-[10px] border-l-blue-600 z-20" />
                    )}

                    {/* Top line: KI Code + Weightage + Actions */}
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 border ${
                          isKiSelected
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {isBinaryRegime ? 'IND' : 'KI'} {ki.code}
                      </span>

                      <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                          {ki.weightage} Pts
                        </span>

                        {!isReadOnlyPreview && (
                          <>
                            <EditActionButton
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingKi({ isNew: false, critId: activeCriterion.id, data: ki });
                              }}
                              title={isBinaryRegime ? 'Edit Indicator' : 'Edit Key Indicator'}
                            />
                            <DeleteActionButton
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteKi(activeCriterion.id, ki.id, ki.code);
                              }}
                              title={isBinaryRegime ? 'Delete Indicator' : 'Delete Key Indicator'}
                            />
                          </>
                        )}
                      </div>
                    </div>

                    {/* Title (Unclipped, wraps naturally) */}
                    <h4 className="text-xs font-bold leading-snug break-words mt-1.5">
                      {ki.name}
                    </h4>

                    {/* Bottom Meta */}
                    <div className="flex items-center justify-between text-[10px] text-gray-400 mt-2 pt-1.5 border-t border-gray-100/80">
                      <span>{ki.metrics?.length || 0} Metrics</span>
                      {((ki.metrics?.reduce((sum, m) => sum + (m.subMetrics?.length || 0), 0)) || 0) > 0 && (
                        <span className="font-medium text-slate-500">
                          {ki.metrics?.reduce((sum, m) => sum + (m.subMetrics?.length || 0), 0)} Sub-Metrics
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* COLUMN 3 (6 Cols): UNIFIED KEY INDICATOR & METRICS WORKSPACE               */}
        {/* ========================================================================= */}
        <div className="lg:col-span-6">
          {activeKi ? (
            <div className="bg-white rounded-2xl border border-slate-200 border-l-4 border-l-blue-600 shadow-2xs overflow-hidden flex flex-col">
              {/* Header: Key Indicator Title & Actions Banner */}
              <div className="bg-white border-b border-slate-100 p-4 sm:p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <span>{activeCriterion?.code}</span>
                      <span>&rsaquo;</span>
                      <span className="font-semibold text-slate-800">
                        {isBinaryRegime ? 'Indicator' : 'Key Indicator'} {activeKi.code}
                      </span>
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-gray-900 break-words leading-snug mt-1">
                      {activeKi.name}
                    </h2>
                  </div>

                  {!isReadOnlyPreview && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!activeCriterion) return;
                        setEditingMetric({
                          isNew: true,
                          critId: activeCriterion.id,
                          kiId: activeKi.id,
                          data: {
                            id: '',
                            code: `${activeKi.code}.${(activeKi.metrics?.length || 0) + 1}`,
                            metricType: 'QnM',
                            weightage: 10,
                            name: '',
                            description: '',
                            answerConfig: { fields: [] },
                            subMetrics: [],
                          },
                        });
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-2xs cursor-pointer transition-colors shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Metric</span>
                    </button>
                  )}
                </div>

                {/* KI Metadata Chips */}
                <div className="flex items-center gap-2 pt-2 border-t border-gray-100 flex-wrap text-xs">
                  <span className="px-2.5 py-0.5 rounded-md font-semibold bg-slate-50 text-slate-800 border border-slate-200 shadow-2xs">
                    Weightage: {activeKi.weightage} Pts
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md font-medium bg-slate-50 text-slate-700 border border-slate-200 shadow-2xs">
                    {activeKi.metrics?.length || 0} Metrics
                  </span>
                  {((activeKi.metrics?.reduce((sum, m) => sum + (m.subMetrics?.length || 0), 0)) || 0) > 0 && (
                    <span className="px-2.5 py-0.5 rounded-md font-medium bg-slate-50 text-slate-700 border border-slate-200 shadow-2xs">
                      {activeKi.metrics?.reduce((sum, m) => sum + (m.subMetrics?.length || 0), 0)} Sub-Metrics
                    </span>
                  )}
                </div>
              </div>

              {/* Body: Nested Metrics inside this Key Indicator */}
              <div className="p-4 sm:p-5 space-y-3 bg-white">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Metrics under {activeKi.code} ({activeKi.metrics?.length || 0})
                  </span>
                </div>

                {activeKi.metrics?.length === 0 ? (
                  <div className="bg-white rounded-xl border border-dashed border-gray-300 p-8 text-center space-y-3">
                    <p className="text-sm font-semibold text-gray-600">
                      No metrics defined under {isBinaryRegime ? 'Indicator' : 'Key Indicator'} {activeKi.code} yet.
                    </p>
                    {!isReadOnlyPreview && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!activeCriterion) return;
                          setEditingMetric({
                            isNew: true,
                            critId: activeCriterion.id,
                            kiId: activeKi.id,
                            data: {
                              id: '',
                              code: `${activeKi.code}.1`,
                              metricType: 'QnM',
                              weightage: 10,
                              name: '',
                              description: '',
                              answerConfig: { fields: [] },
                              subMetrics: [],
                            },
                          });
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-2xs cursor-pointer transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add First Metric</span>
                      </button>
                    )}
                  </div>
                ) : (
                  activeKi.metrics.map((metric) => {
                    const isExpanded = !!expandedMetricIds[metric.id];
                    const cycleMetricStats = isCycleMode
                      ? docStatsByMetric[metric.code] || { total: 0, verified: 0 }
                      : null;

                    return (
                      <div
                        key={metric.id}
                        className={`rounded-xl border shadow-2xs transition-all overflow-hidden ${
                          metric.isLegacy
                            ? 'bg-slate-50/90 border-slate-200/80 opacity-85'
                            : 'bg-white border-gray-200/90 hover:border-gray-300'
                        }`}
                      >
                        {/* Metric Header Bar - Clickable to expand/collapse */}
                        <div
                          onClick={() => toggleMetricExpanded(metric.id)}
                          className={`p-3.5 space-y-2 cursor-pointer select-none transition-colors ${
                            metric.isLegacy
                              ? 'bg-slate-100/70 hover:bg-slate-100'
                              : 'bg-slate-50/50 hover:bg-slate-100/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3 flex-wrap">
                            <div className="flex items-center gap-2 min-w-0 flex-wrap">
                              <span className="p-0.5 text-gray-400 hover:text-gray-600 shrink-0">
                                <ChevronRight
                                  className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
                                    isExpanded ? 'rotate-90 text-blue-600' : ''
                                  }`}
                                />
                              </span>

                              <span
                                className={`px-2 py-0.5 rounded-md text-xs font-mono font-bold border shrink-0 ${
                                  metric.isLegacy
                                    ? 'bg-slate-200 text-slate-600 border-slate-300 line-through'
                                    : 'bg-blue-50 text-blue-800 border-blue-200'
                                }`}
                              >
                                Metric {metric.code}
                              </span>

                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase shrink-0 ${
                                  metric.metricType === 'QnM'
                                    ? 'bg-sky-50 text-sky-700 border border-sky-200'
                                    : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                }`}
                              >
                                {metric.metricType === 'QnM' ? 'QnM' : 'QlM'}
                              </span>

                              <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-slate-100 text-slate-800 border border-slate-200 shrink-0">
                                {metric.weightage} Pts
                              </span>

                              {cycleMetricStats && (
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-bold border shrink-0 ${
                                    cycleMetricStats.total > 0
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : 'bg-white text-slate-500 border-slate-200'
                                  }`}
                                >
                                  <FileText className="w-3 h-3" />
                                  {cycleMetricStats.total} doc{cycleMetricStats.total !== 1 ? 's' : ''}
                                  {cycleMetricStats.verified > 0
                                    ? ` (${cycleMetricStats.verified} verified)`
                                    : ''}
                                </span>
                              )}

                              {metric.isLegacy && (
                                <span
                                  title={`Closed on ${metric.closedAt || ''}${
                                    metric.supersededByCode
                                      ? ` — replaced by Metric ${metric.supersededByCode} for new uploads`
                                      : ''
                                  }`}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 shrink-0"
                                >
                                  <Lock className="w-2.5 h-2.5" />
                                  Legacy · Closed {metric.closedAt || ''}
                                  {metric.supersededByCode ? ` → ${metric.supersededByCode}` : ''}
                                </span>
                              )}

                              {!metric.isLegacy && metric.auditNote && (
                                <span
                                  title={metric.auditNote}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 shrink-0"
                                >
                                  <History className="w-2.5 h-2.5" />
                                  Updated
                                </span>
                              )}
                            </div>

                            {/* Metric Actions */}
                            <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                            {metric.isLegacy ? (
                              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-200/80 text-slate-600 text-[10.5px] font-bold">
                                <Lock className="w-3 h-3" />
                                Read-only
                              </span>
                            ) : !isReadOnlyPreview ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!activeCriterion) return;
                                    setEditingSubMetric({
                                      isNew: true,
                                      critId: activeCriterion.id,
                                      kiId: activeKi.id,
                                      metricId: metric.id,
                                      data: {
                                        id: '',
                                        code: `${metric.code}.${String.fromCharCode(65 + (metric.subMetrics?.length || 0))}`,
                                        name: '',
                                        isMandatory: false,
                                        evidenceTypes: [],
                                      },
                                    });
                                  }}
                                  className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-slate-600 hover:text-blue-700 hover:bg-blue-50 border border-slate-200 rounded-md cursor-pointer transition-colors"
                                  title="Add Sub-Metric (if metric has sub-parts)"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>Sub-Metric</span>
                                </button>
                                <EditActionButton
                                  size="sm"
                                  onClick={() => {
                                    if (!activeCriterion) return;
                                    openEditMetricModal(activeCriterion.id, activeKi.id, metric);
                                  }}
                                  title="Edit Metric"
                                />
                                <DeleteActionButton
                                  size="sm"
                                  onClick={() => {
                                    if (!activeCriterion) return;
                                    handleDeleteMetric(activeCriterion.id, activeKi.id, metric.id, metric.code);
                                  }}
                                  title="Delete Metric"
                                />
                              </>
                            ) : null}
                            </div>
                          </div>

                          {/* Complete Question Text (always fully visible, no truncation) */}
                          <p
                            className={`pl-7 text-xs sm:text-[13px] font-semibold leading-relaxed break-words ${
                              metric.isLegacy ? 'text-slate-500 line-through' : 'text-gray-800'
                            }`}
                          >
                            {metric.name || (
                              <span className="italic text-gray-400 font-normal">
                                No question text configured yet. Click edit to set official NAAC description.
                              </span>
                            )}
                          </p>
                        </div>

                        {/* Legacy Closed Notice Strip (kept only on retired legacy metrics) */}
                        {metric.isLegacy && (
                          <div className="px-3.5 py-1.5 border-t flex items-center gap-1.5 text-[10.5px] bg-rose-50/60 border-rose-200/70 text-rose-800">
                            <Lock className="w-3 h-3 text-rose-600 shrink-0" />
                            <span className="truncate">
                              Closed{metric.closedBy ? ` by ${metric.closedBy}` : ''}
                              {metric.closedAt ? ` on ${formatAuditDate(metric.closedAt)}` : ''}
                              {metric.supersededByCode ? ` • Replaced by Metric ${metric.supersededByCode} for new uploads` : ''}
                            </span>
                          </div>
                        )}

                        {/* Expanded Section: Sub-Metrics */}
                        {isExpanded && metric.subMetrics && metric.subMetrics.length > 0 && (
                          <div className="p-4 pt-3 border-t border-gray-100 bg-white animate-in fade-in duration-150">
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                                    Sub-Metrics ({metric.subMetrics.length})
                                  </span>
                                </div>

                                <div className="space-y-1.5">
                                  {metric.subMetrics.map((sub) => (
                                    <div
                                      key={sub.id}
                                      className="flex items-center justify-between gap-2 p-2 bg-slate-50/70 rounded-lg border border-slate-200/70"
                                    >
                                      {/* Code & Name without document icon */}
                                      <div className="flex items-center gap-2 min-w-0 flex-1">
                                        <span className="font-mono font-bold text-xs text-blue-900 shrink-0">
                                          {sub.code}
                                        </span>
                                        <span className="text-xs text-gray-800 break-words flex-1">
                                          {sub.name}
                                        </span>
                                      </div>

                                      {!isReadOnlyPreview && !metric.isLegacy && (
                                        <div className="flex items-center gap-1 shrink-0">
                                          <EditActionButton
                                            size="sm"
                                            onClick={() => {
                                              if (!activeCriterion) return;
                                              setEditingSubMetric({
                                                isNew: false,
                                                critId: activeCriterion.id,
                                                kiId: activeKi.id,
                                                metricId: metric.id,
                                                data: sub,
                                              });
                                            }}
                                            title="Edit Sub-Metric"
                                          />
                                          <DeleteActionButton
                                            size="sm"
                                            onClick={() => {
                                              if (!activeCriterion) return;
                                              handleDeleteSubMetric(activeCriterion.id, activeKi.id, metric.id, sub.id);
                                            }}
                                            title="Delete Sub-Metric"
                                          />
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-dashed border-gray-300 p-12 text-center text-gray-500 space-y-2">
              <FolderTree className="w-8 h-8 text-gray-400 mx-auto" />
              <h4 className="text-sm font-bold text-gray-700">No Key Indicator Selected</h4>
              <p className="text-xs text-gray-400 max-w-sm mx-auto">
                Please select a Key Indicator from the middle column to inspect and configure its metrics.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: EDIT / ADD CRITERION */}
      {/* ========================================================================= */}
      {editingCriterion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 text-left border border-slate-200">
            <h3 className="text-base font-black text-gray-900 mb-1">
              {editingCriterion.isNew ? 'Add New Criterion / Attribute' : `Edit ${editingCriterion.data.code}`}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Level 1 Section Master for NAAC accreditation evaluation.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Criterion Code</label>
                <input
                  type="text"
                  value={editingCriterion.data.code}
                  onChange={(e) =>
                    setEditingCriterion({
                      ...editingCriterion,
                      data: { ...editingCriterion.data, code: e.target.value },
                    })
                  }
                  placeholder="e.g. Criterion 1 or Attribute 1"
                  className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Criterion Title</label>
                <input
                  type="text"
                  value={editingCriterion.data.name}
                  onChange={(e) =>
                    setEditingCriterion({
                      ...editingCriterion,
                      data: { ...editingCriterion.data, name: e.target.value },
                    })
                  }
                  placeholder="e.g. Curricular Aspects"
                  className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Total Weightage (Points)</label>
                <input
                  type="number"
                  value={editingCriterion.data.weightage}
                  onChange={(e) =>
                    setEditingCriterion({
                      ...editingCriterion,
                      data: { ...editingCriterion.data, weightage: Number(e.target.value) || 0 },
                    })
                  }
                  className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description (Optional)</label>
                <textarea
                  rows={2}
                  value={editingCriterion.data.description || ''}
                  onChange={(e) =>
                    setEditingCriterion({
                      ...editingCriterion,
                      data: { ...editingCriterion.data, description: e.target.value },
                    })
                  }
                  placeholder="Scope or guidance for this criterion..."
                  className="w-full text-xs font-medium px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden resize-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 mt-5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingCriterion(null)}
                className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveCriterion}
                className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Save Criterion
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: EDIT / ADD KEY INDICATOR (KI) */}
      {/* ========================================================================= */}
      {editingKi && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 text-left border border-slate-200">
            <h3 className="text-base font-black text-gray-900 mb-1">
              {editingKi.isNew
                ? `Add ${isBinaryRegime ? 'Indicator' : 'Key Indicator'}`
                : `Edit ${isBinaryRegime ? 'IND' : 'KI'} ${editingKi.data.code}`}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Level 2 Sub-Section grouping related metrics.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">KI Code</label>
                <input
                  type="text"
                  value={editingKi.data.code}
                  onChange={(e) =>
                    setEditingKi({
                      ...editingKi,
                      data: { ...editingKi.data, code: e.target.value },
                    })
                  }
                  placeholder="e.g. 1.1 or A1.1"
                  className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Key Indicator Title</label>
                <input
                  type="text"
                  value={editingKi.data.name}
                  onChange={(e) =>
                    setEditingKi({
                      ...editingKi,
                      data: { ...editingKi.data, name: e.target.value },
                    })
                  }
                  placeholder="e.g. Curricular Planning and Implementation"
                  className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">KI Weightage (Points)</label>
                <input
                  type="number"
                  value={editingKi.data.weightage}
                  onChange={(e) =>
                    setEditingKi({
                      ...editingKi,
                      data: { ...editingKi.data, weightage: Number(e.target.value) || 0 },
                    })
                  }
                  className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 mt-5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingKi(null)}
                className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveKi}
                className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Save Key Indicator
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DRAWER 3: UNIFIED ADD / EDIT METRIC (QUESTION + ANSWER FIELDS BUILDER)    */}
      {/* ========================================================================= */}
      {editingMetric && (() => {
        const hasCycleDocs = isCycleMode && !editingMetric.isNew && (editingMetric.docCount || 0) > 0;
        const origCode = editingMetric.originalCode || editingMetric.data.code;
        const currentFields = getFormFieldsForMetric(
          editingMetric.data.metricType,
          editingMetric.data.code || '',
          editingMetric.data.name || '',
          editingMetric.data.answerConfig
        );

        const setMetricFields = (nextFields: typeof currentFields) => {
          setEditingMetric((prev) =>
            prev
              ? {
                  ...prev,
                  data: {
                    ...prev.data,
                    answerConfig: {
                      ...(prev.data.answerConfig || {}),
                      fields: nextFields,
                    },
                  },
                }
              : null
          );
        };

        const showFieldsPane = !isBinaryRegime && currentFields.length > 0;

        const handleAddInitialAnswerField = () => {
          const starter = createNewFormField(
            editingMetric.data.metricType === 'QlM' ? 'rich_text' : 'year_table'
          );
          setMetricFields([starter]);
        };

        return (
          <div
            className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[2px] animate-in fade-in"
            onClick={() => {
              setEditingMetric(null);
              setMetricEditError(null);
            }}
          >
            <div
              className={`relative w-full ${
                showFieldsPane ? 'max-w-5xl' : 'max-w-xl'
              } bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 overflow-hidden animate-in slide-in-from-right duration-200 transition-[max-width] text-left`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drawer Header */}
              <div className="px-6 py-4 border-b border-slate-200 bg-white flex items-start justify-between gap-4 shrink-0">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {editingMetric.isNew
                      ? `Add Metric${isCycleMode && activeCycle ? ` to ${activeCycle.cycleNumber}` : ''}`
                      : `Edit Metric ${origCode}${isCycleMode && activeCycle ? ` (${activeCycle.cycleNumber})` : ''}`}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {showFieldsPane
                      ? 'Configure the metric question on the left and answer fields on the right.'
                      : 'Configure the metric question, or add answer fields if respondents need to fill a form.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingMetric(null);
                    setMetricEditError(null);
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
                  title="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Body: Expands to 2-Column Layout once Answer Fields are added */}
              <div
                className={`flex-1 min-h-0 overflow-y-auto lg:overflow-hidden ${
                  showFieldsPane ? 'grid grid-cols-1 lg:grid-cols-12' : 'flex flex-col'
                }`}
              >
                {/* LEFT PANE: QUESTION DETAILS */}
                <div
                  className={`${
                    showFieldsPane
                      ? 'lg:col-span-5 lg:border-r border-slate-200 lg:overflow-y-auto'
                      : 'flex-1 overflow-y-auto'
                  } px-6 py-5 space-y-4 bg-white`}
                >
                  {/* Cycle Snapshot Audit Guardrail */}
                  {isCycleMode && !editingMetric.isNew && (
                    <div className="space-y-2.5">
                      {hasCycleDocs ? (
                        <>
                          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5">
                            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            <div className="text-xs text-amber-950 space-y-0.5">
                              <p className="font-bold">
                                {editingMetric.docCount} document{editingMetric.docCount !== 1 ? 's' : ''} already filed under Metric {origCode}
                                {(editingMetric.verifiedCount || 0) > 0
                                  ? ` (${editingMetric.verifiedCount} verified & published)`
                                  : ''}
                              </p>
                              <p className="text-amber-800/90">
                                Choose how pre-edit documents (uploaded before {todayStr}) should be handled:
                              </p>
                            </div>
                          </div>

                          <label
                            className={`block p-3 rounded-xl border-2 cursor-pointer transition-all ${
                              metricEditStrategy === 'close_and_create'
                                ? 'border-blue-600 bg-blue-50/40'
                                : 'border-gray-200 hover:border-gray-300 bg-white'
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <input
                                type="radio"
                                name="masterMetricStrategy"
                                checked={metricEditStrategy === 'close_and_create'}
                                onChange={() => {
                                  setMetricEditStrategy('close_and_create');
                                  setMetricEditError(null);
                                  setEditingMetric({
                                    ...editingMetric,
                                    data: { ...editingMetric.data, code: suggestRevisionCode(origCode) },
                                  });
                                }}
                                className="mt-0.5 accent-blue-600"
                              />
                              <div className="space-y-0.5 flex-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <GitBranch className="w-3.5 h-3.5 text-blue-600" />
                                  <span className="text-xs font-bold text-gray-900">
                                    Close Legacy &amp; Create New (Effective Today)
                                  </span>
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700">
                                    Audit-Safe Split
                                  </span>
                                </div>
                                <p className="text-[11px] text-gray-600 leading-relaxed">
                                  Locks <strong>{origCode}</strong> as{' '}
                                  <span className="font-semibold text-rose-700">Legacy · Closed (till {todayStr})</span> so all {editingMetric.docCount} pre-edit document(s) stay untouched under the old label. Creates a new active metric right beside it for uploads going forward.
                                </p>
                              </div>
                            </div>
                          </label>

                          <label
                            className={`block p-3 rounded-xl border-2 cursor-pointer transition-all ${
                              metricEditStrategy === 'update_in_place'
                                ? 'border-blue-600 bg-blue-50/40'
                                : 'border-gray-200 hover:border-gray-300 bg-white'
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <input
                                type="radio"
                                name="masterMetricStrategy"
                                checked={metricEditStrategy === 'update_in_place'}
                                onChange={() => {
                                  setMetricEditStrategy('update_in_place');
                                  setMetricEditError(null);
                                  setEditingMetric({
                                    ...editingMetric,
                                    data: { ...editingMetric.data, code: origCode },
                                  });
                                }}
                                className="mt-0.5 accent-blue-600"
                              />
                              <div className="space-y-0.5 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <History className="w-3.5 h-3.5 text-slate-600" />
                                  <span className="text-xs font-bold text-gray-900">
                                    Update in Place (Rename / Clarify)
                                  </span>
                                </div>
                                <p className="text-[11px] text-gray-600 leading-relaxed">
                                  Updates <strong>{origCode}</strong> in this cycle, keeps all {editingMetric.docCount} existing document(s) linked, and logs an audit note recording the previous title &amp; edit date.
                                </p>
                              </div>
                            </div>
                          </label>
                        </>
                      ) : (
                        <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs text-emerald-800">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>
                            <strong>0 documents</strong> filed under Metric {origCode} in {activeCycle?.cycleNumber} — safe to edit directly.
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Question Details Fields */}
                  <div className="space-y-3.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Question Details
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          {hasCycleDocs && metricEditStrategy === 'close_and_create'
                            ? 'New Code'
                            : 'Metric Code'}
                        </label>
                        <input
                          type="text"
                          disabled={hasCycleDocs && metricEditStrategy === 'update_in_place'}
                          value={editingMetric.data.code}
                          onChange={(e) => {
                            setMetricEditError(null);
                            setEditingMetric({
                              ...editingMetric,
                              data: { ...editingMetric.data, code: e.target.value },
                            });
                          }}
                          placeholder="e.g. 1.1.1"
                          className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none font-mono disabled:bg-slate-100 disabled:text-slate-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Weightage (Points)
                        </label>
                        <input
                          type="number"
                          value={editingMetric.data.weightage}
                          onChange={(e) =>
                            setEditingMetric({
                              ...editingMetric,
                              data: { ...editingMetric.data, weightage: Number(e.target.value) || 0 },
                            })
                          }
                          placeholder="Pts"
                          className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Metric Nature
                      </label>
                      <select
                        value={editingMetric.data.metricType}
                        onChange={(e) => {
                          const nextType = e.target.value as 'QnM' | 'QlM';
                          const hasCustomFields = Boolean(editingMetric.data.answerConfig?.fields);
                          setEditingMetric({
                            ...editingMetric,
                            data: {
                              ...editingMetric.data,
                              metricType: nextType,
                              answerConfig: hasCustomFields
                                ? editingMetric.data.answerConfig
                                : undefined,
                            },
                          });
                        }}
                        className="w-full text-xs font-bold px-3 py-2 border border-slate-300 rounded-xl bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none cursor-pointer"
                      >
                        <option value="QnM">QnM (Quantitative • Numbers)</option>
                        <option value="QlM">QlM (Qualitative • Narrative)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {hasCycleDocs && metricEditStrategy === 'close_and_create'
                          ? 'New Active Metric Official Question Text'
                          : 'Official Question Text'}
                      </label>
                      <textarea
                        rows={5}
                        value={editingMetric.data.name}
                        onChange={(e) => {
                          setMetricEditError(null);
                          setEditingMetric({
                            ...editingMetric,
                            data: { ...editingMetric.data, name: e.target.value },
                          });
                        }}
                        placeholder="Official question text as given in the NAAC manual..."
                        className="w-full text-xs font-medium px-3 py-2 border border-slate-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none resize-y leading-relaxed"
                      />
                    </div>
                    {/* Add Answer Fields trigger (shown in Left Pane when metric currently has 0 fields) */}
                    {!isBinaryRegime && !showFieldsPane && (
                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Answer Fields
                          </span>
                          <span className="text-[11px] text-slate-400">0 fields (Document-only)</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleAddInitialAnswerField}
                          className="w-full py-2.5 px-3 rounded-xl border-2 border-dashed border-slate-300 hover:border-blue-400 hover:bg-blue-50/40 text-xs font-bold text-slate-700 hover:text-blue-700 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add Answer Fields</span>
                        </button>
                        <p className="text-[11px] text-slate-400">
                          Leave empty if this metric only requires supporting documents.
                        </p>
                      </div>
                    )}
                  </div>

                  {metricEditError && (
                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                      {metricEditError}
                    </div>
                  )}
                </div>

                {/* RIGHT PANE: ANSWER FIELDS FORM BUILDER (Expands automatically when fields exist) */}
                {showFieldsPane && (
                  <div className="lg:col-span-7 px-6 py-5 bg-slate-50/50 border-t lg:border-t-0 border-slate-200 lg:overflow-y-auto">
                    <AnswerFieldsBuilderSection
                      fields={currentFields}
                      onChange={setMetricFields}
                    />
                  </div>
                )}
              </div>

              {/* Drawer Footer */}
              <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingMetric(null);
                    setMetricEditError(null);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveMetric}
                  className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  {hasCycleDocs && metricEditStrategy === 'close_and_create'
                    ? `Close ${origCode} & Create ${editingMetric.data.code.trim() || 'New'}`
                    : 'Save Metric'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ========================================================================= */}
      {/* MODAL 4: EDIT / ADD SUB-METRIC */}
      {/* ========================================================================= */}
      {editingSubMetric && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 text-left border border-slate-200">
            <h3 className="text-base font-black text-gray-900 mb-1">
              {editingSubMetric.isNew ? 'Add Sub-Metric' : `Edit Sub-Metric ${editingSubMetric.data.code}`}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Level 4 question sub-division under Metric.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Sub-Metric Code</label>
                <input
                  type="text"
                  value={editingSubMetric.data.code}
                  onChange={(e) =>
                    setEditingSubMetric({
                      ...editingSubMetric,
                      data: { ...editingSubMetric.data, code: e.target.value },
                    })
                  }
                  placeholder="e.g. 1.1.1.A"
                  className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Sub-Metric Title / Question Statement</label>
                <input
                  type="text"
                  value={editingSubMetric.data.name}
                  onChange={(e) =>
                    setEditingSubMetric({
                      ...editingSubMetric,
                      data: { ...editingSubMetric.data, name: e.target.value },
                    })
                  }
                  placeholder="e.g. Approved Syllabus Copy & BoS Minutes"
                  className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 mt-5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingSubMetric(null)}
                className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveSubMetric}
                className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Save Sub-Metric
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: SAVE SNAPSHOT (Commits all batched edits as 1 clean snapshot)      */}
      {/* ========================================================================= */}
      {isSaveSnapshotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 text-left border border-slate-200 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-gray-900">
                  Save Framework Snapshot
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Saves {pendingChanges.length} change{pendingChanges.length !== 1 ? 's' : ''} as a snapshot in{' '}
                  <strong className="text-slate-700">
                    {isCycleMode && activeCycle ? activeCycle.cycleNumber : currentTrack.name}
                  </strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSaveSnapshotModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Applicable From Academic Year */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Applicable From (Academic Year) <span className="text-rose-500">*</span>
              </label>
              <select
                value={snapshotEffectiveYearInput}
                onChange={(e) => setSnapshotEffectiveYearInput(e.target.value)}
                className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded-xl bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 cursor-pointer"
              >
                {SNAPSHOT_ACADEMIC_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    From {yr}
                  </option>
                ))}
              </select>
            </div>

            {/* Mandatory Snapshot Note */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Snapshot Note <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={snapshotNoteInput}
                onChange={(e) => setSnapshotNoteInput(e.target.value)}
                placeholder="e.g. NEP 2026 Syllabus Revision & Weightage Rebalance"
                className="w-full text-xs font-medium px-3 py-2 border border-slate-300 rounded-xl bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                autoFocus
              />
            </div>

            {/* Summary of Batched Changes (at bottom before saving) */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5 max-h-36 overflow-y-auto">
              <div className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <span>Changes included ({pendingChanges.length})</span>
                <span className="text-slate-600 normal-case font-semibold">
                  Total: {totalWeightage} Pts
                </span>
              </div>
              <ul className="space-y-1 text-xs text-slate-700">
                {pendingChanges.map((change, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{change}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
              <span className="text-[11px] text-slate-400">
                {getCurrentEditorName()} · {formatAuditDate(todayStr)}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsSaveSnapshotModalOpen(false)}
                  className="px-3.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Keep Editing
                </button>
                <button
                  type="button"
                  disabled={!snapshotNoteInput.trim()}
                  onClick={handleCommitSnapshot}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white bg-[#1d4ed8] hover:bg-blue-800 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Snapshot</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: RESET CONFIRMATION */}
      {/* ========================================================================= */}
      {resetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 text-left border border-slate-200">
            <div className="flex items-center gap-3 text-amber-600 mb-3">
              <HelpCircle className="w-6 h-6 shrink-0" />
              <h3 className="text-base font-black text-slate-900">
                Reset to Official NAAC Defaults?
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              This will discard any custom metrics or weightage adjustments made in this browser for <span className="font-bold text-slate-800">{framework.name}</span> and restore the official NAAC template guidelines.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetToDefault}
                className="px-4 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Yes, Reset Defaults
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default NaacFrameworkMaster;
