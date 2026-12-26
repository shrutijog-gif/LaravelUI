import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  FeedbackForm,
  getDefaultQuestionsForStakeholder,
} from '../../../data/feedbackData';

interface FeedbackFormBuilderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  form: FeedbackForm | null;
  defaultAcademicYear: string;
  onSave: (form: FeedbackForm) => void;
}

export const FeedbackFormBuilderDrawer: React.FC<FeedbackFormBuilderDrawerProps> = ({
  isOpen,
  onClose,
  form,
  defaultAcademicYear,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isTeacherMapped, setIsTeacherMapped] = useState(false);
  const [mappingTargetLabel, setMappingTargetLabel] = useState('Teacher');

  useEffect(() => {
    if (!isOpen) return;
    if (form) {
      setTitle(form.title);
      setDescription(form.description);
      setIsTeacherMapped(form.isTeacherMapped);
      setMappingTargetLabel(form.mappingTargetLabel || 'Teacher');
    } else {
      setTitle('');
      setDescription('');
      setIsTeacherMapped(false);
      setMappingTargetLabel('');
    }
  }, [isOpen, form]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const today = new Date().toISOString().split('T')[0];
    const resolvedType =
      form?.stakeholderType || (isTeacherMapped ? 'student_on_teacher' : 'custom');

    const nextForm: FeedbackForm = {
      id: form?.id || `fb-form-${resolvedType}-${Date.now()}`,
      title: title.trim(),
      menuLabel:
        form && form.title === title.trim() && form.menuLabel
          ? form.menuLabel
          : title.trim().slice(0, 26),
      description: description.trim(),
      stakeholderType: resolvedType,
      academicYear: form?.academicYear || defaultAcademicYear,
      term: form?.term || (isTeacherMapped ? 'Odd Semester' : 'Annual'),
      isTeacherMapped,
      mappingTargetLabel: isTeacherMapped ? mappingTargetLabel.trim() || 'Target' : undefined,
      isAnonymous: form?.isAnonymous ?? true,
      status: form?.status || 'active',
      yearStatuses: form?.yearStatuses || { [defaultAcademicYear]: 'active' },
      questions: form ? form.questions : getDefaultQuestionsForStakeholder(resolvedType),
      createdAt: form?.createdAt || today,
      updatedAt: today,
    };
    onSave(nextForm);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <h2 className="text-base font-bold text-slate-900">
            {form ? 'Edit Feedback' : 'New Feedback'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Minimal Permanent Form Details */}
        <form
          id="feedback-settings-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6 space-y-4"
        >
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Form Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Parents Feedback, Hostel Feedback"
              className="w-full text-xs font-medium px-3 py-2.5 border border-slate-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Instructions / Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short guidance shown at the top of the feedback form..."
              className="w-full text-xs font-medium px-3 py-2 border border-slate-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none resize-none"
            />
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer">
            <input
              type="checkbox"
              checked={isTeacherMapped}
              onChange={(e) => setIsTeacherMapped(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 accent-[#1d4ed8] cursor-pointer"
            />
            <div className="text-xs">
              <div className="font-bold text-slate-800">Requires Mapping</div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Enable for Course Transaction / Teacher feedback (maps Program, Year, Division,
                Theory/Practical &amp; Teacher). Leave unchecked for Infrastructure, SSS, Alumni, or
                Employer feedback.
              </div>
            </div>
          </label>
        </form>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="feedback-settings-form"
            disabled={!title.trim()}
            className="px-5 py-2 rounded-lg bg-[#1d4ed8] hover:bg-blue-800 disabled:opacity-40 text-white text-xs font-bold cursor-pointer shadow-xs"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};
