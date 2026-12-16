import React, { useEffect, useMemo, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import {
  X,
  PenLine,
  Check,
  CheckCircle2,
  AlertCircle,
  Send,
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Heading3,
  Undo2,
  Redo2,
  Clock,
  ShieldCheck,
  MessageSquareWarning,
  Save,
} from 'lucide-react';
import { NaacEvidenceDocument } from '../../../data/naacDmsData';
import type {
  NaacMetricAnswerConfig,
  MetricFormFieldValue,
} from '../../../data/naacFrameworkData';
import {
  getAcademicYearsForCycle,
  summarizeCustomFieldValues,
} from '../../../data/naacQuantitativeData';
import { DynamicFormFieldsRenderer } from './DynamicFormFieldsRenderer';
import {
  NaacQualitativeResponse,
  extractPlainTextAndWordCount,
  getWordLimitForMetric,
  saveQualitativeDraft,
  submitQualitativePackageForApproval,
  advanceQualitativePackageStep,
  rejectQualitativePackageStep,
} from '../../../data/naacQualitativeData';
import {
  ApprovalWorkflowConfig,
  getStageApproversDisplay,
} from '../../../data/approvalWorkflowData';
import { getStoredAuthUser } from '../../../services/authService';
import { ApprovalProgressDots } from '../../common/ApprovalProgressDots';

export interface QualitativeMetricTarget {
  code: string;
  name: string;
  criterionId: string;
  criterionCode: string;
  keyIndicatorCode: string;
  weightage?: number;
  description?: string;
  answerConfig?: NaacMetricAnswerConfig;
  isLegacy?: boolean;
}

interface QualitativeResponseDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cycleId: string;
  yearFrom: string;
  yearTo?: string;
  metric: QualitativeMetricTarget | null;
  existingResponse?: NaacQualitativeResponse;
  metricDocuments?: NaacEvidenceDocument[];
  workflow: ApprovalWorkflowConfig;
  defaultSchoolId?: string;
  defaultSchoolName?: string;
  defaultProgramId?: string;
  defaultProgramName?: string;
  onUpdated: (toastMessage: string) => void;
}

const ToolbarBtn: React.FC<{
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}> = ({ onClick, active, disabled, title, children }) => (
  <button
    type="button"
    onMouseDown={(e) => {
      e.preventDefault();
      onClick();
    }}
    disabled={disabled}
    title={title}
    className={`w-7 h-7 rounded flex items-center justify-center transition-colors ${
      active
        ? 'bg-blue-100 text-blue-700 border border-blue-300'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
    } ${disabled ? 'opacity-35 cursor-not-allowed' : 'cursor-pointer'}`}
  >
    {children}
  </button>
);

