import React from 'react';
import {
  Building2,
  FileCheck2,
  GraduationCap,
  Layers,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { MULTI_COLLEGE_UNIVERSITY_PROFILE } from '../../data/institutionHierarchyData';
import { getStoredNaacDocuments } from '../../data/naacDmsData';

interface UnivDeanDashboardProps {
  onNavigate?: (moduleId: string, label: string) => void;
}

export const UnivDeanDashboard: React.FC<UnivDeanDashboardProps> = ({ onNavigate }) => {
  const approvedDocs = getStoredNaacDocuments().filter(
    (d) => d.status === 'university_verified' || d.status === 'approved_by_school'
  );

  const schools = MULTI_COLLEGE_UNIVERSITY_PROFILE.schools;
  const totalDepts = schools.reduce((sum, s) => sum + s.departments.length, 0);

  return (
    <div className="space-y-6">
      {/* Executive Header */}
      <div className="bg-gradient-to-r from-[#0f2748] via-[#173a6b] to-[#1e4985] rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 text-blue-100">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>University Dean • Executive View</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            {MULTI_COLLEGE_UNIVERSITY_PROFILE.name} — Academic & Accreditation Overview
          </h1>
          <p className="text-xs text-blue-100/90 max-w-2xl">
            University-wide summary of constituent colleges, academic departments, and NAAC-approved supporting evidence.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate?.('naac-latest-cycle-documents', 'Latest Cycle Documents')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#0f2748] hover:bg-blue-50 font-bold text-xs shadow-sm transition-colors cursor-pointer shrink-0"
        >
          <span>View Latest Cycle Documents</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Constituent Colleges
            </div>
            <div className="text-xl font-extrabold text-slate-900">{schools.length}</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Academic Departments
            </div>
            <div className="text-xl font-extrabold text-slate-900">{totalDepts}</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Approved SSR Docs
            </div>
            <div className="text-xl font-extrabold text-slate-900">{approvedDocs.length}</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              NAAC Readiness
            </div>
            <div className="text-xl font-extrabold text-emerald-700">100% Verified</div>
          </div>
        </div>
      </div>

      {/* Constituent Colleges Breakdown */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900">
            Constituent Colleges & Approved Evidence
          </h2>
          <button
            type="button"
            onClick={() => onNavigate?.('naac-latest-cycle-documents', 'Latest Cycle Documents')}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
          >
            Open Full Repository →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {schools.map((school) => {
            const count = approvedDocs.filter((d) => d.schoolId === school.id).length;
            return (
              <div
                key={school.id}
                className="rounded-xl border border-slate-200/80 p-4 hover:border-blue-300 transition-colors space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{school.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {school.code} • {school.departments.length} Departments
                    </div>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                    {count} Approved
                  </span>
                </div>

                <div className="text-[11px] text-slate-600">
                  <span className="font-semibold">Dean:</span> {school.deanName || 'Assigned Dean'}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {school.departments.map((dept) => (
                    <span
                      key={dept.id}
                      className="text-[10.5px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700"
                    >
                      {dept.code || dept.name}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
