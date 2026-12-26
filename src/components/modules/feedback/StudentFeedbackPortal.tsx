import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Send,
  GraduationCap,
  AlertCircle,
  Check,
  SkipForward,
  RotateCcw,
  FileText,
} from 'lucide-react';
import {
  FeedbackForm,
  FeedbackQuestion,
  RatingScalePoint,
  CourseSessionType,
  StudentFormCardItem,
  getQuestionRatingScale,
  getStoredFeedbackForms,
  getStoredTeacherMappings,
  getStoredStudentCompletions,
  getStudentFormCards,
  addFeedbackSubmission,
  recordStudentCompletion,
  removeStudentCompletion,
} from '../../../data/feedbackData';
import { getStoredAuthUser } from '../../../services/authService';

const DEFAULT_ACADEMIC_YEAR = '2026-27';

type QuestionRenderBlock =
  | {
      kind: 'matrix';
      scale: RatingScalePoint[];
      items: { question: FeedbackQuestion; number: number }[];
    }
  | {
      kind: 'single';
      question: FeedbackQuestion;
      number: number;
    };

/**
 * Groups consecutive rating questions that share the exact same scale points into
 * compact Likert Matrix table blocks (with section heading rows inside the table).
 */
const buildQuestionBlocks = (questions: FeedbackQuestion[]): QuestionRenderBlock[] => {
  const blocks: QuestionRenderBlock[] = [];
  let lastScaleSig = '';

  questions.forEach((q, idx) => {
    const num = idx + 1;
    if (q.type === 'rating_5') {
      const scale = getQuestionRatingScale(q);
      const sig = scale.map((s) => `${s.value}:${s.label}`).join('|');
      const prev = blocks[blocks.length - 1];
      if (prev && prev.kind === 'matrix' && lastScaleSig === sig) {
        prev.items.push({ question: q, number: num });
      } else {
        blocks.push({
          kind: 'matrix',
          scale,
          items: [{ question: q, number: num }],
        });
        lastScaleSig = sig;
      }
    } else {
      blocks.push({ kind: 'single', question: q, number: num });
      lastScaleSig = '';
    }
  });

  return blocks;
};

interface QuestionFormRendererProps {
  questions: FeedbackQuestion[];
  answers: Record<string, string | string[] | number>;
  disabled?: boolean;
  onChangeAnswer: (qId: string, value: string | string[] | number) => void;
  onToggleMultiChoice: (qId: string, option: string) => void;
}

