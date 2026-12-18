import React, { useEffect, useState } from 'react';
import {
  Plus,
  GripVertical,
  Star,
  CircleDot,
  CheckSquare,
  Type,
  AlignLeft,
  X,
} from 'lucide-react';
import {
  FeedbackForm,
  FeedbackQuestion,
  FeedbackQuestionType,
  RatingScalePoint,
  buildRatingScale,
  getQuestionRatingScale,
  createNewFeedbackQuestion,
} from '../../../data/feedbackData';
import { EditActionButton, DeleteActionButton } from '../../common/RowActionButtons';

const QUESTION_TYPE_META: {
  type: FeedbackQuestionType;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { type: 'rating_5', label: 'Rating Scale', icon: Star },
  { type: 'single_choice', label: 'Single Choice (Radio)', icon: CircleDot },
  { type: 'multiple_choice', label: 'Multiple Choice (Checkboxes)', icon: CheckSquare },
  { type: 'short_text', label: 'Short Text', icon: Type },
  { type: 'paragraph', label: 'Paragraph / Comment', icon: AlignLeft },
];

interface FeedbackQuestionsTabProps {
  form: FeedbackForm;
  onChangeQuestions: (questions: FeedbackQuestion[]) => void;
}

export const FeedbackQuestionsTab: React.FC<FeedbackQuestionsTabProps> = ({
  form,
  onChangeQuestions,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  // Draft fields inside Question Drawer
  const [qType, setQType] = useState<FeedbackQuestionType>('rating_5');
  const [qLabel, setQLabel] = useState('');
  const [qSection, setQSection] = useState('');
  const [qRequired, setQRequired] = useState(true);
  const [qOptions, setQOptions] = useState<string[]>(['Option 1', 'Option 2']);
  const [qScale, setQScale] = useState<RatingScalePoint[]>(() => buildRatingScale(5, 'quality'));
  const [qPlaceholder, setQPlaceholder] = useState('');
  const [applyScaleToAll, setApplyScaleToAll] = useState(false);

  const questions = form.questions;
  const existingSections = Array.from(
    new Set(questions.map((q) => q.section?.trim()).filter((s): s is string => Boolean(s)))
  );

  useEffect(() => {
    setDrawerOpen(false);
    setEditingId(null);
  }, [form.id]);

  const openAddDrawer = () => {
    const starter = createNewFeedbackQuestion('rating_5');
    // Inherit existing rating scale if the form already has a rating question
    const firstRating = questions.find((q) => q.type === 'rating_5');
    setEditingId(null);
    setQType('rating_5');
    setQLabel('');
    setQSection(questions[questions.length - 1]?.section || '');
    setQRequired(true);
    setQOptions(['Option 1', 'Option 2', 'Option 3', 'Option 4']);
    setQScale(
      firstRating
        ? getQuestionRatingScale(firstRating).map((s) => ({ ...s }))
        : getQuestionRatingScale(starter)
    );
    setQPlaceholder('');
    setApplyScaleToAll(false);
    setDrawerOpen(true);
  };

  const openEditDrawer = (q: FeedbackQuestion) => {
    setEditingId(q.id);
    setQType(q.type);
    setQLabel(q.label);
    setQSection(q.section || '');
    setQRequired(q.required);
    setQOptions(
      q.options && q.options.length > 0
        ? [...q.options]
        : ['Option 1', 'Option 2', 'Option 3', 'Option 4']
    );
    setQScale(getQuestionRatingScale(q).map((s) => ({ ...s })));
    setQPlaceholder(q.placeholder || '');
    setApplyScaleToAll(false);
    setDrawerOpen(true);
  };

  const handleDropQuestion = (targetIdx: number) => {
    if (dragIdx === null || dragIdx === targetIdx) {
      setDragIdx(null);
      setDragOverIdx(null);
      return;
    }
    const next = [...questions];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(targetIdx, 0, moved);
    onChangeQuestions(next);
    setDragIdx(null);
    setDragOverIdx(null);
  };

  const removeQuestion = (id: string) => {
    onChangeQuestions(questions.filter((q) => q.id !== id));
  };

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qLabel.trim()) return;

    const cleanOptions = qOptions.map((o) => o.trim()).filter(Boolean);
    const nextQ: FeedbackQuestion = {
      id: editingId || `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: qLabel.trim(),
      section: qSection.trim() || undefined,
      type: qType,
      required: qRequired,
      ...(qType === 'rating_5'
        ? { scaleOptions: qScale.map((s) => ({ ...s, label: s.label.trim() || `Level ${s.value}` })) }
        : {}),
      ...(qType === 'single_choice' || qType === 'multiple_choice'
        ? { options: cleanOptions.length > 0 ? cleanOptions : ['Option 1', 'Option 2'] }
        : {}),
      ...(qType === 'short_text' || qType === 'paragraph'
        ? { placeholder: qPlaceholder.trim() || undefined }
        : {}),
    };

    let updated = editingId
      ? questions.map((q) => (q.id === editingId ? nextQ : q))
      : [...questions, nextQ];

    if (qType === 'rating_5' && applyScaleToAll && nextQ.scaleOptions) {
      const sharedScale = nextQ.scaleOptions;
      updated = updated.map((q) =>
        q.type === 'rating_5'
          ? { ...q, scaleOptions: sharedScale.map((s) => ({ ...s })) }
          : q
      );
    }

    onChangeQuestions(updated);
    setDrawerOpen(false);
    setEditingId(null);
  };

  const otherRatingCount = questions.filter(
    (q) => q.type === 'rating_5' && q.id !== editingId
  ).length;

  return (
    <div className="space-y-4 w-full">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-600">
          {questions.length} Question{questions.length === 1 ? '' : 's'}
        </span>

        <button
          type="button"
          onClick={openAddDrawer}
          className="px-3.5 py-1.5 rounded-lg bg-[#1d4ed8] hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Question</span>
        </button>
      </div>

      {/* Clean Full-Width Preview Card with Inline Edit / Delete / Reorder */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="px-6 py-4 border-b border-slate-100">
          <div className="text-sm font-bold text-slate-900">{form.title}</div>
          {form.description && (
            <p className="text-xs text-slate-500 mt-0.5">{form.description}</p>
          )}
        </div>

        {questions.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-bold text-slate-700">No questions added yet</p>
            <p className="text-xs text-slate-500">
              Click <strong>+ Add Question</strong> to build this feedback form.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {questions.map((q, idx) => {
              const isDragging = dragIdx === idx;
              const isDropTarget = dragOverIdx === idx && dragIdx !== null && dragIdx !== idx;
              const dropIndicator = isDropTarget
                ? dragIdx < idx
                  ? 'border-b-2 border-b-[#1d4ed8]'
                  : 'border-t-2 border-t-[#1d4ed8]'
                : '';

              return (
              <div
                key={q.id}
                draggable
                onDragStart={(e) => {
                  setDragIdx(idx);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dragOverIdx !== idx) setDragOverIdx(idx);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  handleDropQuestion(idx);
                }}
                onDragEnd={() => {
                  setDragIdx(null);
                  setDragOverIdx(null);
                }}
                className={`px-5 py-4 flex items-start gap-3 transition-colors ${
                  isDragging ? 'opacity-45 bg-blue-50/40' : 'hover:bg-slate-50/50'
                } ${dropIndicator}`}
              >
                {/* Left Drag Handle */}
                <div
                  className="pt-0.5 text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing shrink-0 select-none"
                  title="Drag to reorder"
                >
                  <GripVertical className="w-4 h-4" />
                </div>

                {/* Question Content */}
                <div className="flex-1 min-w-0 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      {q.section?.trim() && (
                        <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-wider">
                          {q.section.trim()}
                        </span>
                      )}
                      <div className="text-xs font-bold text-slate-800 leading-snug pt-0.5">
                        {idx + 1}. {q.label}
                        {q.required && <span className="text-rose-500 ml-0.5">*</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <EditActionButton
                        onClick={() => openEditDrawer(q)}
                        title="Edit question"
                      />
                      <DeleteActionButton
                        onClick={() => removeQuestion(q.id)}
                        title="Delete question"
                      />
                    </div>
                  </div>

                {q.type === 'rating_5' && (() => {
                  const scale = getQuestionRatingScale(q);
                  return (
                    <div
                      className="grid gap-2"
                      style={{ gridTemplateColumns: `repeat(${scale.length}, minmax(0, 1fr))` }}
                    >
                      {scale.map((r) => (
                        <div
                          key={r.value}
                          className="py-2 px-1 text-center rounded-lg border border-slate-200 bg-slate-50/60 text-xs font-semibold text-slate-600"
                        >
                          <div>{r.value}</div>
                          <div className="text-[10px] font-normal text-slate-400 truncate">
                            {r.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}

                {q.type === 'single_choice' && (
                  <div className="flex flex-wrap items-center gap-2">
                    {(q.options || []).map((opt, i) => (
                      <div
                        key={i}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-600 inline-flex items-center gap-2"
                      >
                        <span className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0" />
                        <span>{opt}</span>
                      </div>
                    ))}
                  </div>
                )}

                {q.type === 'multiple_choice' && (
                  <div className="flex flex-wrap items-center gap-2">
                    {(q.options || []).map((opt, i) => (
                      <div
                        key={i}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-600 inline-flex items-center gap-2"
                      >
                        <span className="w-3.5 h-3.5 rounded border border-slate-300 shrink-0" />
                        <span>{opt}</span>
                      </div>
                    ))}
                  </div>
                )}

                {q.type === 'short_text' && (
                  <div className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-400">
                    {q.placeholder || 'Short answer...'}
                  </div>
                )}

                {q.type === 'paragraph' && (
                  <div className="px-3 py-2 min-h-[68px] rounded-lg border border-slate-200 bg-white text-xs text-slate-400">
                    {q.placeholder || 'Write your feedback here...'}
                  </div>
                )}
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Question Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[2px]"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 overflow-hidden"
          >
            {/* Drawer Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
              <h2 className="text-base font-bold text-slate-900">
                {editingId ? 'Edit Question' : 'Add Question'}
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <form
              id="feedback-question-drawer-form"
              onSubmit={handleSaveQuestion}
              className="flex-1 overflow-y-auto p-6 space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Question Text <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  value={qLabel}
                  onChange={(e) => setQLabel(e.target.value)}
                  placeholder="Enter your feedback question..."
                  className="w-full text-xs font-medium px-3 py-2 border border-slate-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Question Type
                </label>
                <select
                  value={qType}
                  onChange={(e) => setQType(e.target.value as FeedbackQuestionType)}
                  className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded-xl bg-white focus:border-blue-500 outline-none cursor-pointer"
                >
                  {QUESTION_TYPE_META.map((opt) => (
                    <option key={opt.type} value={opt.type}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Section / Group Heading <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  list="feedback-section-suggestions"
                  value={qSection}
                  onChange={(e) => setQSection(e.target.value)}
                  placeholder="e.g. Attitude Towards Students, Teaching Methodology"
                  className="w-full text-xs font-medium px-3 py-2 border border-slate-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                />
                <datalist id="feedback-section-suggestions">
                  {existingSections.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={qRequired}
                  onChange={(e) => setQRequired(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 accent-[#1d4ed8] cursor-pointer"
                />
                <span>Required question</span>
              </label>

              {/* Rating Scale Settings */}
              {qType === 'rating_5' && (
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-bold text-slate-700">Scale</label>
                      <select
                        value={qScale.length}
                        onChange={(e) =>
                          setQScale(buildRatingScale(Number(e.target.value), 'quality'))
                        }
                        className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
                      >
                        {[3, 4, 5, 6, 7].map((n) => (
                          <option key={n} value={n}>
                            {n}-Point (1–{n})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setQScale(buildRatingScale(qScale.length, 'quality'))}
                        className="px-2 py-0.5 rounded font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                      >
                        Excellent…
                      </button>
                      <button
                        type="button"
                        onClick={() => setQScale(buildRatingScale(qScale.length, 'agreement'))}
                        className="px-2 py-0.5 rounded font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                      >
                        Strongly Agree…
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {qScale.map((pt, ptIdx) => (
                      <div key={pt.value} className="flex items-center gap-2">
                        <span className="w-6 h-7 rounded-lg bg-white border border-slate-200 text-xs font-extrabold text-slate-700 flex items-center justify-center shrink-0">
                          {pt.value}
                        </span>
                        <input
                          type="text"
                          value={pt.label}
                          onChange={(e) => {
                            setQScale((prev) =>
                              prev.map((item, i) =>
                                i === ptIdx ? { ...item, label: e.target.value } : item
                              )
                            );
                          }}
                          placeholder={`Label for ${pt.value}`}
                          className="flex-1 text-xs font-medium px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:border-blue-500 outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  {otherRatingCount > 0 && (
                    <label className="flex items-center gap-2 pt-1 text-xs font-semibold text-blue-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={applyScaleToAll}
                        onChange={(e) => setApplyScaleToAll(e.target.checked)}
                        className="w-3.5 h-3.5 rounded border-slate-300 accent-[#1d4ed8] cursor-pointer"
                      />
                      <span>Apply this scale &amp; wording to all rating questions on this form</span>
                    </label>
                  )}
                </div>
              )}

              {/* Choice Options */}
              {(qType === 'single_choice' || qType === 'multiple_choice') && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">Options</label>
                    <button
                      type="button"
                      onClick={() =>
                        setQOptions((prev) => [...prev, `Option ${prev.length + 1}`])
                      }
                      className="text-xs font-semibold text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Option</span>
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {qOptions.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-1.5">
                        <span className="text-[11px] font-mono text-slate-400 w-5 text-right shrink-0">
                          {optIdx + 1}.
                        </span>
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => {
                            const next = [...qOptions];
                            next[optIdx] = e.target.value;
                            setQOptions(next);
                          }}
                          className="flex-1 text-xs font-medium px-2.5 py-1.5 border border-slate-300 rounded-lg focus:border-blue-500 outline-none"
                        />
                        {qOptions.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setQOptions((prev) => prev.filter((_, i) => i !== optIdx))
                            }
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                            title="Remove option"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Placeholder for Text / Paragraph */}
              {(qType === 'short_text' || qType === 'paragraph') && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Placeholder (Optional)
                  </label>
                  <input
                    type="text"
                    value={qPlaceholder}
                    onChange={(e) => setQPlaceholder(e.target.value)}
                    placeholder="e.g. Share your suggestions..."
                    className="w-full text-xs font-medium px-3 py-2 border border-slate-300 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
              )}
            </form>

            {/* Drawer Footer */}
            <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="feedback-question-drawer-form"
                disabled={!qLabel.trim()}
                className="px-5 py-2 rounded-lg bg-[#1d4ed8] hover:bg-blue-800 disabled:opacity-40 text-white text-xs font-bold cursor-pointer shadow-xs"
              >
                {editingId ? 'Save Changes' : 'Add Question'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
