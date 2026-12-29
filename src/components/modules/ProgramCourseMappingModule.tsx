import React, { useMemo, useState } from 'react';
import { Home, Plus, Trash2, X, Search, ArrowLeft } from 'lucide-react';
import { TablePagination } from '../common/TablePagination';

export type NepCategoryId = 'Major' | 'Minor' | 'GEOE' | 'SEC' | 'IKS' | 'AEC' | 'VEC' | 'CC';

export interface ProgramSubjectAssignment {
  id: string;
  programName: string;
  programYear: string;
  subject: string;
}

export interface ProgramCourseAssignment {
  id: string;
  assignmentId: string;
  category: NepCategoryId;
  semester: string;
  courseName: string;
  courseCode?: string;
  subject?: string;
}

const ASSIGNMENTS_KEY = 'mudhoji_program_subject_assignments';
const COURSES_MAP_KEY = 'mudhoji_program_course_mappings';
const PROGRAMS_STORAGE_KEY = 'mudhoji_academics_programs';
const COURSES_STORAGE_KEY = 'mudhoji_courses_papers';

const PROGRAM_YEARS = ['First Year', 'Second Year', 'Third Year', 'Fourth Year'];

const YEAR_SEMESTERS: Record<string, [string, string]> = {
  'First Year': ['Semester 1', 'Semester 2'],
  'Second Year': ['Semester 3', 'Semester 4'],
  'Third Year': ['Semester 5', 'Semester 6'],
  'Fourth Year': ['Semester 7', 'Semester 8'],
};

const NEP_CATEGORIES: Array<{ id: NepCategoryId; label: string; subtitle?: string }> = [
  { id: 'Major', label: 'Major' },
  { id: 'Minor', label: 'Minor' },
  { id: 'GEOE', label: 'GEOE', subtitle: '(Generic Elective or Open Electives)' },
  { id: 'SEC', label: 'SEC', subtitle: '(Skill Enhancement Course)' },
  { id: 'IKS', label: 'IKS', subtitle: '(Indian Knowledge System)' },
  { id: 'AEC', label: 'AEC', subtitle: '(Ability Enhancement Course)' },
  { id: 'VEC', label: 'VEC', subtitle: '(Value Education Course)' },
  { id: 'CC', label: 'CC', subtitle: '(Co-curricular Course)' },
];

const DEFAULT_PROGRAMS = ['Bachelor of Arts', 'B.Sc. Computer Science', 'Master of Arts (MA)'];
const DEFAULT_SUBJECTS = [
  'Advanced Nutrition',
  'Geography',
  'Computer Science',
  'German',
  'Commerce',
  'AI & Data Science',
];
const DEFAULT_COURSES: Array<{ courseName: string; courseCode?: string; subject?: string }> = [
  { courseName: 'Advanced Nutrition', courseCode: 'NUT-101', subject: 'Advanced Nutrition' },
  { courseName: 'Introduction to German Literature', courseCode: 'GER-101', subject: 'German' },
  { courseName: 'Data Structures & Algorithms', courseCode: 'CS-201', subject: 'Computer Science' },
  { courseName: 'Financial Accounting & Auditing', courseCode: 'COM-102', subject: 'Commerce' },
  { courseName: 'Applied Machine Learning', courseCode: 'AI-301', subject: 'AI & Data Science' },
];

const INITIAL_ASSIGNMENTS: ProgramSubjectAssignment[] = [
  { id: 'psa-1', programName: 'Bachelor of Arts', programYear: 'First Year', subject: 'Advanced Nutrition' },
];