const QuestionFormRenderer: React.FC<QuestionFormRendererProps> = ({
  questions,
  answers,
  disabled = false,
  onChangeAnswer,
  onToggleMultiChoice,
}) => {
  const blocks = useMemo(() => buildQuestionBlocks(questions), [questions]);

  return (
    <div className="space-y-5">
      {blocks.map((block, bIdx) => {
        if (block.kind === 'matrix') {
          const { scale, items } = block;
          let lastSection = '';

          return (
            <div key={`matrix-${bIdx}`}>
              {/* Desktop / Tablet Matrix Table (fast Likert radio grid) */}
              <div
                className={`hidden md:block rounded-xl border overflow-hidden shadow-2xs ${
                  disabled
                    ? 'bg-slate-50/70 border-slate-200 opacity-85'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="py-3 pl-4 pr-2 w-10 text-[11px] font-bold text-slate-400 uppercase">
                          #
                        </th>
                        <th className="py-3 px-3 text-[11px] font-bold text-slate-600 uppercase tracking-wide min-w-[260px]">
                          Parameter / Question
                        </th>
                        {scale.map((pt) => (
                          <th
                            key={pt.value}
                            className="py-3 px-2 text-center text-[11px] font-bold text-slate-700 border-l border-slate-100 min-w-[78px] max-w-[110px] leading-tight"
                          >
                            <div>{pt.label}</div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map(({ question: q, number }) => {
                        const sec = q.section?.trim() || '';
                        const showSectionHeader = Boolean(sec && sec !== lastSection);
                        if (sec) lastSection = sec;
                        const currentVal = answers[q.id];

                        return (
                          <React.Fragment key={q.id}>
                            {showSectionHeader && (
                              <tr className="bg-slate-100/80 border-t border-slate-200">
                                <td
                                  colSpan={2 + scale.length}
                                  className="px-4 py-2 text-xs font-bold text-slate-800 tracking-tight"
                                >
                                  {sec}
                                </td>
                              </tr>
                            )}
                            <tr className={disabled ? '' : 'hover:bg-blue-50/30 transition-colors'}>
                              <td className="py-3 pl-4 pr-2 text-xs font-bold text-slate-400 align-middle">
                                {number}.
                              </td>
                              <td
                                className={`py-3 px-3 text-xs font-medium leading-relaxed align-middle ${
                                  disabled ? 'text-slate-600' : 'text-slate-800'
                                }`}
                              >
                                {q.label}
                                {q.required && <span className="text-rose-500 ml-0.5">*</span>}
                              </td>
                              {scale.map((pt) => {
                                const isSelected = currentVal === pt.value;
                                return (
                                  <td
                                    key={pt.value}
                                    onClick={() => {
                                      if (!disabled) onChangeAnswer(q.id, pt.value);
                                    }}
                                    className={`py-2.5 px-2 text-center align-middle border-l border-slate-100 transition-colors ${
                                      disabled ? 'cursor-not-allowed' : 'cursor-pointer'
                                    } ${
                                      isSelected
                                        ? disabled
                                          ? 'bg-emerald-50/70'
                                          : 'bg-blue-50/70'
                                        : ''
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      disabled={disabled}
                                      aria-label={`${q.label}: ${pt.label}`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (!disabled) onChangeAnswer(q.id, pt.value);
                                      }}
                                      className={`w-5 h-5 rounded-full border-2 inline-flex items-center justify-center transition-all ${
                                        disabled ? 'cursor-not-allowed' : 'cursor-pointer'
                                      } ${
                                        isSelected
                                          ? disabled
                                            ? 'border-emerald-600 bg-emerald-600/90'
                                            : 'border-blue-600 bg-blue-600 shadow-2xs'
                                          : disabled
                                          ? 'border-slate-300 bg-slate-100'
                                          : 'border-slate-300 bg-white hover:border-blue-400'
                                      }`}
                                    >
                                      {isSelected && (
                                        <span className="w-2 h-2 rounded-full bg-white" />
                                      )}
                                    </button>
                                  </td>
                                );
                              })}
                            </tr>
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Friendly Stacked Rating Cards */}
              <div className="md:hidden space-y-3">
                {items.map(({ question: q, number }, idx) => {
                  const prevSec = idx > 0 ? items[idx - 1].question.section?.trim() || '' : '';
                  const sec = q.section?.trim() || '';
                  const showSec = Boolean(sec && sec !== prevSec);
                  return (
                    <div key={q.id} className="space-y-2">
                      {showSec && (
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 pt-1">
                          {sec}
                        </h3>
                      )}
                      <div
                        className={`rounded-xl border border-slate-200 p-4 space-y-3 ${
                          disabled ? 'bg-slate-50/70 opacity-85' : 'bg-white'
                        }`}
                      >
                        <label className="block text-sm font-semibold text-slate-900">
                          <span className="text-slate-400 mr-1.5">{number}.</span>
                          {q.label}
                          {q.required && <span className="text-rose-500 ml-1">*</span>}
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {scale.map((pt) => {
                            const selected = answers[q.id] === pt.value;
                            return (
                              <button
                                key={pt.value}
                                type="button"
                                disabled={disabled}
                                onClick={() => {
                                  if (!disabled) onChangeAnswer(q.id, pt.value);
                                }}
                                className={`px-2.5 py-2 rounded-lg border text-center transition-all ${
                                  disabled ? 'cursor-not-allowed' : 'cursor-pointer'
                                } ${
                                  selected
                                    ? disabled
                                      ? 'bg-emerald-600/90 border-emerald-600 text-white'
                                      : 'bg-blue-600 border-blue-600 text-white shadow-xs'
                                    : disabled
                                    ? 'bg-slate-100 border-slate-200 text-slate-400'
                                    : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-blue-300'
                                }`}
                              >
                                <div className="text-xs font-semibold leading-tight">{pt.label}</div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        }

        // Single non-matrix question (single_choice, multiple_choice, short_text, paragraph)
        const { question: q, number } = block;
        return (
          <div
            key={q.id}
            className={`rounded-xl border border-slate-200 p-4 sm:p-5 space-y-3 shadow-2xs ${
              disabled ? 'bg-slate-50/70 opacity-85' : 'bg-white'
            }`}
          >
            {q.section?.trim() && (
              <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                {q.section.trim()}
              </div>
            )}
            <label className="block text-sm font-semibold text-slate-900">
              <span className="text-slate-400 mr-1.5">{number}.</span>
              {q.label}
              {q.required && <span className="text-rose-500 ml-1">*</span>}
            </label>

            {q.type === 'single_choice' && (
              <div className="flex flex-wrap items-center gap-2.5">
                {(q.options || []).map((opt) => {
                  const selected = answers[q.id] === opt;
                  return (
                    <label
                      key={opt}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors ${
                        disabled ? 'cursor-not-allowed' : 'cursor-pointer'
                      } ${
                        selected
                          ? disabled
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                            : 'bg-blue-50 border-blue-400 text-blue-900'
                          : disabled
                          ? 'bg-slate-100/70 border-slate-200 text-slate-500'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        disabled={disabled}
                        checked={selected}
                        onChange={() => {
                          if (!disabled) onChangeAnswer(q.id, opt);
                        }}
                        className={disabled ? 'accent-emerald-600' : 'accent-blue-600'}
                      />
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {q.type === 'multiple_choice' && (
              <div className="flex flex-wrap items-center gap-2.5">
                {(q.options || []).map((opt) => {
                  const current = Array.isArray(answers[q.id]) ? (answers[q.id] as string[]) : [];
                  const checked = current.includes(opt);
                  return (
                    <label
                      key={opt}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors ${
                        disabled ? 'cursor-not-allowed' : 'cursor-pointer'
                      } ${
                        checked
                          ? disabled
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                            : 'bg-blue-50 border-blue-400 text-blue-900'
                          : disabled
                          ? 'bg-slate-100/70 border-slate-200 text-slate-500'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={disabled}
                        checked={checked}
                        onChange={() => {
                          if (!disabled) onToggleMultiChoice(q.id, opt);
                        }}
                        className={`${disabled ? 'accent-emerald-600' : 'accent-blue-600'} rounded`}
                      />
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {q.type === 'short_text' && (
              <input
                type="text"
                disabled={disabled}
                value={typeof answers[q.id] === 'string' ? (answers[q.id] as string) : ''}
                onChange={(e) => {
                  if (!disabled) onChangeAnswer(q.id, e.target.value);
                }}
                placeholder={disabled ? 'No response entered' : q.placeholder || 'Type your answer...'}
                className={`w-full px-3.5 py-2.5 rounded-lg border text-sm outline-none ${
                  disabled
                    ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed'
                    : 'bg-white border-slate-300 text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                }`}
              />
            )}

            {q.type === 'paragraph' && (
              <textarea
                rows={3}
                disabled={disabled}
                value={typeof answers[q.id] === 'string' ? (answers[q.id] as string) : ''}
                onChange={(e) => {
                  if (!disabled) onChangeAnswer(q.id, e.target.value);
                }}
                placeholder={
                  disabled
                    ? 'No comments entered'
                    : q.placeholder || 'Share your comments or suggestions...'
                }
                className={`w-full px-3.5 py-2.5 rounded-lg border text-sm outline-none resize-none ${
                  disabled
                    ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed'
                    : 'bg-white border-slate-300 text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

export const StudentFeedbackPortal: React.FC = () => {
  const [authUser, setAuthUser] = useState(() => getStoredAuthUser());
  const [forms, setForms] = useState(() => getStoredFeedbackForms());
  const [mappings, setMappings] = useState(() => getStoredTeacherMappings());
  const [completions, setCompletions] = useState(() => getStoredStudentCompletions());
  const [academicYear] = useState(DEFAULT_ACADEMIC_YEAR);

  // Level 2 state: which feedback form the student is currently inside (null = Level 1 Home)
  const [activeFormId, setActiveFormId] = useState<string | null>(null);
  // For mapped forms: currently selected paper mappingId + Theory/Practical filter
  const [activeMappingId, setActiveMappingId] = useState<string | null>(null);
  const [paperTypeFilter, setPaperTypeFilter] = useState<'ALL' | CourseSessionType>('ALL');

  const [answers, setAnswers] = useState<Record<string, string | string[] | number>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const formTopRef = useRef<HTMLDivElement>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  useEffect(() => {
    const sync = () => {
      setAuthUser(getStoredAuthUser());
      setForms(getStoredFeedbackForms());
      setMappings(getStoredTeacherMappings());
      setCompletions(getStoredStudentCompletions());
    };
    window.addEventListener('feedback-data-updated', sync);
    window.addEventListener('auth-changed', sync);
    return () => {
      window.removeEventListener('feedback-data-updated', sync);
      window.removeEventListener('auth-changed', sync);
    };
  }, []);

  const studentProfile = useMemo(() => {
    if (!authUser) return null;
    return {
      id: authUser.id || authUser.username,
      name: authUser.name,
      prn: authUser.studentPrn || '',
      program: authUser.studentProgram || 'B.Sc. Computer Science',
      year: authUser.studentYear || 'Second Year',
      division: authUser.studentDivision || 'Div A',
    };
  }, [authUser]);

  const formCards = useMemo<StudentFormCardItem[]>(() => {
    if (!studentProfile) return [];
    return getStudentFormCards(studentProfile, academicYear, forms, mappings, completions);
  }, [studentProfile, academicYear, forms, mappings, completions]);

  const activeCard = useMemo(
    () => (activeFormId ? formCards.find((c) => c.form.id === activeFormId) || null : null),
    [formCards, activeFormId]
  );

  // Open a Level 1 form card
  const handleOpenFormCard = (card: StudentFormCardItem) => {
    setActiveFormId(card.form.id);
    setPaperTypeFilter('ALL');
    setAnswers({});
    setErrorMsg(null);
    if (card.isMapped) {
      const firstPending = card.items.find((i) => i.status === 'pending') || card.items[0];
      setActiveMappingId(firstPending ? firstPending.mapping.id : null);
    } else {
      setActiveMappingId(null);
    }
  };

  const handleBackToHome = () => {
    setActiveFormId(null);
    setActiveMappingId(null);
    setAnswers({});
    setErrorMsg(null);
  };

  const handleSelectPaper = (mappingId: string) => {
    setActiveMappingId(mappingId);
    setAnswers({});
    setErrorMsg(null);
    formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const setAnswer = (qId: string, val: string | string[] | number) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
    setErrorMsg(null);
  };

  const toggleMultiChoice = (qId: string, opt: string) => {
    setAnswers((prev) => {
      const current = Array.isArray(prev[qId]) ? (prev[qId] as string[]) : [];
      const next = current.includes(opt) ? current.filter((x) => x !== opt) : [...current, opt];
      return { ...prev, [qId]: next };
    });
    setErrorMsg(null);
  };

  const validateRequiredAnswers = (form: FeedbackForm): boolean => {
    for (const q of form.questions) {
      if (!q.required) continue;
      const val = answers[q.id];
      if (
        val === undefined ||
        val === null ||
        val === '' ||
        (Array.isArray(val) && val.length === 0)
      ) {
        setErrorMsg(`Please answer all required questions before submitting ("${q.label}").`);
        return false;
      }
    }
    return true;
  };

  // Submit active mapped paper and auto-advance to the next pending paper
  const handleSubmitMappedPaper = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCard || !studentProfile || !activeMappingId) return;
    const item = activeCard.items.find((i) => i.mapping.id === activeMappingId);
    if (!item) return;

    if (!validateRequiredAnswers(activeCard.form)) return;

    addFeedbackSubmission({
      formId: activeCard.form.id,
      academicYear,
      term: activeCard.form.term,
      program: item.mapping.program,
      semester: item.mapping.semester,
      division: item.mapping.division,
      sessionType: item.mapping.sessionType,
      mappingId: item.mapping.id,
      subjectCode: item.mapping.subjectCode,
      subjectName: item.mapping.subjectName,
      teacherName: item.mapping.teacherName,
      isAnonymous: true,
      answers,
    });

    const nextCompletions = recordStudentCompletion({
      studentId: studentProfile.id,
      formId: activeCard.form.id,
      academicYear,
      mappingId: item.mapping.id,
      answers: { ...answers },
    });
    setCompletions(nextCompletions);

    // Find next pending paper (excluding the one just submitted)
    const remainingPending = activeCard.items.filter(
      (i) => i.status === 'pending' && i.mapping.id !== item.mapping.id
    );
    setAnswers({});
    setErrorMsg(null);

    if (remainingPending.length > 0) {
      const nextPaper = remainingPending[0];
      setActiveMappingId(nextPaper.mapping.id);
      if (
        paperTypeFilter !== 'ALL' &&
        (nextPaper.mapping.sessionType || 'Theory') !== paperTypeFilter
      ) {
        setPaperTypeFilter('ALL');
      }
      showToast(
        `Submitted for ${item.mapping.teacherName} · Next: ${nextPaper.mapping.subjectName}`
      );
      formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      showToast(`All papers completed for ${activeCard.form.title}!`);
    }
  };

  const handleSkipOptionalPaper = (mappingId: string) => {
    if (!activeCard || !studentProfile) return;
    const item = activeCard.items.find((i) => i.mapping.id === mappingId);
    if (!item) return;

    const nextCompletions = recordStudentCompletion({
      studentId: studentProfile.id,
      formId: activeCard.form.id,
      academicYear,
      mappingId,
      skipped: true,
    });
    setCompletions(nextCompletions);

    const remainingPending = activeCard.items.filter(
      (i) => i.status === 'pending' && i.mapping.id !== mappingId
    );
    setAnswers({});
    setErrorMsg(null);
    if (remainingPending.length > 0) {
      setActiveMappingId(remainingPending[0].mapping.id);
    }
    showToast(`Marked "${item.mapping.subjectName}" as Not My Subject`);
  };

  const handleUndoSkipPaper = (mappingId: string) => {
    if (!activeCard || !studentProfile) return;
    const nextCompletions = removeStudentCompletion(
      studentProfile.id,
      activeCard.form.id,
      academicYear,
      mappingId
    );
    setCompletions(nextCompletions);
    setAnswers({});
    setErrorMsg(null);
  };

  const handleSubmitGeneralForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCard || !studentProfile) return;
    if (!validateRequiredAnswers(activeCard.form)) return;

    addFeedbackSubmission({
      formId: activeCard.form.id,
      academicYear,
      term: activeCard.form.term,
      program: studentProfile.program,
      semester: studentProfile.year,
      division: studentProfile.division,
      isAnonymous: true,
      answers,
    });

    const nextCompletions = recordStudentCompletion({
      studentId: studentProfile.id,
      formId: activeCard.form.id,
      academicYear,
      answers: { ...answers },
    });
    setCompletions(nextCompletions);

    showToast(`Submitted ${activeCard.form.title} anonymously`);
    handleBackToHome();
  };

  if (!studentProfile) return null;

  // =========================================================================
  // LEVEL 2A: MAPPED FEEDBACK WORKSPACE (Guided Stepper + Likert Matrix Table)
  // =========================================================================
  if (activeCard && activeCard.isMapped) {
    const theoryItems = activeCard.items.filter(
      (i) => (i.mapping.sessionType || 'Theory') === 'Theory'
    );
    const practicalItems = activeCard.items.filter(
      (i) => i.mapping.sessionType === 'Practical'
    );
    const allTheoryDone =
      theoryItems.length > 0 && theoryItems.every((i) => i.status !== 'pending');
    const allPracticalDone =
      practicalItems.length > 0 && practicalItems.every((i) => i.status !== 'pending');

    const visibleItems = activeCard.items.filter(
      (i) => paperTypeFilter === 'ALL' || (i.mapping.sessionType || 'Theory') === paperTypeFilter
    );

    const activeItem =
      activeCard.items.find((i) => i.mapping.id === activeMappingId) ||
      visibleItems[0] ||
      activeCard.items[0] ||
      null;

    const pendingCount = activeCard.items.filter((i) => i.status === 'pending').length;
    const nextPendingAfterCurrent = activeCard.items.find(
      (i) => i.status === 'pending' && i.mapping.id !== activeItem?.mapping.id
    );
    const allFormDone = activeCard.totalCount > 0 && pendingCount === 0;

    return (
      <div ref={formTopRef} className="space-y-4">
        {toastMsg && (
          <div className="fixed bottom-5 right-5 z-[60] px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-xl flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Top Context Bar */}
        <div className="bg-white rounded-xl border border-slate-200 px-4 sm:px-5 py-3.5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={handleBackToHome}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {activeCard.form.title}
              </h1>
              <p className="text-[11px] text-slate-500 truncate">
                AY {academicYear} · {studentProfile.program} · {studentProfile.year}
                {studentProfile.division ? ` · ${studentProfile.division}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                allFormDone
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-blue-50 text-blue-700 border-blue-200'
              }`}
            >
              {allFormDone && <CheckCircle2 className="w-3.5 h-3.5" />}
              <span>
                {activeCard.doneCount} / {activeCard.totalCount} Completed
              </span>
            </span>
          </div>
        </div>

        {activeCard.items.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-2">
            <p className="text-sm font-bold text-slate-800">
              No papers mapped to your class for AY {academicYear}
            </p>
            <p className="text-xs text-slate-500">
              Your class ({studentProfile.program} · {studentProfile.year}
              {studentProfile.division ? ` · ${studentProfile.division}` : ''}) has no subjects
              mapped yet.
            </p>
            <button
              type="button"
              onClick={handleBackToHome}
              className="mt-2 px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-xs font-bold cursor-pointer"
            >
              Back to My Feedbacks
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-4 items-start">
            {/* LEFT PAPER & TEACHER STEPPER RAIL */}
            <aside className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs lg:sticky lg:top-20">
              {/* Theory / Practical Filter Pills (just like Vaze Paper Type bar) */}
              <div className="p-3 border-b border-slate-100 bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Papers & Teachers
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {pendingCount} left
                  </span>
                </div>

                {(theoryItems.length > 0 || practicalItems.length > 0) && (
                  <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/60 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setPaperTypeFilter('ALL')}
                      className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                        paperTypeFilter === 'ALL'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      All ({activeCard.items.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaperTypeFilter('Theory')}
                      className={`px-2 py-1 rounded-md text-[11px] font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        paperTypeFilter === 'Theory'
                          ? 'bg-white text-blue-700 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span>Theory</span>
                      {allTheoryDone && <Check className="w-3 h-3 text-emerald-600" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaperTypeFilter('Practical')}
                      className={`px-2 py-1 rounded-md text-[11px] font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        paperTypeFilter === 'Practical'
                          ? 'bg-white text-purple-700 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span>Lab</span>
                      {allPracticalDone && <Check className="w-3 h-3 text-emerald-600" />}
                    </button>
                  </div>
                )}
              </div>

              {/* Paper List */}
              <div className="divide-y divide-slate-100 max-h-[60vh] lg:max-h-[calc(100vh-14rem)] overflow-y-auto">
                {visibleItems.map((item, idx) => {
                  const isActive = activeItem?.mapping.id === item.mapping.id;
                  const sType = item.mapping.sessionType || 'Theory';
                  return (
                    <button
                      key={item.mapping.id}
                      type="button"
                      onClick={() => handleSelectPaper(item.mapping.id)}
                      className={`w-full text-left px-3.5 py-3 transition-colors cursor-pointer flex items-start gap-2.5 ${
                        item.status === 'submitted'
                          ? isActive
                            ? 'bg-emerald-100/80 border-l-4 border-l-emerald-600'
                            : 'bg-emerald-50/75 hover:bg-emerald-100/60 border-l-4 border-l-emerald-500'
                          : isActive
                          ? 'bg-blue-50/90 border-l-4 border-l-blue-600'
                          : 'hover:bg-slate-50 border-l-4 border-l-transparent'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                          item.status === 'submitted'
                            ? 'bg-emerald-600 text-white shadow-2xs'
                            : item.status === 'skipped'
                            ? 'bg-slate-200 text-slate-600'
                            : isActive
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.status === 'submitted' ? (
                          <Check className="w-3 h-3 stroke-[2.5]" />
                        ) : item.status === 'skipped' ? (
                          '–'
                        ) : (
                          idx + 1
                        )}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <div
                            className={`text-xs font-bold leading-snug ${
                              isActive
                                ? 'text-blue-950'
                                : item.status === 'submitted'
                                ? 'text-emerald-950'
                                : 'text-slate-800'
                            }`}
                          >
                            {item.mapping.subjectName}
                          </div>
                        </div>
                        <div className="text-[11px] font-medium text-slate-500 truncate">
                          {item.mapping.teacherName}
                        </div>
                        <div className="flex flex-wrap items-center gap-1 pt-0.5">
                          <span
                            className={`px-1.5 py-0.2 rounded text-[10px] font-semibold border ${
                              sType === 'Practical'
                                ? 'bg-purple-50 text-purple-700 border-purple-200'
                                : 'bg-blue-50 text-blue-700 border-blue-200'
                            }`}
                          >
                            {sType}
                          </span>
                          {item.mapping.isOptional && (
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                              Optional
                            </span>
                          )}
                          {item.status === 'submitted' && (
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 inline-flex items-center gap-0.5">
                              <CheckCircle2 className="w-2.5 h-2.5" />
                              <span>Submitted</span>
                            </span>
                          )}
                          {item.status === 'skipped' && (
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                              Skipped
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* RIGHT ACTIVE PAPER FORM WORKSPACE */}
            <div className="space-y-4 min-w-0">
              {/* All Completed Celebration Banner */}
              {activeItem && (
                <>
                  {/* Active Paper & Teacher Context Card */}
                  <div className="bg-white rounded-xl border border-slate-200 px-4 sm:px-5 py-3 shadow-2xs flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 min-w-0">
                      <h2 className="text-sm sm:text-base font-bold text-slate-900">
                        {activeItem.mapping.subjectName}
                      </h2>
                      <span className="text-slate-300">·</span>
                      <span className="text-xs sm:text-sm font-medium text-slate-600">
                        {activeItem.mapping.teacherName}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                          activeItem.mapping.sessionType === 'Practical'
                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}
                      >
                        {activeItem.mapping.sessionType || 'Theory'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                          activeItem.mapping.isOptional
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {activeItem.mapping.isOptional ? 'Optional' : 'Compulsory'}
                      </span>
                    </div>

                    {activeItem.mapping.isOptional && activeItem.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => handleSkipOptionalPaper(activeItem.mapping.id)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                        title="Skip this elective if you are not enrolled in it"
                      >
                        <SkipForward className="w-3.5 h-3.5 text-slate-500" />
                        <span>Not My Subject (Skip)</span>
                      </button>
                    )}
                  </div>

                  {/* Submitted (Disabled Read-Only with Answers) / Skipped / Live Form */}
                  {activeItem.status === 'submitted' ? (
                    <div className="space-y-4">
                      <QuestionFormRenderer
                        questions={activeCard.form.questions}
                        answers={activeItem.submittedAnswers || {}}
                        disabled
                        onChangeAnswer={() => {}}
                        onToggleMultiChoice={() => {}}
                      />
                    </div>
                  ) : activeItem.status === 'skipped' ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-3 shadow-2xs">
                      <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center mx-auto">
                        <SkipForward className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Marked as &ldquo;Not My Subject&rdquo;
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          You skipped this optional paper ({activeItem.mapping.subjectName}).
                        </p>
                      </div>
                      <div className="flex items-center justify-center gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => handleUndoSkipPaper(activeItem.mapping.id)}
                          className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Undo Skip & Give Feedback</span>
                        </button>
                        {nextPendingAfterCurrent && (
                          <button
                            type="button"
                            onClick={() => handleSelectPaper(nextPendingAfterCurrent.mapping.id)}
                            className="px-4 py-2 rounded-lg bg-[#1d4ed8] hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>Next Pending</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitMappedPaper} className="space-y-4">
                      {errorMsg && (
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                          <span>{errorMsg}</span>
                        </div>
                      )}

                      <QuestionFormRenderer
                        questions={activeCard.form.questions}
                        answers={answers}
                        onChangeAnswer={setAnswer}
                        onToggleMultiChoice={toggleMultiChoice}
                      />

                      <div className="bg-white rounded-xl border border-slate-200 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                        <span className="text-[11px] text-slate-500">
                          Fields marked with <span className="text-rose-500">*</span> are mandatory
                        </span>
                        <button
                          type="submit"
                          className="px-5 py-2.5 rounded-lg bg-[#1d4ed8] hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                        >
                          {nextPendingAfterCurrent ? (
                            <>
                              <span>Submit &amp; Next</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </>
                          ) : (
                            <>
                              <Send className="w-3.5 h-3.5" />
                              <span>Submit Feedback</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // LEVEL 2B: GENERAL / UNMAPPED FEEDBACK WORKSPACE (e.g. SSS, Infrastructure)
  // =========================================================================
  if (activeCard && !activeCard.isMapped) {
    return (
      <div ref={formTopRef} className="max-w-4xl mx-auto space-y-5">
        {toastMsg && (
          <div className="fixed bottom-5 right-5 z-[60] px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-xl flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{toastMsg}</span>
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200 px-5 py-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={handleBackToHome}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {activeCard.form.title}
              </h1>
              {activeCard.form.description && (
                <p className="text-xs text-slate-500 mt-0.5">{activeCard.form.description}</p>
              )}
            </div>
          </div>
        </div>

        {activeCard.generalCompleted ? (
          <div className="space-y-4">

            <QuestionFormRenderer
              questions={activeCard.form.questions}
              answers={activeCard.generalAnswers || {}}
              disabled
              onChangeAnswer={() => {}}
              onToggleMultiChoice={() => {}}
            />
          </div>
        ) : (
          <form onSubmit={handleSubmitGeneralForm} className="space-y-4">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <QuestionFormRenderer
              questions={activeCard.form.questions}
              answers={answers}
              onChangeAnswer={setAnswer}
              onToggleMultiChoice={toggleMultiChoice}
            />

            <div className="bg-white rounded-xl border border-slate-200 px-4 py-3.5 flex items-center justify-between gap-3 shadow-2xs">
              <button
                type="button"
                onClick={handleBackToHome}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#1d4ed8] hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Feedback</span>
              </button>
            </div>
          </form>
        )}
      </div>
    );
  }

  // =========================================================================
  // LEVEL 1: STUDENT HOME — ONE CARD PER FEEDBACK FORM WITH LIVE PROGRESS
  // =========================================================================
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-[60] px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Student Header Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-bold text-slate-900">Feedback</h1>
            <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold">
              AY {academicYear}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {studentProfile.program} · {studentProfile.year}
            {studentProfile.division ? ` · ${studentProfile.division}` : ''}
          </p>
        </div>
      </div>

      {/* Level 1 Feedback Form Cards Grid */}
      {formCards.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-2">
          <p className="text-sm font-bold text-slate-800">
            No active feedbacks open for AY {academicYear}
          </p>
          <p className="text-xs text-slate-500">
            Please check back once your college opens a feedback cycle.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {formCards.map((card) => {
            const isComplete = card.totalCount > 0 && card.doneCount === card.totalCount;
            const pendingCount = Math.max(0, card.totalCount - card.doneCount);
            const isStarted = card.doneCount > 0 && !isComplete;
            const pct =
              card.totalCount > 0 ? Math.round((card.doneCount / card.totalCount) * 100) : 0;

            const theoryCount = card.isMapped
              ? card.items.filter((i) => (i.mapping.sessionType || 'Theory') === 'Theory').length
              : 0;
            const practicalCount = card.isMapped
              ? card.items.filter((i) => i.mapping.sessionType === 'Practical').length
              : 0;

            return (
              <div
                key={card.form.id}
                className={`h-full bg-white rounded-xl border p-5 flex flex-col justify-between gap-4 shadow-2xs transition-all ${
                  isComplete
                    ? 'border-emerald-200 bg-emerald-50/15'
                    : 'border-slate-200 hover:border-blue-300 hover:shadow-sm'
                }`}
              >
                <div className="space-y-3.5">
                  {/* Top Status Row */}
                  <div className="flex items-center justify-between gap-2">
                    {isComplete ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Completed</span>
                      </span>
                    ) : card.isMapped && card.totalCount === 0 ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200 text-[11px] font-bold">
                        Not Assigned
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          isStarted
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        <span>
                          {pendingCount} Pending
                        </span>
                      </span>
                    )}
                  </div>

                  {/* Form Title */}
                  <h2 className="text-base font-bold text-slate-900 leading-snug">
                    {card.form.title}
                  </h2>

                  {/* Single Compact Feedback Count Block */}
                  <div className="rounded-lg bg-slate-50 border border-slate-100 px-3.5 py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-blue-600 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-extrabold text-slate-900 leading-tight">
                          {card.totalCount} {card.totalCount === 1 ? 'Feedback' : 'Feedbacks'}
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                          {card.isMapped && card.totalCount > 0 ? (
                            <>
                              {theoryCount > 0 ? `${theoryCount} Theory` : ''}
                              {theoryCount > 0 && practicalCount > 0 ? ' · ' : ''}
                              {practicalCount > 0 ? `${practicalCount} Practical` : ''}
                              {(theoryCount > 0 || practicalCount > 0) ? ' · ' : ''}
                              {card.form.questions.length} Qs each
                            </>
                          ) : (
                            <>
                              {card.form.questions.length}{' '}
                              {card.form.questions.length === 1 ? 'Question' : 'Questions'}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Uniform Progress + CTA */}
                <div className="space-y-3 pt-3 border-t border-slate-100">
                  {!(card.isMapped && card.totalCount === 0) && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 font-medium">Submitted</span>
                        <span className="font-bold text-slate-800">
                          {card.doneCount} / {card.totalCount}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isComplete ? 'bg-emerald-500' : 'bg-blue-600'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {card.isMapped && card.totalCount === 0 ? (
                    <div className="text-xs font-medium text-slate-400 text-center py-2 bg-slate-50 rounded-lg border border-slate-100">
                      No papers mapped to your class
                    </div>
                  ) : isComplete ? (
                    <button
                      type="button"
                      onClick={() => handleOpenFormCard(card)}
                      className="w-full py-2.5 px-4 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Completed · View Summary</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenFormCard(card)}
                      className="w-full py-2.5 px-4 rounded-lg bg-[#1d4ed8] hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                    >
                      <span>
                        {isStarted ? `Continue (${pendingCount} left)` : 'Start Feedback'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
