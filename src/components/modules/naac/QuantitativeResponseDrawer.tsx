import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Check,
  CheckCircle2,
  Send,
  Clock,
  ShieldCheck,
  MessageSquareWarning,
} from 'lucide-react';
import {
  NaacQuantitativeResponse,
  QnmYearEntry,
  getAcademicYearsForCycle,
  getQnmSchemaForMetric,
  computeOptionFromChecklistCount,
  computeQnmSummary,
  summarizeCustomFieldValues,
  saveQuantitativeDraft,
  submitQuantitativeAnswerForApproval,
  advanceQuantitativeAnswerStep,
  rejectQuantitativeAnswerStep,
} from '../../../data/naacQuantitativeData';
import type { MetricFormFieldValue } from '../../../data/naacFrameworkData';
import { DynamicFormFieldsRenderer } from './DynamicFormFieldsRenderer';
import {
  ApprovalWorkflowConfig,
  getStageApproversDisplay,
} from '../../../data/approvalWorkflowData';
import { getStoredAuthUser } from '../../../services/authService';
import { ApprovalProgressDots } from '../../common/ApprovalProgressDots';
import type { QualitativeMetricTarget } from './QualitativeResponseDrawer';

interface QuantitativeResponseDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cycleId: string;
  yearFrom: string;
  yearTo: string;
  metric: QualitativeMetricTarget | null;
  existingResponse?: NaacQuantitativeResponse;
  workflow: ApprovalWorkflowConfig;
  onUpdated: (toastMessage: string) => void;
}

