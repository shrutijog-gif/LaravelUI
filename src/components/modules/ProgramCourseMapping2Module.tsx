import React, { useMemo, useState } from 'react';
import { Home, Plus, Trash2, X, BookOpen, ArrowLeft, Search, Pencil } from 'lucide-react';
import { TablePagination } from '../common/TablePagination';

export type CourseRoleV2 =
  | 'Major'
  | 'Minor'
  | 'GEOE (Generic Elective or Open Electives)'
  | 'SEC (Skill Enhancement Course)'
  | 'IKS (Indian Knowledge System)'
  | 'AEC (Ability Enhancement Course)'
  | 'VEC (Value Education Course)'
  | 'CC (Co-curricular Course)';

export interface ProgramSubjectPairV2 {
  id: string;
  program: string;
  subject: string;
}

export interface ProgramCourseMappingV2 {
  id: string;
  pairId: string;
  academicYear: string;
  program: string;
  programYear: string;
  semester: string;
  majorSubject: string;
  courseName: string;
  courseCode?: string;
  subject?: string;
  role: CourseRoleV2;
}

const PAIRS_STORAGE_KEY = 'mudhoji_program_subject_pairs_v2';
const STORAGE_KEY = 'mudhoji_program_course_mappings_v2';
const NEP_CONFIG_KEY = 'mudhoji_nep_year_config_v2';
const COURSES_STORAGE_KEY = 'mudhoji_courses_papers';
const PROGRAMS_STORAGE_KEY = 'mudhoji_academics_programs';
const SUBJECTS_STORAGE_KEY = 'mudhoji_academics_subjects';

const ACADEMIC_YEARS = ['2024-25', '2025-26', '2026-27'];
const PROGRAM_YEARS = ['First Year (FY)', 'Second Year (SY)', 'Third Year (TY)', 'Fourth Year (Final)'];
const SEMESTERS = [
  'Semester 1',
  'Semester 2',
  'Semester 3',
  'Semester 4',
  'Semester 5',
  'Semester 6',
  'Semester 7',
  'Semester 8',
];
const COURSE_ROLES: CourseRoleV2[] = [
  'Major',
  'Minor',
  'GEOE (Generic Elective or Open Electives)',
  'SEC (Skill Enhancement Course)',
  'IKS (Indian Knowledge System)',
  'AEC (Ability Enhancement Course)',
  'VEC (Value Education Course)',
  'CC (Co-curricular Course)',
];

const DEFAULT_PROGRAMS = ['Bachelor of Arts', 'Bachelor of Commerce', 'Bachelor of Science'];
const DEFAULT_SUBJECTS = [
  'Geography',
  'Physics',
  'English',
  'Marathi',
  'History',
  'Chemistry',
  'Mathematics',
];
const DEFAULT_COURSES: Array<{ courseName: string; courseCode?: string; subject?: string }> = [
  { courseName: 'Introduction to German Literature', courseCode: 'GER-101', subject: 'German' },
  { courseName: 'Data Structures & Algorithms', courseCode: 'CS-201', subject: 'Computer Science' },
  { courseName: 'Financial Accounting & Auditing', courseCode: 'COM-102', subject: 'Commerce' },
  { courseName: 'Applied Machine Learning', courseCode: 'AI-301', subject: 'AI & Data Science' },
];

