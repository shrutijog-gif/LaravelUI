/**
 * NAAC Key Indicator Framework Master Data Layer
 * 100% Client-Side LocalStorage with Cycle-Aware & Institution-Aware Presets
 * 
 * Supports 4-Level Hierarchy:
 * Level 1: Criterion / Attribute
 * Level 2: Key Indicator (KI)
 * Level 3: Metric (QnM / QlM + Weightage)
 * Level 4: Sub-Metric / Evidence Deliverable (Proof documents & guidelines)
 */

export interface NaacSubMetricMaster {
  id: string;
  code: string;               // e.g. "1.1.1.A"
  name: string;               // e.g. "Approved Syllabus Copy & BoS Minutes"
  description?: string;
  evidenceTypes?: string[];   // ['pdf', 'xlsx', 'docx', 'jpg']
  isMandatory: boolean;
  guidelines?: string;
  editedBy?: string;
  editedAt?: string;
  previousName?: string;
}

export type NaacAnswerFormatKind =
  | 'five_year_percentage'
  | 'five_year_count'
  | 'latest_year_percentage'
  | 'latest_year_ratio'
  | 'option_checklist'
  | 'single_value';

export type MetricFormFieldType =
  | 'rich_text'
  | 'number'
  | 'short_text'
  | 'single_choice'
  | 'multiple_choice'
  | 'year_table'
  | 'date';

export interface YearTableColumnDef {
  id: string;
  label: string;
  valueType: 'number' | 'text';
  unit?: string;
}

export interface MetricFormField {
  id: string;
  type: MetricFormFieldType;
  label: string;
  required?: boolean;
  /** For rich_text */
  wordLimit?: number;
  /** For short_text */
  placeholder?: string;
  /** For number */
  unit?: string;
  /** For single_choice / multiple_choice */
  options?: string[];
  /** For year_table */
  years?: string[];
  yearCount?: number;
  columns?: YearTableColumnDef[];
}

export type MetricFormFieldValue =
  | string
  | string[]
  | Record<string, Record<string, string>>;

export interface NaacMetricAnswerConfig {
  /** Ordered list of form builder fields configured in Framework Master */
  fields?: MetricFormField[];
  /** Legacy/fallback QlM word limit */
  wordLimit?: number;
  /** Legacy/fallback QnM preset kind */
  kind?: NaacAnswerFormatKind;
  numeratorLabel?: string;
  denominatorLabel?: string;
  unit?: string;
  checklistMode?: 'checkboxes_auto_grade' | 'direct_option';
  checklistItems?: string[];
}

export interface NaacMetricMaster {
  id: string;
  code: string;               // e.g. "1.1.1"
  name: string;
  metricType: 'QnM' | 'QlM';  // Quantitative vs Qualitative
  weightage: number;          // e.g. 20
  description?: string;
  benchmark?: string;
  dataTemplateUrl?: string;
  answerConfig?: NaacMetricAnswerConfig;
  subMetrics: NaacSubMetricMaster[];
  /** Per-cycle & Master audit/versioning fields */
  isLegacy?: boolean;
  closedAt?: string;
  closedBy?: string;
  supersededByCode?: string;
  auditNote?: string;
  editedBy?: string;
  editedAt?: string;
  previousName?: string;
}

export interface NaacKeyIndicatorMaster {
  id: string;
  code: string;               // e.g. "1.1"
  name: string;
  weightage: number;          // e.g. 20
  description?: string;
  metrics: NaacMetricMaster[];
  editedBy?: string;
  editedAt?: string;
  previousName?: string;
}

export interface NaacCriterionMaster {
  id: string;
  code: string;               // e.g. "Criterion 1" or "Attribute 1"
  name: string;
  weightage: number;          // e.g. 100
  description?: string;
  indicators: NaacKeyIndicatorMaster[];
  editedBy?: string;
  editedAt?: string;
  previousName?: string;
}

export type NaacFrameworkType =
  | 'affiliated_7'
  | 'autonomous_7'
  | 'university_7'
  | 'medical_7'
  | 'binary_10'
  | 'custom';

export type NaacInstitutionType =
  | 'affiliated'
  | 'autonomous'
  | 'university'
  | 'medical'
  | 'general';

export interface NaacFrameworkProfile {
  id: string;
  name: string;
  type: NaacFrameworkType;
  institutionType: NaacInstitutionType;
  editionYear: string;
  description: string;
  totalWeightage: number;
  criteria: NaacCriterionMaster[];
  /** Metadata stamped when frozen as a per-cycle snapshot */
  snapshotRegime?: RegimeId;
  clonedAt?: string;
  customizedAt?: string;
}

