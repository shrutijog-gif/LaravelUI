import React, { useState } from 'react';
import { Home, Plus, Pencil, Trash2, X } from 'lucide-react';
import { TablePagination } from '../common/TablePagination';

interface SemesterRule {
  year: string;
  semester: string;
  majorCount: string;
  minorCount: string;
  geoeCount: string;
  secCount: string;
  iksCount: string;
  aecCount: string;
  vecCount: string;
  ccCount: string;
  credits: string;
}

interface Program2Item {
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
  semesterRules?: SemesterRule[];
}

const PROGRAMS2_KEY = 'mudhoji_academics_programs_v2';
const STREAMS_KEY = 'mudhoji_academics_streams';

const DEFAULT_STREAMS = ['Arts', 'Commerce', 'Science'];

const DEFAULT_SEMESTER_RULES: SemesterRule[] = [
  { year: 'Year 1', semester: 'Sem 1', majorCount: '2', minorCount: '1', geoeCount: '1', secCount: '1', iksCount: '1', aecCount: '1', vecCount: '1', ccCount: '1', credits: '22' },
  { year: 'Year 1', semester: 'Sem 2', majorCount: '2', minorCount: '1', geoeCount: '1', secCount: '1', iksCount: '0', aecCount: '1', vecCount: '1', ccCount: '1', credits: '22' },
  { year: 'Year 2', semester: 'Sem 3', majorCount: '3', minorCount: '1', geoeCount: '1', secCount: '1', iksCount: '0', aecCount: '1', vecCount: '0', ccCount: '1', credits: '22' },
  { year: 'Year 2', semester: 'Sem 4', majorCount: '3', minorCount: '1', geoeCount: '1', secCount: '1', iksCount: '0', aecCount: '1', vecCount: '0', ccCount: '1', credits: '22' },
  { year: 'Year 3', semester: 'Sem 5', majorCount: '4', minorCount: '1', geoeCount: '0', secCount: '1', iksCount: '0', aecCount: '0', vecCount: '0', ccCount: '0', credits: '22' },
  { year: 'Year 3', semester: 'Sem 6', majorCount: '4', minorCount: '1', geoeCount: '0', secCount: '1', iksCount: '0', aecCount: '0', vecCount: '0', ccCount: '0', credits: '22' },
];

const INITIAL_PROGRAMS2: Program2Item[] = [
  {
    id: 'prog2-1',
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
    semesterRules: DEFAULT_SEMESTER_RULES,
  },
  {
    id: 'prog2-2',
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
    semesterRules: DEFAULT_SEMESTER_RULES,
  },
  {
    id: 'prog2-3',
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
    semesterRules: DEFAULT_SEMESTER_RULES,
  },
];