export const ProgramCourseMapping2Module: React.FC = () => {
  const [pairs, setPairs] = useState<ProgramSubjectPairV2[]>(() => {
    let existing: ProgramSubjectPairV2[] = [];
    try {
      const saved = localStorage.getItem(PAIRS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) existing = parsed;
      }
    } catch {
      // ignore
    }
    try {
      const savedProgs = localStorage.getItem(PROGRAMS_STORAGE_KEY);
      const progs: string[] = savedProgs
        ? (JSON.parse(savedProgs) as any[]).map((p) => p.name).filter(Boolean)
        : DEFAULT_PROGRAMS;
      const list = progs.length > 0 ? progs : DEFAULT_PROGRAMS;
      const existingPrograms = new Set(existing.map((p) => p.program));
      const missing = list
        .filter((program) => !existingPrograms.has(program))
        .map((program, idx) => ({
          id: `psp2-init-${Date.now()}-${idx}`,
          program,
          subject: '',
        }));
      return [...existing, ...missing];
    } catch {
      return existing;
    }
  });

  const [mappings, setMappings] = useState<ProgramCourseMappingV2[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const availablePrograms = useMemo(() => {
    try {
      const saved = localStorage.getItem(PROGRAMS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((p: any) => p.name).filter(Boolean) as string[];
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_PROGRAMS;
  }, []);

  const availableCourses = useMemo(() => {
    try {
      const saved = localStorage.getItem(COURSES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((c: any) => ({
            courseName: c.courseName,
            courseCode: c.courseCode,
            subject: c.subject,
          }));
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_COURSES;
  }, []);

  const availableSubjects = useMemo(() => {
    try {
      const saved = localStorage.getItem(SUBJECTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((s: any) => s.name).filter(Boolean) as string[];
        }
      }
    } catch {
      // ignore
    }
    const fromCourses = availableCourses.map((c) => c.subject).filter(Boolean) as string[];
    return Array.from(new Set([...DEFAULT_SUBJECTS, ...fromCourses]));
  }, [availableCourses]);

  // Step 1: Program-Subject list state
  const [searchQuery, setSearchQuery] = useState('');
  const [pairPage, setPairPage] = useState(1);
  const [pairPageSize, setPairPageSize] = useState(10);
  const [isAddPairOpen, setIsAddPairOpen] = useState(false);
  const [newProgram, setNewProgram] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [editingSubjectRowId, setEditingSubjectRowId] = useState<string | null>(null);

  // Step 2: Active Program-Subject detail state
  const [activePair, setActivePair] = useState<ProgramSubjectPairV2 | null>(null);
  const [academicYear, setAcademicYear] = useState('2025-26');
  const [addingTarget, setAddingTarget] = useState<{ programYear: string; semester: string } | null>(null);
  const [selectedCourseNames, setSelectedCourseNames] = useState<string[]>([]);
  const [isCourseDropdownOpen, setIsCourseDropdownOpen] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [nepEnabledMap, setNepEnabledMap] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(NEP_CONFIG_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // ignore
    }
    return {};
  });

  const isNepEnabledForYear = (pairId: string, yr: string, progYear: string) => {
    const key = `${pairId}|||${yr}|||${progYear}`;
    return Boolean(nepEnabledMap[key]);
  };

  const toggleNepForYear = (pairId: string, yr: string, progYear: string) => {
    const key = `${pairId}|||${yr}|||${progYear}`;
    const next = { ...nepEnabledMap, [key]: !isNepEnabledForYear(pairId, yr, progYear) };
    setNepEnabledMap(next);
    try {
      localStorage.setItem(NEP_CONFIG_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };
  const [selectedRole, setSelectedRole] = useState<CourseRoleV2>('Major');

  const persistPairs = (next: ProgramSubjectPairV2[]) => {
    setPairs(next);
    try {
      localStorage.setItem(PAIRS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const persist = (next: ProgramCourseMappingV2[]) => {
    setMappings(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const filteredPairs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return pairs;
    return pairs.filter(
      (p) => p.program.toLowerCase().includes(q) || p.subject.toLowerCase().includes(q)
    );
  }, [pairs, searchQuery]);

  const handleSavePair = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProgram || !newSubject) return;
    const exists = pairs.some((p) => p.program === newProgram && p.subject === newSubject);
    if (!exists) {
      persistPairs([
        ...pairs,
        { id: `psp2-${Date.now()}`, program: newProgram, subject: newSubject },
      ]);
    }
    setIsAddPairOpen(false);
  };

  const handleDeletePair = (id: string) => {
    persistPairs(pairs.filter((p) => p.id !== id));
    persist(mappings.filter((m) => m.pairId !== id));
  };

  const openAddForSemester = (programYear: string, semester: string) => {
    setAddingTarget({ programYear, semester });
    setSelectedCourseNames([]);
    setIsCourseDropdownOpen(false);
    setSelectedRole('Major');
  };

  const toggleSelectedCourse = (courseName: string) => {
    setSelectedCourseNames((prev) =>
      prev.includes(courseName) ? prev.filter((c) => c !== courseName) : [...prev, courseName]
    );
  };

  const handleSaveSingleCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePair || !addingTarget || selectedCourseNames.length === 0) return;

    const existingNames = new Set(
      mappings
        .filter(
          (m) =>
            m.pairId === activePair.id &&
            m.academicYear === academicYear &&
            m.programYear === addingTarget.programYear &&
            m.semester === addingTarget.semester
        )
        .map((m) => m.courseName)
    );

    const added: ProgramCourseMappingV2[] = selectedCourseNames
      .filter((name) => !existingNames.has(name))
      .map((name) => {
        const meta = availableCourses.find((c) => c.courseName === name);
        return {
          id: `pcm2-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          pairId: activePair.id,
          academicYear,
          program: activePair.program,
          programYear: addingTarget.programYear,
          semester: addingTarget.semester,
          majorSubject: activePair.subject,
          courseName: name,
          courseCode: meta?.courseCode,
          subject: meta?.subject,
          role: selectedRole,
        };
      });

    if (added.length > 0) {
      persist([...mappings, ...added]);
    }
    setAddingTarget(null);
  };

  const handleRoleChange = (id: string, role: CourseRoleV2) => {
    persist(mappings.map((m) => (m.id === id ? { ...m, role } : m)));
  };

  const handleDeleteMapping = (id: string) => {
    persist(mappings.filter((m) => m.id !== id));
  };

  // ============================================================================
  // STEP 1: Program & Subject List (+ Manage Courses Drawer)
  // ============================================================================
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
        <Home className="w-3.5 h-3.5" />
        <span>/</span>
        <span>Academics</span>
        <span>/</span>
        <span className="text-slate-600">Program–Course Mapping 2</span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Program–Course Mapping</h2>
          <p className="text-xs text-slate-500">
            Add a Program &amp; Subject row below, then click Manage Courses to map semester-wise courses.
          </p>
        </div>
        {mappings.length > 0 && (
          <button
            type="button"
            onClick={() => persist([])}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer transition-colors shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All Mappings</span>
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 flex items-center justify-end">
          <div className="relative w-full max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search program or subject..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPairPage(1);
              }}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-400"
            />
          </div>
        </div>

        {filteredPairs.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-semibold text-slate-600">
              No Program–Subject pairs added yet. Click &ldquo;Add Program–Subject&rdquo; to get started.
            </p>
          </div>
        ) : (
          <>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Program</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Mapped Courses</th>
                  <th className="py-3 px-4 w-48 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                <tr className="bg-slate-50/50">
                  <td className="py-2.5 px-4">
                    <select
                      value={newProgram}
                      onChange={(e) => setNewProgram(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-400 cursor-pointer"
                    >
                      <option value="">Select Program</option>
                      {availablePrograms.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2.5 px-4">
                    <select
                      value={newSubject}
                      onChange={(e) => setNewSubject(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-400 cursor-pointer"
                    >
                      <option value="">Select Subject</option>
                      {availableSubjects.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2.5 px-4 text-slate-400 text-[11px]">—</td>
                  <td className="py-2.5 px-4 text-right">
                    <button
                      type="button"
                      disabled={!newProgram || !newSubject}
                      onClick={() => {
                        if (!newProgram || !newSubject) return;
                        const exists = pairs.some(
                          (p) => p.program === newProgram && p.subject === newSubject
                        );
                        if (!exists) {
                          persistPairs([
                            { id: `psp2-${Date.now()}`, program: newProgram, subject: newSubject },
                            ...pairs,
                          ]);
                        }
                        setNewProgram('');
                        setNewSubject('');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-xs font-bold cursor-pointer transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </td>
                </tr>
                {filteredPairs
                  .slice((pairPage - 1) * pairPageSize, pairPage * pairPageSize)
                  .map((item) => {
                    const count = mappings.filter((m) => m.pairId === item.id).length;
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4 font-semibold text-slate-900">{item.program}</td>
                        <td className="py-3 px-4 text-slate-700">
                          <div className="inline-flex items-center gap-2">
                            {editingSubjectRowId === item.id ? (
                              <select
                                autoFocus
                                value={item.subject}
                                onBlur={() => setEditingSubjectRowId(null)}
                                onChange={(e) => {
                                  const nextSubj = e.target.value;
                                  persistPairs(
                                    pairs.map((p) => (p.id === item.id ? { ...p, subject: nextSubj } : p))
                                  );
                                  persist(
                                    mappings.map((m) =>
                                      m.pairId === item.id ? { ...m, majorSubject: nextSubj } : m
                                    )
                                  );
                                  setEditingSubjectRowId(null);
                                }}
                                className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-blue-400 bg-white focus:outline-none cursor-pointer"
                              >
                                <option value="">Select Subject</option>
                                {availableSubjects.map((s) => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                            ) : item.subject && item.subject !== 'General' ? (
                              <button
                                type="button"
                                onClick={() => setEditingSubjectRowId(item.id)}
                                className="border-b border-dotted border-slate-400 hover:border-blue-600 hover:text-blue-700 cursor-pointer text-left"
                                title="Click to change subject"
                              >
                                {item.subject}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setEditingSubjectRowId(item.id)}
                                className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-700 text-[11px] font-semibold cursor-pointer transition-colors"
                                title={`Add subject for ${item.program}`}
                              >
                                <Plus className="w-3 h-3" />
                                <span>Add</span>
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          {(() => {
                            const rowMappings = mappings.filter((m) => m.pairId === item.id);
                            if (rowMappings.length === 0) {
                              return (
                                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[11px] font-semibold">
                                  0 courses
                                </span>
                              );
                            }
                            const byYear = rowMappings.reduce<Record<string, number>>((acc, m) => {
                              acc[m.academicYear] = (acc[m.academicYear] || 0) + 1;
                              return acc;
                            }, {});
                            return (
                              <div className="flex flex-wrap gap-1.5">
                                {Object.entries(byYear)
                                  .sort(([a], [b]) => a.localeCompare(b))
                                  .map(([yr, cnt]) => (
                                    <span
                                      key={yr}
                                      className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-semibold"
                                    >
                                      {yr}: {cnt}
                                    </span>
                                  ))}
                              </div>
                            );
                          })()}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={!item.subject || item.subject === 'General'}
                              onClick={() => {
                                setActivePair(item);
                                setAddingTarget(null);
                              }}
                              className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline disabled:text-slate-300 disabled:no-underline disabled:cursor-not-allowed cursor-pointer"
                              title={!item.subject || item.subject === 'General' ? 'Add a subject first' : 'Manage Courses'}
                            >
                              Manage Courses
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePair(item.id)}
                              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-rose-600 hover:border-rose-300 cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
            <TablePagination
              totalItems={filteredPairs.length}
              pageSize={pairPageSize}
              currentPage={pairPage}
              onPageChange={setPairPage}
              onPageSizeChange={setPairPageSize}
            />
          </>
        )}
      </div>

      {isAddPairOpen && (
        <div
          onClick={() => setIsAddPairOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Add Program–Subject</h3>
              <button
                type="button"
                onClick={() => setIsAddPairOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePair} className="p-5 space-y-4 flex-1 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Program <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={newProgram}
                    onChange={(e) => setNewProgram(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-400 cursor-pointer"
                  >
                    <option value="">Select Program</option>
                    {availablePrograms.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Subject <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-400 cursor-pointer"
                  >
                    <option value="">Select Subject</option>
                    {availableSubjects.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddPairOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activePair && (
        <div
          onClick={() => {
            setAddingTarget(null);
            setActivePair(null);
          }}
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-[95vw] max-w-7xl bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Manage Courses — {activePair.program} {activePair.subject ? `(${activePair.subject})` : ''}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Click + Add under any semester to assign a course and its NEP course type.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-400 cursor-pointer"
                >
                  {ACADEMIC_YEARS.map((yr) => (
                    <option key={yr} value={yr}>{yr}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setAddingTarget(null);
                    setActivePair(null);
                  }}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 space-y-4 flex-1 overflow-y-auto">
              {(() => {
                let yearCount = 3;
                try {
                  const savedProgs = localStorage.getItem(PROGRAMS_STORAGE_KEY);
                  if (savedProgs) {
                    const progs = JSON.parse(savedProgs) as any[];
                    const found = progs.find((p) => p.name === activePair.program);
                    const months = Number(found?.durationMonths);
                    if (months >= 48) yearCount = 4;
                    else if (months > 0 && months <= 24) yearCount = 2;
                  }
                } catch {
                  // ignore
                }
                const hasYear4Mappings = mappings.some(
                  (m) =>
                    m.pairId === activePair.id &&
                    m.academicYear === academicYear &&
                    (m.programYear === 'Fourth Year (Final)' || m.semester === 'Semester 7' || m.semester === 'Semester 8')
                );
                if (hasYear4Mappings) yearCount = 4;
                const allYears = [
                  { label: 'Year 1', programYear: 'First Year (FY)', sems: ['Semester 1', 'Semester 2'] },
                  { label: 'Year 2', programYear: 'Second Year (SY)', sems: ['Semester 3', 'Semester 4'] },
                  { label: 'Year 3', programYear: 'Third Year (TY)', sems: ['Semester 5', 'Semester 6'] },
                  { label: 'Year 4', programYear: 'Fourth Year (Final)', sems: ['Semester 7', 'Semester 8'] },
                ].slice(0, yearCount);

                return (
                  <div className={`grid grid-cols-1 gap-4 ${yearCount === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}`}>
                    {allYears.map((yr) => {
                      const nepEnabled = isNepEnabledForYear(activePair.id, academicYear, yr.programYear);
                      return (
                  <div
                    key={yr.label}
                    className="rounded-2xl border border-slate-200 bg-slate-50/40 flex flex-col"
                  >
                    <div className="px-4 py-2.5 bg-slate-100/80 border-b border-slate-200 rounded-t-2xl flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-slate-800">{yr.label}</span>
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={nepEnabled}
                          onChange={() => toggleNepForYear(activePair.id, academicYear, yr.programYear)}
                          className="w-3.5 h-3.5 rounded accent-blue-600 cursor-pointer"
                        />
                        <span>NEP</span>
                      </label>
                    </div>
                    <div className="grid grid-cols-2 divide-x divide-slate-200 flex-1 rounded-b-2xl">
                      {yr.sems.map((sem) => {
                        const semCourses = mappings.filter(
                          (m) =>
                            m.pairId === activePair.id &&
                            m.academicYear === academicYear &&
                            m.programYear === yr.programYear &&
                            m.semester === sem
                        );
                        return (
                          <div key={sem} className="p-3 flex flex-col gap-2.5 bg-white">
                            <div className="relative flex items-center justify-between gap-1">
                              <span className="text-[11px] font-bold text-slate-700">
                                {sem.replace('Semester ', 'Sem ')}
                              </span>
                              <button
                                type="button"
                                onClick={() => openAddForSemester(yr.programYear, sem)}
                                className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                <span>Add</span>
                              </button>

                              {addingTarget?.programYear === yr.programYear && addingTarget?.semester === sem && (
                                <form
                                  onSubmit={handleSaveSingleCourse}
                                  className={`absolute top-full mt-2 z-30 w-[440px] max-w-[85vw] p-3.5 rounded-xl border border-slate-200 bg-white shadow-xl space-y-3 ${
                                    sem === 'Semester 1' || sem === 'Semester 2'
                                      ? 'left-0'
                                      : sem === 'Semester 3' || sem === 'Semester 4'
                                      ? 'left-1/2 -translate-x-1/2'
                                      : 'right-0'
                                  }`}
                                >
                                  <div
                                    className={`absolute -top-1.5 w-3 h-3 rotate-45 bg-white border-l border-t border-slate-200 ${
                                      sem === 'Semester 1' || sem === 'Semester 2'
                                        ? 'left-32'
                                        : sem === 'Semester 3' || sem === 'Semester 4'
                                        ? 'left-1/2 -translate-x-1/2'
                                        : 'right-4'
                                    }`}
                                  />
                                  <div className="grid grid-cols-2 gap-2.5">
                                    <div className="space-y-1 relative">
                                      <label className="text-[11px] font-bold text-slate-700">
                                        Course Name <span className="text-rose-500">*</span>
                                      </label>
                                      <button
                                        type="button"
                                        onClick={() => setIsCourseDropdownOpen((v) => !v)}
                                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white text-left flex items-center justify-between gap-2 focus:outline-none focus:border-blue-400 cursor-pointer"
                                      >
                                        <span className="truncate text-slate-700">
                                          {selectedCourseNames.length === 0
                                            ? 'Select Courses'
                                            : `${selectedCourseNames.length} selected`}
                                        </span>
                                        <span className="text-[10px] text-slate-400">▼</span>
                                      </button>
                                      {isCourseDropdownOpen && (
                                        <div className="absolute left-0 top-full mt-1 z-40 min-w-full w-max max-w-[360px] max-h-48 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg py-1">
                                          {availableCourses.map((crs) => {
                                            const checked = selectedCourseNames.includes(crs.courseName);
                                            return (
                                              <label
                                                key={crs.courseName}
                                                className={`px-2.5 py-1.5 flex items-center gap-2 text-xs cursor-pointer ${
                                                  checked
                                                    ? 'bg-blue-50/70 font-semibold text-slate-900'
                                                    : 'text-slate-700 hover:bg-slate-50'
                                                }`}
                                              >
                                                <input
                                                  type="checkbox"
                                                  checked={checked}
                                                  onChange={() => toggleSelectedCourse(crs.courseName)}
                                                  className="w-3.5 h-3.5 rounded accent-blue-600 cursor-pointer shrink-0"
                                                />
                                                <span>{crs.courseName}</span>
                                              </label>
                                            );
                                          })}
                                        </div>
                                      )}
                                    </div>
                                    {nepEnabled && (
                                      <div className="space-y-1">
                                        <label className="text-[11px] font-bold text-slate-700">
                                          Course Type <span className="text-rose-500">*</span>
                                        </label>
                                        <select
                                          value={selectedRole}
                                          onChange={(e) => setSelectedRole(e.target.value as CourseRoleV2)}
                                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-400 cursor-pointer"
                                        >
                                          {COURSE_ROLES.map((r) => (
                                            <option key={r} value={r}>{r}</option>
                                          ))}
                                        </select>
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setAddingTarget(null)}
                                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 text-xs font-bold cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="submit"
                                      className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                                    >
                                      Add
                                    </button>
                                  </div>
                                </form>
                              )}
                            </div>

                            {semCourses.length === 0 ? (
                              <p className="text-[11px] text-slate-400 italic">No courses</p>
                            ) : (
                              <div className="space-y-1.5">
                                {semCourses.map((crs) => (
                                  <div
                                    key={crs.id}
                                    className="p-2 rounded-lg border border-slate-100 bg-slate-50/70 flex items-start justify-between gap-1.5"
                                  >
                                    <div className="min-w-0">
                                      <div className="text-[11px] font-semibold text-slate-900 leading-snug">
                                        {crs.courseName}
                                      </div>
                                      {nepEnabled && (
                                        editingCourseId === crs.id ? (
                                          <select
                                            autoFocus
                                            value={crs.role}
                                            onBlur={() => setEditingCourseId(null)}
                                            onChange={(e) => {
                                              handleRoleChange(crs.id, e.target.value as CourseRoleV2);
                                              setEditingCourseId(null);
                                            }}
                                            className="mt-1 w-full max-w-full px-2 py-0.5 text-[10px] font-semibold rounded border border-blue-400 bg-white focus:outline-none cursor-pointer"
                                          >
                                            {COURSE_ROLES.map((r) => (
                                              <option key={r} value={r}>{r}</option>
                                            ))}
                                          </select>
                                        ) : (
                                          <div className="text-[10px] font-semibold text-blue-700 mt-0.5">
                                            {crs.role.split(' (')[0]}
                                          </div>
                                        )
                                      )}
                                    </div>
                                    <div className="flex items-center gap-0.5 shrink-0">
                                      {nepEnabled && (
                                        <button
                                          type="button"
                                          onClick={() => setEditingCourseId(crs.id)}
                                          className="p-1 rounded text-slate-400 hover:text-blue-600 cursor-pointer"
                                          title="Edit course type"
                                        >
                                          <Pencil className="w-3 h-3" />
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteMapping(crs.id)}
                                        className="p-1 rounded text-slate-400 hover:text-rose-600 cursor-pointer"
                                        title="Remove"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setAddingTarget(null);
                  setActivePair(null);
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
