import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Building2,
  GitBranch,
  FolderKanban,
  ArrowRight,
  ChevronRight,
  CheckCircle2,
  Clock,
  FileText,
  Plus,
  School,
  GraduationCap,
  Layers,
  Inbox,
  BookOpen,
  Briefcase,
  Atom,
  Cpu,
  FlaskConical,
  Landmark,
  Palette,
  Scale,
  Pill,
  ListChecks,
  Award,
  Calendar,
  BarChart3,
} from 'lucide-react';
import {
  getActiveInstitutionProfile,
  getStoredInstitutionMode,
  type InstitutionDemoMode,
  type InstitutionHierarchyProfile,
} from '../../data/institutionHierarchyData';
import {
  getAllStoredWorkflows,
  type ApprovalWorkflowConfig,
} from '../../data/approvalWorkflowData';
import {
  getStoredNaacDocuments,
  getStoredNaacCycles,
  filterDocumentsForCycle,
  type NaacEvidenceDocument,
  type NaacSsrCycle,
} from '../../data/naacDmsData';
import { getActiveNaacFrameworkLists } from '../../data/naacFrameworkData';
import { getStoredAuthUser } from '../../services/authService';
import { InstitutionLogoBadge } from '../common/InstitutionLogoBadge';

interface DashboardModuleProps {
  onNavigate?: (moduleId: string, label: string) => void;
}

interface UnifiedTaskItem {
  id: string;
  moduleName:
    | 'NAAC: SSR'
    | 'NAAC: AQAR'
    | 'Departments'
    | 'Faculty'
    | 'News & Notices'
    | 'Research'
    | 'Testimonials';
  actionLabel: string;
  actionStyle: string;
  title: string;
  context: string;
  badgeStyle: string;
  targetModuleId: string;
  targetModuleLabel: string;
}

const DEPT_VISUALS = [
  {
    bg: 'bg-blue-50',
    iconBg: 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-blue-500/20',
    border: 'hover:border-blue-300',
    ring: 'group-hover:bg-blue-50/40',
    dot: 'bg-blue-500',
  },
  {
    bg: 'bg-emerald-50',
    iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/20',
    border: 'hover:border-emerald-300',
    ring: 'group-hover:bg-emerald-50/40',
    dot: 'bg-emerald-500',
  },
  {
    bg: 'bg-violet-50',
    iconBg: 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-violet-500/20',
    border: 'hover:border-violet-300',
    ring: 'group-hover:bg-violet-50/40',
    dot: 'bg-violet-500',
  },
  {
    bg: 'bg-amber-50',
    iconBg: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-amber-500/20',
    border: 'hover:border-amber-300',
    ring: 'group-hover:bg-amber-50/40',
    dot: 'bg-amber-500',
  },
  {
    bg: 'bg-cyan-50',
    iconBg: 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-cyan-500/20',
    border: 'hover:border-cyan-300',
    ring: 'group-hover:bg-cyan-50/40',
    dot: 'bg-cyan-500',
  },
  {
    bg: 'bg-rose-50',
    iconBg: 'bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-rose-500/20',
    border: 'hover:border-rose-300',
    ring: 'group-hover:bg-rose-50/40',
    dot: 'bg-rose-500',
  },
];

const getUnitIcon = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes('computer') || n.includes('cse') || n.includes('ai') || n.includes('engineering')) {
    return <Cpu className="w-4 h-4" />;
  }
  if (n.includes('physics') || n.includes('mechanical')) {
    return <Atom className="w-4 h-4" />;
  }
  if (n.includes('chemistry')) {
    return <FlaskConical className="w-4 h-4" />;
  }
  if (n.includes('pharmacy')) {
    return <Pill className="w-4 h-4" />;
  }
  if (n.includes('law')) {
    return <Scale className="w-4 h-4" />;
  }
  if (n.includes('account') || n.includes('econom') || n.includes('financ') || n.includes('business') || n.includes('management')) {
    return <Briefcase className="w-4 h-4" />;
  }
  if (n.includes('design') || n.includes('media') || n.includes('visual')) {
    return <Palette className="w-4 h-4" />;
  }
  if (n.includes('history') || n.includes('humanities')) {
    return <Landmark className="w-4 h-4" />;
  }
  if (n.includes('school')) {
    return <School className="w-4 h-4" />;
  }
  return <BookOpen className="w-4 h-4" />;
};

const COLLEGE_ACCENTS = [
  {
    topBar: 'from-blue-600 to-indigo-600',
    softBg: 'from-blue-50/70 to-indigo-50/30',
    badge: 'bg-blue-100/80 text-blue-700',
    dot: 'bg-blue-500',
  },
  {
    topBar: 'from-emerald-600 to-teal-600',
    softBg: 'from-emerald-50/70 to-teal-50/30',
    badge: 'bg-emerald-100/80 text-emerald-700',
    dot: 'bg-emerald-500',
  },
  {
    topBar: 'from-violet-600 to-purple-600',
    softBg: 'from-violet-50/70 to-purple-50/30',
    badge: 'bg-violet-100/80 text-violet-700',
    dot: 'bg-violet-500',
  },
];

