import { getStoredInstitutionMode } from './institutionHierarchyData';
import type {
  NaacMetricAnswerConfig,
  MetricFormField,
  MetricFormFieldValue,
} from './naacFrameworkData';
import { getWordLimitForMetric } from './naacQualitativeData';

export type QnmInputKind =
  | 'five_year_percentage'
  | 'five_year_count'
  | 'latest_year_percentage'
  | 'latest_year_ratio'
  | 'option_checklist'
  | 'single_value';

export type QuantitativeApprovalStatus =
  | 'draft'
  | 'in_review'
  | 'changes_requested'
  | 'approved';

export interface QnmYearEntry {
  year: string;
  numerator: string; // primary value or numerator
  denominator: string; // denominator (used for percentage/ratio)
}

export interface QuantitativeApprovalHistoryEntry {
  stepNumber: number;
  roleLabel: string;
  actedBy: string;
  actedAt: string;
  action: 'submitted' | 'approved' | 'rejected' | 'resubmitted' | 'reopened';
  note?: string;
}

export interface QnmMetricSchema {
  kind: QnmInputKind;
  kindLabel: string;
  numeratorLabel: string;
  denominatorLabel?: string;
  unit?: string;
  /** For option_checklist metrics */
  checklistItems?: string[];
  /** Custom option labels (default NAAC A–E) */
  optionLabels?: { code: 'A' | 'B' | 'C' | 'D' | 'E'; text: string }[];
  /** Whether checklist selects checkboxes (auto-grading A–E) or direct single radio option */
  checklistMode?: 'checkboxes_auto_grade' | 'direct_option';
}

export interface NaacQuantitativeResponse {
  id: string; // `${cycleId}::${metricCode}`
  cycleId: string;
  metricCode: string;
  criterionCode: string;
  keyIndicatorCode: string;
  inputKind: QnmInputKind;
  /** Year-wise entries (5 rows for five_year_*, 1 row for latest_year_*) */
  yearEntries: QnmYearEntry[];
  /** Checked items (for checklistMode === 'checkboxes_auto_grade') */
  selectedChecklistItems: string[];
  /** Selected NAAC option A / B / C / D / E (for option_checklist) */
  selectedOption?: 'A' | 'B' | 'C' | 'D' | 'E';
  /** Computed headline display value (e.g. "84.2%", "32", "18.4 : 1", "Option A · All 4") */
  computedDisplay: string;
  /** Dynamic values keyed by MetricFormField.id (for Form Builder fields) */
  customFieldValues?: Record<string, MetricFormFieldValue>;
  /** Optional short explanatory note */
  remarks?: string;
  // Independent multi-stage approval state
  status: QuantitativeApprovalStatus;
  workflowId?: string;
  currentStepIndex: number;
  rejectedAtStepIndex?: number;
  feedbackReason?: string;
  authorName: string;
  authorRole: string;
  lastEditedBy: string;
  lastEditedAt: string;
  submittedBy?: string;
  submittedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  version: number;
  approvalHistory: QuantitativeApprovalHistoryEntry[];
}

const QUANTITATIVE_STORAGE_PREFIX = 'naac_quantitative_responses_v1_';

const getScopedKey = (): string =>
  `${QUANTITATIVE_STORAGE_PREFIX}${getStoredInstitutionMode()}`;

export const makeQuantitativeResponseId = (cycleId: string, metricCode: string): string =>
  `${cycleId}::${metricCode}`;

/**
 * Generate the 5 academic year labels for an SSR cycle (e.g. 2026-27 → 2030-31)
 */
export const getAcademicYearsForCycle = (yearFrom?: string, yearTo?: string): string[] => {
  const startMatch = (yearFrom || '').match(/(\d{4})/);
  const startYear = startMatch ? parseInt(startMatch[1], 10) : 2026;
  const endMatch = (yearTo || '').match(/(\d{4})/);
  const endYear = endMatch ? parseInt(endMatch[1], 10) : startYear + 4;
  const span = endYear - startYear + 1;
  const total = span >= 1 && span <= 6 ? span : 5;

  const years: string[] = [];
  for (let i = 0; i < total; i++) {
    const y1 = startYear + i;
    const y2Short = String((y1 + 1) % 100).padStart(2, '0');
    years.push(`${y1}-${y2Short}`);
  }
  return years;
};

const DEFAULT_NAAC_4_OPTIONS: { code: 'A' | 'B' | 'C' | 'D' | 'E'; text: string }[] = [
  { code: 'A', text: 'All 4 of the above' },
  { code: 'B', text: 'Any 3 of the above' },
  { code: 'C', text: 'Any 2 of the above' },
  { code: 'D', text: 'Any 1 of the above' },
  { code: 'E', text: 'None of the above' },
];

/**
 * Explicit NAAC-accurate schema registry for standard RAF 7 Criteria QnM metrics
 * (Affiliated & Autonomous), with smart auto-detection fallback for custom metrics.
 */