// ---------------------------------------------------------------------------------
// 1. TEMPLATE: Affiliated / Constituent College (Official NAAC Revised RAF - 7 Criteria, 32 KIs, 55 Metrics = 1000)
// ---------------------------------------------------------------------------------
export const AFFILIATED_7_CRITERIA_TEMPLATE: NaacFrameworkProfile = {
  id: 'template-affiliated-7',
  name: 'Affiliated College Manual (7 Criteria RAF)',
  type: 'affiliated_7',
  institutionType: 'affiliated',
  editionYear: 'NAAC Revised RAF 2023',
  description:
    'Official NAAC accreditation manual for UG/PG colleges affiliated with a state/central university (7 Criteria • 32 Key Indicators • 55 Metrics • 1000 Weightage).',
  totalWeightage: 1000,
  criteria: [
    // CRITERION 1 — 100
    {
      id: 'crit-1',
      code: 'Criterion 1',
      name: 'Curricular Aspects',
      weightage: 100,
      description:
        'Effective delivery of affiliating university curriculum, add-on/value-added courses, experiential enrichment, and stakeholder feedback.',
      indicators: [
        {
          id: 'ki-1-1',
          code: '1.1',
          name: 'Curricular Planning and Implementation',
          weightage: 20,
          description: 'Institutional mechanism for effective delivery of university-prescribed curriculum.',
          metrics: [
            {
              id: 'm-1-1-1',
              code: '1.1.1',
              name: 'The Institution ensures effective curriculum planning and delivery through a well-planned and documented process including Academic calendar and conduct of continuous internal assessment',
              metricType: 'QlM',
              weightage: 20,
              description: 'Upload academic calendar, departmental timetables, workload distribution, course files, and CIE schedules.',
              subMetrics: [
                { id: 'sm-1-1-1-a', code: '1.1.1.A', name: 'Institutional & University Academic Calendar', isMandatory: true, evidenceTypes: ['pdf'] },
                { id: 'sm-1-1-1-b', code: '1.1.1.B', name: 'Departmental Timetables & Teaching Workload Allotment', isMandatory: true, evidenceTypes: ['pdf'] },
                { id: 'sm-1-1-1-c', code: '1.1.1.C', name: 'Course Plans, Lesson Diaries & CIE Schedule', isMandatory: false, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
        {
          id: 'ki-1-2',
          code: '1.2',
          name: 'Academic Flexibility',
          weightage: 30,
          description: 'Certificate/Value-added programs and online MOOCs/SWAYAM/NPTEL courses offered beyond university syllabus.',
          metrics: [
            {
              id: 'm-1-2-1',
              code: '1.2.1',
              name: 'Number of Certificate/Value added courses offered and online courses of MOOCs, SWAYAM, NPTEL etc. where students have enrolled and successfully completed during the last five years',
              metricType: 'QnM',
              weightage: 15,
              description: 'List of >= 30 contact hour certificate/add-on courses & MOOCs with brochures and syllabi.',
              subMetrics: [
                { id: 'sm-1-2-1-a', code: '1.2.1.A', name: 'Course Brochures, Curriculum & Contact-Hour Summary', isMandatory: true, evidenceTypes: ['pdf'] },
                { id: 'sm-1-2-1-b', code: '1.2.1.B', name: 'Year-wise List of Value-Added & MOOC Courses Offered', isMandatory: true, evidenceTypes: ['xlsx', 'pdf'] },
              ],
            },
            {
              id: 'm-1-2-2',
              code: '1.2.2',
              name: 'Percentage of students enrolled in Certificate/Value added courses and also completed online courses of MOOCs, SWAYAM, NPTEL etc. as against total students during the last five years',
              metricType: 'QnM',
              weightage: 15,
              description: 'Certified student enrolment rosters, attendance sheets, and sample completion certificates.',
              subMetrics: [
                { id: 'sm-1-2-2-a', code: '1.2.2.A', name: 'Student Enrolment & Attendance Registers Signed by Principal', isMandatory: true, evidenceTypes: ['xlsx', 'pdf'] },
                { id: 'sm-1-2-2-b', code: '1.2.2.B', name: 'Sample Course Completion Certificates (5 per course)', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'ki-1-3',
          code: '1.3',
          name: 'Curriculum Enrichment',
          weightage: 30,
          description: 'Integration of cross-cutting issues and student participation in projects, fieldwork, and internships.',
          metrics: [
            {
              id: 'm-1-3-1',
              code: '1.3.1',
              name: 'Institution integrates crosscutting issues relevant to Professional Ethics, Gender, Human Values, Environment and Sustainability in transacting the Curriculum',
              metricType: 'QlM',
              weightage: 10,
              description: 'List of courses addressing cross-cutting themes with syllabus extracts and event reports.',
              subMetrics: [
                { id: 'sm-1-3-1-a', code: '1.3.1.A', name: 'List & Syllabus Extracts Addressing Cross-Cutting Issues', isMandatory: true, evidenceTypes: ['pdf'] },
                { id: 'sm-1-3-1-b', code: '1.3.1.B', name: 'Activity Reports with Geotagged Photos & Attendance', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'm-1-3-2',
              code: '1.3.2',
              name: 'Percentage of students undertaking project work/field work/internships (Data for the latest completed academic year)',
              metricType: 'QnM',
              weightage: 20,
              description: 'Department-wise student project rosters, field visit reports, and industry internship certificates.',
              subMetrics: [
                { id: 'sm-1-3-2-a', code: '1.3.2.A', name: 'Certified List of Students Undertaking Projects / Internships', isMandatory: true, evidenceTypes: ['xlsx'] },
                { id: 'sm-1-3-2-b', code: '1.3.2.B', name: 'Internship Completion Letters & Field Study Reports', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'ki-1-4',
          code: '1.4',
          name: 'Feedback System',
          weightage: 20,
          description: 'Structured stakeholder feedback on academic performance and ambience with Action Taken Report on website.',
          metrics: [
            {
              id: 'm-1-4-1',
              code: '1.4.1',
              name: 'Institution obtains feedback on the academic performance and ambience of the institution from various stakeholders (Students, Teachers, Employers, Alumni) and Action Taken Report is hosted on website',
              metricType: 'QnM',
              weightage: 20,
              description: 'Filled sample questionnaires, stakeholder analysis summary, and Principal-signed ATR hosted online.',
              subMetrics: [
                { id: 'sm-1-4-1-a', code: '1.4.1.A', name: 'Stakeholder Feedback Analysis Report (Students, Teachers, Alumni, Employers)', isMandatory: true, evidenceTypes: ['pdf'] },
                { id: 'sm-1-4-1-b', code: '1.4.1.B', name: 'Action Taken Report (ATR) & Institutional Website URL Proof', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },

    // CRITERION 2 — 350
    {
      id: 'crit-2',
      code: 'Criterion 2',
      name: 'Teaching-Learning and Evaluation',
      weightage: 350,
      description: 'Student enrolment, teacher-student ratio, student-centric pedagogy, faculty credentials, evaluation transparency, outcomes, and SSS.',
      indicators: [
        {
          id: 'ki-2-1',
          code: '2.1',
          name: 'Student Enrolment and Profile',
          weightage: 40,
          description: 'Admissions against sanctioned intake and compliance with statutory reservation categories.',
          metrics: [
            {
              id: 'm-2-1-1',
              code: '2.1.1',
              name: 'Enrolment percentage (Average of last five years)',
              metricType: 'QnM',
              weightage: 20,
              description: 'Affiliating university sanctioned intake letters and certified first-year admitted student lists.',
              subMetrics: [
                { id: 'sm-2-1-1-a', code: '2.1.1.A', name: 'Sanctioned Intake Approval Letters from Affiliating University', isMandatory: true, evidenceTypes: ['pdf'] },
                { id: 'sm-2-1-1-b', code: '2.1.1.B', name: 'First-Year Admitted Students Roll List Signed by Principal', isMandatory: true, evidenceTypes: ['xlsx', 'pdf'] },
              ],
            },
            {
              id: 'm-2-1-2',
              code: '2.1.2',
              name: 'Percentage of seats filled against reserved categories (SC, ST, OBC etc.) as per applicable reservation policy for first year admission during the last five years',
              metricType: 'QnM',
              weightage: 20,
              description: 'State reservation policy copy and category-wise admitted students summary attested by HEI.',
              subMetrics: [
                { id: 'sm-2-1-2-a', code: '2.1.2.A', name: 'State Government Reservation Policy Order', isMandatory: true, evidenceTypes: ['pdf'] },
                { id: 'sm-2-1-2-b', code: '2.1.2.B', name: 'Category-wise Admitted Students Register (SC/ST/OBC/EWS)', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
        {
          id: 'ki-2-2',
          code: '2.2',
          name: 'Student Teacher Ratio',
          weightage: 40,
          description: 'Ratio of enrolled full-time students to full-time faculty members.',
          metrics: [
            {
              id: 'm-2-2-1',
              code: '2.2.1',
              name: 'Student – Full time Teacher Ratio (Data for the latest completed academic year)',
              metricType: 'QnM',
              weightage: 40,
              description: 'Certified full-time student enrolment count and full-time faculty muster roll.',
              subMetrics: [
                { id: 'sm-2-2-1-a', code: '2.2.1.A', name: 'Certified Student-to-Full-Time Teacher Ratio Sheet', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
        {
          id: 'ki-2-3',
          code: '2.3',
          name: 'Teaching-Learning Process',
          weightage: 40,
          description: 'Experiential, participative, problem-solving pedagogy and ICT-enabled LMS resources.',
          metrics: [
            {
              id: 'm-2-3-1',
              code: '2.3.1',
              name: 'Student centric methods, such as experiential learning, participative learning and problem solving methodologies are used for enhancing learning experiences and teachers use ICT-enabled tools',
              metricType: 'QlM',
              weightage: 40,
              description: 'Industrial visit reports, case studies, project rubrics, LMS usage screenshots, and e-content links.',
              subMetrics: [
                { id: 'sm-2-3-1-a', code: '2.3.1.A', name: 'Experiential & Participative Learning Activity Dossier', isMandatory: true, evidenceTypes: ['pdf'] },
                { id: 'sm-2-3-1-b', code: '2.3.1.B', name: 'ICT / LMS Usage Evidence & Faculty E-Content Links', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'ki-2-4',
          code: '2.4',
          name: 'Teacher Profile and Quality',
          weightage: 40,
          description: 'Full-time teachers against sanctioned posts and faculty holding NET/SET/Ph.D. qualifications.',
          metrics: [
            {
              id: 'm-2-4-1',
              code: '2.4.1',
              name: 'Percentage of full-time teachers against sanctioned posts during the last five years',
              metricType: 'QnM',
              weightage: 15,
              description: 'Sanction letters from management/state govt and full-time teacher appointment/joining records.',
              subMetrics: [
                { id: 'sm-2-4-1-a', code: '2.4.1.A', name: 'Sanctioned Faculty Posts Approval Letters', isMandatory: true, evidenceTypes: ['pdf'] },
                { id: 'sm-2-4-1-b', code: '2.4.1.B', name: 'Year-wise List of Full-Time Teachers Signed by Principal', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
            {
              id: 'm-2-4-2',
              code: '2.4.2',
              name: 'Percentage of full time teachers with NET/SET/SLET/Ph.D./D.Sc./D.Litt./L.L.D. during the last five years',
              metricType: 'QnM',
              weightage: 25,
              description: 'Doctoral degree certificates, NET/SET award letters, and faculty qualification roster.',
              subMetrics: [
                { id: 'sm-2-4-2-a', code: '2.4.2.A', name: 'Ph.D. Degree Notifications & NET/SET Certificates', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'ki-2-5',
          code: '2.5',
          name: 'Evaluation Process and Reforms',
          weightage: 40,
          description: 'Transparency in continuous internal assessment and time-bound exam grievance redressal.',
          metrics: [
            {
              id: 'm-2-5-1',
              code: '2.5.1',
              name: 'Mechanism of internal/external assessment is transparent and the grievance redressal system is time-bound and efficient',
              metricType: 'QlM',
              weightage: 40,
              description: 'CIE schedule circulars, internal marks display records, and examination grievance committee minutes.',
              subMetrics: [
                { id: 'sm-2-5-1-a', code: '2.5.1.A', name: 'CIE Assessment Policy, Circulars & Grievance Resolution Log', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'ki-2-6',
          code: '2.6',
          name: 'Student Performance and Learning Outcomes',
          weightage: 90,
          description: 'PO/CO display, attainment evaluation, and university final-year pass percentage.',
          metrics: [
            {
              id: 'm-2-6-1',
              code: '2.6.1',
              name: 'Programme Outcomes (POs) and Course Outcomes (COs) for all Programmes offered by the institution are stated and displayed on website',
              metricType: 'QlM',
              weightage: 20,
              description: 'Department-wise PO/PSO/CO booklets and live college website link.',
              subMetrics: [
                { id: 'sm-2-6-1-a', code: '2.6.1.A', name: 'PO, PSO & CO Master Handbook with Website URL Proof', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'm-2-6-2',
              code: '2.6.2',
              name: 'Attainment of POs and COs are evaluated',
              metricType: 'QlM',
              weightage: 20,
              description: 'Direct & indirect CO/PO attainment calculation methodology and department attainment reports.',
              subMetrics: [
                { id: 'sm-2-6-2-a', code: '2.6.2.A', name: 'CO-PO Attainment Calculation Sheets & Action Taken', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
            {
              id: 'm-2-6-3',
              code: '2.6.3',
              name: 'Pass percentage of Students during last five years (excluding backlog students)',
              metricType: 'QnM',
              weightage: 50,
              description: 'Affiliating university final-year result sheets and Controller of Examinations certified pass summaries.',
              subMetrics: [
                { id: 'sm-2-6-3-a', code: '2.6.3.A', name: 'Affiliating University Result Gazettes (Last 5 Years)', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
        {
          id: 'ki-2-7',
          code: '2.7',
          name: 'Student Satisfaction Survey',
          weightage: 60,
          description: 'NAAC-administered online Student Satisfaction Survey on overall teaching-learning quality.',
          metrics: [
            {
              id: 'm-2-7-1',
              code: '2.7.1',
              name: 'Online student satisfaction survey regarding teaching learning process',
              metricType: 'QnM',
              weightage: 60,
              description: 'Complete student database (email/mobile) uploaded to NAAC portal and institutional SSS report.',
              subMetrics: [
                { id: 'sm-2-7-1-a', code: '2.7.1.A', name: 'Current Enrolled Student Contact Database for NAAC SSS', isMandatory: true, evidenceTypes: ['xlsx'] },
              ],
            },
          ],
        },
      ],
    },

    // CRITERION 3 — 110
    {
      id: 'crit-3',
      code: 'Criterion 3',
      name: 'Research, Innovations and Extension',
      weightage: 110,
      description: 'Research grants, innovation/IKS ecosystem, UGC-CARE publications, community extension via NSS/NCC, and functional MoUs.',
      indicators: [
        {
          id: 'ki-3-1',
          code: '3.1',
          name: 'Resource Mobilization for Research',
          weightage: 10,
          description: 'Extramural research project grants and endowments received from government and non-government agencies.',
          metrics: [
            {
              id: 'm-3-1-1',
              code: '3.1.1',
              name: 'Grants received from Government and non-governmental agencies for research projects / endowments in the institution during the last five years (INR in Lakhs)',
              metricType: 'QnM',
              weightage: 10,
              description: 'E-copies of grant award/sanction letters and audited utilization statements.',
              subMetrics: [
                { id: 'sm-3-1-1-a', code: '3.1.1.A', name: 'Research Project Sanction Orders & Endowment Letters', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'ki-3-2',
          code: '3.2',
          name: 'Innovation Ecosystem',
          weightage: 15,
          description: 'Innovation/IKS ecosystem, IPR awareness, incubation initiatives, and research methodology workshops.',
          metrics: [
            {
              id: 'm-3-2-1',
              code: '3.2.1',
              name: 'Institution has created an ecosystem for innovations, Indian Knowledge System (IKS), including awareness about IPR, establishment of IPR cell, Incubation centre and knowledge transfer initiatives',
              metricType: 'QlM',
              weightage: 10,
              description: 'IIC / IPR cell constitution orders, IKS initiatives, and incubation activity reports.',
              subMetrics: [
                { id: 'sm-3-2-1-a', code: '3.2.1.A', name: 'IPR / Innovation / IKS Cell Constitution & Activity Report', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'm-3-2-2',
              code: '3.2.2',
              name: 'Number of workshops/seminars/conferences including on Research Methodology, Intellectual Property Rights (IPR) and entrepreneurship conducted during the last five years',
              metricType: 'QnM',
              weightage: 5,
              description: 'Brochures, attendance lists, resource person details, and geotagged event photographs.',
              subMetrics: [
                { id: 'sm-3-2-2-a', code: '3.2.2.A', name: 'Consolidated Workshops/Seminars Report (RM, IPR & Entrepreneurship)', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
        {
          id: 'ki-3-3',
          code: '3.3',
          name: 'Research Publications and Awards',
          weightage: 25,
          description: 'Research papers in UGC-CARE journals and books/chapters/conference proceedings published by faculty.',
          metrics: [
            {
              id: 'm-3-3-1',
              code: '3.3.1',
              name: 'Number of research papers published per teacher in the Journals notified on UGC CARE list during the last five years',
              metricType: 'QnM',
              weightage: 15,
              description: 'Master Excel sheet with ISSN/DOI/UGC-CARE links and first-page reprints of articles.',
              subMetrics: [
                { id: 'sm-3-3-1-a', code: '3.3.1.A', name: 'UGC-CARE Journal Publications List with ISSN & First Pages', isMandatory: true, evidenceTypes: ['xlsx', 'pdf'] },
              ],
            },
            {
              id: 'm-3-3-2',
              code: '3.3.2',
              name: 'Number of books and chapters in edited volumes/books published and papers published in national/international conference proceedings per teacher during last five years',
              metricType: 'QnM',
              weightage: 10,
              description: 'Cover pages, ISBN/ISSN pages, and content pages of published books and proceedings.',
              subMetrics: [
                { id: 'sm-3-3-2-a', code: '3.3.2.A', name: 'ISBN Book Cover Scans & Conference Proceedings Index', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'ki-3-4',
          code: '3.4',
          name: 'Extension Activities',
          weightage: 40,
          description: 'Community outreach outcomes, government awards for extension, and NSS/NCC outreach programs.',
          metrics: [
            {
              id: 'm-3-4-1',
              code: '3.4.1',
              name: 'Outcomes of Extension activities in the neighborhood community in terms of impact and sensitizing the students to social issues for their holistic development during the last five years',
              metricType: 'QlM',
              weightage: 10,
              description: 'Narrative impact assessment of village adoption, health camps, literacy, and awareness drives.',
              subMetrics: [
                { id: 'sm-3-4-1-a', code: '3.4.1.A', name: 'Community Outreach Impact Report & Geotagged Photos', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'm-3-4-2',
              code: '3.4.2',
              name: 'Awards and recognitions received for extension activities from government / government recognised bodies',
              metricType: 'QlM',
              weightage: 10,
              description: 'E-copies of appreciation/award letters issued by municipal, district, or state authorities.',
              subMetrics: [
                { id: 'sm-3-4-2-a', code: '3.4.2.A', name: 'Government / Civic Body Extension Recognition Certificates', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'm-3-4-3',
              code: '3.4.3',
              name: 'Number of extension and outreach programs conducted by the institution through organized forums including NSS/NCC with involvement of community during the last five years',
              metricType: 'QnM',
              weightage: 20,
              description: 'Year-wise NSS/NCC/Red Cross event reports with dates, student participant counts, and photos.',
              subMetrics: [
                { id: 'sm-3-4-3-a', code: '3.4.3.A', name: 'NSS/NCC Outreach Event Reports & Attendance Rosters', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
        {
          id: 'ki-3-5',
          code: '3.5',
          name: 'Collaboration',
          weightage: 20,
          description: 'Functional MoUs and linkages with institutions and industries for internships, OJT, and collaborative work.',
          metrics: [
            {
              id: 'm-3-5-1',
              code: '3.5.1',
              name: 'Number of functional MoUs/linkages with institutions/industries in India and abroad for internship, on-the-job training, project work, student/faculty exchange and collaborative research during the last five years',
              metricType: 'QnM',
              weightage: 20,
              description: 'Signed MoU copies paired with year-wise summary of actual activities carried out under each MoU.',
              subMetrics: [
                { id: 'sm-3-5-1-a', code: '3.5.1.A', name: 'Signed Functional MoUs & Executed Activity Reports', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },

    // CRITERION 4 — 100
    {
      id: 'crit-4',
      code: 'Criterion 4',
      name: 'Infrastructure and Learning Resources',
      weightage: 100,
      description: 'Physical facilities, infrastructure augmentation, automated library, IT infrastructure, and campus maintenance.',
      indicators: [
        {
          id: 'ki-4-1',
          code: '4.1',
          name: 'Physical Facilities',
          weightage: 30,
          description: 'Adequacy of classrooms, labs, sports/cultural facilities, and capital expenditure on infrastructure augmentation.',
          metrics: [
            {
              id: 'm-4-1-1',
              code: '4.1.1',
              name: 'The Institution has adequate infrastructure and other facilities for teaching-learning (classrooms, labs, ICT facilities) and facilities for cultural activities, sports, games, gymnasium, yoga centre',
              metricType: 'QlM',
              weightage: 20,
              description: 'Master campus layout, room/lab inventory, sports dimensions, and geotagged photographs.',
              subMetrics: [
                { id: 'sm-4-1-1-a', code: '4.1.1.A', name: 'Campus Facility Inventory & Geotagged Photographs', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'm-4-1-2',
              code: '4.1.2',
              name: 'Percentage of expenditure for infrastructure development and augmentation excluding salary during the last five years',
              metricType: 'QnM',
              weightage: 10,
              description: 'CA-audited income & expenditure statements highlighting capital infrastructure augmentation.',
              subMetrics: [
                { id: 'sm-4-1-2-a', code: '4.1.2.A', name: 'CA-Certified Audited Expenditure on Infrastructure Augmentation', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'ki-4-2',
          code: '4.2',
          name: 'Library as a Learning Resource',
          weightage: 20,
          description: 'Automated Integrated Library Management System (ILMS), e-journal subscriptions, and optimal usage.',
          metrics: [
            {
              id: 'm-4-2-1',
              code: '4.2.1',
              name: 'Library is automated with digital facilities using Integrated Library Management System (ILMS), adequate subscriptions to e-resources and journals are made',
              metricType: 'QlM',
              weightage: 20,
              description: 'ILMS software invoice/screenshots (Koha/SLIM/SOUL), N-LIST/INFLIBNET subscription receipts, and footfall logs.',
              subMetrics: [
                { id: 'sm-4-2-1-a', code: '4.2.1.A', name: 'ILMS Automation Proof, E-Resource Receipts & Usage Logs', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'ki-4-3',
          code: '4.3',
          name: 'IT Infrastructure',
          weightage: 30,
          description: 'IT upgrades, Wi-Fi/leased-line internet bandwidth, and student-to-computer ratio.',
          metrics: [
            {
              id: 'm-4-3-1',
              code: '4.3.1',
              name: 'Institution frequently updates its IT facilities and provides sufficient bandwidth for internet connection',
              metricType: 'QlM',
              weightage: 20,
              description: 'ISP leased-line bills showing bandwidth (Mbps/Gbps), campus Wi-Fi topology, and IT upgrade invoices.',
              subMetrics: [
                { id: 'sm-4-3-1-a', code: '4.3.1.A', name: 'Internet Bandwidth Invoices & IT Upgrade Register', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'm-4-3-2',
              code: '4.3.2',
              name: 'Student – Computer ratio (Data for the latest completed academic year)',
              metricType: 'QnM',
              weightage: 10,
              description: 'Computer purchase bills, lab stock registers, and certified student-to-computer ratio summary.',
              subMetrics: [
                { id: 'sm-4-3-2-a', code: '4.3.2.A', name: 'Lab Computer Stock Register & Purchase Invoices', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
        {
          id: 'ki-4-4',
          code: '4.4',
          name: 'Maintenance of Campus Infrastructure',
          weightage: 20,
          description: 'Expenditure on maintenance of physical and academic support facilities.',
          metrics: [
            {
              id: 'm-4-4-1',
              code: '4.4.1',
              name: 'Percentage expenditure incurred on maintenance of physical facilities and academic support facilities excluding salary component during the last five years',
              metricType: 'QnM',
              weightage: 20,
              description: 'Audited balance sheets highlighting repairs, AMCs, lab/library maintenance, and equipment servicing.',
              subMetrics: [
                { id: 'sm-4-4-1-a', code: '4.4.1.A', name: 'Audited Maintenance Expenditure Statement (5 Years)', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },

    // CRITERION 5 — 140
    {
      id: 'crit-5',
      code: 'Criterion 5',
      name: 'Student Support and Progression',
      weightage: 140,
      description: 'Scholarships, capacity building, competitive exam coaching, grievance redressal, placements, sports/cultural awards, and alumni.',
      indicators: [
        {
          id: 'ki-5-1',
          code: '5.1',
          name: 'Student Support',
          weightage: 50,
          description: 'Scholarships/freeships, skill enhancement programs, career counseling, and statutory grievance cells.',
          metrics: [
            {
              id: 'm-5-1-1',
              code: '5.1.1',
              name: 'Percentage of students benefited by scholarships and freeships provided by the institution, government and non-government bodies during the last five years',
              metricType: 'QnM',
              weightage: 20,
              description: 'Government scholarship sanction letters and year-wise beneficiary lists certified by Principal.',
              subMetrics: [
                { id: 'sm-5-1-1-a', code: '5.1.1.A', name: 'Scholarship Sanction Orders & Beneficiary Roster', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
            {
              id: 'm-5-1-2',
              code: '5.1.2',
              name: 'Capacity development and skills enhancement activities organised (Soft skills, Language & communication, Life skills, Awareness of trends in technology)',
              metricType: 'QlM',
              weightage: 10,
              description: 'Event reports, brochures, attendance sheets, and photos for all 4 skill categories.',
              subMetrics: [
                { id: 'sm-5-1-2-a', code: '5.1.2.A', name: 'Skill Enhancement & Capacity Building Reports', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'm-5-1-3',
              code: '5.1.3',
              name: 'Percentage of students benefitted by guidance for competitive examinations and career counseling offered by the Institution during the last five years',
              metricType: 'QnM',
              weightage: 10,
              description: 'Career counseling session schedules, competitive exam coaching attendance, and resource person logs.',
              subMetrics: [
                { id: 'sm-5-1-3-a', code: '5.1.3.A', name: 'Career Counseling & Competitive Exam Guidance Reports', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
            {
              id: 'm-5-1-4',
              code: '5.1.4',
              name: 'The institution adopts transparent mechanism for timely redressal of student grievances including sexual harassment and ragging cases',
              metricType: 'QnM',
              weightage: 10,
              description: 'ICC, Anti-Ragging, and Student Grievance Cell constitution orders, policy proofs, and annual minutes.',
              subMetrics: [
                { id: 'sm-5-1-4-a', code: '5.1.4.A', name: 'ICC, Anti-Ragging & Grievance Cell Orders & Minutes', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'ki-5-2',
          code: '5.2',
          name: 'Student Progression',
          weightage: 35,
          description: 'Placements, progression to higher studies, and students qualifying in state/national/international exams.',
          metrics: [
            {
              id: 'm-5-2-1',
              code: '5.2.1',
              name: 'Percentage of placement of outgoing students and students progressing to higher education during the last five years',
              metricType: 'QnM',
              weightage: 25,
              description: 'Appointment/offer letters and admission proofs/ID cards of students progressing to PG/Ph.D.',
              subMetrics: [
                { id: 'sm-5-2-1-a', code: '5.2.1.A', name: 'Placement Offer Letters & Higher Education Admission Proofs', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
            {
              id: 'm-5-2-2',
              code: '5.2.2',
              name: 'Percentage of students qualifying in state/national/international level examinations during the last five years (NET/SLET/GATE/CAT/GRE/Civil Services etc.)',
              metricType: 'QnM',
              weightage: 10,
              description: 'Qualifying exam scorecards/certificates and year-wise summary list.',
              subMetrics: [
                { id: 'sm-5-2-2-a', code: '5.2.2.A', name: 'Student Competitive Exam Qualifying Certificates', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'ki-5-3',
          code: '5.3',
          name: 'Student Participation and Activities',
          weightage: 45,
          description: 'Medals/awards in sports & cultural events and annual participation in sports & cultural programs.',
          metrics: [
            {
              id: 'm-5-3-1',
              code: '5.3.1',
              name: 'Number of awards/medals for outstanding performance in sports/cultural activities at University/state/national/international level during the last five years',
              metricType: 'QnM',
              weightage: 25,
              description: 'E-copies of award/medal certificates with event level and year.',
              subMetrics: [
                { id: 'sm-5-3-1-a', code: '5.3.1.A', name: 'Sports & Cultural Award / Medal Certificates', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'm-5-3-2',
              code: '5.3.2',
              name: 'Average number of sports and cultural programs in which students of the Institution participated during last five years',
              metricType: 'QnM',
              weightage: 20,
              description: 'Event reports, circulars, participant lists, and photos of annual sports & cultural fests.',
              subMetrics: [
                { id: 'sm-5-3-2-a', code: '5.3.2.A', name: 'Annual Sports & Cultural Participation Reports', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
        {
          id: 'ki-5-4',
          code: '5.4',
          name: 'Alumni Engagement',
          weightage: 10,
          description: 'Registered Alumni Association contributing financially and non-financially to institutional growth.',
          metrics: [
            {
              id: 'm-5-4-1',
              code: '5.4.1',
              name: 'There is a registered Alumni Association that contributes significantly to the development of the institution through financial and/or other support services',
              metricType: 'QlM',
              weightage: 10,
              description: 'Society registration certificate of Alumni Association, meeting minutes, and contribution proofs.',
              subMetrics: [
                { id: 'sm-5-4-1-a', code: '5.4.1.A', name: 'Alumni Registration Certificate & Contribution Dossier', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },

    // CRITERION 6 — 100
    {
      id: 'crit-6',
      code: 'Criterion 6',
      name: 'Governance, Leadership and Management',
      weightage: 100,
      description: 'Vision & participative leadership, perspective plan, e-governance, faculty welfare & FDPs, financial audits, and IQAC.',
      indicators: [
        {
          id: 'ki-6-1',
          code: '6.1',
          name: 'Institutional Vision and Leadership',
          weightage: 15,
          description: 'Governance aligned with vision/mission, NEP implementation, decentralization, and participative management.',
          metrics: [
            {
              id: 'm-6-1-1',
              code: '6.1.1',
              name: 'The institutional governance and leadership are in accordance with the vision and mission of the Institution and visible in NEP implementation, decentralization and participative governance',
              metricType: 'QlM',
              weightage: 15,
              description: 'CDC/Governing Body minutes, committee composition circulars, and NEP implementation roadmap.',
              subMetrics: [
                { id: 'sm-6-1-1-a', code: '6.1.1.A', name: 'Governing Body / CDC Minutes & Decentralization Matrix', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'ki-6-2',
          code: '6.2',
          name: 'Strategy Development and Deployment',
          weightage: 12,
          description: 'Perspective plan deployment, organogram/service rules, and e-governance across institutional operations.',
          metrics: [
            {
              id: 'm-6-2-1',
              code: '6.2.1',
              name: 'The institutional perspective plan is effectively deployed and functioning of institutional bodies is effective as visible from policies, administrative setup, appointment and service rules',
              metricType: 'QlM',
              weightage: 8,
              description: 'Approved 5-year Institutional Perspective Plan, organogram, and HR service rules.',
              subMetrics: [
                { id: 'sm-6-2-1-a', code: '6.2.1.A', name: 'Perspective Plan, Organogram & Service Rules', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'm-6-2-2',
              code: '6.2.2',
              name: 'Institution implements e-governance in its operations (Administration, Finance and Accounts, Student Admission and Support, Examination)',
              metricType: 'QnM',
              weightage: 4,
              description: 'ERP/CMS screenshots, vendor invoices/AMC contracts, and annual e-governance report approved by GB.',
              subMetrics: [
                { id: 'sm-6-2-2-a', code: '6.2.2.A', name: 'E-Governance Policy, ERP Invoices & Portal Screenshots', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'ki-6-3',
          code: '6.3',
          name: 'Faculty Empowerment Strategies',
          weightage: 33,
          description: 'Staff welfare & appraisal, financial support for conferences, and FDP/administrative training participation.',
          metrics: [
            {
              id: 'm-6-3-1',
              code: '6.3.1',
              name: 'The institution has performance appraisal system, effective welfare measures for teaching and non-teaching staff and avenues for career development/progression',
              metricType: 'QlM',
              weightage: 8,
              description: 'PBAS/CAS appraisal forms, staff welfare policy, PF/insurance/credit society proofs.',
              subMetrics: [
                { id: 'sm-6-3-1-a', code: '6.3.1.A', name: 'Staff Welfare Policy & PBAS Performance Appraisal Formats', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'm-6-3-2',
              code: '6.3.2',
              name: 'Percentage of teachers provided with financial support to attend conferences/workshops and towards membership fee of professional bodies during the last five years',
              metricType: 'QnM',
              weightage: 10,
              description: 'Policy document, audited vouchers/bills, and year-wise beneficiary faculty list.',
              subMetrics: [
                { id: 'sm-6-3-2-a', code: '6.3.2.A', name: 'Conference Travel Grant Vouchers & Beneficiary List', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
            {
              id: 'm-6-3-3',
              code: '6.3.3',
              name: 'Percentage of teaching and non-teaching staff participating in Faculty Development Programmes (FDP), MDPs, professional development / administrative training programs during the last five years',
              metricType: 'QnM',
              weightage: 15,
              description: 'E-copies of FDP/orientation/refresher/administrative training certificates.',
              subMetrics: [
                { id: 'sm-6-3-3-a', code: '6.3.3.A', name: 'FDP & Administrative Training Completion Certificates', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'ki-6-4',
          code: '6.4',
          name: 'Financial Management and Resource Mobilization',
          weightage: 10,
          description: 'Resource mobilization strategies and regular internal & statutory external financial audits.',
          metrics: [
            {
              id: 'm-6-4-1',
              code: '6.4.1',
              name: 'Institution has strategies for mobilization and optimal utilization of resources and funds from various sources and conducts financial audits regularly (internal and external)',
              metricType: 'QlM',
              weightage: 10,
              description: 'CA-audited balance sheets, internal audit compliance reports, and annual budget allocations.',
              subMetrics: [
                { id: 'sm-6-4-1-a', code: '6.4.1.A', name: 'Internal & External Statutory Financial Audit Reports', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'ki-6-5',
          code: '6.5',
          name: 'Internal Quality Assurance System (IQAC)',
          weightage: 30,
          description: 'IQAC quality institutionalization, regular meetings, collaborative initiatives, NIRF, and ISO/AAA audits.',
          metrics: [
            {
              id: 'm-6-5-1',
              code: '6.5.1',
              name: 'Internal Quality Assurance Cell (IQAC) has contributed significantly for institutionalizing the quality assurance strategies and processes',
              metricType: 'QlM',
              weightage: 15,
              description: 'IQAC meeting minutes, ATRs, incremental quality improvements, and Academic & Administrative Audits (AAA).',
              subMetrics: [
                { id: 'sm-6-5-1-a', code: '6.5.1.A', name: 'IQAC Minutes, Action Taken Reports & AAA Audit Reports', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'm-6-5-2',
              code: '6.5.2',
              name: 'Quality assurance initiatives of the institution include Regular IQAC meetings, Collaborative quality initiatives, Participation in NIRF, and ISO/NBA/AAA quality audits',
              metricType: 'QnM',
              weightage: 15,
              description: 'NIRF participation proof, ISO certificate, AAA external peer report, and IQAC workshop records.',
              subMetrics: [
                { id: 'sm-6-5-2-a', code: '6.5.2.A', name: 'NIRF Submission, ISO Certificate & Quality Audit Proofs', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },

    // CRITERION 7 — 100
    {
      id: 'crit-7',
      code: 'Criterion 7',
      name: 'Institutional Values and Best Practices',
      weightage: 100,
      description: 'Gender equity, green energy & barrier-free campus, environment audits, inclusivity, two best practices, and distinctiveness.',
      indicators: [
        {
          id: 'ki-7-1',
          code: '7.1',
          name: 'Institutional Values and Social Responsibilities',
          weightage: 50,
          description: 'Gender audit, alternate energy/waste/water/Divyangjan facilities, green/energy audits, and inclusive campus.',
          metrics: [
            {
              id: 'm-7-1-1',
              code: '7.1.1',
              name: 'Institution has initiated the Gender Audit and measures for the promotion of gender equity during the last five years',
              metricType: 'QlM',
              weightage: 10,
              description: 'Annual gender sensitization action plan, gender audit report, safety/CCTV/common room proofs.',
              subMetrics: [
                { id: 'sm-7-1-1-a', code: '7.1.1.A', name: 'Gender Audit Report & Gender Sensitization Action Plan', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'm-7-1-2',
              code: '7.1.2',
              name: 'The Institution has facilities and initiatives for Alternate sources of energy, Waste management, Water conservation, Green campus initiatives, and Disabled-friendly barrier-free environment',
              metricType: 'QnM',
              weightage: 20,
              description: 'Geotagged photos & bills of solar plant, LEDs, rainwater harvesting, ramps/lifts, and green policies.',
              subMetrics: [
                { id: 'sm-7-1-2-a', code: '7.1.2.A', name: 'Solar, Rainwater Harvesting & Barrier-Free Campus Proofs', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'm-7-1-3',
              code: '7.1.3',
              name: 'Quality audits on environment and energy regularly undertaken by the Institution (Green Audit, Energy Audit, Clean & Green Campus, Beyond-campus activities)',
              metricType: 'QnM',
              weightage: 10,
              description: 'Certified third-party Green, Energy, and Environment Audit reports and green campus awards.',
              subMetrics: [
                { id: 'sm-7-1-3-a', code: '7.1.3.A', name: 'Certified Green Audit & Energy Audit Reports', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'm-7-1-4',
              code: '7.1.4',
              name: 'Describe the Institutional efforts/initiatives in providing an inclusive environment (cultural, regional, linguistic, socioeconomic harmony) and sensitization to constitutional obligations',
              metricType: 'QlM',
              weightage: 10,
              description: 'Code of conduct handbook, commemorative days, Constitution Day & harmony event reports.',
              subMetrics: [
                { id: 'sm-7-1-4-a', code: '7.1.4.A', name: 'Inclusivity Initiatives & Constitutional Values Event Reports', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'ki-7-2',
          code: '7.2',
          name: 'Best Practices',
          weightage: 30,
          description: 'Two flagship institutional best practices documented in prescribed NAAC format.',
          metrics: [
            {
              id: 'm-7-2-1',
              code: '7.2.1',
              name: 'Describe two best practices successfully implemented by the Institution as per NAAC format provided in the Manual',
              metricType: 'QlM',
              weightage: 30,
              description: 'Complete Best Practice 1 & 2 dossiers (Title, Objectives, Context, Practice, Evidence of Success).',
              subMetrics: [
                { id: 'sm-7-2-1-a', code: '7.2.1.A', name: 'Best Practice 1 & 2 Complete Dossiers with Outcomes', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'ki-7-3',
          code: '7.3',
          name: 'Institutional Distinctiveness',
          weightage: 20,
          description: 'Performance of the institution in one area distinctive to its priority and thrust.',
          metrics: [
            {
              id: 'm-7-3-1',
              code: '7.3.1',
              name: 'Portray the performance of the Institution in one area distinctive to its priority and thrust within 1000 words',
              metricType: 'QlM',
              weightage: 20,
              description: 'Institutional Distinctiveness narrative supported by measurable outcome evidence.',
              subMetrics: [
                { id: 'sm-7-3-1-a', code: '7.3.1.A', name: 'Institutional Distinctiveness Vision & Outcome Evidence', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------------
// 2. TEMPLATE: Autonomous College (Official NAAC Revised RAF - 7 Criteria, 34 KIs = 1000)
// ---------------------------------------------------------------------------------
export const AUTONOMOUS_7_CRITERIA_TEMPLATE: NaacFrameworkProfile = {
  id: 'template-autonomous-7',
  name: 'Autonomous College Manual (7 Criteria RAF)',
  type: 'autonomous_7',
  institutionType: 'autonomous',
  editionYear: 'NAAC Autonomous RAF 2023',
  description:
    'Official NAAC accreditation manual for UGC-conferred Autonomous Colleges featuring own Board of Studies (BoS), syllabus revision, CBCS, Controller of Examinations (CoE), seed money, and consultancy (7 Criteria • 34 Key Indicators • 1000 Weightage).',
  totalWeightage: 1000,
  criteria: [
    // CRITERION 1 — 150 (Higher than Affiliated's 100 due to Curriculum Design Autonomy)
    {
      id: 'auto-crit-1',
      code: 'Criterion 1',
      name: 'Curricular Aspects',
      weightage: 150,
      description:
        'Curriculum design & syllabus revision via own Board of Studies (BoS) & Academic Council, CBCS academic flexibility, enrichment, and stakeholder syllabus feedback.',
      indicators: [
        {
          id: 'auto-ki-1-1',
          code: '1.1',
          name: 'Curriculum Design and Development',
          weightage: 50,
          description: 'Autonomy in designing relevant curricula, BoS syllabus revisions, and employability/skill-focused courses.',
          metrics: [
            {
              id: 'auto-m-1-1-1',
              code: '1.1.1',
              name: 'Curricula developed and implemented have relevance to the local, national, regional and global developmental needs which is reflected in Programme Outcomes (POs), PSOs and COs',
              metricType: 'QlM',
              weightage: 15,
              description: 'Academic Council & BoS syllabus approval minutes and PO-PSO-CO alignment matrices.',
              subMetrics: [
                { id: 'auto-sm-1-1-1-a', code: '1.1.1.A', name: 'Academic Council & Board of Studies (BoS) Minutes', isMandatory: true, evidenceTypes: ['pdf'] },
                { id: 'auto-sm-1-1-1-b', code: '1.1.1.B', name: 'PO / PSO / CO Mapping Matrix with Need Analysis', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
            {
              id: 'auto-m-1-1-2',
              code: '1.1.2',
              name: 'Percentage of Programmes where syllabus revision was carried out during the last five years',
              metricType: 'QnM',
              weightage: 20,
              description: 'BoS comparative charts showing >= 20% syllabus revision across autonomous programs.',
              subMetrics: [
                { id: 'auto-sm-1-1-2-a', code: '1.1.2.A', name: 'BoS Approved Comparative Syllabus Revision Statement', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
            {
              id: 'auto-m-1-1-3',
              code: '1.1.3',
              name: 'Average percentage of courses having focus on employability / entrepreneurship / skill development offered by the institution during the last five years',
              metricType: 'QnM',
              weightage: 15,
              description: 'Mapping of all autonomous courses with employability, entrepreneurship, or skill outcomes.',
              subMetrics: [
                { id: 'auto-sm-1-1-3-a', code: '1.1.3.A', name: 'Employability / Entrepreneurship / Skill Course Mapping List', isMandatory: true, evidenceTypes: ['xlsx', 'pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-1-2',
          code: '1.2',
          name: 'Academic Flexibility',
          weightage: 40,
          description: 'Introduction of new courses across programs and full CBCS / elective course system.',
          metrics: [
            {
              id: 'auto-m-1-2-1',
              code: '1.2.1',
              name: 'Percentage of new courses introduced of the total number of courses across all programs offered during the last five years',
              metricType: 'QnM',
              weightage: 20,
              description: 'List of newly introduced courses with course codes and BoS / Academic Council approval.',
              subMetrics: [
                { id: 'auto-sm-1-2-1-a', code: '1.2.1.A', name: 'New Courses List Approved by Academic Council', isMandatory: true, evidenceTypes: ['xlsx', 'pdf'] },
              ],
            },
            {
              id: 'auto-m-1-2-2',
              code: '1.2.2',
              name: 'Percentage of Programmes in which Choice Based Credit System (CBCS) / elective course system has been implemented',
              metricType: 'QnM',
              weightage: 20,
              description: 'Autonomous CBCS regulations, credit structure, and elective course baskets.',
              subMetrics: [
                { id: 'auto-sm-1-2-2-a', code: '1.2.2.A', name: 'CBCS Regulations & Program Credit Structure Handbook', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-1-3',
          code: '1.3',
          name: 'Curriculum Enrichment',
          weightage: 40,
          description: 'Cross-cutting themes, value-added life skill courses, and student field projects/internships.',
          metrics: [
            {
              id: 'auto-m-1-3-1',
              code: '1.3.1',
              name: 'Institution integrates crosscutting issues relevant to Professional Ethics, Gender, Human Values, Environment and Sustainability into the Curriculum',
              metricType: 'QlM',
              weightage: 10,
              description: 'Syllabus extracts integrating cross-cutting themes and value education.',
              subMetrics: [
                { id: 'auto-sm-1-3-1-a', code: '1.3.1.A', name: 'Cross-Cutting Issues Course Mapping & Syllabus Proofs', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-1-3-2',
              code: '1.3.2',
              name: 'Number of value-added courses for imparting transferable and life skills offered during last five years',
              metricType: 'QnM',
              weightage: 15,
              description: 'List of value-added courses (>= 30 hours), brochures, and student completion lists.',
              subMetrics: [
                { id: 'auto-sm-1-3-2-a', code: '1.3.2.A', name: 'Value-Added Course Brochures & Completion Rosters', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
            {
              id: 'auto-m-1-3-3',
              code: '1.3.3',
              name: 'Percentage of students undertaking field projects / research projects / internships (Data for the latest completed academic year)',
              metricType: 'QnM',
              weightage: 15,
              description: 'Program-wise student internship letters, research project reports, and field study logs.',
              subMetrics: [
                { id: 'auto-sm-1-3-3-a', code: '1.3.3.A', name: 'Student Field / Research Project & Internship Certificates', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-1-4',
          code: '1.4',
          name: 'Feedback System',
          weightage: 20,
          description: 'Structured syllabus design & review feedback from stakeholders and action taken via BoS.',
          metrics: [
            {
              id: 'auto-m-1-4-1',
              code: '1.4.1',
              name: 'Structured feedback for design and review of syllabus – semester-wise / year-wise is received from Students, Teachers, Employers, and Alumni',
              metricType: 'QnM',
              weightage: 10,
              description: 'Stakeholder curriculum feedback forms and BoS review inputs.',
              subMetrics: [
                { id: 'auto-sm-1-4-1-a', code: '1.4.1.A', name: 'Syllabus Design Feedback Forms & Summary Report', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-1-4-2',
              code: '1.4.2',
              name: 'Feedback processes of the institution: collected, analysed, action taken, communicated to BoS/Academic Council and hosted on website',
              metricType: 'QnM',
              weightage: 10,
              description: 'Action Taken Reports (ATR) approved by BoS/Academic Council with live website link.',
              subMetrics: [
                { id: 'auto-sm-1-4-2-a', code: '1.4.2.A', name: 'Curriculum Feedback ATR & Website URL Proof', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },

    // CRITERION 2 — 300 (Includes Autonomous Controller of Examinations 2.5.1–2.5.3)
    {
      id: 'auto-crit-2',
      code: 'Criterion 2',
      name: 'Teaching-Learning and Evaluation',
      weightage: 300,
      description: 'Enrolment, diversity, student-centric pedagogy, faculty profile, Autonomous Controller of Examinations (CoE) reforms, outcomes, and SSS.',
      indicators: [
        {
          id: 'auto-ki-2-1',
          code: '2.1',
          name: 'Student Enrolment and Profile',
          weightage: 30,
          metrics: [
            {
              id: 'auto-m-2-1-1',
              code: '2.1.1',
              name: 'Enrolment percentage (Average of last five years)',
              metricType: 'QnM',
              weightage: 15,
              subMetrics: [
                { id: 'auto-sm-2-1-1-a', code: '2.1.1.A', name: 'Sanctioned Intake & Admitted Student Register', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
            {
              id: 'auto-m-2-1-2',
              code: '2.1.2',
              name: 'Percentage of seats filled against reserved categories (SC, ST, OBC, Divyangjan etc.) as per applicable reservation policy',
              metricType: 'QnM',
              weightage: 15,
              subMetrics: [
                { id: 'auto-sm-2-1-2-a', code: '2.1.2.A', name: 'Category-wise Admitted Students Roster', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-2-2',
          code: '2.2',
          name: 'Catering to Student Diversity',
          weightage: 40,
          metrics: [
            {
              id: 'auto-m-2-2-1',
              code: '2.2.1',
              name: 'The institution assesses the learning levels of the students and organises special Programmes for advanced learners and slow learners',
              metricType: 'QlM',
              weightage: 20,
              subMetrics: [
                { id: 'auto-sm-2-2-1-a', code: '2.2.1.A', name: 'Bridge Courses, Remedial Coaching & Advanced Learner Logs', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-2-2-2',
              code: '2.2.2',
              name: 'Student – Full time Teacher Ratio (Data for the latest completed academic year)',
              metricType: 'QnM',
              weightage: 20,
              subMetrics: [
                { id: 'auto-sm-2-2-2-a', code: '2.2.2.A', name: 'Certified Student-Teacher Ratio Statement', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-2-3',
          code: '2.3',
          name: 'Teaching-Learning Process',
          weightage: 40,
          metrics: [
            {
              id: 'auto-m-2-3-1',
              code: '2.3.1',
              name: 'Student centric methods (experiential, participative and problem-solving methodologies) are used for enhancing learning experiences',
              metricType: 'QlM',
              weightage: 15,
              subMetrics: [
                { id: 'auto-sm-2-3-1-a', code: '2.3.1.A', name: 'Experiential & Problem-Solving Pedagogy Evidence', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-2-3-2',
              code: '2.3.2',
              name: 'Teachers use ICT enabled tools including online resources for effective teaching and learning process',
              metricType: 'QlM',
              weightage: 15,
              subMetrics: [
                { id: 'auto-sm-2-3-2-a', code: '2.3.2.A', name: 'LMS Analytics, Smart Classroom & E-Content Repository', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-2-3-3',
              code: '2.3.3',
              name: 'Ratio of students to mentor for academic and other related issues (Data for the latest completed academic year)',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-2-3-3-a', code: '2.3.3.A', name: 'Mentor-Mentee Allocation List & Counseling Logs', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-2-4',
          code: '2.4',
          name: 'Teacher Profile and Quality',
          weightage: 50,
          metrics: [
            {
              id: 'auto-m-2-4-1',
              code: '2.4.1',
              name: 'Percentage of full-time teachers against sanctioned posts during the last five years',
              metricType: 'QnM',
              weightage: 15,
              subMetrics: [
                { id: 'auto-sm-2-4-1-a', code: '2.4.1.A', name: 'Sanctioned Posts & Full-Time Faculty Roster', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-2-4-2',
              code: '2.4.2',
              name: 'Percentage of full time teachers with Ph.D./D.M./M.Ch./D.N.B./D.Sc./D.Litt. during the last five years',
              metricType: 'QnM',
              weightage: 20,
              subMetrics: [
                { id: 'auto-sm-2-4-2-a', code: '2.4.2.A', name: 'Faculty Ph.D. Degree Certificates & Notifications', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-2-4-3',
              code: '2.4.3',
              name: 'Average teaching experience of full time teachers in the same institution (Data for the latest completed academic year)',
              metricType: 'QnM',
              weightage: 15,
              subMetrics: [
                { id: 'auto-sm-2-4-3-a', code: '2.4.3.A', name: 'Faculty Service & Experience Verification Register', isMandatory: true, evidenceTypes: ['xlsx', 'pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-2-5',
          code: '2.5',
          name: 'Evaluation Process and Reforms (CoE Autonomy)',
          weightage: 40,
          description: 'Autonomous Controller of Examinations (CoE) turnaround time, grievance ratio, and Examination Management System (EMS) automation.',
          metrics: [
            {
              id: 'auto-m-2-5-1',
              code: '2.5.1',
              name: 'Average number of days from the date of last semester-end / year-end examination till the declaration of results during the last five years',
              metricType: 'QnM',
              weightage: 15,
              description: 'Controller of Examinations (CoE) certified exam completion vs. result declaration date register.',
              subMetrics: [
                { id: 'auto-sm-2-5-1-a', code: '2.5.1.A', name: 'CoE Result Declaration Turnaround Report (5 Years)', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
            {
              id: 'auto-m-2-5-2',
              code: '2.5.2',
              name: 'Average percentage of student complaints / grievances about evaluation against total number appeared in the examinations during the last five years',
              metricType: 'QnM',
              weightage: 10,
              description: 'Revaluation, photocopy, and examination grievance register signed by CoE.',
              subMetrics: [
                { id: 'auto-sm-2-5-2-a', code: '2.5.2.A', name: 'CoE Revaluation & Evaluation Grievance Summary', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-2-5-3',
              code: '2.5.3',
              name: 'IT integration and reforms in the examination procedures and processes (continuous internal assessment, automation, question bank, barcoding) in Examination Management System',
              metricType: 'QlM',
              weightage: 15,
              description: 'Autonomous Examination Manual, EMS automation screenshots, barcoded answer scripts & digital valuation proofs.',
              subMetrics: [
                { id: 'auto-sm-2-5-3-a', code: '2.5.3.A', name: 'Autonomous Examination Manual & EMS Automation Proofs', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-2-6',
          code: '2.6',
          name: 'Student Performance and Learning Outcomes',
          weightage: 50,
          metrics: [
            {
              id: 'auto-m-2-6-1',
              code: '2.6.1',
              name: 'Programme and course outcomes for all Programmes offered by the institution are stated and displayed on website and communicated to teachers and students',
              metricType: 'QlM',
              weightage: 15,
              subMetrics: [
                { id: 'auto-sm-2-6-1-a', code: '2.6.1.A', name: 'PO / PSO / CO Statements & Website Link', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-2-6-2',
              code: '2.6.2',
              name: 'Attainment of Programme outcomes and course outcomes are evaluated by the institution',
              metricType: 'QlM',
              weightage: 15,
              subMetrics: [
                { id: 'auto-sm-2-6-2-a', code: '2.6.2.A', name: 'OBE Attainment Calculation Reports & Closing-the-Loop ATR', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
            {
              id: 'auto-m-2-6-3',
              code: '2.6.3',
              name: 'Pass percentage of Students (Data for the latest completed academic year — certified by CoE)',
              metricType: 'QnM',
              weightage: 20,
              subMetrics: [
                { id: 'auto-sm-2-6-3-a', code: '2.6.3.A', name: 'CoE Certified Final-Year Examination Pass Gazette', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-2-7',
          code: '2.7',
          name: 'Student Satisfaction Survey',
          weightage: 50,
          metrics: [
            {
              id: 'auto-m-2-7-1',
              code: '2.7.1',
              name: 'Online student satisfaction survey regarding teaching learning process',
              metricType: 'QnM',
              weightage: 50,
              subMetrics: [
                { id: 'auto-sm-2-7-1-a', code: '2.7.1.A', name: 'Student Database Uploaded for NAAC SSS', isMandatory: true, evidenceTypes: ['xlsx'] },
              ],
            },
          ],
        },
      ],
    },

    // CRITERION 3 — 150 (Higher than Affiliated's 110 — includes Seed Money, Consultancy, Plagiarism Code)
    {
      id: 'auto-crit-3',
      code: 'Criterion 3',
      name: 'Research, Innovations and Extension',
      weightage: 150,
      description: 'Promotion of research & seed money, extramural grants, incubation, plagiarism ethics, Ph.D. supervision, consultancy, extension, and collaborations.',
      indicators: [
        {
          id: 'auto-ki-3-1',
          code: '3.1',
          name: 'Promotion of Research and Facilities',
          weightage: 20,
          metrics: [
            {
              id: 'auto-m-3-1-1',
              code: '3.1.1',
              name: 'The institution Research facilities are frequently updated and there is a well-defined policy for promotion of research uploaded on institutional website',
              metricType: 'QlM',
              weightage: 5,
              subMetrics: [
                { id: 'auto-sm-3-1-1-a', code: '3.1.1.A', name: 'Research Promotion Policy & Recognized Research Centre Letters', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-3-1-2',
              code: '3.1.2',
              name: 'The institution provides seed money to its teachers for research (average per year in INR Lakhs)',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-3-1-2-a', code: '3.1.2.A', name: 'Seed Money Sanction Orders & Audited Expenditure Statements', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-3-1-3',
              code: '3.1.3',
              name: 'Percentage of teachers awarded national / international fellowship for advanced studies / research during the last five years',
              metricType: 'QnM',
              weightage: 5,
              subMetrics: [
                { id: 'auto-sm-3-1-3-a', code: '3.1.3.A', name: 'Faculty Fellowship Award Letters', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-3-2',
          code: '3.2',
          name: 'Resource Mobilization for Research',
          weightage: 15,
          metrics: [
            {
              id: 'auto-m-3-2-1',
              code: '3.2.1',
              name: 'Grants received from Government and non-governmental agencies for research projects, endowments, Chairs during the last five years',
              metricType: 'QnM',
              weightage: 5,
              subMetrics: [
                { id: 'auto-sm-3-2-1-a', code: '3.2.1.A', name: 'Extramural Research Grant Sanction Letters', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-3-2-2',
              code: '3.2.2',
              name: 'Percentage of teachers having research projects during the last five years',
              metricType: 'QnM',
              weightage: 5,
              subMetrics: [
                { id: 'auto-sm-3-2-2-a', code: '3.2.2.A', name: 'Principal Investigator (PI) Funded Projects Roster', isMandatory: true, evidenceTypes: ['xlsx', 'pdf'] },
              ],
            },
            {
              id: 'auto-m-3-2-3',
              code: '3.2.3',
              name: 'Percentage of teachers recognised as research guides',
              metricType: 'QnM',
              weightage: 5,
              subMetrics: [
                { id: 'auto-sm-3-2-3-a', code: '3.2.3.A', name: 'University Ph.D. Guide Recognition Letters', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-3-3',
          code: '3.3',
          name: 'Innovation Ecosystem',
          weightage: 20,
          metrics: [
            {
              id: 'auto-m-3-3-1',
              code: '3.3.1',
              name: 'Institution has created an ecosystem for innovations including Incubation centre and other initiatives for creation and transfer of knowledge',
              metricType: 'QlM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-3-3-1-a', code: '3.3.1.A', name: 'Incubation Centre, Patents & Startup Transfer Reports', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-3-3-2',
              code: '3.3.2',
              name: 'Number of workshops/seminars conducted on Research Methodology, Intellectual Property Rights (IPR), entrepreneurship and skills development',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-3-3-2-a', code: '3.3.2.A', name: 'RM, IPR & Entrepreneurship Workshops Compendium', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-3-4',
          code: '3.4',
          name: 'Research Publications and Awards',
          weightage: 35,
          metrics: [
            {
              id: 'auto-m-3-4-1',
              code: '3.4.1',
              name: 'The Institution ensures implementation of its stated Code of Ethics to check malpractices and plagiarism in Research',
              metricType: 'QnM',
              weightage: 5,
              subMetrics: [
                { id: 'auto-sm-3-4-1-a', code: '3.4.1.A', name: 'Research Ethics Policy & Plagiarism Software (Turnitin/DrillBit) Proof', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-3-4-2',
              code: '3.4.2',
              name: 'Number of Ph.D.s registered per eligible teacher during the last five years',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-3-4-2-a', code: '3.4.2.A', name: 'Ph.D. Scholar Registration Letters & Supervisor Mapping', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
            {
              id: 'auto-m-3-4-3',
              code: '3.4.3',
              name: 'Number of research papers per teacher in the Journals notified on UGC website during the last five years',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-3-4-3-a', code: '3.4.3.A', name: 'UGC-CARE / Scopus / WoS Publications Master List', isMandatory: true, evidenceTypes: ['xlsx', 'pdf'] },
              ],
            },
            {
              id: 'auto-m-3-4-4',
              code: '3.4.4',
              name: 'Number of books and chapters in edited volumes / books published per teacher during the last five years',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-3-4-4-a', code: '3.4.4.A', name: 'Published Books & Chapters ISBN Proofs', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-3-5',
          code: '3.5',
          name: 'Consultancy',
          weightage: 10,
          metrics: [
            {
              id: 'auto-m-3-5-1',
              code: '3.5.1',
              name: 'Revenue generated from consultancy and corporate training during the last five years (INR in Lakhs)',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-3-5-1-a', code: '3.5.1.A', name: 'Audited Consultancy & Corporate Training Revenue Statements', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-3-6',
          code: '3.6',
          name: 'Extension Activities',
          weightage: 30,
          metrics: [
            {
              id: 'auto-m-3-6-1',
              code: '3.6.1',
              name: 'Extension activities are carried out in the neighborhood community, sensitizing students to social issues, for their holistic development',
              metricType: 'QlM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-3-6-1-a', code: '3.6.1.A', name: 'Neighborhood Community Extension Impact Report', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-3-6-2',
              code: '3.6.2',
              name: 'Number of awards and recognition received for extension activities from Government / Government recognised bodies',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-3-6-2-a', code: '3.6.2.A', name: 'Government Extension Awards & Appreciation Letters', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-3-6-3',
              code: '3.6.3',
              name: 'Number of extension and outreach programs conducted by the institution through NSS/NCC/Red Cross during the last five years',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-3-6-3-a', code: '3.6.3.A', name: 'NSS / NCC Outreach Activity Reports & Attendance', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-3-7',
          code: '3.7',
          name: 'Collaboration',
          weightage: 20,
          metrics: [
            {
              id: 'auto-m-3-7-1',
              code: '3.7.1',
              name: 'Number of Collaborative activities per year for research / faculty exchange / student exchange / internship / on-the-job training / project work',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-3-7-1-a', code: '3.7.1.A', name: 'Collaborative Research & Exchange Activity Proofs', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-3-7-2',
              code: '3.7.2',
              name: 'Number of functional MoUs with institutions of national, international importance, other institutions, industries, corporate houses etc.',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-3-7-2-a', code: '3.7.2.A', name: 'Functional MoUs & Annual Executed Deliverables', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },

    // CRITERION 4 — 100
    {
      id: 'auto-crit-4',
      code: 'Criterion 4',
      name: 'Infrastructure and Learning Resources',
      weightage: 100,
      description: 'Physical facilities, automated library & e-resources, IT infrastructure & bandwidth, and campus maintenance.',
      indicators: [
        {
          id: 'auto-ki-4-1',
          code: '4.1',
          name: 'Physical Facilities',
          weightage: 30,
          metrics: [
            {
              id: 'auto-m-4-1-1',
              code: '4.1.1',
              name: 'The Institution has adequate infrastructure and physical facilities for teaching-learning (classrooms, laboratories, computing equipment, sports & cultural venues)',
              metricType: 'QlM',
              weightage: 15,
              subMetrics: [
                { id: 'auto-sm-4-1-1-a', code: '4.1.1.A', name: 'Infrastructure Master Inventory & Geotagged Photos', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-4-1-2',
              code: '4.1.2',
              name: 'Percentage of expenditure excluding salary for infrastructure augmentation during the last five years',
              metricType: 'QnM',
              weightage: 15,
              subMetrics: [
                { id: 'auto-sm-4-1-2-a', code: '4.1.2.A', name: 'CA-Audited Infrastructure Augmentation Statements', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-4-2',
          code: '4.2',
          name: 'Library as a Learning Resource',
          weightage: 20,
          metrics: [
            {
              id: 'auto-m-4-2-1',
              code: '4.2.1',
              name: 'Library is automated using Integrated Library Management System (ILMS) with e-journals, e-ShodhSindhu, Shodhganga, e-books & remote access',
              metricType: 'QlM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-4-2-1-a', code: '4.2.1.A', name: 'ILMS Automation & E-Resource Subscription Proofs', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-4-2-2',
              code: '4.2.2',
              name: 'Average annual expenditure for purchase of books / e-books and subscription to journals / e-journals during the last five years',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-4-2-2-a', code: '4.2.2.A', name: 'Audited Library Purchase & E-Journal Invoices', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-4-3',
          code: '4.3',
          name: 'IT Infrastructure',
          weightage: 30,
          metrics: [
            {
              id: 'auto-m-4-3-1',
              code: '4.3.1',
              name: 'Institution has an IT policy covering Wi-Fi, cyber security, bandwidth >= 50 Mbps, and e-content development facilities (Media Centre / Lecture Capturing)',
              metricType: 'QlM',
              weightage: 15,
              subMetrics: [
                { id: 'auto-sm-4-3-1-a', code: '4.3.1.A', name: 'IT Policy, ISP Bandwidth Bills & Media Studio Proofs', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-4-3-2',
              code: '4.3.2',
              name: 'Student – Computer ratio (Data for the latest completed academic year)',
              metricType: 'QnM',
              weightage: 15,
              subMetrics: [
                { id: 'auto-sm-4-3-2-a', code: '4.3.2.A', name: 'Lab Computer Stock Register & Bills', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-4-4',
          code: '4.4',
          name: 'Maintenance of Campus Infrastructure',
          weightage: 20,
          metrics: [
            {
              id: 'auto-m-4-4-1',
              code: '4.4.1',
              name: 'Average percentage expenditure incurred on maintenance of physical facilities and academic support facilities excluding salary component',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-4-4-1-a', code: '4.4.1.A', name: 'Audited Campus Maintenance Expenditure Statements', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-4-4-2',
              code: '4.4.2',
              name: 'There are established systems and procedures for maintaining and utilizing physical, academic and support facilities (labs, library, sports, computers, classrooms)',
              metricType: 'QlM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-4-4-2-a', code: '4.4.2.A', name: 'Campus Maintenance SOPs & AMC Agreements', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },

    // CRITERION 5 — 100
    {
      id: 'auto-crit-5',
      code: 'Criterion 5',
      name: 'Student Support and Progression',
      weightage: 100,
      description: 'Scholarships, skills & competitive coaching, placements, higher studies, sports/cultural awards, student council, and alumni.',
      indicators: [
        {
          id: 'auto-ki-5-1',
          code: '5.1',
          name: 'Student Support',
          weightage: 30,
          metrics: [
            {
              id: 'auto-m-5-1-1',
              code: '5.1.1',
              name: 'Percentage of students benefited by scholarships and freeships provided by the Government and Institution during the last five years',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-5-1-1-a', code: '5.1.1.A', name: 'Scholarship Sanction Letters & Beneficiary Lists', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
            {
              id: 'auto-m-5-1-2',
              code: '5.1.2',
              name: 'Capacity development and skills enhancement activities & guidance for competitive examinations and career counselling',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-5-1-2-a', code: '5.1.2.A', name: 'Skill Enhancement & Career Counseling Reports', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-5-1-3',
              code: '5.1.3',
              name: 'Transparent mechanism for timely redressal of student grievances including sexual harassment and ragging cases',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-5-1-3-a', code: '5.1.3.A', name: 'ICC, Anti-Ragging & Student Grievance Committee Minutes', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-5-2',
          code: '5.2',
          name: 'Student Progression',
          weightage: 35,
          metrics: [
            {
              id: 'auto-m-5-2-1',
              code: '5.2.1',
              name: 'Percentage of placement of outgoing students and students progressing to higher education during the last five years',
              metricType: 'QnM',
              weightage: 25,
              subMetrics: [
                { id: 'auto-sm-5-2-1-a', code: '5.2.1.A', name: 'Offer Letters & Higher Studies Admission Proofs', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
            {
              id: 'auto-m-5-2-2',
              code: '5.2.2',
              name: 'Percentage of students qualifying in state/national/international level examinations (NET/SLET/GATE/CAT/GRE/Civil Services)',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-5-2-2-a', code: '5.2.2.A', name: 'Competitive Exam Qualifying Scorecards', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-5-3',
          code: '5.3',
          name: 'Student Participation and Activities',
          weightage: 25,
          metrics: [
            {
              id: 'auto-m-5-3-1',
              code: '5.3.1',
              name: 'Number of awards/medals for outstanding performance in sports/cultural activities at national/international level',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-5-3-1-a', code: '5.3.1.A', name: 'National / International Sports & Cultural Certificates', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-5-3-2',
              code: '5.3.2',
              name: 'Presence of an active Student Council & representation of students on academic & administrative bodies/committees (BoS, Academic Council, IQAC)',
              metricType: 'QlM',
              weightage: 5,
              subMetrics: [
                { id: 'auto-sm-5-3-2-a', code: '5.3.2.A', name: 'Student Council Constitution & Committee Nomination Orders', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-5-3-3',
              code: '5.3.3',
              name: 'Average number of sports and cultural events / competitions organised by the institution per year',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-5-3-3-a', code: '5.3.3.A', name: 'Sports & Cultural Competitions Reports', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-5-4',
          code: '5.4',
          name: 'Alumni Engagement',
          weightage: 10,
          metrics: [
            {
              id: 'auto-m-5-4-1',
              code: '5.4.1',
              name: 'Registered Alumni Association contributes significantly to institutional development through financial and non-financial support (alumni endowment, BoS inputs)',
              metricType: 'QlM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-5-4-1-a', code: '5.4.1.A', name: 'Alumni Registration, Audited Contributions & Mentorship Logs', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },

    // CRITERION 6 — 100
    {
      id: 'auto-crit-6',
      code: 'Criterion 6',
      name: 'Governance, Leadership and Management',
      weightage: 100,
      description: 'Autonomous statutory bodies (Governing Body, Academic Council, Finance Committee, BoS), e-governance, faculty empowerment, finance, and IQAC.',
      indicators: [
        {
          id: 'auto-ki-6-1',
          code: '6.1',
          name: 'Institutional Vision and Leadership',
          weightage: 15,
          metrics: [
            {
              id: 'auto-m-6-1-1',
              code: '6.1.1',
              name: 'Governance of the autonomous institution reflects effective leadership through Governing Body, Academic Council, Board of Studies and Finance Committee',
              metricType: 'QlM',
              weightage: 15,
              subMetrics: [
                { id: 'auto-sm-6-1-1-a', code: '6.1.1.A', name: 'Statutory Bodies (GB, Academic Council, Finance Committee) Minutes', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-6-2',
          code: '6.2',
          name: 'Strategy Development and Deployment',
          weightage: 15,
          metrics: [
            {
              id: 'auto-m-6-2-1',
              code: '6.2.1',
              name: 'The institutional Strategic / Perspective Plan is effectively deployed with organogram, autonomous statutes, and service rules',
              metricType: 'QlM',
              weightage: 8,
              subMetrics: [
                { id: 'auto-sm-6-2-1-a', code: '6.2.1.A', name: 'Strategic Plan, Organogram & Autonomous Statutes', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-6-2-2',
              code: '6.2.2',
              name: 'Implementation of e-governance in Administration, Finance & Accounts, Student Admission & Support, and Autonomous Examinations',
              metricType: 'QnM',
              weightage: 7,
              subMetrics: [
                { id: 'auto-sm-6-2-2-a', code: '6.2.2.A', name: 'ERP & CoE Exam Portal Invoices, Policy & Screenshots', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-6-3',
          code: '6.3',
          name: 'Faculty Empowerment Strategies',
          weightage: 30,
          metrics: [
            {
              id: 'auto-m-6-3-1',
              code: '6.3.1',
              name: 'Effective welfare measures for teaching and non-teaching staff and Performance Appraisal System (PBAS)',
              metricType: 'QlM',
              weightage: 8,
              subMetrics: [
                { id: 'auto-sm-6-3-1-a', code: '6.3.1.A', name: 'Staff Welfare Policy & Performance Appraisal Proofs', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-6-3-2',
              code: '6.3.2',
              name: 'Percentage of teachers provided with financial support to attend conferences/workshops and professional body memberships',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-6-3-2-a', code: '6.3.2.A', name: 'Conference Support Vouchers & Beneficiary List', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
            {
              id: 'auto-m-6-3-3',
              code: '6.3.3',
              name: 'Percentage of teaching and non-teaching staff participating in FDPs, MDPs, and administrative training programs',
              metricType: 'QnM',
              weightage: 12,
              subMetrics: [
                { id: 'auto-sm-6-3-3-a', code: '6.3.3.A', name: 'FDP & Training Participation Certificates', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-6-4',
          code: '6.4',
          name: 'Financial Management and Resource Mobilization',
          weightage: 15,
          metrics: [
            {
              id: 'auto-m-6-4-1',
              code: '6.4.1',
              name: 'Institution conducts internal and external financial audits regularly and mobilizes funds from UGC autonomy grants, government and philanthropic bodies',
              metricType: 'QlM',
              weightage: 15,
              subMetrics: [
                { id: 'auto-sm-6-4-1-a', code: '6.4.1.A', name: 'UGC Autonomy Grant Utilization & CA Audited Statements', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-6-5',
          code: '6.5',
          name: 'Internal Quality Assurance System (IQAC)',
          weightage: 25,
          metrics: [
            {
              id: 'auto-m-6-5-1',
              code: '6.5.1',
              name: 'Internal Quality Assurance Cell (IQAC) has contributed significantly for institutionalizing quality assurance strategies and Academic & Administrative Audits (AAA)',
              metricType: 'QlM',
              weightage: 15,
              subMetrics: [
                { id: 'auto-sm-6-5-1-a', code: '6.5.1.A', name: 'IQAC Minutes, External AAA Reports & ATRs', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-6-5-2',
              code: '6.5.2',
              name: 'Quality assurance initiatives: Regular IQAC meetings, NIRF participation, NBA/ISO/External peer quality audits, and collaborative quality workshops',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-6-5-2-a', code: '6.5.2.A', name: 'NIRF, ISO / NBA Certificates & Collaborative Quality Proofs', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },

    // CRITERION 7 — 100
    {
      id: 'auto-crit-7',
      code: 'Criterion 7',
      name: 'Institutional Values and Best Practices',
      weightage: 100,
      description: 'Gender equity, alternate energy & green campus, quality environment audits, inclusive environment, two best practices, and distinctiveness.',
      indicators: [
        {
          id: 'auto-ki-7-1',
          code: '7.1',
          name: 'Institutional Values and Social Responsibilities',
          weightage: 50,
          metrics: [
            {
              id: 'auto-m-7-1-1',
              code: '7.1.1',
              name: 'Measures initiated by the Institution for the promotion of gender equity and Annual Gender Audit during the last five years',
              metricType: 'QlM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-7-1-1-a', code: '7.1.1.A', name: 'Annual Gender Sensitization Plan & Gender Audit Report', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-7-1-2',
              code: '7.1.2',
              name: 'Facilities for Alternate sources of energy, Waste management, Water conservation, Green campus initiatives, and Disabled-friendly barrier-free environment',
              metricType: 'QnM',
              weightage: 20,
              subMetrics: [
                { id: 'auto-sm-7-1-2-a', code: '7.1.2.A', name: 'Solar, Waste Management, Rainwater & Barrier-Free Proofs', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-7-1-3',
              code: '7.1.3',
              name: 'Quality audits on environment and energy regularly undertaken (Green Audit, Energy Audit, Environment Audit & Beyond-campus promotion)',
              metricType: 'QnM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-7-1-3-a', code: '7.1.3.A', name: 'Third-Party Certified Green & Energy Audit Certificates', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
            {
              id: 'auto-m-7-1-4',
              code: '7.1.4',
              name: 'Institutional efforts in providing an inclusive environment and sensitization to constitutional obligations (values, rights, duties and responsibilities)',
              metricType: 'QlM',
              weightage: 10,
              subMetrics: [
                { id: 'auto-sm-7-1-4-a', code: '7.1.4.A', name: 'Code of Conduct & Constitutional Values Event Reports', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-7-2',
          code: '7.2',
          name: 'Best Practices',
          weightage: 30,
          metrics: [
            {
              id: 'auto-m-7-2-1',
              code: '7.2.1',
              name: 'Describe two best practices successfully implemented by the Institution as per NAAC format provided in the Manual',
              metricType: 'QlM',
              weightage: 30,
              subMetrics: [
                { id: 'auto-sm-7-2-1-a', code: '7.2.1.A', name: 'Best Practice 1 & 2 Reports with Success Evidence', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'auto-ki-7-3',
          code: '7.3',
          name: 'Institutional Distinctiveness',
          weightage: 20,
          metrics: [
            {
              id: 'auto-m-7-3-1',
              code: '7.3.1',
              name: 'Portray the performance of the Institution in one area distinctive to its priority and thrust within 1000 words',
              metricType: 'QlM',
              weightage: 20,
              subMetrics: [
                { id: 'auto-sm-7-3-1-a', code: '7.3.1.A', name: 'Institutional Distinctiveness Report & Outcomes', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------------
// 3. TEMPLATE: Health Sciences & Medical Colleges
// ---------------------------------------------------------------------------------
export const MEDICAL_7_CRITERIA_TEMPLATE: NaacFrameworkProfile = {
  id: 'template-medical-7',
  name: 'Health Sciences & Medical College Manual',
  type: 'medical_7',
  institutionType: 'medical',
  editionYear: 'Health Sciences Manual 2021',
  description: 'Specialized NAAC framework for Medical, Dental, Nursing, Pharmacy, and Allied Health Sciences institutions with clinical training.',
  totalWeightage: 1000,
  criteria: [
    {
      id: 'med-crit-1',
      code: 'Criterion 1',
      name: 'Curricular Aspects (Health Sciences)',
      weightage: 100,
      description: 'Competency-Based Medical Education (CBME), clinical clerkship, and medical bioethics integration.',
      indicators: [
        {
          id: 'med-ki-1-1',
          code: '1.1',
          name: 'Curriculum Planning & Clinical Integration',
          weightage: 30,
          metrics: [
            {
              id: 'med-m-1-1-1',
              code: '1.1.1',
              name: 'The Institution adheres to the Competency-Based Medical/Healthcare curriculum as mandated by NMC / DCI / INC, integrating clinical skills and medical ethics.',
              metricType: 'QlM',
              weightage: 30,
              subMetrics: [
                { id: 'med-sm-1-1-1-a', code: '1.1.1.A', name: 'Clinical Skill Lab Rotation Schedules and Logbooks', isMandatory: true, evidenceTypes: ['pdf'] },
                { id: 'med-sm-1-1-1-b', code: '1.1.1.B', name: 'Medical Ethics Committee Clearance & Workshop Records', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'med-crit-2',
      code: 'Criterion 2',
      name: 'Teaching-Learning and Clinical Training',
      weightage: 350,
      description: 'Bedside clinics, simulation lab training, patient-to-student ratios, and clinical posting evaluations.',
      indicators: [
        {
          id: 'med-ki-2-3',
          code: '2.3',
          name: 'Clinical and Practical Learning',
          weightage: 80,
          metrics: [
            {
              id: 'med-m-2-3-1',
              code: '2.3.1',
              name: 'Students are exposed to patient care in Hospital OPD, IPD, and Rural Health Training Centres (RHTC/UHTC) with verified clinical case logs.',
              metricType: 'QlM',
              weightage: 50,
              subMetrics: [
                { id: 'med-sm-2-3-1-a', code: '2.3.1.A', name: 'OPD / IPD Daily Census & Bed Occupancy Rate Registers', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
                { id: 'med-sm-2-3-1-b', code: '2.3.1.B', name: 'RHTC and UHTC Community Health Posting Attendance Rosters', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'med-crit-8',
      code: 'Criterion 8',
      name: 'Hospital Infrastructure & Patient Care Facilities',
      weightage: 150,
      description: 'Attached teaching hospital facilities, emergency trauma care, ICU/NICU, blood bank, and diagnostics.',
      indicators: [
        {
          id: 'med-ki-8-1',
          code: '8.1',
          name: 'Hospital Infrastructure & Clinical Material',
          weightage: 80,
          metrics: [
            {
              id: 'med-m-8-1-1',
              code: '8.1.1',
              name: 'Attached Teaching Hospital is functional with prescribed Bed Strength, ICU, Operation Theatres, Central Diagnostic Lab, and NABH accreditation.',
              metricType: 'QnM',
              weightage: 80,
              subMetrics: [
                { id: 'med-sm-8-1-1-a', code: '8.1.1.A', name: 'Hospital License, NABH/NABL Accreditation Certificates & NMC Inspection Reports', isMandatory: true, evidenceTypes: ['pdf'] },
                { id: 'med-sm-8-1-1-b', code: '8.1.1.B', name: 'Bio-Medical Waste Management Authorization from Pollution Control Board', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------------
// 4. TEMPLATE: New NAAC Binary & Graded Framework 2024+ (10 Attributes — Official Radhakrishnan Committee Reform)
// ---------------------------------------------------------------------------------
export const BINARY_10_ATTRIBUTES_TEMPLATE: NaacFrameworkProfile = {
  id: 'template-binary-10',
  name: 'NAAC Binary & MBGA Framework (10 Attributes)',
  type: 'binary_10',
  institutionType: 'general',
  editionYear: 'NAAC Binary & MBGA 2024–25',
  description:
    'Replaces the 7 criteria with 10 Attributes for Binary Accreditation (Accredited / Awaiting Accreditation) and Maturity-Based Graded Accreditation (Levels 1–5).',
  totalWeightage: 1000,
  criteria: [
    // Attribute 1 — 100
    {
      id: 'attr-1',
      code: 'Attribute 1',
      name: 'Curricular Design, NEP 2020 & Pedagogical Dynamism',
      weightage: 100,
      description: 'NEP 2020 alignment, Academic Bank of Credits (ABC), multidisciplinary flexibility, and Indian Knowledge Systems (IKS).',
      indicators: [
        {
          id: 'attr-ki-1-1',
          code: '1.1',
          name: 'NEP 2020 Alignment, ABC & Multiple Entry/Exit',
          weightage: 50,
          metrics: [
            {
              id: 'attr-m-1-1-1',
              code: '1.1.1',
              name: 'Academic Bank of Credits (ABC) registration coverage and Multiple Entry/Exit pathways enabled across programs',
              metricType: 'QnM',
              weightage: 25,
              description: 'DigiLocker ABC ID student coverage stats and credit transfer policy notifications.',
              subMetrics: [
                { id: 'attr-sm-1-1-1-a', code: '1.1.1.A', name: 'DigiLocker ABC ID Enrolment Report & Policy Circular', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
            {
              id: 'attr-m-1-1-2',
              code: '1.1.2',
              name: 'Multidisciplinary, Skill-Enhanced & Indian Knowledge System (IKS) courses integrated into curriculum',
              metricType: 'QlM',
              weightage: 25,
              description: 'Course catalog showcasing interdisciplinary electives, vocational credits, and IKS modules.',
              subMetrics: [
                { id: 'attr-sm-1-1-2-a', code: '1.1.2.A', name: 'NEP 2020 Multidisciplinary & IKS Curriculum Handbook', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'attr-ki-1-2',
          code: '1.2',
          name: 'Digital Pedagogy & Experiential Learning',
          weightage: 50,
          metrics: [
            {
              id: 'attr-m-1-2-1',
              code: '1.2.1',
              name: 'Integration of SWAYAM/NPTEL MOOCs, blended LMS delivery, and credit-bearing industry internships',
              metricType: 'QnM',
              weightage: 50,
              description: 'Student MOOC credit transfer records, LMS analytics, and internship completion certificates.',
              subMetrics: [
                { id: 'attr-sm-1-2-1-a', code: '1.2.1.A', name: 'SWAYAM/MOOC Credit Transfer & Internship Roster', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
      ],
    },
    // Attribute 2 — 100
    {
      id: 'attr-2',
      code: 'Attribute 2',
      name: 'Faculty Resources & Teaching Excellence',
      weightage: 100,
      description: 'Faculty-student ratio, doctoral credentials, Malaviya Mission upskilling, and outcome-based teaching.',
      indicators: [
        {
          id: 'attr-ki-2-1',
          code: '2.1',
          name: 'Faculty Adequacy & Academic Credentials',
          weightage: 50,
          metrics: [
            {
              id: 'attr-m-2-1-1',
              code: '2.1.1',
              name: 'Full-time faculty adequacy against sanctioned posts and proportion with Ph.D./NET/SET credentials',
              metricType: 'QnM',
              weightage: 50,
              description: 'AISHE-verified faculty roster, appointment orders, and Ph.D./NET certificates.',
              subMetrics: [
                { id: 'attr-sm-2-1-1-a', code: '2.1.1.A', name: 'AISHE Verified Faculty Roster & Qualification Proofs', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
        {
          id: 'attr-ki-2-2',
          code: '2.2',
          name: 'Continuous Faculty Upskilling (MMTTP)',
          weightage: 50,
          metrics: [
            {
              id: 'attr-m-2-2-1',
              code: '2.2.1',
              name: 'Faculty completing annual pedagogy, AI/digital tools, and Malaviya Mission Teacher Training Programmes',
              metricType: 'QnM',
              weightage: 50,
              description: 'MMTTP / FDP / Refresher course completion certificates and institutional training logs.',
              subMetrics: [
                { id: 'attr-sm-2-2-1-a', code: '2.2.1.A', name: 'MMTTP & Annual FDP Completion Certificates', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },
    // Attribute 3 — 100
    {
      id: 'attr-3',
      code: 'Attribute 3',
      name: 'Infrastructure & Digital Learning Ecosystem',
      weightage: 100,
      description: 'Smart classrooms, laboratory modernization, high-speed campus connectivity, and accessible digital libraries.',
      indicators: [
        {
          id: 'attr-ki-3-1',
          code: '3.1',
          name: 'Physical, Laboratory & Accessible Facilities',
          weightage: 50,
          metrics: [
            {
              id: 'attr-m-3-1-1',
              code: '3.1.1',
              name: 'Adequacy of smart classrooms, modern laboratories, sports arenas, and Divyangjan barrier-free facilities',
              metricType: 'QlM',
              weightage: 50,
              description: 'Geotagged infrastructure audit, lab equipment registers, and accessibility compliance proofs.',
              subMetrics: [
                { id: 'attr-sm-3-1-1-a', code: '3.1.1.A', name: 'Smart Campus & Accessibility Geotagged Audit', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'attr-ki-3-2',
          code: '3.2',
          name: 'Digital Campus, LMS & E-Library',
          weightage: 50,
          metrics: [
            {
              id: 'attr-m-3-2-1',
              code: '3.2.1',
              name: 'High-speed Wi-Fi/Fiber connectivity, automated ILMS digital library, and e-content studio readiness',
              metricType: 'QnM',
              weightage: 50,
              description: 'ISP leased-line invoices, ONOS/INFLIBNET/e-journal access logs, and lecture capture proofs.',
              subMetrics: [
                { id: 'attr-sm-3-2-1-a', code: '3.2.1.A', name: 'Campus Bandwidth Invoices & Digital Library Usage Report', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },
    // Attribute 4 — 100
    {
      id: 'attr-4',
      code: 'Attribute 4',
      name: 'Financial Resources, Sustainability & Audits',
      weightage: 100,
      description: 'Transparent budgeting, diversified resource mobilization, reserve corpus, and clean statutory audits.',
      indicators: [
        {
          id: 'attr-ki-4-1',
          code: '4.1',
          name: 'Financial Governance & Statutory Audits',
          weightage: 50,
          metrics: [
            {
              id: 'attr-m-4-1-1',
              code: '4.1.1',
              name: 'CA-audited balance sheets, zero audit objections, and public financial disclosure compliance',
              metricType: 'QnM',
              weightage: 50,
              description: 'Last 3–5 years statutory external audit reports and budget utilization statements.',
              subMetrics: [
                { id: 'attr-sm-4-1-1-a', code: '4.1.1.A', name: 'CA-Audited Financial Statements & Utilization Certificates', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'attr-ki-4-2',
          code: '4.2',
          name: 'Resource Mobilization & Corpus Growth',
          weightage: 50,
          metrics: [
            {
              id: 'attr-m-4-2-1',
              code: '4.2.1',
              name: 'Diversified funding through government grants, alumni endowments, CSR, and consultancy reserves',
              metricType: 'QnM',
              weightage: 50,
              description: 'Grant sanction letters, CSR agreements, and corpus reserve fixed deposit proofs.',
              subMetrics: [
                { id: 'attr-sm-4-2-1-a', code: '4.2.1.A', name: 'Grants, Endowments & Reserve Corpus Summary', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },
    // Attribute 5 — 100
    {
      id: 'attr-5',
      code: 'Attribute 5',
      name: 'Learning & Assessment Outcomes',
      weightage: 100,
      description: 'Outcome-based education (OBE), continuous evaluation transparency, timely results, and pass percentages.',
      indicators: [
        {
          id: 'attr-ki-5-1',
          code: '5.1',
          name: 'Outcome-Based Assessment & Transparency',
          weightage: 50,
          metrics: [
            {
              id: 'attr-m-5-1-1',
              code: '5.1.1',
              name: 'Measured CO-PO attainment, transparent continuous internal evaluation, and timely result declaration',
              metricType: 'QlM',
              weightage: 50,
              description: 'OBE attainment matrices, examination calendar adherence, and grievance resolution logs.',
              subMetrics: [
                { id: 'attr-sm-5-1-1-a', code: '5.1.1.A', name: 'PO/CO Attainment Reports & Examination Turnaround Proofs', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
        {
          id: 'attr-ki-5-2',
          code: '5.2',
          name: 'Graduation & Student Learning Satisfaction',
          weightage: 50,
          metrics: [
            {
              id: 'attr-m-5-2-1',
              code: '5.2.1',
              name: 'Final-year graduation pass percentage and verified Student Satisfaction Survey (SSS) score',
              metricType: 'QnM',
              weightage: 50,
              description: 'Certified annual result gazettes and student learning satisfaction analytics.',
              subMetrics: [
                { id: 'attr-sm-5-2-1-a', code: '5.2.1.A', name: 'Annual Result Gazettes & Student Satisfaction Analytics', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
      ],
    },
    // Attribute 6 — 100
    {
      id: 'attr-6',
      code: 'Attribute 6',
      name: 'Student Lifecycle Support, Progression & Employability',
      weightage: 100,
      description: 'Scholarships, mentoring, mental wellness, verified placements, higher studies, and competitive exam success.',
      indicators: [
        {
          id: 'attr-ki-6-1',
          code: '6.1',
          name: 'Mentoring, Wellness & Financial Aid',
          weightage: 40,
          metrics: [
            {
              id: 'attr-m-6-1-1',
              code: '6.1.1',
              name: 'Government/institutional scholarships, mentor-mentee coverage, and student grievance/ICC compliance',
              metricType: 'QnM',
              weightage: 40,
              description: 'Scholarship disbursement rosters, wellness counseling logs, and ICC/Anti-Ragging orders.',
              subMetrics: [
                { id: 'attr-sm-6-1-1-a', code: '6.1.1.A', name: 'Scholarship Beneficiary Lists & Student Support Proofs', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
        {
          id: 'attr-ki-6-2',
          code: '6.2',
          name: 'Placements, Higher Education & Entrepreneurship',
          weightage: 60,
          metrics: [
            {
              id: 'attr-m-6-2-1',
              code: '6.2.1',
              name: 'Verified placement rate, median CTC progression, higher education admissions, and national exam qualifiers',
              metricType: 'QnM',
              weightage: 60,
              description: 'Employer offer letters, higher studies admission proofs, and GATE/NET/CAT scorecards.',
              subMetrics: [
                { id: 'attr-sm-6-2-1-a', code: '6.2.1.A', name: 'Verified Placement Offer Letters & Progression Register', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
      ],
    },
    // Attribute 7 — 110
    {
      id: 'attr-7',
      code: 'Attribute 7',
      name: 'Research, Innovation, Patents & Incubation',
      weightage: 110,
      description: 'Quality peer-reviewed publications, granted patents, funded research, ethics/plagiarism checks, and startup incubation.',
      indicators: [
        {
          id: 'attr-ki-7-1',
          code: '7.1',
          name: 'Research Publications, Ethics & Grants',
          weightage: 60,
          metrics: [
            {
              id: 'attr-m-7-1-1',
              code: '7.1.1',
              name: 'Indexed journal publications (Scopus/WoS/UGC-CARE), research grants mobilized, and plagiarism ethics compliance',
              metricType: 'QnM',
              weightage: 60,
              description: 'DOI-verified publication list, grant sanction orders, and anti-plagiarism policy proofs.',
              subMetrics: [
                { id: 'attr-sm-7-1-1-a', code: '7.1.1.A', name: 'DOI Publications Roster & Funded Research Sanction Letters', isMandatory: true, evidenceTypes: ['pdf', 'xlsx'] },
              ],
            },
          ],
        },
        {
          id: 'attr-ki-7-2',
          code: '7.2',
          name: 'Patents, IPR & Startup Incubation',
          weightage: 50,
          metrics: [
            {
              id: 'attr-m-7-2-1',
              code: '7.2.1',
              name: 'Granted patents, technology transfers, IIC activities, and student/faculty startups incubated',
              metricType: 'QnM',
              weightage: 50,
              description: 'Indian Patent Office grant certificates, IIC star ratings, and startup incorporation records.',
              subMetrics: [
                { id: 'attr-sm-7-2-1-a', code: '7.2.1.A', name: 'Patent Certificates & Startup Incubation Dossier', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },
    // Attribute 8 — 100
    {
      id: 'attr-8',
      code: 'Attribute 8',
      name: 'Governance, Leadership & Public Disclosure',
      weightage: 100,
      description: 'Statutory governance, UGC Public Self-Disclosure compliance, e-governance, IQAC, and institutional integrity.',
      indicators: [
        {
          id: 'attr-ki-8-1',
          code: '8.1',
          name: 'Statutory Compliance & UGC Public Self-Disclosure',
          weightage: 50,
          metrics: [
            {
              id: 'attr-m-8-1-1',
              code: '8.1.1',
              name: 'Full adherence to UGC/AICTE/State norms, mandatory public self-disclosure portal, and One Nation One Data sync',
              metricType: 'QlM',
              weightage: 50,
              description: 'Public disclosure checklist URLs, statutory affiliation/autonomy orders, and GB minutes.',
              subMetrics: [
                { id: 'attr-sm-8-1-1-a', code: '8.1.1.A', name: 'UGC Public Self-Disclosure Compliance Certificate', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'attr-ki-8-2',
          code: '8.2',
          name: 'IQAC & E-Governance Maturity',
          weightage: 50,
          metrics: [
            {
              id: 'attr-m-8-2-1',
              code: '8.2.1',
              name: 'Active IQAC quality audits (AAA/ISO/NIRF) and end-to-end ERP/e-governance across academic & admin workflows',
              metricType: 'QnM',
              weightage: 50,
              description: 'IQAC minutes, AAA external audit reports, NIRF participation, and ERP deployment proofs.',
              subMetrics: [
                { id: 'attr-sm-8-2-1-a', code: '8.2.1.A', name: 'IQAC AAA Audit Reports & E-Governance Implementation Proofs', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },
    // Attribute 9 — 95
    {
      id: 'attr-9',
      code: 'Attribute 9',
      name: 'Community Engagement, Sustainability & Inclusivity',
      weightage: 95,
      description: 'UN SDG outreach, NSS/NCC social impact, renewable energy/green audits, gender equity, and inclusive campus.',
      indicators: [
        {
          id: 'attr-ki-9-1',
          code: '9.1',
          name: 'Community Impact & UN SDG Alignment',
          weightage: 45,
          metrics: [
            {
              id: 'attr-m-9-1-1',
              code: '9.1.1',
              name: 'Measurable neighborhood community outreach (Unnat Bharat / NSS / NCC) aligned with UN SDGs',
              metricType: 'QlM',
              weightage: 45,
              description: 'Community impact reports, village adoption proofs, and civic body appreciation letters.',
              subMetrics: [
                { id: 'attr-sm-9-1-1-a', code: '9.1.1.A', name: 'SDG Community Impact Report & Geotagged Evidence', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'attr-ki-9-2',
          code: '9.2',
          name: 'Green Campus, Net-Zero & Gender Equity',
          weightage: 50,
          metrics: [
            {
              id: 'attr-m-9-2-1',
              code: '9.2.1',
              name: 'Solar/renewable energy, waste & water conservation, certified Green/Energy Audits, and Gender Audit compliance',
              metricType: 'QnM',
              weightage: 50,
              description: 'Third-party Green/Energy/Carbon audit certificates, solar bills, and gender equity audit.',
              subMetrics: [
                { id: 'attr-sm-9-2-1-a', code: '9.2.1.A', name: 'Green, Energy & Gender Audit Certificates', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },
    // Attribute 10 — 95
    {
      id: 'attr-10',
      code: 'Attribute 10',
      name: 'Institutional Distinctiveness, Collaborations & Strategic Horizon',
      weightage: 95,
      description: 'Industry/international MoUs, alumni impact, best practices, and 10-year Institutional Development Plan (IDP).',
      indicators: [
        {
          id: 'attr-ki-10-1',
          code: '10.1',
          name: 'Industry Linkages, Global MoUs & Alumni Impact',
          weightage: 45,
          metrics: [
            {
              id: 'attr-m-10-1-1',
              code: '10.1.1',
              name: 'Active national/international academic & industry collaborations and registered Alumni Association contributions',
              metricType: 'QnM',
              weightage: 45,
              description: 'Signed functional MoUs with annual outcomes and alumni contribution dossier.',
              subMetrics: [
                { id: 'attr-sm-10-1-1-a', code: '10.1.1.A', name: 'Functional MoUs & Alumni Engagement Outcomes', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
        {
          id: 'attr-ki-10-2',
          code: '10.2',
          name: 'Institutional Development Plan (IDP) & Distinctiveness',
          weightage: 50,
          metrics: [
            {
              id: 'attr-m-10-2-1',
              code: '10.2.1',
              name: 'Institutional Development Plan (IDP) roadmap, flagship Best Practices, and verified Institutional Distinctiveness',
              metricType: 'QlM',
              weightage: 50,
              description: 'Approved IDP roadmap aligned with NEP 2020 and measurable distinctiveness case studies.',
              subMetrics: [
                { id: 'attr-sm-10-2-1-a', code: '10.2.1.A', name: 'Institutional Development Plan (IDP) & Distinctiveness Dossier', isMandatory: true, evidenceTypes: ['pdf'] },
              ],
            },
          ],
        },
      ],
    },
  ],
};

// Map of all system template presets
export const NAAC_FRAMEWORK_PRESETS: Record<NaacFrameworkType, NaacFrameworkProfile> = {
  affiliated_7: AFFILIATED_7_CRITERIA_TEMPLATE,
  autonomous_7: AUTONOMOUS_7_CRITERIA_TEMPLATE,
  university_7: {
    ...AUTONOMOUS_7_CRITERIA_TEMPLATE,
    id: 'template-university-7',
    name: 'University Manual (7 Criteria RAF)',
    type: 'university_7',
    institutionType: 'university',
    editionYear: 'NAAC University RAF 2023',
    description: 'Official NAAC University Manual with higher weightage on research, doctoral supervision, patents, consultancy, and multi-faculty curriculum design (150/200/250/100/100/100/100).',
    criteria: AUTONOMOUS_7_CRITERIA_TEMPLATE.criteria.map((c, idx) => ({
      ...c,
      weightage: [150, 200, 250, 100, 100, 100, 100][idx] ?? c.weightage,
    })),
  },
  medical_7: MEDICAL_7_CRITERIA_TEMPLATE,
  binary_10: BINARY_10_ATTRIBUTES_TEMPLATE,
  custom: {
    ...AFFILIATED_7_CRITERIA_TEMPLATE,
    id: 'template-custom',
    name: 'Custom Institutional Framework',
    type: 'custom',
    description: 'User-configured custom framework for unique departmental or state-specific accreditation requirements.',
  },
};

export type CollegeTrackId = 'affiliated' | 'autonomous' | 'medical' | 'university';
export type RegimeId = 'raf_7' | 'binary_10';

export interface CollegeTrackInfo {
  id: CollegeTrackId;
  name: string;
  badge: string;
  iconName: 'Building2' | 'GraduationCap' | 'Stethoscope' | 'Landmark';
  description: string;
  examples: string;
}

export const COLLEGE_TRACKS: CollegeTrackInfo[] = [
  {
    id: 'affiliated',
    name: 'General Affiliated College',
    badge: 'Arts, Science & Commerce',
    iconName: 'Building2',
    description: 'Colleges following university-prescribed curriculum, affiliated with a State/Central university.',
    examples: 'B.A., B.Sc., B.Com., BCA, Affiliated Engineering & Teacher Education',
  },
  {
    id: 'autonomous',
    name: 'Autonomous College',
    badge: 'Curriculum Autonomy',
    iconName: 'GraduationCap',
    description: 'Institutions with UGC autonomy to design own syllabus, Board of Studies (BoS) and conduct exams.',
    examples: 'Autonomous Engineering, Autonomous Science/Commerce Colleges',
  },
  {
    id: 'medical',
    name: 'Health Sciences & Medical',
    badge: 'Clinical & Hospital Beds',
    iconName: 'Stethoscope',
    description: 'Medical, Dental, Nursing, Pharmacy & AYUSH colleges with attached teaching hospital & patient care.',
    examples: 'MBBS, BDS, BAMS, Nursing Colleges, Allied Health Sciences',
  },
  {
    id: 'university',
    name: 'University / Deemed-to-be',
    badge: 'Research & Multi-Faculty',
    iconName: 'Landmark',
    description: 'Universities with multiple schools/faculties, doctoral research, incubation & patents.',
    examples: 'State/Central/Private Universities, Deemed Universities',
  },
];

const getTrackRegimeStorageKey = (track: CollegeTrackId, regime: RegimeId): string =>
  `naac_master_profile_v3_${track}_${regime}`;

export function getDefaultFrameworkForTrackRegime(
  track: CollegeTrackId,
  regime: RegimeId
): NaacFrameworkProfile {
  if (regime === 'raf_7') {
    switch (track) {
      case 'autonomous':
        return AUTONOMOUS_7_CRITERIA_TEMPLATE;
      case 'medical':
        return MEDICAL_7_CRITERIA_TEMPLATE;
      case 'university':
        return NAAC_FRAMEWORK_PRESETS.university_7;
      case 'affiliated':
      default:
        return AFFILIATED_7_CRITERIA_TEMPLATE;
    }
  } else {
    // 10 Attributes Binary Framework customized per track
    const base = JSON.parse(JSON.stringify(BINARY_10_ATTRIBUTES_TEMPLATE)) as NaacFrameworkProfile;
    const trackNames: Record<CollegeTrackId, string> = {
      affiliated: 'General Affiliated College (10 Attributes Binary)',
      autonomous: 'Autonomous College (10 Attributes Binary)',
      medical: 'Health Sciences & Medical (10 Attributes Binary)',
      university: 'University / Deemed (10 Attributes Binary)',
    };
    base.name = trackNames[track] || base.name;
    base.institutionType = track;
    return base;
  }
}

export function getTrackRegimeFramework(
  track: CollegeTrackId,
  regime: RegimeId
): NaacFrameworkProfile {
  if (typeof window === 'undefined') return getDefaultFrameworkForTrackRegime(track, regime);
  try {
    const raw = localStorage.getItem(getTrackRegimeStorageKey(track, regime));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.criteria)) {
        return parsed as NaacFrameworkProfile;
      }
    }
  } catch (err) {
    console.warn(`[NAAC Framework] Failed to load track regime framework for ${track}_${regime}:`, err);
  }
  return JSON.parse(JSON.stringify(getDefaultFrameworkForTrackRegime(track, regime)));
}

export function saveTrackRegimeFramework(
  track: CollegeTrackId,
  regime: RegimeId,
  profile: NaacFrameworkProfile
): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getTrackRegimeStorageKey(track, regime), JSON.stringify(profile));
    window.dispatchEvent(
      new CustomEvent('naac-track-framework-updated', { detail: { track, regime, profile } })
    );
  } catch (err) {
    console.error(`[NAAC Framework] Failed to save track regime framework for ${track}_${regime}:`, err);
  }
}

export function resetTrackRegimeFramework(
  track: CollegeTrackId,
  regime: RegimeId
): NaacFrameworkProfile {
  if (typeof window === 'undefined') return getDefaultFrameworkForTrackRegime(track, regime);
  try {
    localStorage.removeItem(getTrackRegimeStorageKey(track, regime));
    const clean = JSON.parse(JSON.stringify(getDefaultFrameworkForTrackRegime(track, regime)));
    saveTrackRegimeFramework(track, regime, clean);
    return clean;
  } catch (err) {
    return JSON.parse(JSON.stringify(getDefaultFrameworkForTrackRegime(track, regime)));
  }
}

// ---------------------------------------------------------------------------------
// STORAGE & LOCAL PERSISTENCE HELPERS (100% Client-Side LocalStorage)
// ---------------------------------------------------------------------------------

const getStorageKey = (cycleId: string): string => `naac_framework_master_${cycleId}`;

/**
 * Get active framework for a given Cycle.
 * Falls back to LocalStorage custom edits, then to the requested preset type, then Affiliated.
 */
export function getActiveFrameworkForCycle(
  cycleId: string,
  preferredType: NaacFrameworkType = 'affiliated_7'
): NaacFrameworkProfile {
  if (typeof window === 'undefined') return NAAC_FRAMEWORK_PRESETS[preferredType];

  try {
    const raw = localStorage.getItem(getStorageKey(cycleId));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.criteria)) {
        return parsed as NaacFrameworkProfile;
      }
    }
  } catch (err) {
    console.warn(`[NAAC Framework] Failed to load framework for cycle ${cycleId}:`, err);
  }

  // Fallback to preset
  const preset = NAAC_FRAMEWORK_PRESETS[preferredType] || AFFILIATED_7_CRITERIA_TEMPLATE;
  // Deep clone so in-memory changes don't mutate the const template
  return JSON.parse(JSON.stringify(preset));
}

/**
 * Save user custom edits for a cycle to LocalStorage
 */
export function saveFrameworkForCycle(cycleId: string, profile: NaacFrameworkProfile): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getStorageKey(cycleId), JSON.stringify(profile));
    window.dispatchEvent(new CustomEvent('naac-framework-updated', { detail: { cycleId, profile } }));
  } catch (err) {
    console.error(`[NAAC Framework] Failed to save framework for cycle ${cycleId}:`, err);
  }
}

/**
 * Reset a cycle's framework back to official NAAC system defaults
 */
export function resetFrameworkToDefault(cycleId: string, type: NaacFrameworkType = 'affiliated_7'): NaacFrameworkProfile {
  if (typeof window === 'undefined') return NAAC_FRAMEWORK_PRESETS[type];
  try {
    localStorage.removeItem(getStorageKey(cycleId));
    const cleanPreset = JSON.parse(JSON.stringify(NAAC_FRAMEWORK_PRESETS[type]));
    saveFrameworkForCycle(cycleId, cleanPreset);
    return cleanPreset;
  } catch (err) {
    return JSON.parse(JSON.stringify(NAAC_FRAMEWORK_PRESETS[type]));
  }
}

/**
 * Export framework profile as a downloadable JSON string
 */
export function exportFrameworkToJson(profile: NaacFrameworkProfile): string {
  return JSON.stringify(profile, null, 2);
}

/**
 * Import a framework from JSON string into a cycle
 */
export function importFrameworkFromJson(jsonStr: string, cycleId: string): NaacFrameworkProfile {
  const parsed = JSON.parse(jsonStr);
  if (!parsed || !Array.isArray(parsed.criteria)) {
    throw new Error('Invalid NAAC Framework JSON: missing criteria array');
  }
  const validatedProfile: NaacFrameworkProfile = {
    id: parsed.id || `framework-imported-${Date.now()}`,
    name: parsed.name || 'Imported NAAC Framework',
    type: parsed.type || 'custom',
    institutionType: parsed.institutionType || 'general',
    editionYear: parsed.editionYear || 'Custom Import',
    description: parsed.description || 'Custom framework imported from external JSON',
    totalWeightage: typeof parsed.totalWeightage === 'number' ? parsed.totalWeightage : 1000,
    criteria: parsed.criteria,
  };
  saveFrameworkForCycle(cycleId, validatedProfile);
  return validatedProfile;
}

/**
 * List of available framework presets for selection dropdowns
 */
export const AVAILABLE_FRAMEWORK_PRESETS = [
  {
    type: 'affiliated_7' as NaacFrameworkType,
    name: 'General Affiliated College (7 Criteria RAF)',
    tag: 'Standard',
    criteriaCount: 7,
    weightage: 1000,
    description: 'Standard NAAC RAF for general colleges affiliated with a university.',
  },
  {
    type: 'autonomous_7' as NaacFrameworkType,
    name: 'Autonomous College Manual (7 Criteria)',
    tag: 'Autonomous',
    criteriaCount: 7,
    weightage: 1000,
    description: 'Board of Studies (BoS), academic autonomy, CBCS, and examination governance.',
  },
  {
    type: 'medical_7' as NaacFrameworkType,
    name: 'Health Sciences & Medical College Manual',
    tag: 'Medical / Dental',
    criteriaCount: 8,
    weightage: 1000,
    description: 'Clinical skill labs, hospital bed occupancy, RHTC/UHTC patient logs, and bioethics.',
  },
  {
    type: 'binary_10' as NaacFrameworkType,
    name: 'NAAC Binary & Graded Framework (10 Attributes)',
    tag: '2024–25 Reform',
    criteriaCount: 10,
    weightage: 1000,
    description: 'Radhakrishnan Committee recommendations: 10 Attributes for Binary Accreditation & MBGA.',
  },
];

export interface ActiveNaacFrameworkLists {
  manualName: string;
  editionYear: string;
  isCycleCustomized?: boolean;
  criteria: {
    id: string;
    code: string;
    name: string;
    weightage: number;
    description?: string;
  }[];
  keyIndicators: {
    code: string;
    name: string;
    criterionCode: string;
    weightage: number;
    metricCodes: string[];
  }[];
  metrics: {
    id: string;
    code: string;
    name: string;
    criterionId: string;
    criterionCode: string;
    keyIndicatorCode: string;
    metricType: 'QnM' | 'QlM';
    weightage: number;
    description: string;
    answerConfig?: NaacMetricAnswerConfig;
    isLegacy?: boolean;
    closedAt?: string;
    closedBy?: string;
    supersededByCode?: string;
    auditNote?: string;
    editedBy?: string;
    editedAt?: string;
  }[];
}

export function institutionModeToTrack(institutionMode?: string): CollegeTrackId {
  return institutionMode === 'autonomous_college'
    ? 'autonomous'
    : institutionMode === 'multi_college_university'
    ? 'university'
    : 'affiliated';
}

// ---------------------------------------------------------------------------------
// PER-CYCLE FRAMEWORK SNAPSHOTS (Frozen per Cycle, Independently Editable in Cycle)
// ---------------------------------------------------------------------------------

export function getCycleSnapshotStorageKey(institutionMode: string | undefined, cycleId: string): string {
  return `naac_cycle_framework_v1_${institutionMode || 'default'}_${cycleId}`;
}

function isSnapshotCompatibleWithRegime(profile: NaacFrameworkProfile, regime: RegimeId): boolean {
  const hasAttributes =
    profile.type === 'binary_10' ||
    (Array.isArray(profile.criteria) &&
      profile.criteria.some((c) => (c.code || '').toLowerCase().includes('attribute')));
  if (regime === 'binary_10') {
    return hasAttributes && (!profile.snapshotRegime || profile.snapshotRegime === 'binary_10');
  }
  return !hasAttributes && (!profile.snapshotRegime || profile.snapshotRegime === 'raf_7');
}

/**
 * Clone the current Master Template (for track + regime) and freeze it as this cycle's own snapshot.
 * Called when initiating a new cycle or when a cycle's regime changes.
 */
export function cloneMasterFrameworkToCycle(
  cycleId: string,
  institutionMode: string | undefined,
  regime: RegimeId = 'raf_7'
): NaacFrameworkProfile {
  const track = institutionModeToTrack(institutionMode);
  const cloned: NaacFrameworkProfile = JSON.parse(
    JSON.stringify(getTrackRegimeFramework(track, regime))
  );
  cloned.snapshotRegime = regime;
  cloned.clonedAt = new Date().toISOString().slice(0, 10);
  delete cloned.customizedAt;

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(getCycleSnapshotStorageKey(institutionMode, cycleId), JSON.stringify(cloned));
      window.dispatchEvent(
        new CustomEvent('naac-cycle-framework-updated', {
          detail: { cycleId, institutionMode, regime, profile: cloned },
        })
      );
    } catch (err) {
      console.error(`[NAAC Framework] Failed to clone framework snapshot for cycle ${cycleId}:`, err);
    }
  }
  return cloned;
}

/**
 * Retrieve the frozen framework snapshot for a specific cycle.
 * If no snapshot exists yet (e.g. legacy/seeded cycle) or the cycle's regime changed,
 * it automatically freezes a snapshot from the current Master Template so future Master edits
 * will not affect this cycle.
 */
export function getCycleFrameworkSnapshot(
  cycleId: string,
  institutionMode: string | undefined,
  regime: RegimeId = 'raf_7'
): NaacFrameworkProfile {
  const track = institutionModeToTrack(institutionMode);
  if (typeof window === 'undefined') {
    return JSON.parse(JSON.stringify(getTrackRegimeFramework(track, regime)));
  }

  const key = getCycleSnapshotStorageKey(institutionMode, cycleId);
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as NaacFrameworkProfile;
      if (parsed && Array.isArray(parsed.criteria) && isSnapshotCompatibleWithRegime(parsed, regime)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn(`[NAAC Framework] Failed to load cycle snapshot for ${cycleId}:`, err);
  }

  // Auto-freeze from current Master Template on first read
  const frozen: NaacFrameworkProfile = JSON.parse(
    JSON.stringify(getTrackRegimeFramework(track, regime))
  );
  frozen.snapshotRegime = regime;
  frozen.clonedAt = new Date().toISOString().slice(0, 10);
  try {
    localStorage.setItem(key, JSON.stringify(frozen));
  } catch {
    // ignore storage quota issues
  }
  return frozen;
}

/**
 * Save in-cycle customizations to a specific cycle's snapshot without touching the Master Template
 * or any other cycle.
 */
export function saveCycleFrameworkSnapshot(
  cycleId: string,
  institutionMode: string | undefined,
  profile: NaacFrameworkProfile
): void {
  if (typeof window === 'undefined') return;
  const updated: NaacFrameworkProfile = {
    ...profile,
    customizedAt: new Date().toISOString().slice(0, 10),
  };
  try {
    localStorage.setItem(getCycleSnapshotStorageKey(institutionMode, cycleId), JSON.stringify(updated));
    window.dispatchEvent(
      new CustomEvent('naac-cycle-framework-updated', {
        detail: { cycleId, institutionMode, profile: updated },
      })
    );
  } catch (err) {
    console.error(`[NAAC Framework] Failed to save cycle snapshot for ${cycleId}:`, err);
  }
}

function getCyclePinnedSnapshotStorageKey(
  institutionMode: string | undefined,
  cycleId: string
): string {
  return `naac_cycle_pinned_snapshot_v1_${institutionMode || 'default'}_${cycleId}`;
}

export function getCyclePinnedSnapshotId(
  cycleId: string,
  institutionMode: string | undefined
): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = localStorage.getItem(getCyclePinnedSnapshotStorageKey(institutionMode, cycleId));
    return val && val !== 'latest' ? val : null;
  } catch {
    return null;
  }
}

/**
 * Pin a cycle to a specific Framework Master snapshot, or pass null / 'latest'
 * to keep the cycle auto-synced with the latest Framework Master (Option A default).
 */
export function setCyclePinnedSnapshot(
  cycleId: string,
  institutionMode: string | undefined,
  snapshotId: string | null,
  snapshotProfile?: NaacFrameworkProfile
): void {
  if (typeof window === 'undefined') return;
  const pinKey = getCyclePinnedSnapshotStorageKey(institutionMode, cycleId);
  try {
    if (!snapshotId || snapshotId === 'latest') {
      localStorage.removeItem(pinKey);
    } else {
      localStorage.setItem(pinKey, snapshotId);
      if (snapshotProfile) {
        const frozen: NaacFrameworkProfile = JSON.parse(JSON.stringify(snapshotProfile));
        localStorage.setItem(
          getCycleSnapshotStorageKey(institutionMode, cycleId),
          JSON.stringify(frozen)
        );
      }
    }
    window.dispatchEvent(
      new CustomEvent('naac-cycle-framework-updated', {
        detail: { cycleId, institutionMode, snapshotId: snapshotId || 'latest' },
      })
    );
  } catch (err) {
    console.error(`[NAAC Framework] Failed to update pinned snapshot for ${cycleId}:`, err);
  }
}

/**
 * Derive flattened Criteria, Key Indicators, and Metrics lists directly from either:
 * - A pinned Master Snapshot (when `cycleId` is pinned to a specific Framework Master snapshot), OR
 * - The live Master Template (when `cycleId` uses 'Latest (Auto-sync)' or is omitted).
 */
export function getActiveNaacFrameworkLists(
  institutionMode?: 'affiliated_college' | 'autonomous_college' | 'multi_college_university' | 'educational_institute' | string,
  regime: RegimeId = 'raf_7',
  cycleId?: string
): ActiveNaacFrameworkLists {
  const track = institutionModeToTrack(institutionMode);
  const masterProfile = getTrackRegimeFramework(track, regime);

  let profile: NaacFrameworkProfile = masterProfile;
  let isPinned = false;

  if (cycleId) {
    const pinnedSnapshotId = getCyclePinnedSnapshotId(cycleId, institutionMode);
    if (pinnedSnapshotId) {
      isPinned = true;
      const masterSnapshots = getFrameworkSnapshots(getMasterSnapshotHistoryKey(track, regime));
      const matchedSnapshot = masterSnapshots.find((s) => s.id === pinnedSnapshotId);
      if (matchedSnapshot?.profile) {
        profile = matchedSnapshot.profile;
      } else {
        profile = getCycleFrameworkSnapshot(cycleId, institutionMode, regime);
      }
    }
  }

  const criteria = profile.criteria.map((c) => ({
    id: c.id,
    code: c.code,
    name: c.name,
    weightage: c.weightage,
    description: c.description,
  }));

  const keyIndicators: ActiveNaacFrameworkLists['keyIndicators'] = [];
  const metrics: ActiveNaacFrameworkLists['metrics'] = [];

  profile.criteria.forEach((c) => {
    c.indicators.forEach((ki) => {
      keyIndicators.push({
        code: ki.code,
        name: ki.name,
        criterionCode: c.code,
        weightage: ki.weightage,
        metricCodes: ki.metrics.map((m) => m.code),
      });
      ki.metrics.forEach((m) => {
        metrics.push({
          id: m.id,
          code: m.code,
          name: m.name,
          criterionId: c.id,
          criterionCode: c.code,
          keyIndicatorCode: ki.code,
          metricType: m.metricType,
          weightage: m.weightage,
          description: m.description || '',
          answerConfig: m.answerConfig,
          isLegacy: m.isLegacy,
          closedAt: m.closedAt,
          closedBy: m.closedBy,
          supersededByCode: m.supersededByCode,
          auditNote: m.auditNote,
          editedBy: m.editedBy,
          editedAt: m.editedAt,
        });
      });
    });
  });

  return {
    manualName: profile.name,
    editionYear: profile.editionYear,
    isCycleCustomized: isPinned || Boolean(profile.customizedAt),
    criteria,
    keyIndicators,
    metrics,
  };
}

// ---------------------------------------------------------------------------------
// FRAMEWORK VERSION SNAPSHOT HISTORY (Audit Trail & Point-in-Time Snapshot Loader)
// ---------------------------------------------------------------------------------

export type FrameworkSnapshotAction =
  | 'baseline'
  | 'added'
  | 'edited'
  | 'legacy_split'
  | 'deleted'
  | 'restored'
  | 'imported';

export interface NaacFrameworkVersionSnapshot {
  id: string;
  versionNumber: number;
  effectiveFromYear?: string; // e.g. "2026-27"
  timestamp: string;
  displayTime: string;
  editedBy: string;
  changeSummary: string;
  changesList?: string[];
  note?: string;
  itemCode?: string;
  actionType: FrameworkSnapshotAction;
  profile: NaacFrameworkProfile;
}

export function getMasterSnapshotHistoryKey(track: CollegeTrackId, regime: RegimeId): string {
  return `naac_framework_snapshots_v1_master_${track}_${regime}`;
}

export function getCycleSnapshotHistoryKey(
  institutionMode: string | undefined,
  cycleId: string
): string {
  return `naac_framework_snapshots_v1_cycle_${institutionMode || 'default'}_${cycleId}`;
}

function formatSnapshotTimestamp(date: Date): string {
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function getFrameworkSnapshots(historyKey: string): NaacFrameworkVersionSnapshot[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(historyKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as NaacFrameworkVersionSnapshot[]) : [];
  } catch {
    return [];
  }
}

/**
 * Record a new point-in-time snapshot after a framework edit.
 * On the very first edit for a scope, automatically saves v1 ("Original Baseline")
 * from `baselineProfile` so the user can always load or restore the pre-edit state.
 */
export function recordFrameworkSnapshot(
  historyKey: string,
  params: {
    editedBy: string;
    effectiveFromYear?: string;
    baselineEffectiveFromYear?: string;
    changeSummary: string;
    changesList?: string[];
    note?: string;
    itemCode?: string;
    actionType: FrameworkSnapshotAction;
    profile: NaacFrameworkProfile;
    baselineProfile?: NaacFrameworkProfile;
  }
): NaacFrameworkVersionSnapshot[] {
  if (typeof window === 'undefined') return [];
  const existing = getFrameworkSnapshots(historyKey);
  const nextList = [...existing];
  const now = new Date();

  // Seed baseline right before the first recorded change
  if (nextList.length === 0 && params.baselineProfile) {
    const baselineDate = new Date(now.getTime() - 1000);
    nextList.unshift({
      id: `snap-base-${baselineDate.getTime()}`,
      versionNumber: 1,
      effectiveFromYear: params.baselineEffectiveFromYear || '2023-24',
      timestamp: baselineDate.toISOString(),
      displayTime: formatSnapshotTimestamp(baselineDate),
      editedBy: 'System Default',
      changeSummary: 'Original Baseline (Before Edits)',
      actionType: 'baseline',
      profile: JSON.parse(JSON.stringify(params.baselineProfile)),
    });
  }

  const maxVer = nextList.reduce((max, s) => Math.max(max, s.versionNumber || 0), 0);
  const newSnapshot: NaacFrameworkVersionSnapshot = {
    id: `snap-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
    versionNumber: maxVer + 1,
    effectiveFromYear: params.effectiveFromYear,
    timestamp: now.toISOString(),
    displayTime: formatSnapshotTimestamp(now),
    editedBy: params.editedBy,
    changeSummary: params.changeSummary,
    ...(params.changesList && params.changesList.length > 0 ? { changesList: params.changesList } : {}),
    ...(params.note ? { note: params.note } : {}),
    itemCode: params.itemCode,
    actionType: params.actionType,
    profile: JSON.parse(JSON.stringify(params.profile)),
  };

  nextList.unshift(newSnapshot);
  const trimmed = nextList.slice(0, 25);

  try {
    localStorage.setItem(historyKey, JSON.stringify(trimmed));
  } catch (err) {
    // If localStorage is tight, trim further and retry
    try {
      localStorage.setItem(historyKey, JSON.stringify(trimmed.slice(0, 10)));
    } catch {
      console.warn('[NAAC Framework] Snapshot history quota exceeded:', err);
    }
  }
  return trimmed;
}
