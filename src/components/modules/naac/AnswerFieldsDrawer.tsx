import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  AlignLeft,
  Hash,
  Type,
  CircleDot,
  CheckSquare,
  Table2,
  Calendar,
  Eye,
  Sliders,
} from 'lucide-react';
import type {
  MetricFormField,
  MetricFormFieldType,
  YearTableColumnDef,
} from '../../../data/naacFrameworkData';

export const FIELD_TYPE_META: {
  type: MetricFormFieldType;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { type: 'rich_text', label: 'Rich Text / Paragraph', shortLabel: 'Rich Text', icon: AlignLeft },
  { type: 'number', label: 'Number', shortLabel: 'Number', icon: Hash },
  { type: 'short_text', label: 'Short Text', shortLabel: 'Short Text', icon: Type },
  { type: 'single_choice', label: 'Single Choice (Radio)', shortLabel: 'Single Choice', icon: CircleDot },
  { type: 'multiple_choice', label: 'Multiple Choice (Checkboxes)', shortLabel: 'Multi Choice', icon: CheckSquare },
  { type: 'year_table', label: 'Year-Wise Table', shortLabel: 'Year Table', icon: Table2 },
  { type: 'date', label: 'Date', shortLabel: 'Date', icon: Calendar },
];

const DEFAULT_TABLE_YEARS = ['2022-23', '2023-24', '2024-25', '2025-26', '2026-27'];

const getNextAcademicYear = (existing: string[]): string => {
  const last = existing[existing.length - 1] || '';
  const match = last.match(/(\d{4})/);
  if (match) {
    const nextStart = parseInt(match[1], 10) + 1;
    return `${nextStart}-${String((nextStart + 1) % 100).padStart(2, '0')}`;
  }
  return `2027-28`;
};

const getFieldYears = (field: MetricFormField): string[] => {
  if (field.years && field.years.length > 0) return field.years;
  const count = Math.min(5, Math.max(1, field.yearCount ?? 5));
  return DEFAULT_TABLE_YEARS.slice(-count);
};

