import React, { useState, useRef } from 'react';
import {
  FolderOpen,
  LayoutGrid,
  ListChecks,
  UploadCloud,
  Plus,
  Sparkles,
  CheckCircle2,
  XCircle,
  Edit3,
  FileText,
  FlaskConical,
  Calendar,
  Building2,
  Users,
  BookOpen,
  ShieldCheck,
  Layers,
  Check,
  X,
  Home,
} from 'lucide-react';
import { getStoredNaacCycles, NaacSsrCycle } from '../../../data/naacDmsData';
import { NaacSsrCycleModule } from './NaacSsrCycleModule';
import { NaacQuickUploadLanding } from './NaacQuickUploadLanding';

interface RepositoryBucket {
  id: string;
  title: string;
  subtitle: string;
  defaultCriterion: string;
  defaultKi: string;
  defaultMetric: string;
  count: number;
  icon: React.ReactNode;
  accentColor: string;
  imageUrl: string;
}

interface PendingMapping {
  file: File;
  bucketId: string;
  bucketTitle: string;
  criterion: string;
  keyIndicator: string;
  metric: string;
  docNature: 'supporting_doc' | 'ground_proof';
  reasoning: string;
  usedPaidAi: boolean;
  matchesBucket: boolean;
  recommendedBucketId?: string;
  recommendedBucketTitle?: string;
}

interface FiledDocument {
  id: string;
  fileName: string;
  fileSize: string;
  bucketId: string;
  bucketTitle: string;
  criterion: string;
  keyIndicator: string;
  metric: string;
  docNature: 'supporting_doc' | 'ground_proof';
  filedAt: string;
  cycleLabel: string;
  academicYear: string;
}

const BUCKET_ICON_BG: Record<string, string> = {
  indigo: 'bg-indigo-50 border-indigo-100',
  emerald: 'bg-emerald-50 border-emerald-100',
  amber: 'bg-amber-50 border-amber-100',
  blue: 'bg-blue-50 border-blue-100',
  purple: 'bg-purple-50 border-purple-100',
  rose: 'bg-rose-50 border-rose-100',
};

const INITIAL_BUCKETS: RepositoryBucket[] = [
  {
    id: 'research',
    title: 'Research & Innovation',
    subtitle: 'Publications, patents, projects, grants, consultancy, research guidance.',
    defaultCriterion: 'Criterion 3',
    defaultKi: 'KI 3.3',
    defaultMetric: 'Metric 3.3.1',
    count: 42,
    icon: <FlaskConical className="w-8 h-8 text-indigo-600" />,
    accentColor: 'indigo',
    imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'activities',
    title: 'Activities & Events',
    subtitle: 'Workshops, seminars, conferences, cultural events, celebrations.',
    defaultCriterion: 'Criterion 3',
    defaultKi: 'KI 3.4',
    defaultMetric: 'Metric 3.4.3',
    count: 86,
    icon: <Calendar className="w-8 h-8 text-emerald-600" />,
    accentColor: 'emerald',
    imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'infrastructure',
    title: 'Infrastructure',
    subtitle: 'Classrooms, labs, library, ICT facilities, campus resources.',
    defaultCriterion: 'Criterion 4',
    defaultKi: 'KI 4.1',
    defaultMetric: 'Metric 4.1.1',
    count: 28,
    icon: <Building2 className="w-8 h-8 text-amber-600" />,
    accentColor: 'amber',
    imageUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'student-support',
    title: 'Student Support',
    subtitle: 'Scholarships, placements, progression, mentoring, grievance.',
    defaultCriterion: 'Criterion 5',
    defaultKi: 'KI 5.1',
    defaultMetric: 'Metric 5.1.1',
    count: 35,
    icon: <Users className="w-8 h-8 text-blue-600" />,
    accentColor: 'blue',
    imageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'curriculum',
    title: 'Curriculum & Teaching',
    subtitle: 'Syllabus, lesson plans, academic calendar, CO-PO mapping.',
    defaultCriterion: 'Criterion 1',
    defaultKi: 'KI 1.1',
    defaultMetric: 'Metric 1.1.1',
    count: 54,
    icon: <BookOpen className="w-8 h-8 text-purple-600" />,
    accentColor: 'purple',
    imageUrl: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'governance',
    title: 'Governance & IQAC',
    subtitle: 'IQAC minutes, AQAR, statutory bodies, best practices.',
    defaultCriterion: 'Criterion 6',
    defaultKi: 'KI 6.5',
    defaultMetric: 'Metric 6.5.1',
    count: 31,
    icon: <ShieldCheck className="w-8 h-8 text-rose-600" />,
    accentColor: 'rose',
    imageUrl: 'https://images.unsplash.com/photo-1577962917302-cd874c4e31d2?auto=format&fit=crop&w=900&q=85',
  },
];

