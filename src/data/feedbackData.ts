import { getStoredInstitutionMode } from './institutionHierarchyData';

export type FeedbackStakeholderType =
  | 'student_on_teacher'
  | 'sss'
  | 'teacher'
  | 'alumni'
  | 'employer'
  | 'custom';

export type FeedbackQuestionType =
  | 'rating_5'
  | 'single_choice'
  | 'multiple_choice'
  | 'short_text'
  | 'paragraph';

export interface RatingScalePoint {
  value: number;
  label: string;
}

export interface FeedbackQuestion {
  id: string;
  label: string;
  /** Optional section / category heading (e.g. 'Attitude Towards Students', 'Teaching Methodology') */
  section?: string;
  type: FeedbackQuestionType;
  required: boolean;
  options?: string[];
  /** Custom rating scale points (default 5-point Excellent..Needs Improvement; supports 3–7+ points & custom labels) */
  scaleOptions?: RatingScalePoint[];
  placeholder?: string;
}

export interface FeedbackForm {
  id: string;
  title: string;
  /** Short label displayed in the left sidebar menu */
  menuLabel?: string;
  description: string;
  stakeholderType: FeedbackStakeholderType;
  academicYear: string;
  term: 'Odd Semester' | 'Even Semester' | 'Annual';
  isTeacherMapped: boolean;
  /** Optional custom label for the mapped target (e.g. 'Teacher', 'Subject', 'Hostel', 'Lab') */
  mappingTargetLabel?: string;
  isAnonymous: boolean;
  status: 'active' | 'draft' | 'closed';
  /** Per-academic-year open/closed status (e.g. { '2026-27': 'active', '2025-26': 'closed' }) */
  yearStatuses?: Record<string, 'active' | 'closed'>;
  coordinatorId?: string;
  coordinatorName?: string;
  questions: FeedbackQuestion[];
  createdAt: string;
  updatedAt: string;
}

export const getFormStatusForYear = (
  form: FeedbackForm,
  academicYear: string
): 'active' | 'closed' => {
  if (form.yearStatuses && form.yearStatuses[academicYear]) {
    return form.yearStatuses[academicYear];
  }
  if (academicYear === '2026-27') {
    return form.status === 'closed' ? 'closed' : 'active';
  }
  return 'closed';
};

export type CourseSessionType = 'Theory' | 'Practical';

export interface TeacherCourseMapping {
  id: string;
  /** Optional formId scope; omitted rows belong to Student on Teacher */
  formId?: string;
  academicYear: string;
  program: string;
  /** Class / Year (e.g. 'First Year', 'Second Year', 'Third Year') */
  semester: string;
  /** Division (e.g. 'Div A', 'Div B') */
  division?: string;
  /** Theory or Practical */
  sessionType?: CourseSessionType;
  /** Optional / Elective subject (students can skip if not enrolled) */
  isOptional?: boolean;
  subjectCode?: string;
  subjectName: string;
  teacherName: string;
  department?: string;
}

export interface FeedbackSubmission {
  id: string;
  formId: string;
  academicYear: string;
  term?: 'Odd Semester' | 'Even Semester' | 'Annual';
  /** Populated for student_on_teacher */
  program?: string;
  semester?: string;
  division?: string;
  sessionType?: CourseSessionType;
  mappingId?: string;
  subjectCode?: string;
  subjectName?: string;
  teacherName?: string;
  /** Optional respondent details for general/named forms */
  respondentId?: string;
  respondentName?: string;
  respondentOrg?: string;
  isAnonymous: boolean;
  answers: Record<string, string | string[] | number>;
  submittedAt: string;
}

export const STAKEHOLDER_META: Record<
  FeedbackStakeholderType,
  { label: string; shortLabel: string; defaultTitle: string; defaultMapped: boolean }
> = {
  student_on_teacher: {
    label: 'Student on Teacher',
    shortLabel: 'Student on Teacher',
    defaultTitle: 'Student Feedback on Teaching & Faculty',
    defaultMapped: true,
  },
  sss: {
    label: 'SSS (Student Satisfaction Survey)',
    shortLabel: 'SSS',
    defaultTitle: 'Student Satisfaction Survey (SSS)',
    defaultMapped: false,
  },
  teacher: {
    label: 'Teacher Feedback',
    shortLabel: 'Teacher Feedback',
    defaultTitle: 'Teacher Feedback on Curriculum & Infrastructure',
    defaultMapped: false,
  },
  alumni: {
    label: 'Alumni Feedback',
    shortLabel: 'Alumni Feedback',
    defaultTitle: 'Alumni Feedback on Curriculum & Preparedness',
    defaultMapped: false,
  },
  employer: {
    label: 'Employer Feedback',
    shortLabel: 'Employer Feedback',
    defaultTitle: 'Employer Feedback on Graduate Readiness',
    defaultMapped: false,
  },
  custom: {
    label: 'Custom Feedback',
    shortLabel: 'Custom',
    defaultTitle: 'Custom Institutional Feedback',
    defaultMapped: false,
  },
};

export const RATING_5_LABELS: { value: number; short: string; label: string }[] = [
  { value: 5, short: '5', label: 'Excellent' },
  { value: 4, short: '4', label: 'Very Good' },
  { value: 3, short: '3', label: 'Good' },
  { value: 2, short: '2', label: 'Fair' },
  { value: 1, short: '1', label: 'Needs Improvement' },
];

const QUALITY_LABELS_BY_COUNT: Record<number, string[]> = {
  3: ['Good', 'Average', 'Poor'],
  4: ['Excellent', 'Good', 'Fair', 'Poor'],
  5: ['Excellent', 'Very Good', 'Good', 'Fair', 'Needs Improvement'],
  6: ['Outstanding', 'Excellent', 'Very Good', 'Good', 'Fair', 'Poor'],
  7: ['Exceptional', 'Outstanding', 'Very Good', 'Good', 'Average', 'Fair', 'Poor'],
};

