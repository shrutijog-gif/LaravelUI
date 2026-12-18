import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  ClipboardList,
  Users,
  BarChart3,
  Play,
  Copy,
  Check,
  Search,
  Star,
  Download,
  MessageSquare,
  X,
  BookOpen,
  Settings,
  Home,
  GraduationCap,
} from 'lucide-react';
import {
  FeedbackForm,
  FeedbackQuestion,
  TeacherCourseMapping,
  CourseSessionType,
  FeedbackSubmission,
  getQuestionRatingScale,
  getStoredFeedbackForms,
  getVisibleFeedbackForms,
  getFormStatusForYear,
  saveFeedbackForms,
  getStoredTeacherMappings,
  saveTeacherMappings,
  getStoredFeedbackSubmissions,
  computeTeacherScorecards,
  getStoredFeedbackStudents,
  getStoredStudentCompletions,
} from '../../../data/feedbackData';
import { getStoredInstitutionMode } from '../../../data/institutionHierarchyData';
import { getStoredUsers } from '../../../data/userRoleData';
import { getStoredAuthUser } from '../../../services/authService';
import { EditActionButton, DeleteActionButton } from '../../common/RowActionButtons';
import { FeedbackFormBuilderDrawer } from './FeedbackFormBuilderDrawer';
import { FeedbackQuestionsTab } from './FeedbackQuestionsTab';
import { StudentFeedbackFillModal } from './StudentFeedbackFillModal';
import { StudentInvitesDrawer } from './StudentInvitesDrawer';

type WorkspaceTab = 'questions' | 'mapping' | 'analysis';

const ACADEMIC_YEARS = ['2026-27', '2025-26', '2024-25'];
const CLASS_YEAR_OPTIONS = [
  'First Year',
  'Second Year',
  'Third Year',
  'Fourth Year',
  'PG Part I',
  'PG Part II',
];
const DIVISION_OPTIONS = ['Div A', 'Div B', 'Div C', 'Div D'];

interface FeedbackModuleProps {
  initialFormId?: string | null;
  onSelectForm?: (formId: string | null, label?: string) => void;
}