const CRITERIA_OPTIONS = [
  'Criterion 1',
  'Criterion 2',
  'Criterion 3',
  'Criterion 4',
  'Criterion 5',
  'Criterion 6',
  'Criterion 7',
];

const RAF_CRITERIA_LIST = [
  {
    id: 'crit-1',
    criterion: 'Criterion 1',
    title: 'Curricular Aspects',
    kiCount: 4,
    metricCount: 16,
    weightage: 100,
    count: 54,
    defaultKi: 'KI 1.1',
    defaultMetric: 'Metric 1.1.1',
  },
  {
    id: 'crit-2',
    criterion: 'Criterion 2',
    title: 'Teaching-Learning and Evaluation',
    kiCount: 7,
    metricCount: 28,
    weightage: 350,
    count: 68,
    defaultKi: 'KI 2.1',
    defaultMetric: 'Metric 2.1.1',
  },
  {
    id: 'crit-3',
    criterion: 'Criterion 3',
    title: 'Research, Innovations and Extension',
    kiCount: 5,
    metricCount: 26,
    weightage: 120,
    count: 128,
    defaultKi: 'KI 3.3',
    defaultMetric: 'Metric 3.3.1',
  },
  {
    id: 'crit-4',
    criterion: 'Criterion 4',
    title: 'Infrastructure and Learning Resources',
    kiCount: 4,
    metricCount: 18,
    weightage: 100,
    count: 28,
    defaultKi: 'KI 4.1',
    defaultMetric: 'Metric 4.1.1',
  },
  {
    id: 'crit-5',
    criterion: 'Criterion 5',
    title: 'Student Support and Progression',
    kiCount: 4,
    metricCount: 21,
    weightage: 130,
    count: 35,
    defaultKi: 'KI 5.1',
    defaultMetric: 'Metric 5.1.1',
  },
  {
    id: 'crit-6',
    criterion: 'Criterion 6',
    title: 'Governance, Leadership and Management',
    kiCount: 5,
    metricCount: 20,
    weightage: 100,
    count: 31,
    defaultKi: 'KI 6.5',
    defaultMetric: 'Metric 6.5.1',
  },
  {
    id: 'crit-7',
    criterion: 'Criterion 7',
    title: 'Institutional Values and Best Practices',
    kiCount: 3,
    metricCount: 12,
    weightage: 100,
    count: 24,
    defaultKi: 'KI 7.1',
    defaultMetric: 'Metric 7.1.1',
  },
];

interface NaacEvidenceRepositoryProps {
  onNavigateToQuickDrop?: () => void;
}