const AGREEMENT_LABELS_BY_COUNT: Record<number, string[]> = {
  3: ['Agree', 'Neutral', 'Disagree'],
  4: ['Strongly Agree', 'Agree', 'Disagree', 'Strongly Disagree'],
  5: ['Strongly Agree', 'Agree', 'Neutral', 'Disagree', 'Strongly Disagree'],
  6: ['Strongly Agree', 'Agree', 'Somewhat Agree', 'Somewhat Disagree', 'Disagree', 'Strongly Disagree'],
  7: ['Strongly Agree', 'Agree', 'Somewhat Agree', 'Neutral', 'Somewhat Disagree', 'Disagree', 'Strongly Disagree'],
};

export const buildRatingScale = (
  count: number,
  preset: 'quality' | 'agreement' = 'quality'
): RatingScalePoint[] => {
  const safeCount = Math.min(10, Math.max(2, count));
  const lookup = preset === 'agreement' ? AGREEMENT_LABELS_BY_COUNT : QUALITY_LABELS_BY_COUNT;
  const labels = lookup[safeCount];
  return Array.from({ length: safeCount }, (_, idx) => {
    const value = safeCount - idx;
    return {
      value,
      label: labels?.[idx] || `Level ${value}`,
    };
  });
};

export const getQuestionRatingScale = (question: FeedbackQuestion): RatingScalePoint[] => {
  if (question.scaleOptions && question.scaleOptions.length >= 2) {
    return question.scaleOptions;
  }
  return RATING_5_LABELS.map((r) => ({ value: r.value, label: r.label }));
};

export const DEFAULT_STUDENT_ON_TEACHER_QUESTIONS: FeedbackQuestion[] = [
  {
    id: 'q-sot-1',
    section: 'Subject Knowledge & Teaching Delivery',
    label: 'Depth of subject knowledge and preparedness for class',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-sot-2',
    section: 'Subject Knowledge & Teaching Delivery',
    label: 'Clarity of explanation and ability to simplify complex concepts',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-sot-3',
    section: 'Subject Knowledge & Teaching Delivery',
    label: 'Use of practical examples, ICT tools, and teaching aids',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-sot-4',
    section: 'Attitude Towards Students & Evaluation',
    label: 'Punctuality, regularity, and effective use of lecture time',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-sot-5',
    section: 'Attitude Towards Students & Evaluation',
    label: 'Encouragement of classroom discussion and doubt resolution',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-sot-6',
    section: 'Attitude Towards Students & Evaluation',
    label: 'Timely syllabus coverage and fair internal evaluation',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-sot-7',
    label: 'Suggestions or comments for the faculty member (Optional)',
    type: 'paragraph',
    required: false,
    placeholder: 'Share what worked well or what could be improved...',
  },
];

export const DEFAULT_SSS_QUESTIONS: FeedbackQuestion[] = [
  {
    id: 'q-sss-1',
    label: 'How much of the syllabus was covered in class?',
    type: 'single_choice',
    required: true,
    options: ['85 to 100%', '70 to 84%', '55 to 69%', '30 to 54%', 'Below 30%'],
  },
  {
    id: 'q-sss-2',
    label: 'Fairness of the internal evaluation process by teachers',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-sss-3',
    label: 'Institute takes active interest in promoting internships, student exchanges, and field visits',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-sss-4',
    label: 'The teaching and mentoring process facilitates cognitive, social, and emotional growth',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-sss-5',
    label: 'Overall quality of teaching-learning experience in your institution',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-sss-6',
    label: 'Give observations / suggestions to improve overall teaching-learning experience',
    type: 'paragraph',
    required: false,
    placeholder: 'Your suggestions for improving academics and campus experience...',
  },
];

export const DEFAULT_TEACHER_QUESTIONS: FeedbackQuestion[] = [
  {
    id: 'q-tch-1',
    label: 'Relevance and updating of curriculum to current academic and industry standards',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-tch-2',
    label: 'Adequacy of classrooms, laboratories, and ICT-enabled teaching infrastructure',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-tch-3',
    label: 'Availability of library books, e-journals, and research facilities',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-tch-4',
    label: 'Academic freedom and institutional support for FDP, workshops, and research',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-tch-5',
    label: 'Suggestions for curriculum enrichment or infrastructure improvement',
    type: 'paragraph',
    required: false,
    placeholder: 'Share recommendations for labs, curriculum, or facilities...',
  },
];

export const DEFAULT_ALUMNI_QUESTIONS: FeedbackQuestion[] = [
  {
    id: 'q-alu-1',
    label: 'Relevance of the curriculum to your current career or higher studies',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-alu-2',
    label: 'Effectiveness of placement support, career guidance, and skill workshops',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-alu-3',
    label: 'Quality of faculty mentorship and campus learning environment',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-alu-4',
    label: 'Suggestions for new courses, industry skills, or curriculum updates',
    type: 'paragraph',
    required: false,
    placeholder: 'What topics or skills should the college emphasize for current students?',
  },
];

export const DEFAULT_EMPLOYER_QUESTIONS: FeedbackQuestion[] = [
  {
    id: 'q-emp-1',
    label: 'Technical knowledge and domain competence of our graduates',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-emp-2',
    label: 'Communication skills, teamwork, and professional ethics',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-emp-3',
    label: 'Ability to learn new technologies and solve practical workplace problems',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-emp-4',
    label: 'Alignment of college curriculum with current industry expectations',
    type: 'rating_5',
    required: true,
  },
  {
    id: 'q-emp-5',
    label: 'Suggestions on emerging skills or syllabus additions for future cohorts',
    type: 'paragraph',
    required: false,
    placeholder: 'Share industry skill recommendations...',
  },
];

