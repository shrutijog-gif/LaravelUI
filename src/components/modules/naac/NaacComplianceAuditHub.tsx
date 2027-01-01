import React, { useState } from 'react';
import {
  CalendarCheck2,
  ClipboardCheck,
  ShieldAlert,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  X,
  Info,
} from 'lucide-react';

interface ActivityTargetRow {
  id: string;
  category: string;
  criterion: string;
  annualTarget: string;
  completed: number;
  targetMin: number;
  fiveYearTotal: number;
}

interface AuditRecord {
  id: string;
  name: string;
  type: string;
  naacTag: string;
  frequency: string;
  conductedBy: string;
  auditDate: string;
  nextDue: string;
  status: 'Completed' | 'Due Soon' | 'Scheduled';
  reportName: string;
  findings: string;
  actionTaken: string;
  atrLinked: boolean;
}

const INITIAL_ACTIVITY_TARGETS: ActivityTargetRow[] = [
  { id: 'act-1', category: 'Seminars / Workshops', criterion: 'Criterion 3', annualTarget: '6–10', completed: 7, targetMin: 6, fiveYearTotal: 38 },
  { id: 'act-2', category: 'Faculty Development Programmes (FDP)', criterion: 'Criterion 6', annualTarget: '4–6', completed: 5, targetMin: 4, fiveYearTotal: 24 },
  { id: 'act-3', category: 'Student Development Programmes', criterion: 'Criterion 5', annualTarget: '6–8', completed: 6, targetMin: 6, fiveYearTotal: 31 },
  { id: 'act-4', category: 'Research Activities & Grants', criterion: 'Criterion 3', annualTarget: '4–6', completed: 4, targetMin: 4, fiveYearTotal: 22 },
  { id: 'act-5', category: 'Extension / Outreach (NSS / NCC)', criterion: 'Criterion 3', annualTarget: '4–6', completed: 5, targetMin: 4, fiveYearTotal: 27 },
  { id: 'act-6', category: 'Gender Equity Programmes', criterion: 'Criterion 7', annualTarget: '2–4', completed: 3, targetMin: 2, fiveYearTotal: 14 },
  { id: 'act-7', category: 'Environmental & Green Campus', criterion: 'Criterion 7', annualTarget: '3–4', completed: 3, targetMin: 3, fiveYearTotal: 16 },
  { id: 'act-8', category: 'Career Guidance & Placement Drives', criterion: 'Criterion 5', annualTarget: '4–6', completed: 4, targetMin: 4, fiveYearTotal: 23 },
  { id: 'act-9', category: 'Sports & Cultural Activities', criterion: 'Criterion 5', annualTarget: '4–6', completed: 5, targetMin: 4, fiveYearTotal: 25 },
  { id: 'act-10', category: 'IQAC Meetings', criterion: 'Criterion 6', annualTarget: '4', completed: 3, targetMin: 4, fiveYearTotal: 19 },
];