export const NaacEvidenceRepository: React.FC<NaacEvidenceRepositoryProps> = ({
  onNavigateToQuickDrop,
}) => {
  const cycles: NaacSsrCycle[] = getStoredNaacCycles();
  const latestCycle = cycles.find((c) => c.status === 'Active') || cycles[0];
  const cycleLabel = latestCycle ? latestCycle.cycleNumber : 'Cycle 5';

  const [academicYear, setAcademicYear] = useState('2025-26');
  const [activeView, setActiveView] = useState<'collections' | 'grid' | 'criteria' | 'quick_drop'>('collections');
  const [buckets, setBuckets] = useState<RepositoryBucket[]>(INITIAL_BUCKETS);
  const [dragOverBucketId, setDragOverBucketId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [pendingMapping, setPendingMapping] = useState<PendingMapping | null>(null);
  const [isEditingMapping, setIsEditingMapping] = useState<boolean>(false);
  const [filedDocs, setFiledDocs] = useState<FiledDocument[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeUploadBucketRef = useRef<string>('research');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const getOpenAiKey = (): string => {
    try {
      const stored = localStorage.getItem('naac_openai_api_key');
      if (stored && stored.trim()) return stored.trim();
    } catch {
      // ignore
    }
    return (import.meta as any).env?.VITE_OPENAI_API_KEY || '';
  };

  const analyzeDocumentForBucket = async (file: File, bucketId: string) => {
    const bucket = buckets.find((b) => b.id === bucketId) || buckets[0];
    setIsAnalyzing(true);
    setIsEditingMapping(false);

    const apiKey = getOpenAiKey();
    let criterion = bucket.defaultCriterion;
    let keyIndicator = bucket.defaultKi;
    let metric = bucket.defaultMetric;
    let docNature: 'supporting_doc' | 'ground_proof' = /\.(jpg|jpeg|png|webp|gif)$/i.test(file.name)
      ? 'ground_proof'
      : 'supporting_doc';
    let reasoning = `Mapped to ${bucket.title} (${bucket.defaultCriterion} / ${bucket.defaultMetric}) based on bucket context and filename "${file.name}".`;
    let usedPaidAi = false;
    let matchesBucket = true;
    let recommendedBucketId: string | undefined;
    let recommendedBucketTitle: string | undefined;

    if (apiKey) {
      try {
        const bucketListText = buckets.map((b) => `- ${b.id}: ${b.title} (${b.subtitle})`).join('\n');
        const prompt = `You are a NAAC Accreditation Expert. A user dropped/added a file named "${file.name}" into the "${bucket.title}" bucket (${bucket.subtitle}) for ${cycleLabel} (${academicYear}).
Available buckets:
${bucketListText}

1. Does this document actually belong to "${bucket.title}"? Set "matchesBucket": true or false.
2. If "matchesBucket" is false, set "recommendedBucketId" to the best matching bucket id from the list above.
3. Map this document to the most appropriate NAAC Criterion (e.g. "Criterion 3"), Key Indicator (e.g. "KI 3.3"), Metric (e.g. "Metric 3.3.1"), and docNature ("supporting_doc" or "ground_proof").
Return ONLY valid JSON:
{
  "matchesBucket": true | false,
  "recommendedBucketId": "optional-bucket-id",
  "criterion": "Criterion X",
  "keyIndicator": "KI X.Y",
  "metric": "Metric X.Y.Z",
  "docNature": "supporting_doc" | "ground_proof",
  "reasoning": "1-2 sentence explanation"
}`;
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.2,
            max_tokens: 300,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const raw = data?.choices?.[0]?.message?.content || '';
          const jsonMatch = raw.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            if (parsed.criterion) criterion = parsed.criterion;
            if (parsed.keyIndicator) keyIndicator = parsed.keyIndicator;
            if (parsed.metric) metric = parsed.metric;
            if (parsed.docNature === 'ground_proof' || parsed.docNature === 'supporting_doc') {
              docNature = parsed.docNature;
            }
            if (parsed.reasoning) reasoning = parsed.reasoning;
            if (typeof parsed.matchesBucket === 'boolean') {
              matchesBucket = parsed.matchesBucket;
            }
            if (!matchesBucket && parsed.recommendedBucketId) {
              const rec = buckets.find((b) => b.id === parsed.recommendedBucketId);
              if (rec) {
                recommendedBucketId = rec.id;
                recommendedBucketTitle = rec.title;
              }
            }
            usedPaidAi = true;
          }
        }
      } catch {
        // Fallback to bucket defaults
      }
    }

    setIsAnalyzing(false);
    setPendingMapping({
      file,
      bucketId: bucket.id,
      bucketTitle: bucket.title,
      criterion,
      keyIndicator,
      metric,
      docNature,
      reasoning,
      usedPaidAi,
      matchesBucket,
      recommendedBucketId,
      recommendedBucketTitle,
    });
  };

  const handleDropOnBucket = (e: React.DragEvent, bucketId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverBucketId(null);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      analyzeDocumentForBucket(files[0], bucketId);
    }
  };

  const handleAddDocumentClick = (bucketId: string) => {
    activeUploadBucketRef.current = bucketId;
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      analyzeDocumentForBucket(files[0], activeUploadBucketRef.current);
    }
    e.target.value = '';
  };

  const handleConfirmFileIt = () => {
    if (!pendingMapping) return;
    const sizeKb = Math.max(1, Math.round(pendingMapping.file.size / 1024));
    const newDoc: FiledDocument = {
      id: `repo-${Date.now()}`,
      fileName: pendingMapping.file.name,
      fileSize: `${sizeKb} KB`,
      bucketId: pendingMapping.bucketId,
      bucketTitle: pendingMapping.bucketTitle,
      criterion: pendingMapping.criterion,
      keyIndicator: pendingMapping.keyIndicator,
      metric: pendingMapping.metric,
      docNature: pendingMapping.docNature,
      filedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      cycleLabel,
      academicYear,
    };

    setFiledDocs((prev) => [newDoc, ...prev]);
    setBuckets((prev) =>
      prev.map((b) => (b.id === pendingMapping.bucketId ? { ...b, count: b.count + 1 } : b))
    );
    showToast(`Filed "${pendingMapping.file.name}" into ${pendingMapping.bucketTitle} (${pendingMapping.metric})`);
    setPendingMapping(null);
    setIsEditingMapping(false);
  };

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.xlsx,.csv"
        onChange={handleFileInputChange}
      />

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
        <Home className="w-3.5 h-3.5 text-slate-400" />
        <span>/</span>
        <span>NAAC</span>
        <span>/</span>
        <span className="font-semibold text-slate-800">Evidence Repository</span>
      </div>

      {/* Standard CMS Page Heading Bar (outside card) */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-lg sm:text-xl font-bold text-gray-900 whitespace-nowrap">
            Evidence Repository
          </h1>
          <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-2.5 py-1 shadow-2xs">
            <span className="text-xs font-semibold text-gray-500 whitespace-nowrap">
              Cycle:
            </span>
            <span className="text-xs font-bold text-blue-700 whitespace-nowrap">
              {cycleLabel}
            </span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            AI enabled
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Academic Year */}
          <select
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="2025-26">2025–26</option>
            <option value="2024-25">2024–25</option>
            <option value="2023-24">2023–24</option>
          </select>
        </div>
      </div>

      {/* Repository Views Switcher Card */}
      <div className=" mb-6">
         
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => setActiveView('collections')}
            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-xs font-semibold transition-all ${
              activeView === 'collections'
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <FolderOpen className="w-4 h-4" />
            <span>Collections</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('grid')}
            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-xs font-semibold transition-all ${
              activeView === 'grid'
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Grid</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('criteria')}
            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-xs font-semibold transition-all ${
              activeView === 'criteria'
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <ListChecks className="w-4 h-4" />
            <span>Criteria</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('quick_drop')}
            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-xs font-semibold transition-all ${
              activeView === 'quick_drop'
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            <span>Quick Drop</span>
          </button>
        </div>
      </div>

      {/* Collections / Buckets View */}
      {activeView === 'collections' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#0f2748]">
              Collections – {academicYear} ({cycleLabel})
            </h2>
            <span className="text-xs text-slate-500">
              Drag &amp; drop a document onto any bucket, or click <strong>+ Add Document</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {buckets.map((bucket) => {
              const isDragOver = dragOverBucketId === bucket.id;
              return (
                <div
                  key={bucket.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverBucketId(bucket.id);
                  }}
                  onDragLeave={() => setDragOverBucketId(null)}
                  onDrop={(e) => handleDropOnBucket(e, bucket.id)}
                  className={`bg-white rounded-2xl border transition-all overflow-hidden flex flex-col justify-between ${
                    isDragOver
                      ? 'border-blue-500 border-2 bg-blue-50/40 shadow-md scale-[1.01]'
                      : 'border-slate-200/90 hover:border-blue-300 shadow-sm hover:shadow-md'
                  }`}
                >
                  <div className="p-5 flex flex-col justify-between gap-4 bg-white">
                    <div className="flex items-center gap-3.5">
                      <div className={`p-3.5 rounded-2xl border shrink-0 ${BUCKET_ICON_BG[bucket.accentColor] || 'bg-slate-50 border-slate-100'}`}>
                        {bucket.icon}
                      </div>
                      <h3 className="font-bold text-slate-900 text-base">{bucket.title}</h3>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-1.5">
                        <span className="text-lg font-bold text-[#0f2748]">{bucket.count}</span>
                        <span className="text-xs text-slate-500">Documents</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAddDocumentClick(bucket.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Document</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Criteria View: 7 Criteria Buckets */}
      {activeView === 'criteria' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#0f2748]">
              7 NAAC Criteria Buckets – {academicYear} ({cycleLabel})
            </h2>
            <span className="text-xs text-slate-500">
              Drag &amp; drop a document onto any Criterion bucket, or click <strong>+ Add Document</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {RAF_CRITERIA_LIST.map((crit) => {
              const isDragOver = dragOverBucketId === crit.id;
              const extraCount = filedDocs.filter((d) => d.criterion === crit.criterion).length;
              return (
                <div
                  key={crit.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverBucketId(crit.id);
                  }}
                  onDragLeave={() => setDragOverBucketId(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragOverBucketId(null);
                    const files = e.dataTransfer.files;
                    if (files && files.length > 0) {
                      analyzeDocumentForBucket(files[0], 'research');
                    }
                  }}
                  className={`bg-white rounded-2xl border-2 p-5 transition-all flex flex-col justify-between ${
                    isDragOver
                      ? 'border-blue-500 bg-blue-50/40 shadow-md scale-[1.01]'
                      : 'border-dashed border-slate-200 hover:border-slate-300 shadow-sm'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold">
                        {crit.criterion}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        Weightage: {crit.weightage}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm mb-3">{crit.title}</h3>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <span className="text-lg font-bold text-[#0f2748]">{crit.count + extraCount}</span>
                      <span className="text-xs text-slate-500">Documents</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddDocumentClick('research')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Document</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Grid View: Full 7 RAF Criteria QIF Tree */}
      {activeView === 'grid' && (
        <NaacSsrCycleModule
          mode="ssr"
          initialCycleId={latestCycle?.id || 'cycle-3'}
          initialTab="qif"
          hideCycleHeader={true}
        />
      )}

      {/* Quick Drop View: Inline Quick Evidence Drop */}
      {activeView === 'quick_drop' && (
        <NaacQuickUploadLanding
          cycleId={latestCycle?.id || 'cycle-3'}
          academicYear={academicYear}
          onNavigateToDocumentList={() => setActiveView('grid')}
        />
      )}

      {/* Analyzing Overlay */}
      {isAnalyzing && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full text-center">
            <Sparkles className="w-8 h-8 text-blue-600 mx-auto mb-3 animate-pulse" />
            <h3 className="text-sm font-bold text-[#0f2748]">AI Mapping Document...</h3>
            <p className="text-xs text-slate-500 mt-1">
              Analyzing content and mapping to {cycleLabel} Criteria &amp; Metrics.
            </p>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {pendingMapping && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-[#0f2748]">Confirm AI Criteria Mapping</h3>
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                {pendingMapping.usedPaidAi ? 'OpenAI GPT-4o-mini' : 'Smart Rule Mapping'}
              </span>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <FileText className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">{pendingMapping.file.name}</p>
                  <p className="text-[11px] text-slate-500">
                    Bucket: <span className="font-semibold text-slate-700">{pendingMapping.bucketTitle}</span> · {cycleLabel} ({academicYear})
                  </p>
                </div>
              </div>

              {!pendingMapping.matchesBucket && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-amber-800">
                      Doesn&apos;t match &ldquo;{pendingMapping.bucketTitle}&rdquo;
                    </span>
                    {pendingMapping.recommendedBucketTitle && pendingMapping.recommendedBucketId && (
                      <button
                        type="button"
                        onClick={() =>
                          setPendingMapping({
                            ...pendingMapping,
                            bucketId: pendingMapping.recommendedBucketId!,
                            bucketTitle: pendingMapping.recommendedBucketTitle!,
                            matchesBucket: true,
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        Move to {pendingMapping.recommendedBucketTitle}
                      </button>
                    )}
                  </div>
                  {pendingMapping.recommendedBucketTitle && (
                    <p className="text-xs text-amber-700">
                      Recommended bucket: <span className="font-semibold">{pendingMapping.recommendedBucketTitle}</span>
                    </p>
                  )}
                </div>
              )}

              {!isEditingMapping ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-[10px] uppercase font-semibold text-slate-400 block">Criterion</span>
                      <span className="text-xs font-bold text-[#0f2748]">{pendingMapping.criterion}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-[10px] uppercase font-semibold text-slate-400 block">Key Indicator</span>
                      <span className="text-xs font-bold text-[#0f2748]">{pendingMapping.keyIndicator}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-[10px] uppercase font-semibold text-slate-400 block">Metric</span>
                      <span className="text-xs font-bold text-blue-700">{pendingMapping.metric}</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 text-xs text-slate-700">
                    <span className="font-semibold text-blue-900">AI Reasoning: </span>
                    {pendingMapping.reasoning}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Criterion</label>
                    <select
                      value={pendingMapping.criterion}
                      onChange={(e) =>
                        setPendingMapping({ ...pendingMapping, criterion: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium"
                    >
                      {CRITERIA_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Key Indicator</label>
                      <input
                        type="text"
                        value={pendingMapping.keyIndicator}
                        onChange={(e) =>
                          setPendingMapping({ ...pendingMapping, keyIndicator: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Metric</label>
                      <input
                        type="text"
                        value={pendingMapping.metric}
                        onChange={(e) =>
                          setPendingMapping({ ...pendingMapping, metric: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setPendingMapping(null);
                  setIsEditingMapping(false);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>No / Cancel</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingMapping((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{isEditingMapping ? 'Done Editing' : 'Change'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleConfirmFileIt}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Yes, File It</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