export const getDefaultQuestionsForStakeholder = (
  type: FeedbackStakeholderType
): FeedbackQuestion[] => {
  const clone = (list: FeedbackQuestion[]) =>
    list.map((q) => ({
      ...q,
      id: `${q.id}-${Date.now().toString(36).slice(-3)}`,
      options: q.options ? [...q.options] : undefined,
    }));
  switch (type) {
    case 'student_on_teacher':
      return clone(DEFAULT_STUDENT_ON_TEACHER_QUESTIONS);
    case 'sss':
      return clone(DEFAULT_SSS_QUESTIONS);
    case 'teacher':
      return clone(DEFAULT_TEACHER_QUESTIONS);
    case 'alumni':
      return clone(DEFAULT_ALUMNI_QUESTIONS);
    case 'employer':
      return clone(DEFAULT_EMPLOYER_QUESTIONS);
    default:
      return [
        createNewFeedbackQuestion('rating_5'),
        createNewFeedbackQuestion('paragraph'),
      ];
  }
};

const DEFAULT_FORMS: FeedbackForm[] = [
  {
    id: 'fb-form-sot-2026',
    title: 'Student Feedback on Teaching & Faculty',
    menuLabel: 'Student on Teacher',
    description:
      'Students evaluate each faculty member mapped to their Program and Semester across teaching effectiveness, subject clarity, and classroom engagement.',
    stakeholderType: 'student_on_teacher',
    academicYear: '2026-27',
    term: 'Odd Semester',
    isTeacherMapped: true,
    mappingTargetLabel: 'Teacher',
    isAnonymous: true,
    status: 'active',
    coordinatorName: 'Dr. Rajesh Sharma',
    questions: DEFAULT_STUDENT_ON_TEACHER_QUESTIONS,
    createdAt: '2026-08-10',
    updatedAt: '2026-09-01',
  },
  {
    id: 'fb-form-sss-2026',
    title: 'Student Satisfaction Survey (SSS)',
    menuLabel: 'SSS',
    description:
      'Institution-wide NAAC Metric 2.7.1 Student Satisfaction Survey on overall teaching-learning and evaluation quality.',
    stakeholderType: 'sss',
    academicYear: '2026-27',
    term: 'Annual',
    isTeacherMapped: false,
    isAnonymous: true,
    status: 'active',
    coordinatorName: 'Prof. Sneha Kulkarni',
    questions: DEFAULT_SSS_QUESTIONS,
    createdAt: '2026-08-12',
    updatedAt: '2026-09-02',
  },
  {
    id: 'fb-form-teacher-2026',
    title: 'Teacher Feedback on Curriculum & Infrastructure',
    menuLabel: 'Teacher Feedback',
    description:
      'Faculty feedback on syllabus relevance, classrooms, laboratories, ICT tools, and academic support.',
    stakeholderType: 'teacher',
    academicYear: '2026-27',
    term: 'Annual',
    isTeacherMapped: false,
    isAnonymous: true,
    status: 'active',
    coordinatorName: 'Dr. Meera Joshi',
    questions: DEFAULT_TEACHER_QUESTIONS,
    createdAt: '2026-08-15',
    updatedAt: '2026-09-02',
  },
  {
    id: 'fb-form-alumni-2026',
    title: 'Alumni Feedback on Curriculum & Preparedness',
    menuLabel: 'Alumni Feedback',
    description:
      'Collect alumni perspectives on curriculum relevance, skill development, and career readiness.',
    stakeholderType: 'alumni',
    academicYear: '2026-27',
    term: 'Annual',
    isTeacherMapped: false,
    isAnonymous: false,
    status: 'active',
    coordinatorName: 'Prof. Amit Deshmukh',
    questions: DEFAULT_ALUMNI_QUESTIONS,
    createdAt: '2026-08-18',
    updatedAt: '2026-09-02',
  },
  {
    id: 'fb-form-employer-2026',
    title: 'Employer Feedback on Graduate Readiness',
    menuLabel: 'Employer Feedback',
    description:
      'Recruiter and industry employer evaluation of graduate skills, ethics, and syllabus alignment.',
    stakeholderType: 'employer',
    academicYear: '2026-27',
    term: 'Annual',
    isTeacherMapped: false,
    isAnonymous: false,
    status: 'active',
    coordinatorName: 'Prof. Vikram Patil',
    questions: DEFAULT_EMPLOYER_QUESTIONS,
    createdAt: '2026-08-20',
    updatedAt: '2026-09-02',
  },
];