const EXPLICIT_QNM_SCHEMAS: Record<string, QnmMetricSchema> = {
  '1.2.1': {
    kind: 'five_year_count',
    kindLabel: '5-Year Count',
    numeratorLabel: 'Courses Offered',
    unit: 'Courses',
  },
  '1.2.2': {
    kind: 'five_year_percentage',
    kindLabel: '5-Year Percentage',
    numeratorLabel: 'Students Enrolled & Completed',
    denominatorLabel: 'Total Students',
  },
  '1.3.2': {
    kind: 'latest_year_percentage',
    kindLabel: 'Latest Year Percentage',
    numeratorLabel: 'Students in Projects / Internships',
    denominatorLabel: 'Total Students',
  },
  '1.4.1': {
    kind: 'option_checklist',
    kindLabel: 'NAAC Option (A–E)',
    numeratorLabel: 'Feedback System Level',
    checklistMode: 'direct_option',
    optionLabels: [
      { code: 'A', text: 'Feedback collected, analysed, action taken & hosted on website' },
      { code: 'B', text: 'Feedback collected, analysed and action has been taken' },
      { code: 'C', text: 'Feedback collected and analysed' },
      { code: 'D', text: 'Feedback collected only' },
      { code: 'E', text: 'Feedback not collected' },
    ],
  },
  '2.1.1': {
    kind: 'five_year_percentage',
    kindLabel: '5-Year Percentage',
    numeratorLabel: 'Students Admitted',
    denominatorLabel: 'Sanctioned Intake',
  },
  '2.1.2': {
    kind: 'five_year_percentage',
    kindLabel: '5-Year Percentage',
    numeratorLabel: 'Seats Filled (Reserved)',
    denominatorLabel: 'Seats Earmarked (Reserved)',
  },
  '2.2.1': {
    kind: 'latest_year_ratio',
    kindLabel: 'Latest Year Ratio',
    numeratorLabel: 'Total Students',
    denominatorLabel: 'Full-Time Teachers',
  },
  '2.2.2': {
    kind: 'latest_year_ratio',
    kindLabel: 'Latest Year Ratio',
    numeratorLabel: 'Total Students',
    denominatorLabel: 'Full-Time Teachers',
  },
  '2.4.1': {
    kind: 'five_year_percentage',
    kindLabel: '5-Year Percentage',
    numeratorLabel: 'Full-Time Teachers in Position',
    denominatorLabel: 'Sanctioned Posts',
  },
  '2.4.2': {
    kind: 'five_year_percentage',
    kindLabel: '5-Year Percentage',
    numeratorLabel: 'Teachers with Ph.D. / NET / SET',
    denominatorLabel: 'Total Full-Time Teachers',
  },
  '2.6.3': {
    kind: 'five_year_percentage',
    kindLabel: '5-Year Percentage',
    numeratorLabel: 'Final-Year Students Passed',
    denominatorLabel: 'Final-Year Students Appeared',
  },
  '3.1.1': {
    kind: 'five_year_count',
    kindLabel: '5-Year Amount (INR Lakhs)',
    numeratorLabel: 'Research Grants Received',
    unit: 'INR Lakhs',
  },
  '3.2.2': {
    kind: 'five_year_count',
    kindLabel: '5-Year Count',
    numeratorLabel: 'Workshops / Seminars Conducted',
    unit: 'Events',
  },
  '3.3.1': {
    kind: 'five_year_count',
    kindLabel: '5-Year Count',
    numeratorLabel: 'Research Papers (UGC CARE)',
    unit: 'Papers',
  },
  '3.3.2': {
    kind: 'five_year_count',
    kindLabel: '5-Year Count',
    numeratorLabel: 'Books & Chapters Published',
    unit: 'Publications',
  },
  '3.4.3': {
    kind: 'five_year_count',
    kindLabel: '5-Year Count',
    numeratorLabel: 'Extension & Outreach Programmes',
    unit: 'Programmes',
  },
  '3.5.1': {
    kind: 'five_year_count',
    kindLabel: '5-Year Count',
    numeratorLabel: 'Functional MoUs / Linkages',
    unit: 'MoUs',
  },
  '4.1.2': {
    kind: 'five_year_percentage',
    kindLabel: '5-Year Percentage',
    numeratorLabel: 'Infra Augmentation Spend (Lakhs)',
    denominatorLabel: 'Total Spend excl. Salary (Lakhs)',
  },
  '4.3.2': {
    kind: 'latest_year_ratio',
    kindLabel: 'Latest Year Ratio',
    numeratorLabel: 'Total Students',
    denominatorLabel: 'Computers for Academic Use',
  },
  '4.4.1': {
    kind: 'five_year_percentage',
    kindLabel: '5-Year Percentage',
    numeratorLabel: 'Maintenance Spend (Lakhs)',
    denominatorLabel: 'Total Spend excl. Salary (Lakhs)',
  },
  '5.1.1': {
    kind: 'five_year_percentage',
    kindLabel: '5-Year Percentage',
    numeratorLabel: 'Students Receiving Scholarships',
    denominatorLabel: 'Total Students',
  },
  '5.1.2': {
    kind: 'option_checklist',
    kindLabel: 'NAAC Checklist (A–E)',
    numeratorLabel: 'Capacity & Skills Initiatives',
    checklistMode: 'checkboxes_auto_grade',
    checklistItems: [
      'Soft Skills',
      'Language and Communication Skills',
      'Life Skills (Yoga, Physical Fitness, Health & Hygiene)',
      'ICT / Computing Skills',
    ],
    optionLabels: DEFAULT_NAAC_4_OPTIONS,
  },
  '5.1.3': {
    kind: 'five_year_percentage',
    kindLabel: '5-Year Percentage',
    numeratorLabel: 'Students Benefitted (Guidance)',
    denominatorLabel: 'Total Students',
  },
  '5.1.4': {
    kind: 'option_checklist',
    kindLabel: 'NAAC Checklist (A–E)',
    numeratorLabel: 'Grievance Redressal Mechanisms',
    checklistMode: 'checkboxes_auto_grade',
    checklistItems: [
      'Implementation of guidelines of statutory/regulatory bodies',
      'Organisation-wide awareness and undertakings on zero tolerance',
      'Mechanisms for submission of online/offline student grievances',
      'Timely redressal of grievances through appropriate committees',
    ],
    optionLabels: DEFAULT_NAAC_4_OPTIONS,
  },
  '5.2.1': {
    kind: 'five_year_percentage',
    kindLabel: '5-Year Percentage',
    numeratorLabel: 'Students Placed / Higher Studies',
    denominatorLabel: 'Outgoing Graduating Students',
  },
  '5.2.2': {
    kind: 'five_year_percentage',
    kindLabel: '5-Year Percentage',
    numeratorLabel: 'Students Qualifying Competitive Exams',
    denominatorLabel: 'Outgoing Graduating Students',
  },
  '5.3.1': {
    kind: 'five_year_count',
    kindLabel: '5-Year Count',
    numeratorLabel: 'Sports & Cultural Awards',
    unit: 'Awards',
  },
  '5.3.2': {
    kind: 'five_year_count',
    kindLabel: '5-Year Count',
    numeratorLabel: 'Sports & Cultural Events',
    unit: 'Events',
  },
  '6.2.2': {
    kind: 'option_checklist',
    kindLabel: 'NAAC Checklist (A–E)',
    numeratorLabel: 'E-Governance Areas Implemented',
    checklistMode: 'checkboxes_auto_grade',
    checklistItems: [
      'Administration',
      'Finance and Accounts',
      'Student Admission and Support',
      'Examination',
    ],
    optionLabels: DEFAULT_NAAC_4_OPTIONS,
  },
  '6.3.2': {
    kind: 'five_year_percentage',
    kindLabel: '5-Year Percentage',
    numeratorLabel: 'Teachers Receiving Financial Support',
    denominatorLabel: 'Total Full-Time Teachers',
  },
  '6.3.3': {
    kind: 'five_year_percentage',
    kindLabel: '5-Year Percentage',
    numeratorLabel: 'Staff Completing FDP / Training',
    denominatorLabel: 'Total Teaching & Non-Teaching Staff',
  },
  '6.5.2': {
    kind: 'option_checklist',
    kindLabel: 'NAAC Checklist (A–E)',
    numeratorLabel: 'Quality Assurance Initiatives',
    checklistMode: 'checkboxes_auto_grade',
    checklistItems: [
      'Regular meetings of IQAC & feedback collection',
      'Collaborative quality initiatives with other institutions',
      'Participation in NIRF / Academic & Administrative Audit',
      'Orientation programme on quality issues for teachers and students',
    ],
    optionLabels: DEFAULT_NAAC_4_OPTIONS,
  },
  '7.1.2': {
    kind: 'option_checklist',
    kindLabel: 'NAAC Checklist (A–E)',
    numeratorLabel: 'Alternate Energy & Conservation Facilities',
    checklistMode: 'checkboxes_auto_grade',
    checklistItems: [
      'Solar energy / Alternate sources of energy',
      'Biogas plant / Wheeling to the Grid',
      'Sensor-based energy conservation & LED bulbs',
      'Water conservation & rainwater harvesting facilities',
    ],
    optionLabels: DEFAULT_NAAC_4_OPTIONS,
  },
  '7.1.3': {
    kind: 'option_checklist',
    kindLabel: 'NAAC Checklist (A–E)',
    numeratorLabel: 'Quality Audits on Environment & Energy',
    checklistMode: 'checkboxes_auto_grade',
    checklistItems: [
      'Green Audit / Environment Audit',
      'Energy Audit',
      'Clean and green campus initiatives',
      'Beyond the campus environmental promotion activities',
    ],
    optionLabels: DEFAULT_NAAC_4_OPTIONS,
  },
};

