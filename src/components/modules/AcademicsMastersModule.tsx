import React, { useState } from 'react';
import { Home, Plus, Pencil, Trash2, X } from 'lucide-react';
import { AFFILIATED_COLLEGE_PROFILE } from '../../data/institutionHierarchyData';
import { TablePagination } from '../common/TablePagination';

interface StreamItem {
  id: string;
  name: string;
}

interface SubjectItem {
  id: string;
  name: string;
  code: string;
  department: string;
}

const INITIAL_STREAMS: StreamItem[] = [
  { id: 'str-1', name: 'Arts' },
  { id: 'str-2', name: 'Commerce' },
  { id: 'str-3', name: 'Science' },
];

const INITIAL_SUBJECTS: SubjectItem[] = [
  { id: 'sub-1', name: 'Geography', code: 'GEO', department: 'Geography' },
  { id: 'sub-2', name: 'Physics', code: 'PHY', department: 'Physics' },
  { id: 'sub-3', name: 'English', code: 'ENG', department: 'English' },
  { id: 'sub-4', name: 'Marathi', code: 'MAR', department: 'Marathi' },
  { id: 'sub-5', name: 'History', code: 'HIS', department: 'History' },
  { id: 'sub-6', name: 'Chemistry', code: 'CHE', department: 'Chemistry' },
  { id: 'sub-7', name: 'Mathematics', code: 'MAT', department: 'Mathematics' },
];

const STREAMS_KEY = 'mudhoji_academics_streams';
const DEPTS_KEY = 'mudhoji_academics_departments';
const SUBJECTS_KEY = 'mudhoji_academics_subjects';
const PROGRAMS_KEY = 'mudhoji_academics_programs';

function loadStored<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return fallback;
}