const INITIAL_AUDITS: AuditRecord[] = [
  {
    id: 'aud-1',
    name: 'Academic & Administrative Audit (AAA)',
    type: 'Academic & Governance',
    naacTag: 'Criterion 6',
    frequency: 'Annually',
    conductedBy: 'External Peer Committee',
    auditDate: '12 Oct 2026',
    nextDue: '12 Oct 2027',
    status: 'Completed',
    reportName: 'AAA_Report_2026_27.pdf',
    findings: 'CO-PO attainment documentation standardized; 2 departments need lab log updates.',
    actionTaken: 'Updated lab registers and uploaded digital CO-PO sheets.',
    atrLinked: true,
  },
  {
    id: 'aud-2',
    name: 'Green Audit',
    type: 'Environmental',
    naacTag: 'Criterion 7 (7.1.6)',
    frequency: 'Annually',
    conductedBy: 'EcoVision External Agency',
    auditDate: '15 Nov 2026',
    nextDue: '15 Nov 2027',
    status: 'Completed',
    reportName: 'Green_Audit_Report_2026.pdf',
    findings: 'Waste management segregation improvements required near hostel block.',
    actionTaken: 'Color-coded waste segregation bins installed with vendor tie-up.',
    atrLinked: true,
  },
  {
    id: 'aud-3',
    name: 'Energy Audit',
    type: 'Environmental',
    naacTag: 'Criterion 7 (7.1.6)',
    frequency: 'Annually',
    conductedBy: 'BEE Certified Energy Auditor',
    auditDate: '20 Nov 2026',
    nextDue: '20 Nov 2027',
    status: 'Completed',
    reportName: 'Energy_Audit_2026.pdf',
    findings: 'Replace legacy fluorescent tubes in Block B with LED fixtures.',
    actionTaken: '85% LED replacement completed; solar inverter logs attached.',
    atrLinked: true,
  },
  {
    id: 'aud-4',
    name: 'Gender Audit',
    type: 'Social & Equity',
    naacTag: 'Criterion 7',
    frequency: 'Once in 1–2 years',
    conductedBy: 'Internal Gender Sensitization Cell',
    auditDate: '05 Feb 2026',
    nextDue: '05 Feb 2027',
    status: 'Due Soon',
    reportName: 'Gender_Audit_2025_26.pdf',
    findings: 'Increase self-defense & leadership workshops for UG students.',
    actionTaken: '2 workshops scheduled for Jan 2027.',
    atrLinked: false,
  },
  {
    id: 'aud-5',
    name: 'Accessibility Audit',
    type: 'Infrastructure & Divyangjan',
    naacTag: 'Criterion 7',
    frequency: 'Annually',
    conductedBy: 'PWD Empaneled Engineer',
    auditDate: '18 Aug 2026',
    nextDue: '18 Aug 2027',
    status: 'Completed',
    reportName: 'Accessibility_Audit_2026.pdf',
    findings: 'Tactile paving needed at Library entrance.',
    actionTaken: 'Tactile tiles and ramp handrails installed.',
    atrLinked: true,
  },
  {
    id: 'aud-6',
    name: 'IT / Cybersecurity Audit',
    type: 'Governance & Compliance',
    naacTag: 'Institutional Governance',
    frequency: 'Annually',
    conductedBy: 'CERT-In Empaneled Auditor',
    auditDate: 'Scheduled Jan 2027',
    nextDue: '30 Jan 2027',
    status: 'Scheduled',
    reportName: 'Pending',
    findings: 'Awaiting firewall & LMS access control review.',
    actionTaken: 'Pre-audit checklist shared with IT cell.',
    atrLinked: false,
  },
  {
    id: 'aud-7',
    name: 'Financial Audit',
    type: 'Governance & Compliance',
    naacTag: 'Institutional Governance',
    frequency: 'Annually',
    conductedBy: 'Statutory Chartered Accountant',
    auditDate: '30 Sep 2026',
    nextDue: '30 Sep 2027',
    status: 'Completed',
    reportName: 'Audited_Balance_Sheet_2025_26.pdf',
    findings: 'Clean audit report; minor asset register reconciliation.',
    actionTaken: 'Asset register reconciled with IQAC.',
    atrLinked: true,
  },
  {
    id: 'aud-8',
    name: 'Fire & Safety Audit',
    type: 'Governance & Compliance',
    naacTag: 'Institutional Governance',
    frequency: 'Annually',
    conductedBy: 'Municipal Fire Officer',
    auditDate: '10 Dec 2026',
    nextDue: '10 Dec 2027',
    status: 'Completed',
    reportName: 'Fire_NOC_2026.pdf',
    findings: 'Refill 4 CO2 extinguishers in Chemistry Lab.',
    actionTaken: 'Refilled and tagged with next inspection date.',
    atrLinked: true,
  },
];

