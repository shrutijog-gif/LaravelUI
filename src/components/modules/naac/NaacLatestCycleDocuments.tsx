import React from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { QifEvidenceDirectoryTable } from './QifEvidenceDirectoryTable';
import { MULTI_COLLEGE_UNIVERSITY_PROFILE } from '../../../data/institutionHierarchyData';

interface NaacLatestCycleDocumentsProps {
  onBack?: () => void;
}

export const NaacLatestCycleDocuments: React.FC<NaacLatestCycleDocumentsProps> = ({ onBack }) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Latest Cycle Documents — {MULTI_COLLEGE_UNIVERSITY_PROFILE.name}
          </h2>
        </div>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>
        )}
      </div>

      <QifEvidenceDirectoryTable cycleId="cycle-3" cycleNumber="3" yearFrom="2021" yearTo="2026" />
    </div>
  );
};