export const FeedbackModule: React.FC<FeedbackModuleProps> = ({
  initialFormId = null,
  onSelectForm,
}) => {
  const [selectedFormId, setSelectedFormId] = useState<string | null>(initialFormId);
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('questions');
  const [academicYear, setAcademicYear] = useState<string>('2026-27');
  const [selectedTerm, setSelectedTerm] = useState<'Odd Semester' | 'Even Semester'>('Odd Semester');

  const [forms, setForms] = useState<FeedbackForm[]>(() => getStoredFeedbackForms());
  const [mappings, setMappings] = useState<TeacherCourseMapping[]>(() =>
    getStoredTeacherMappings()
  );
  const [submissions, setSubmissions] = useState<FeedbackSubmission[]>(() =>
    getStoredFeedbackSubmissions()
  );
  const [students, setStudents] = useState(() => getStoredFeedbackStudents());
  const [studentCompletions, setStudentCompletions] = useState(() =>
    getStoredStudentCompletions()
  );
  const [isStudentInvitesOpen, setIsStudentInvitesOpen] = useState(false);
  const [authUser, setAuthUser] = useState(() => getStoredAuthUser());
  const [staffUsers, setStaffUsers] = useState(() =>
    getStoredUsers(getStoredInstitutionMode()).filter((u) => u.status === 'active')
  );

  // Sync external sidebar navigation
  useEffect(() => {
    setSelectedFormId(initialFormId);
    setWorkspaceTab('questions');
    setAnalysisTeacherFilter('ALL');
    setAnalysisProgramFilter('ALL');
  }, [initialFormId]);

  // Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Drawers / Modals
  const [settingsDrawer, setSettingsDrawer] = useState<{
    isOpen: boolean;
    form: FeedbackForm | null;
  }>({ isOpen: false, form: null });
  const [fillForm, setFillForm] = useState<FeedbackForm | null>(null);
  const [copiedFormId, setCopiedFormId] = useState<string | null>(null);

  // Mapping Tab Filters & Drawer
  const [mappingProgramFilter, setMappingProgramFilter] = useState<string>('ALL');
  const [mappingYearFilter, setMappingYearFilter] = useState<string>('ALL');
  const [mappingTypeFilter, setMappingTypeFilter] = useState<'ALL' | CourseSessionType>('ALL');
  const [mappingSearch, setMappingSearch] = useState<string>('');
  const [mappingDrawer, setMappingDrawer] = useState<{
    isOpen: boolean;
    editing: TeacherCourseMapping | null;
  }>({ isOpen: false, editing: null });
  const [mapProgram, setMapProgram] = useState('');
  const [mapSemester, setMapSemester] = useState('Second Year');
  const [mapDivision, setMapDivision] = useState('Div A');
  const [mapSessionType, setMapSessionType] = useState<CourseSessionType>('Theory');
  const [mapIsOptional, setMapIsOptional] = useState<boolean>(false);
  const [mapSubjectName, setMapSubjectName] = useState('');
  const [mapTeacherName, setMapTeacherName] = useState('');

  // Analysis Tab Filters
  const [analysisProgramFilter, setAnalysisProgramFilter] = useState<string>('ALL');
  const [analysisTeacherFilter, setAnalysisTeacherFilter] = useState<string>('ALL');

  useEffect(() => {
    const sync = () => {
      setForms(getStoredFeedbackForms());
      setMappings(getStoredTeacherMappings());
      setSubmissions(getStoredFeedbackSubmissions());
      setStudents(getStoredFeedbackStudents());
      setStudentCompletions(getStoredStudentCompletions());
      setAuthUser(getStoredAuthUser());
      setStaffUsers(
        getStoredUsers(getStoredInstitutionMode()).filter((u) => u.status === 'active')
      );
    };
    window.addEventListener('feedback-data-updated', sync);
    window.addEventListener('institution-mode-changed', sync);
    window.addEventListener('auth-changed', sync);
    return () => {
      window.removeEventListener('feedback-data-updated', sync);
      window.removeEventListener('institution-mode-changed', sync);
      window.removeEventListener('auth-changed', sync);
    };
  }, []);

  // Coordinator scoping (permanent forms — never hidden when switching academic year!)
  const visibleForms = useMemo(
    () => getVisibleFeedbackForms(forms, authUser),
    [forms, authUser]
  );

  const activeForm = useMemo(
    () => (selectedFormId ? forms.find((f) => f.id === selectedFormId) || null : null),
    [forms, selectedFormId]
  );

  // If activeForm is non-mapped and tab was 'mapping', fall back to 'questions'
  useEffect(() => {
    if (activeForm && !activeForm.isTeacherMapped && workspaceTab === 'mapping') {
      setWorkspaceTab('questions');
    }
  }, [activeForm, workspaceTab]);

  const navigateToForm = (form: FeedbackForm | null, tab: WorkspaceTab = 'questions') => {
    setSelectedFormId(form?.id || null);
    setWorkspaceTab(tab);
    setAnalysisProgramFilter('ALL');
    setAnalysisTeacherFilter('ALL');
    onSelectForm?.(form?.id || null, form?.menuLabel || form?.title || 'Feedback');
  };

  // Mappings & submissions scoped strictly to the selected Academic Year + activeForm
  const activeYear = academicYear;
  const activeTargetLabel = activeForm?.mappingTargetLabel || 'Teacher';

  const yearMappings = useMemo(
    () =>
      mappings.filter(
        (m) =>
          m.academicYear === activeYear &&
          (!activeForm
            ? true
            : m.formId
            ? m.formId === activeForm.id
            : activeForm.stakeholderType === 'student_on_teacher')
      ),
    [mappings, activeYear, activeForm]
  );

  const formSubmissions = useMemo(
    () =>
      activeForm
        ? submissions.filter(
            (s) => s.formId === activeForm.id && s.academicYear === activeYear
          )
        : [],
    [submissions, activeForm, activeYear]
  );

  const allPrograms = useMemo(
    () => Array.from(new Set(yearMappings.map((m) => m.program))).sort(),
    [yearMappings]
  );

  const filteredMappings = useMemo(() => {
    const q = mappingSearch.trim().toLowerCase();
    return yearMappings.filter((m) => {
      if (mappingProgramFilter !== 'ALL' && m.program !== mappingProgramFilter) return false;
      if (mappingYearFilter !== 'ALL' && m.semester !== mappingYearFilter) return false;
      if (mappingTypeFilter !== 'ALL' && (m.sessionType || 'Theory') !== mappingTypeFilter)
        return false;
      if (q) {
        return (
          m.teacherName.toLowerCase().includes(q) ||
          m.subjectName.toLowerCase().includes(q) ||
          (m.division || '').toLowerCase().includes(q) ||
          m.program.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [yearMappings, mappingProgramFilter, mappingYearFilter, mappingTypeFilter, mappingSearch]);

  // Analysis calculations for activeForm
  const ratingQuestions = useMemo(
    () => (activeForm?.questions || []).filter((q) => q.type === 'rating_5'),
    [activeForm]
  );

  const choiceQuestions = useMemo(
    () =>
      (activeForm?.questions || []).filter(
        (q) => q.type === 'single_choice' || q.type === 'multiple_choice'
      ),
    [activeForm]
  );

  const commentQuestions = useMemo(
    () =>
      (activeForm?.questions || []).filter(
        (q) => q.type === 'paragraph' || q.type === 'short_text'
      ),
    [activeForm]
  );

  const filteredAnalysisSubmissions = useMemo(() => {
    return formSubmissions.filter((s) => {
      if (analysisProgramFilter !== 'ALL' && s.program !== analysisProgramFilter) return false;
      if (analysisTeacherFilter !== 'ALL' && s.teacherName !== analysisTeacherFilter) return false;
      return true;
    });
  }, [formSubmissions, analysisProgramFilter, analysisTeacherFilter]);

  const teacherScorecards = useMemo(() => {
    if (!activeForm?.isTeacherMapped) return [];
    return computeTeacherScorecards(
      formSubmissions.filter(
        (s) => analysisProgramFilter === 'ALL' || s.program === analysisProgramFilter
      ),
      ratingQuestions.map((q) => q.id),
      yearMappings
    );
  }, [activeForm, formSubmissions, analysisProgramFilter, ratingQuestions, yearMappings]);

  const maxRatingScale = useMemo(() => {
    if (ratingQuestions.length === 0) return 5;
    return Math.max(...ratingQuestions.map((q) => getQuestionRatingScale(q).length));
  }, [ratingQuestions]);

  const overallAverage = useMemo(() => {
    let sum = 0;
    let count = 0;
    filteredAnalysisSubmissions.forEach((s) => {
      ratingQuestions.forEach((q) => {
        const maxVal = getQuestionRatingScale(q).length;
        const val = Number(s.answers[q.id]);
        if (!isNaN(val) && val >= 1 && val <= maxVal) {
          sum += val;
          count += 1;
        }
      });
    });
    return count > 0 ? sum / count : 0;
  }, [filteredAnalysisSubmissions, ratingQuestions]);

  const questionAnalytics = useMemo(() => {
    return ratingQuestions.map((q) => {
      const scale = getQuestionRatingScale(q);
      const maxVal = scale.length;
      const counts: Record<number, number> = {};
      scale.forEach((pt) => (counts[pt.value] = 0));
      let sum = 0;
      let total = 0;
      filteredAnalysisSubmissions.forEach((s) => {
        const val = Number(s.answers[q.id]);
        if (!isNaN(val) && val >= 1 && val <= maxVal) {
          counts[val] = (counts[val] || 0) + 1;
          sum += val;
          total += 1;
        }
      });
      return { question: q, scale, maxVal, total, average: total > 0 ? sum / total : 0, counts };
    });
  }, [ratingQuestions, filteredAnalysisSubmissions]);

  const choiceAnalytics = useMemo(() => {
    return choiceQuestions.map((q) => {
      const opts = q.options || [];
      const counts: Record<string, number> = {};
      opts.forEach((o) => (counts[o] = 0));
      let total = 0;
      filteredAnalysisSubmissions.forEach((s) => {
        const val = s.answers[q.id];
        if (Array.isArray(val)) {
          if (val.length > 0) total += 1;
          val.forEach((v) => {
            counts[v] = (counts[v] || 0) + 1;
          });
        } else if (typeof val === 'string' && val.trim()) {
          total += 1;
          counts[val] = (counts[val] || 0) + 1;
        }
      });
      return { question: q, total, counts };
    });
  }, [choiceQuestions, filteredAnalysisSubmissions]);

  const qualitativeComments = useMemo(() => {
    const list: {
      id: string;
      header: string;
      text: string;
      date: string;
    }[] = [];
    filteredAnalysisSubmissions.forEach((s) => {
      commentQuestions.forEach((q) => {
        const raw = s.answers[q.id];
        if (typeof raw === 'string' && raw.trim()) {
          const header = s.teacherName
            ? `${s.teacherName}${s.subjectName ? ` · ${s.subjectName}` : ''}`
            : s.respondentName
            ? `${s.respondentName}${s.respondentOrg ? ` · ${s.respondentOrg}` : ''}`
            : s.program || 'Anonymous Respondent';
          list.push({
            id: `${s.id}-${q.id}`,
            header,
            text: raw.trim(),
            date: s.submittedAt.split('T')[0],
          });
        }
      });
    });
    return list;
  }, [filteredAnalysisSubmissions, commentQuestions]);

  // Handlers
  const handleSaveFormSettings = (saved: FeedbackForm) => {
    const exists = forms.some((f) => f.id === saved.id);
    const updated = exists ? forms.map((f) => (f.id === saved.id ? saved : f)) : [...forms, saved];
    setForms(updated);
    saveFeedbackForms(updated);
    showToast(exists ? `Updated "${saved.title}"` : `Added "${saved.title}" to Feedback menu`);
  };

  const handleUpdateQuestions = (nextQuestions: FeedbackQuestion[]) => {
    if (!activeForm) return;
    const today = new Date().toISOString().split('T')[0];
    const updated = forms.map((f) =>
      f.id === activeForm.id ? { ...f, questions: nextQuestions, updatedAt: today } : f
    );
    setForms(updated);
    saveFeedbackForms(updated);
  };

  const handleToggleFormStatus = (form: FeedbackForm) => {
    const currentYearStatus = getFormStatusForYear(form, academicYear);
    const nextStatus: 'active' | 'closed' = currentYearStatus === 'active' ? 'closed' : 'active';
    const updated = forms.map((f) =>
      f.id === form.id
        ? {
            ...f,
            status: nextStatus,
            yearStatuses: {
              ...(f.yearStatuses || {}),
              [academicYear]: nextStatus,
            },
          }
        : f
    );
    setForms(updated);
    saveFeedbackForms(updated);
    showToast(
      nextStatus === 'active'
        ? `"${form.title}" opened for AY ${academicYear}`
        : `"${form.title}" closed for AY ${academicYear}`
    );
  };

  const handleCopyMappingsFromPreviousYear = () => {
    const sourceYear =
      mappings.find((m) => m.academicYear !== activeYear)?.academicYear || '2026-27';
    const sourceRows = mappings.filter((m) => m.academicYear === sourceYear);
    if (sourceRows.length === 0) return;
    const cloned = sourceRows.map((m, idx) => ({
      ...m,
      id: `map-${Date.now()}-${idx}`,
      academicYear: activeYear,
    }));
    const updated = [...cloned, ...mappings];
    setMappings(updated);
    saveTeacherMappings(updated);
    showToast(`Copied ${cloned.length} teacher mappings from AY ${sourceYear} into AY ${activeYear}`);
  };

  const handleDeleteForm = (form: FeedbackForm) => {
    const updated = forms.filter((f) => f.id !== form.id);
    setForms(updated);
    saveFeedbackForms(updated);
    if (selectedFormId === form.id) {
      navigateToForm(null);
    }
    showToast(`Deleted "${form.title}"`);
  };

  const handleCopyLink = (form: FeedbackForm) => {
    const termParam = form.isTeacherMapped ? `&term=${encodeURIComponent(selectedTerm)}` : '';
    const url = `${window.location.origin}${window.location.pathname}?feedback=${form.id}&year=${academicYear}${termParam}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedFormId(form.id);
    showToast(`Copied AY ${academicYear} link for "${form.title}"`);
    setTimeout(() => setCopiedFormId(null), 2000);
  };

  const openMappingDrawer = (editing: TeacherCourseMapping | null) => {
    if (editing) {
      setMapProgram(editing.program);
      setMapSemester(editing.semester);
      setMapDivision(editing.division || '');
      setMapSessionType(editing.sessionType || 'Theory');
      setMapIsOptional(Boolean(editing.isOptional));
      setMapSubjectName(editing.subjectName);
      setMapTeacherName(editing.teacherName);
    } else {
      setMapProgram(allPrograms[0] || 'B.Sc. Computer Science');
      setMapSemester('Second Year');
      setMapDivision('Div A');
      setMapSessionType('Theory');
      setMapIsOptional(false);
      setMapSubjectName('');
      setMapTeacherName(staffUsers[0]?.name || '');
    }
    setMappingDrawer({ isOpen: true, editing });
  };

  const handleSaveMapping = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mapProgram.trim() || !mapSubjectName.trim() || !mapTeacherName.trim()) return;
    const payload: TeacherCourseMapping = {
      id: mappingDrawer.editing?.id || `map-${Date.now()}`,
      formId: activeForm?.id,
      academicYear: activeYear,
      program: mapProgram.trim(),
      semester: mapSemester,
      division: mapDivision.trim() || undefined,
      sessionType: mapSessionType,
      isOptional: mapIsOptional || undefined,
      subjectName: mapSubjectName.trim(),
      teacherName: mapTeacherName.trim(),
    };
    const updated = mappingDrawer.editing
      ? mappings.map((m) => (m.id === payload.id ? payload : m))
      : [payload, ...mappings];
    setMappings(updated);
    saveTeacherMappings(updated);
    setMappingDrawer({ isOpen: false, editing: null });
    showToast(
      mappingDrawer.editing
        ? `Updated mapping for ${payload.teacherName}`
        : `Mapped ${payload.teacherName} (${payload.sessionType}) to ${payload.program} · ${payload.semester}`
    );
  };

  const handleDeleteMapping = (m: TeacherCourseMapping) => {
    const updated = mappings.filter((item) => item.id !== m.id);
    setMappings(updated);
    saveTeacherMappings(updated);
    showToast(`Removed mapping for ${m.teacherName}`);
  };

  const handleExportCsv = () => {
    if (!activeForm) return;
    let csv = '';
    if (activeForm.isTeacherMapped) {
      const headers = ['Teacher', 'Department', 'Subjects', 'Programs', 'Responses', 'Average (/5)'];
      const rows = teacherScorecards.map((r) => [
        `"${r.teacherName}"`,
        `"${r.department}"`,
        `"${r.subjects.join('; ')}"`,
        `"${r.programs.join('; ')}"`,
        String(r.responseCount),
        r.averageRating.toFixed(2),
      ]);
      csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    } else {
      const headers = ['Question', 'Responses', 'Average (/5)'];
      const rows = questionAnalytics.map((q) => [
        `"${q.question.label.replace(/"/g, '""')}"`,
        String(q.total),
        q.average.toFixed(2),
      ]);
      csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeForm.id}-analysis.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported Feedback Analysis CSV');
  };

  const ratingGradeBadge = (avg: number) => {
    if (avg >= 4.5)
      return { label: 'Excellent', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    if (avg >= 3.8)
      return { label: 'Very Good', cls: 'bg-blue-50 text-blue-700 border-blue-200' };
    if (avg >= 3.0)
      return { label: 'Good', cls: 'bg-amber-50 text-amber-800 border-amber-200' };
    return { label: 'Needs Attention', cls: 'bg-rose-50 text-rose-700 border-rose-200' };
  };

  return (
    <div className="space-y-5">
      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-[60] px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* ================================================================= */}
      {/* LEVEL 1: ALL FEEDBACKS LIST (Compact Table, just like SSR Cycles) */}
      {/* ================================================================= */}
      {!activeForm ? (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-xl font-bold text-slate-900">Feedback</h1>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="text-xs font-semibold px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
              >
                {ACADEMIC_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    AY {yr}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setIsStudentInvitesOpen(true)}
                className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                title="Send student email invites or 1-click demo login as student"
              >
                <GraduationCap className="w-4 h-4 text-blue-600" />
                <span>Student Login / Invites</span>
              </button>

              <button
                type="button"
                onClick={() => setSettingsDrawer({ isOpen: true, form: null })}
                className="px-3.5 py-2 rounded-lg bg-[#1d4ed8] hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>New Feedback</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
            {visibleForms.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <p className="text-sm font-bold text-slate-800">
                  No feedbacks configured for AY {academicYear}
                </p>
                <button
                  type="button"
                  onClick={() => setSettingsDrawer({ isOpen: true, form: null })}
                  className="mt-1 px-3.5 py-2 rounded-lg bg-[#1d4ed8] hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Feedback</span>
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Feedback</th>
                      <th className="px-4 py-3 text-center">Questions</th>
                      <th className="px-4 py-3 text-center">AY {academicYear} Responses</th>
                      <th className="px-4 py-3">AY {academicYear} Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {visibleForms.map((form) => {
                      const respCount = submissions.filter(
                        (s) => s.formId === form.id && s.academicYear === academicYear
                      ).length;
                      const isActive = getFormStatusForYear(form, academicYear) === 'active';

                      return (
                        <tr key={form.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => navigateToForm(form, 'questions')}
                              className="text-left group cursor-pointer"
                            >
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                                  {form.title}
                                </span>
                                {form.isTeacherMapped && (
                                  <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
                                    {form.mappingTargetLabel ? `${form.mappingTargetLabel}-Mapped` : 'Mapped'}
                                  </span>
                                )}
                              </div>
                            </button>
                          </td>
                          <td className="px-4 py-3 text-center font-bold text-slate-700">
                            {form.questions.length}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => navigateToForm(form, 'analysis')}
                              className="px-2 py-0.5 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[11px] font-bold cursor-pointer transition-colors"
                              title={`View AY ${academicYear} responses & analysis`}
                            >
                              {respCount}
                            </button>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleFormStatus(form)}
                                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer ${
                                  isActive ? 'bg-emerald-600' : 'bg-slate-300'
                                }`}
                                title={
                                  isActive
                                    ? `Close for AY ${academicYear}`
                                    : `Open for AY ${academicYear}`
                                }
                              >
                                <span
                                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                                    isActive ? 'translate-x-4.5' : 'translate-x-1'
                                  }`}
                                />
                              </button>
                              <span
                                className={`text-[11px] font-semibold ${
                                  isActive ? 'text-emerald-700' : 'text-slate-500'
                                }`}
                              >
                                {isActive ? 'Active' : 'Closed'}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={!isActive}
                                onClick={() => setFillForm(form)}
                                className="px-2.5 py-1 rounded-md bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 hover:border-blue-300 disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                                title="Fill form"
                              >
                                <Play className="w-3 h-3" />
                                <span>Fill</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCopyLink(form)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer transition-colors"
                                title={copiedFormId === form.id ? 'Copied!' : 'Copy share link'}
                              >
                                {copiedFormId === form.id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <EditActionButton
                                onClick={() => setSettingsDrawer({ isOpen: true, form })}
                                title="Edit feedback settings"
                              />
                              <DeleteActionButton
                                onClick={() => handleDeleteForm(form)}
                                title="Delete feedback"
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        /* ================================================================= */
        /* LEVEL 2: INDIVIDUAL FEEDBACK WORKSPACE (Own Adaptive Tabs)        */
        /* ================================================================= */
        <>
          {/* Breadcrumb + Academic Year Switcher + Top Actions */}
          {(() => {
            const isActiveForYear = getFormStatusForYear(activeForm, academicYear) === 'active';
            return (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                  <button
                    type="button"
                    onClick={() => navigateToForm(null)}
                    className="hover:text-blue-600 inline-flex items-center gap-1 cursor-pointer"
                    title="All Feedbacks"
                  >
                    <Home className="w-3.5 h-3.5 text-slate-400" />
                    <span className="underline">Feedback</span>
                  </button>
                  <span>/</span>
                  <span className="text-slate-900 font-bold text-sm">{activeForm.title}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Academic Year (controls sending & viewing responses) */}
                  <select
                    value={academicYear}
                    onChange={(e) => {
                      setAcademicYear(e.target.value);
                      setAnalysisTeacherFilter('ALL');
                      setAnalysisProgramFilter('ALL');
                    }}
                    className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 outline-none focus:border-blue-500 cursor-pointer"
                    title="Select Academic Year to send link or view responses"
                  >
                    {ACADEMIC_YEARS.map((yr) => (
                      <option key={yr} value={yr}>
                        AY {yr}
                      </option>
                    ))}
                  </select>

                  {activeForm.isTeacherMapped && (
                    <select
                      value={selectedTerm}
                      onChange={(e) =>
                        setSelectedTerm(e.target.value as 'Odd Semester' | 'Even Semester')
                      }
                      className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="Odd Semester">Odd Sem</option>
                      <option value="Even Semester">Even Sem</option>
                    </select>
                  )}

                  {/* Per-Year Active / Closed toggle */}
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-white">
                    <button
                      type="button"
                      onClick={() => handleToggleFormStatus(activeForm)}
                      className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors cursor-pointer ${
                        isActiveForYear ? 'bg-emerald-600' : 'bg-slate-300'
                      }`}
                      title={
                        isActiveForYear
                          ? `Close responses for AY ${academicYear}`
                          : `Open responses for AY ${academicYear}`
                      }
                    >
                      <span
                        className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                          isActiveForYear ? 'translate-x-3.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                    <span
                      className={`text-[11px] font-semibold ${
                        isActiveForYear ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      {isActiveForYear ? 'Open' : 'Closed'}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={!isActiveForYear}
                    onClick={() => setFillForm(activeForm)}
                    className="px-3 py-1.5 rounded-lg bg-[#1d4ed8] hover:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Fill Form</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyLink(activeForm)}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    title={`Copy link for AY ${academicYear}`}
                  >
                    {copiedFormId === activeForm.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-slate-500" />
                    )}
                    <span>{copiedFormId === activeForm.id ? 'Copied' : 'Copy Link'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsStudentInvitesOpen(true)}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    title="Send student email invites or 1-click demo login as student"
                  >
                    <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                    <span>Student View</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSettingsDrawer({ isOpen: true, form: activeForm })}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Settings className="w-3.5 h-3.5 text-slate-500" />
                    <span>Settings</span>
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Adaptive Tabs (Teacher Mapping ONLY shown when isTeacherMapped === true) */}
          <div className="border-b border-slate-200 flex items-center justify-between gap-3">
            <nav className="flex items-center gap-6 -mb-px overflow-x-auto">
              <button
                type="button"
                onClick={() => setWorkspaceTab('questions')}
                className={`pb-3 pt-1 border-b-2 text-xs sm:text-sm inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
                  workspaceTab === 'questions'
                    ? 'border-[#1d4ed8] text-[#1d4ed8] font-bold'
                    : 'border-transparent text-slate-500 hover:text-slate-900 font-medium'
                }`}
              >
                <ClipboardList className="w-4 h-4" />
                <span>Questions</span>
                <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10.5px] font-bold">
                  {activeForm.questions.length}
                </span>
              </button>

              {activeForm.isTeacherMapped && (
                <button
                  type="button"
                  onClick={() => setWorkspaceTab('mapping')}
                  className={`pb-3 pt-1 border-b-2 text-xs sm:text-sm inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
                    workspaceTab === 'mapping'
                      ? 'border-[#1d4ed8] text-[#1d4ed8] font-bold'
                      : 'border-transparent text-slate-500 hover:text-slate-900 font-medium'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>Mapping</span>
                  <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10.5px] font-bold">
                    {yearMappings.length}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setWorkspaceTab('analysis')}
                className={`pb-3 pt-1 border-b-2 text-xs sm:text-sm inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
                  workspaceTab === 'analysis'
                    ? 'border-[#1d4ed8] text-[#1d4ed8] font-bold'
                    : 'border-transparent text-slate-500 hover:text-slate-900 font-medium'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>
                  {activeForm.isTeacherMapped ? 'Analysis & Scorecards' : 'Responses & Analysis'}
                </span>
                <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10.5px] font-bold">
                  {formSubmissions.length}
                </span>
              </button>
            </nav>

            <div className="pb-2 shrink-0">
              {workspaceTab === 'mapping' && activeForm.isTeacherMapped && (
                <button
                  type="button"
                  onClick={() => openMappingDrawer(null)}
                  className="px-3 py-1.5 rounded-lg bg-[#1d4ed8] hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Mapping</span>
                </button>
              )}
              {workspaceTab === 'analysis' && (
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={formSubmissions.length === 0}
                  className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              )}
            </div>
          </div>

          {/* TAB: QUESTIONS */}
          {workspaceTab === 'questions' && (
            <FeedbackQuestionsTab form={activeForm} onChangeQuestions={handleUpdateQuestions} />
          )}

          {/* TAB: TEACHER MAPPING (Only for Teacher-Mapped feedbacks) */}
          {workspaceTab === 'mapping' && activeForm.isTeacherMapped && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={mappingSearch}
                    onChange={(e) => setMappingSearch(e.target.value)}
                    placeholder="Search teacher, subject, or program..."
                    className="w-full text-xs pl-8 pr-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-blue-500"
                  />
                </div>

                <select
                  value={mappingProgramFilter}
                  onChange={(e) => setMappingProgramFilter(e.target.value)}
                  className="text-xs font-semibold px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="ALL">All Programs ({allPrograms.length})</option>
                  {allPrograms.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>

                <select
                  value={mappingYearFilter}
                  onChange={(e) => setMappingYearFilter(e.target.value)}
                  className="text-xs font-semibold px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="ALL">All Years</option>
                  {CLASS_YEAR_OPTIONS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>

                <select
                  value={mappingTypeFilter}
                  onChange={(e) =>
                    setMappingTypeFilter(e.target.value as 'ALL' | CourseSessionType)
                  }
                  className="text-xs font-semibold px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="ALL">Theory &amp; Practical</option>
                  <option value="Theory">Theory Only</option>
                  <option value="Practical">Practical Only</option>
                </select>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Program · Year · Division</th>
                        <th className="px-4 py-3">Subject &amp; Type</th>
                        <th className="px-4 py-3">Teacher</th>
                        <th className="px-4 py-3 text-center">Responses</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredMappings.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-10 text-center text-slate-500 space-y-2.5">
                            <div>
                              No mappings found for <strong>AY {activeYear}</strong>.
                            </div>
                            {yearMappings.length === 0 && mappings.length > 0 && (
                              <button
                                type="button"
                                onClick={handleCopyMappingsFromPreviousYear}
                                className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold cursor-pointer"
                              >
                                Copy mappings from previous year
                              </button>
                            )}
                          </td>
                        </tr>
                      ) : (
                        filteredMappings.map((m) => {
                          const respCount = formSubmissions.filter(
                            (s) => s.mappingId === m.id
                          ).length;
                          const sType = m.sessionType || 'Theory';
                          return (
                            <tr key={m.id} className="hover:bg-slate-50/60 transition-colors">
                              <td className="px-4 py-3">
                                <div className="font-bold text-slate-900">{m.program}</div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  {m.semester}
                                  {m.division ? ` · ${m.division}` : ''}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-semibold text-slate-800">
                                    {m.subjectName}
                                  </span>
                                  <span
                                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                                      sType === 'Practical'
                                        ? 'bg-violet-50 text-violet-700 border-violet-200'
                                        : 'bg-blue-50 text-blue-700 border-blue-200'
                                    }`}
                                  >
                                    {sType}
                                  </span>
                                  {m.isOptional && (
                                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded border bg-amber-50 text-amber-800 border-amber-200">
                                      Optional
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="font-bold text-slate-900">{m.teacherName}</div>
                              </td>
                              <td className="px-4 py-3 text-center">
                                <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold">
                                  {respCount}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="inline-flex items-center gap-1">
                                  <EditActionButton
                                    onClick={() => openMappingDrawer(m)}
                                    title="Edit mapping"
                                  />
                                  <DeleteActionButton
                                    onClick={() => handleDeleteMapping(m)}
                                    title="Delete mapping"
                                  />
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: ANALYSIS */}
          {workspaceTab === 'analysis' && (
            <div className="space-y-5">
              {/* Summary Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="text-[11px] font-semibold text-slate-500">Total Responses</div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">
                    {filteredAnalysisSubmissions.length}
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="text-[11px] font-semibold text-slate-500">Average Score</div>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-2xl font-extrabold text-blue-700">
                      {overallAverage > 0 ? overallAverage.toFixed(2) : '—'}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      / {maxRatingScale}.00
                    </span>
                  </div>
                </div>
                {activeForm.isTeacherMapped ? (
                  <>
                    <div className="bg-white rounded-xl border border-slate-200 p-4">
                      <div className="text-[11px] font-semibold text-slate-500">
                        Teachers Evaluated
                      </div>
                      <div className="text-2xl font-extrabold text-slate-900 mt-1">
                        {teacherScorecards.length}
                      </div>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-4">
                      <div className="text-[11px] font-semibold text-slate-500">
                        Top Rated Faculty
                      </div>
                      <div className="text-sm font-bold text-slate-900 mt-1.5 truncate">
                        {teacherScorecards[0]?.teacherName || '—'}
                      </div>
                      {teacherScorecards[0] && (
                        <div className="text-[11px] font-bold text-emerald-700 mt-0.5">
                          {teacherScorecards[0].averageRating.toFixed(2)} / 5.00
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="bg-white rounded-xl border border-slate-200 p-4">
                      <div className="text-[11px] font-semibold text-slate-500">Questions</div>
                      <div className="text-2xl font-extrabold text-slate-900 mt-1">
                        {activeForm.questions.length}
                      </div>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-4">
                      <div className="text-[11px] font-semibold text-slate-500">
                        Written Suggestions
                      </div>
                      <div className="text-2xl font-extrabold text-slate-900 mt-1">
                        {qualitativeComments.length}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Teacher-Mapped Filters + Scorecard Table */}
              {activeForm.isTeacherMapped && (
                <>
                  <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500">Program:</span>
                      <select
                        value={analysisProgramFilter}
                        onChange={(e) => {
                          setAnalysisProgramFilter(e.target.value);
                          setAnalysisTeacherFilter('ALL');
                        }}
                        className="text-xs font-semibold px-3 py-1.5 border border-slate-200 rounded-lg bg-white text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
                      >
                        <option value="ALL">All Programs</option>
                        {allPrograms.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500">Teacher:</span>
                      <select
                        value={analysisTeacherFilter}
                        onChange={(e) => setAnalysisTeacherFilter(e.target.value)}
                        className="text-xs font-semibold px-3 py-1.5 border border-slate-200 rounded-lg bg-white text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
                      >
                        <option value="ALL">All Teachers ({teacherScorecards.length})</option>
                        {teacherScorecards.map((t) => (
                          <option key={t.teacherName} value={t.teacherName}>
                            {t.teacherName} ({t.averageRating.toFixed(2)})
                          </option>
                        ))}
                      </select>
                    </div>

                    {analysisTeacherFilter !== 'ALL' && (
                      <button
                        type="button"
                        onClick={() => setAnalysisTeacherFilter('ALL')}
                        className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                      >
                        Clear Teacher Filter
                      </button>
                    )}
                  </div>

                  <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                    <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Faculty Scorecard
                      </h3>
                      <span className="text-[11px] text-slate-400">
                        Click a faculty row to filter question breakdown
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500">
                          <tr>
                            <th className="px-4 py-2.5">Faculty Member</th>
                            <th className="px-4 py-2.5">Subject(s) &amp; Class</th>
                            <th className="px-4 py-2.5 text-center">Responses</th>
                            <th className="px-4 py-2.5 w-52">Overall Rating</th>
                            <th className="px-4 py-2.5 text-right">Band</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {teacherScorecards.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                                No responses collected yet.
                              </td>
                            </tr>
                          ) : (
                            teacherScorecards.map((row) => {
                              const badge = ratingGradeBadge(row.averageRating);
                              const isSelected = analysisTeacherFilter === row.teacherName;
                              const pct = Math.min(100, (row.averageRating / 5) * 100);
                              return (
                                <tr
                                  key={row.teacherName}
                                  onClick={() =>
                                    setAnalysisTeacherFilter(isSelected ? 'ALL' : row.teacherName)
                                  }
                                  className={`cursor-pointer transition-colors ${
                                    isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50/70'
                                  }`}
                                >
                                  <td className="px-4 py-3">
                                    <div className="font-bold text-slate-900">
                                      {row.teacherName}
                                    </div>
                                    <div className="text-[11px] text-slate-500">
                                      {row.department}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3">
                                    <div className="text-xs font-medium text-slate-800">
                                      {row.subjects.join(', ') || '—'}
                                    </div>
                                    <div className="text-[11px] text-slate-500 mt-0.5">
                                      {row.programs.join(', ')}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 text-center font-bold text-slate-700">
                                    {row.responseCount}
                                  </td>
                                  <td className="px-4 py-3">
                                    <div className="flex items-center gap-2">
                                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                          className="h-full bg-[#1d4ed8] rounded-full"
                                          style={{ width: `${pct}%` }}
                                        />
                                      </div>
                                      <span className="font-extrabold text-slate-900 w-10 text-right inline-flex items-center justify-end gap-0.5">
                                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                                        {row.averageRating.toFixed(2)}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 text-right">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${badge.cls}`}
                                    >
                                      {badge.label}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}

              {/* Question-Wise Breakdown + Qualitative Comments */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Question-Wise Breakdown
                      {analysisTeacherFilter !== 'ALL' ? ` · ${analysisTeacherFilter}` : ''}
                    </h3>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {filteredAnalysisSubmissions.length} responses
                    </span>
                  </div>

                  {/* Choice questions breakdown (e.g. SSS syllabus coverage) */}
                  {choiceAnalytics.map((item) => (
                    <div key={item.question.id} className="space-y-2 pb-3 border-b border-slate-100">
                      <div className="text-xs font-semibold text-slate-800">
                        {item.question.label}
                      </div>
                      <div className="space-y-1.5">
                        {(item.question.options || []).map((opt) => {
                          const count = item.counts[opt] || 0;
                          const pct = item.total > 0 ? Math.round((count / item.total) * 100) : 0;
                          return (
                            <div key={opt} className="flex items-center gap-2.5 text-[11px]">
                              <span className="w-32 text-slate-600 truncate shrink-0">{opt}</span>
                              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#1d4ed8] rounded-full"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="w-14 text-right font-bold text-slate-700 shrink-0">
                                {pct}% ({count})
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  {/* Rating questions breakdown */}
                  <div className="space-y-4">
                    {questionAnalytics.map((item, idx) => (
                      <div key={item.question.id} className="space-y-1.5">
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-xs font-semibold text-slate-800 leading-snug">
                            {idx + 1}. {item.question.label}
                          </span>
                          <span className="text-xs font-extrabold text-blue-700 shrink-0">
                            {item.total > 0 ? `${item.average.toFixed(2)} / ${item.maxVal}` : '—'}
                          </span>
                        </div>

                        <div
                          className="grid gap-1.5"
                          style={{
                            gridTemplateColumns: `repeat(${item.scale.length}, minmax(0, 1fr))`,
                          }}
                        >
                          {item.scale.map((r) => {
                            const count = item.counts[r.value] || 0;
                            const pct = item.total > 0 ? Math.round((count / item.total) * 100) : 0;
                            const ratio = r.value / item.maxVal;
                            return (
                              <div
                                key={r.value}
                                className="p-1.5 rounded-lg bg-slate-50 border border-slate-200/70 text-center"
                                title={r.label}
                              >
                                <div className="text-[10px] font-bold text-slate-500 truncate">
                                  {r.value}★ · {pct}%
                                </div>
                                <div className="h-1.5 bg-slate-200 rounded-full mt-1 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${
                                      ratio >= 0.75
                                        ? 'bg-emerald-500'
                                        : ratio >= 0.5
                                        ? 'bg-amber-400'
                                        : 'bg-rose-400'
                                    }`}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Written Suggestions */}
                <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 inline-flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                    <span>Suggestions &amp; Comments ({qualitativeComments.length})</span>
                  </h3>

                  {qualitativeComments.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                      No written comments recorded yet.
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
                      {qualitativeComments.map((c) => (
                        <div
                          key={c.id}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5"
                        >
                          <p className="text-xs text-slate-700 leading-relaxed">"{c.text}"</p>
                          <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px] text-slate-500">
                            <span className="font-bold text-slate-700">{c.header}</span>
                            <span>{c.date}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ================================================================= */}
      {/* ADD / EDIT TEACHER MAPPING DRAWER                                 */}
      {/* ================================================================= */}
      {mappingDrawer.isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[2px]"
          onClick={() => setMappingDrawer({ isOpen: false, editing: null })}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {mappingDrawer.editing ? 'Edit Mapping' : 'Add Mapping'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Students in this Year &amp; Division will evaluate this teacher.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMappingDrawer({ isOpen: false, editing: null })}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              id="teacher-mapping-form"
              onSubmit={handleSaveMapping}
              className="flex-1 overflow-y-auto p-6 space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Program <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  list="feedback-program-suggestions"
                  value={mapProgram}
                  onChange={(e) => setMapProgram(e.target.value)}
                  placeholder="e.g. B.Sc. Computer Science"
                  className="w-full text-xs font-medium px-3 py-2 border border-slate-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                />
                <datalist id="feedback-program-suggestions">
                  {allPrograms.map((p) => (
                    <option key={p} value={p} />
                  ))}
                </datalist>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Year <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={mapSemester}
                    onChange={(e) => setMapSemester(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded-xl bg-white focus:border-blue-500 outline-none cursor-pointer"
                  >
                    {CLASS_YEAR_OPTIONS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Division
                  </label>
                  <input
                    type="text"
                    list="feedback-division-suggestions"
                    value={mapDivision}
                    onChange={(e) => setMapDivision(e.target.value)}
                    placeholder="e.g. Div A"
                    className="w-full text-xs font-medium px-3 py-2 border border-slate-300 rounded-xl focus:border-blue-500 outline-none"
                  />
                  <datalist id="feedback-division-suggestions">
                    {DIVISION_OPTIONS.map((d) => (
                      <option key={d} value={d} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Type <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Theory', 'Practical'] as CourseSessionType[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setMapSessionType(t)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                        mapSessionType === t
                          ? 'bg-blue-50 border-blue-500 text-blue-700'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Paper Category
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMapIsOptional(false)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                      !mapIsOptional
                        ? 'bg-blue-50 border-blue-500 text-blue-700'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    Compulsory
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapIsOptional(true)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                      mapIsOptional
                        ? 'bg-amber-50 border-amber-500 text-amber-800'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    Optional / Elective
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Subject <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={mapSubjectName}
                  onChange={(e) => setMapSubjectName(e.target.value)}
                  placeholder="e.g. Operating Systems"
                  className="w-full text-xs font-medium px-3 py-2 border border-slate-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Teacher <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  list="feedback-teacher-suggestions"
                  value={mapTeacherName}
                  onChange={(e) => setMapTeacherName(e.target.value)}
                  placeholder="Select or type faculty name..."
                  className="w-full text-xs font-medium px-3 py-2 border border-slate-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                />
                <datalist id="feedback-teacher-suggestions">
                  {Array.from(
                    new Set([
                      ...staffUsers.map((u) => u.name),
                      ...mappings.map((m) => m.teacherName),
                    ])
                  ).map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
              </div>
            </form>

            <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setMappingDrawer({ isOpen: false, editing: null })}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="teacher-mapping-form"
                className="px-5 py-2 rounded-lg bg-[#1d4ed8] hover:bg-blue-800 text-white text-xs font-bold cursor-pointer shadow-xs inline-flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Save Mapping</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compact Add / Edit Feedback Settings Drawer */}
      <FeedbackFormBuilderDrawer
        isOpen={settingsDrawer.isOpen}
        onClose={() => setSettingsDrawer({ isOpen: false, form: null })}
        form={settingsDrawer.form}
        defaultAcademicYear={academicYear}
        onSave={handleSaveFormSettings}
      />

      {/* Live Fill Drawer (handles both Teacher-Mapped and General forms for selected Academic Year) */}
      <StudentFeedbackFillModal
        isOpen={Boolean(fillForm)}
        onClose={() => setFillForm(null)}
        form={fillForm}
        academicYear={academicYear}
        term={fillForm?.isTeacherMapped ? selectedTerm : 'Annual'}
        mappings={mappings}
        onSubmitted={(msg) => {
          setSubmissions(getStoredFeedbackSubmissions());
          showToast(msg);
        }}
      />

      {/* Student Email Invites & 1-Click Demo Login Drawer */}
      <StudentInvitesDrawer
        isOpen={isStudentInvitesOpen}
        onClose={() => setIsStudentInvitesOpen(false)}
        academicYear={academicYear}
        students={students}
        forms={forms}
        mappings={mappings}
        completions={studentCompletions}
        onInvitesSent={(msg) => {
          setStudents(getStoredFeedbackStudents());
          showToast(msg);
        }}
      />
    </div>
  );
};
