import React, { useMemo, useState } from 'react';
import { BookOpen, Plus, Pencil, Trash2, X, Home, Users } from 'lucide-react';
import { TablePagination } from '../../common/TablePagination';

export interface CourseTeacherMapping {
  id: string;
  program: string;
  subject: string;
  course: string;
  teacher: string;
}

const STORAGE_KEY = 'mudhoji_course_teacher_mappings';

const PROGRAM_OPTIONS = ['MA', 'M.Sc.', 'M.Com.', 'B.A.', 'B.Sc.', 'B.Com.', 'B.C.A.'];
const SUBJECT_OPTIONS = ['German', 'English', 'Computer Science', 'Commerce', 'Physics', 'Chemistry', 'Mathematics'];
const COURSE_OPTIONS = [
  'History of Literature',
  'Modern German Grammar',
  'Database Management Systems',
  'Operating Systems',
  'Financial Accounting',
  'Quantum Mechanics',
];
const TEACHER_OPTIONS: Array<{ name: string; designation: string }> = [
  { name: 'Shruti Jog', designation: 'Assistant Professor • German' },
  { name: 'Prof. Anita Verma', designation: 'Associate Professor • Computer Science' },
  { name: 'Dr. Neha Agarwal', designation: 'Assistant Professor • Commerce' },
  { name: 'Dr. K. Raman', designation: 'Professor • AI & Data Science' },
  { name: 'Prof. S. Kulkarni', designation: 'Assistant Professor • Physics' },
];

const INITIAL_MAPPINGS: CourseTeacherMapping[] = [
  { id: 'ctm-1', program: 'MA', subject: 'German', course: 'History of Literature', teacher: 'Shruti Jog' },
  { id: 'ctm-2', program: 'MA', subject: 'German', course: 'Modern German Grammar', teacher: 'Shruti Jog' },
  { id: 'ctm-3', program: 'B.Sc.', subject: 'Computer Science', course: 'Database Management Systems', teacher: 'Prof. Anita Verma' },
  { id: 'ctm-4', program: 'B.Sc.', subject: 'Computer Science', course: 'Database Management Systems', teacher: 'Dr. K. Raman' },
  { id: 'ctm-5', program: 'B.Com.', subject: 'Commerce', course: 'Financial Accounting', teacher: 'Dr. Neha Agarwal' },
];