export const createNewFormField = (type: MetricFormFieldType): MetricFormField => {
  const id = `fld-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  switch (type) {
    case 'rich_text':
      return {
        id,
        type,
        label: 'Qualitative Response',
        required: true,
        wordLimit: 500,
      };
    case 'number':
      return {
        id,
        type,
        label: 'Count / Value',
        required: true,
        unit: '',
      };
    case 'short_text':
      return {
        id,
        type,
        label: 'Short Answer',
        required: false,
        placeholder: 'Enter text...',
      };
    case 'single_choice':
      return {
        id,
        type,
        label: 'Select One Option',
        required: true,
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
      };
    case 'multiple_choice':
      return {
        id,
        type,
        label: 'Select All Applicable',
        required: true,
        options: ['Item 1', 'Item 2', 'Item 3', 'Item 4'],
      };
    case 'year_table':
      return {
        id,
        type,
        label: 'Year-wise Data',
        required: true,
        years: [...DEFAULT_TABLE_YEARS],
        yearCount: DEFAULT_TABLE_YEARS.length,
        columns: [
          { id: `col-${Date.now()}-1`, label: '', valueType: 'number' },
        ],
      };
    case 'date':
      return {
        id,
        type,
        label: 'Date',
        required: false,
      };
  }
};

interface AnswerFieldsBuilderSectionProps {
  fields: MetricFormField[];
  onChange: (fields: MetricFormField[]) => void;
  isReadOnly?: boolean;
}

export const AnswerFieldsBuilderSection: React.FC<AnswerFieldsBuilderSectionProps> = ({
  fields,
  onChange,
  isReadOnly = false,
}) => {
  const [activeTab, setActiveTab] = useState<'build' | 'preview'>('build');
  const [showAddPicker, setShowAddPicker] = useState(false);

  const updateField = (id: string, patch: Partial<MetricFormField>) => {
    onChange(fields.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };

  const changeFieldType = (id: string, nextType: MetricFormFieldType) => {
    onChange(
      fields.map((f) => {
        if (f.id !== id) return f;
        const template = createNewFormField(nextType);
        return {
          ...template,
          id: f.id,
          label: f.label || template.label,
          required: f.required,
        };
      })
    );
  };

  const moveField = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= fields.length) return;
    const next = [...fields];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange(next);
  };

  const removeField = (id: string) => {
    onChange(fields.filter((f) => f.id !== id));
  };

  const addFieldOfType = (type: MetricFormFieldType) => {
    onChange([...fields, createNewFormField(type)]);
    setShowAddPicker(false);
  };

  return (
    <div className="space-y-3">
      {/* Section Header + Fields/Preview Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Answer Fields
        </span>

        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          <button
            type="button"
            onClick={() => setActiveTab('build')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
              activeTab === 'build'
                ? 'bg-white text-blue-700 shadow-2xs border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sliders className="w-3 h-3" />
            <span>Fields ({fields.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
              activeTab === 'preview'
                ? 'bg-white text-blue-700 shadow-2xs border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {activeTab === 'build' ? (
        <div className="space-y-3">
          {fields.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-6 text-center space-y-2">
              <p className="text-xs font-medium text-slate-500">
                No answer fields added yet.
              </p>
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => setShowAddPicker(true)}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Field</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {fields.map((field, index) => {
                const meta =
                  FIELD_TYPE_META.find((m) => m.type === field.type) || FIELD_TYPE_META[0];
                const TypeIcon = meta.icon;
                return (
                  <div
                    key={field.id}
                    className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs"
                  >
                    {/* Field Card Header */}
                    <div className="px-3 py-2 bg-slate-50/80 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-5 h-5 rounded-md bg-slate-200/80 text-slate-700 text-[10.5px] font-bold flex items-center justify-center shrink-0">
                          {index + 1}
                        </span>
                        <TypeIcon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <select
                          disabled={isReadOnly}
                          value={field.type}
                          onChange={(e) =>
                            changeFieldType(field.id, e.target.value as MetricFormFieldType)
                          }
                          className="text-xs font-bold text-slate-800 bg-white border border-slate-200 rounded-lg px-2 py-1 outline-none focus:border-blue-500 cursor-pointer disabled:bg-transparent disabled:border-transparent disabled:cursor-default"
                        >
                          {FIELD_TYPE_META.map((opt) => (
                            <option key={opt.type} value={opt.type}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            disabled={isReadOnly}
                            checked={Boolean(field.required)}
                            onChange={(e) =>
                              updateField(field.id, { required: e.target.checked })
                            }
                            className="rounded border-slate-300 text-blue-600 accent-blue-600"
                          />
                          <span>Required</span>
                        </label>

                        {!isReadOnly && (
                          <div className="flex items-center gap-0.5 pl-1 border-l border-slate-200">
                            <button
                              type="button"
                              disabled={index === 0}
                              onClick={() => moveField(index, -1)}
                              className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                              title="Move up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={index === fields.length - 1}
                              onClick={() => moveField(index, 1)}
                              className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                              title="Move down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeField(field.id)}
                              className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                              title="Delete field"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Field Card Body */}
                    <div className="p-3 space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div
                          className={
                            field.type === 'rich_text' ||
                            field.type === 'number' ||
                            field.type === 'short_text'
                              ? 'sm:col-span-2'
                              : 'sm:col-span-3'
                          }
                        >
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Field Label
                          </label>
                          <input
                            type="text"
                            disabled={isReadOnly}
                            value={field.label}
                            onChange={(e) =>
                              updateField(field.id, { label: e.target.value })
                            }
                            placeholder="Enter field label..."
                            className="w-full text-xs font-medium px-2.5 py-1.5 border border-slate-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none disabled:bg-slate-50 disabled:text-slate-600"
                          />
                        </div>

                        {field.type === 'rich_text' && (
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              Word Limit
                            </label>
                            <input
                              type="number"
                              min={50}
                              max={5000}
                              disabled={isReadOnly}
                              value={field.wordLimit ?? 500}
                              onChange={(e) =>
                                updateField(field.id, {
                                  wordLimit: Math.max(50, Number(e.target.value) || 500),
                                })
                              }
                              className="w-full text-xs font-semibold px-2.5 py-1.5 border border-slate-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none disabled:bg-slate-50 disabled:text-slate-600"
                            />
                          </div>
                        )}

                        {field.type === 'number' && (
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              Unit (Optional)
                            </label>
                            <input
                              type="text"
                              disabled={isReadOnly}
                              value={field.unit || ''}
                              onChange={(e) =>
                                updateField(field.id, { unit: e.target.value })
                              }
                              placeholder="e.g. Lakhs"
                              className="w-full text-xs font-medium px-2.5 py-1.5 border border-slate-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none disabled:bg-slate-50 disabled:text-slate-600"
                            />
                          </div>
                        )}

                        {field.type === 'short_text' && (
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              Placeholder
                            </label>
                            <input
                              type="text"
                              disabled={isReadOnly}
                              value={field.placeholder || ''}
                              onChange={(e) =>
                                updateField(field.id, { placeholder: e.target.value })
                              }
                              placeholder="e.g. https://..."
                              className="w-full text-xs font-medium px-2.5 py-1.5 border border-slate-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none disabled:bg-slate-50 disabled:text-slate-600"
                            />
                          </div>
                        )}
                      </div>

                      {/* Options Editor */}
                      {(field.type === 'single_choice' || field.type === 'multiple_choice') && (
                        <div className="space-y-1.5 pt-1">
                          <div className="flex items-center justify-between">
                            <label className="text-[11px] font-bold text-slate-600">Options</label>
                            {!isReadOnly && (
                              <button
                                type="button"
                                onClick={() => {
                                  const opts = field.options || [];
                                  updateField(field.id, {
                                    options: [...opts, `Option ${opts.length + 1}`],
                                  });
                                }}
                                className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                <span>Add Option</span>
                              </button>
                            )}
                          </div>
                          <div className="space-y-1.5">
                            {(field.options || []).map((opt, optIdx) => (
                              <div key={optIdx} className="flex items-center gap-1.5">
                                <span className="text-[10.5px] font-mono text-slate-400 w-4 text-right shrink-0">
                                  {optIdx + 1}.
                                </span>
                                <input
                                  type="text"
                                  disabled={isReadOnly}
                                  value={opt}
                                  onChange={(e) => {
                                    const next = [...(field.options || [])];
                                    next[optIdx] = e.target.value;
                                    updateField(field.id, { options: next });
                                  }}
                                  className="flex-1 text-xs font-medium px-2.5 py-1.5 border border-slate-300 rounded-lg focus:border-blue-500 outline-none disabled:bg-slate-50 disabled:text-slate-600"
                                />
                                {!isReadOnly && (field.options?.length || 0) > 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateField(field.id, {
                                        options: (field.options || []).filter(
                                          (_, i) => i !== optIdx
                                        ),
                                      })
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

                      {/* Year-Wise Table Settings: 2-Column Table (Years | Editable Value Label + Non-Editable Value Cells) */}
                      {field.type === 'year_table' && (() => {
                        const fieldYears = getFieldYears(field);
                        const cols =
                          field.columns && field.columns.length > 0
                            ? field.columns
                            : [
                                {
                                  id: `col-${field.id}-1`,
                                  label: 'Count / Value',
                                  valueType: 'number' as const,
                                },
                              ];
                        return (
                          <div className="space-y-2 pt-1">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[11px] font-bold text-slate-600">
                                Table Structure ({fieldYears.length}{' '}
                                {fieldYears.length === 1 ? 'Year' : 'Years'})
                              </label>
                              {!isReadOnly && (
                                <div className="flex items-center gap-3">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const newCol: YearTableColumnDef = {
                                        id: `col-${Date.now()}-${cols.length + 1}`,
                                        label: '',
                                        valueType: 'number',
                                      };
                                      updateField(field.id, { columns: [...cols, newCol] });
                                    }}
                                    className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 cursor-pointer shrink-0"
                                  >
                                    <Plus className="w-3 h-3" />
                                    <span>Add Column</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const nextYears = [
                                        ...fieldYears,
                                        getNextAcademicYear(fieldYears),
                                      ];
                                      updateField(field.id, {
                                        years: nextYears,
                                        yearCount: nextYears.length,
                                      });
                                    }}
                                    className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 cursor-pointer shrink-0"
                                  >
                                    <Plus className="w-3 h-3" />
                                    <span>Add Year</span>
                                  </button>
                                </div>
                              )}
                            </div>

                            <div className="rounded-xl border border-slate-200 overflow-x-auto bg-white">
                              <table className="w-full text-xs">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                  <tr>
                                    <th className="text-left font-bold text-[11px] text-slate-600 px-2.5 py-2 w-32 min-w-[120px]">
                                      Year
                                    </th>
                                    {cols.map((col, colIdx) => (
                                      <th key={col.id} className="text-left px-2 py-1.5 min-w-[140px]">
                                        <div className="flex items-center gap-1">
                                          <input
                                            type="text"
                                            disabled={isReadOnly}
                                            value={col.label}
                                            onChange={(e) => {
                                              const next = [...cols];
                                              next[colIdx] = {
                                                ...col,
                                                label: e.target.value,
                                                valueType: 'number',
                                              };
                                              updateField(field.id, { columns: next });
                                            }}
                                            placeholder="Label"
                                            className="w-full text-[11px] font-bold text-slate-800 placeholder:font-medium placeholder:text-slate-400 px-2 py-1 bg-white border border-slate-300 rounded-md focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none disabled:bg-slate-50 disabled:text-slate-600"
                                          />
                                          {!isReadOnly && cols.length > 1 && (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                updateField(field.id, {
                                                  columns: cols.filter((_, i) => i !== colIdx),
                                                })
                                              }
                                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded cursor-pointer shrink-0"
                                              title="Remove column"
                                            >
                                              <X className="w-3 h-3" />
                                            </button>
                                          )}
                                        </div>
                                      </th>
                                    ))}
                                    {!isReadOnly && <th className="w-8" />}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {fieldYears.map((yr, yrIdx) => (
                                    <tr key={yrIdx}>
                                      <td className="px-2.5 py-1.5">
                                        <input
                                          type="text"
                                          disabled={isReadOnly}
                                          value={yr}
                                          onChange={(e) => {
                                            const nextYears = [...fieldYears];
                                            nextYears[yrIdx] = e.target.value;
                                            updateField(field.id, {
                                              years: nextYears,
                                              yearCount: nextYears.length,
                                            });
                                          }}
                                          placeholder="e.g. 2024-25"
                                          className="w-full text-xs font-mono font-semibold text-slate-800 px-2 py-1.5 bg-white border border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none disabled:bg-slate-50 disabled:text-slate-600"
                                        />
                                      </td>
                                      {cols.map((col) => (
                                        <td key={col.id} className="px-2 py-1.5">
                                          <div
                                            aria-readonly="true"
                                            className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-300 select-none cursor-default"
                                          >
                                            Enter value
                                          </div>
                                        </td>
                                      ))}
                                      {!isReadOnly && (
                                        <td className="pr-2 py-1.5 text-right">
                                          {fieldYears.length > 1 && (
                                            <button
                                              type="button"
                                              onClick={() => {
                                                const nextYears = fieldYears.filter(
                                                  (_, i) => i !== yrIdx
                                                );
                                                updateField(field.id, {
                                                  years: nextYears,
                                                  yearCount: nextYears.length,
                                                });
                                              }}
                                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                                              title={`Remove ${yr}`}
                                            >
                                              <X className="w-3.5 h-3.5" />
                                            </button>
                                          )}
                                        </td>
                                      )}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Add Field Button & 7-Type Picker */}
          {!isReadOnly && (
            <div>
              {!showAddPicker ? (
                <button
                  type="button"
                  onClick={() => setShowAddPicker(true)}
                  className="w-full py-2 rounded-xl border-2 border-dashed border-slate-300 hover:border-blue-400 hover:bg-blue-50/40 text-xs font-bold text-slate-700 hover:text-blue-700 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Field</span>
                </button>
              ) : (
                <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-3 space-y-2 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-900">
                      Choose Field Type
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAddPicker(false)}
                      className="p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {FIELD_TYPE_META.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.type}
                          type="button"
                          onClick={() => addFieldOfType(item.type)}
                          className="px-2.5 py-2 rounded-lg border border-slate-200 bg-white hover:border-blue-400 hover:bg-blue-50/60 text-left flex items-center gap-2 text-xs font-semibold text-slate-800 hover:text-blue-800 transition-colors cursor-pointer shadow-2xs"
                        >
                          <Icon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">{item.shortLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* ─── READ-ONLY PREVIEW TAB ─── */
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-4 space-y-4 pointer-events-none select-none">
          {fields.length === 0 ? (
            <p className="text-xs text-center text-slate-400 py-4">No fields added yet.</p>
          ) : (
            fields.map((field) => (
              <div key={field.id} className="space-y-1.5">
                <div className="text-xs font-bold text-slate-700">
                  {field.label || 'Untitled Field'}
                  {field.required && <span className="text-rose-500 ml-0.5">*</span>}
                  {field.type === 'number' && field.unit ? (
                    <span className="font-normal text-slate-500"> ({field.unit})</span>
                  ) : null}
                </div>

                {field.type === 'rich_text' && (
                  <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                    <div className="px-3 py-1.5 border-b border-slate-100 bg-slate-50/80 flex items-center gap-3 text-[11px] font-bold text-slate-400">
                      <span>B</span>
                      <span className="italic">I</span>
                      <span className="underline">U</span>
                      <span>• List</span>
                      <span>1. List</span>
                    </div>
                    <div className="p-3 min-h-[90px] text-xs text-slate-400">
                      Write your answer here...
                    </div>
                    <div className="px-3 py-1.5 border-t border-slate-100 bg-slate-50/50 text-[11px] font-semibold text-slate-400">
                      0 / {field.wordLimit ?? 500} words
                    </div>
                  </div>
                )}

                {field.type === 'number' && (
                  <div className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-400">
                    0
                  </div>
                )}

                {field.type === 'short_text' && (
                  <div className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-400">
                    {field.placeholder || 'Enter text...'}
                  </div>
                )}

                {field.type === 'date' && (
                  <div className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-400 inline-flex items-center justify-between w-48">
                    <span>DD / MM / YYYY</span>
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                )}

                {field.type === 'single_choice' && (
                  <div className="space-y-1.5">
                    {(field.options || []).map((opt, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-2 rounded-lg border border-slate-200 bg-white flex items-center gap-2.5 text-xs text-slate-600"
                      >
                        <span className="w-3.5 h-3.5 rounded-full border border-slate-300 bg-slate-50 shrink-0" />
                        <span>{opt || `Option ${idx + 1}`}</span>
                      </div>
                    ))}
                  </div>
                )}

                {field.type === 'multiple_choice' && (
                  <div className="space-y-1.5">
                    {(field.options || []).map((opt, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-2 rounded-lg border border-slate-200 bg-white flex items-center gap-2.5 text-xs text-slate-600"
                      >
                        <span className="w-3.5 h-3.5 rounded border border-slate-300 bg-slate-50 shrink-0" />
                        <span>{opt || `Option ${idx + 1}`}</span>
                      </div>
                    ))}
                  </div>
                )}

                {field.type === 'year_table' && (
                  <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                    <table className="w-full text-[11px]">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                        <tr>
                          <th className="text-left font-bold px-3 py-2 w-24">Year</th>
                          {(field.columns || []).map((col) => (
                            <th key={col.id} className="text-left font-bold px-2.5 py-2">
                              {col.label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {getFieldYears(field).map((yr, yrIdx) => (
                          <tr key={`${yr}-${yrIdx}`}>
                            <td className="px-3 py-1.5 font-mono font-semibold text-slate-500">
                              {yr || `Year ${yrIdx + 1}`}
                            </td>
                            {(field.columns || []).map((col) => (
                              <td key={col.id} className="px-2.5 py-1.5">
                                <div className="px-2 py-1 rounded border border-slate-200 bg-slate-50 text-slate-400">
                                  0
                                </div>
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
