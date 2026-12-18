import React, { useMemo, useState } from 'react';
import { X, Mail, LogIn, CheckCircle2, GraduationCap, Send } from 'lucide-react';
import {
  FeedbackForm,
  FeedbackStudent,
  TeacherCourseMapping,
  StudentFeedbackCompletion,
  getFeedbackTasksForStudent,
  markStudentInvitesSent,
} from '../../../data/feedbackData';
import { loginAsStudent } from '../../../services/authService';

interface StudentInvitesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  academicYear: string;
  students: FeedbackStudent[];
  forms: FeedbackForm[];
  mappings: TeacherCourseMapping[];
  completions: StudentFeedbackCompletion[];
  onInvitesSent: (msg: string) => void;
}

export const StudentInvitesDrawer: React.FC<StudentInvitesDrawerProps> = ({
  isOpen,
  onClose,
  academicYear,
  students,
  forms,
  mappings,
  completions,
  onInvitesSent,
}) => {
  const [selectedProgram, setSelectedProgram] = useState<string>('ALL');

  const programs = useMemo(
    () => Array.from(new Set(students.map((s) => s.program))).sort(),
    [students]
  );

  const filteredStudents = useMemo(
    () =>
      students.filter((s) => selectedProgram === 'ALL' || s.program === selectedProgram),
    [students, selectedProgram]
  );

  if (!isOpen) return null;

  const handleSendAllInvites = () => {
    markStudentInvitesSent(filteredStudents.map((s) => s.id));
    onInvitesSent(
      `Feedback invite email with login credentials sent to ${filteredStudents.length} student${
        filteredStudents.length === 1 ? '' : 's'
      } (AY ${academicYear})`
    );
  };

  const handleLoginDemoStudent = (stu: FeedbackStudent) => {
    onClose();
    loginAsStudent(stu);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Student Invites &amp; Demo Login
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Send feedback portal credentials via email or click <strong>Login as Student</strong>{' '}
              to preview what a student sees.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter + Send All Bar */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <select
              value={selectedProgram}
              onChange={(e) => setSelectedProgram(e.target.value)}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="ALL">All Programs ({students.length} students)</option>
              {programs.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSendAllInvites}
            className="px-3.5 py-1.5 rounded-lg bg-[#1d4ed8] hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send Email Invites ({filteredStudents.length})</span>
          </button>
        </div>

        {/* Student Roster */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {filteredStudents.map((stu) => {
            const { mappedTasks, generalTasks } = getFeedbackTasksForStudent(
              stu,
              academicYear,
              forms,
              mappings,
              completions
            );
            const total = mappedTasks.length + generalTasks.length;
            const done =
              mappedTasks.filter((t) => t.isCompleted).length +
              generalTasks.filter((t) => t.isCompleted).length;

            return (
              <div
                key={stu.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <GraduationCap className="w-4 h-4 text-blue-600 shrink-0" />
                    <span className="text-sm font-bold text-slate-900">{stu.name}</span>
                    <span className="font-mono text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                      {stu.prn}
                    </span>
                    {stu.inviteSentAt && (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-700">
                        <Mail className="w-3 h-3" />
                        Invited {stu.inviteSentAt}
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-slate-600">
                    {stu.program} · {stu.year}
                    {stu.division ? ` · ${stu.division}` : ''}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                    <span>
                      Login: <strong className="font-mono text-slate-700">{stu.username}</strong> /{' '}
                      <strong className="font-mono text-slate-700">{stu.password}</strong>
                    </span>
                    <span className="text-slate-300">·</span>
                    <span
                      className={`font-semibold ${
                        total > 0 && done === total ? 'text-emerald-700' : 'text-blue-700'
                      }`}
                    >
                      {done}/{total} feedbacks submitted
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                  {total > 0 && done === total && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  )}
                  <button
                    type="button"
                    onClick={() => handleLoginDemoStudent(stu)}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 hover:border-blue-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Login as Student</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2 shrink-0">
          <span className="text-[11px] text-slate-500">
            Tip: Switch back to Admin anytime via <strong>Demo Settings</strong> in the top-right.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