export const ProgramCourseMappingModule: React.FC = () => {
  const [assignments, setAssignments] = useState<ProgramSubjectAssignment[]>(() => {
    try {
      const saved = localStorage.getItem(ASSIGNMENTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_ASSIGNMENTS;
  });

  const [courseMappings, setCourseMappings] = useState<ProgramCourseAssignment[]>(() => {
    try {
      const saved = localStorage.getItem(COURSES_MAP_KEY);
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
    const fromCourses = availableCourses.map((c) => c.subject).filter(Boolean) as string[];
    return Array.from(new Set([...DEFAULT_SUBJECTS, ...fromCourses]));
  }, [availableCourses]);

  // List view state
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isAssignSubjectOpen, setIsAssignSubjectOpen] = useState(false);
  const [newProgramName, setNewProgramName] = useState('');
  const [newProgramYear, setNewProgramYear] = useState('First Year');
  const [newSubject, setNewSubject] = useState('');

  // Detail view state (Assign Courses to Programs)
  const [activeAssignment, setActiveAssignment] = useState<ProgramSubjectAssignment | null>(null);
  const [activeCategory, setActiveCategory] = useState<NepCategoryId>('Major');
  const [courseDrawerSemester, setCourseDrawerSemester] = useState<string | null>(null);
  const [selectedCourseNames, setSelectedCourseNames] = useState<string[]>([]);

  const persistAssignments = (next: ProgramSubjectAssignment[]) => {
    setAssignments(next);
    try {
      localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const persistCourseMappings = (next: ProgramCourseAssignment[]) => {
    setCourseMappings(next);
    try {
      localStorage.setItem(COURSES_MAP_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const filteredAssignments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return assignments;
    return assignments.filter(
      (a) =>
        a.programName.toLowerCase().includes(q) ||
        a.programYear.toLowerCase().includes(q) ||
        a.subject.toLowerCase().includes(q)
    );
  }, [assignments, searchQuery]);

  const handleSaveSubjectAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProgramName || !newProgramYear || !newSubject) return;
    const exists = assignments.some(
      (a) =>
        a.programName === newProgramName &&
        a.programYear === newProgramYear &&
        a.subject === newSubject
    );
    if (!exists) {
      persistAssignments([
        ...assignments,
        {
          id: `psa-${Date.now()}`,
          programName: newProgramName,
          programYear: newProgramYear,
          subject: newSubject,
        },
      ]);
    }
    setIsAssignSubjectOpen(false);
  };

  const handleDeleteAssignment = (id: string) => {
    persistAssignments(assignments.filter((a) => a.id !== id));
    persistCourseMappings(courseMappings.filter((c) => c.assignmentId !== id));
  };

  const openCourseDrawer = (semester: string) => {
    if (!activeAssignment) return;
    const existing = courseMappings
      .filter(
        (c) =>
          c.assignmentId === activeAssignment.id &&
          c.category === activeCategory &&
          c.semester === semester
      )
      .map((c) => c.courseName);
    setSelectedCourseNames(existing);
    setCourseDrawerSemester(semester);
  };

  const toggleCourseSelection = (courseName: string) => {
    setSelectedCourseNames((prev) =>
      prev.includes(courseName) ? prev.filter((c) => c !== courseName) : [...prev, courseName]
    );
  };

  const handleSaveCourses = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAssignment || !courseDrawerSemester) return;

    const remaining = courseMappings.filter(
      (c) =>
        !(
          c.assignmentId === activeAssignment.id &&
          c.category === activeCategory &&
          c.semester === courseDrawerSemester
        )
    );

    const added: ProgramCourseAssignment[] = selectedCourseNames.map((name) => {
      const meta = availableCourses.find((c) => c.courseName === name);
      return {
        id: `pcm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        assignmentId: activeAssignment.id,
        category: activeCategory,
        semester: courseDrawerSemester,
        courseName: name,
        courseCode: meta?.courseCode,
        subject: meta?.subject,
      };
    });

    persistCourseMappings([...remaining, ...added]);
    setCourseDrawerSemester(null);
  };

  const handleRemoveCourse = (id: string) => {
    persistCourseMappings(courseMappings.filter((c) => c.id !== id));
  };

  // ============================================================================
  // DETAIL VIEW: Assign Courses to Programs (8 NEP Categories + 2 Semesters)
  // ============================================================================
  if (activeAssignment) {
    const semesters = YEAR_SEMESTERS[activeAssignment.programYear] || ['Semester 1', 'Semester 2'];

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
          <Home className="w-3.5 h-3.5" />
          <span>/</span>
          <span>Academics</span>
          <span>/</span>
          <button
            type="button"
            onClick={() => setActiveAssignment(null)}
            className="hover:text-slate-700 underline cursor-pointer"
          >
            Assign Subjects to Programs
          </button>
          <span>/</span>
          <span className="text-slate-600">Assign Courses to Programs</span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-slate-900">
            {activeAssignment.programName} {activeAssignment.programYear} | Subjects: {activeAssignment.subject}
          </h2>
          <button
            type="button"
            onClick={() => setActiveAssignment(null)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col md:flex-row min-h-[420px]">
          {/* Left Vertical NEP Category Tabs */}
          <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-slate-200/80 bg-slate-50/40 divide-y divide-slate-200/70 shrink-0">
            {NEP_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`w-full text-left px-4 py-3 transition-colors cursor-pointer border-l-4 ${
                    isActive
                      ? 'bg-white border-l-blue-600 text-slate-900'
                      : 'border-l-transparent text-slate-700 hover:bg-slate-100/70'
                  }`}
                >
                  <div className="text-xs font-bold">{cat.label}</div>
                  {cat.subtitle && (
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{cat.subtitle}</div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Semester Cards */}
          <div className="flex-1 p-5 grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            {semesters.map((sem) => {
              const semCourses = courseMappings.filter(
                (c) =>
                  c.assignmentId === activeAssignment.id &&
                  c.category === activeCategory &&
                  c.semester === sem
              );
              return (
                <div key={sem} className="space-y-2.5">
                  <h3 className="text-sm font-extrabold text-slate-900">{sem}</h3>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        Courses
                      </span>
                      <button
                        type="button"
                        onClick={() => openCourseDrawer(sem)}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800 underline cursor-pointer"
                      >
                        Add Courses
                      </button>
                    </div>

                    {semCourses.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        No courses assigned for {activeCategory} in {sem}.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
                        {semCourses.map((crs) => (
                          <div key={crs.id} className="py-2 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-900 truncate">
                                {crs.courseName}
                              </div>
                              {crs.courseCode && (
                                <div className="text-[11px] text-slate-500">{crs.courseCode}</div>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveCourse(crs.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                              title="Remove course"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Assign Courses Drawer */}
        {courseDrawerSemester && (
          <div
            onClick={() => setCourseDrawerSemester(null)}
            className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right"
            >
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900">Assign courses to programs</h3>
                <button
                  type="button"
                  onClick={() => setCourseDrawerSemester(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveCourses} className="p-5 space-y-4 flex-1 flex flex-col justify-between overflow-y-auto">
                <div className="space-y-4">
                  <div className="text-xs font-bold text-slate-800">
                    {activeAssignment.programName} {activeAssignment.programYear} ({activeAssignment.subject}) • {activeCategory} • {courseDrawerSemester}
                  </div>

                  <div className="rounded-xl border border-slate-200 divide-y divide-slate-100 bg-white">
                    <div className="px-3.5 py-2.5 bg-slate-50/70 text-xs font-bold text-slate-700">
                      Course Name
                    </div>
                    {(activeCategory === 'Major'
                      ? availableCourses.filter((c) => c.subject === activeAssignment.subject)
                      : availableCourses.filter((c) => c.subject !== activeAssignment.subject)
                    ).map((crs) => {
                      const active = selectedCourseNames.includes(crs.courseName);
                      return (
                        <label
                          key={crs.courseName}
                          className={`px-3.5 py-2.5 flex items-center gap-3 cursor-pointer transition-colors ${
                            active ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={active}
                            onChange={() => toggleCourseSelection(crs.courseName)}
                            className="w-4 h-4 rounded accent-blue-600 cursor-pointer shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-900 truncate">{crs.courseName}</div>
                            {(crs.courseCode || crs.subject) && (
                              <div className="text-[11px] text-slate-500 truncate">
                                {[crs.courseCode, crs.subject].filter(Boolean).join(' • ')}
                              </div>
                            )}
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setCourseDrawerSemester(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // LIST VIEW: Assign Subjects & Courses to Programs
  // ============================================================================
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
        <Home className="w-3.5 h-3.5" />
        <span>/</span>
        <span>Academics</span>
        <span>/</span>
        <span className="text-slate-600">Assign Subjects &amp; Courses to Programs</span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-slate-900">
          Assign Subjects &amp; Courses to Programs
        </h2>
        <button
          type="button"
          onClick={() => {
            setNewProgramName('');
            setNewProgramYear('First Year');
            setNewSubject('');
            setIsAssignSubjectOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Assign Subjects</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 flex items-center justify-end">
          <div className="relative w-full max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search.."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-400"
            />
          </div>
        </div>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">Program Name</th>
              <th className="py-3 px-4">Program Year</th>
              <th className="py-3 px-4">Subject</th>
              <th className="py-3 px-4 w-44 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filteredAssignments.slice((page - 1) * pageSize, page * pageSize).map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-3 px-4 font-semibold text-slate-900">{item.programName}</td>
                <td className="py-3 px-4 text-slate-700">{item.programYear}</td>
                <td className="py-3 px-4 text-slate-700">{item.subject}</td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveAssignment(item);
                        setActiveCategory('Major');
                      }}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                    >
                      Assign Courses
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAssignment(item.id)}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-rose-600 hover:border-rose-300 cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <TablePagination
          totalItems={filteredAssignments.length}
          pageSize={pageSize}
          currentPage={page}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      {/* Assign Subjects Drawer */}
      {isAssignSubjectOpen && (
        <div
          onClick={() => setIsAssignSubjectOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Assign Subjects to Program</h3>
              <button
                type="button"
                onClick={() => setIsAssignSubjectOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSubjectAssignment} className="p-5 space-y-4 flex-1 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Program Name <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={newProgramName}
                    onChange={(e) => setNewProgramName(e.target.value)}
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
                    Program Year <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={newProgramYear}
                    onChange={(e) => setNewProgramYear(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-400 cursor-pointer"
                  >
                    {PROGRAM_YEARS.map((py) => (
                      <option key={py} value={py}>{py}</option>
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
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsAssignSubjectOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