const KIND_LABELS: Record<QnmInputKind, string> = {
  five_year_percentage: '5-Year Percentage',
  five_year_count: '5-Year Count / Amount',
  latest_year_percentage: 'Latest Year Percentage',
  latest_year_ratio: 'Latest Year Ratio',
  option_checklist: 'Option Checklist (A–E)',
  single_value: 'Single Value (Number / Text)',
};

/**
 * Resolve the exact NAAC input schema for any QnM metric (Framework Master config > explicit NAAC preset > smart fallback)
 */
export const getQnmSchemaForMetric = (
  metricCode: string,
  metricName: string,
  customConfig?: NaacMetricAnswerConfig
): QnmMetricSchema => {
  if (customConfig?.kind) {
    const kind = customConfig.kind;
    const baseDefault = EXPLICIT_QNM_SCHEMAS[metricCode];
    const items = (customConfig.checklistItems || []).map((s) => s.trim()).filter(Boolean);
    return {
      kind,
      kindLabel: KIND_LABELS[kind],
      numeratorLabel:
        customConfig.numeratorLabel?.trim() ||
        (kind === 'single_value'
          ? 'Answer Value'
          : kind === 'option_checklist'
          ? 'Applicable Options'
          : baseDefault?.numeratorLabel || 'Numerator Value'),
      denominatorLabel:
        kind === 'five_year_percentage' ||
        kind === 'latest_year_percentage' ||
        kind === 'latest_year_ratio'
          ? customConfig.denominatorLabel?.trim() ||
            baseDefault?.denominatorLabel ||
            'Total / Denominator'
          : undefined,
      unit: customConfig.unit?.trim() || undefined,
      checklistMode:
        kind === 'option_checklist'
          ? customConfig.checklistMode || 'checkboxes_auto_grade'
          : undefined,
      checklistItems:
        kind === 'option_checklist' && (customConfig.checklistMode || 'checkboxes_auto_grade') === 'checkboxes_auto_grade'
          ? items.length > 0
            ? items
            : baseDefault?.checklistItems || ['Item 1', 'Item 2', 'Item 3', 'Item 4']
          : undefined,
      optionLabels: kind === 'option_checklist' ? DEFAULT_NAAC_4_OPTIONS : undefined,
    };
  }

  if (EXPLICIT_QNM_SCHEMAS[metricCode]) {
    return EXPLICIT_QNM_SCHEMAS[metricCode];
  }

  const lower = (metricName || '').toLowerCase();

  if (lower.includes('ratio')) {
    return {
      kind: 'latest_year_ratio',
      kindLabel: 'Latest Year Ratio',
      numeratorLabel: 'Numerator Count',
      denominatorLabel: 'Denominator Count',
    };
  }

  if (
    lower.includes('e-governance') ||
    lower.includes('feedback') ||
    lower.includes('grievance') ||
    lower.includes('audit') ||
    lower.includes('facilities') ||
    lower.includes('any four') ||
    lower.includes('options')
  ) {
    return {
      kind: 'option_checklist',
      kindLabel: 'NAAC Option (A–E)',
      numeratorLabel: 'Applicable Option',
      checklistMode: 'direct_option',
      optionLabels: DEFAULT_NAAC_4_OPTIONS,
    };
  }

  if (lower.includes('percentage') || lower.includes('%')) {
    if (lower.includes('latest completed academic year') || lower.includes('current year')) {
      return {
        kind: 'latest_year_percentage',
        kindLabel: 'Latest Year Percentage',
        numeratorLabel: 'Numerator Value',
        denominatorLabel: 'Total / Denominator Value',
      };
    }
    return {
      kind: 'five_year_percentage',
      kindLabel: '5-Year Percentage',
      numeratorLabel: 'Numerator Value',
      denominatorLabel: 'Total / Denominator Value',
    };
  }

  return {
    kind: 'five_year_count',
    kindLabel: '5-Year Count',
    numeratorLabel: 'Annual Value',
  };
};