export const Programs2Module: React.FC = () => {
  const [programs, setProgramsState] = useState<Program2Item[]>(() => {
    try {
      const raw = localStorage.getItem(PROGRAMS2_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_PROGRAMS2;
  });

  const setPrograms = (updater: Program2Item[] | ((prev: Program2Item[]) => Program2Item[])) => {
    setProgramsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try {
        localStorage.setItem(PROGRAMS2_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const streamOptions = (() => {
    try {
      const raw = localStorage.getItem(STREAMS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((s: any) => s.name).filter(Boolean) as string[];
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_STREAMS;
  })();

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
  const [semesterRules, setSemesterRules] = useState<SemesterRule[]>(DEFAULT_SEMESTER_RULES);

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
    setSemesterRules(
      DEFAULT_SEMESTER_RULES.map((r) => ({
        year: r.year,
        semester: r.semester,
        majorCount: '',
        minorCount: '',
        geoeCount: '',
        secCount: '',
        iksCount: '',
        aecCount: '',
        vecCount: '',
        ccCount: '',
        credits: '',
      }))
    );
    setIsDrawerOpen(true);
  };

  const openEdit = (item: Program2Item) => {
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
    setSemesterRules(
      item.semesterRules && item.semesterRules.length > 0
        ? item.semesterRules.map((r) => ({ ...r }))
        : DEFAULT_SEMESTER_RULES.map((r) => ({ ...r }))
    );
    setIsDrawerOpen(true);
  };

  const updateRule = (idx: number, field: keyof SemesterRule, value: string) => {
    setSemesterRules((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: value } : r)));
  };

  const addRuleRow = () => {
    setSemesterRules((prev) => [
      ...prev,
      {
        year: `Year ${Math.floor(prev.length / 2) + 1}`,
        semester: `Sem ${prev.length + 1}`,
        majorCount: '0',
        minorCount: '0',
        geoeCount: '0',
        secCount: '0',
        iksCount: '0',
        aecCount: '0',
        vecCount: '0',
        ccCount: '0',
        credits: '22',
      },
    ]);
  };

  const removeRuleRow = (idx: number) => {
    setSemesterRules((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !stream || !programType) return;

    const record: Program2Item = {
      id: editingId || `prog2-${Date.now()}`,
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
      semesterRules,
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
        <span className="text-slate-600">Programs 2</span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-slate-900">Programs 2 ({programs.length})</h2>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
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
              <th className="py-3 px-4">Credits</th>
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
                <td className="py-3 px-4 font-semibold text-blue-700">
                  {item.semesterRules && item.semesterRules.length > 0
                    ? item.semesterRules.reduce((sum, r) => sum + (Number(r.credits) || 0), 0)
                    : '—'}
                </td>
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
            className="w-[95vw] max-w-6xl bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right"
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
            <form onSubmit={handleSave} className="p-5 space-y-5 flex-1 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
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
                      {streamOptions.map((s) => (
                        <option key={s} value={s}>{s}</option>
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

                {/* Year / Semester / Major / Minor / Credits Structure */}
                <div className="space-y-2.5 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-900">
                        Year &amp; Semester Credit Structure
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={addRuleRow}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Semester</span>
                    </button>
                  </div>

                  <div className="rounded-xl border border-slate-200 overflow-hidden">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100/70 border-b border-slate-200 text-[10px] font-bold uppercase text-slate-500">
                          <th colSpan={2} className="py-1.5 px-2"></th>
                          <th colSpan={8} className="py-1.5 px-2 text-center border-x border-slate-200/80">
                            Number of Courses
                          </th>
                          <th className="py-1.5 px-2 text-center">Credits</th>
                        </tr>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase text-slate-500">
                          <th className="py-2 px-2">Year</th>
                          <th className="py-2 px-2">Sem</th>
                          <th className="py-2 px-1.5">Major</th>
                          <th className="py-2 px-1.5">Minor</th>
                          <th className="py-2 px-1.5">GEOE</th>
                          <th className="py-2 px-1.5">SEC</th>
                          <th className="py-2 px-1.5">IKS</th>
                          <th className="py-2 px-1.5">AEC</th>
                          <th className="py-2 px-1.5">VEC</th>
                          <th className="py-2 px-1.5">CC</th>
                          <th className="py-2 px-1.5">Total Credits</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {semesterRules.map((rule, idx) => (
                          <tr key={idx}>
                            <td className="py-1.5 px-2 font-semibold text-slate-800 whitespace-nowrap">
                              {rule.year}
                            </td>
                            <td className="py-1.5 px-2 text-slate-700 whitespace-nowrap">
                              {rule.semester}
                            </td>
                            {(
                              [
                                'majorCount',
                                'minorCount',
                                'geoeCount',
                                'secCount',
                                'iksCount',
                                'aecCount',
                                'vecCount',
                                'ccCount',
                                'credits',
                              ] as Array<keyof SemesterRule>
                            ).map((field) => (
                              <td key={field} className="py-1.5 px-1">
                                <input
                                  type="number"
                                  min={0}
                                  value={rule[field] ?? '0'}
                                  onChange={(e) => updateRule(idx, field, e.target.value)}
                                  className="w-10 px-1 py-1 text-xs text-center rounded-lg border border-slate-200 focus:outline-none focus:border-blue-400"
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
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