function saveStored<T>(key: string, items: T[]) {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export const AcademicsStreamsModule: React.FC = () => {
  const [streams, setStreamsState] = useState<StreamItem[]>(() => loadStored(STREAMS_KEY, INITIAL_STREAMS));
  const setStreams = (updater: StreamItem[] | ((prev: StreamItem[]) => StreamItem[])) => {
    setStreamsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveStored(STREAMS_KEY, next);
      return next;
    });
  };
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [streamName, setStreamName] = useState('');

  const openAdd = () => {
    setEditingId(null);
    setStreamName('');
    setIsDrawerOpen(true);
  };

  const openEdit = (item: StreamItem) => {
    setEditingId(item.id);
    setStreamName(item.name);
    setIsDrawerOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!streamName.trim()) return;
    if (editingId) {
      setStreams((prev) => prev.map((s) => (s.id === editingId ? { ...s, name: streamName.trim() } : s)));
    } else {
      setStreams((prev) => [...prev, { id: `str-${Date.now()}`, name: streamName.trim() }]);
    }
    setIsDrawerOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
        <Home className="w-3.5 h-3.5" />
        <span>/</span>
        <span>Academics</span>
        <span>/</span>
        <span className="text-slate-600">Streams</span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-slate-900">Streams ({streams.length})</h2>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-2xs cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Stream</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">Stream Name</th>
              <th className="py-3 px-4 w-24 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {streams.slice((page - 1) * pageSize, page * pageSize).map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-3 px-4 font-semibold text-slate-900">{item.name}</td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-blue-600 hover:border-blue-300 shadow-2xs cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setStreams((prev) => prev.filter((s) => s.id !== item.id))}
                      className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-rose-600 hover:border-rose-300 shadow-2xs cursor-pointer"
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
          totalItems={streams.length}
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
                {editingId ? 'Edit Stream' : 'Add Stream'}
              </h3>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Stream Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={streamName}
                  onChange={(e) => setStreamName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                />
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

interface DepartmentItem {
  id: string;
  name: string;
  stream: string;
}

const INITIAL_DEPARTMENTS: DepartmentItem[] = [
  { id: 'dept-1', name: 'Geography', stream: 'Arts' },
  { id: 'dept-2', name: 'Physics', stream: 'Science' },
  { id: 'dept-3', name: 'English', stream: 'Arts' },
  { id: 'dept-4', name: 'Marathi', stream: 'Arts' },
  { id: 'dept-5', name: 'History', stream: 'Arts' },
  { id: 'dept-6', name: 'Chemistry', stream: 'Science' },
  { id: 'dept-7', name: 'Mathematics', stream: 'Science' },
];

export const AcademicsDepartmentsModule: React.FC = () => {
  const [departments, setDepartmentsState] = useState<DepartmentItem[]>(() => loadStored(DEPTS_KEY, INITIAL_DEPARTMENTS));
  const setDepartments = (updater: DepartmentItem[] | ((prev: DepartmentItem[]) => DepartmentItem[])) => {
    setDepartmentsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveStored(DEPTS_KEY, next);
      return next;
    });
  };
  const liveStreams = loadStored<StreamItem>(STREAMS_KEY, INITIAL_STREAMS);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [stream, setStream] = useState('');

  const openAdd = () => {
    setEditingId(null);
    setName('');
    setStream('');
    setIsDrawerOpen(true);
  };

  const openEdit = (item: DepartmentItem) => {
    setEditingId(item.id);
    setName(item.name);
    setStream(item.stream);
    setIsDrawerOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !stream) return;
    const record: DepartmentItem = {
      id: editingId || `dept-${Date.now()}`,
      name: name.trim(),
      stream,
    };
    if (editingId) {
      setDepartments((prev) => prev.map((d) => (d.id === editingId ? record : d)));
    } else {
      setDepartments((prev) => [...prev, record]);
    }
    setIsDrawerOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
        <Home className="w-3.5 h-3.5" />
        <span>/</span>
        <span>Academics</span>
        <span>/</span>
        <span className="text-slate-600">Departments</span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-slate-900">Departments ({departments.length})</h2>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-2xs cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Department</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">Departments</th>
              <th className="py-3 px-4">Stream</th>
              <th className="py-3 px-4 w-24 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {departments.slice((page - 1) * pageSize, page * pageSize).map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-3 px-4 font-semibold text-slate-900">{item.name}</td>
                <td className="py-3 px-4 text-slate-700">{item.stream}</td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-blue-600 hover:border-blue-300 shadow-2xs cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDepartments((prev) => prev.filter((d) => d.id !== item.id))}
                      className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-rose-600 hover:border-rose-300 shadow-2xs cursor-pointer"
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
          totalItems={departments.length}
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
                {editingId ? 'Edit Department' : 'Add Department'}
              </h3>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Stream <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={stream}
                    onChange={(e) => setStream(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 cursor-pointer"
                  >
                    <option value="">Select Stream</option>
                    {liveStreams.map((s) => (
                      <option key={s.id} value={s.name}>{s.name}</option>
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



export const AcademicsSubjectsModule: React.FC = () => {
  const [subjects, setSubjectsState] = useState<SubjectItem[]>(() => loadStored(SUBJECTS_KEY, INITIAL_SUBJECTS));
  const setSubjects = (updater: SubjectItem[] | ((prev: SubjectItem[]) => SubjectItem[])) => {
    setSubjectsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveStored(SUBJECTS_KEY, next);
      return next;
    });
  };
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [subjectName, setSubjectName] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [department, setDepartment] = useState('');

  const deptOptions = loadStored<DepartmentItem>(DEPTS_KEY, INITIAL_DEPARTMENTS).map((d) => d.name);

  const openAdd = () => {
    setEditingId(null);
    setSubjectName('');
    setSubjectCode('');
    setDepartment('');
    setIsDrawerOpen(true);
  };

  const openEdit = (item: SubjectItem) => {
    setEditingId(item.id);
    setSubjectName(item.name);
    setSubjectCode(item.code);
    setDepartment(item.department);
    setIsDrawerOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectName.trim() || !department) return;
    const record: SubjectItem = {
      id: editingId || `sub-${Date.now()}`,
      name: subjectName.trim(),
      code: subjectCode.trim(),
      department,
    };
    if (editingId) {
      setSubjects((prev) => prev.map((s) => (s.id === editingId ? record : s)));
    } else {
      setSubjects((prev) => [...prev, record]);
    }
    setIsDrawerOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
        <Home className="w-3.5 h-3.5" />
        <span>/</span>
        <span>Academics</span>
        <span>/</span>
        <span className="text-slate-600">Subjects</span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-slate-900">Subjects ({subjects.length})</h2>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-2xs cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Subject</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">Subject Name</th>
              <th className="py-3 px-4">Subject Code</th>
              <th className="py-3 px-4">Department</th>
              <th className="py-3 px-4 w-24 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {subjects.slice((page - 1) * pageSize, page * pageSize).map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-3 px-4 font-semibold text-slate-900">{item.name}</td>
                <td className="py-3 px-4 text-slate-600">{item.code || '—'}</td>
                <td className="py-3 px-4 font-semibold text-slate-700">{item.department}</td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-blue-600 hover:border-blue-300 shadow-2xs cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubjects((prev) => prev.filter((s) => s.id !== item.id))}
                      className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-rose-600 hover:border-rose-300 shadow-2xs cursor-pointer"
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
          totalItems={subjects.length}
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
                {editingId ? 'Edit Subject' : 'Add Subjects'}
              </h3>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Subject Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={subjectName}
                    onChange={(e) => setSubjectName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Subject Code</label>
                  <input
                    type="text"
                    value={subjectCode}
                    onChange={(e) => setSubjectCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Department <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 cursor-pointer"
                  >
                    <option value="">Select Department</option>
                    {deptOptions.map((d) => (
                      <option key={d} value={d}>{d}</option>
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

interface ProgramItem {
  id: string;
  code: string;
  name: string;
  stream: string;
  durationMonths: string;
  programType: string;
  entryQualification: string;
  aidedType: string;
  pattern: string;
  establishmentYear: string;
  intake: string;
}

const INITIAL_PROGRAMS: ProgramItem[] = [
  {
    id: 'prog-1',
    code: 'BA',
    name: 'Bachelor of Arts',
    stream: 'Arts',
    durationMonths: '36',
    programType: 'Under Graduate',
    entryQualification: '12th',
    aidedType: 'Aided',
    pattern: 'Semester',
    establishmentYear: '2015-06-01',
    intake: '120',
  },
  {
    id: 'prog-2',
    code: 'BCOM',
    name: 'Bachelor of Commerce',
    stream: 'Commerce',
    durationMonths: '36',
    programType: 'Under Graduate',
    entryQualification: '12th',
    aidedType: 'Aided',
    pattern: 'Semester',
    establishmentYear: '2016-06-01',
    intake: '120',
  },
  {
    id: 'prog-3',
    code: 'BSC',
    name: 'Bachelor of Science',
    stream: 'Science',
    durationMonths: '36',
    programType: 'Under Graduate',
    entryQualification: '12th',
    aidedType: 'Aided',
    pattern: 'Semester',
    establishmentYear: '2018-06-01',
    intake: '120',
  },
];

export const AcademicsProgramsModule: React.FC = () => {
  const [programs, setProgramsState] = useState<ProgramItem[]>(() => loadStored(PROGRAMS_KEY, INITIAL_PROGRAMS));
  const setPrograms = (updater: ProgramItem[] | ((prev: ProgramItem[]) => ProgramItem[])) => {
    setProgramsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveStored(PROGRAMS_KEY, next);
      return next;
    });
  };
  const liveStreamsForProg = loadStored<StreamItem>(STREAMS_KEY, INITIAL_STREAMS);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [stream, setStream] = useState('');
  const [durationMonths, setDurationMonths] = useState('');
  const [programType, setProgramType] = useState('');
  const [entryQualification, setEntryQualification] = useState('');
  const [aidedType, setAidedType] = useState('');
  const [pattern, setPattern] = useState('');
  const [establishmentYear, setEstablishmentYear] = useState('');
  const [intake, setIntake] = useState('');

  const openAdd = () => {
    setEditingId(null);
    setCode('');
    setName('');
    setStream('');
    setDurationMonths('');
    setProgramType('');
    setEntryQualification('');
    setAidedType('');
    setPattern('');
    setEstablishmentYear('');
    setIntake('');
    setIsDrawerOpen(true);
  };

  const openEdit = (item: ProgramItem) => {
    setEditingId(item.id);
    setCode(item.code);
    setName(item.name);
    setStream(item.stream);
    setDurationMonths(item.durationMonths);
    setProgramType(item.programType);
    setEntryQualification(item.entryQualification);
    setAidedType(item.aidedType);
    setPattern(item.pattern);
    setEstablishmentYear(item.establishmentYear);
    setIntake(item.intake);
    setIsDrawerOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !stream || !programType) return;
    const record: ProgramItem = {
      id: editingId || `prog-${Date.now()}`,
      code: code.trim(),
      name: name.trim(),
      stream,
      durationMonths: durationMonths.trim(),
      programType,
      entryQualification,
      aidedType,
      pattern,
      establishmentYear,
      intake: intake.trim(),
    };
    if (editingId) {
      setPrograms((prev) => prev.map((p) => (p.id === editingId ? record : p)));
    } else {
      setPrograms((prev) => [...prev, record]);
    }
    setIsDrawerOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
        <Home className="w-3.5 h-3.5" />
        <span>/</span>
        <span>Academics</span>
        <span>/</span>
        <span className="text-slate-600">Programs</span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-slate-900">Programs ({programs.length})</h2>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-2xs cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Program</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">Program Name</th>
              <th className="py-3 px-4">Code</th>
              <th className="py-3 px-4">Stream</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Pattern</th>
              <th className="py-3 px-4">Intake</th>
              <th className="py-3 px-4 w-24 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {programs.slice((page - 1) * pageSize, page * pageSize).map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-3 px-4 font-semibold text-slate-900">{item.name}</td>
                <td className="py-3 px-4 text-slate-600">{item.code || '—'}</td>
                <td className="py-3 px-4 text-slate-700">{item.stream}</td>
                <td className="py-3 px-4 text-slate-600">{item.programType}</td>
                <td className="py-3 px-4 text-slate-600">{item.pattern || '—'}</td>
                <td className="py-3 px-4 text-slate-600">{item.intake || '—'}</td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-blue-600 hover:border-blue-300 shadow-2xs cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrograms((prev) => prev.filter((p) => p.id !== item.id))}
                      className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-rose-600 hover:border-rose-300 shadow-2xs cursor-pointer"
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
          totalItems={programs.length}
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
            className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                {editingId ? 'Edit Program' : 'Add Programs'}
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
                    Program Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Program Code</label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Stream <span className="text-rose-500">*</span>
                    </label>
                    <select
                      required
                      value={stream}
                      onChange={(e) => setStream(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-400 cursor-pointer"
                    >
                      <option value="">Select Stream</option>
                      {liveStreamsForProg.map((s) => (
                        <option key={s.id} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Duration in month</label>
                    <input
                      type="text"
                      value={durationMonths}
                      onChange={(e) => setDurationMonths(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-400"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Program Type <span className="text-rose-500">*</span>
                    </label>
                    <select
                      required
                      value={programType}
                      onChange={(e) => setProgramType(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-400 cursor-pointer"
                    >
                      <option value="">Select Program Type</option>
                      <option value="Under Graduate">Under Graduate</option>
                      <option value="Post Graduate">Post Graduate</option>
                      <option value="Doctorate">Doctorate</option>
                      <option value="Add-on/Vocational Course">Add-on/Vocational Course</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Entry Qualification</label>
                    <select
                      value={entryQualification}
                      onChange={(e) => setEntryQualification(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-400 cursor-pointer"
                    >
                      <option value="">Select Qualification Type</option>
                      <option value="12th">12th</option>
                      <option value="Graduation">Graduation</option>
                      <option value="Post Graduation">Post Graduation</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Aided/Unaided</label>
                    <select
                      value={aidedType}
                      onChange={(e) => setAidedType(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-400 cursor-pointer"
                    >
                      <option value="">Select Type</option>
                      <option value="Aided">Aided</option>
                      <option value="Unaided">Unaided</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Pattern</label>
                    <select
                      value={pattern}
                      onChange={(e) => setPattern(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-400 cursor-pointer"
                    >
                      <option value="">Select Pattern</option>
                      <option value="Semester">Semester</option>
                      <option value="Annual">Annual</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Program Establishment Year</label>
                    <input
                      type="date"
                      value={establishmentYear}
                      onChange={(e) => setEstablishmentYear(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-400"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Intake</label>
                    <input
                      type="text"
                      value={intake}
                      onChange={(e) => setIntake(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-400"
                    />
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