export const DashboardModule: React.FC<DashboardModuleProps> = ({ onNavigate }) => {
  const [mode, setMode] = useState<InstitutionDemoMode>(() => getStoredInstitutionMode());
  const [profile, setProfile] = useState<InstitutionHierarchyProfile>(() =>
    getActiveInstitutionProfile()
  );
  const [cycles, setCycles] = useState<NaacSsrCycle[]>([]);
  const [docs, setDocs] = useState<NaacEvidenceDocument[]>([]);
  const [workflows, setWorkflows] = useState<ApprovalWorkflowConfig[]>([]);
  const [societyTab, setSocietyTab] = useState<'all' | 'college' | 'school'>('all');
  const [selectedCollegeId, setSelectedCollegeId] = useState<string>('ALL');
  const [isTasksDrawerOpen, setIsTasksDrawerOpen] = useState(false);

  useEffect(() => {
    const handleOpenTasks = () => setIsTasksDrawerOpen(true);
    window.addEventListener('open-my-tasks-drawer', handleOpenTasks);
    return () => window.removeEventListener('open-my-tasks-drawer', handleOpenTasks);
  }, []);
  const [drawerSchoolId, setDrawerSchoolId] = useState<string | null>(null);
  const [drawerDeptId, setDrawerDeptId] = useState<string | null>(null);
  const [remindedSchoolId, setRemindedSchoolId] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState(() => getStoredAuthUser());

  const refreshData = () => {
    const activeMode = getStoredInstitutionMode();
    const auth = getStoredAuthUser();
    setMode(activeMode);
    setProfile(getActiveInstitutionProfile());
    setCycles(getStoredNaacCycles());
    setDocs(getStoredNaacDocuments());
    setWorkflows(
      getAllStoredWorkflows().filter((w) => w.institutionMode === activeMode && w.isEnabled)
    );
    setCurrentUser(auth);

    // Reset manual university-level college filter when switching track or user
    setSelectedCollegeId('ALL');
  };

  useEffect(() => {
    refreshData();
    const handler = () => refreshData();
    window.addEventListener('institution-mode-changed', handler);
    window.addEventListener('users-roles-updated', handler);
    window.addEventListener('approval-workflow-changed', handler);
    window.addEventListener('naac-dms-updated', handler);
    window.addEventListener('naac-cycles-updated', handler);
    window.addEventListener('naac-track-framework-updated', handler);
    window.addEventListener('naac-cycle-framework-updated', handler);
    window.addEventListener('auth-changed', handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener('institution-mode-changed', handler);
      window.removeEventListener('users-roles-updated', handler);
      window.removeEventListener('approval-workflow-changed', handler);
      window.removeEventListener('naac-dms-updated', handler);
      window.removeEventListener('naac-cycles-updated', handler);
      window.removeEventListener('naac-track-framework-updated', handler);
      window.removeEventListener('naac-cycle-framework-updated', handler);
      window.removeEventListener('auth-changed', handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  useEffect(() => {
    setSocietyTab('all');
  }, [mode]);

  const navigate = (moduleId: string, label: string) => {
    if (onNavigate) {
      onNavigate(moduleId, label);
    }
  };

  const normalizeUniversitySchoolId = (sid?: string, sname?: string): string | undefined => {
    const id = (sid || '').toLowerCase();
    const nm = (sname || '').toLowerCase();
    if (id === 'school-eng' || id === 'school-tech' || id === 'sch-tech' || nm.includes('engineering') || nm.includes('technology')) {
      return 'school-eng';
    }
    if (id === 'school-biz' || id === 'school-mgmt' || id === 'sch-mgmt' || nm.includes('business') || nm.includes('commerce')) {
      return 'school-biz';
    }
    if (id === 'school-design' || id === 'school-arts' || id === 'sch-arts' || id === 'school-health' || nm.includes('design') || nm.includes('media') || nm.includes('humanities')) {
      return 'school-design';
    }
    return sid;
  };

  // Resolve user persona dashboard level: 'institution' (top/univ), 'college' (constituent college), or 'department' (HOD/Dept IQAC/Faculty)
  const userDashboardLevel = useMemo<'institution' | 'college' | 'department'>(() => {
    if (!currentUser || currentUser.isSuperAdmin || (!currentUser.id && currentUser.username === 'admin')) {
      return 'institution';
    }
    const rid = currentUser.roleId || '';
    if (['faculty', 'hod', 'department_iqac'].includes(rid)) {
      return mode === 'educational_institute' ? 'institution' : 'department';
    }
    if (mode === 'multi_college_university' && ['dean', 'college_iqac'].includes(rid)) {
      return 'college';
    }
    return 'institution';
  }, [currentUser, mode]);

  // Resolve the active Constituent College for College/Department-level users in Multi-College University
  const userCollege = useMemo(() => {
    if (mode !== 'multi_college_university') return null;
    if (userDashboardLevel === 'institution') return null;
    const normalizedId = normalizeUniversitySchoolId(currentUser?.schoolId, currentUser?.schoolName);
    return (
      profile.schools.find((s) => s.id === normalizedId) ||
      profile.schools[0] ||
      null
    );
  }, [mode, userDashboardLevel, currentUser, profile.schools]);

  // Resolve the active Department for Department-level users
  const userDepartment = useMemo(() => {
    if (userDashboardLevel !== 'department') return null;
    const pool = userCollege ? userCollege.departments : profile.departments;
    const byId = pool.find((d) => d.id === currentUser?.departmentId);
    if (byId) return byId;
    const dName = (currentUser?.departmentName || '').toLowerCase();
    if (dName && dName !== 'all departments') {
      const byName = pool.find(
        (d) =>
          d.name.toLowerCase().includes(dName) ||
          dName.includes(d.name.replace(/^Department of\s+/i, '').toLowerCase())
      );
      if (byName) return byName;
    }
    return pool[0] || null;
  }, [userDashboardLevel, userCollege, profile.departments, currentUser]);

  // Latest active cycle (used to scope cycle stats & university college contributions cleanly)
  const activeCycle = useMemo(() => {
    if (cycles.length === 0) return null;
    return cycles.find((c) => c.status === 'Active') || cycles[0];
  }, [cycles]);

  const activeCycleDocs = useMemo(() => {
    if (!activeCycle) return [];
    return filterDocumentsForCycle(docs, activeCycle.id);
  }, [docs, activeCycle]);

  // Helper to match a document to a department cleanly (handling seeded CSE/AI/MBA/BBA/Finance names & codes)
  const docMatchesDepartment = (
    doc: NaacEvidenceDocument,
    deptName: string,
    deptId: string,
    deptCode?: string
  ): boolean => {
    const pid = (doc.programId || '').toLowerCase();
    const did = deptId.toLowerCase();
    if (pid && pid === did) return true;

    const p = (doc.programName || '').toLowerCase();
    const d = deptName.replace(/^Department of\s+/i, '').toLowerCase();
    const code = (deptCode || '').toLowerCase();
    const hay = `${pid} ${p}`;

    if (code && code.length >= 2) {
      const codeRegex = new RegExp(`(^|[^a-z])${code}([^a-z]|$)`, 'i');
      if (codeRegex.test(hay)) return true;
    }

    // Explicit canonical aliases for multi-college university departments
    if (did === 'dept-cse' && (hay.includes('cse') || hay.includes('computer') || hay.includes('bca') || hay.includes('cyber'))) {
      return true;
    }
    if (did === 'dept-ai' && (hay.includes('artificial intelligence') || hay.includes('data science') || hay.includes('prog-ai'))) {
      return true;
    }
    if (did === 'dept-mech' && hay.includes('mech')) {
      return true;
    }
    if (did === 'dept-mba' && (hay.includes('mba') || hay.includes('master of business') || hay.includes('management'))) {
      return true;
    }
    if (did === 'dept-bba' && (hay.includes('bba') || hay.includes('bachelor of business'))) {
      return true;
    }
    if (did === 'dept-fin' && (hay.includes('financ') || hay.includes('commerce') || hay.includes('account') || hay.includes('b.com'))) {
      return true;
    }
    if (did === 'dept-ux' && (hay.includes('ux') || hay.includes('user experience') || hay.includes('design'))) {
      return true;
    }
    if (did === 'dept-jour' && (hay.includes('journalism') || hay.includes('mass comm') || hay.includes('media'))) {
      return true;
    }
    if (did === 'dept-vis' && (hay.includes('visual') || hay.includes('graphic'))) {
      return true;
    }

    if (!p || !d) return false;
    if (p.includes(d) || d.includes(p)) return true;
    const firstWord = d.split(/\s+/)[0];
    return firstWord.length >= 4 && !['master', 'bachelor', 'user'].includes(firstWord) && p.includes(firstWord);
  };

  // Scoped docs & workflows based on active user level + manual college filter
  const scopedDocs = useMemo(() => {
    let list = activeCycleDocs;
    if (mode === 'multi_college_university') {
      const effectiveCollegeId =
        userDashboardLevel !== 'institution'
          ? userCollege?.id
          : selectedCollegeId !== 'ALL'
          ? selectedCollegeId
          : undefined;
      if (effectiveCollegeId) {
        list = list.filter((d) => d.schoolId === effectiveCollegeId);
      }
    }
    if (userDashboardLevel === 'department' && userDepartment) {
      const deptMatched = list.filter((d) =>
        docMatchesDepartment(d, userDepartment.name, userDepartment.id)
      );
      // If this demo track has matching department docs, scope strictly to them; otherwise keep college/cycle subset
      if (deptMatched.length > 0 || list.length === 0) {
        return deptMatched;
      }
    }
    return list;
  }, [activeCycleDocs, mode, userDashboardLevel, userCollege, selectedCollegeId, userDepartment]);

  const scopedWorkflows = useMemo(() => {
    if (mode === 'multi_college_university') {
      const effectiveCollegeId =
        userDashboardLevel !== 'institution'
          ? userCollege?.id
          : selectedCollegeId !== 'ALL'
          ? selectedCollegeId
          : undefined;
      if (effectiveCollegeId) {
        const specific = workflows.filter((w) => w.scopeTargetId === effectiveCollegeId);
        if (userDashboardLevel !== 'institution' && specific.length > 0) {
          return specific;
        }
        return workflows.filter(
          (w) => w.scopeTargetId === 'all' || w.scopeTargetId === effectiveCollegeId
        );
      }
    }
    return workflows;
  }, [workflows, mode, userDashboardLevel, userCollege, selectedCollegeId]);

  const selectedCollegeName = useMemo(() => {
    if (mode !== 'multi_college_university' || selectedCollegeId === 'ALL') return null;
    return profile.schools.find((s) => s.id === selectedCollegeId)?.name || null;
  }, [mode, selectedCollegeId, profile.schools]);

  const { pendingDocs, reuploadDocs, verifiedDocs, draftDocs } = useMemo(() => {
    const pending = scopedDocs.filter(
      (d) =>
        d.status === 'submitted_to_program' ||
        d.status === 'submitted_to_school' ||
        d.status === 'approved_by_school' ||
        d.status === 'submitted_to_university'
    );
    const reupload = scopedDocs.filter((d) => d.status === 'changes_requested');
    const verified = scopedDocs.filter((d) => d.status === 'university_verified');
    const drafts = scopedDocs.filter((d) => d.status === 'draft');
    return {
      pendingDocs: pending,
      reuploadDocs: reupload,
      verifiedDocs: verified,
      draftDocs: drafts,
    };
  }, [scopedDocs]);

  // Unified cross-module tasks using concise module names + explicit action labels
  const unifiedTasks: UnifiedTaskItem[] = useMemo(() => {
    if (mode === 'educational_institute') {
      return [
        {
          id: 'soc-pharm-ssr',
          moduleName: 'NAAC: SSR',
          actionLabel: 'Review',
          actionStyle: 'text-amber-700',
          title: 'Review Cycle 1 SSR Filing Readiness — Gyanodaya College of Pharmacy',
          context: 'Due Feb 2027 • Principal Dr. Kavita Gokhale',
          badgeStyle: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
          targetModuleId: 'manage-users',
          targetModuleLabel: 'Manage Users',
        },
        {
          id: 'soc-bed-renewal',
          moduleName: 'NAAC: SSR',
          actionLabel: 'Renewal Due',
          actionStyle: 'text-red-600',
          title: 'Cycle 3 Re-accreditation Kickoff — Gyanodaya College of Education',
          context: 'Validity ends Jan 2027 • Current B++ (2.88)',
          badgeStyle: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
          targetModuleId: 'manage-users',
          targetModuleLabel: 'Manage Users',
        },
        {
          id: 'soc-web-admissions',
          moduleName: 'News & Notices',
          actionLabel: 'Publish',
          actionStyle: 'text-blue-600',
          title: 'Publish Society Central Admissions Notice (7 Colleges + 3 Schools)',
          context: 'Society Portal • Homepage Banner',
          badgeStyle: 'bg-blue-50 text-blue-700 border-blue-200/80',
          targetModuleId: 'webpage',
          targetModuleLabel: 'Web Pages',
        },
        {
          id: 'soc-dept-roster',
          moduleName: 'Faculty',
          actionLabel: 'Verify',
          actionStyle: 'text-violet-700',
          title: 'Verify Principal & Governing Council Directory Updates',
          context: 'All 10 Independent Units',
          badgeStyle: 'bg-violet-50 text-violet-700 border-violet-200/80',
          targetModuleId: 'manage-users',
          targetModuleLabel: 'Manage Users',
        },
        {
          id: 'soc-research-grant',
          moduleName: 'Research',
          actionLabel: 'Approve',
          actionStyle: 'text-emerald-700',
          title: 'Approve Inter-College Seed Research Grant Proposals (2026-27)',
          context: 'Engineering & Pharmacy Colleges',
          badgeStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
          targetModuleId: 'file-manager',
          targetModuleLabel: 'File Manager',
        },
      ];
    }

    const items: UnifiedTaskItem[] = [];
    const isFacultyUser = currentUser?.roleId === 'faculty';

    reuploadDocs.slice(0, 3).forEach((doc) => {
      items.push({
        id: `reup-${doc.id}`,
        moduleName: 'NAAC: SSR',
        actionLabel: 'Re-upload',
        actionStyle: 'text-red-600',
        title: doc.title,
        context: `${doc.metricCode} • ${doc.programName || doc.schoolName}`,
        badgeStyle: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
        targetModuleId: 'naac-evidence-directory',
        targetModuleLabel: 'Evidence Directory',
      });
    });

    if (isFacultyUser) {
      draftDocs.slice(0, 3).forEach((doc) => {
        items.push({
          id: `draft-${doc.id}`,
          moduleName: 'NAAC: SSR',
          actionLabel: 'Complete',
          actionStyle: 'text-slate-600',
          title: doc.title,
          context: `${doc.metricCode} • Draft`,
          badgeStyle: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
          targetModuleId: 'naac-evidence-directory',
          targetModuleLabel: 'Evidence Directory',
        });
      });
    } else {
      pendingDocs.slice(0, 4).forEach((doc) => {
        items.push({
          id: `pend-${doc.id}`,
          moduleName: 'NAAC: SSR',
          actionLabel: 'Approve',
          actionStyle: 'text-amber-700',
          title: doc.title,
          context: `${doc.metricCode} • ${doc.programName || doc.schoolName}`,
          badgeStyle: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
          targetModuleId: 'naac-evidence-directory',
          targetModuleLabel: 'Evidence Directory',
        });
      });
    }

    if (userDashboardLevel === 'department' && userDepartment) {
      items.push({
        id: 'dept-timetable-update',
        moduleName: 'Departments',
        actionLabel: 'Upload',
        actionStyle: 'text-emerald-700',
        title: `Upload Semester Timetable & Course Files — ${userDepartment.name.replace(/^Department of\s+/i, '')}`,
        context: userCollege ? userCollege.name : profile.shortName,
        badgeStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
        targetModuleId: 'departments',
        targetModuleLabel: 'Departments',
      });
    } else if (userDashboardLevel === 'college' && userCollege) {
      items.push({
        id: 'college-notice-publish',
        moduleName: 'News & Notices',
        actionLabel: 'Publish',
        actionStyle: 'text-blue-600',
        title: `Publish Academic Circular — ${userCollege.name}`,
        context: `${userCollege.name} • Notice Board`,
        badgeStyle: 'bg-blue-50 text-blue-700 border-blue-200/80',
        targetModuleId: 'webpage',
        targetModuleLabel: 'Web Pages',
      });
    } else {
      items.push(
        {
          id: 'web-admissions-notice',
          moduleName: 'News & Notices',
          actionLabel: 'Publish',
          actionStyle: 'text-blue-600',
          title: 'Publish Academic Year Admissions & Circular Banner',
          context: 'Homepage • Admissions Notice',
          badgeStyle: 'bg-blue-50 text-blue-700 border-blue-200/80',
          targetModuleId: 'webpage',
          targetModuleLabel: 'Web Pages',
        },
        {
          id: 'dept-timetable-update',
          moduleName: 'Departments',
          actionLabel: 'Upload',
          actionStyle: 'text-emerald-700',
          title: 'Upload Signed Academic Calendar & Semester Timetable PDF',
          context: 'Academic Records • All Departments',
          badgeStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
          targetModuleId: 'departments',
          targetModuleLabel: 'Departments',
        }
      );
    }

    return items;
  }, [mode, pendingDocs, reuploadDocs, draftDocs, currentUser, userDashboardLevel, userDepartment, userCollege, profile.shortName]);

  const societyUnits = profile.societyUnits || [];
  const societyColleges = societyUnits.filter((u) => u.unitType === 'college');
  const societySchools = societyUnits.filter((u) => u.unitType === 'school');

  const streamPill = (stream?: string) => {
    if (!stream) return null;
    const style =
      stream === 'Arts'
        ? 'bg-amber-50 text-amber-700 border-amber-200'
        : stream === 'Commerce'
        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
        : 'bg-blue-50 text-blue-700 border-blue-200';
    return (
      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${style}`}>
        {stream}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Main 2-Column Workspace: Left Content (8) + Right Vertical "My Tasks" (4) starting at lg */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ================================================================ */}
        {/* LEFT MAIN COLUMN (8 / 12)                                        */}
        {/* ================================================================ */}
        <div className={`${mode === 'multi_college_university' ? 'lg:col-span-12' : 'lg:col-span-8'} space-y-5 min-w-0`}>
          {/* 1. ROLE-ADAPTIVE TOP STRUCTURE CARD (Department View / Constituent College View / University or Institution View) */}
          {userDashboardLevel === 'department' && userDepartment ? (
            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50/90 via-white to-blue-50/30 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-xs shrink-0">
                    {getUnitIcon(userDepartment.name)}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-slate-900 truncate">
                      {userDepartment.name}
                    </h2>
                    {userCollege && (
                      <div className="inline-flex items-center gap-1.5 mt-0.5">
                        <InstitutionLogoBadge unitId={userCollege.id} size={18} />
                        <span className="text-[11px] font-semibold text-purple-700">
                          {userCollege.name}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {['hod', 'college_iqac', 'dean'].includes(currentUser?.roleId || '') && (
                    <button
                      type="button"
                      onClick={() => navigate('naac-latest-cycle-documents', 'Latest Cycle Documents')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve Documents</span>
                      {(() => {
                        const pendingApproveCount = scopedDocs.filter(
                          (d) => d.status !== 'university_verified' && d.status !== 'changes_requested'
                        ).length;
                        return pendingApproveCount > 0 ? (
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-white text-emerald-700">
                            {pendingApproveCount}
                          </span>
                        ) : null;
                      })()}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => navigate('naac-quick-drop', 'Quick Evidence Drop')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Upload Evidence</span>
                  </button>
                </div>
              </div>

              <div className="p-5 space-y-4">
                {/* 4 Crisp Live Department Counters */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div
                    onClick={() => navigate('naac-evidence-directory', 'Evidence Directory')}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/60 hover:bg-white hover:border-blue-300 p-3.5 transition-all cursor-pointer"
                  >
                    <div className="text-[11px] font-semibold text-slate-500">Uploaded</div>
                    <div className="text-xl font-extrabold text-slate-900 mt-1">
                      {scopedDocs.length}
                    </div>
                  </div>

                  <div
                    onClick={() => navigate('naac-evidence-directory', 'Evidence Directory')}
                    className="rounded-xl border border-amber-200/80 bg-amber-50/40 hover:bg-amber-50/70 p-3.5 transition-all cursor-pointer"
                  >
                    <div className="text-[11px] font-semibold text-amber-700">Pending Approval</div>
                    <div className="text-xl font-extrabold text-amber-800 mt-1">
                      {pendingDocs.length}
                    </div>
                  </div>

                  <div
                    onClick={() => navigate('naac-evidence-directory', 'Evidence Directory')}
                    className={`rounded-xl border p-3.5 transition-all cursor-pointer ${
                      reuploadDocs.length > 0
                        ? 'border-red-200/90 bg-red-50/50 hover:bg-red-50'
                        : 'border-slate-200/80 bg-slate-50/60 hover:bg-white'
                    }`}
                  >
                    <div
                      className={`text-[11px] font-semibold ${
                        reuploadDocs.length > 0 ? 'text-red-600' : 'text-slate-500'
                      }`}
                    >
                      Re-upload Needed
                    </div>
                    <div
                      className={`text-xl font-extrabold mt-1 ${
                        reuploadDocs.length > 0 ? 'text-red-700' : 'text-slate-900'
                      }`}
                    >
                      {reuploadDocs.length}
                    </div>
                  </div>

                  <div
                    onClick={() => navigate('naac-evidence-directory', 'Evidence Directory')}
                    className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 hover:bg-emerald-50/70 p-3.5 transition-all cursor-pointer"
                  >
                    <div className="text-[11px] font-semibold text-emerald-700">Verified</div>
                    <div className="text-xl font-extrabold text-emerald-800 mt-1">
                      {verifiedDocs.length}
                    </div>
                  </div>
                </div>

                {/* Read-only 1-Line Approval Path Preview */}
                {scopedWorkflows[0] && scopedWorkflows[0].stages.length > 0 && (
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-bold text-slate-500 uppercase tracking-wide shrink-0">
                      Approval Path:
                    </span>
                    {scopedWorkflows[0].stages.map((stage, idx) => (
                      <React.Fragment key={stage.id}>
                        <span className="font-semibold text-slate-700">
                          {stage.stepNumber}. {stage.customRoleTitle || stage.roleLabel}
                        </span>
                        {idx < scopedWorkflows[0].stages.length - 1 && (
                          <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>
            </section>
          ) : userDashboardLevel === 'college' && userCollege ? (
            /* CONSTITUENT COLLEGE LEVEL (College Dean / College IQAC — ONLY their college's departments!) */
            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('naac-latest-cycle-documents', 'Latest Cycle Documents')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve Documents</span>
                    {(() => {
                      const pendingApproveCount = scopedDocs.filter(
                        (d) =>
                          d.status !== 'university_verified' &&
                          d.status !== 'approved_by_school' &&
                          d.status !== 'changes_requested'
                      ).length;
                      return pendingApproveCount > 0 ? (
                        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-white text-emerald-700">
                          {pendingApproveCount}
                        </span>
                      ) : null;
                    })()}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('naac-quick-drop', 'Quick Evidence Drop')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Upload Evidence</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {userCollege.departments.map((dept, idx) => {
                    const visual = DEPT_VISUALS[idx % DEPT_VISUALS.length];
                    const deptDocs = scopedDocs.filter((d) =>
                      docMatchesDepartment(d, dept.name, dept.id)
                    );
                    const deptVerified = deptDocs.filter(
                      (d) => d.status === 'university_verified'
                    ).length;
                    return (
                      <div
                        key={dept.id}
                        onClick={() => setDrawerDeptId(dept.id)}
                        className={`group rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 ${visual.border}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${visual.iconBg}`}
                          >
                            {getUnitIcon(dept.name)}
                          </div>
                          <span className="text-[13px] font-bold text-slate-800 leading-snug group-hover:text-slate-950">
                            {dept.name}
                          </span>
                        </div>
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                            {deptDocs.length} Docs
                          </span>
                          <span className="font-medium text-slate-500 inline-flex items-center gap-1.5">
                            <span>Click to view</span>
                            <ArrowRight className="w-4 h-4 text-slate-500" />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          ) : (
            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50/90 via-white to-blue-50/30 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-xs ${
                    mode === 'multi_college_university'
                      ? 'bg-gradient-to-br from-violet-600 to-indigo-600'
                      : mode === 'educational_institute'
                      ? 'bg-gradient-to-br from-emerald-600 to-teal-600'
                      : 'bg-gradient-to-br from-blue-600 to-indigo-600'
                  }`}
                >
                  {mode === 'multi_college_university' ? (
                    <GraduationCap className="w-4 h-4" />
                  ) : mode === 'educational_institute' ? (
                    <Layers className="w-4 h-4" />
                  ) : (
                    <Building2 className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    {mode === 'multi_college_university'
                      ? `${profile.schools.length} Constituent Colleges`
                      : mode === 'educational_institute'
                      ? `${societyColleges.length} Colleges & ${societySchools.length} Schools`
                      : `${profile.departments.length} Departments`}
                  </h2>
                </div>
              </div>

              {mode === 'autonomous_college' && (
                <div className="flex items-center gap-1.5 text-[10px] font-bold">
                  <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/80">
                    Arts
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                    Commerce
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80">
                    Science
                  </span>
                </div>
              )}

              {mode === 'multi_college_university' && (
                <div className="flex items-center gap-2">
                  {selectedCollegeName ? (
                    <button
                      type="button"
                      onClick={() => setSelectedCollegeId('ALL')}
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer"
                      title="Show all 3 constituent colleges"
                    >
                      <span>Filtered: {selectedCollegeName}</span>
                      <span className="text-blue-500">✕</span>
                    </button>
                  ) : (
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200/80">
                      Click any college to filter
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onNavigate?.('naac-latest-cycle-documents', 'Latest Cycle Documents')}
                    className="inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-2xs transition-colors cursor-pointer"
                  >
                    <span>View Documents (7 RAF / Binary)</span>
                    <span>→</span>
                  </button>
                </div>
              )}

              {mode === 'educational_institute' && (
                <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setSocietyTab('all')}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      societyTab === 'all'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    All ({societyUnits.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSocietyTab('college')}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      societyTab === 'college'
                        ? 'bg-white text-emerald-700 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Colleges ({societyColleges.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSocietyTab('school')}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      societyTab === 'school'
                        ? 'bg-white text-amber-700 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Schools ({societySchools.length})
                  </button>
                </div>
              )}
            </div>

            <div className="p-5">
              {/* Affiliated & Autonomous College: Rich Tactile Department Cards */}
              {(mode === 'affiliated_college' || mode === 'autonomous_college') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                  {profile.departments.map((dept, idx) => {
                    const visual = DEPT_VISUALS[idx % DEPT_VISUALS.length];
                    const cleanName = dept.name.replace(/^Department of\s+/i, '');
                    return (
                      <div
                        key={dept.id}
                        className={`group relative rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-between gap-3 ${visual.border} ${visual.ring}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${visual.iconBg}`}
                          >
                            {getUnitIcon(cleanName)}
                          </div>
                          <span className="text-[13px] font-bold text-slate-800 leading-snug group-hover:text-slate-950 truncate">
                            {cleanName}
                          </span>
                        </div>
                        {mode === 'autonomous_college' && streamPill(dept.stream)}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Multi-College University: Section 1 — 3 Constituent Colleges with Clean Dept List & NAAC Readiness */}
              {mode === 'multi_college_university' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {profile.schools.map((college, idx) => {
                    const accent = COLLEGE_ACCENTS[idx % COLLEGE_ACCENTS.length];
                    const isSelected = selectedCollegeId === college.id;
                    const isDimmed = selectedCollegeId !== 'ALL' && !isSelected;
                    const colDocs = activeCycleDocs.filter((d) => d.schoolId === college.id);
                    const colVerified = colDocs.filter((d) => d.status === 'university_verified').length;
                    const colPct = colDocs.length > 0 ? Math.round((colVerified / colDocs.length) * 100) : 0;

                    const cleanDeptName = (name: string): string => {
                      const map: Record<string, string> = {
                        'Computer Science & Engineering': 'Computer Science',
                        'Mechanical Engineering': 'Mechanical Engg.',
                        'Master of Business Administration (MBA)': 'MBA',
                        'Bachelor of Business Administration (BBA)': 'BBA',
                        'Financial Markets & Analytics': 'Financial Markets',
                        'User Experience (UX) Design': 'UX Design',
                        'Journalism & Mass Communication': 'Journalism & Media',
                        'Visual Communication': 'Visual Comm.',
                      };
                      return map[name] || name.replace(/^Department of\s+/i, '');
                    };

                    return (
                      <div
                        key={college.id}
                        onClick={() =>
                          setDrawerSchoolId(college.id)
                        }
                        className={`group rounded-xl border bg-white p-4 transition-all duration-200 flex flex-col justify-between h-full cursor-pointer ${
                          isSelected
                            ? 'border-blue-500 ring-2 ring-blue-100 shadow-md -translate-y-0.5'
                            : isDimmed
                            ? 'border-slate-200/80 opacity-60 hover:opacity-100 hover:border-blue-300'
                            : 'border-slate-200/80 shadow-2xs hover:shadow-md hover:-translate-y-0.5 hover:border-blue-300'
                        }`}
                      >
                        <div>
                          {/* Crisp Emblem + College Name + Subtitle */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-3 min-w-0">
                              <InstitutionLogoBadge unitId={college.id} size={42} />
                              <div className="min-w-0">
                                <div className="text-[13.5px] font-bold text-slate-900 leading-snug group-hover:text-blue-700 transition-colors">
                                  {college.name}
                                </div>
                                <div className="text-[11px] font-medium text-slate-400 mt-0.5">
                                  {college.code} • {college.departments.length} Departments
                                </div>
                              </div>
                            </div>
                            {isSelected && (
                              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                            )}
                          </div>

                          {/* Clean Department List (No HOD / No Extra Clutter) */}
                          <ul className="mt-3.5 space-y-1.5">
                            {college.departments.map((dept) => (
                              <li
                                key={dept.id}
                                title={dept.name}
                                className="flex items-center gap-2 text-xs font-medium text-slate-600"
                              >
                                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${accent.dot}`} />
                                <span className="truncate">{cleanDeptName(dept.name)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* NAAC Readiness Strip */}
                        <div className="pt-3 mt-3.5 border-t border-slate-100">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                              {colDocs.length}  Docs
                            </span>
                            <span className="font-medium text-slate-500 inline-flex items-center gap-1.5">
                              <span>View details</span>
                              <ArrowRight className="w-4 h-4 text-slate-500" />
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Educational Institute: 7 Independent Colleges + 3 Schools */}
              {mode === 'educational_institute' && (
                <div className="space-y-5">
                  {(societyTab === 'all' || societyTab === 'college') && (
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{societyColleges.length} Independent Colleges</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                        {societyColleges.map((unit) => (
                          <div
                            key={unit.id}
                            className="group rounded-xl border border-slate-200/80 bg-white px-3.5 py-3 shadow-2xs hover:shadow-md hover:border-blue-300 hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-3"
                          >
                            <InstitutionLogoBadge unitId={unit.id} size={42} />
                            <div className="min-w-0">
                              <span className="block text-[12.5px] font-bold text-slate-800 leading-snug group-hover:text-slate-950">
                                {unit.name}
                              </span>
                              <span className="block text-[10.5px] font-medium text-slate-400 mt-0.5 truncate">
                                {unit.code} • {unit.affiliationOrBoard.split('•')[0].trim()}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {(societyTab === 'all' || societyTab === 'school') && (
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                        <School className="w-3.5 h-3.5 text-amber-600" />
                        <span>{societySchools.length} Schools</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {societySchools.map((unit) => (
                          <div
                            key={unit.id}
                            className="group rounded-xl border border-slate-200/80 bg-white px-3.5 py-3 shadow-2xs hover:shadow-md hover:border-amber-300 hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-3"
                          >
                            <InstitutionLogoBadge unitId={unit.id} size={42} />
                            <div className="min-w-0">
                              <div className="text-[12.5px] font-bold text-slate-800 truncate group-hover:text-slate-950">
                                {unit.name}
                              </div>
                              {unit.gradeRange && (
                                <div className="text-[10.5px] font-semibold text-amber-700 mt-0.5">
                                  {unit.gradeRange}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
          )}

          {/* 1B. MULTI-COLLEGE UNIVERSITY: NAAC READINESS ANALYTICS (Live Graphs synced with selected college) */}
          {mode === 'multi_college_university' && userDashboardLevel === 'institution' && (() => {
            const visibleSchools =
              selectedCollegeId === 'ALL'
                ? profile.schools
                : profile.schools.filter((s) => s.id === selectedCollegeId);

            const analyticsDocs =
              selectedCollegeId === 'ALL'
                ? activeCycleDocs
                : activeCycleDocs.filter((d) => d.schoolId === selectedCollegeId);

            const countByStatus = (list: NaacEvidenceDocument[]) => {
              let verified = 0;
              let inReview = 0;
              let reupload = 0;
              list.forEach((d) => {
                if (d.status === 'university_verified') verified += 1;
                else if (d.status === 'changes_requested') reupload += 1;
                else inReview += 1;
              });
              return { total: list.length, verified, inReview, reupload };
            };

            // Graph 1: Criterion-wise (C1–C7 for RAF) or Attribute-wise (A1–A10 for Binary) Coverage
            const activeCycleIsBinary = activeCycle?.regime === 'binary_10';
            const activeFrameworkUnits = getActiveNaacFrameworkLists(
              mode,
              activeCycleIsBinary ? 'binary_10' : 'raf_7',
              activeCycle?.id
            ).criteria;
            const criterionBars = activeFrameworkUnits.map((crit, idx) => {
              const cNum = idx + 1;
              const matched = analyticsDocs.filter((d) => {
                const cc = (d.criterionCode || '').toLowerCase();
                const mc = d.metricCode || '';
                return (
                  cc === crit.code.toLowerCase() ||
                  cc === `attribute ${cNum}` ||
                  cc === `criterion ${cNum}` ||
                  mc.startsWith(`${cNum}.`)
                );
              });
              return {
                shortCode: activeCycleIsBinary ? `A${cNum}` : `C${cNum}`,
                code: crit.code,
                name: crit.name,
                ...countByStatus(matched),
              };
            });
            const maxCritDocs = Math.max(1, ...criterionBars.map((b) => b.total));

            // Graph 2: Department-wise Submissions
            const shortDeptLabel = (name: string): string => {
              const map: Record<string, string> = {
                'Computer Science & Engineering': 'Computer Science',
                'Mechanical Engineering': 'Mechanical Engg.',
                'Master of Business Administration (MBA)': 'MBA',
                'Bachelor of Business Administration (BBA)': 'BBA',
                'Financial Markets & Analytics': 'Financial Markets',
                'User Experience (UX) Design': 'UX Design',
                'Journalism & Mass Communication': 'Journalism & Media',
                'Visual Communication': 'Visual Comm.',
              };
              return map[name] || name.replace(/^Department of\s+/i, '');
            };

            const deptBars = visibleSchools.flatMap((school) => {
              const schoolIdx = profile.schools.findIndex((s) => s.id === school.id);
              const accent = COLLEGE_ACCENTS[Math.max(0, schoolIdx) % COLLEGE_ACCENTS.length];
              return school.departments.map((dept) => {
                const matched = analyticsDocs.filter(
                  (d) =>
                    d.schoolId === school.id &&
                    docMatchesDepartment(d, dept.name, dept.id, dept.code)
                );
                return {
                  id: dept.id,
                  label: shortDeptLabel(dept.name),
                  fullName: dept.name,
                  schoolCode: school.code,
                  schoolName: school.name,
                  dotClass: accent.dot,
                  ...countByStatus(matched),
                };
              });
            });
            const maxDeptDocs = Math.max(1, ...deptBars.map((b) => b.total));
            const totals = countByStatus(analyticsDocs);

            return (
              <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50/90 via-white to-blue-50/30 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-xs">
                      <BarChart3 className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        NAAC Readiness Analytics
                      </h2>
                    </div>
                  </div>

                  {/* College Filter Dropdown for Graph */}
                  <select
                    value={selectedCollegeId}
                    onChange={(e) => setSelectedCollegeId(e.target.value)}
                    className="text-xs font-semibold text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-400 cursor-pointer"
                  >
                    <option value="ALL">All Constituent Colleges</option>
                    {profile.schools.map((school) => (
                      <option key={school.id} value={school.id}>
                        {school.name} ({school.code})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Shared Compact Status Legend */}
                <div className="px-5 py-2.5 bg-slate-50/60 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex flex-wrap items-center gap-3.5 text-slate-600 font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
                      Verified ({totals.verified})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-amber-400" />
                      In Review ({totals.inReview})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-rose-500" />
                      Re-upload ({totals.reupload})
                    </span>
                  </div>
                  <span className="font-bold text-slate-700">
                    {totals.total} Total {totals.total === 1 ? 'Doc' : 'Docs'}
                  </span>
                </div>

                {/* Two Live Side-by-Side Graphs */}
                <div className="p-5 grid grid-cols-1 xl:grid-cols-2 gap-5">
                  {/* Graph 1: Criterion-wise (C1–C7) or Attribute-wise (A1–A10) Stacked Bar Chart */}
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-slate-800">
                        {activeCycleIsBinary
                          ? 'Attribute-wise Coverage (A1–A10)'
                          : 'Criterion-wise Coverage (C1–C7)'}
                      </span>
                      <span className="text-[10.5px] font-semibold text-slate-400">
                        {activeCycleIsBinary ? 'Binary Attributes' : 'NAAC Criteria'}
                      </span>
                    </div>

                    <div className="relative h-44 flex items-end justify-between gap-2 pt-5 pb-1 px-1">
                      {/* Subtle Horizontal Grid Lines */}
                      <div className="pointer-events-none absolute inset-x-0 top-5 bottom-6 flex flex-col justify-between">
                        <div className="border-t border-dashed border-slate-200/80" />
                        <div className="border-t border-dashed border-slate-200/80" />
                        <div className="border-t border-slate-200" />
                      </div>

                      {criterionBars.map((bar) => {
                        const heightPct =
                          bar.total > 0 ? Math.max(12, Math.round((bar.total / maxCritDocs) * 100)) : 0;
                        const verPct = bar.total > 0 ? (bar.verified / bar.total) * 100 : 0;
                        const revPct = bar.total > 0 ? (bar.inReview / bar.total) * 100 : 0;
                        const reuPct = bar.total > 0 ? (bar.reupload / bar.total) * 100 : 0;

                        return (
                          <div
                            key={bar.shortCode}
                            onClick={() => navigate('naac-evidence-directory', 'Evidence Directory')}
                            title={`${bar.code}: ${bar.name}\nTotal: ${bar.total} • Verified: ${bar.verified} • In Review: ${bar.inReview} • Re-upload: ${bar.reupload}`}
                            className="relative z-10 flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
                          >
                            <span
                              className={`text-[10.5px] font-bold mb-1 ${
                                bar.total > 0
                                  ? 'text-slate-700 group-hover:text-blue-700'
                                  : 'text-slate-300'
                              }`}
                            >
                              {bar.total}
                            </span>

                            <div className="w-full max-w-[30px] h-28 flex items-end justify-center">
                              {bar.total > 0 ? (
                                <div
                                  className="w-full rounded-t-md overflow-hidden flex flex-col-reverse shadow-2xs group-hover:ring-2 group-hover:ring-blue-300 transition-all"
                                  style={{ height: `${heightPct}%` }}
                                >
                                  {bar.verified > 0 && (
                                    <div
                                      className="w-full bg-emerald-500"
                                      style={{ height: `${verPct}%` }}
                                    />
                                  )}
                                  {bar.inReview > 0 && (
                                    <div
                                      className="w-full bg-amber-400"
                                      style={{ height: `${revPct}%` }}
                                    />
                                  )}
                                  {bar.reupload > 0 && (
                                    <div
                                      className="w-full bg-rose-500"
                                      style={{ height: `${reuPct}%` }}
                                    />
                                  )}
                                </div>
                              ) : (
                                <div className="w-full h-1 rounded-full bg-slate-200/80" />
                              )}
                            </div>

                            <span className="mt-1.5 text-[11px] font-bold text-slate-500 group-hover:text-slate-900">
                              {bar.shortCode}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Graph 2: Department-wise Horizontal Stacked Bar Chart */}
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-bold text-slate-800">
                        Department-wise Submissions
                      </span>
                      <span className="text-[10.5px] font-semibold text-slate-400">
                        {deptBars.length} {deptBars.length === 1 ? 'Dept' : 'Depts'}
                      </span>
                    </div>

                    <div className={deptBars.length <= 4 ? 'space-y-3.5 my-auto' : 'space-y-2.5'}>
                      {deptBars.map((row) => {
                        const totalWidthPct =
                          row.total > 0 ? Math.max(8, Math.round((row.total / maxDeptDocs) * 100)) : 0;
                        const verPct = row.total > 0 ? (row.verified / row.total) * 100 : 0;
                        const revPct = row.total > 0 ? (row.inReview / row.total) * 100 : 0;
                        const reuPct = row.total > 0 ? (row.reupload / row.total) * 100 : 0;

                        return (
                          <div
                            key={row.id}
                            onClick={() => navigate('naac-evidence-directory', 'Evidence Directory')}
                            title={`${row.fullName} (${row.schoolName})\nTotal: ${row.total} • Verified: ${row.verified} • In Review: ${row.inReview} • Re-upload: ${row.reupload}`}
                            className="group flex items-center gap-2.5 cursor-pointer"
                          >
                            <div className="w-32 sm:w-36 flex items-center gap-1.5 min-w-0 shrink-0">
                              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${row.dotClass}`} />
                              <span className="text-[11.5px] font-semibold text-slate-700 group-hover:text-blue-700 truncate">
                                {row.label}
                              </span>
                            </div>

                            <div className="flex-1 h-2.5 rounded-full bg-slate-200/70 overflow-hidden">
                              {row.total > 0 && (
                                <div
                                  className="h-full rounded-full overflow-hidden flex transition-all duration-300"
                                  style={{ width: `${totalWidthPct}%` }}
                                >
                                  {row.verified > 0 && (
                                    <div
                                      className="h-full bg-emerald-500"
                                      style={{ width: `${verPct}%` }}
                                    />
                                  )}
                                  {row.inReview > 0 && (
                                    <div
                                      className="h-full bg-amber-400"
                                      style={{ width: `${revPct}%` }}
                                    />
                                  )}
                                  {row.reupload > 0 && (
                                    <div
                                      className="h-full bg-rose-500"
                                      style={{ width: `${reuPct}%` }}
                                    />
                                  )}
                                </div>
                              )}
                            </div>

                            <span
                              className={`w-7 text-right text-[11px] font-bold shrink-0 ${
                                row.total > 0 ? 'text-slate-700' : 'text-slate-300'
                              }`}
                            >
                              {row.total}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            );
          })()}

          {/* EDUCATIONAL INSTITUTE: College NAAC Accreditation Tracker (each college has its own SSR & flows) */}
          {mode === 'educational_institute' ? (
            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50/90 via-white to-emerald-50/30 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-xs">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      College NAAC Accreditation &amp; Next Cycle
                    </h2>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-slate-500">
                  Each college manages its own SSR cycle &amp; approval flow
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="py-3 pl-5 pr-3">College</th>
                      <th className="py-3 px-3">Grade</th>
                      <th className="py-3 px-3">CGPA Score</th>
                      <th className="py-3 pl-3 pr-5 text-right">Next Cycle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {societyColleges.map((college) => {
                      const grade = college.naacGrade || '—';
                      const gradeClass =
                        grade === 'A+' || grade === 'A++'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : grade === 'A'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : grade === 'B++'
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                          : grade === 'N/A'
                          ? 'bg-slate-100 text-slate-500 border-slate-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200';

                      const cycleBadgeClass =
                        college.nextCycleStatus === 'due_soon'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : college.nextCycleStatus === 'in_progress'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : college.nextCycleStatus === 'not_applicable'
                          ? 'bg-slate-50 text-slate-500 border-slate-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200';

                      return (
                        <tr
                          key={college.id}
                          className="hover:bg-slate-50/80 transition-colors"
                        >
                          <td className="py-3 pl-5 pr-3">
                            <div className="flex items-center gap-3 min-w-[200px]">
                              <InstitutionLogoBadge unitId={college.id} size={34} />
                              <div className="min-w-0">
                                <div className="font-bold text-slate-800 leading-snug">
                                  {college.name}
                                </div>
                                <div className="text-[11px] text-slate-400 font-medium">
                                  {college.naacCycle}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${gradeClass}`}
                            >
                              {grade}
                            </span>
                          </td>

                          <td className="py-3 px-3 whitespace-nowrap">
                            {college.naacScore && college.naacScore !== '—' ? (
                              <span className="font-mono font-bold text-slate-900 text-[12.5px]">
                                {college.naacScore}
                                <span className="text-slate-400 font-normal text-[11px]">
                                  {' '}
                                  / 4.00
                                </span>
                              </span>
                            ) : (
                              <span className="text-slate-400 font-medium">—</span>
                            )}
                          </td>

                          <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${cycleBadgeClass}`}
                            >
                              <Calendar className="w-3 h-3 shrink-0" />
                              {college.nextCycleDue}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          ) : (
            <>
              {/* 2. SSR CYCLES */}
              <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50/90 via-white to-indigo-50/30 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white flex items-center justify-center shadow-xs">
                  <FolderKanban className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-bold text-slate-900">SSR Cycles</h2>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                  {cycles.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate('naac-ssr-cycle', 'SSR Cycles')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer group"
              >
                <span>Open SSR Cycles</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            <div className="p-5">
              {cycles.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 py-8 px-4 text-center">
                  <p className="text-xs font-semibold text-slate-600">
                    No active SSR cycles for this institution.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('naac-ssr-cycle', 'SSR Cycles')}
                    className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs cursor-pointer transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Initiate Cycle</span>
                  </button>
                </div>
              ) : (() => {
                const activeCycle = cycles.find((c) => c.status === 'Active') || cycles[0];
                const pastCycles = cycles.filter((c) => c.id !== activeCycle.id);
                const total = scopedDocs.length;
                const verified = verifiedDocs.length;
                const inReview = pendingDocs.length;
                const verifiedPct = total > 0 ? Math.round((verified / total) * 100) : 0;
                const reviewPct = total > 0 ? Math.round((inReview / total) * 100) : 0;

                return (
                  <div className="space-y-4">
                    {/* Latest / Active Cycle — Full Interactive Progress Card */}
                    <div
                      onClick={() =>
                        navigate(
                          `naac-cycle-${activeCycle.id}`,
                          activeCycle.cycleNumber || 'SSR Cycle'
                        )
                      }
                      className="relative rounded-xl border border-slate-200/90 hover:border-indigo-300 bg-gradient-to-br from-white via-white to-indigo-50/30 p-4 shadow-2xs hover:shadow-md transition-all duration-200 cursor-pointer group overflow-hidden"
                    >
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-600 to-indigo-600" />

                      <div className="pl-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[15px] font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                              {activeCycle.cycleNumber}
                            </span>
                            <span className="text-xs font-semibold text-slate-500">
                              {activeCycle.yearFrom} – {activeCycle.yearTo}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                activeCycle.status === 'Completed'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : activeCycle.status === 'Submitted'
                                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                  : 'bg-blue-50 text-blue-700 border-blue-200'
                              }`}
                            >
                              {activeCycle.status}
                            </span>
                            <span
                              className={`text-[10.5px] font-bold px-2 py-0.5 rounded-md border ${
                                activeCycle.regime === 'binary_10'
                                  ? 'bg-purple-50 text-purple-700 border-purple-200'
                                  : 'bg-[#0f2748] text-white border-[#0f2748]'
                              }`}
                            >
                              {activeCycle.regime === 'binary_10'
                                ? 'Binary · 10 Attributes'
                                : 'RAF · 7 Criteria'}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700">
                              <FileText className="w-3 h-3 text-slate-500" />
                              {total} Docs
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200/70">
                              <Clock className="w-3 h-3 text-amber-500" />
                              {inReview} In Review
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                              {verified} Verified
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right hidden sm:block">
                            <div className="text-sm font-extrabold text-indigo-700">
                              {verifiedPct}%
                            </div>
                            <div className="text-[10px] font-semibold text-slate-400">
                              Verified
                            </div>
                          </div>
                          <div className="w-8 h-8 rounded-lg bg-slate-50 group-hover:bg-blue-600 group-hover:text-white text-slate-400 flex items-center justify-center transition-colors">
                            <ChevronRight className="w-4 h-4" />
                          </div>
                        </div>
                      </div>

                      <div className="pl-2 mt-3.5">
                        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden flex">
                          {verifiedPct > 0 && (
                            <div
                              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                              style={{ width: `${verifiedPct}%` }}
                            />
                          )}
                          {reviewPct > 0 && (
                            <div
                              className="h-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-500"
                              style={{ width: `${Math.max(reviewPct, 4)}%` }}
                            />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Previous Cycles — Compact Accreditation History (Grade & CGPA Score) */}
                    {pastCycles.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Previous Cycles
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {pastCycles.map((cycle) => {
                            const grade = cycle.naacGrade || 'A';
                            const score = cycle.naacScore || '3.12';
                            const gradeStyle =
                              grade === 'A++' || grade === 'A+'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-blue-50 text-blue-700 border-blue-200';

                            return (
                              <div
                                key={cycle.id}
                                onClick={() =>
                                  navigate(
                                    `naac-cycle-${cycle.id}`,
                                    cycle.cycleNumber || 'SSR Cycle'
                                  )
                                }
                                className="rounded-xl border border-slate-200/80 hover:border-blue-300 bg-slate-50/60 hover:bg-white px-3.5 py-3 transition-all cursor-pointer flex items-center justify-between gap-3 group"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-xs font-bold text-slate-800 group-hover:text-blue-700 truncate">
                                      {cycle.cycleNumber}
                                    </span>
                                    <span
                                      className={`text-[9.5px] font-bold px-1.5 py-0.2 rounded border shrink-0 ${
                                        cycle.regime === 'binary_10'
                                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                                          : 'bg-[#0f2748] text-white border-[#0f2748]'
                                      }`}
                                    >
                                      {cycle.regime === 'binary_10'
                                        ? 'Binary · 10 Attributes'
                                        : 'RAF · 7 Criteria'}
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-slate-400 font-medium mt-0.5">
                                    {cycle.yearFrom} – {cycle.yearTo}
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <span
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${gradeStyle}`}
                                  >
                                    <Award className="w-3 h-3" />
                                    Grade {grade}
                                  </span>
                                  <span className="font-mono text-xs font-bold text-slate-800">
                                    {score}
                                    <span className="text-[10px] font-normal text-slate-400">/4</span>
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </section>

          {/* 3. APPROVER FLOWS (Hidden for Department-level users; read-only for College-level users) */}
          {userDashboardLevel !== 'department' && (
          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50/90 via-white to-purple-50/30 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-600 to-violet-600 text-white flex items-center justify-center shadow-xs">
                  <GitBranch className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-bold text-slate-900">
                  {userDashboardLevel === 'college' ? 'Applicable Approver Flow' : 'Approver Flows'}
                </h2>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200/70">
                  {scopedWorkflows.length}
                </span>
              </div>
              {userDashboardLevel === 'institution' && (
                <button
                  type="button"
                  onClick={() => navigate('approval-flow', 'Approver Flow')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer group"
                >
                  <span>Configure</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
              )}
            </div>

            <div className="p-5">
              {scopedWorkflows.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 py-8 px-4 text-center">
                  <p className="text-xs font-semibold text-slate-600">
                    No active approver flows configured.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('approval-flow', 'Approver Flow')}
                    className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shadow-xs cursor-pointer transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Flow</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {scopedWorkflows.map((wf) => (
                    <div
                      key={wf.id}
                      onClick={() => navigate('approval-flow', 'Approver Flow')}
                      className="rounded-xl border border-slate-200/90 hover:border-purple-300 bg-gradient-to-br from-white to-purple-50/20 p-4 shadow-2xs hover:shadow-md transition-all duration-200 cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-[13.5px] font-bold text-slate-900 group-hover:text-purple-800 truncate">
                            {wf.workflowTitle?.trim() || wf.scopeTargetName || wf.moduleName}
                          </span>
                          <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200/80 shrink-0">
                            {wf.moduleName}
                          </span>
                        </div>
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200/60 shrink-0">
                          {wf.stages.length} {wf.stages.length === 1 ? 'Step' : 'Steps'}
                        </span>
                      </div>

                      {/* Actual Approval Steps Only */}
                      <div className="flex flex-wrap items-center gap-2">
                        {wf.stages.map((stage, idx) => (
                          <React.Fragment key={stage.id}>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 shadow-2xs text-[11.5px] font-semibold text-slate-800">
                              <span className="w-4 h-4 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                                {stage.stepNumber}
                              </span>
                              <span>{stage.customRoleTitle || stage.roleLabel}</span>
                            </span>
                            {idx < wf.stages.length - 1 && (
                              <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
          )}
            </>
          )}
        </div>

        {/* ================================================================ */}
        {/* RIGHT VERTICAL SECTION: MY TASKS (4 / 12 — aligned flush with top, or Drawer in Multi-College University) */}
        {(mode !== 'multi_college_university' || isTasksDrawerOpen) && (
        <aside
          onClick={mode === 'multi_college_university' ? () => setIsTasksDrawerOpen(false) : undefined}
          className={mode === 'multi_college_university' ? 'fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]' : 'lg:col-span-4 lg:sticky lg:top-0 self-start'}
        >
          <div
            onClick={mode === 'multi_college_university' ? (e) => e.stopPropagation() : undefined}
            className={mode === 'multi_college_university' ? 'w-full max-w-md bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right' : 'bg-white rounded-2xl border border-slate-200/90 shadow-xs flex flex-col overflow-hidden min-h-[560px] max-h-[calc(100vh-7.5rem)]'}
          >
            {/* Clean Light Header — Universal My Tasks (no NAAC-only tabs) */}
            <div className="px-4 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50/90 via-white to-blue-50/30 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-xs">
                  <ListChecks className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-bold text-slate-900">My Tasks</h2>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/70">
                  {unifiedTasks.length}
                </span>
              </div>
              <span className="text-[11px] text-slate-400 font-medium truncate max-w-[120px]">
                {currentUser?.name || 'Super Admin'}
              </span>
            </div>

            {/* Unified Scrollable Task Feed */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-slate-50/50">
              {unifiedTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-16 px-6">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center mb-3 shadow-2xs">
                    <Inbox className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-bold text-slate-800">All caught up</p>
                  <p className="text-xs text-slate-400 mt-1 max-w-[210px] leading-relaxed">
                    New tasks across documents, website updates, and approvals will appear here.
                  </p>
                </div>
              ) : (
                unifiedTasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => navigate(task.targetModuleId, task.targetModuleLabel)}
                    className="rounded-xl bg-white border border-slate-200/80 hover:border-blue-300 hover:shadow-sm transition-all p-3.5 cursor-pointer group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center text-[10.5px] font-bold px-2.5 py-0.5 rounded-full border ${task.badgeStyle}`}
                      >
                        {task.moduleName}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <span className={`text-[10.5px] font-bold ${task.actionStyle}`}>
                          {task.actionLabel}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </div>

                    <p className="text-xs font-bold text-slate-800 mt-2 line-clamp-2 leading-snug group-hover:text-blue-700 transition-colors">
                      {task.title}
                    </p>

                    <p className="text-[11px] text-slate-400 font-medium mt-1 truncate">
                      {task.context}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Subtle Footer */}
            <div className="px-4 py-2.5 bg-white border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span>Tasks across all modules</span>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-600">{unifiedTasks.length} open</span>
                {mode === 'multi_college_university' && (
                  <button
                    type="button"
                    onClick={() => setIsTasksDrawerOpen(false)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] cursor-pointer"
                  >
                    Close
                  </button>
                )}
              </div>
            </div>
          </div>
        </aside>
        )}
      </div>

      {/* School NAAC Status Drawer */}
      {drawerSchoolId && (() => {
        const school = profile.schools.find((s) => s.id === drawerSchoolId);
        if (!school) return null;
        const schoolDocs = activeCycleDocs.filter((d) => d.schoolId === school.id);
        const verifiedCount = schoolDocs.filter((d) => d.status === 'university_verified').length;
        const inReviewCount = schoolDocs.filter((d) => d.status !== 'university_verified' && d.status !== 'changes_requested').length;
        const reuploadCount = schoolDocs.filter((d) => d.status === 'changes_requested').length;
        const pct = schoolDocs.length > 0 ? Math.round((verifiedCount / schoolDocs.length) * 100) : 0;

        return (
          <div
            onClick={() => setDrawerSchoolId(null)}
            className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right"
            >
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                    {school.code} • School NAAC Status
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">{school.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerSchoolId(null)}
                  className="px-2.5 py-1 rounded-lg text-xs font-bold text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="p-5 space-y-5 overflow-y-auto flex-1">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                      College IQAC Coordinator
                    </div>
                    <div className="text-xs font-bold text-slate-900">
                      {school.deanName || 'College IQAC Coordinator'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setRemindedSchoolId(school.id);
                      setTimeout(() => setRemindedSchoolId(null), 2500);
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      remindedSchoolId === school.id
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
                    }`}
                    title="Send NAAC reminder to College IQAC Coordinator"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>{remindedSchoolId === school.id ? 'Reminded ✓' : 'Remind'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200/80 text-center">
                    <div className="text-lg font-extrabold text-emerald-700">{verifiedCount}</div>
                    <div className="text-[10.5px] font-semibold text-emerald-800">Verified</div>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-center">
                    <div className="text-lg font-extrabold text-amber-700">{inReviewCount}</div>
                    <div className="text-[10.5px] font-semibold text-amber-800">In Review</div>
                  </div>
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200/80 text-center">
                    <div className="text-lg font-extrabold text-rose-700">{reuploadCount}</div>
                    <div className="text-[10.5px] font-semibold text-rose-800">Re-upload</div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>NAAC Readiness</span>
                    <span className="text-emerald-700">{pct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-800">
                    Departments ({school.departments.length})
                  </div>
                  <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
                    {school.departments.map((dept) => {
                      const deptDocs = schoolDocs.filter((d) =>
                        docMatchesDepartment(d, dept.name, dept.id, dept.code)
                      ).length;
                      return (
                        <div key={dept.id} className="px-3.5 py-2.5 flex items-center justify-between text-xs">
                          <div>
                            <div className="font-semibold text-slate-900">{dept.name}</div>
                            <div className="text-[11px] text-slate-500">HOD: {dept.hodName}</div>
                          </div>
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                              deptDocs > 0
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {deptDocs} Docs
                          </span>
                        </div>
                      );
                    })}
                    {(() => {
                      const unassignedCount = schoolDocs.filter(
                        (d) =>
                          !school.departments.some((dept) =>
                            docMatchesDepartment(d, dept.name, dept.id, dept.code)
                          )
                      ).length;
                      if (unassignedCount === 0) return null;
                      return (
                        <div className="px-3.5 py-2.5 flex items-center justify-between text-xs bg-slate-50/70">
                          <div>
                            <div className="font-semibold text-slate-700">School-level / General</div>
                            <div className="text-[11px] text-slate-500">Not mapped to a specific department</div>
                          </div>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                            {unassignedCount} Docs
                          </span>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDrawerSchoolId(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerSchoolId(null);
                    onNavigate?.('naac-latest-cycle-documents', 'Latest Cycle Documents');
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  View School Documents →
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Department NAAC Progress Drawer (College Coordinator) */}
      {drawerDeptId && userCollege && (() => {
        const dept = userCollege.departments.find((d) => d.id === drawerDeptId);
        if (!dept) return null;
        const deptDocs = scopedDocs.filter((d) => docMatchesDepartment(d, dept.name, dept.id, dept.code));
        const verifiedCount = deptDocs.filter((d) => d.status === 'university_verified').length;
        const inReviewCount = deptDocs.filter((d) => d.status !== 'university_verified' && d.status !== 'changes_requested').length;
        const reuploadCount = deptDocs.filter((d) => d.status === 'changes_requested').length;

        return (
          <div
            onClick={() => setDrawerDeptId(null)}
            className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right"
            >
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-purple-600">
                    {dept.code || 'DEPT'} • Department NAAC Progress
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">{dept.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerDeptId(null)}
                  className="px-2.5 py-1 rounded-lg text-xs font-bold text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="p-5 space-y-5 overflow-y-auto flex-1">
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200/80 text-center">
                    <div className="text-lg font-extrabold text-emerald-700">{verifiedCount}</div>
                    <div className="text-[10.5px] font-semibold text-emerald-800">Verified</div>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-center">
                    <div className="text-lg font-extrabold text-amber-700">{inReviewCount}</div>
                    <div className="text-[10.5px] font-semibold text-amber-800">In Review</div>
                  </div>
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200/80 text-center">
                    <div className="text-lg font-extrabold text-rose-700">{reuploadCount}</div>
                    <div className="text-[10.5px] font-semibold text-rose-800">Re-upload</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-800">
                    NAAC Progress by Criterion (C1–C7)
                  </div>
                  <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
                    {[1, 2, 3, 4, 5, 6, 7].map((cNum) => {
                      const critLabel = `Criterion ${cNum}`;
                      const critDocs = deptDocs.filter(
                        (d) => (d.criterionCode || 'Criterion 1').toLowerCase() === critLabel.toLowerCase()
                      );
                      const critVerified = critDocs.filter((d) => d.status === 'university_verified').length;
                      return (
                        <div key={cNum} className="px-3.5 py-2.5 flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800">{critLabel}</span>
                          <div className="flex items-center gap-2">
                            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${critDocs.length > 0 ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                              {critDocs.length} Docs
                            </span>
                            {critVerified > 0 && (
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                                {critVerified} Verified
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDrawerDeptId(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerDeptId(null);
                    navigate('naac-evidence-directory', 'Evidence Directory');
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  View Department Documents →
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