/**
 * Compute NAAC option code (A–E) from number of checked items out of 4
 */
export const computeOptionFromChecklistCount = (
  checkedCount: number
): 'A' | 'B' | 'C' | 'D' | 'E' => {
  if (checkedCount >= 4) return 'A';
  if (checkedCount === 3) return 'B';
  if (checkedCount === 2) return 'C';
  if (checkedCount === 1) return 'D';
  return 'E';
};

/**
 * Compute clean headline summary string & numeric breakdown for a QnM answer
 */
export const computeQnmSummary = (
  schema: QnmMetricSchema,
  yearEntries: QnmYearEntry[],
  selectedChecklistItems: string[],
  selectedOption?: 'A' | 'B' | 'C' | 'D' | 'E'
): {
  display: string;
  hasValue: boolean;
  perYearLabels: { year: string; valueText: string }[];
} => {
  if (schema.kind === 'single_value') {
    const val = (yearEntries[0]?.numerator || '').trim();
    if (!val) {
      return { display: '—', hasValue: false, perYearLabels: [] };
    }
    return {
      display: `${val}${schema.unit ? ` ${schema.unit}` : ''}`,
      hasValue: true,
      perYearLabels: [],
    };
  }

  if (schema.kind === 'option_checklist') {
    const opt =
      schema.checklistMode === 'checkboxes_auto_grade'
        ? computeOptionFromChecklistCount(selectedChecklistItems.length)
        : selectedOption;
    if (!opt) {
      return { display: '—', hasValue: false, perYearLabels: [] };
    }
    const found = (schema.optionLabels || DEFAULT_NAAC_4_OPTIONS).find((o) => o.code === opt);
    return {
      display: `Option ${opt}${found ? ` · ${found.text}` : ''}`,
      hasValue: true,
      perYearLabels: [],
    };
  }

  if (schema.kind === 'latest_year_ratio') {
    const entry = yearEntries[0];
    const num = parseFloat(entry?.numerator || '');
    const den = parseFloat(entry?.denominator || '');
    if (isNaN(num) || isNaN(den) || den <= 0) {
      return { display: '—', hasValue: false, perYearLabels: [] };
    }
    const ratio = (num / den).toFixed(2).replace(/\.00$/, '');
    return {
      display: `${ratio} : 1`,
      hasValue: true,
      perYearLabels: [{ year: entry.year, valueText: `${num} / ${den} (${ratio} : 1)` }],
    };
  }

  if (schema.kind === 'latest_year_percentage') {
    const entry = yearEntries[0];
    const num = parseFloat(entry?.numerator || '');
    const den = parseFloat(entry?.denominator || '');
    if (isNaN(num) || isNaN(den) || den <= 0) {
      return { display: '—', hasValue: false, perYearLabels: [] };
    }
    const pct = ((num / den) * 100).toFixed(2).replace(/\.00$/, '');
    return {
      display: `${pct}%`,
      hasValue: true,
      perYearLabels: [{ year: entry.year, valueText: `${num}/${den} (${pct}%)` }],
    };
  }

  if (schema.kind === 'five_year_percentage') {
    const perYearLabels: { year: string; valueText: string }[] = [];
    const pcts: number[] = [];
    yearEntries.forEach((e) => {
      const num = parseFloat(e.numerator || '');
      const den = parseFloat(e.denominator || '');
      if (!isNaN(num) && !isNaN(den) && den > 0) {
        const pct = (num / den) * 100;
        pcts.push(pct);
        perYearLabels.push({
          year: e.year,
          valueText: `${pct.toFixed(1).replace(/\.0$/, '')}%`,
        });
      } else {
        perYearLabels.push({ year: e.year, valueText: '—' });
      }
    });
    if (pcts.length === 0) {
      return { display: '—', hasValue: false, perYearLabels };
    }
    const avg = pcts.reduce((s, v) => s + v, 0) / pcts.length;
    return {
      display: `${avg.toFixed(2).replace(/\.00$/, '')}% Avg`,
      hasValue: true,
      perYearLabels,
    };
  }

  // five_year_count
  const perYearLabels: { year: string; valueText: string }[] = [];
  const vals: number[] = [];
  yearEntries.forEach((e) => {
    const num = parseFloat(e.numerator || '');
    if (!isNaN(num)) {
      vals.push(num);
      perYearLabels.push({ year: e.year, valueText: `${num}` });
    } else {
      perYearLabels.push({ year: e.year, valueText: '—' });
    }
  });
  if (vals.length === 0) {
    return { display: '—', hasValue: false, perYearLabels };
  }
  const total = vals.reduce((s, v) => s + v, 0);
  const totalStr = Number.isInteger(total) ? `${total}` : total.toFixed(2).replace(/\.00$/, '');
  return {
    display: `${totalStr}${schema.unit ? ` ${schema.unit}` : ''} Total`,
    hasValue: true,
    perYearLabels,
  };
};

