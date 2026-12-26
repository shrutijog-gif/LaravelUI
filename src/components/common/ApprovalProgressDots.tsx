import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  ApprovalWorkflowConfig,
  getStageApproversDisplay,
} from '../../data/approvalWorkflowData';

export type ApprovalDotState = 'approved' | 'pending' | 'rejected' | 'not_started';

interface ApprovalProgressDotsProps {
  workflow: ApprovalWorkflowConfig;
  currentStepIndex: number;
  isCompleted: boolean;
  isRejected?: boolean;
  rejectedAtStepIndex?: number;
  rejectionReason?: string;
}

export const ApprovalProgressDots: React.FC<ApprovalProgressDotsProps> = ({
  workflow,
  currentStepIndex,
  isCompleted,
  isRejected = false,
  rejectedAtStepIndex,
  rejectionReason,
}) => {
  const stages = workflow.stages || [];
  if (stages.length === 0) return null;

  const effectiveRejectedIdx =
    isRejected ? (typeof rejectedAtStepIndex === 'number' ? rejectedAtStepIndex : currentStepIndex) : -1;

  const getStepState = (idx: number): ApprovalDotState => {
    if (isCompleted) return 'approved';
    if (isRejected) {
      if (idx < effectiveRejectedIdx) return 'approved';
      if (idx === effectiveRejectedIdx) return 'rejected';
      return 'not_started';
    }
    if (idx < currentStepIndex) return 'approved';
    if (idx === currentStepIndex) return 'pending';
    return 'not_started';
  };

  const getDotStyle = (state: ApprovalDotState) => {
    switch (state) {
      case 'approved':
        return 'bg-emerald-500 border-emerald-600';
      case 'pending':
        return 'bg-amber-400 border-amber-500 ring-2 ring-amber-200';
      case 'rejected':
        return 'bg-red-500 border-red-600 ring-2 ring-red-200';
      default:
        return 'bg-gray-300 border-gray-300';
    }
  };

  const getStateLabel = (state: ApprovalDotState) => {
    switch (state) {
      case 'approved':
        return { text: 'Approved', cls: 'text-emerald-300' };
      case 'pending':
        return { text: 'Pending Approval', cls: 'text-amber-300' };
      case 'rejected':
        return { text: 'Rejected', cls: 'text-red-300' };
      default:
        return { text: 'Not Started', cls: 'text-slate-400' };
    }
  };

  const [popoverPos, setPopoverPos] = useState<{ top: number; right: number } | null>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setPopoverPos({
        top: rect.bottom + 8,
        right: window.innerWidth - rect.right,
      });
    }
  };

  return (
    <div
      ref={triggerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setPopoverPos(null)}
      className="relative group inline-flex items-center px-2.5 py-1.5 rounded-full bg-slate-50 border border-gray-200/90 select-none cursor-default"
    >
      {/* Connected Dots Only */}
      <div className="inline-flex items-center">
        {stages.map((stage, idx) => {
          const state = getStepState(idx);
          const isLast = idx === stages.length - 1;
          const prevApproved = idx < currentStepIndex || isCompleted || (isRejected && idx < effectiveRejectedIdx);

          return (
            <React.Fragment key={stage.id || idx}>
              <span
                className={`w-2.5 h-2.5 rounded-full border transition-all shrink-0 ${getDotStyle(state)}`}
              />
              {!isLast && (
                <span
                  className={`w-3.5 h-0.5 mx-0.5 rounded-full ${
                    prevApproved ? 'bg-emerald-400' : 'bg-gray-200'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Rich Hover Popover rendered in Portal so it is never clipped */}
      {popoverPos &&
        createPortal(
          <div
            style={{ top: popoverPos.top, right: popoverPos.right }}
            className="fixed w-72 p-3 rounded-xl bg-slate-900 text-white text-[11px] shadow-xl border border-slate-700 z-[9999] pointer-events-none"
          >
        <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-slate-700/80">
          <span className="font-bold text-[10px] uppercase tracking-wider text-slate-300">
            Approval Chain ({stages.length} {stages.length === 1 ? 'Step' : 'Steps'})
          </span>
          <span className="text-[10px] text-slate-400 truncate max-w-[140px]">
            {workflow.workflowTitle || 'Active Workflow'}
          </span>
        </div>

        <div className="space-y-2">
          {stages.map((stage, idx) => {
            const state = getStepState(idx);
            const label = getStateLabel(state);
            const approver = getStageApproversDisplay(stage);

            return (
              <div key={stage.id || idx} className="flex items-start gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full mt-0.5 shrink-0 ${
                    state === 'approved'
                      ? 'bg-emerald-400'
                      : state === 'pending'
                      ? 'bg-amber-400'
                      : state === 'rejected'
                      ? 'bg-red-500'
                      : 'bg-slate-500'
                  }`}
                />
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-white truncate">
                      Step {idx + 1}: {stage.roleLabel}
                    </span>
                    <span className={`text-[10px] font-bold shrink-0 ${label.cls}`}>
                      {label.text}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 truncate mt-0.5">
                    {approver.summary}
                  </p>
                  {state === 'rejected' && rejectionReason && (
                    <p className="text-[10px] text-red-300 mt-0.5">
                      Reason: {rejectionReason}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Mini Legend */}
        <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center justify-between text-[9px] text-slate-400">
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400" />Approved</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" />Pending</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" />Rejected</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-500" />Not Started</span>
        </div>
          </div>,
          document.body
        )}
    </div>
  );
};
