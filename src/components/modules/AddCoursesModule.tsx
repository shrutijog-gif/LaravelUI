import React, { useState } from 'react';
import { Home, Plus, Pencil, Trash2, X } from 'lucide-react';
import { TablePagination } from '../common/TablePagination';

export interface CoursePaper {
  id: string;
  courseName: string;
  courseCode: string;
  subject: string;
  type: 'Theory' | 'Practical' | 'Theory + Practical';
  teachingHrsPerWeek: string;
  medium: 'English' | 'Marathi' | 'Hindi';
}

const STORAGE_KEY = 'mudhoji_courses_papers';

const SUBJECT_OPTIONS = ['German', 'English', 'Computer Science', 'Commerce', 'Physics', 'Chemistry', 'Mathematics'];
const TYPE_OPTIONS: CoursePaper['type'][] = ['Theory', 'Practical', 'Theory + Practical'];
const MEDIUM_OPTIONS: CoursePaper['medium'][] = ['English', 'Marathi', 'Hindi'];

const INITIAL_COURSES: CoursePaper[] = [
  {
    id: 'cp-1',
    courseName: 'History of Literature',
    courseCode: 'GER-101',
    subject: 'German',
    type: 'Theory',
    teachingHrsPerWeek: '4',
    medium: 'English',
  },
  {
    id: 'cp-2',
    courseName: 'Database Management Systems',
    courseCode: 'CS-201',
    subject: 'Computer Science',
    type: 'Theory + Practical',
    teachingHrsPerWeek: '6',
    medium: 'English',
  },
  {
    id: 'cp-3',
    courseName: 'Financial Accounting',
    courseCode: 'COM-102',
    subject: 'Commerce',
    type: 'Theory',
    teachingHrsPerWeek: '4',
    medium: 'English',
  },
];

export const AddCoursesModule: React.FC = () => {
  const [courses, setCourses] = useState<CoursePaper[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_COURSES;
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [courseName, setCourseName] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [subject, setSubject] = useState('');
  const [type, setType] = useState<CoursePaper['type'] | ''>('');
  const [teachingHrsPerWeek, setTeachingHrsPerWeek] = useState('');
  const [medium, setMedium] = useState<CoursePaper['medium'] | ''>('');

  const persist = (next: CoursePaper[]) => {
    setCourses(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const subjectOptions = React.useMemo(() => {
    try {
      const saved = localStorage.getItem('mudhoji_academics_subjects');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((s: any) => s.name).filter(Boolean) as string[];
        }
      }
    } catch {
      // ignore
    }
    return SUBJECT_OPTIONS;
  }, [isDrawerOpen]);

  const openAdd = () => {
    setEditingId(null);
    setCourseName('');
    setCourseCode('');
    setSubject('');
    setType('');
    setTeachingHrsPerWeek('');
    setMedium('');
    setIsDrawerOpen(true);
  };

  const openEdit = (item: CoursePaper) => {
    setEditingId(item.id);
    setCourseName(item.courseName);
    setCourseCode(item.courseCode);
    setSubject(item.subject);
    setType(item.type);
    setTeachingHrsPerWeek(item.teachingHrsPerWeek);
    setMedium(item.medium);
    setIsDrawerOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseName.trim() || !subject) return;

    const record: CoursePaper = {
      id: editingId || `cp-${Date.now()}`,
      courseName: courseName.trim(),
      courseCode: courseCode.trim(),
      subject,
      type: type as CoursePaper['type'],
      teachingHrsPerWeek: teachingHrsPerWeek.trim(),
      medium: medium as CoursePaper['medium'],
    };

    if (editingId) {
      persist(courses.map((c) => (c.id === editingId ? record : c)));
    } else {
      persist([...courses, record]);
    }
    setIsDrawerOpen(false);
  };

  const handleDelete = (id: string) => {
    persist(courses.filter((c) => c.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
        <Home className="w-3.5 h-3.5" />
        <span>/</span>
        <span>Academics</span>
        <span>/</span>
        <span className="text-slate-600">Add Courses</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-slate-900">
          Courses (Papers) ({courses.length})
        </h2>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-2xs cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Course</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">Course Name</th>
              <th className="py-3 px-4">Code</th>
              <th className="py-3 px-4">Subject</th>
              <th className="py-3 px-4">Theory / Practical</th>
              <th className="py-3 px-4">Hrs/Week</th>
              <th className="py-3 px-4">Medium</th>
              <th className="py-3 px-4 w-24 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {courses.slice((page - 1) * pageSize, page * pageSize).map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-3 px-4 font-semibold text-slate-900">{item.courseName}</td>
                <td className="py-3 px-4 text-slate-600">{item.courseCode || '—'}</td>
                <td className="py-3 px-4 font-semibold text-slate-700">{item.subject}</td>
                <td className="py-3 px-4 text-slate-600">{item.type}</td>
                <td className="py-3 px-4 text-slate-600">{item.teachingHrsPerWeek}</td>
                <td className="py-3 px-4 text-slate-600">{item.medium}</td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-blue-600 hover:border-blue-300 shadow-2xs transition-colors cursor-pointer"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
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
          totalItems={courses.length}
          pageSize={pageSize}
          currentPage={page}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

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
                {editingId ? 'Edit Course (Paper)' : 'Add Courses (Papers)'}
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
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Course Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Course Code</label>
                  <input
                    type="text"
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Subject <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 cursor-pointer"
                  >
                    <option value="">Select Subject</option>
                    {subjectOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Theory / Practical</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as CoursePaper['type'])}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 cursor-pointer"
                  >
                    <option value="">Select Type</option>
                    {TYPE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Teaching Hrs/Week</label>
                  <input
                    type="text"
                    value={teachingHrsPerWeek}
                    onChange={(e) => setTeachingHrsPerWeek(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Medium</label>
                  <select
                    value={medium}
                    onChange={(e) => setMedium(e.target.value as CoursePaper['medium'])}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 cursor-pointer"
                  >
                    <option value="">Select Medium</option>
                    {MEDIUM_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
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
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