export const CourseTeacherMappingModule: React.FC = () => {
  const [mappings, setMappings] = useState<CourseTeacherMapping[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_MAPPINGS;
  });

  const [viewMode, setViewMode] = useState<'by_course' | 'by_teacher'>('by_course');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [program, setProgram] = useState('');
  const [subject, setSubject] = useState('');
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [selectedTeachers, setSelectedTeachers] = useState<string[]>([]);

  const persist = (next: CourseTeacherMapping[]) => {
    setMappings(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const openAdd = () => {
    setProgram('');
    setSubject('');
    setSelectedCourses([]);
    setSelectedTeachers([]);
    setIsDrawerOpen(true);
  };

  const openEditCourse = (prog: string, subj: string, crs: string, teachers: string[]) => {
    setProgram(prog);
    setSubject(subj);
    setSelectedCourses([crs]);
    setSelectedTeachers(teachers);
    setIsDrawerOpen(true);
  };

  const toggleItem = (list: string[], setList: (v: string[]) => void, val: string) => {
    setList(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!program || !subject || selectedCourses.length === 0 || selectedTeachers.length === 0) return;

    const existingFiltered = mappings.filter(
      (m) => !(m.program === program && m.subject === subject && selectedCourses.includes(m.course))
    );
    const created: CourseTeacherMapping[] = [];
    selectedCourses.forEach((crs) => {
      selectedTeachers.forEach((tchr) => {
        created.push({
          id: `ctm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          program,
          subject,
          course: crs,
          teacher: tchr,
        });
      });
    });

    persist([...existingFiltered, ...created]);
    setIsDrawerOpen(false);
  };

  const byCourseRows = useMemo(() => {
    const map = new Map<string, { program: string; subject: string; course: string; teachers: string[] }>();
    mappings.forEach((m) => {
      const key = `${m.program}|||${m.subject}|||${m.course}`;
      const existing = map.get(key);
      if (existing) {
        if (!existing.teachers.includes(m.teacher)) existing.teachers.push(m.teacher);
      } else {
        map.set(key, { program: m.program, subject: m.subject, course: m.course, teachers: [m.teacher] });
      }
    });
    return Array.from(map.values());
  }, [mappings]);

  const byTeacherRows = useMemo(() => {
    const map = new Map<string, { teacher: string; items: Array<{ id: string; program: string; subject: string; course: string }> }>();
    mappings.forEach((m) => {
      const existing = map.get(m.teacher);
      const entry = { id: m.id, program: m.program, subject: m.subject, course: m.course };
      if (existing) {
        existing.items.push(entry);
      } else {
        map.set(m.teacher, { teacher: m.teacher, items: [entry] });
      }
    });
    return Array.from(map.values());
  }, [mappings]);

  const handleDeleteCourseGroup = (prog: string, subj: string, crs: string) => {
    persist(mappings.filter((m) => !(m.program === prog && m.subject === subj && m.course === crs)));
  };

  const handleDeleteById = (id: string) => {
    persist(mappings.filter((m) => m.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
        <Home className="w-3.5 h-3.5" />
        <span>/</span>
        <span>Academics</span>
        <span>/</span>
        <span className="text-slate-600">Course Teacher Mapping</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-slate-900">
          Course Teacher Mapping
        </h2>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex p-0.5 bg-slate-100 rounded-xl border border-slate-200 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setViewMode('by_course')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'by_course' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              By Course ({byCourseRows.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('by_teacher')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'by_teacher' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              By Teacher ({byTeacherRows.length})
            </button>
          </div>

          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-2xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Mapping</span>
          </button>
        </div>
      </div>

      {viewMode === 'by_course' ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Program</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Course</th>
                <th className="py-3 px-4">Assigned Teachers</th>
                <th className="py-3 px-4 w-24 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {byCourseRows.slice((page - 1) * pageSize, page * pageSize).map((row) => (
                <tr key={`${row.program}-${row.subject}-${row.course}`} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-900">{row.program}</td>
                  <td className="py-3 px-4 font-semibold text-slate-700">{row.subject}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{row.course}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1.5">
                      {row.teachers.map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditCourse(row.program, row.subject, row.course, row.teachers)}
                        className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-blue-600 hover:border-blue-300 shadow-2xs transition-colors cursor-pointer"
                        title="Edit Teachers"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCourseGroup(row.program, row.subject, row.course)}
                        className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-rose-600 hover:border-rose-300 shadow-2xs transition-colors cursor-pointer"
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
            totalItems={byCourseRows.length}
            pageSize={pageSize}
            currentPage={page}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Teacher</th>
                <th className="py-3 px-4">Assigned Courses</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {byTeacherRows.slice((page - 1) * pageSize, page * pageSize).map((row) => (
                <tr key={row.teacher} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-900">
                    <span className="inline-flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{row.teacher}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1.5">
                      {row.items.map((item) => (
                        <span
                          key={item.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-800 border border-blue-200"
                        >
                          <span>{item.program} · {item.course}</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteById(item.id)}
                            className="text-blue-500 hover:text-rose-600 cursor-pointer"
                            title="Remove"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <TablePagination
            totalItems={byCourseRows.length}
            pageSize={pageSize}
            currentPage={page}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </div>
      )}

      {isDrawerOpen && (
        <div
          onClick={() => setIsDrawerOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                Map Courses & Teachers
              </h3>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 flex-1 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Program *</label>
                    <select
                      required
                      value={program}
                      onChange={(e) => setProgram(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-400 cursor-pointer"
                    >
                      <option value="">Select Program</option>
                      {PROGRAM_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Subject *</label>
                    <select
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-400 cursor-pointer"
                    >
                      <option value="">Select Subject</option>
                      {SUBJECT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Courses * <span className="text-slate-400 font-normal">(select one or more)</span>
                  </label>
                  <div className="flex flex-wrap gap-1.5 p-3 rounded-xl border border-slate-200 bg-slate-50/50">
                    {!program || !subject ? (
                      <span className="text-xs text-slate-400">
                        Select a Program and Subject first to view courses.
                      </span>
                    ) : (
                      COURSE_OPTIONS.map((crs) => {
                        const active = selectedCourses.includes(crs);
                        return (
                          <button
                            key={crs}
                            type="button"
                            onClick={() => toggleItem(selectedCourses, setSelectedCourses, crs)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                            }`}
                          >
                            {crs}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Teachers * <span className="text-slate-400 font-normal">(select one or more)</span>
                  </label>
                  <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
                    {!program || !subject ? (
                      <div className="p-3 text-xs text-slate-400">
                        Select a Program and Subject first to view teachers.
                      </div>
                    ) : (
                      TEACHER_OPTIONS.map((tchr) => {
                        const active = selectedTeachers.includes(tchr.name);
                        return (
                          <label
                            key={tchr.name}
                            className={`px-3 py-2 flex items-center gap-3 cursor-pointer transition-colors ${
                              active ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={active}
                              onChange={() => toggleItem(selectedTeachers, setSelectedTeachers, tchr.name)}
                              className="w-3.5 h-3.5 rounded accent-emerald-600 cursor-pointer shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-900 truncate">{tchr.name}</div>
                              <div className="text-[11px] text-slate-500 truncate">{tchr.designation}</div>
                            </div>
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  Save Mapping
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