const DEFAULT_MAPPINGS: TeacherCourseMapping[] = [
  {
    id: 'map-1',
    academicYear: '2026-27',
    program: 'B.Sc. Computer Science',
    semester: 'Second Year',
    division: 'Div A',
    sessionType: 'Theory',
    subjectCode: 'CS301',
    subjectName: 'Data Structures & Algorithms',
    teacherName: 'Dr. Rajesh Sharma',
    department: 'Computer Science',
  },
  {
    id: 'map-2',
    academicYear: '2026-27',
    program: 'B.Sc. Computer Science',
    semester: 'Second Year',
    division: 'Div A',
    sessionType: 'Practical',
    subjectCode: 'CS301P',
    subjectName: 'Data Structures Lab',
    teacherName: 'Prof. Sneha Kulkarni',
    department: 'Computer Science',
  },
  {
    id: 'map-3',
    academicYear: '2026-27',
    program: 'B.Sc. Computer Science',
    semester: 'Second Year',
    division: 'Div A',
    sessionType: 'Theory',
    subjectCode: 'CS302',
    subjectName: 'Database Management Systems',
    teacherName: 'Prof. Sneha Kulkarni',
    department: 'Computer Science',
  },
  {
    id: 'map-3b',
    academicYear: '2026-27',
    program: 'B.Sc. Computer Science',
    semester: 'Second Year',
    division: 'Div A',
    sessionType: 'Theory',
    isOptional: true,
    subjectCode: 'CS305E',
    subjectName: 'Web Design & UX (Elective)',
    teacherName: 'Prof. Amit Deshmukh',
    department: 'Computer Science',
  },
  {
    id: 'map-4',
    academicYear: '2026-27',
    program: 'B.Sc. Computer Science',
    semester: 'Second Year',
    division: 'Div B',
    sessionType: 'Theory',
    subjectCode: 'CS303',
    subjectName: 'Computer Networks',
    teacherName: 'Prof. Amit Deshmukh',
    department: 'Computer Science',
  },
  {
    id: 'map-5',
    academicYear: '2026-27',
    program: 'B.Sc. Computer Science',
    semester: 'Third Year',
    division: 'Div A',
    sessionType: 'Theory',
    subjectCode: 'CS501',
    subjectName: 'Machine Learning Fundamentals',
    teacherName: 'Dr. Rajesh Sharma',
    department: 'Computer Science',
  },
  {
    id: 'map-6',
    academicYear: '2026-27',
    program: 'B.Sc. Computer Science',
    semester: 'Third Year',
    division: 'Div A',
    sessionType: 'Practical',
    subjectCode: 'CS502P',
    subjectName: 'Software Engineering Lab',
    teacherName: 'Dr. Priya Nair',
    department: 'Computer Science',
  },
  {
    id: 'map-7',
    academicYear: '2026-27',
    program: 'B.Com.',
    semester: 'Second Year',
    division: 'Div A',
    sessionType: 'Theory',
    subjectCode: 'CM301',
    subjectName: 'Corporate Accounting',
    teacherName: 'Dr. Meera Joshi',
    department: 'Commerce',
  },
  {
    id: 'map-8',
    academicYear: '2026-27',
    program: 'B.A. Economics',
    semester: 'Third Year',
    division: 'Div A',
    sessionType: 'Theory',
    subjectCode: 'EC301',
    subjectName: 'Macroeconomics',
    teacherName: 'Dr. Ananya Rao',
    department: 'Economics',
  },
];

const DEFAULT_SUBMISSIONS: FeedbackSubmission[] = [
  // Student on Teacher responses
  {
    id: 'sub-1',
    formId: 'fb-form-sot-2026',
    academicYear: '2026-27',
    program: 'B.Sc. Computer Science',
    semester: 'Semester 3',
    mappingId: 'map-1',
    subjectCode: 'CS301',
    subjectName: 'Data Structures & Algorithms',
    teacherName: 'Dr. Rajesh Sharma',
    isAnonymous: true,
    answers: {
      'q-sot-1': 5,
      'q-sot-2': 5,
      'q-sot-3': 5,
      'q-sot-4': 4,
      'q-sot-5': 5,
      'q-sot-6': 5,
      'q-sot-7': 'Live coding walkthroughs for trees and graphs made difficult topics very easy to grasp.',
    },
    submittedAt: '2026-10-14T10:15:00.000Z',
  },
  {
    id: 'sub-2',
    formId: 'fb-form-sot-2026',
    academicYear: '2026-27',
    program: 'B.Sc. Computer Science',
    semester: 'Semester 3',
    mappingId: 'map-1',
    subjectCode: 'CS301',
    subjectName: 'Data Structures & Algorithms',
    teacherName: 'Dr. Rajesh Sharma',
    isAnonymous: true,
    answers: {
      'q-sot-1': 5,
      'q-sot-2': 4,
      'q-sot-3': 5,
      'q-sot-4': 5,
      'q-sot-5': 4,
      'q-sot-6': 4,
      'q-sot-7': 'More practice problems before internal exams would be helpful.',
    },
    submittedAt: '2026-10-14T11:30:00.000Z',
  },
  {
    id: 'sub-4',
    formId: 'fb-form-sot-2026',
    academicYear: '2026-27',
    program: 'B.Sc. Computer Science',
    semester: 'Semester 3',
    mappingId: 'map-2',
    subjectCode: 'CS302',
    subjectName: 'Database Management Systems',
    teacherName: 'Prof. Sneha Kulkarni',
    isAnonymous: true,
    answers: {
      'q-sot-1': 5,
      'q-sot-2': 4,
      'q-sot-3': 5,
      'q-sot-4': 4,
      'q-sot-5': 5,
      'q-sot-6': 4,
      'q-sot-7': 'SQL lab assignments are well structured and directly connected to theory lectures.',
    },
    submittedAt: '2026-10-14T10:20:00.000Z',
  },
  {
    id: 'sub-6',
    formId: 'fb-form-sot-2026',
    academicYear: '2026-27',
    program: 'B.Sc. Computer Science',
    semester: 'Semester 3',
    mappingId: 'map-3',
    subjectCode: 'CS303',
    subjectName: 'Computer Networks',
    teacherName: 'Prof. Amit Deshmukh',
    isAnonymous: true,
    answers: {
      'q-sot-1': 4,
      'q-sot-2': 3,
      'q-sot-3': 4,
      'q-sot-4': 3,
      'q-sot-5': 3,
      'q-sot-6': 4,
      'q-sot-7': 'Packet Tracer demos in class would help visualize routing protocols better.',
    },
    submittedAt: '2026-10-14T10:25:00.000Z',
  },
  {
    id: 'sub-8',
    formId: 'fb-form-sot-2026',
    academicYear: '2026-27',
    program: 'B.Com. (Honours)',
    semester: 'Semester 3',
    mappingId: 'map-6',
    subjectCode: 'CM301',
    subjectName: 'Corporate Accounting',
    teacherName: 'Dr. Meera Joshi',
    isAnonymous: true,
    answers: {
      'q-sot-1': 5,
      'q-sot-2': 5,
      'q-sot-3': 5,
      'q-sot-4': 5,
      'q-sot-5': 4,
      'q-sot-6': 5,
      'q-sot-7': 'Very clear step-by-step balance sheet problem solving.',
    },
    submittedAt: '2026-10-16T09:15:00.000Z',
  },
  // SSS responses
  {
    id: 'sub-sss-1',
    formId: 'fb-form-sss-2026',
    academicYear: '2026-27',
    program: 'B.Sc. Computer Science',
    isAnonymous: true,
    answers: {
      'q-sss-1': '85 to 100%',
      'q-sss-2': 5,
      'q-sss-3': 4,
      'q-sss-4': 5,
      'q-sss-5': 5,
      'q-sss-6': 'More industry hackathons and weekend workshops would be great.',
    },
    submittedAt: '2026-10-18T09:10:00.000Z',
  },
  {
    id: 'sub-sss-2',
    formId: 'fb-form-sss-2026',
    academicYear: '2026-27',
    program: 'B.Com. (Honours)',
    isAnonymous: true,
    answers: {
      'q-sss-1': '70 to 84%',
      'q-sss-2': 4,
      'q-sss-3': 4,
      'q-sss-4': 4,
      'q-sss-5': 4,
      'q-sss-6': 'Library reading hall hours could be extended during exams.',
    },
    submittedAt: '2026-10-18T11:45:00.000Z',
  },
  // Teacher feedback responses
  {
    id: 'sub-tch-1',
    formId: 'fb-form-teacher-2026',
    academicYear: '2026-27',
    isAnonymous: true,
    answers: {
      'q-tch-1': 4,
      'q-tch-2': 4,
      'q-tch-3': 5,
      'q-tch-4': 5,
      'q-tch-5': 'Upgrade smart projectors in Lab 2 and add cloud sandbox licenses.',
    },
    submittedAt: '2026-10-19T10:30:00.000Z',
  },
  // Alumni feedback responses
  {
    id: 'sub-alu-1',
    formId: 'fb-form-alumni-2026',
    academicYear: '2026-27',
    respondentName: 'Rohan Deshpande (Batch 2023)',
    isAnonymous: false,
    answers: {
      'q-alu-1': 5,
      'q-alu-2': 4,
      'q-alu-3': 5,
      'q-alu-4': 'Add a dedicated elective on Cloud Deployment & DevOps in final year.',
    },
    submittedAt: '2026-10-20T14:20:00.000Z',
  },
  // Employer feedback responses
  {
    id: 'sub-emp-1',
    formId: 'fb-form-employer-2026',
    academicYear: '2026-27',
    respondentName: 'Neha Verma',
    respondentOrg: 'TechNova Solutions Pvt. Ltd.',
    isAnonymous: false,
    answers: {
      'q-emp-1': 5,
      'q-emp-2': 4,
      'q-emp-3': 5,
      'q-emp-4': 4,
      'q-emp-5': 'Strong fundamentals; adding Git workflow & unit testing projects will boost day-1 readiness.',
    },
    submittedAt: '2026-10-21T16:00:00.000Z',
  },
];

