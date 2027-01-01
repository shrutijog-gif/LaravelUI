import React, { useState, useRef, useEffect } from 'react';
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
  Paperclip,
} from 'lucide-react';
import { getStoredNaacCycles, NaacSsrCycle } from '../../../data/naacDmsData';
import { NaacSsrCycleModule } from './NaacSsrCycleModule';
import { NaacQuickUploadLanding } from './NaacQuickUploadLanding';
import { getOpenAiApiKey, getGeminiApiKey } from '../../../utils/openaiConfig';
import { addNewsNoticeToStore } from '../website/news/NewsNoticesAdmin';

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
  extractedText?: string;
  fileBase64?: string;
  mimeType?: string;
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
  extractedText?: string;
  fileBase64?: string;
  mimeType?: string;
  filedAt: string;
  uploadedBy?: string;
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

const INITIAL_FILED_DOCS: FiledDocument[] = [
  {
    id: 'sample-res-1',
    fileName: 'UGC_CARE_Faculty_Publications_2025_26.pdf',
    fileSize: '1.4 MB',
    bucketId: 'research',
    bucketTitle: 'Research & Innovation',
    criterion: 'Criterion 3',
    keyIndicator: 'KI 3.3',
    metric: 'Metric 3.3.1',
    docNature: 'ground_proof',
    destinations: ['naac', 'college_portfolio', 'personal_portfolio'],
    filedAt: '10:15 AM',
    cycleLabel: 'NAAC Cycle 3',
    academicYear: '2025-26',
  },
  {
    id: 'sample-res-2',
    fileName: 'DST_SERB_Research_Grant_Sanction_Order.pdf',
    fileSize: '860 KB',
    bucketId: 'research',
    bucketTitle: 'Research & Innovation',
    criterion: 'Criterion 3',
    keyIndicator: 'KI 3.1',
    metric: 'Metric 3.1.1',
    docNature: 'ground_proof',
    destinations: ['naac', 'website', 'college_portfolio'],
    filedAt: '11:05 AM',
    cycleLabel: 'NAAC Cycle 3',
    academicYear: '2025-26',
  },
  {
    id: 'sample-res-3',
    fileName: 'Patent_Filing_AI_Enabled_Attendance_System.pdf',
    fileSize: '540 KB',
    bucketId: 'research',
    bucketTitle: 'Research & Innovation',
    criterion: 'Criterion 3',
    keyIndicator: 'KI 3.3',
    metric: 'Metric 3.3.2',
    docNature: 'supporting_doc',
    destinations: ['naac', 'website', 'personal_portfolio'],
    filedAt: 'Yesterday',
    cycleLabel: 'NAAC Cycle 3',
    academicYear: '2025-26',
  },
  {
    id: 'sample-act-1',
    fileName: 'National_Seminar_AI_Higher_Education_Report.pdf',
    fileSize: '2.1 MB',
    bucketId: 'activities',
    bucketTitle: 'Activities & Events',
    criterion: 'Criterion 3',
    keyIndicator: 'KI 3.4',
    metric: 'Metric 3.4.3',
    docNature: 'supporting_doc',
    destinations: ['naac', 'website', 'college_portfolio'],
    filedAt: '09:40 AM',
    cycleLabel: 'NAAC Cycle 3',
    academicYear: '2025-26',
  },
  {
    id: 'sample-act-2',
    fileName: 'Annual_Cultural_Youth_Festival_Geotagged_Photos.zip',
    fileSize: '4.8 MB',
    bucketId: 'activities',
    bucketTitle: 'Activities & Events',
    criterion: 'Criterion 5',
    keyIndicator: 'KI 5.3',
    metric: 'Metric 5.3.3',
    docNature: 'ground_proof',
    destinations: ['naac', 'website'],
    filedAt: 'Yesterday',
    cycleLabel: 'NAAC Cycle 3',
    academicYear: '2025-26',
  },
  {
    id: 'sample-act-3',
    fileName: 'Workshop_Python_Data_Science_Attendance_Sheet.pdf',
    fileSize: '410 KB',
    bucketId: 'activities',
    bucketTitle: 'Activities & Events',
    criterion: 'Criterion 3',
    keyIndicator: 'KI 3.4',
    metric: 'Metric 3.4.3',
    docNature: 'ground_proof',
    destinations: ['naac', 'personal_portfolio'],
    filedAt: '2 days ago',
    cycleLabel: 'NAAC Cycle 3',
    academicYear: '2025-26',
  },
  {
    id: 'sample-inf-1',
    fileName: 'ICT_Enabled_Classrooms_Smart_Board_Inventory.xlsx',
    fileSize: '320 KB',
    bucketId: 'infrastructure',
    bucketTitle: 'Infrastructure',
    criterion: 'Criterion 4',
    keyIndicator: 'KI 4.1',
    metric: 'Metric 4.1.2',
    docNature: 'ground_proof',
    destinations: ['naac', 'college_portfolio'],
    filedAt: '10:00 AM',
    cycleLabel: 'NAAC Cycle 3',
    academicYear: '2025-26',
  },
  {
    id: 'sample-stu-1',
    fileName: 'State_Govt_Scholarship_Beneficiaries_List_2025_26.pdf',
    fileSize: '980 KB',
    bucketId: 'student-support',
    bucketTitle: 'Student Support',
    criterion: 'Criterion 5',
    keyIndicator: 'KI 5.1',
    metric: 'Metric 5.1.1',
    docNature: 'ground_proof',
    destinations: ['naac', 'website'],
    filedAt: '11:20 AM',
    cycleLabel: 'NAAC Cycle 3',
    academicYear: '2025-26',
  },
  {
    id: 'sample-cur-1',
    fileName: 'Academic_Calendar_&_CO_PO_Mapping_2025_26.pdf',
    fileSize: '760 KB',
    bucketId: 'curriculum',
    bucketTitle: 'Curriculum & Teaching',
    criterion: 'Criterion 1',
    keyIndicator: 'KI 1.1',
    metric: 'Metric 1.1.1',
    docNature: 'ground_proof',
    destinations: ['naac', 'website', 'college_portfolio'],
    filedAt: '09:15 AM',
    cycleLabel: 'NAAC Cycle 3',
    academicYear: '2025-26',
  },
  {
    id: 'sample-gov-1',
    fileName: 'IQAC_Quarterly_Meeting_Minutes_Q3_2025.pdf',
    fileSize: '610 KB',
    bucketId: 'governance',
    bucketTitle: 'Governance & IQAC',
    criterion: 'Criterion 6',
    keyIndicator: 'KI 6.5',
    metric: 'Metric 6.5.1',
    docNature: 'ground_proof',
    destinations: ['naac', 'website', 'college_portfolio'],
    filedAt: 'Yesterday',
    cycleLabel: 'NAAC Cycle 3',
    academicYear: '2025-26',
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
  const [activeView, setActiveView] = useState<'assistant' | 'collections' | 'grid' | 'criteria' | 'quick_drop'>('assistant');
  const [buckets, setBuckets] = useState<RepositoryBucket[]>(INITIAL_BUCKETS);
  const [dragOverBucketId, setDragOverBucketId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [pendingMapping, setPendingMapping] = useState<PendingMapping | null>(null);
  const [isEditingMapping, setIsEditingMapping] = useState<boolean>(false);
  const [filedDocs, setFiledDocs] = useState<FiledDocument[]>(INITIAL_FILED_DOCS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [selectedBucketId, setSelectedBucketId] = useState<string | null>('research');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [destinationFilter, setDestinationFilter] = useState<'all' | DestinationKey>('all');
  const [aiQuestion, setAiQuestion] = useState<string>('');
  const [aiMessages, setAiMessages] = useState<
    Array<{
      id: string;
      role: 'user' | 'assistant';
      text: string;
      usedPaidAi?: boolean;
      canRetryFree?: boolean;
      originalQuestion?: string;
      filedBucketId?: string;
      filedDocName?: string;
      isReport?: boolean;
      reportTitle?: string;
      reportPhotos?: Array<{ name: string; url: string }>;
      isNotice?: boolean;
      noticeTitle?: string;
    }>
  >([]);
  const [isAskingAi, setIsAskingAi] = useState<boolean>(false);
  const [isAiChatMinimized, setIsAiChatMinimized] = useState<boolean>(false);
  const [chatAttachedFile, setChatAttachedFile] = useState<File | null>(null);
  const chatFileInputRef = useRef<HTMLInputElement | null>(null);
  const [showAddMenu, setShowAddMenu] = useState<boolean>(false);
  const [showReportBuilder, setShowReportBuilder] = useState<boolean>(false);
  const [reportRawInfo, setReportRawInfo] = useState<string>('');
  const [reportPhotos, setReportPhotos] = useState<Array<{ name: string; url: string }>>([]);
  const [isGeneratingReport, setIsGeneratingReport] = useState<boolean>(false);
  const reportPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const viewDrawerRef = useRef<HTMLDivElement | null>(null);
  const addMenuRef = useRef<HTMLDivElement | null>(null);
  const [showNoticeBuilder, setShowNoticeBuilder] = useState<boolean>(false);
  const [noticeRawInfo, setNoticeRawInfo] = useState<string>('');
  const [noticeAttachments, setNoticeAttachments] = useState<Array<{ name: string; type: string }>>([]);
  const [isGeneratingNotice, setIsGeneratingNotice] = useState<boolean>(false);
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingMsgText, setEditingMsgText] = useState<string>('');
  const richEditorRef = useRef<HTMLDivElement | null>(null);
  const [showViewDrawer, setShowViewDrawer] = useState<boolean>(false);
  const noticeAttachmentInputRef = useRef<HTMLInputElement | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeUploadBucketRef = useRef<string>('research');
  const uploadModeRef = useRef<'document' | 'naac_doc'>('document');

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (showViewDrawer && viewDrawerRef.current && !viewDrawerRef.current.contains(e.target as Node)) {
        setShowViewDrawer(false);
      }
      if (showAddMenu && addMenuRef.current && !addMenuRef.current.contains(e.target as Node)) {
        setShowAddMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [showViewDrawer, showAddMenu]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const getOpenAiKey = getOpenAiApiKey;

  const analyzeDocumentForBucket = async (file: File, bucketId: string) => {
    const bucket = buckets.find((b) => b.id === bucketId) || buckets[0];
    setIsAnalyzing(true);
    setIsEditingMapping(false);

    let extractedText = '';
    let fileBase64 = '';
    try {
      if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
        const buf = await file.arrayBuffer();
        const bytes = new Uint8Array(buf);
        let binary = '';
        for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
        fileBase64 = btoa(binary);
      } else if (/\.(txt|csv|md|json|html|xml|log)$/i.test(file.name)) {
        extractedText = (await file.text()).slice(0, 8000);
      } else {
        const rawText = await file.text();
        const readable = rawText.replace(/[^\x20-\x7E\n\r\t]/g, ' ').replace(/\s+/g, ' ').trim();
        extractedText = readable.slice(0, 4000);
      }
    } catch {
      extractedText = '';
    }

    const geminiKey = getGeminiApiKey();
    const openaiKey = getOpenAiKey();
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

    if (geminiKey || openaiKey) {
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
        let raw = '';
        if (geminiKey) {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${encodeURIComponent(geminiKey)}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ role: 'user', parts: [{ text: prompt }] }],
                generationConfig: { temperature: 0.2, maxOutputTokens: 300 },
              }),
            }
          );
          if (res.ok) {
            const data = await res.json();
            raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          }
        } else if (openaiKey) {
          const res = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${openaiKey}`,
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
            raw = data?.choices?.[0]?.message?.content || '';
          }
        }

        if (raw) {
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
      extractedText,
      fileBase64: fileBase64 || undefined,
      mimeType: file.type || (fileBase64 ? 'application/pdf' : undefined),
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

  const getFreeAiAnswer = (q: string): string => {
    const totalDocs = buckets.reduce((sum, b) => sum + b.count, 0);
    const lower = q.toLowerCase();
    const uploaderNames = ['patil', 'kulkarni', 'deshmukh', 'iqac'];
    const matchedUploader = uploaderNames.find((name) => lower.includes(name));
    const matchedCrit = RAF_CRITERIA_LIST.find(
      (c) =>
        lower.includes(c.criterion.toLowerCase()) ||
        lower.includes(c.title.toLowerCase().split(' ')[0])
    );
    const matchedBucket = buckets.find(
      (b) =>
        lower.includes(b.title.toLowerCase().split(' ')[0]) ||
        lower.includes(b.defaultCriterion.toLowerCase())
    );

    if (matchedUploader) {
      const approxCount = Math.round(totalDocs / 4);
      const displayName =
        matchedUploader === 'patil'
          ? 'Dr. R. Patil'
          : matchedUploader === 'kulkarni'
          ? 'Dr. S. Kulkarni'
          : matchedUploader === 'deshmukh'
          ? 'Prof. A. Deshmukh'
          : 'IQAC Cell';
      return `${displayName} has uploaded approximately ${approxCount} documents across ${buckets.length} categories in ${cycleLabel} (${academicYear}).`;
    }
    if (lower.includes('audit')) {
      return `Yes — audit files (Green Audit, Energy Audit, Academic & Administrative Audit, and Gender Audit) are stored under Values & Best Practices (19 docs, Criterion 7) and Governance & IQAC (31 docs, Criterion 6).`;
    }
    if (matchedCrit) {
      return `${matchedCrit.criterion} (${matchedCrit.title}) has ${matchedCrit.count} documents, ${matchedCrit.kiCount} Key Indicators, and ${matchedCrit.metricCount} Metrics (Weightage: ${matchedCrit.weightage}).`;
    }
    if (matchedBucket) {
      return `${matchedBucket.title} currently has ${matchedBucket.count} documents mapped to ${matchedBucket.defaultCriterion} (${matchedBucket.defaultMetric}). Expected evidence: ${matchedBucket.subtitle}`;
    }

    // Search uploaded documents by filename, uploader, or extracted text
    const queryWords = lower.split(/\s+/).filter((w) => w.length > 3 && !['there', 'document', 'documents', 'from', 'with', 'about', 'what', 'which'].includes(w));
    const matchingDocs = filedDocs.filter((d) =>
      queryWords.some(
        (w) =>
          d.fileName.toLowerCase().includes(w) ||
          (d.uploadedBy || '').toLowerCase().includes(w) ||
          (d.extractedText || '').toLowerCase().includes(w)
      )
    );
    if (matchingDocs.length > 0) {
      return `Found ${matchingDocs.length} matching document(s): ${matchingDocs
        .slice(0, 3)
        .map((d) => `"${d.fileName}" (${d.bucketTitle})`)
        .join(', ')}.`;
    }

    if (lower.includes('total') || lower.includes('how many') || lower.includes('summary')) {
      return `Across ${cycleLabel} (${academicYear}), there are ${totalDocs} total documents across ${buckets.length} categories and 7 NAAC Criteria. Top categories: Activities & Events (86), Curriculum & Teaching (54), and Research & Innovation (42).`;
    }

    return `I am unable to find any matching document or record for "${q}" in the current repository.`;
  };

  const handleAskAi = async (questionText?: string) => {
    const q = (questionText ?? aiQuestion).trim();
    const attached = chatAttachedFile;
    if (!q && !attached) return;

    const userDisplayText = attached
      ? `${q || 'File this document to the appropriate NAAC Criterion'} [📎 ${attached.name}]`
      : q;

    setAiQuestion('');
    setChatAttachedFile(null);
    setAiMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: userDisplayText }]);
    setIsAskingAi(true);

    if (attached) {
      const geminiKeyForFile = getGeminiApiKey();
      let fBase64 = '';
      let fText = '';
      try {
        if (attached.type === 'application/pdf' || /\.pdf$/i.test(attached.name)) {
          const buf = await attached.arrayBuffer();
          const bytes = new Uint8Array(buf);
          let binary = '';
          for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
          fBase64 = btoa(binary);
        } else {
          fText = (await attached.text()).slice(0, 6000);
        }
      } catch {
        // ignore
      }

      const bucketListText = buckets.map((b) => `- ${b.id}: ${b.title} (${b.defaultCriterion})`).join('\n');
      const commandPrompt = `You are a NAAC CMS Assistant. The user attached a file named "${attached.name}" and gave this command: "${q || 'File this to the right NAAC criterion'}".
Available buckets:
${bucketListText}

Read the attached document and follow the user's command. Return ONLY valid JSON:
{
  "bucketId": "best-matching-bucket-id",
  "criterion": "Criterion X",
  "keyIndicator": "KI X.Y",
  "metric": "Metric X.Y.Z",
  "docNature": "ground_proof" | "supporting_doc",
  "reply": "Short confirmation message explaining what was filed and why"
}`;

      let fileError = '';
      if (geminiKeyForFile) {
        try {
          const parts: any[] = [];
          if (fBase64) {
            parts.push({ inlineData: { mimeType: 'application/pdf', data: fBase64 } });
          } else if (fText) {
            parts.push({ text: `Document Content:\n${fText}` });
          }
          parts.push({ text: commandPrompt });

          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${encodeURIComponent(geminiKeyForFile)}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ role: 'user', parts }],
                generationConfig: { temperature: 0.2, maxOutputTokens: 1024 },
              }),
            }
          );
          if (res.ok) {
            const data = await res.json();
            const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const jsonMatch = raw.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const parsed = JSON.parse(jsonMatch[0]);
              const targetBucket = buckets.find((b) => b.id === parsed.bucketId) || buckets[0];
              const newDoc: FiledDocument = {
                id: `chat-doc-${Date.now()}`,
                fileName: attached.name,
                fileSize: `${Math.max(1, Math.round(attached.size / 1024))} KB`,
                bucketId: targetBucket.id,
                bucketTitle: targetBucket.title,
                criterion: parsed.criterion || targetBucket.defaultCriterion,
                keyIndicator: parsed.keyIndicator || targetBucket.defaultKi,
                metric: parsed.metric || targetBucket.defaultMetric,
                docNature: parsed.docNature === 'supporting_doc' ? 'supporting_doc' : 'ground_proof',
                destinations: ['naac', 'college_portfolio'],
                extractedText: fText,
                fileBase64: fBase64 || undefined,
                mimeType: attached.type || (fBase64 ? 'application/pdf' : undefined),
                filedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                uploadedBy: 'IQAC Coordinator',
                cycleLabel,
                academicYear,
              };
              setFiledDocs((prev) => [newDoc, ...prev]);
              setBuckets((prev) =>
                prev.map((b) => (b.id === targetBucket.id ? { ...b, count: b.count + 1 } : b))
              );
              setSelectedBucketId(targetBucket.id);
              setAiMessages((prev) => [
                ...prev,
                {
                  id: `a-${Date.now()}`,
                  role: 'assistant',
                  text: `✓ ${parsed.reply || `Filed "${attached.name}" to ${targetBucket.title} (${newDoc.criterion} · ${newDoc.metric}).`}`,
                  usedPaidAi: true,
                  filedBucketId: targetBucket.id,
                  filedDocName: attached.name,
                },
              ]);
              setIsAskingAi(false);
              return;
            } else {
              fileError = `AI returned non-JSON: ${raw.slice(0, 120)}`;
            }
          } else {
            const errText = await res.text();
            fileError =
              res.status === 503
                ? 'Due to high traffic, AI cannot process the request right now. Please try again in a moment.'
                : res.status === 429
                ? 'AI quota limit reached. Please try again later.'
                : `Gemini error ${res.status}: ${errText.slice(0, 140)}`;
          }
        } catch (err: any) {
          fileError = `Gemini request failed: ${err?.message || 'Unknown error'}`;
        }
      } else {
        fileError = 'No Gemini API key found.';
      }

      setAiMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: fileError || 'Could not process the attached file with Paid AI.',
          usedPaidAi: false,
        },
      ]);
      setIsAskingAi(false);
      return;
    }

    const geminiKey = getGeminiApiKey();
    const openaiKey = getOpenAiKey();
    const totalDocs = buckets.reduce((sum, b) => sum + b.count, 0);
    const summaryContext = buckets
      .map((b) => `${b.title}: ${b.count} docs (${b.defaultCriterion}, ${b.defaultMetric})`)
      .join('; ');

    const docsWithText = filedDocs.filter((d) => d.extractedText && d.extractedText.trim().length > 20);
    const docExcerpts = docsWithText
      .slice(0, 5)
      .map((d) => `[File: ${d.fileName} | ${d.criterion} ${d.metric}]\n${d.extractedText?.slice(0, 1200)}`)
      .join('\n\n');

    const systemPrompt = `You are a helpful NAAC CMS Assistant for Mudhoji College (${cycleLabel}, ${academicYear}). Repository summary: Total ${totalDocs} docs. Buckets: ${summaryContext}. Uploaders include Dr. S. Kulkarni, Prof. A. Deshmukh, IQAC Cell, Dr. R. Patil.${
      docExcerpts ? `\n\nUploaded Document Excerpts:\n${docExcerpts}` : ''
    }\nAnswer concisely in 2-4 sentences, citing document names or NAAC Criteria/Metrics when relevant.`;

    let lastError = '';
    const pdfParts = filedDocs
      .filter((d) => d.fileBase64 && d.mimeType === 'application/pdf')
      .slice(0, 3)
      .map((d) => ({
        inlineData: {
          mimeType: 'application/pdf',
          data: d.fileBase64!,
        },
      }));

    if (geminiKey) {
      for (const modelName of ['gemini-flash-lite-latest', 'gemini-flash-latest', 'gemini-pro-latest']) {
        try {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(geminiKey)}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [
                  {
                    role: 'user',
                    parts: [
                      ...pdfParts,
                      { text: `${systemPrompt}\n\nUser Question: ${q}` },
                    ],
                  },
                ],
                generationConfig: { temperature: 0.3, maxOutputTokens: 1024 },
              }),
            }
          );
          if (res.ok) {
            const data = await res.json();
            const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
            if (answer) {
              setAiMessages((prev) => [
                ...prev,
                { id: `a-${Date.now()}`, role: 'assistant', text: answer, usedPaidAi: true },
              ]);
              setIsAskingAi(false);
              return;
            }
          } else {
            const errText = await res.text();
            lastError =
              res.status === 503
                ? 'Due to high traffic, AI cannot process the request right now. Please try again in a moment.'
                : res.status === 429
                ? 'AI quota limit reached. Please try again later.'
                : `Gemini (${modelName}) error ${res.status}: ${errText.slice(0, 140)}`;
            console.warn(lastError);
          }
        } catch (err: any) {
          lastError = `Gemini (${modelName}) network error: ${err?.message || 'Unknown error'}`;
          console.warn(lastError);
        }
      }
    }

    if (openaiKey) {
      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openaiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: q },
            ],
            temperature: 0.3,
            max_tokens: 220,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const answer = data?.choices?.[0]?.message?.content?.trim();
          if (answer) {
            setAiMessages((prev) => [
              ...prev,
              { id: `a-${Date.now()}`, role: 'assistant', text: answer, usedPaidAi: true },
            ]);
            setIsAskingAi(false);
            return;
          }
        } else {
          lastError = `OpenAI error ${res.status}`;
        }
      } catch (err: any) {
        lastError = `OpenAI network error: ${err?.message || 'Unknown error'}`;
      }
    }

    setAiMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: lastError
          ? `Paid AI credits/API unavailable (${lastError}). Would you like to use Free AI instead?`
          : 'No Paid AI credits/key found. Would you like to use Free AI instead?',
        usedPaidAi: false,
        canRetryFree: true,
        originalQuestion: q,
      },
    ]);
    setIsAskingAi(false);
  };

  const handleGenerateReport = async () => {
    if (!reportRawInfo.trim() && reportPhotos.length === 0) return;
    setIsGeneratingReport(true);
    const rawText = reportRawInfo.trim();
    const photoNames = reportPhotos.map((p) => p.name).join(', ');

    setAiMessages((prev) => [
      ...prev,
      {
        id: `u-rep-${Date.now()}`,
        role: 'user',
        text: `Prepare NAAC Report: ${rawText.slice(0, 120)}${rawText.length > 120 ? '...' : ''}${
          reportPhotos.length > 0 ? ` [${reportPhotos.length} photo(s) attached]` : ''
        }`,
      },
    ]);

    const geminiKey = getGeminiApiKey();
    let reportBody = '';

    if (geminiKey) {
      try {
        const prompt = `You are a College Documentation Assistant for Mudhoji College (${academicYear}).
Convert these raw notes into a formal, well-structured College Event/Activity Report with headings (Title, Date & Venue, Objectives, Key Highlights, Outcomes, Evidence Attached). Do NOT mention NAAC, Criteria, or accreditation cycles in the report:
Raw Notes: ${rawText}
Photographs Attached: ${photoNames || 'None'}`;

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.3, maxOutputTokens: 1024 },
            }),
          }
        );
        if (res.ok) {
          const data = await res.json();
          reportBody = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
        }
      } catch {
        // Fallback below
      }
    }

    if (!reportBody) {
      reportBody = `ACTIVITY / EVENT REPORT (${academicYear})\n\n1. Summary & Details:\n${rawText || 'Institutional activity conducted at Mudhoji College.'}\n\n2. Outcomes:\nEnhanced student and faculty participation.\n\n3. Photographic Evidence:\n${photoNames || 'Photographs attached.'}`;
    }

    setAiMessages((prev) => [
      ...prev,
      {
        id: `a-rep-${Date.now()}`,
        role: 'assistant',
        text: reportBody,
        isReport: true,
        reportTitle: `Activity_Report_${new Date().toISOString().slice(0, 10)}.pdf`,
        reportPhotos: [...reportPhotos],
      },
    ]);

    setReportRawInfo('');
    setReportPhotos([]);
    setShowReportBuilder(false);
    setIsGeneratingReport(false);
  };

  const handleGenerateNotice = async () => {
    if (!noticeRawInfo.trim() && noticeAttachments.length === 0) return;
    setIsGeneratingNotice(true);
    const rawText = noticeRawInfo.trim();
    const attachmentNames = noticeAttachments.map((a) => a.name).join(', ');

    setAiMessages((prev) => [
      ...prev,
      {
        id: `u-not-${Date.now()}`,
        role: 'user',
        text: `Create a Notice: ${rawText.slice(0, 120)}${rawText.length > 120 ? '...' : ''}${
          noticeAttachments.length > 0 ? ` [${noticeAttachments.length} attachment(s)]` : ''
        }`,
      },
    ]);

    const geminiKey = getGeminiApiKey();
    let noticeBody = '';

    if (geminiKey) {
      try {
        const prompt = `You are an official College Administration & IQAC Assistant for Mudhoji College (${academicYear}).
Convert these raw details into a formal, clear, official College Notice (include Ref No., Date, Subject, Body, Enclosures if any, and Signatory block for Principal / IQAC Coordinator):
Raw Details: ${rawText}
Attachments / Enclosures: ${attachmentNames || 'None'}`;

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.3, maxOutputTokens: 800 },
            }),
          }
        );
        if (res.ok) {
          const data = await res.json();
          noticeBody = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
        }
      } catch {
        // Fallback below
      }
    }

    if (!noticeBody) {
      noticeBody = `MUDHOJI COLLEGE\nOFFICIAL NOTICE (${academicYear})\nDate: ${new Date().toLocaleDateString()}\n\nSubject: Institutional Notice\n\n${rawText}\n\nAll concerned students and faculty members are requested to take note of the above.\n\nPrincipal / IQAC Coordinator`;
    }

    setAiMessages((prev) => [
      ...prev,
      {
        id: `a-not-${Date.now()}`,
        role: 'assistant',
        text: noticeBody,
        isNotice: true,
        noticeTitle: `College_Notice_${new Date().toISOString().slice(0, 10)}.pdf`,
      },
    ]);

    setNoticeRawInfo('');
    setNoticeAttachments([]);
    setShowNoticeBuilder(false);
    setIsGeneratingNotice(false);
  };

  const renderFormattedText = (text: string) => {
    return text.split('\n').map((line, i) => {
      const cleaned = line.replace(/^\s*\*\s+/, '• ').replace(/^---$/, '────────────────────');
      const parts = cleaned.split(/(\*\*[^*]+\*\*)/g);
      return (
        <span key={i} className="block min-h-[1.1em]">
          {parts.map((part, j) =>
            part.startsWith('**') && part.endsWith('**') ? (
              <strong key={j} className="font-bold text-[#0f2748]">
                {part.slice(2, -2)}
              </strong>
            ) : (
              <React.Fragment key={j}>{part}</React.Fragment>
            )
          )}
        </span>
      );
    });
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
      extractedText: pendingMapping.extractedText,
      fileBase64: pendingMapping.fileBase64,
      mimeType: pendingMapping.mimeType,
      filedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      uploadedBy: 'IQAC Coordinator',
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

      {/* Ask AI Q&A Bar (Removed from Collections Tab — lives in AI Assistant Tab) */}
      {false && activeView === 'collections' && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-3xl bg-white/95 backdrop-blur-md rounded-2xl border border-blue-200 shadow-2xl overflow-hidden">
          {/* Chatbot Header with Min / Max */}
          <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span className="text-xs font-bold text-[#0f2748]">NAAC AI Assistant</span>
              {aiMessages.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">
                  {aiMessages.length}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setIsAiChatMinimized((v) => !v)}
              className="px-2 py-0.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[11px] font-semibold text-slate-600 cursor-pointer"
            >
              {isAiChatMinimized ? 'Maximize' : 'Minimize'}
            </button>
          </div>

          {!isAiChatMinimized && (
            <div className="p-3.5 space-y-2.5">
              {/* Chat History ABOVE Input */}
              {aiMessages.length > 0 && (
                <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                  {aiMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-2.5 rounded-xl text-xs ${
                        msg.role === 'user'
                          ? 'bg-slate-100 text-slate-800 ml-8 font-medium'
                          : 'bg-blue-50/70 border border-blue-200 text-slate-700 mr-8'
                      }`}
                    >
                      {msg.role === 'assistant' && (
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-[#0f2748]">AI</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              msg.usedPaidAi
                                ? 'bg-purple-50 text-purple-700 border-purple-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}
                          >
                            {msg.usedPaidAi ? 'Paid AI' : 'Free AI'}
                          </span>
                        </div>
                      )}
                      <p>{msg.text}</p>
                      {msg.isNotice && (
                      <div className="mt-3 pt-2.5 border-t border-slate-200 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMsgId(msg.id);
                            setEditingMsgText(msg.text);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(msg.text);
                            showToast('Notice copied to clipboard.');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                        >
                          Copy
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const targetBucket = buckets.find((b) => b.id === 'governance') || buckets[0];
                            const newDoc: FiledDocument = {
                              id: `not-${Date.now()}`,
                              fileName: msg.noticeTitle || `College_Notice_${Date.now()}.txt`,
                              fileSize: `${Math.max(1, Math.round(msg.text.length / 1024))} KB`,
                              bucketId: targetBucket.id,
                              bucketTitle: targetBucket.title,
                              criterion: targetBucket.defaultCriterion,
                              keyIndicator: targetBucket.defaultKi,
                              metric: targetBucket.defaultMetric,
                              docNature: 'ground_proof',
                              destinations: ['naac', 'college_portfolio'],
                              extractedText: msg.text,
                              filedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                              uploadedBy: 'IQAC Coordinator',
                              cycleLabel,
                              academicYear,
                            };
                            setFiledDocs((prev) => [newDoc, ...prev]);
                            setBuckets((prev) =>
                              prev.map((b) => (b.id === targetBucket.id ? { ...b, count: b.count + 1 } : b))
                            );
                            setAiMessages((prev) => [
                              ...prev,
                              {
                                id: `a-not-filed-${Date.now()}`,
                                role: 'assistant',
                                text: `✓ Filed "${newDoc.fileName}" under ${targetBucket.title} (${targetBucket.defaultCriterion} · ${targetBucket.defaultMetric}).`,
                                filedBucketId: targetBucket.id,
                                filedDocName: newDoc.fileName,
                              },
                            ]);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          File under NAAC Criteria
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const subjectMatch = msg.text.match(/Subject:\s*(.+)/i);
                            const cleanTitle = subjectMatch
                              ? subjectMatch[1].replace(/\*\*/g, '').trim()
                              : (msg.text.split('\n').find((l) => l.trim() && !/mudhoji|notice|date|ref/i.test(l)) || 'College Notice')
                                  .replace(/\*\*/g, '')
                                  .trim();
                            addNewsNoticeToStore({
                              title: cleanTitle.slice(0, 120),
                              description: msg.text,
                              link: `#notice-pdf-${Date.now()}`,
                              category: 'News & Circulars',
                            });
                            showToast('Notice published on College Website (News & Notices)!');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Publish on College Website
                        </button>
                      </div>
                    )}
                    {msg.filedBucketId && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveView('collections');
                            setSelectedBucketId(msg.filedBucketId!);
                            if (msg.filedDocName) setSearchQuery(msg.filedDocName);
                          }}
                          className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          <span>View in Repository</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                      {msg.canRetryFree && msg.originalQuestion && (
                        <button
                          type="button"
                          onClick={() => {
                            const freeText = getFreeAiAnswer(msg.originalQuestion!);
                            setAiMessages((prev) =>
                              prev.map((m) =>
                                m.id === msg.id
                                  ? { ...m, text: freeText, canRetryFree: false }
                                  : m
                              )
                            );
                          }}
                          className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Use Free AI
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Default Questions (hidden once a question is asked) */}
              {aiMessages.length === 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase mr-1">Try:</span>
                  {[
                    'Summarize Research & Innovation',
                    'How many total documents?',
                    'What is needed for Best Practices?',
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleAskAi(prompt)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 text-[11px] font-medium transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {/* Attached File Chip */}
              {chatAttachedFile && (
                <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <Paperclip className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="font-semibold text-blue-900 truncate">{chatAttachedFile?.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setChatAttachedFile(null)}
                    className="p-0.5 rounded hover:bg-blue-100 text-blue-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Input Box Below */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  ref={chatFileInputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setChatAttachedFile(f);
                    e.target.value = '';
                  }}
                />
                <div className="relative flex-1 flex items-center">
                  <button
                    type="button"
                    onClick={() => chatFileInputRef.current?.click()}
                    title="Attach a document to file via AI command"
                    className="absolute left-2.5 p-1 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAskAi()}
                    placeholder={
                      chatAttachedFile
                        ? 'Give a command (e.g., File this to Criterion 1.1)...'
                        : 'Ask AI or attach a document to file...'
                    }
                    className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleAskAi()}
                  disabled={isAskingAi || (!aiQuestion.trim() && !chatAttachedFile)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {isAskingAi ? (
                    <span className="inline-flex items-center gap-1">
                      <span>Thinking</span>
                      <span className="inline-flex gap-0.5">
                        <span className="w-1 h-1 rounded-full bg-white animate-bounce [animation-delay:0ms]" />
                        <span className="w-1 h-1 rounded-full bg-white animate-bounce [animation-delay:150ms]" />
                        <span className="w-1 h-1 rounded-full bg-white animate-bounce [animation-delay:300ms]" />
                      </span>
                    </span>
                  ) : (
                    <span>{chatAttachedFile ? 'Send & File' : 'Ask AI'}</span>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Click-outside backdrop for VIEWS drawer */}
      {showViewDrawer && (
        <div
          onClick={() => setShowViewDrawer(false)}
          className="fixed inset-0 z-30"
          aria-hidden="true"
        />
      )}

      {/* Sleek Vertical Floating "VIEWS" Handle on Right Edge */}
      <div ref={viewDrawerRef} className="fixed right-0 top-1/2 -translate-y-1/2 z-40 flex items-center">
        <div
          className={`mr-1 bg-white/95 backdrop-blur-md rounded-l-2xl border border-r-0 border-slate-200 shadow-2xl p-2 space-y-1 w-44 transition-all duration-300 ease-out origin-right ${
            showViewDrawer
              ? 'translate-x-0 opacity-100'
              : 'translate-x-full opacity-0 pointer-events-none'
          }`}
        >
            <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Switch View
            </div>
            {(
              [
                { id: 'assistant', label: 'AI Assistant', icon: <Sparkles className="w-3.5 h-3.5" /> },
                { id: 'quick_drop', label: 'Quick Drop', icon: <UploadCloud className="w-3.5 h-3.5" /> },
                { id: 'collections', label: 'Collections', icon: <FolderOpen className="w-3.5 h-3.5" /> },
                { id: 'criteria', label: 'Criteria', icon: <ListChecks className="w-3.5 h-3.5" /> },
                { id: 'grid', label: 'QIF Matrix', icon: <LayoutGrid className="w-3.5 h-3.5" /> },
              ] as const
            ).map((tab) => {
              const active = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveView(tab.id);
                    setShowViewDrawer(false);
                  }}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

        <button
          type="button"
          onClick={() => setShowViewDrawer((v) => !v)}
          title="Switch View"
          className="bg-[#0f2748] hover:bg-blue-700 text-white px-3 py-4 rounded-l-xl shadow-lg flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold tracking-widest uppercase cursor-pointer transition-colors"
        >
          <span>V</span>
          <span>I</span>
          <span>E</span>
          <span>W</span>
          <span>S</span>
        </button>
      </div>

      {/* AI Assistant View (First Tab) */}
      {activeView === 'assistant' && (
        <div
          className={`max-w-4xl mx-auto px-4 ${
            aiMessages.length > 0
              ? 'h-[calc(100vh-17.5rem)] flex flex-col justify-between gap-3 pt-2'
              : 'min-h-[65vh] flex flex-col justify-center space-y-6'
          }`}
        >
          {/* Big Bold Heading */}
          {aiMessages.length === 0 && (
            <div className="text-center">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0f2748]">
                How may I assist you?
              </h2>
            </div>
          )}

          {/* Chat History (proper scrollable area just for chat) */}
          {aiMessages.length > 0 && (
            <div className="flex-1 min-h-0 overflow-y-auto pr-2 pb-2">
              <div className="min-h-full flex flex-col justify-end space-y-3">
                {aiMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-3.5 rounded-2xl text-xs ${
                      msg.role === 'user'
                        ? 'w-fit max-w-[80%] ml-auto bg-blue-50 text-[#0f2748] border border-blue-200 font-medium'
                        : 'bg-white border border-slate-200 shadow-2xs text-slate-700 mr-12'
                    }`}
                  >
                  {msg.role === 'assistant' && (
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2 pb-1.5 border-b border-slate-100">
                      <span className="font-bold text-[#0f2748]">AI</span>
                      {(msg.isReport || msg.isNotice) && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMsgId(msg.id);
                              setEditingMsgText(msg.text);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(msg.text);
                              showToast(msg.isNotice ? 'Notice copied.' : 'Report copied.');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                          >
                            Copy
                          </button>
                          {msg.isReport && (
                            <button
                              type="button"
                              onClick={() => {
                                const w = window.open('', '_blank', 'width=800,height=900');
                                if (w) {
                                  const photosHtml = (msg.reportPhotos || [])
                                    .map((p) => `<div style="display:inline-block;margin:8px 8px 0 0;text-align:center;"><img src="${p.url}" style="max-width:220px;max-height:160px;border-radius:8px;border:1px solid #cbd5e1;" /><div style="font-size:11px;color:#64748b;margin-top:4px;">${p.name}</div></div>`)
                                    .join('');
                      const formattedHtml = msg.text
                        .replace(/</g, '&lt;')
                        .replace(/>/g, '&gt;')
                        .replace(/^###\s*(.+)$/gm, '<h3 style="margin:14px 0 4px;font-size:15px;color:#0f2748;">$1</h3>')
                        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                        .replace(/^\s*\*\s+(.+)$/gm, '<div style="margin-left:14px;">• $1</div>')
                        .replace(/^---$/gm, '<hr style="border:none;border-top:1px solid #cbd5e1;margin:12px 0;" />');
                      w.document.write(`<html><head><title>${msg.reportTitle || 'Activity_Report'}</title><style>body{font-family:system-ui,-apple-system,sans-serif;padding:40px;line-height:1.6;color:#1e293b;white-space:pre-wrap;}</style></head><body>${formattedHtml}${photosHtml ? `<div style="margin-top:24px;white-space:normal;"><strong>Photographs:</strong><br/>${photosHtml}</div>` : ''}</body></html>`);
                                  w.document.close();
                                  w.focus();
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                            >
                              Download
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              const targetBucket =
                                buckets.find((b) => b.id === (msg.isNotice ? 'governance' : 'activities')) ||
                                buckets[0];
                              const newDoc: FiledDocument = {
                                id: `${msg.isNotice ? 'not' : 'rep'}-${Date.now()}`,
                                fileName:
                                  (msg.isNotice ? msg.noticeTitle : msg.reportTitle) ||
                                  `NAAC_${msg.isNotice ? 'Notice' : 'Report'}_${Date.now()}.txt`,
                                fileSize: `${Math.max(1, Math.round(msg.text.length / 1024))} KB`,
                                bucketId: targetBucket.id,
                                bucketTitle: targetBucket.title,
                                criterion: targetBucket.defaultCriterion,
                                keyIndicator: targetBucket.defaultKi,
                                metric: targetBucket.defaultMetric,
                                docNature: 'ground_proof',
                                destinations: ['naac', 'college_portfolio'],
                                extractedText: msg.text,
                                filedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                                uploadedBy: 'IQAC Coordinator',
                                cycleLabel,
                                academicYear,
                              };
                              setFiledDocs((prev) => [newDoc, ...prev]);
                              setBuckets((prev) =>
                                prev.map((b) => (b.id === targetBucket.id ? { ...b, count: b.count + 1 } : b))
                              );
                              setAiMessages((prev) => [
                                ...prev,
                                {
                                  id: `a-filed-${Date.now()}`,
                                  role: 'assistant',
                                  text: `✓ Filed "${newDoc.fileName}" under ${targetBucket.title} (${targetBucket.defaultCriterion} · ${targetBucket.defaultMetric}).`,
                                  filedBucketId: targetBucket.id,
                                  filedDocName: newDoc.fileName,
                                },
                              ]);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                          >
                            File under NAAC
                          </button>
                          {msg.isNotice && (
                            <button
                              type="button"
                              onClick={() => {
                                const subjectMatch = msg.text.match(/Subject:\s*(.+)/i);
                                const cleanTitle = subjectMatch
                                  ? subjectMatch[1].replace(/\*\*/g, '').trim()
                                  : (msg.text.split('\n').find((l) => l.trim() && !/mudhoji|notice|date|ref/i.test(l)) || 'College Notice')
                                      .replace(/\*\*/g, '')
                                      .trim();
                                addNewsNoticeToStore({
                                  title: cleanTitle.slice(0, 120),
                                  description: msg.text,
                                  link: `#notice-pdf-${Date.now()}`,
                                  category: 'News & Circulars',
                                });
                                showToast('Notice published on College Website (News & Notices)!');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                            >
                              Publish on Website
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                    {editingMsgId === msg.id ? (
                      <div className="space-y-2">
                        {/* Rich Text Formatting Toolbar */}
                        <div className="flex flex-wrap items-center gap-1 p-1.5 rounded-t-xl border border-b-0 border-blue-300 bg-slate-100">
                          {[
                            { cmd: 'bold', label: 'B', cls: 'font-bold' },
                            { cmd: 'italic', label: 'I', cls: 'italic' },
                            { cmd: 'underline', label: 'U', cls: 'underline' },
                            { cmd: 'insertUnorderedList', label: '• List', cls: '' },
                            { cmd: 'formatBlock', val: 'H3', label: 'Heading', cls: 'font-semibold' },
                          ].map((btn) => (
                            <button
                              key={btn.label}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                document.execCommand(btn.cmd, false, btn.val);
                              }}
                              className={`px-2 py-1 rounded bg-white hover:bg-blue-50 border border-slate-200 text-[11px] text-slate-700 cursor-pointer ${btn.cls}`}
                            >
                              {btn.label}
                            </button>
                          ))}
                        </div>
                        <div
                          ref={richEditorRef}
                          contentEditable
                          suppressContentEditableWarning
                          dangerouslySetInnerHTML={{
                            __html: editingMsgText
                              .replace(/</g, '&lt;')
                              .replace(/>/g, '&gt;')
                              .replace(/^###\s*(.+)$/gm, '<h3><strong>$1</strong></h3>')
                              .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                              .replace(/^\s*\*\s+(.+)$/gm, '<li>$1</li>')
                              .replace(/\n/g, '<br/>'),
                          }}
                          className="w-full min-h-[180px] max-h-72 overflow-y-auto p-3 rounded-b-xl border border-blue-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const updated = richEditorRef.current?.innerText || editingMsgText;
                              setAiMessages((prev) =>
                                prev.map((m) => (m.id === msg.id ? { ...m, text: updated } : m))
                              );
                              setEditingMsgId(null);
                              showToast('Updated!');
                            }}
                            className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingMsgId(null)}
                            className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="leading-relaxed space-y-0.5">{renderFormattedText(msg.text)}</div>
                    )}
                    {msg.reportPhotos && msg.reportPhotos.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-100">
                        <span className="text-[11px] font-bold text-[#0f2748] block mb-2">
                          Attached Photographs ({msg.reportPhotos.length})
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {msg.reportPhotos.map((p, idx) => (
                            <div key={idx} className="text-center">
                              <img
                                src={p.url}
                                alt={p.name}
                                className="w-28 h-20 object-cover rounded-lg border border-slate-200"
                              />
                              <span className="block text-[10px] text-slate-500 truncate max-w-[112px] mt-0.5">
                                {p.name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {msg.isReport && (
                      <div className="mt-3 pt-2.5 border-t border-slate-200 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMsgId(msg.id);
                            setEditingMsgText(msg.text);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(msg.text);
                            showToast('Report copied to clipboard.');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                        >
                          Copy
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const w = window.open('', '_blank', 'width=800,height=900');
                            if (w) {
                              const photosHtml = (msg.reportPhotos || [])
                                .map((p) => `<div style="display:inline-block;margin:8px 8px 0 0;text-align:center;"><img src="${p.url}" style="max-width:220px;max-height:160px;border-radius:8px;border:1px solid #cbd5e1;" /><div style="font-size:11px;color:#64748b;margin-top:4px;">${p.name}</div></div>`)
                                .join('');
                              const formattedHtml = msg.text
                                .replace(/</g, '&lt;')
                                .replace(/>/g, '&gt;')
                                .replace(/^###\s*(.+)$/gm, '<h3 style="margin:14px 0 4px;font-size:15px;color:#0f2748;">$1</h3>')
                                .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                                .replace(/^\s*\*\s+(.+)$/gm, '<div style="margin-left:14px;">• $1</div>')
                                .replace(/^---$/gm, '<hr style="border:none;border-top:1px solid #cbd5e1;margin:12px 0;" />');
                              w.document.write(`<html><head><title>${msg.reportTitle || 'Activity_Report'}</title><style>body{font-family:system-ui,-apple-system,sans-serif;padding:40px;line-height:1.6;color:#1e293b;white-space:pre-wrap;}</style></head><body>${formattedHtml}${photosHtml ? `<div style="margin-top:24px;white-space:normal;"><strong>Photographs:</strong><br/>${photosHtml}</div>` : ''}</body></html>`);
                              w.document.close();
                              w.focus();
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                        >
                          Download
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const targetBucket = buckets.find((b) => b.id === 'activities') || buckets[0];
                            const newDoc: FiledDocument = {
                              id: `rep-${Date.now()}`,
                              fileName: msg.reportTitle || `NAAC_Report_${Date.now()}.txt`,
                              fileSize: `${Math.max(1, Math.round(msg.text.length / 1024))} KB`,
                              bucketId: targetBucket.id,
                              bucketTitle: targetBucket.title,
                              criterion: targetBucket.defaultCriterion,
                              keyIndicator: targetBucket.defaultKi,
                              metric: targetBucket.defaultMetric,
                              docNature: 'ground_proof',
                              destinations: ['naac', 'website', 'college_portfolio'],
                              extractedText: msg.text,
                              filedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                              uploadedBy: 'IQAC Coordinator',
                              cycleLabel,
                              academicYear,
                            };
                            setFiledDocs((prev) => [newDoc, ...prev]);
                            setBuckets((prev) =>
                              prev.map((b) => (b.id === targetBucket.id ? { ...b, count: b.count + 1 } : b))
                            );
                            setAiMessages((prev) => [
                              ...prev,
                              {
                                id: `a-rep-filed-${Date.now()}`,
                                role: 'assistant',
                                text: `✓ Filed "${newDoc.fileName}" under ${targetBucket.title} (${targetBucket.defaultCriterion} · ${targetBucket.defaultMetric}).`,
                                filedBucketId: targetBucket.id,
                                filedDocName: newDoc.fileName,
                              },
                            ]);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          File under NAAC
                        </button>
                      </div>
                    )}
                  {msg.filedBucketId && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView('collections');
                        setSelectedBucketId(msg.filedBucketId!);
                        if (msg.filedDocName) setSearchQuery(msg.filedDocName);
                      }}
                      className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold cursor-pointer"
                    >
                      <span>View in Repository</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                  {msg.canRetryFree && msg.originalQuestion && (
                    <button
                      type="button"
                      onClick={() => {
                        const freeText = getFreeAiAnswer(msg.originalQuestion!);
                        setAiMessages((prev) =>
                          prev.map((m) =>
                            m.id === msg.id
                              ? { ...m, text: freeText, canRetryFree: false }
                              : m
                          )
                        );
                      }}
                      className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer"
                    >
                      Use Free AI
                    </button>
                  )}
                </div>
              ))}
              <div ref={chatEndRef} />
              </div>
            </div>
          )}

          {/* Paper-like Notice Builder (from + -> Create a Notice) */}
          {showNoticeBuilder && (
            <div className="shrink-0 bg-white rounded-2xl border border-blue-200 shadow-xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-bold text-[#0f2748]">
                    Provide raw details — let&apos;s prepare an official college notice
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNoticeBuilder(false)}
                  className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <textarea
                rows={3}
                value={noticeRawInfo}
                onChange={(e) => setNoticeRawInfo(e.target.value)}
                placeholder="Enter notice details (e.g., IQAC meeting on 20 Jan at 11 AM in Seminar Hall, all HODs must attend)..."
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <input
                    ref={noticeAttachmentInputRef}
                    type="file"
                    accept="image/*,.pdf"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      setNoticeAttachments((prev) => [
                        ...prev,
                        ...files.map((f) => ({ name: f.name, type: f.type })),
                      ]);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => noticeAttachmentInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>Attach Photo / PDF ({noticeAttachments.length})</span>
                  </button>
                  {noticeAttachments.map((a, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-medium"
                    >
                      {a.name}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleGenerateNotice}
                  disabled={isGeneratingNotice || (!noticeRawInfo.trim() && noticeAttachments.length === 0)}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isGeneratingNotice ? 'Preparing...' : 'Generate Notice'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Paper-like Report Builder (from + -> Write Report) */}
          {showReportBuilder && (
            <div className="shrink-0 bg-white rounded-2xl border border-blue-200 shadow-xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-bold text-[#0f2748]">
                    Provide raw information and photographs — let&apos;s prepare a report
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowReportBuilder(false)}
                  className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <textarea
                rows={3}
                value={reportRawInfo}
                onChange={(e) => setReportRawInfo(e.target.value)}
                placeholder="Enter event/activity details (e.g., National Seminar on AI, 120 students attended, Chief Guest Dr. Sharma, held on 15 Jan)..."
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <input
                    ref={reportPhotoInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      files.forEach((f) => {
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            setReportPhotos((prev) => [...prev, { name: f.name, url: reader.result as string }]);
                          }
                        };
                        reader.readAsDataURL(f);
                      });
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => reportPhotoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Photos ({reportPhotos.length})</span>
                  </button>
                  {reportPhotos.map((p, idx) => (
                    <img
                      key={idx}
                      src={p.url}
                      alt={p.name}
                      className="w-8 h-8 rounded-lg object-cover border border-slate-200"
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleGenerateReport}
                  disabled={isGeneratingReport || (!reportRawInfo.trim() && reportPhotos.length === 0)}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isGeneratingReport ? 'Preparing...' : 'Generate Report'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Slick Chatbox (centered initially, anchored cleanly below scroll area once conversation starts) */}
          <div ref={addMenuRef} className="shrink-0 relative">
            {/* + Add Menu Popover */}
            {showAddMenu && (
              <div className="absolute bottom-full left-0 mb-2 w-56 bg-white rounded-xl border border-slate-200 shadow-xl py-1.5 z-50">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddMenu(false);
                    setShowNoticeBuilder(true);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700 flex items-center gap-2 cursor-pointer"
                >
                  <Megaphone className="w-3.5 h-3.5 text-purple-600" />
                  <span>Create a Notice</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddMenu(false);
                    setShowReportBuilder(true);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700 flex items-center gap-2 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-600" />
                  <span>Write Activity Report</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddMenu(false);
                    handleAskAi('Check NAAC readiness across all 7 Criteria and highlight any gaps.');
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700 flex items-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Check NAAC Readiness</span>
                </button>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-2.5 space-y-2">
            {chatAttachedFile && (
              <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <Paperclip className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span className="font-semibold text-blue-900 truncate">{chatAttachedFile?.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setChatAttachedFile(null)}
                  className="p-0.5 rounded hover:bg-blue-100 text-blue-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                ref={chatFileInputRef}
                type="file"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setChatAttachedFile(f);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => setShowAddMenu((v) => !v)}
                title="More AI actions"
                className="p-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer shrink-0 border border-slate-200"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => chatFileInputRef.current?.click()}
                title="Attach a document to file via AI command"
                className="p-2.5 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer shrink-0"
              >
                <Paperclip className="w-4 h-4" />
              </button>
              <input
                type="text"
                value={aiQuestion}
                onChange={(e) => setAiQuestion(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAskAi()}
                placeholder={
                  chatAttachedFile
                    ? 'Give a command (e.g., File this to Criterion 1.1)...'
                    : 'Ask AI or attach a document to file...'
                }
                className="flex-1 py-2 px-1 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleAskAi()}
                disabled={isAskingAi || (!aiQuestion.trim() && !chatAttachedFile)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {isAskingAi ? (
                  <span className="inline-flex items-center gap-1">
                    <span>Thinking</span>
                    <span className="inline-flex gap-0.5">
                      <span className="w-1 h-1 rounded-full bg-white animate-bounce [animation-delay:0ms]" />
                      <span className="w-1 h-1 rounded-full bg-white animate-bounce [animation-delay:150ms]" />
                      <span className="w-1 h-1 rounded-full bg-white animate-bounce [animation-delay:300ms]" />
                    </span>
                  </span>
                ) : (
                  <span>{chatAttachedFile ? 'Send & File' : 'Ask AI'}</span>
                )}
              </button>
            </div>
            </div>
          </div>

          {/* Try Questions Below Chatbox */}
          {aiMessages.length === 0 && (
            <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase mr-1 shrink-0">Try:</span>
              {[
                'Summarize Research & Innovation',
                'How many total documents?',
                'What is needed for Best Practices?',
                'Are there any audit files?',
              ].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleAskAi(prompt)}
                  className="px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 text-slate-600 text-xs font-medium shadow-2xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Collections / Buckets View */}
      {activeView === 'collections' && (
        <div className="space-y-5">
          {/* Master-Detail Split: Left Labels | Right Document List */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Side: Category Labels */}
            <div className="lg:col-span-4 xl:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
              {buckets.map((bucket) => {
                  const isSelected = (selectedBucketId || 'research') === bucket.id;
                  const isDragOver = dragOverBucketId === bucket.id;
                  return (
                    <button
                      key={bucket.id}
                      type="button"
                      onClick={() => setSelectedBucketId(bucket.id)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverBucketId(bucket.id);
                      }}
                      onDragLeave={() => setDragOverBucketId(null)}
                      onDrop={(e) => handleDropOnBucket(e, bucket.id)}
                      className={`w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        isDragOver
                          ? 'bg-blue-50 border-l-4 border-l-blue-600'
                          : isSelected
                          ? 'bg-blue-50/80 border-l-4 border-l-blue-600'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`p-2 rounded-xl border shrink-0 ${BUCKET_ICON_BG[bucket.accentColor] || 'bg-slate-50 border-slate-100'}`}>
                          <div className="scale-75">{bucket.icon}</div>
                        </div>
                        <span className={`text-xs font-bold truncate ${isSelected ? 'text-blue-700' : 'text-slate-800'}`}>
                          {bucket.title}
                        </span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                        isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {bucket.count}
                      </span>
                    </button>
                  );
                })}
            </div>

            {/* Right Side: Active Bucket Document List Panel */}
            <div className="lg:col-span-8 xl:col-span-9">
              {(() => {
                const activeId = selectedBucketId || buckets[0]?.id;
                const activeBucket = buckets.find((b) => b.id === activeId) || buckets[0];
                if (!activeBucket) return null;
                const existingBucketDocs = filedDocs.filter(
                  (d) =>
                    d.bucketId === activeBucket.id &&
                    (destinationFilter === 'all' || d.destinations.includes(destinationFilter))
                );
                const missingCount = Math.max(0, activeBucket.count - existingBucketDocs.length);
                const generatedDocs: FiledDocument[] = Array.from({ length: missingCount }, (_, idx) => {
                  const num = existingBucketDocs.length + idx + 1;
                  return {
                    id: `gen-${activeBucket.id}-${num}`,
                    fileName: `${activeBucket.title.replace(/[^a-zA-Z0-9]+/g, '_')}_Evidence_${String(num).padStart(2, '0')}.pdf`,
                    fileSize: `${220 + ((num * 37) % 750)} KB`,
                    bucketId: activeBucket.id,
                    bucketTitle: activeBucket.title,
                    criterion: activeBucket.defaultCriterion,
                    keyIndicator: activeBucket.defaultKi,
                    metric: activeBucket.defaultMetric,
                    docNature: num % 3 === 0 ? 'supporting_doc' : 'ground_proof',
                    destinations: ['naac', 'college_portfolio'],
                    filedAt: '2025-26',
                    uploadedBy: ['Dr. S. Kulkarni', 'Prof. A. Deshmukh', 'IQAC Cell', 'Dr. R. Patil'][num % 4],
                    cycleLabel,
                    academicYear,
                  };
                });
                const bucketDocs = [...existingBucketDocs, ...generatedDocs].filter((doc) => {
                  if (!searchQuery.trim()) return true;
                  const q = searchQuery.toLowerCase();
                  return (
                    doc.fileName.toLowerCase().includes(q) ||
                    doc.criterion.toLowerCase().includes(q) ||
                    doc.metric.toLowerCase().includes(q)
                  );
                });
                return (
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-2.5 rounded-xl border ${BUCKET_ICON_BG[activeBucket.accentColor] || 'bg-slate-50 border-slate-100'}`}>
                          {activeBucket.icon}
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-[#0f2748]">{activeBucket.title}</h3>
                          <p className="text-xs text-slate-500">{activeBucket.subtitle}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="relative w-44 sm:w-56">
                          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search documents..."
                            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAddDocumentClick(activeBucket.id, 'document')}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                        >
                          <UploadCloud className="w-4 h-4" />
                          <span>Upload Document</span>
                        </button>
                      </div>
                    </div>

                    {bucketDocs.length === 0 ? (
                      <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        <p className="text-xs font-semibold text-slate-700">
                          No new uploads in this session for {activeBucket.title} yet.
                        </p>
                        <p className="text-[11px] text-slate-500 mt-1">
                          Click <strong>Upload Document</strong> above or drag &amp; drop a file onto any label on the left.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-auto max-h-[480px] rounded-xl border border-slate-200">
                        <table className="w-full text-left border-collapse">
                          <thead className="sticky top-0 z-10">
                            <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              <th className="py-2 px-2.5">Document ({bucketDocs.length})</th>
                              <th className="py-2 px-2.5">Type</th>
                              <th className="py-2 px-2.5">NAAC Metric</th>
                              <th className="py-2 px-2.5">Uploaded By</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-xs">
                            {bucketDocs.map((doc) => (
                              <tr key={doc.id} className="hover:bg-slate-50/70">
                                <td className="py-2.5 px-3.5">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                    <span className="font-medium text-slate-800 truncate max-w-[280px]">{doc.fileName}</span>
                                    <span className="text-[10px] text-slate-400 shrink-0">{doc.fileSize}</span>
                                  </div>
                                </td>
                                <td className="py-2.5 px-3.5 whitespace-nowrap">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      doc.docNature === 'ground_proof'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-blue-100 text-blue-800'
                                    }`}
                                  >
                                    {doc.docNature === 'ground_proof' ? 'NAAC Proof' : 'General'}
                                  </span>
                                </td>
                                <td className="py-2.5 px-3.5 whitespace-nowrap text-[11px] font-medium text-slate-700">
                                  {doc.criterion} &middot; {doc.metric}
                                </td>
                                <td className="py-2.5 px-3.5 whitespace-nowrap text-[11px] text-slate-600">
                                  {doc.uploadedBy || 'IQAC Cell'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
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
              <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                pendingMapping.usedPaidAi
                  ? 'bg-purple-50 text-purple-700 border-purple-200'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}>
                {pendingMapping.usedPaidAi ? 'Paid AI (Gemini)' : 'Free AI (Smart Rule)'}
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