export const NaacComplianceAuditHub: React.FC<{ academicYear: string }> = ({ academicYear }) => {
  const [subTab, setSubTab] = useState<'activities' | 'audits' | 'compliance'>('activities');
  const [activities, setActivities] = useState<ActivityTargetRow[]>(INITIAL_ACTIVITY_TARGETS);
  const [selectedAudit, setSelectedAudit] = useState<AuditRecord | null>(null);

  const completedAudits = INITIAL_AUDITS.filter((a) => a.status === 'Completed').length;
  const dueSoonAudits = INITIAL_AUDITS.filter((a) => a.status === 'Due Soon').length;

  return (
    <div className="space-y-5">
      {/* Sub-Navigation Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('activities')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              subTab === 'activities'
                ? 'bg-[#0f2748] text-white border-[#0f2748]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <CalendarCheck2 className="w-3.5 h-3.5" />
            <span>Activities &amp; Targets</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('audits')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              subTab === 'audits'
                ? 'bg-[#0f2748] text-white border-[#0f2748]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>Audit Management ({INITIAL_AUDITS.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('compliance')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              subTab === 'compliance'
                ? 'bg-[#0f2748] text-white border-[#0f2748]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Compliance &amp; Readiness</span>
          </button>
        </div>

        <span className="text-[11px] font-semibold text-slate-500">
          Academic Year: {academicYear} &middot; 5-Year Rolling Records
        </span>
      </div>

      {/* Tab A: Activities & Operational Targets */}
      {subTab === 'activities' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0f2748]">
                Annual Activity Calendar &amp; Operational Targets
              </h3>
              <p className="text-xs text-slate-500">
                Indicative planning targets mapped to NAAC Criteria (year-wise + 5-year totals).
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-4">Activity Category</th>
                  <th className="py-2.5 px-4">NAAC Criterion</th>
                  <th className="py-2.5 px-4">Annual Target</th>
                  <th className="py-2.5 px-4">Completed ({academicYear})</th>
                  <th className="py-2.5 px-4">5-Year Total</th>
                  <th className="py-2.5 px-4 text-right">Quick Log</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {activities.map((row) => {
                  const met = row.completed >= row.targetMin;
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-4 font-semibold text-slate-800">{row.category}</td>
                      <td className="py-2.5 px-4">
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
                          {row.criterion}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 font-medium">{row.annualTarget} / yr</td>
                      <td className="py-2.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            met ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {met ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          {row.completed} Done
                        </span>
                      </td>
                      <td className="py-2.5 px-4 font-bold text-[#0f2748]">{row.fiveYearTotal}</td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setActivities((prev) =>
                              prev.map((a) =>
                                a.id === row.id
                                  ? { ...a, completed: a.completed + 1, fiveYearTotal: a.fiveYearTotal + 1 }
                                  : a
                              )
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Log</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab B: Audit Management */}
      {subTab === 'audits' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0f2748]">
                Institutional Audit Lifecycle &amp; ATR Register
              </h3>
              <p className="text-xs text-slate-500">
                Click any audit to view findings, Corrective Action (CAPA), and linked Action Taken Report (ATR).
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                {completedAudits} Completed
              </span>
              <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                {dueSoonAudits} Due Soon
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-4">Audit Name</th>
                  <th className="py-2.5 px-4">NAAC / Governance</th>
                  <th className="py-2.5 px-4">Frequency</th>
                  <th className="py-2.5 px-4">Next Due</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">ATR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {INITIAL_AUDITS.map((audit) => (
                  <tr
                    key={audit.id}
                    onClick={() => setSelectedAudit(audit)}
                    className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-4 font-bold text-slate-800">{audit.name}</td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                          audit.naacTag.startsWith('Criterion')
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {audit.naacTag}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">{audit.frequency}</td>
                    <td className="py-2.5 px-4 text-slate-700 font-medium">{audit.nextDue}</td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          audit.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : audit.status === 'Due Soon'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {audit.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4">
                      {audit.atrLinked ? (
                        <span className="text-emerald-700 font-semibold">✓ Linked</span>
                      ) : (
                        <span className="text-amber-700 font-semibold">Pending</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab C: Compliance & Readiness */}
      {subTab === 'compliance' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <span className="text-[11px] font-bold uppercase text-slate-400">Audit Compliance</span>
              <p className="text-2xl font-bold text-[#0f2748] mt-1">
                {completedAudits} / {INITIAL_AUDITS.length}
              </p>
              <p className="text-xs text-emerald-700 mt-1 font-medium">6 ATRs linked &amp; verified</p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <span className="text-[11px] font-bold uppercase text-slate-400">Pending / Due Soon</span>
              <p className="text-2xl font-bold text-amber-600 mt-1">{dueSoonAudits + 1}</p>
              <p className="text-xs text-slate-600 mt-1">Gender Audit &amp; IT Security Audit</p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <span className="text-[11px] font-bold uppercase text-slate-400">IQAC Meeting Target</span>
              <p className="text-2xl font-bold text-blue-600 mt-1">3 / 4</p>
              <p className="text-xs text-slate-600 mt-1">1 quarterly IQAC meeting remaining</p>
            </div>
          </div>

          <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-700 space-y-1">
              <p className="font-bold text-[#0f2748]">
                NAAC Framework Transition Note (December 2026)
              </p>
              <p>
                NAAC is transitioning from the 7-Criteria affiliated college manual to the two-stage{' '}
                <strong>Basic / Binary Accreditation (BAF)</strong> and{' '}
                <strong>Maturity-Based Graded Levels (MBGL)</strong>. Maintaining year-wise activity
                records, 5-year rolling totals, and complete Audit + ATR lifecycles keeps the
                institution ready for both frameworks.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Audit Lifecycle Detail Modal */}
      {selectedAudit && (
        <div
          onClick={() => setSelectedAudit(null)}
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden"
          >
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#0f2748]">{selectedAudit.name}</h3>
                <p className="text-[11px] text-slate-500">
                  {selectedAudit.type} &middot; {selectedAudit.naacTag}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAudit(null)}
                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">Conducted By</span>
                  <span className="font-bold text-slate-800">{selectedAudit.conductedBy}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">Audit Date / Next Due</span>
                  <span className="font-bold text-slate-800">
                    {selectedAudit.auditDate} &rarr; {selectedAudit.nextDue}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span className="font-semibold text-slate-800">{selectedAudit.reportName}</span>
                </div>
                <span className="text-[11px] font-bold text-emerald-700">
                  {selectedAudit.atrLinked ? 'ATR Linked' : 'ATR Pending'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                <span className="text-[10px] uppercase font-bold text-amber-800 block mb-0.5">Findings</span>
                <p className="text-slate-700">{selectedAudit.findings}</p>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
                <span className="text-[10px] uppercase font-bold text-emerald-800 block mb-0.5">
                  Action Taken (CAPA / ATR)
                </span>
                <p className="text-slate-700">{selectedAudit.actionTaken}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
