import React from 'react';
import { Check } from 'lucide-react';
import type {
  MetricFormField,
  MetricFormFieldValue,
} from '../../../data/naacFrameworkData';

interface DynamicFormFieldsRendererProps {
  fields: MetricFormField[];
  values: Record<string, MetricFormFieldValue>;
  onChange: (fieldId: string, value: MetricFormFieldValue) => void;
  cycleYears: string[];
  isReadOnly: boolean;
}

export const DynamicFormFieldsRenderer: React.FC<DynamicFormFieldsRendererProps> = ({
  fields,
  values,
  onChange,
  cycleYears,
  isReadOnly,
}) => {
  if (fields.length === 0) return null;

  return (
    <div className="space-y-4">
      {fields.map((field) => {
        const rawVal = values[field.id];

        if (field.type === 'rich_text') {
          const textVal = typeof rawVal === 'string' ? rawVal : '';
          const wc = textVal.trim() ? textVal.trim().split(/\s+/).filter(Boolean).length : 0;
          const limit = field.wordLimit ?? 500;
          return (
            <div key={field.id} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700">
                  {field.label}
                  {field.required && <span className="text-rose-500 ml-0.5">*</span>}
                </label>
                <span
                  className={`text-[11px] font-semibold ${
                    wc > limit ? 'text-rose-600' : 'text-slate-400'
                  }`}
                >
                  {wc} / {limit} words
                </span>
              </div>
              <textarea
                rows={4}
                disabled={isReadOnly}
                value={textVal}
                onChange={(e) => onChange(field.id, e.target.value)}
                placeholder="Write your answer here..."
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50 resize-y"
              />
            </div>
          );
        }

        if (field.type === 'number') {
          const strVal = typeof rawVal === 'string' ? rawVal : '';
          return (
            <div key={field.id} className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                {field.label}
                {field.unit ? ` (${field.unit})` : ''}
                {field.required && <span className="text-rose-500 ml-0.5">*</span>}
              </label>
              <input
                type="text"
                inputMode="decimal"
                disabled={isReadOnly}
                value={strVal}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v !== '' && !/^\d*\.?\d*$/.test(v)) return;
                  onChange(field.id, v);
                }}
                placeholder="0"
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />
            </div>
          );
        }

        if (field.type === 'short_text') {
          const strVal = typeof rawVal === 'string' ? rawVal : '';
          return (
            <div key={field.id} className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                {field.label}
                {field.required && <span className="text-rose-500 ml-0.5">*</span>}
              </label>
              <input
                type="text"
                disabled={isReadOnly}
                value={strVal}
                onChange={(e) => onChange(field.id, e.target.value)}
                placeholder={field.placeholder || 'Enter value...'}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />
            </div>
          );
        }

        if (field.type === 'date') {
          const strVal = typeof rawVal === 'string' ? rawVal : '';
          return (
            <div key={field.id} className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                {field.label}
                {field.required && <span className="text-rose-500 ml-0.5">*</span>}
              </label>
              <input
                type="date"
                disabled={isReadOnly}
                value={strVal}
                onChange={(e) => onChange(field.id, e.target.value)}
                className="w-52 px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />
            </div>
          );
        }

        if (field.type === 'single_choice') {
          const selected = typeof rawVal === 'string' ? rawVal : '';
          const options = field.options || [];
          return (
            <div key={field.id} className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                {field.label}
                {field.required && <span className="text-rose-500 ml-0.5">*</span>}
              </label>
              <div className="space-y-1.5">
                {options.map((opt, idx) => {
                  const active = selected === opt;
                  return (
                    <button
                      key={`${opt}-${idx}`}
                      type="button"
                      disabled={isReadOnly}
                      onClick={() => onChange(field.id, opt)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs flex items-center gap-3 transition-colors ${
                        active
                          ? 'bg-blue-50/70 border-blue-400 text-slate-900 font-semibold'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      } ${isReadOnly ? 'cursor-default' : 'cursor-pointer'}`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                          active ? 'border-blue-600' : 'border-slate-300 bg-white'
                        }`}
                      >
                        {active && <span className="w-2 h-2 rounded-full bg-blue-600" />}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        }

        if (field.type === 'multiple_choice') {
          const selectedList = Array.isArray(rawVal) ? rawVal : [];
          const options = field.options || [];
          return (
            <div key={field.id} className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                {field.label}
                {field.required && <span className="text-rose-500 ml-0.5">*</span>}
              </label>
              <div className="space-y-1.5">
                {options.map((opt, idx) => {
                  const checked = selectedList.includes(opt);
                  return (
                    <button
                      key={`${opt}-${idx}`}
                      type="button"
                      disabled={isReadOnly}
                      onClick={() => {
                        const next = checked
                          ? selectedList.filter((x) => x !== opt)
                          : [...selectedList, opt];
                        onChange(field.id, next);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center gap-3 transition-colors ${
                        checked
                          ? 'bg-blue-50/70 border-blue-300 text-slate-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      } ${isReadOnly ? 'cursor-default' : 'cursor-pointer'}`}
                    >
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                          checked
                            ? 'bg-[#1d4ed8] border-[#1d4ed8] text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        }

        if (field.type === 'year_table') {
          const tableVal = (rawVal && typeof rawVal === 'object' && !Array.isArray(rawVal)
            ? rawVal
            : {}) as Record<string, Record<string, string>>;
          const cols = field.columns || [];
          const effectiveYears =
            field.years && field.years.length > 0
              ? field.years
              : field.yearCount && field.yearCount > 0 && field.yearCount < cycleYears.length
                ? cycleYears.slice(-field.yearCount)
                : cycleYears;

          const updateCell = (yr: string, colId: string, val: string, isNum: boolean) => {
            if (isNum && val !== '' && !/^\d*\.?\d*$/.test(val)) return;
            onChange(field.id, {
              ...tableVal,
              [yr]: {
                ...(tableVal[yr] || {}),
                [colId]: val,
              },
            });
          };

          return (
            <div key={field.id} className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                {field.label}
                {field.required && <span className="text-rose-500 ml-0.5">*</span>}
              </label>
              <div className="rounded-xl border border-slate-200 overflow-x-auto bg-white">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600">
                    <tr>
                      <th className="text-left font-bold px-3.5 py-2.5 w-28 min-w-[100px]">Year</th>
                      {cols.map((col) => (
                        <th key={col.id} className="text-left font-bold px-3 py-2.5 min-w-[120px]">
                          {col.label}
                          {col.unit ? ` (${col.unit})` : ''}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {effectiveYears.map((yr) => (
                      <tr key={yr}>
                        <td className="px-3.5 py-2 font-mono font-bold text-slate-700">{yr}</td>
                        {cols.map((col) => (
                          <td key={col.id} className="px-3 py-2">
                            <input
                              type="text"
                              inputMode={col.valueType === 'number' ? 'decimal' : 'text'}
                              disabled={isReadOnly}
                              value={tableVal[yr]?.[col.id] || ''}
                              onChange={(e) =>
                                updateCell(yr, col.id, e.target.value, col.valueType === 'number')
                              }
                              placeholder={col.valueType === 'number' ? '0' : 'Enter text...'}
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
};

interface DynamicFieldsSummaryViewProps {
  fields: MetricFormField[];
  values: Record<string, MetricFormFieldValue>;
}

export const DynamicFieldsSummaryView: React.FC<DynamicFieldsSummaryViewProps> = ({
  fields,
  values,
}) => {
  const populated = fields.filter((f) => {
    const v = values[f.id];
    if (f.type === 'multiple_choice') return Array.isArray(v) && v.length > 0;
    if (f.type === 'year_table') {
      const tbl = (v && typeof v === 'object' && !Array.isArray(v) ? v : {}) as Record<
        string,
        Record<string, string>
      >;
      return Object.values(tbl).some((row) => Object.values(row || {}).some((c) => c?.trim()));
    }
    return typeof v === 'string' && v.trim().length > 0;
  });

  if (populated.length === 0) return null;

  return (
    <div className="space-y-2 text-xs">
      {populated.map((field) => {
        const val = values[field.id];

        if (field.type === 'multiple_choice' && Array.isArray(val)) {
          return (
            <div key={field.id} className="space-y-1">
              <div className="text-[11px] font-semibold text-slate-500">{field.label}</div>
              <div className="flex flex-wrap gap-1.5">
                {val.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-[11px] text-slate-700 font-medium"
                  >
                    <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>
          );
        }

        if (field.type === 'year_table' && val && typeof val === 'object' && !Array.isArray(val)) {
          const cols = field.columns || [];
          const rows = Object.entries(val as Record<string, Record<string, string>>);
          return (
            <div key={field.id} className="space-y-1">
              <div className="text-[11px] font-semibold text-slate-500">{field.label}</div>
              <div className="flex flex-wrap gap-1.5">
                {rows.map(([yr, row]) => {
                  const joined = cols
                    .map((c) => {
                      const cell = (row?.[c.id] || '').trim();
                      return cell ? `${cell}${c.unit ? ` ${c.unit}` : ''}` : '—';
                    })
                    .join(' / ');
                  return (
                    <span
                      key={yr}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px]"
                    >
                      <span className="font-mono text-slate-500">{yr}:</span>
                      <span className="font-bold text-slate-800">{joined}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          );
        }

        const strVal = typeof val === 'string' ? val.trim() : '';
        return (
          <div key={field.id} className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">{field.label}:</span>
            <span className="text-xs font-medium text-slate-800 whitespace-pre-wrap break-words">
              {strVal}
              {field.type === 'number' && field.unit ? ` ${field.unit}` : ''}
            </span>
          </div>
        );
      })}
    </div>
  );
};