const FORMS_KEY_PREFIX = 'cms_feedback_forms_v2_';
const MAPPINGS_KEY_PREFIX = 'cms_feedback_mappings_v2_';
const SUBMISSIONS_KEY_PREFIX = 'cms_feedback_submissions_v2_';

const getScopedKey = (prefix: string): string => `${prefix}${getStoredInstitutionMode()}`;

export const getStoredFeedbackForms = (): FeedbackForm[] => {
  if (typeof window === 'undefined') return DEFAULT_FORMS;
  try {
    const raw = localStorage.getItem(getScopedKey(FORMS_KEY_PREFIX));
    if (!raw) {
      localStorage.setItem(getScopedKey(FORMS_KEY_PREFIX), JSON.stringify(DEFAULT_FORMS));
      return DEFAULT_FORMS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_FORMS;
  } catch {
    return DEFAULT_FORMS;
  }
};

export const saveFeedbackForms = (forms: FeedbackForm[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getScopedKey(FORMS_KEY_PREFIX), JSON.stringify(forms));
    window.dispatchEvent(new CustomEvent('feedback-data-updated'));
  } catch (err) {
    console.error('[Feedback] Failed to save forms:', err);
  }
};

export const getVisibleFeedbackForms = (
  formsList: FeedbackForm[],
  authUser: {
    id?: string;
    name?: string;
    role?: string;
    permission?: string;
    isSuperAdmin?: boolean;
  } | null
): FeedbackForm[] => {
  if (
    !authUser ||
    authUser.isSuperAdmin ||
    authUser.permission === 'Admin' ||
    /admin|principal|iqac|director|dean/i.test(authUser.role || '')
  ) {
    return formsList;
  }
  const assigned = formsList.filter(
    (f) =>
      (authUser.id && f.coordinatorId === authUser.id) ||
      (authUser.name &&
        f.coordinatorName &&
        f.coordinatorName.toLowerCase() === authUser.name.toLowerCase())
  );
  if (assigned.length === 0) return formsList;
  // Include unassigned feedbacks too so newly created forms never disappear
  return formsList.filter(
    (f) =>
      (!f.coordinatorId && !f.coordinatorName) ||
      assigned.some((a) => a.id === f.id)
  );
};

export const getStoredTeacherMappings = (): TeacherCourseMapping[] => {
  if (typeof window === 'undefined') return DEFAULT_MAPPINGS;
  try {
    const raw = localStorage.getItem(getScopedKey(MAPPINGS_KEY_PREFIX));
    if (!raw) {
      localStorage.setItem(getScopedKey(MAPPINGS_KEY_PREFIX), JSON.stringify(DEFAULT_MAPPINGS));
      return DEFAULT_MAPPINGS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_MAPPINGS;
  } catch {
    return DEFAULT_MAPPINGS;
  }
};

export const saveTeacherMappings = (mappings: TeacherCourseMapping[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getScopedKey(MAPPINGS_KEY_PREFIX), JSON.stringify(mappings));
    window.dispatchEvent(new CustomEvent('feedback-data-updated'));
  } catch (err) {
    console.error('[Feedback] Failed to save teacher mappings:', err);
  }
};