export const QuantitativeResponseDrawer: React.FC<QuantitativeResponseDrawerProps> = ({
  isOpen,
  onClose,
  cycleId,
  yearFrom,
  yearTo,
  metric,
  existingResponse,
  workflow,
  onUpdated,
}) => {
  const authUser = getStoredAuthUser();
  const currentUserName = authUser?.name || 'IQAC Coordinator';
  const currentUserRole = authUser?.role || 'Coordinator';

  const cycleYears = useMemo(
    () => getAcademicYearsForCycle(yearFrom, yearTo),
    [yearFrom, yearTo]
  );

  const schema = useMemo(
    () => (metric ? getQnmSchemaForMetric(metric.code, metric.name, metric.answerConfig) : null),
    [metric]
  );

  const [yearEntries, setYearEntries] = useState<QnmYearEntry[]>([]);
  const [selectedChecklist, setSelectedChecklist] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | 'C' | 'D' | 'E' | undefined>(
    undefined
  );
  const [customFieldValues, setCustomFieldValues] = useState<Record<string, MetricFormFieldValue>>({});
  const [remarks, setRemarks] = useState('');
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const customFields = useMemo(
    () => (metric?.answerConfig?.fields && metric.answerConfig.fields.length > 0 ? metric.answerConfig.fields : null),
    [metric]
  );

  // Sync form state whenever opened for a metric
  useEffect(() => {
    if (!isOpen || !metric || !schema) return;

    if (
      existingResponse &&
      existingResponse.inputKind === schema.kind &&
      existingResponse.yearEntries?.length > 0
    ) {
      setYearEntries(existingResponse.yearEntries.map((e) => ({ ...e })));
    } else if (schema.kind === 'single_value') {
      setYearEntries([{ year: 'value', numerator: '', denominator: '' }]);
    } else if (schema.kind === 'latest_year_percentage' || schema.kind === 'latest_year_ratio') {
      const latestYear = cycleYears[cycleYears.length - 1] || yearFrom || '2026-27';
      setYearEntries([{ year: latestYear, numerator: '', denominator: '' }]);
    } else {
      setYearEntries(cycleYears.map((yr) => ({ year: yr, numerator: '', denominator: '' })));
    }

    setSelectedChecklist(existingResponse?.selectedChecklistItems || []);
    setSelectedOption(existingResponse?.selectedOption);
    setCustomFieldValues(existingResponse?.customFieldValues || {});
    setRemarks(existingResponse?.remarks || '');
    setShowRejectBox(false);
    setRejectReason('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, metric?.code, existingResponse?.id, existingResponse?.status, existingResponse?.version]);

  const customSummary = useMemo(() => {
    if (!customFields) return null;
    return summarizeCustomFieldValues(customFields, customFieldValues);
  }, [customFields, customFieldValues]);

  const computed = useMemo(() => {
    if (!schema) return { display: '—', hasValue: false, perYearLabels: [] };
    return computeQnmSummary(schema, yearEntries, selectedChecklist, selectedOption);
  }, [schema, yearEntries, selectedChecklist, selectedOption]);

  if (!isOpen || !metric || !schema) return null;

  const stages = workflow.isEnabled === false ? [] : workflow.stages || [];
  const hasActiveApprovalFlow = stages.length > 0;
  const status = existingResponse?.status || 'draft';
  const isLegacyMetric = Boolean(metric.isLegacy);
  const isApproved = status === 'approved';
  const isRejected = status === 'changes_requested';
  const isSubmittedForReview = status === 'in_review' && hasActiveApprovalFlow;
  const isDraft = Boolean(existingResponse) && status === 'draft';
  const isReadOnly = isLegacyMetric || isApproved || status === 'in_review';

  const hasAnyInput = customSummary
    ? customSummary.hasAnyInput || Boolean(remarks.trim())
    : computed.hasValue ||
      Boolean(remarks.trim()) ||
      yearEntries.some((row) => row.numerator.trim() !== '' || row.denominator.trim() !== '');
  const canSubmitAnswer = customSummary ? customSummary.canSubmit : computed.hasValue;
  const effectiveDisplay = customSummary ? customSummary.display : computed.display;

  const currentStepIndex = existingResponse?.currentStepIndex ?? 0;
  const activeStage = stages[currentStepIndex] || stages[0];
  const activeStageApprovers = getStageApproversDisplay(activeStage);

  const assignedIds =
    activeStage?.userIds && activeStage.userIds.length > 0
      ? activeStage.userIds
      : activeStage?.userId
      ? [activeStage.userId]
      : [];

  const canActOnCurrentStep =
    isSubmittedForReview &&
    Boolean(activeStage) &&
    (!authUser ||
      authUser.isSuperAdmin ||
      (Boolean(authUser.id) && assignedIds.includes(authUser.id!)) ||
      (authUser.roleId === activeStage?.roleId &&
        (authUser.permission === 'Approver' || authUser.permission === 'Admin' || !authUser.permission)));

  const actingApproverName =
    authUser && !authUser.isSuperAdmin
      ? authUser.name
      : activeStageApprovers.summary || currentUserName;

  const updateYearField = (idx: number, field: 'numerator' | 'denominator', value: string) => {
    // Numeric inputs allow digits & decimal; single_value allows numbers or short text
    if (schema?.kind !== 'single_value' && value !== '' && !/^\d*\.?\d*$/.test(value)) return;
    setYearEntries((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const toggleChecklistItem = (item: string) => {
    if (isReadOnly) return;
    setSelectedChecklist((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSaveDraft = () => {
    if (!hasAnyInput) return;
    const effectiveOption =
      schema.kind === 'option_checklist'
        ? schema.checklistMode === 'checkboxes_auto_grade'
          ? selectedChecklist.length > 0
            ? computeOptionFromChecklistCount(selectedChecklist.length)
            : undefined
          : selectedOption
        : undefined;

    saveQuantitativeDraft({
      cycleId,
      metricCode: metric.code,
      criterionCode: metric.criterionCode,
      keyIndicatorCode: metric.keyIndicatorCode,
      inputKind: schema.kind,
      yearEntries,
      selectedChecklistItems: selectedChecklist,
      selectedOption: effectiveOption,
      computedDisplay: effectiveDisplay,
      customFieldValues: customFields ? customFieldValues : undefined,
      remarks,
      editorName: currentUserName,
      editorRole: currentUserRole,
    });

    onUpdated(`Saved draft answer for Metric ${metric.code}`);
    onClose();
  };

  const handleSaveAndSubmit = () => {
    if (!canSubmitAnswer) return;
    const effectiveOption =
      schema.kind === 'option_checklist'
        ? schema.checklistMode === 'checkboxes_auto_grade'
          ? computeOptionFromChecklistCount(selectedChecklist.length)
          : selectedOption
        : undefined;

    submitQuantitativeAnswerForApproval({
      cycleId,
      metricCode: metric.code,
      criterionCode: metric.criterionCode,
      keyIndicatorCode: metric.keyIndicatorCode,
      inputKind: schema.kind,
      yearEntries,
      selectedChecklistItems: selectedChecklist,
      selectedOption: effectiveOption,
      computedDisplay: effectiveDisplay,
      customFieldValues: customFields ? customFieldValues : undefined,
      remarks,
      submittedBy: currentUserName,
      submittedRole: currentUserRole,
      workflowId: workflow.id,
      autoApprove: !hasActiveApprovalFlow,
    });

    if (!hasActiveApprovalFlow) {
      onUpdated(`Submitted Metric ${metric.code} QnM Answer (${effectiveDisplay})`);
    } else {
      const firstStage = stages[0];
      const firstApprover = getStageApproversDisplay(firstStage);
      onUpdated(
        `Submitted Metric ${metric.code} QnM Answer (${effectiveDisplay}) → Pending Step 1 (${
          firstStage?.roleLabel || 'Reviewer'
        }: ${firstApprover.summary})`
      );
    }
    onClose();
  };

  const handleApproveAnswer = () => {
    const res = advanceQuantitativeAnswerStep(
      cycleId,
      metric.code,
      stages.length,
      currentStepIndex,
      activeStage?.roleLabel || 'Reviewer',
      actingApproverName,
      workflow.id
    );
    if (res.isNowFinalApproved) {
      onUpdated(`Approved! Metric ${metric.code} QnM Answer verified by ${actingApproverName}`);
    } else {
      const nextStage = stages[res.nextStepIndex];
      const nextApprover = getStageApproversDisplay(nextStage);
      onUpdated(
        `Step ${currentStepIndex + 1} approved by ${actingApproverName} → Pending Step ${
          res.nextStepIndex + 1
        }: ${nextStage?.roleLabel} (${nextApprover.summary})`
      );
    }
    onClose();
  };

  const handleRejectAnswer = () => {
    if (!rejectReason.trim()) return;
    rejectQuantitativeAnswerStep(
      cycleId,
      metric.code,
      currentStepIndex,
      activeStage?.roleLabel || 'Reviewer',
      actingApproverName,
      workflow.id,
      rejectReason.trim()
    );
    setRejectReason('');
    setShowRejectBox(false);
    onUpdated(`Changes requested on Metric ${metric.code} QnM Answer by ${actingApproverName}`);
    onClose();
  };

  const autoChecklistGrade =
    schema.kind === 'option_checklist' && schema.checklistMode === 'checkboxes_auto_grade'
      ? computeOptionFromChecklistCount(selectedChecklist.length)
      : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[2px] animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ─── CLEAN HEADER ─── */}
        <div className="px-6 py-4 border-b border-slate-200 bg-white flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-900 bg-slate-50 border border-slate-300 px-2.5 py-0.5 rounded">
                Metric {metric.code}
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                {customFields ? 'QnM' : `QnM · ${schema.kindLabel}`}
              </span>
              {typeof metric.weightage === 'number' && metric.weightage > 0 && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                  {metric.weightage} pts
                </span>
              )}
              {isApproved ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" />
                  {hasActiveApprovalFlow ? 'Approved' : 'Submitted'}
                </span>
              ) : isSubmittedForReview ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                  <Clock className="w-3 h-3" />
                  Step {Math.min(currentStepIndex + 1, Math.max(1, stages.length))}/
                  {Math.max(1, stages.length)}
                </span>
              ) : isRejected ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                  <MessageSquareWarning className="w-3 h-3" />
                  Changes Requested
                </span>
              ) : isDraft ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-300">
                  Draft
                </span>
              ) : null}
            </div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
              {metric.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ─── BODY ─── */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Changes Requested Banner */}
          {isRejected && (
            <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5">
              <MessageSquareWarning className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1 text-xs">
                <span className="font-bold text-rose-900">Changes requested: </span>
                <span className="text-rose-800">
                  {existingResponse?.feedbackReason || 'Please update the figures and resubmit.'}
                </span>
              </div>
            </div>
          )}

          {/* In Review Bar */}
          {isSubmittedForReview && (
            <div className="px-4 py-3 rounded-xl bg-amber-50/90 border border-amber-200 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0 text-xs">
                  <span className="font-bold text-amber-950">
                    Pending Step {currentStepIndex + 1}/{Math.max(1, stages.length)}:{' '}
                    {activeStage?.roleLabel || 'Reviewer'}
                  </span>
                  <span className="text-amber-800"> · {activeStageApprovers.summary}</span>
                </div>
                <ApprovalProgressDots
                  workflow={workflow}
                  currentStepIndex={currentStepIndex}
                  isCompleted={false}
                  isRejected={false}
                />
              </div>

              {canActOnCurrentStep && (
                <div className="pt-2 border-t border-amber-200/80">
                  {!showRejectBox ? (
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowRejectBox(true)}
                        className="px-3 py-1.5 bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 rounded-lg text-xs font-bold cursor-pointer"
                      >
                        Request Changes
                      </button>
                      <button
                        type="button"
                        onClick={handleApproveAnswer}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>
                          {currentStepIndex + 1 >= stages.length
                            ? 'Final Approve'
                            : `Approve Step ${currentStepIndex + 1}`}
                        </span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2 bg-white rounded-lg p-3 border border-rose-200">
                      <textarea
                        rows={2}
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Add remarks for revision..."
                        className="w-full px-3 py-2 text-xs border border-rose-200 rounded-lg outline-none focus:border-rose-400"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setShowRejectBox(false);
                            setRejectReason('');
                          }}
                          className="px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={!rejectReason.trim()}
                          onClick={handleRejectAnswer}
                          className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white text-xs font-bold rounded-lg cursor-pointer"
                        >
                          Send Back
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Approved / Submitted Bar */}
          {isApproved && (
            <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-emerald-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  <span className="font-bold">
                    {hasActiveApprovalFlow ? 'Approved' : 'Submitted'}
                  </span>{' '}
                  by{' '}
                  <span className="font-semibold">
                    {existingResponse?.approvedBy || existingResponse?.submittedBy || 'Author'}
                  </span>
                  {existingResponse?.approvedAt ? ` on ${existingResponse.approvedAt.split('T')[0]}` : ''}
                </span>
              </div>
              {hasActiveApprovalFlow && (
                <div className="flex items-center gap-2">
                  <ApprovalProgressDots
                    workflow={workflow}
                    currentStepIndex={stages.length}
                    isCompleted={true}
                  />
                </div>
              )}
            </div>
          )}

          {/* ─── DYNAMIC FORM BUILDER FIELDS (when customized in Framework Master) ─── */}
          {customFields ? (
            <DynamicFormFieldsRenderer
              fields={customFields}
              values={customFieldValues}
              onChange={(fieldId, val) =>
                setCustomFieldValues((prev) => ({ ...prev, [fieldId]: val }))
              }
              cycleYears={cycleYears}
              isReadOnly={isReadOnly}
            />
          ) : (
            <>
          {/* ─── INPUT TYPE 1: 5-YEAR PERCENTAGE TABLE ─── */}
          {schema.kind === 'five_year_percentage' && (
            <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600">
                  <tr>
                    <th className="text-left font-bold px-3.5 py-2.5 w-28">Year</th>
                    <th className="text-left font-bold px-3 py-2.5">{schema.numeratorLabel}</th>
                    <th className="text-left font-bold px-3 py-2.5">{schema.denominatorLabel}</th>
                    <th className="text-right font-bold px-3.5 py-2.5 w-20">%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {yearEntries.map((row, idx) => {
                    const num = parseFloat(row.numerator);
                    const den = parseFloat(row.denominator);
                    const pct =
                      !isNaN(num) && !isNaN(den) && den > 0
                        ? `${((num / den) * 100).toFixed(1).replace(/\.0$/, '')}%`
                        : '—';
                    return (
                      <tr key={row.year}>
                        <td className="px-3.5 py-2 font-mono font-bold text-slate-700">
                          {row.year}
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="text"
                            inputMode="decimal"
                            disabled={isReadOnly}
                            value={row.numerator}
                            onChange={(e) => updateYearField(idx, 'numerator', e.target.value)}
                            placeholder="0"
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="text"
                            inputMode="decimal"
                            disabled={isReadOnly}
                            value={row.denominator}
                            onChange={(e) => updateYearField(idx, 'denominator', e.target.value)}
                            placeholder="0"
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                          />
                        </td>
                        <td className="px-3.5 py-2 text-right font-bold text-blue-700">{pct}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* ─── INPUT TYPE 2: 5-YEAR COUNT / AMOUNT TABLE ─── */}
          {schema.kind === 'five_year_count' && (
            <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600">
                  <tr>
                    <th className="text-left font-bold px-3.5 py-2.5 w-32">Year</th>
                    <th className="text-left font-bold px-3.5 py-2.5">
                      {schema.numeratorLabel}
                      {schema.unit ? ` (${schema.unit})` : ''}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {yearEntries.map((row, idx) => (
                    <tr key={row.year}>
                      <td className="px-3.5 py-2 font-mono font-bold text-slate-700">
                        {row.year}
                      </td>
                      <td className="px-3.5 py-2">
                        <input
                          type="text"
                          inputMode="decimal"
                          disabled={isReadOnly}
                          value={row.numerator}
                          onChange={(e) => updateYearField(idx, 'numerator', e.target.value)}
                          placeholder="0"
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ─── INPUT TYPE 3: LATEST COMPLETED YEAR (% OR RATIO) ─── */}
          {(schema.kind === 'latest_year_percentage' || schema.kind === 'latest_year_ratio') &&
            yearEntries[0] && (
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Latest Completed Academic Year ({yearEntries[0].year})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {schema.numeratorLabel}
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      disabled={isReadOnly}
                      value={yearEntries[0].numerator}
                      onChange={(e) => updateYearField(0, 'numerator', e.target.value)}
                      placeholder="Enter number"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {schema.denominatorLabel}
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      disabled={isReadOnly}
                      value={yearEntries[0].denominator}
                      onChange={(e) => updateYearField(0, 'denominator', e.target.value)}
                      placeholder="Enter number"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                    />
                  </div>
                </div>
              </div>
            )}

          {/* ─── INPUT TYPE 4: NAAC OPTION CHECKLIST (A–E) ─── */}
          {schema.kind === 'option_checklist' && (
            <div className="space-y-3">
              {schema.checklistMode === 'checkboxes_auto_grade' && schema.checklistItems ? (
                <>
                  <div className="text-xs font-bold text-slate-700">
                    Select all applicable ({schema.numeratorLabel}):
                  </div>
                  <div className="space-y-2">
                    {schema.checklistItems.map((item) => {
                      const checked = selectedChecklist.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          disabled={isReadOnly}
                          onClick={() => toggleChecklistItem(item)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center gap-3 transition-colors ${
                            checked
                              ? 'bg-blue-50/70 border-blue-300 text-slate-900'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          } ${isReadOnly ? 'cursor-default' : 'cursor-pointer'}`}
                        >
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                              checked
                                ? 'bg-[#1d4ed8] border-[#1d4ed8] text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                          <span>{item}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Selected {selectedChecklist.length} of {schema.checklistItems.length} →{' '}
                    <strong className="text-blue-700">Option {autoChecklistGrade}</strong>
                  </p>
                </>
              ) : (
                <>
                  <div className="text-xs font-bold text-slate-700">
                    Select applicable NAAC option:
                  </div>
                  <div className="space-y-2">
                    {(schema.optionLabels || []).map((opt) => {
                      const active = selectedOption === opt.code;
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          disabled={isReadOnly}
                          onClick={() => setSelectedOption(opt.code)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs flex items-center gap-3 transition-colors ${
                            active
                              ? 'bg-blue-50/70 border-blue-400 text-slate-900 font-semibold'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          } ${isReadOnly ? 'cursor-default' : 'cursor-pointer'}`}
                        >
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                              active
                                ? 'bg-[#1d4ed8] text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {opt.code}
                          </span>
                          <span>{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ─── INPUT TYPE 5: SINGLE VALUE (NUMBER OR SHORT TEXT) ─── */}
          {schema.kind === 'single_value' && yearEntries[0] && (
            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                {schema.numeratorLabel}
                {schema.unit ? ` (${schema.unit})` : ''}
              </label>
              <input
                type="text"
                disabled={isReadOnly}
                value={yearEntries[0].numerator}
                onChange={(e) => updateYearField(0, 'numerator', e.target.value)}
                placeholder="Enter value..."
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />
            </div>
          )}
            </>
          )}

          {/* Optional Short Note */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Notes
            </label>
            <textarea
              rows={2}
              disabled={isReadOnly}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Add any notes..."
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50 resize-none"
            />
          </div>
        </div>

        {/* ─── MINIMAL FOOTER ─── */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-end gap-3 shrink-0">

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
            >
              {isReadOnly ? 'Close' : 'Cancel'}
            </button>
            {!isReadOnly && (
              <>
                <button
                  type="button"
                  disabled={!hasAnyInput}
                  onClick={handleSaveDraft}
                  className="px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg cursor-pointer transition-colors"
                >
                  Save
                </button>
                <button
                  type="button"
                  disabled={!canSubmitAnswer}
                  onClick={handleSaveAndSubmit}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#1d4ed8] hover:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
