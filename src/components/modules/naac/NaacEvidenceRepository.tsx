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
  Globe,
  UserCheck,
  Award,
  Search,
  Eye,
  FileCheck2,
  ArrowRight,
  HeartHandshake,
  Leaf,
  MessageSquare,
  ClipboardCheck,
  GraduationCap,
  Megaphone,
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

type DestinationKey = 'naac' | 'website' | 'personal_portfolio' | 'college_portfolio';

const DESTINATION_META: Record<
  DestinationKey,
  { label: string; shortLabel: string; colorClass: string }
> = {
  naac: {
    label: 'NAAC (SSR / AQAR / DVV)',
    shortLabel: 'NAAC',
    colorClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  website: {
    label: 'College Website',
    shortLabel: 'Website',
    colorClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  personal_portfolio: {
    label: 'Personal / Faculty Portfolio',
    shortLabel: 'Personal Portfolio',
    colorClass: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  college_portfolio: {
    label: 'College Portfolio / IQAC',
    shortLabel: 'College Portfolio',
    colorClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
};

interface PendingMapping {
  file: File;
  bucketId: string;
  bucketTitle: string;
  criterion: string;
  keyIndicator: string;
  metric: string;
  docNature: 'supporting_doc' | 'ground_proof';
  destinations: DestinationKey[];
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
  destinations: DestinationKey[];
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
  teal: 'bg-teal-50 border-teal-100',
  green: 'bg-green-50 border-green-100',
  cyan: 'bg-cyan-50 border-cyan-100',
  violet: 'bg-violet-50 border-violet-100',
  orange: 'bg-orange-50 border-orange-100',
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
  {
    id: 'extension',
    title: 'Extension & Outreach',
    subtitle: 'NSS, NCC, Unnat Bharat Abhiyan, village adoption, social outreach.',
    defaultCriterion: 'Criterion 3',
    defaultKi: 'KI 3.6',
    defaultMetric: 'Metric 3.6.1',
    count: 24,
    icon: <HeartHandshake className="w-8 h-8 text-teal-600" />,
    accentColor: 'teal',
    imageUrl: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'best-practices',
    title: 'Values & Best Practices',
    subtitle: 'Green campus, energy/water audits, gender equity, distinctiveness.',
    defaultCriterion: 'Criterion 7',
    defaultKi: 'KI 7.2',
    defaultMetric: 'Metric 7.2.1',
    count: 19,
    icon: <Leaf className="w-8 h-8 text-green-600" />,
    accentColor: 'green',
    imageUrl: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'feedback-atr',
    title: 'Feedback & ATR',
    subtitle: 'Student Satisfaction Survey (SSS), stakeholder feedback & ATR.',
    defaultCriterion: 'Criterion 1',
    defaultKi: 'KI 1.4',
    defaultMetric: 'Metric 1.4.1',
    count: 16,
    icon: <MessageSquare className="w-8 h-8 text-cyan-600" />,
    accentColor: 'cyan',
    imageUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'dvv-readiness',
    title: 'DVV & SSR Readiness',
    subtitle: 'DVV clarifications, geo-tagged proofs, IQAC-verified templates.',
    defaultCriterion: 'Criterion 2',
    defaultKi: 'KI 2.1',
    defaultMetric: 'Metric 2.1.1',
    count: 38,
    icon: <ClipboardCheck className="w-8 h-8 text-violet-600" />,
    accentColor: 'violet',
    imageUrl: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'alumni-progression',
    title: 'Alumni & Progression',
    subtitle: 'Placements, higher studies, competitive exams, alumni association.',
    defaultCriterion: 'Criterion 5',
    defaultKi: 'KI 5.2',
    defaultMetric: 'Metric 5.2.1',
    count: 29,
    icon: <GraduationCap className="w-8 h-8 text-orange-600" />,
    accentColor: 'orange',
    imageUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=900&q=85',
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
  const [aiModel, setAiModel] = useState<'smart_rule' | 'gpt-4o-mini' | 'gpt-4o'>('smart_rule');
  const [activeView, setActiveView] = useState<'collections' | 'grid' | 'criteria' | 'quick_drop'>('collections');
  const [buckets, setBuckets] = useState<RepositoryBucket[]>(INITIAL_BUCKETS);
  const [dragOverBucketId, setDragOverBucketId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [pendingMapping, setPendingMapping] = useState<PendingMapping | null>(null);
  const [isEditingMapping, setIsEditingMapping] = useState<boolean>(false);
  const [filedDocs, setFiledDocs] = useState<FiledDocument[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [selectedBucketId, setSelectedBucketId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [destinationFilter, setDestinationFilter] = useState<'all' | DestinationKey>('all');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeUploadBucketRef = useRef<string>('research');
  const uploadModeRef = useRef<'document' | 'naac_doc'>('document');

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

    if (apiKey && aiModel !== 'smart_rule') {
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
            model: aiModel,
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

    const isNaacDocMode = uploadModeRef.current === 'naac_doc';
    const finalDocNature: 'supporting_doc' | 'ground_proof' = isNaacDocMode
      ? 'ground_proof'
      : docNature;
    const defaultDestinations: DestinationKey[] = isNaacDocMode
      ? ['naac', 'college_portfolio']
      : ['naac', 'website', 'personal_portfolio', 'college_portfolio'];

    setIsAnalyzing(false);
    setPendingMapping({
      file,
      bucketId: bucket.id,
      bucketTitle: bucket.title,
      criterion,
      keyIndicator,
      metric,
      docNature: finalDocNature,
      destinations: defaultDestinations,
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

  const handleAddDocumentClick = (bucketId: string, mode: 'document' | 'naac_doc' = 'document') => {
    activeUploadBucketRef.current = bucketId;
    uploadModeRef.current = mode;
    fileInputRef.current?.click();
  };

  const toggleDocDestination = (docId: string, dest: DestinationKey) => {
    setFiledDocs((prev) =>
      prev.map((doc) => {
        if (doc.id !== docId) return doc;
        const exists = doc.destinations.includes(dest);
        return {
          ...doc,
          destinations: exists
            ? doc.destinations.filter((d) => d !== dest)
            : [...doc.destinations, dest],
        };
      })
    );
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
      destinations: pendingMapping.destinations,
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
          {/* AI Model Selector */}
          <select
            value={aiModel}
            onChange={(e) => setAiModel(e.target.value as 'smart_rule' | 'gpt-4o-mini' | 'gpt-4o')}
            title="Select AI Mapping Model"
            className="px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="smart_rule">Smart Rule (Free)</option>
            <option value="gpt-4o-mini">GPT-4o-mini</option>
            <option value="gpt-4o">GPT-4o</option>
          </select>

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
        <div className="space-y-5">
          {/* Search & Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[#0f2748]">
                Collections – {academicYear} ({cycleLabel})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Drag &amp; drop a file onto any bucket, or choose <strong>+ Add Document</strong> (auto-maps everywhere) vs <strong>+ NAAC Doc</strong> (SSR/DVV proof).
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search buckets or criteria..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {buckets
              .filter((b) => {
                if (!searchQuery.trim()) return true;
                const q = searchQuery.toLowerCase();
                return (
                  b.title.toLowerCase().includes(q) ||
                  b.subtitle.toLowerCase().includes(q) ||
                  b.defaultCriterion.toLowerCase().includes(q) ||
                  b.defaultKi.toLowerCase().includes(q)
                );
              })
              .map((bucket) => {
                const isDragOver = dragOverBucketId === bucket.id;
                const isSelected = selectedBucketId === bucket.id;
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
                        : isSelected
                        ? 'border-blue-500 ring-2 ring-blue-100 shadow-md'
                        : 'border-slate-200/90 hover:border-blue-300 shadow-sm hover:shadow-md'
                    }`}
                  >
                    {/* Main Body: Icon + Text (hover shows expected documents, click opens bucket) */}
                    <button
                      type="button"
                      onClick={() => setSelectedBucketId(isSelected ? null : bucket.id)}
                      title={bucket.subtitle}
                      className="relative group p-4 flex flex-col items-center text-center gap-2.5 flex-1 cursor-pointer w-full"
                    >
                      <div className={`p-3.5 rounded-2xl border flex items-center justify-center ${BUCKET_ICON_BG[bucket.accentColor] || 'bg-slate-50 border-slate-100'}`}>
                        <div className="scale-110">{bucket.icon}</div>
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-900 text-sm leading-tight">
                          {bucket.title}
                        </h3>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {bucket.count} Docs
                        </span>
                      </div>

                      {/* Hover Overlay: Expected Documents */}
                      <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute inset-0 bg-[#0f2748]/95 text-white p-4 flex flex-col items-center justify-center text-center">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-200 mb-1">
                          Documents Needed
                        </span>
                        <p className="text-xs leading-relaxed text-white/95">
                          {bucket.subtitle}
                        </p>
                      </div>
                    </button>

                    {/* Bottom Strip: Upload + View */}
                    <div className="px-3 py-2 bg-slate-50 border-t border-slate-100 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddDocumentClick(bucket.id, 'document')}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <UploadCloud className="w-3.5 h-3.5 shrink-0" />
                        <span>Upload</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedBucketId(isSelected ? null : bucket.id)}
                        className={`flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#0f2748] text-white border-[#0f2748]'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        <span>View</span>
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Selected Bucket Inspector Modal */}
          {selectedBucketId && (() => {
            const activeBucket = buckets.find((b) => b.id === selectedBucketId);
            if (!activeBucket) return null;
            const bucketDocs = filedDocs.filter(
              (d) =>
                d.bucketId === selectedBucketId &&
                (destinationFilter === 'all' || d.destinations.includes(destinationFilter))
            );
            return (
              <div
                onClick={() => setSelectedBucketId(null)}
                className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white rounded-2xl border border-blue-200 shadow-2xl p-5 space-y-4 max-w-3xl w-full max-h-[85vh] overflow-y-auto"
                >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-xl border ${BUCKET_ICON_BG[activeBucket.accentColor] || 'bg-slate-50 border-slate-100'}`}>
                      {activeBucket.icon}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#0f2748]">
                        {activeBucket.title} — Single-Source Document Mapping
                      </h3>
                      <p className="text-xs text-slate-500">
                        Default NAAC Point: {activeBucket.defaultCriterion} &middot; {activeBucket.defaultKi} &middot; {activeBucket.defaultMetric}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedBucketId(null)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {bucketDocs.length === 0 ? (
                  <div className="text-center py-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <p className="text-xs font-semibold text-slate-700">
                      No new uploads in this session for {activeBucket.title} yet.
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Click <strong>+ Add Document</strong> or <strong>+ NAAC Doc</strong> above to upload once and see live multi-destination mapping here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {bucketDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <FileText className="w-5 h-5 text-blue-600 shrink-0" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-xs font-bold text-slate-800 truncate">{doc.fileName}</p>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  doc.docNature === 'ground_proof'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-blue-100 text-blue-800'
                                }`}
                              >
                                {doc.docNature === 'ground_proof' ? 'NAAC Ground Proof' : 'General Document'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500">
                              {doc.criterion} &middot; {doc.metric} &middot; {doc.fileSize} &middot; Uploaded {doc.filedAt}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {(Object.keys(DESTINATION_META) as DestinationKey[]).map((destKey) => {
                            const isMapped = doc.destinations.includes(destKey);
                            const meta = DESTINATION_META[destKey];
                            return (
                              <button
                                key={destKey}
                                type="button"
                                onClick={() => toggleDocDestination(doc.id, destKey)}
                                className={`px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer ${
                                  isMapped
                                    ? meta.colorClass
                                    : 'bg-white text-slate-400 border-slate-200 hover:text-slate-600'
                                }`}
                              >
                                {isMapped ? '✓ ' : '+ '}
                                {meta.shortLabel}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                </div>
              </div>
            );
          })()}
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

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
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