const submissionsMemoryCache: Record<string, FeedbackSubmission[]> = {};

export const getStoredFeedbackSubmissions = (): FeedbackSubmission[] => {
  if (typeof window === 'undefined') return DEFAULT_SUBMISSIONS;
  const key = getScopedKey(SUBMISSIONS_KEY_PREFIX);
  if (submissionsMemoryCache[key]) {
    return submissionsMemoryCache[key];
  }
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      try {
        localStorage.setItem(key, JSON.stringify(DEFAULT_SUBMISSIONS));
      } catch {
        // Ignore quota error; keep memory cache
      }
      submissionsMemoryCache[key] = DEFAULT_SUBMISSIONS;
      return DEFAULT_SUBMISSIONS;
    }
    const parsed = JSON.parse(raw);
    const result = Array.isArray(parsed) ? parsed : DEFAULT_SUBMISSIONS;
    submissionsMemoryCache[key] = result;
    return result;
  } catch {
    return DEFAULT_SUBMISSIONS;
  }
};

export const addFeedbackSubmission = (
  payload: Omit<FeedbackSubmission, 'id' | 'submittedAt'>
): FeedbackSubmission => {
  const all = getStoredFeedbackSubmissions();
  const next: FeedbackSubmission = {
    ...payload,
    id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    submittedAt: new Date().toISOString(),
  };
  const updated = [next, ...all];
  if (typeof window !== 'undefined') {
    const key = getScopedKey(SUBMISSIONS_KEY_PREFIX);
    submissionsMemoryCache[key] = updated;
    try {
      localStorage.setItem(key, JSON.stringify(updated));
    } catch (err) {
      console.warn('[Feedback] localStorage quota hit while saving submission; kept in memory:', err);
    } finally {
      window.dispatchEvent(new CustomEvent('feedback-data-updated'));
    }
  }
  return next;
};