export const getStoredQuantitativeResponses = (): NaacQuantitativeResponse[] => {
  try {
    const raw = localStorage.getItem(getScopedKey());
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveAllQuantitativeResponses = (items: NaacQuantitativeResponse[]): void => {
  try {
    localStorage.setItem(getScopedKey(), JSON.stringify(items));
  } catch (err) {
    console.warn('Could not save quantitative responses to localStorage', err);
  }
  window.dispatchEvent(new Event('naac-quantitative-updated'));
  window.dispatchEvent(new Event('storage'));
};

export const getQuantitativeResponsesForCycle = (cycleId: string): NaacQuantitativeResponse[] => {
  return getStoredQuantitativeResponses().filter((r) => r.cycleId === cycleId);
};

/**
 * Build the default Form Builder fields for any metric (uses Framework Master custom fields if configured,
 * otherwise generates clean NAAC-accurate starter fields from the official preset).
 */
export const getFormFieldsForMetric = (
  metricType: 'QnM' | 'QlM',
  metricCode: string,
  metricName: string,
  answerConfig?: NaacMetricAnswerConfig
): MetricFormField[] => {
  if (Array.isArray(answerConfig?.fields)) {
    return answerConfig.fields;
  }

  if (metricType === 'QlM') {
    return [
      {
        id: 'fld-qlm-main',
        type: 'rich_text',
        label: 'Qualitative Response',
        required: true,
        wordLimit: answerConfig?.wordLimit ?? getWordLimitForMetric(metricCode),
      },
    ];
  }

  const schema = getQnmSchemaForMetric(metricCode, metricName, answerConfig);

  if (schema.kind === 'five_year_percentage') {
    return [
      {
        id: 'fld-year-pct',
        type: 'year_table',
        label: 'Year-wise Data',
        required: true,
        columns: [
          { id: 'col-num', label: schema.numeratorLabel, valueType: 'number' },
          {
            id: 'col-den',
            label: schema.denominatorLabel || 'Total',
            valueType: 'number',
          },
        ],
      },
    ];
  }

  if (schema.kind === 'five_year_count') {
    return [
      {
        id: 'fld-year-cnt',
        type: 'year_table',
        label: 'Year-wise Data',
        required: true,
        columns: [
          {
            id: 'col-val',
            label: schema.numeratorLabel,
            valueType: 'number',
            unit: schema.unit,
          },
        ],
      },
    ];
  }

  if (schema.kind === 'latest_year_percentage' || schema.kind === 'latest_year_ratio') {
    return [
      {
        id: 'fld-num',
        type: 'number',
        label: schema.numeratorLabel,
        required: true,
      },
      {
        id: 'fld-den',
        type: 'number',
        label: schema.denominatorLabel || 'Total',
        required: true,
      },
    ];
  }

  if (schema.kind === 'option_checklist') {
    if (schema.checklistMode === 'checkboxes_auto_grade' && schema.checklistItems?.length) {
      return [
        {
          id: 'fld-multi',
          type: 'multiple_choice',
          label: schema.numeratorLabel || 'Select all applicable',
          required: true,
          options: [...schema.checklistItems],
        },
      ];
    }
    return [
      {
        id: 'fld-single',
        type: 'single_choice',
        label: schema.numeratorLabel || 'Select applicable option',
        required: true,
        options: (schema.optionLabels || DEFAULT_NAAC_4_OPTIONS).map(
          (o) => `${o.code}. ${o.text}`
        ),
      },
    ];
  }

  // single_value
  return [
    {
      id: 'fld-val',
      type: 'short_text',
      label: schema.numeratorLabel || 'Answer Value',
      required: true,
      placeholder: schema.unit ? `Enter value (${schema.unit})` : 'Enter value...',
    },
  ];
};

/**
 * Evaluate whether dynamic Form Builder values have any filled data and produce a concise headline summary
 */
export const summarizeCustomFieldValues = (
  fields: MetricFormField[],
  values: Record<string, MetricFormFieldValue>
): { hasAnyInput: boolean; canSubmit: boolean; display: string } => {
  let hasAnyInput = false;
  let allRequiredFilled = true;
  const snippets: string[] = [];

  for (const field of fields) {
    const val = values[field.id];
    let filled = false;

    if (field.type === 'multiple_choice') {
      const arr = Array.isArray(val) ? val : [];
      filled = arr.length > 0;
      if (filled) {
        snippets.push(`${arr.length} selected`);
      }
    } else if (field.type === 'year_table') {
      const table = (val && typeof val === 'object' && !Array.isArray(val)
        ? val
        : {}) as Record<string, Record<string, string>>;
      const cols = field.columns || [];
      let nonEmptyCells = 0;
      let firstColSum = 0;
      let firstColNums = 0;
      Object.values(table).forEach((row) => {
        cols.forEach((c, idx) => {
          const cell = (row?.[c.id] || '').trim();
          if (cell) {
            nonEmptyCells++;
            if (idx === 0 && c.valueType === 'number') {
              const parsed = parseFloat(cell);
              if (!isNaN(parsed)) {
                firstColSum += parsed;
                firstColNums++;
              }
            }
          }
        });
      });
      filled = nonEmptyCells > 0;
      if (filled && firstColNums > 0 && cols.length === 1) {
        const sumStr = Number.isInteger(firstColSum)
          ? `${firstColSum}`
          : firstColSum.toFixed(2).replace(/\.00$/, '');
        snippets.push(`${sumStr}${cols[0].unit ? ` ${cols[0].unit}` : ''} Total`);
      } else if (filled) {
        snippets.push(`${field.label} filled`);
      }
    } else if (field.type === 'rich_text') {
      const html = typeof val === 'string' ? val : '';
      const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      filled = plain.length > 0;
      if (filled) {
        const wc = plain.split(/\s+/).filter(Boolean).length;
        snippets.push(`${wc} words`);
      }
    } else {
      const str = typeof val === 'string' ? val.trim() : '';
      filled = str.length > 0;
      if (filled) {
        snippets.push(
          field.type === 'number' && field.unit ? `${str} ${field.unit}` : str
        );
      }
    }

    if (filled) hasAnyInput = true;
    if (field.required && !filled) allRequiredFilled = false;
  }

  return {
    hasAnyInput,
    canSubmit: hasAnyInput && allRequiredFilled,
    display: snippets[0] || (hasAnyInput ? 'Answered' : '—'),
  };
};

/**
 * Save a QnM Answer as Draft (does not enter Approval Flow until submitted)
 */
export const saveQuantitativeDraft = (payload: {
  cycleId: string;
  metricCode: string;
  criterionCode: string;
  keyIndicatorCode: string;
  inputKind: QnmInputKind;
  yearEntries: QnmYearEntry[];
  selectedChecklistItems: string[];
  selectedOption?: 'A' | 'B' | 'C' | 'D' | 'E';
  computedDisplay: string;
  customFieldValues?: Record<string, MetricFormFieldValue>;
  remarks?: string;
  editorName: string;
  editorRole: string;
}): NaacQuantitativeResponse => {
  const all = getStoredQuantitativeResponses();
  const id = makeQuantitativeResponseId(payload.cycleId, payload.metricCode);
  const existingIdx = all.findIndex((r) => r.id === id);
  const now = new Date().toISOString();
  const prev = existingIdx >= 0 ? all[existingIdx] : undefined;

  const nextResponse: NaacQuantitativeResponse = {
    id,
    cycleId: payload.cycleId,
    metricCode: payload.metricCode,
    criterionCode: payload.criterionCode,
    keyIndicatorCode: payload.keyIndicatorCode,
    inputKind: payload.inputKind,
    yearEntries: payload.yearEntries,
    selectedChecklistItems: payload.selectedChecklistItems,
    selectedOption: payload.selectedOption,
    computedDisplay: payload.computedDisplay,
    customFieldValues: payload.customFieldValues,
    remarks: payload.remarks?.trim() || undefined,
    status: 'draft',
    workflowId: prev?.workflowId,
    currentStepIndex: 0,
    rejectedAtStepIndex: undefined,
    feedbackReason: prev?.status === 'changes_requested' ? prev.feedbackReason : undefined,
    authorName: prev?.authorName || payload.editorName,
    authorRole: prev?.authorRole || payload.editorRole,
    lastEditedBy: payload.editorName,
    lastEditedAt: now,
    submittedBy: prev?.submittedBy,
    submittedAt: prev?.submittedAt,
    approvedBy: undefined,
    approvedAt: undefined,
    version: prev?.version || 1,
    approvalHistory: prev?.approvalHistory || [],
  };

  if (existingIdx >= 0) {
    all[existingIdx] = nextResponse;
  } else {
    all.push(nextResponse);
  }
  saveAllQuantitativeResponses(all);
  return nextResponse;
};

/**
 * Save & send a QnM Answer into Step 1 of the independent Approval Flow
 */
export const submitQuantitativeAnswerForApproval = (payload: {
  cycleId: string;
  metricCode: string;
  criterionCode: string;
  keyIndicatorCode: string;
  inputKind: QnmInputKind;
  yearEntries: QnmYearEntry[];
  selectedChecklistItems: string[];
  selectedOption?: 'A' | 'B' | 'C' | 'D' | 'E';
  computedDisplay: string;
  customFieldValues?: Record<string, MetricFormFieldValue>;
  remarks?: string;
  submittedBy: string;
  submittedRole: string;
  workflowId?: string;
  autoApprove?: boolean;
}): NaacQuantitativeResponse => {
  const all = getStoredQuantitativeResponses();
  const id = makeQuantitativeResponseId(payload.cycleId, payload.metricCode);
  const existingIdx = all.findIndex((r) => r.id === id);
  const now = new Date().toISOString();
  const prev = existingIdx >= 0 ? all[existingIdx] : undefined;
  const isResubmission = prev?.status === 'changes_requested';
  const nextVersion = isResubmission ? (prev?.version || 1) + 1 : prev?.version || 1;

  const historyEntry: QuantitativeApprovalHistoryEntry = {
    stepNumber: 1,
    roleLabel: isResubmission ? 'Author Resubmission' : 'Answer Submission',
    actedBy: payload.submittedBy,
    actedAt: now,
    action: isResubmission ? 'resubmitted' : 'submitted',
    note: `Submitted QnM answer (${payload.computedDisplay}) for approval`,
  };

  const nextResponse: NaacQuantitativeResponse = {
    id,
    cycleId: payload.cycleId,
    metricCode: payload.metricCode,
    criterionCode: payload.criterionCode,
    keyIndicatorCode: payload.keyIndicatorCode,
    inputKind: payload.inputKind,
    yearEntries: payload.yearEntries,
    selectedChecklistItems: payload.selectedChecklistItems,
    selectedOption: payload.selectedOption,
    computedDisplay: payload.computedDisplay,
    customFieldValues: payload.customFieldValues,
    remarks: payload.remarks?.trim() || undefined,
    status: payload.autoApprove ? 'approved' : 'in_review',
    workflowId: payload.workflowId,
    currentStepIndex: 0,
    rejectedAtStepIndex: undefined,
    feedbackReason: undefined,
    authorName: prev?.authorName || payload.submittedBy,
    authorRole: prev?.authorRole || payload.submittedRole,
    lastEditedBy: payload.submittedBy,
    lastEditedAt: now,
    submittedBy: payload.submittedBy,
    submittedAt: now,
    approvedBy: payload.autoApprove ? payload.submittedBy : undefined,
    approvedAt: payload.autoApprove ? now : undefined,
    version: nextVersion,
    approvalHistory: [...(prev?.approvalHistory || []), historyEntry],
  };

  if (existingIdx >= 0) {
    all[existingIdx] = nextResponse;
  } else {
    all.push(nextResponse);
  }
  saveAllQuantitativeResponses(all);
  return nextResponse;
};

/**
 * Advance a QnM Answer by 1 workflow stage (completely independent of supporting documents)
 */
export const advanceQuantitativeAnswerStep = (
  cycleId: string,
  metricCode: string,
  totalSteps: number,
  currentStepIndex: number,
  roleLabel: string,
  approverName: string,
  workflowId?: string,
  note?: string
): { isNowFinalApproved: boolean; nextStepIndex: number } => {
  const all = getStoredQuantitativeResponses();
  const id = makeQuantitativeResponseId(cycleId, metricCode);
  const idx = all.findIndex((r) => r.id === id);
  const nextStepIndex = currentStepIndex + 1;
  const isNowFinalApproved = nextStepIndex >= Math.max(1, totalSteps);
  const now = new Date().toISOString();

  if (idx < 0) return { isNowFinalApproved: false, nextStepIndex };

  const target = all[idx];
  target.workflowId = workflowId || target.workflowId;
  target.currentStepIndex = nextStepIndex;
  target.rejectedAtStepIndex = undefined;
  target.feedbackReason = undefined;
  if (isNowFinalApproved) {
    target.status = 'approved';
    target.approvedBy = approverName;
    target.approvedAt = now;
  } else {
    target.status = 'in_review';
  }
  target.approvalHistory = [
    ...(target.approvalHistory || []),
    {
      stepNumber: currentStepIndex + 1,
      roleLabel,
      actedBy: approverName,
      actedAt: now,
      action: 'approved',
      note: note?.trim() || 'Approved QnM answer',
    },
  ];

  all[idx] = target;
  saveAllQuantitativeResponses(all);
  return { isNowFinalApproved, nextStepIndex };
};

/**
 * Reject / request changes on a QnM Answer (completely independent of supporting documents)
 */
export const rejectQuantitativeAnswerStep = (
  cycleId: string,
  metricCode: string,
  currentStepIndex: number,
  roleLabel: string,
  reviewerName: string,
  workflowId?: string,
  reason: string = 'Changes requested by reviewer'
): void => {
  const all = getStoredQuantitativeResponses();
  const id = makeQuantitativeResponseId(cycleId, metricCode);
  const idx = all.findIndex((r) => r.id === id);
  if (idx < 0) return;

  const now = new Date().toISOString();
  const target = all[idx];
  const cleanReason = reason.trim() || 'Changes requested by reviewer';

  target.workflowId = workflowId || target.workflowId;
  target.currentStepIndex = currentStepIndex;
  target.rejectedAtStepIndex = currentStepIndex;
  target.status = 'changes_requested';
  target.feedbackReason = cleanReason;
  target.approvalHistory = [
    ...(target.approvalHistory || []),
    {
      stepNumber: currentStepIndex + 1,
      roleLabel,
      actedBy: reviewerName,
      actedAt: now,
      action: 'rejected',
      note: cleanReason,
    },
  ];

  all[idx] = target;
  saveAllQuantitativeResponses(all);
};

/**
 * Reopen an approved QnM answer back for editing
 */
export const reopenQuantitativeAnswerToDraft = (
  cycleId: string,
  metricCode: string,
  editorName: string
): void => {
  const all = getStoredQuantitativeResponses();
  const id = makeQuantitativeResponseId(cycleId, metricCode);
  const idx = all.findIndex((r) => r.id === id);
  if (idx < 0) return;

  const now = new Date().toISOString();
  const target = all[idx];
  target.status = 'draft';
  target.currentStepIndex = 0;
  target.rejectedAtStepIndex = undefined;
  target.lastEditedBy = editorName;
  target.lastEditedAt = now;
  target.approvalHistory = [
    ...(target.approvalHistory || []),
    {
      stepNumber: 1,
      roleLabel: 'Reopened for Editing',
      actedBy: editorName,
      actedAt: now,
      action: 'reopened',
      note: 'Reopened QnM answer for editing',
    },
  ];

  all[idx] = target;
  saveAllQuantitativeResponses(all);
};

export const resetQuantitativeDemoData = (): void => {
  const all = getStoredQuantitativeResponses();
  if (all.length === 0) return;
  const reset = all.map((r) => ({
    ...r,
    status: 'draft' as QuantitativeApprovalStatus,
    currentStepIndex: 0,
    rejectedAtStepIndex: undefined,
    feedbackReason: undefined,
    approvedBy: undefined,
    approvedAt: undefined,
    approvalHistory: [],
  }));
  saveAllQuantitativeResponses(reset);
};