export const QualitativeResponseDrawer: React.FC<QualitativeResponseDrawerProps> = ({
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

  const [answerHtml, setAnswerHtml] = useState<string>('');
  const [customFieldValues, setCustomFieldValues] = useState<Record<string, MetricFormFieldValue>>({});
  const [isManualEditUnlocked, setIsManualEditUnlocked] = useState(false);
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const configuredFields = useMemo(
    () => (metric?.answerConfig?.fields && metric.answerConfig.fields.length > 0 ? metric.answerConfig.fields : null),
    [metric]
  );
  const primaryRichTextField = useMemo(
    () => configuredFields?.find((f) => f.type === 'rich_text') || null,
    [configuredFields]
  );
  const extraFields = useMemo(
    () =>
      configuredFields
        ? configuredFields.filter((f) => f.id !== primaryRichTextField?.id)
        : [],
    [configuredFields, primaryRichTextField]
  );
  const cycleYears = useMemo(
    () => getAcademicYearsForCycle(yearFrom, yearTo || ''),
    [yearFrom, yearTo]
  );

  const status = existingResponse?.status || 'draft';
  const hasRichTextEditor = !configuredFields || Boolean(primaryRichTextField);
  const existingExtraHasInput = Boolean(
    existingResponse &&
      extraFields.length > 0 &&
      summarizeCustomFieldValues(extraFields, existingResponse.customFieldValues || {}).hasAnyInput
  );
  const hasSavedAnswer = Boolean(
    existingResponse &&
      ((hasRichTextEditor && existingResponse.wordCount > 0) || existingExtraHasInput)
  );
  const isLegacyMetric = Boolean(metric?.isLegacy);
  const isReadOnlyByStatus = isLegacyMetric || status === 'approved' || status === 'in_review';

  const wordLimit = metric
    ? primaryRichTextField?.wordLimit ||
      metric.answerConfig?.wordLimit ||
      getWordLimitForMetric(metric.code)
    : 500;
  const { wordCount } = useMemo(() => extractPlainTextAndWordCount(answerHtml), [answerHtml]);
  const extraSummary = useMemo(
    () => (extraFields.length > 0 ? summarizeCustomFieldValues(extraFields, customFieldValues) : null),
    [extraFields, customFieldValues]
  );
  const hasAnyAnswerInput =
    (hasRichTextEditor && wordCount > 0) || Boolean(extraSummary?.hasAnyInput);
  const canSubmitQlm =
    hasAnyAnswerInput &&
    (!primaryRichTextField?.required || wordCount > 0) &&
    (!extraSummary || extraSummary.canSubmit || extraFields.every((f) => !f.required));
  const isOverWordLimit = wordCount > wordLimit;
  const isNearWordLimit = !isOverWordLimit && wordCount >= Math.round(wordLimit * 0.9);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: { keepMarks: true, keepAttributes: false },
        orderedList: { keepMarks: true, keepAttributes: false },
      }),
      Underline,
      Placeholder.configure({
        placeholder: 'Write your answer here...',
      }),
    ],
    content: answerHtml,
    editable: !isReadOnlyByStatus,
    onUpdate: ({ editor: ed }) => {
      setAnswerHtml(ed.getHTML());
    },
  });

  useEffect(() => {
    if (!isOpen || !metric) return;
    const initialHtml = existingResponse?.answerHtml || '';
    setAnswerHtml(initialHtml);
    setCustomFieldValues(existingResponse?.customFieldValues || {});
    setIsManualEditUnlocked(false);
    setShowRejectBox(false);
    setRejectReason('');

    if (editor && editor.getHTML() !== initialHtml) {
      editor.commands.setContent(initialHtml || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, metric?.code, existingResponse?.id, existingResponse?.status, existingResponse?.version]);

  useEffect(() => {
    if (editor) {
      editor.setEditable(!isReadOnlyByStatus);
    }
  }, [editor, isReadOnlyByStatus]);

  if (!isOpen || !metric) return null;

  const stages = workflow.isEnabled === false ? [] : workflow.stages || [];
  const hasActiveApprovalFlow = stages.length > 0;
  const currentStepIndex = existingResponse?.currentStepIndex ?? 0;
  const activeStage = stages[currentStepIndex] || stages[0];
  const activeStageApprovers = getStageApproversDisplay(activeStage);

  const isApproved = status === 'approved';
  const isRejected = status === 'changes_requested';
  const isSubmittedForReview = status === 'in_review' && hasActiveApprovalFlow;
  const isDraft = hasSavedAnswer && status === 'draft';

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

  const handleSaveDraft = () => {
    saveQualitativeDraft({
      cycleId,
      metricCode: metric.code,
      criterionCode: metric.criterionCode,
      keyIndicatorCode: metric.keyIndicatorCode,
      answerHtml,
      wordLimitOverride: wordLimit,
      customFieldValues: extraFields.length > 0 ? customFieldValues : undefined,
      additionalWebLinks: existingResponse?.additionalWebLinks || [],
      bundledDocumentIds: [],
      editorName: currentUserName,
      editorRole: currentUserRole,
    });
    setIsManualEditUnlocked(false);
    onUpdated(`Saved draft answer for Metric ${metric.code}`);
    onClose();
  };

  const handleSubmitAnswerForApproval = () => {
    if (!canSubmitQlm) return;
    submitQualitativePackageForApproval({
      cycleId,
      metricCode: metric.code,
      criterionCode: metric.criterionCode,
      keyIndicatorCode: metric.keyIndicatorCode,
      answerHtml,
      wordLimitOverride: wordLimit,
      customFieldValues: extraFields.length > 0 ? customFieldValues : undefined,
      additionalWebLinks: existingResponse?.additionalWebLinks || [],
      submittedBy: currentUserName,
      submittedRole: currentUserRole,
      workflowId: workflow.id,
      autoApprove: !hasActiveApprovalFlow,
    });
    setIsManualEditUnlocked(false);
    if (!hasActiveApprovalFlow) {
      onUpdated(`Submitted Metric ${metric.code} Answer`);
    } else {
      const firstStage = stages[0];
      const firstApprover = getStageApproversDisplay(firstStage);
      onUpdated(
        `Submitted Metric ${metric.code} Answer for Step 1 approval (${
          firstStage?.roleLabel || 'Reviewer'
        }: ${firstApprover.summary})`
      );
    }
    onClose();
  };

  const handleApproveAnswer = () => {
    const res = advanceQualitativePackageStep(
      cycleId,
      metric.code,
      stages.length,
      currentStepIndex,
      activeStage?.roleLabel || 'Reviewer',
      actingApproverName,
      workflow.id
    );
    if (res.isNowFinalApproved) {
      onUpdated(`Approved! Metric ${metric.code} Qualitative Answer verified by ${actingApproverName}`);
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
    rejectQualitativePackageStep(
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
    onUpdated(`Changes requested on Metric ${metric.code} Answer by ${actingApproverName}`);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[2px] animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ─── CLEAN HEADER ─── */}
        <div className="px-6 py-4 border-b border-slate-200 bg-white flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-900 bg-slate-50 border border-slate-300 px-2.5 py-0.5 rounded">
                Metric {metric.code}
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-violet-50 text-violet-800 border border-violet-200">
                QlM
              </span>
              {typeof metric.weightage === 'number' && metric.weightage > 0 && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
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
                  In Review · Step {Math.min(currentStepIndex + 1, Math.max(1, stages.length))}/
                  {Math.max(1, stages.length)}
                </span>
              ) : isRejected ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                  <MessageSquareWarning className="w-3 h-3" />
                  Changes Requested
                </span>
              ) : isDraft ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-300">
                  <PenLine className="w-3 h-3" />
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

        {/* ─── MAIN WRITING / REVIEW CANVAS ─── */}
        <div className="flex-1 flex flex-col min-h-0 px-6 py-4 gap-3.5 overflow-y-auto">
          {/* Changes Requested Banner */}
          {isRejected && (
            <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 shrink-0">
              <MessageSquareWarning className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1 text-xs">
                <span className="font-bold text-rose-900">Changes requested: </span>
                <span className="text-rose-800">
                  {existingResponse?.feedbackReason || 'Please revise and resubmit.'}
                </span>
              </div>
            </div>
          )}

          {/* In Review Bar (only when submitted for review) */}
          {isSubmittedForReview && (
            <div className="px-4 py-3 rounded-xl bg-amber-50/90 border border-amber-200 space-y-2.5 shrink-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0 text-xs">
                  <span className="font-bold text-amber-950">
                    Pending Step {currentStepIndex + 1}/{Math.max(1, stages.length)}:{' '}
                    {activeStage?.roleLabel || 'Reviewer'}
                  </span>
                  <span className="text-amber-800"> · {activeStageApprovers.summary}</span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <ApprovalProgressDots
                    workflow={workflow}
                    currentStepIndex={currentStepIndex}
                    isCompleted={false}
                    isRejected={false}
                  />
                </div>
              </div>

              {canActOnCurrentStep && (
                <div className="pt-2 border-t border-amber-200/80">
                  {!showRejectBox ? (
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowRejectBox(true)}
                        className="px-3 py-1.5 bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 rounded-lg text-xs font-bold cursor-pointer transition-colors"
                      >
                        Request Changes
                      </button>
                      <button
                        type="button"
                        onClick={handleApproveAnswer}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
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
                        className="w-full px-3 py-2 text-xs border border-rose-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-400"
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
            <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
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

          {/* Distraction-Free Rich Text Editor */}
          {hasRichTextEditor && (
          <div className="flex-1 flex flex-col gap-1.5 min-h-[260px]">
            {primaryRichTextField?.label && (
              <label className="block text-xs font-bold text-slate-700">
                {primaryRichTextField.label}
                {primaryRichTextField.required && <span className="text-rose-500 ml-0.5">*</span>}
              </label>
            )}
          <div
            className={`flex-1 flex flex-col min-h-[240px] rounded-xl border overflow-hidden transition-colors ${
              isReadOnlyByStatus
                ? 'border-slate-200 bg-slate-50/70'
                : 'border-slate-300 bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100'
            }`}
          >
            {!isReadOnlyByStatus && editor && (
              <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-1">
                  <ToolbarBtn
                    title="Bold"
                    active={editor.isActive('bold')}
                    onClick={() => editor.chain().focus().toggleBold().run()}
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </ToolbarBtn>
                  <ToolbarBtn
                    title="Italic"
                    active={editor.isActive('italic')}
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </ToolbarBtn>
                  <ToolbarBtn
                    title="Underline"
                    active={editor.isActive('underline')}
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                  >
                    <UnderlineIcon className="w-3.5 h-3.5" />
                  </ToolbarBtn>
                  <div className="w-px h-4 bg-slate-200 mx-1" />
                  <ToolbarBtn
                    title="Subheading"
                    active={editor.isActive('heading', { level: 3 })}
                    onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                  >
                    <Heading3 className="w-3.5 h-3.5" />
                  </ToolbarBtn>
                  <ToolbarBtn
                    title="Bullet List"
                    active={editor.isActive('bulletList')}
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                  >
                    <List className="w-3.5 h-3.5" />
                  </ToolbarBtn>
                  <ToolbarBtn
                    title="Numbered List"
                    active={editor.isActive('orderedList')}
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                  >
                    <ListOrdered className="w-3.5 h-3.5" />
                  </ToolbarBtn>
                  <div className="w-px h-4 bg-slate-200 mx-1" />
                  <ToolbarBtn
                    title="Undo"
                    disabled={!editor.can().undo()}
                    onClick={() => editor.chain().focus().undo().run()}
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                  </ToolbarBtn>
                  <ToolbarBtn
                    title="Redo"
                    disabled={!editor.can().redo()}
                    onClick={() => editor.chain().focus().redo().run()}
                  >
                    <Redo2 className="w-3.5 h-3.5" />
                  </ToolbarBtn>
                </div>

                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    isOverWordLimit
                      ? 'bg-rose-50 text-rose-700 border-rose-300'
                      : isNearWordLimit
                      ? 'bg-amber-50 text-amber-800 border-amber-300'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {wordCount} / {wordLimit} words
                </span>
              </div>
            )}

            <div className="flex-1 p-5 overflow-y-auto prose prose-sm max-w-none text-slate-800 [&_.ProseMirror]:outline-none [&_.ProseMirror]:min-h-[220px] [&_.ProseMirror_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] [&_.ProseMirror_p.is-editor-empty:first-child::before]:text-slate-400 [&_.ProseMirror_p.is-editor-empty:first-child::before]:float-left [&_.ProseMirror_p.is-editor-empty:first-child::before]:pointer-events-none [&_.ProseMirror_p.is-editor-empty:first-child::before]:h-0 [&_.ProseMirror_h3]:text-sm [&_.ProseMirror_h3]:font-bold [&_.ProseMirror_h3]:text-slate-900 [&_.ProseMirror_h3]:mt-3 [&_.ProseMirror_h3]:mb-1 [&_.ProseMirror_p]:text-[13.5px] [&_.ProseMirror_p]:leading-relaxed [&_.ProseMirror_p]:my-1.5 [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:pl-5 [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:pl-5">
              <EditorContent editor={editor} />
            </div>
          </div>
          </div>
          )}

          {hasRichTextEditor && isOverWordLimit && (
            <p className="text-[11px] font-semibold text-rose-700 flex items-center gap-1 shrink-0">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>
                Exceeds {wordLimit}-word limit by {wordCount - wordLimit} words.
              </span>
            </p>
          )}

          {/* Additional Custom Form Builder Fields (if configured in Framework Master) */}
          {extraFields.length > 0 && (
            <div className="pt-2">
              <DynamicFormFieldsRenderer
                fields={extraFields}
                values={customFieldValues}
                onChange={(fieldId, val) =>
                  setCustomFieldValues((prev) => ({ ...prev, [fieldId]: val }))
                }
                cycleYears={cycleYears}
                isReadOnly={isReadOnlyByStatus}
              />
            </div>
          )}
        </div>

        {/* ─── MINIMAL FOOTER ─── */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            {hasRichTextEditor && (
              <span className="font-semibold text-slate-700">
                {wordCount} / {wordLimit} words
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
            >
              {isReadOnlyByStatus ? 'Close' : 'Cancel'}
            </button>

            {!isReadOnlyByStatus && (
              <>
                <button
                  type="button"
                  disabled={!hasAnyAnswerInput}
                  onClick={handleSaveDraft}
                  className="px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg cursor-pointer transition-colors"
                >
                  Save
                </button>
                <button
                  type="button"
                  disabled={!canSubmitQlm}
                  onClick={handleSubmitAnswerForApproval}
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
