import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  CheckCircle2,
  ShieldCheck,
  GraduationCap,
  ChevronRight,
  ArrowLeft,
  Send,
  Check,
  BookOpen,
} from 'lucide-react';
import {
  FeedbackForm,
  TeacherCourseMapping,
  getQuestionRatingScale,
  STAKEHOLDER_META,
  addFeedbackSubmission,
} from '../../../data/feedbackData';

interface StudentFeedbackFillModalProps {
  isOpen: boolean;
  onClose: () => void;
  form: FeedbackForm | null;
  academicYear: string;
  term?: 'Odd Semester' | 'Even Semester' | 'Annual';
  mappings: TeacherCourseMapping[];
  onSubmitted: (message: string) => void;
}

export const StudentFeedbackFillModal: React.FC<StudentFeedbackFillModalProps> = ({
  isOpen,
  onClose,
  form,
  academicYear,
  term,
  mappings,
  onSubmitted,
}) => {
  const yearMappings = useMemo(
    () =>
      form
        ? mappings.filter(
            (m) =>
              m.academicYear === academicYear &&
              (m.formId
                ? m.formId === form.id
                : form.stakeholderType === 'student_on_teacher')
          )
        : [],
    [form, mappings, academicYear]
  );

  const targetLabel = form?.mappingTargetLabel || 'Teacher';

  const programs = useMemo(
    () => Array.from(new Set(yearMappings.map((m) => m.program))).sort(),
    [yearMappings]
  );

  const [selectedProgram, setSelectedProgram] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('');
  const [respondentName, setRespondentName] = useState('');
  const [respondentOrg, setRespondentOrg] = useState('');
  const [activeMapping, setActiveMapping] = useState<TeacherCourseMapping | null>(null);
  const [submittedMappingIds, setSubmittedMappingIds] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, string | string[] | number>>({});

  const semestersForProgram = useMemo(() => {
    if (!selectedProgram) return [];
    return Array.from(
      new Set(yearMappings.filter((m) => m.program === selectedProgram).map((m) => m.semester))
    ).sort();
  }, [yearMappings, selectedProgram]);

  const divisionsForSelection = useMemo(() => {
    if (!selectedProgram || !selectedSemester) return [];
    return Array.from(
      new Set(
        yearMappings
          .filter((m) => m.program === selectedProgram && m.semester === selectedSemester)
          .map((m) => m.division)
          .filter((d): d is string => Boolean(d && d.trim()))
      )
    ).sort();
  }, [yearMappings, selectedProgram, selectedSemester]);

  const mappedTeachers = useMemo(() => {
    if (!selectedProgram || !selectedSemester) return [];
    return yearMappings.filter((m) => {
      if (m.program !== selectedProgram || m.semester !== selectedSemester) return false;
      if (divisionsForSelection.length > 0 && selectedDivision) {
        return !m.division || m.division === selectedDivision;
      }
      return true;
    });
  }, [yearMappings, selectedProgram, selectedSemester, divisionsForSelection, selectedDivision]);

  useEffect(() => {
    if (!isOpen) return;
    const firstProgram = programs[0] || '';
    setSelectedProgram(firstProgram);
    const firstSems = Array.from(
      new Set(yearMappings.filter((m) => m.program === firstProgram).map((m) => m.semester))
    ).sort();
    const firstSem = firstSems[0] || '';
    setSelectedSemester(firstSem);
    const firstDivs = Array.from(
      new Set(
        yearMappings
          .filter((m) => m.program === firstProgram && m.semester === firstSem)
          .map((m) => m.division)
          .filter((d): d is string => Boolean(d && d.trim()))
      )
    ).sort();
    setSelectedDivision(firstDivs[0] || '');
    setRespondentName('');
    setRespondentOrg('');
    setActiveMapping(null);
    setSubmittedMappingIds([]);
    setAnswers({});
  }, [isOpen, form?.id]);

  useEffect(() => {
    if (!selectedProgram) {
      setSelectedSemester('');
      return;
    }
    if (!semestersForProgram.includes(selectedSemester)) {
      setSelectedSemester(semestersForProgram[0] || '');
    }
  }, [selectedProgram, semestersForProgram, selectedSemester]);

  useEffect(() => {
    if (divisionsForSelection.length === 0) {
      setSelectedDivision('');
    } else if (!divisionsForSelection.includes(selectedDivision)) {
      setSelectedDivision(divisionsForSelection[0]);
    }
  }, [divisionsForSelection, selectedDivision]);

  if (!isOpen || !form) return null;

  const isMapped = form.isTeacherMapped;
  const stakeholderMeta = STAKEHOLDER_META[form.stakeholderType];

  const canSubmitAnswers = form.questions.every((q) => {
    if (!q.required) return true;
    const val = answers[q.id];
    if (q.type === 'rating_5') {
      const maxVal = getQuestionRatingScale(q).length;
      return typeof val === 'number' && val >= 1 && val <= maxVal;
    }
    if (q.type === 'multiple_choice') return Array.isArray(val) && val.length > 0;
    return typeof val === 'string' && val.trim().length > 0;
  });

  const handleSubmitGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmitAnswers) return;
    addFeedbackSubmission({
      formId: form.id,
      academicYear,
      term: term || 'Annual',
      program: form.stakeholderType === 'sss' ? selectedProgram || undefined : undefined,
      respondentName: form.isAnonymous ? undefined : respondentName.trim() || undefined,
      respondentOrg: form.isAnonymous ? undefined : respondentOrg.trim() || undefined,
      isAnonymous: form.isAnonymous,
      answers,
    });
    setAnswers({});
    onSubmitted(`Submitted response for ${form.title} (AY ${academicYear})`);
    onClose();
  };

  const handleSubmitTeacherFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMapping || !canSubmitAnswers) return;

    addFeedbackSubmission({
      formId: form.id,
      academicYear,
      term: term || 'Odd Semester',
      program: activeMapping.program,
      semester: activeMapping.semester,
      division: activeMapping.division,
      sessionType: activeMapping.sessionType,
      mappingId: activeMapping.id,
      subjectCode: activeMapping.subjectCode,
      subjectName: activeMapping.subjectName,
      teacherName: activeMapping.teacherName,
      respondentName: form.isAnonymous ? undefined : respondentName.trim() || undefined,
      isAnonymous: form.isAnonymous,
      answers,
    });

    setSubmittedMappingIds((prev) =>
      prev.includes(activeMapping.id) ? prev : [...prev, activeMapping.id]
    );
    const teacherSubmitted = activeMapping.teacherName;
    setActiveMapping(null);
    setAnswers({});
    onSubmitted(`Feedback submitted for ${teacherSubmitted} (AY ${academicYear})`);
  };

  const completedCount = mappedTeachers.filter((m) => submittedMappingIds.includes(m.id)).length;

  const renderQuestionsBlock = () => (
    <div className="space-y-4">
      {form.questions.map((q, idx) => {
        const val = answers[q.id];
        return (
          <div key={q.id} className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5">
            <label className="block text-xs font-bold text-slate-800 leading-snug">
              {idx + 1}. {q.label}
              {q.required && <span className="text-rose-500 ml-0.5">*</span>}
            </label>

            {q.type === 'rating_5' && (() => {
              const scale = getQuestionRatingScale(q);
              return (
                <div
                  className="grid gap-2"
                  style={{ gridTemplateColumns: `repeat(${scale.length}, minmax(0, 1fr))` }}
                >
                  {scale.map((r) => {
                    const selected = val === r.value;
                    return (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: r.value }))}
                        className={`py-2 px-1 rounded-xl border text-center transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#1d4ed8] border-[#1d4ed8] text-white shadow-xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-blue-400 hover:bg-blue-50/40'
                        }`}
                      >
                        <div className="text-sm font-extrabold">{r.value}</div>
                        <div
                          className={`text-[10px] leading-tight mt-0.5 truncate ${
                            selected ? 'text-blue-100' : 'text-slate-500'
                          }`}
                        >
                          {r.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            })()}

            {q.type === 'single_choice' && (
              <div className="flex flex-wrap items-center gap-2">
                {(q.options || []).map((opt) => {
                  const selected = val === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                      className={`text-left px-3 py-2 rounded-lg border text-xs inline-flex items-center gap-2 cursor-pointer transition-colors ${
                        selected
                          ? 'bg-blue-50 border-blue-500 text-blue-950 font-semibold'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                          selected ? 'border-blue-600' : 'border-slate-300'
                        }`}
                      >
                        {selected && <span className="w-2 h-2 rounded-full bg-blue-600" />}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {q.type === 'multiple_choice' && (
              <div className="flex flex-wrap items-center gap-2">
                {(q.options || []).map((opt) => {
                  const selectedArr = Array.isArray(val) ? val : [];
                  const checked = selectedArr.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        const next = checked
                          ? selectedArr.filter((v) => v !== opt)
                          : [...selectedArr, opt];
                        setAnswers((prev) => ({ ...prev, [q.id]: next }));
                      }}
                      className={`text-left px-3 py-2 rounded-lg border text-xs inline-flex items-center gap-2 cursor-pointer transition-colors ${
                        checked
                          ? 'bg-blue-50 border-blue-500 text-blue-950 font-semibold'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          checked
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {q.type === 'short_text' && (
              <input
                type="text"
                value={typeof val === 'string' ? val : ''}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                placeholder={q.placeholder || 'Enter your response...'}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
              />
            )}

            {q.type === 'paragraph' && (
              <textarea
                rows={3}
                value={typeof val === 'string' ? val : ''}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                placeholder={q.placeholder || 'Write your feedback here...'}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none resize-none"
              />
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-[10.5px] font-bold">
                <GraduationCap className="w-3 h-3" />
                <span>{stakeholderMeta.shortLabel}</span>
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                AY {academicYear}
                {isMapped && term ? ` · ${term}` : ''}
              </span>
              {form.isAnonymous && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Anonymous</span>
                </span>
              )}
            </div>
            <h2 className="text-base font-bold text-slate-900">{form.title}</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {!isMapped ? (
            <form id="general-feedback-form" onSubmit={handleSubmitGeneral} className="space-y-4">
              {form.description && (
                <p className="text-xs text-slate-600 leading-relaxed">{form.description}</p>
              )}

              {!form.isAnonymous && (
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      value={respondentName}
                      onChange={(e) => setRespondentName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {form.stakeholderType === 'employer'
                        ? 'Organization / Company'
                        : form.stakeholderType === 'alumni'
                        ? 'Graduation Batch / Program'
                        : 'Department / Role'}
                    </label>
                    <input
                      type="text"
                      value={respondentOrg}
                      onChange={(e) => setRespondentOrg(e.target.value)}
                      placeholder={
                        form.stakeholderType === 'employer'
                          ? 'e.g. Infosys Ltd.'
                          : form.stakeholderType === 'alumni'
                          ? 'e.g. B.Sc. CS 2023'
                          : 'Optional'
                      }
                      className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              )}

              {renderQuestionsBlock()}
            </form>
          ) : !activeMapping ? (
            <>
              {form.description && (
                <p className="text-xs text-slate-600 leading-relaxed">{form.description}</p>
              )}

              {/* Step 1: Select Program, Year & Division */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  1. Select Your Class
                </div>
                <div
                  className={`grid grid-cols-1 gap-3 ${
                    divisionsForSelection.length > 0 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
                  }`}
                >
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Program</label>
                    <select
                      value={selectedProgram}
                      onChange={(e) => {
                        setSelectedProgram(e.target.value);
                        setSubmittedMappingIds([]);
                      }}
                      className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded-lg bg-white outline-none focus:border-blue-500 cursor-pointer"
                    >
                      {programs.length === 0 && <option value="">No mapped programs yet</option>}
                      {programs.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Year</label>
                    <select
                      value={selectedSemester}
                      onChange={(e) => {
                        setSelectedSemester(e.target.value);
                        setSubmittedMappingIds([]);
                      }}
                      className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded-lg bg-white outline-none focus:border-blue-500 cursor-pointer"
                    >
                      {semestersForProgram.length === 0 && <option value="">No years</option>}
                      {semestersForProgram.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  {divisionsForSelection.length > 0 && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Division
                      </label>
                      <select
                        value={selectedDivision}
                        onChange={(e) => {
                          setSelectedDivision(e.target.value);
                          setSubmittedMappingIds([]);
                        }}
                        className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded-lg bg-white outline-none focus:border-blue-500 cursor-pointer"
                      >
                        {divisionsForSelection.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>

              {/* Step 2: Mapped Targets List */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    2. Select {targetLabel} to Evaluate ({mappedTeachers.length})
                  </div>
                  {mappedTeachers.length > 0 && (
                    <span className="text-[11px] font-semibold text-slate-500">
                      {completedCount} of {mappedTeachers.length} completed
                    </span>
                  )}
                </div>

                {mappedTeachers.length === 0 ? (
                  <div className="p-6 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50/40 text-xs text-slate-500">
                    No {targetLabel.toLowerCase()} mappings found for this selection. Add mappings in
                    the <strong>Mapping</strong> tab.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {mappedTeachers.map((m) => {
                      const isDone = submittedMappingIds.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setActiveMapping(m);
                            setAnswers({});
                          }}
                          className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                            isDone
                              ? 'bg-emerald-50/60 border-emerald-200 hover:border-emerald-300'
                              : 'bg-white border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 shadow-2xs'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-bold text-slate-900">
                                {m.teacherName}
                              </span>
                              {m.sessionType && (
                                <span
                                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                                    m.sessionType === 'Practical'
                                      ? 'bg-violet-50 text-violet-700 border-violet-200'
                                      : 'bg-blue-50 text-blue-700 border-blue-200'
                                  }`}
                                >
                                  {m.sessionType}
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-600 mt-0.5 inline-flex items-center gap-1.5">
                              <BookOpen className="w-3 h-3 text-slate-400" />
                              <span>{m.subjectName}</span>
                            </div>
                          </div>

                          {isDone ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold shrink-0">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Submitted</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 shrink-0">
                              <span>Give Feedback</span>
                              <ChevronRight className="w-4 h-4" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          ) : (
            <form
              id="student-teacher-eval-form"
              onSubmit={handleSubmitTeacherFeedback}
              className="space-y-5"
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setActiveMapping(null)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to List</span>
                </button>
                <span className="text-[11px] text-slate-500">
                  {activeMapping.program} · {activeMapping.semester}
                  {activeMapping.division ? ` · ${activeMapping.division}` : ''}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-blue-950">{activeMapping.teacherName}</div>
                  <div className="text-[11.5px] text-blue-800 mt-0.5">
                    {activeMapping.subjectName}
                    {activeMapping.sessionType ? ` · ${activeMapping.sessionType}` : ''}
                  </div>
                </div>
                <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-white text-blue-700 border border-blue-200">
                  Evaluating
                </span>
              </div>

              {renderQuestionsBlock()}
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
          {!isMapped ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="general-feedback-form"
                disabled={!canSubmitAnswers}
                className="px-5 py-2 rounded-lg bg-[#1d4ed8] hover:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Feedback</span>
              </button>
            </>
          ) : !activeMapping ? (
            <>
              <span className="text-[11px] text-slate-500">
                {completedCount > 0
                  ? `${completedCount} response${completedCount !== 1 ? 's' : ''} recorded`
                  : 'Select any mapped teacher to submit a response'}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Close
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setActiveMapping(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                form="student-teacher-eval-form"
                disabled={!canSubmitAnswers}
                className="px-5 py-2 rounded-lg bg-[#1d4ed8] hover:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Feedback</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