export const createNewFeedbackQuestion = (type: FeedbackQuestionType): FeedbackQuestion => {
  const id = `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  switch (type) {
    case 'rating_5':
      return { id, label: 'New rating question', type, required: true };
    case 'single_choice':
      return {
        id,
        label: 'Select one option',
        type,
        required: true,
        options: ['Always', 'Mostly', 'Sometimes', 'Rarely'],
      };
    case 'multiple_choice':
      return {
        id,
        label: 'Select all applicable',
        type,
        required: false,
        options: ['Slides / PPT', 'Live Demos', 'Case Studies', 'Lab Practice'],
      };
    case 'short_text':
      return {
        id,
        label: 'Short answer',
        type,
        required: false,
        placeholder: 'Enter brief response...',
      };
    case 'paragraph':
      return {
        id,
        label: 'Suggestions / Comments',
        type,
        required: false,
        placeholder: 'Write your feedback here...',
      };
  }
};

export interface TeacherScorecardRow {
  teacherName: string;
  department: string;
  subjects: string[];
  programs: string[];
  responseCount: number;
  averageRating: number;
  ratingCount: number;
}

export const computeTeacherScorecards = (
  submissions: FeedbackSubmission[],
  ratingQuestionIds: string[],
  mappings: TeacherCourseMapping[]
): TeacherScorecardRow[] => {
  const map = new Map<
    string,
    {
      teacherName: string;
      department: string;
      subjects: Set<string>;
      programs: Set<string>;
      responseCount: number;
      ratingSum: number;
      ratingCount: number;
    }
  >();

  const deptByTeacher = new Map<string, string>();
  mappings.forEach((m) => {
    if (m.department && !deptByTeacher.has(m.teacherName)) {
      deptByTeacher.set(m.teacherName, m.department);
    }
  });

  submissions.forEach((sub) => {
    const teacher = sub.teacherName || 'Unassigned';
    let entry = map.get(teacher);
    if (!entry) {
      entry = {
        teacherName: teacher,
        department: deptByTeacher.get(teacher) || 'General',
        subjects: new Set<string>(),
        programs: new Set<string>(),
        responseCount: 0,
        ratingSum: 0,
        ratingCount: 0,
      };
      map.set(teacher, entry);
    }
    entry.responseCount += 1;
    if (sub.subjectName) {
      const tag = sub.sessionType ? ` (${sub.sessionType})` : '';
      entry.subjects.add(`${sub.subjectName}${tag}`);
    }
    if (sub.program) {
      const parts = [sub.semester, sub.division].filter(Boolean).join(' · ');
      entry.programs.add(parts ? `${sub.program} (${parts})` : sub.program);
    }
    ratingQuestionIds.forEach((qid) => {
      const val = Number(sub.answers[qid]);
      if (!isNaN(val) && val >= 1 && val <= 10) {
        entry!.ratingSum += val;
        entry!.ratingCount += 1;
      }
    });
  });

  return Array.from(map.values())
    .map((e) => ({
      teacherName: e.teacherName,
      department: e.department,
      subjects: Array.from(e.subjects),
      programs: Array.from(e.programs),
      responseCount: e.responseCount,
      averageRating: e.ratingCount > 0 ? e.ratingSum / e.ratingCount : 0,
      ratingCount: e.ratingCount,
    }))
    .sort((a, b) => b.averageRating - a.averageRating);
};

// ============================================================================
// STUDENT ACCOUNTS, EMAIL INVITES & ANONYMOUS COMPLETION TRACKING
// ============================================================================

export interface FeedbackStudent {
  id: string;
  prn: string;
  username: string;
  password: string;
  name: string;
  email: string;
  program: string;
  year: string; // e.g. 'Second Year', 'Third Year'
  division?: string; // e.g. 'Div A'
  inviteSentAt?: string;
}

export interface StudentFeedbackCompletion {
  studentId: string;
  formId: string;
  academicYear: string;
  mappingId?: string;
  /** True if student marked an Optional paper as 'Not My Subject / Skipped' */
  skipped?: boolean;
  /** Student's own read-only receipt of submitted answers (separate from anonymous scorecard) */
  answers?: Record<string, string | string[] | number>;
  completedAt: string;
}

export const DEFAULT_FEEDBACK_STUDENTS: FeedbackStudent[] = [
  {
    id: 'stu-1',
    prn: 'PRN2026001',
    username: 'aarav.patil',
    password: 'student123',
    name: 'Aarav Patil',
    email: 'aarav.patil@college.edu.in',
    program: 'B.Sc. Computer Science',
    year: 'Second Year',
    division: 'Div A',
    inviteSentAt: '2026-10-10',
  },
  {
    id: 'stu-2',
    prn: 'PRN2026002',
    username: 'diya.kulkarni',
    password: 'student123',
    name: 'Diya Kulkarni',
    email: 'diya.kulkarni@college.edu.in',
    program: 'B.Sc. Computer Science',
    year: 'Second Year',
    division: 'Div B',
    inviteSentAt: '2026-10-10',
  },
  {
    id: 'stu-3',
    prn: 'PRN2026003',
    username: 'rohan.joshi',
    password: 'student123',
    name: 'Rohan Joshi',
    email: 'rohan.joshi@college.edu.in',
    program: 'B.Sc. Computer Science',
    year: 'Third Year',
    division: 'Div A',
    inviteSentAt: '2026-10-10',
  },
  {
    id: 'stu-4',
    prn: 'PRN2026004',
    username: 'meera.desai',
    password: 'student123',
    name: 'Meera Desai',
    email: 'meera.desai@college.edu.in',
    program: 'B.Com.',
    year: 'Second Year',
    division: 'Div A',
    inviteSentAt: '2026-10-10',
  },
  {
    id: 'stu-5',
    prn: 'PRN2026005',
    username: 'kabir.shah',
    password: 'student123',
    name: 'Kabir Shah',
    email: 'kabir.shah@college.edu.in',
    program: 'B.A. Economics',
    year: 'Third Year',
    division: 'Div A',
  },
];

const STUDENTS_KEY_PREFIX = 'cms_feedback_students_v1_';
const COMPLETIONS_KEY_PREFIX = 'cms_feedback_student_completions_v1_';

export const getStoredFeedbackStudents = (): FeedbackStudent[] => {
  if (typeof window === 'undefined') return DEFAULT_FEEDBACK_STUDENTS;
  try {
    const raw = localStorage.getItem(getScopedKey(STUDENTS_KEY_PREFIX));
    if (!raw) {
      localStorage.setItem(
        getScopedKey(STUDENTS_KEY_PREFIX),
        JSON.stringify(DEFAULT_FEEDBACK_STUDENTS)
      );
      return DEFAULT_FEEDBACK_STUDENTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_FEEDBACK_STUDENTS;
  } catch {
    return DEFAULT_FEEDBACK_STUDENTS;
  }
};

export const saveFeedbackStudents = (students: FeedbackStudent[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getScopedKey(STUDENTS_KEY_PREFIX), JSON.stringify(students));
    window.dispatchEvent(new CustomEvent('feedback-data-updated'));
  } catch (err) {
    console.error('[Feedback] Failed to save students:', err);
  }
};

export const markStudentInvitesSent = (studentIds: string[]): void => {
  const today = new Date().toISOString().split('T')[0];
  const all = getStoredFeedbackStudents();
  const idSet = new Set(studentIds);
  const updated = all.map((s) => (idSet.has(s.id) ? { ...s, inviteSentAt: today } : s));
  saveFeedbackStudents(updated);
};

const completionsMemoryCache: Record<string, StudentFeedbackCompletion[]> = {};

export const getStoredStudentCompletions = (): StudentFeedbackCompletion[] => {
  if (typeof window === 'undefined') return [];
  const key = getScopedKey(COMPLETIONS_KEY_PREFIX);
  if (completionsMemoryCache[key]) {
    return completionsMemoryCache[key];
  }
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      completionsMemoryCache[key] = [];
      return [];
    }
    const parsed = JSON.parse(raw);
    const result = Array.isArray(parsed) ? parsed : [];
    completionsMemoryCache[key] = result;
    return result;
  } catch {
    return [];
  }
};

export const recordStudentCompletion = (
  payload: Omit<StudentFeedbackCompletion, 'completedAt'>
): StudentFeedbackCompletion[] => {
  if (typeof window === 'undefined') return [];
  const key = getScopedKey(COMPLETIONS_KEY_PREFIX);
  const all = getStoredStudentCompletions();
  const filtered = all.filter(
    (c) =>
      !(
        c.studentId === payload.studentId &&
        c.formId === payload.formId &&
        c.academicYear === payload.academicYear &&
        (c.mappingId || '') === (payload.mappingId || '')
      )
  );
  const updated: StudentFeedbackCompletion[] = [
    { ...payload, completedAt: new Date().toISOString() },
    ...filtered,
  ];
  completionsMemoryCache[key] = updated;
  try {
    localStorage.setItem(key, JSON.stringify(updated));
  } catch (err) {
    console.warn('[Feedback] localStorage quota hit while saving completion; kept in memory:', err);
  } finally {
    window.dispatchEvent(new CustomEvent('feedback-data-updated'));
  }
  return updated;
};

export const removeStudentCompletion = (
  studentId: string,
  formId: string,
  academicYear: string,
  mappingId?: string
): StudentFeedbackCompletion[] => {
  if (typeof window === 'undefined') return [];
  const key = getScopedKey(COMPLETIONS_KEY_PREFIX);
  const all = getStoredStudentCompletions();
  const updated = all.filter(
    (c) =>
      !(
        c.studentId === studentId &&
        c.formId === formId &&
        c.academicYear === academicYear &&
        (c.mappingId || '') === (mappingId || '')
      )
  );
  completionsMemoryCache[key] = updated;
  try {
    localStorage.setItem(key, JSON.stringify(updated));
  } catch (err) {
    console.warn('[Feedback] localStorage quota hit while removing completion; kept in memory:', err);
  } finally {
    window.dispatchEvent(new CustomEvent('feedback-data-updated'));
  }
  return updated;
};

export interface StudentFormCardItem {
  form: FeedbackForm;
  isMapped: boolean;
  /** For mapped forms: all papers/teachers assigned to this student's class */
  items: {
    mapping: TeacherCourseMapping;
    status: 'pending' | 'submitted' | 'skipped';
    submittedAnswers?: Record<string, string | string[] | number>;
  }[];
  /** For unmapped general forms */
  generalCompleted: boolean;
  generalAnswers?: Record<string, string | string[] | number>;
  totalCount: number;
  doneCount: number;
}

/**
 * Level 1 Student Home grouping: returns one card per active student feedback form
 * with its mapped papers (if any) and completion progress.
 */
export const getStudentFormCards = (
  student: Pick<FeedbackStudent, 'id' | 'program' | 'year' | 'division'>,
  academicYear: string,
  forms: FeedbackForm[],
  mappings: TeacherCourseMapping[],
  completions: StudentFeedbackCompletion[]
): StudentFormCardItem[] => {
  const nonStudentTypes = new Set<FeedbackStakeholderType>(['teacher', 'alumni', 'employer']);
  const activeForms = forms.filter(
    (f) => !nonStudentTypes.has(f.stakeholderType) && getFormStatusForYear(f, academicYear) === 'active'
  );

  const cards: StudentFormCardItem[] = [];

  activeForms.forEach((form) => {
    if (form.isTeacherMapped) {
      const matchedMappings = mappings.filter((m) => {
        if (m.academicYear !== academicYear) return false;
        const formMatch = m.formId
          ? m.formId === form.id
          : form.stakeholderType === 'student_on_teacher';
        if (!formMatch) return false;
        if (m.program.toLowerCase() !== student.program.toLowerCase()) return false;
        if (m.semester.toLowerCase() !== student.year.toLowerCase()) return false;
        if (
          m.division &&
          student.division &&
          m.division.toLowerCase() !== student.division.toLowerCase()
        ) {
          return false;
        }
        return true;
      });

      const items = matchedMappings.map((mapping) => {
        const comp = completions.find(
          (c) =>
            c.studentId === student.id &&
            c.formId === form.id &&
            c.academicYear === academicYear &&
            c.mappingId === mapping.id
        );
        const status: 'pending' | 'submitted' | 'skipped' = comp
          ? comp.skipped
            ? 'skipped'
            : 'submitted'
          : 'pending';
        return { mapping, status, submittedAnswers: comp?.answers };
      });

      const doneCount = items.filter((i) => i.status !== 'pending').length;
      cards.push({
        form,
        isMapped: true,
        items,
        generalCompleted: items.length > 0 && doneCount === items.length,
        totalCount: items.length,
        doneCount,
      });
    } else {
      const comp = completions.find(
        (c) =>
          c.studentId === student.id &&
          c.formId === form.id &&
          c.academicYear === academicYear &&
          !c.mappingId
      );
      const isDone = Boolean(comp);
      cards.push({
        form,
        isMapped: false,
        items: [],
        generalCompleted: isDone,
        generalAnswers: comp?.answers,
        totalCount: 1,
        doneCount: isDone ? 1 : 0,
      });
    }
  });

  return cards;
};

/**
 * Compute all pending/completed feedback items for a specific logged-in student for an Academic Year.
 * Automatically excludes non-student stakeholder forms (Teacher, Alumni, Employer).
 */
export const getFeedbackTasksForStudent = (
  student: Pick<FeedbackStudent, 'id' | 'program' | 'year' | 'division'>,
  academicYear: string,
  forms: FeedbackForm[],
  mappings: TeacherCourseMapping[],
  completions: StudentFeedbackCompletion[]
): {
  mappedTasks: {
    form: FeedbackForm;
    mapping: TeacherCourseMapping;
    isCompleted: boolean;
  }[];
  generalTasks: {
    form: FeedbackForm;
    isCompleted: boolean;
  }[];
} => {
  const nonStudentTypes = new Set<FeedbackStakeholderType>(['teacher', 'alumni', 'employer']);
  const activeForms = forms.filter(
    (f) => !nonStudentTypes.has(f.stakeholderType) && getFormStatusForYear(f, academicYear) === 'active'
  );

  const mappedTasks: {
    form: FeedbackForm;
    mapping: TeacherCourseMapping;
    isCompleted: boolean;
  }[] = [];
  const generalTasks: {
    form: FeedbackForm;
    isCompleted: boolean;
  }[] = [];

  activeForms.forEach((form) => {
    if (form.isTeacherMapped) {
      const matchedMappings = mappings.filter((m) => {
        if (m.academicYear !== academicYear) return false;
        const formMatch = m.formId
          ? m.formId === form.id
          : form.stakeholderType === 'student_on_teacher';
        if (!formMatch) return false;
        if (m.program.toLowerCase() !== student.program.toLowerCase()) return false;
        if (m.semester.toLowerCase() !== student.year.toLowerCase()) return false;
        if (m.division && student.division && m.division.toLowerCase() !== student.division.toLowerCase()) {
          return false;
        }
        return true;
      });
      matchedMappings.forEach((mapping) => {
        const isCompleted = completions.some(
          (c) =>
            c.studentId === student.id &&
            c.formId === form.id &&
            c.academicYear === academicYear &&
            c.mappingId === mapping.id
        );
        mappedTasks.push({ form, mapping, isCompleted });
      });
    } else {
      const isCompleted = completions.some(
        (c) =>
          c.studentId === student.id &&
          c.formId === form.id &&
          c.academicYear === academicYear &&
          !c.mappingId
      );
      generalTasks.push({ form, isCompleted });
    }
  });

  return { mappedTasks, generalTasks };
};

