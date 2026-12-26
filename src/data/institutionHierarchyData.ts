/**
 * Institutional Hierarchy Data Architecture — 4-Institution Demo Galaxy
 * Supports 1-Click Demo Switching between:
 * 1. Affiliated College Demo: Saraswati College (1 College ──▶ 5 Departments)
 * 2. Autonomous College Demo: Horizon Autonomous College (1 Autonomous College ──▶ 6 Departments across Arts, Commerce & Science)
 * 3. Multi-College University Demo: ITM Skills University (University ──▶ 3 Constituent Colleges ──▶ 9 Departments)
 * 4. Educational Institute Demo: Gyanodaya Education Society (Society ──▶ 7 Independent Colleges + 3 Schools)
 * 100% Client-Side LocalStorage with Live Sync
 */

import { setTenantHierarchyMode, setActiveNaacRole, NaacSimRole } from './naacDmsData';
import { setActiveTenantId } from './tenantData';

export type InstitutionDemoMode =
  | 'affiliated_college'
  | 'autonomous_college'
  | 'multi_college_university'
  | 'educational_institute';

export interface DepartmentNode {
  id: string;
  name: string;
  code: string;
  hodName: string;
  hodEmail?: string;
  facultyCount: number;
  studentCount: number;
  schoolId?: string;
  stream?: string;
}

export interface SchoolCollegeNode {
  id: string;
  name: string;
  code: string;
  deanName: string;
  deanEmail?: string;
  departments: DepartmentNode[];
}

export interface SocietyUnitNode {
  id: string;
  name: string;
  code: string;
  unitType: 'college' | 'school';
  headTitle: string;
  headName: string;
  headEmail?: string;
  affiliationOrBoard: string;
  accreditationStatus: string;
  naacCycle?: string;
  naacGrade?: string;
  naacScore?: string;
  validUntil?: string;
  nextCycleDue?: string;
  nextCycleStatus?: 'valid' | 'due_soon' | 'in_progress' | 'not_applicable';
  departmentCount?: number;
  gradeRange?: string;
  facultyCount: number;
  studentCount: number;
}

export interface WorkflowRoleNode {
  id: NaacSimRole;
  title: string;
  personName: string;
  unitLabel: string;
  badgeColor: string;
  description: string;
}

export interface InstitutionHierarchyProfile {
  id: InstitutionDemoMode;
  trackLabel: string;
  name: string;
  shortName: string;
  subtitle: string;
  badge: string;
  tenantId: string;
  hierarchyDepth: 2 | 3;
  hierarchyPath: string;
  description: string;
  naacManualName: string;
  naacManualHighlights: string[];
  schools: SchoolCollegeNode[];
  departments: DepartmentNode[];
  societyUnits?: SocietyUnitNode[];
  roles: WorkflowRoleNode[];
}

export const AFFILIATED_COLLEGE_PROFILE: InstitutionHierarchyProfile = {
  id: 'affiliated_college',
  trackLabel: 'Affiliated College',
  name: 'Saraswati College',
  shortName: 'Saraswati College',
  subtitle: 'Affiliated College • 5 Academic Departments • NAAC Grade A',
  badge: '🏛️ Affiliated College',
  tenantId: 'elite-autonomous',
  hierarchyDepth: 2,
  hierarchyPath: 'College ──▶ 5 Academic Departments',
  description:
    'Single-campus college affiliated to a state university. Follows the university-prescribed syllabus with focus on curriculum delivery, CIE, and 2-tier IQAC verification.',
  naacManualName: 'NAAC Affiliated College Manual',
  naacManualHighlights: [
    'University-prescribed curriculum delivery (Metric 1.1.1)',
    'Continuous Internal Evaluation (CIE) & University exam results',
    '2-Tier Review: Faculty ➔ Dept HOD / IQAC ➔ College IQAC & Principal',
  ],
  schools: [],
  departments: [
    {
      id: 'aff-dept-eng',
      name: 'Department of English',
      code: 'ENG',
      hodName: 'Dr. Meera Kulkarni',
      hodEmail: 'hod.english@saraswaticollege.edu.in',
      facultyCount: 12,
      studentCount: 240,
      stream: 'Humanities',
    },
    {
      id: 'aff-dept-eco',
      name: 'Department of Economics',
      code: 'ECO',
      hodName: 'Dr. Sanjay Deshmukh',
      hodEmail: 'hod.economics@saraswaticollege.edu.in',
      facultyCount: 10,
      studentCount: 280,
      stream: 'Social Sciences',
    },
    {
      id: 'aff-dept-acc',
      name: 'Department of Accountancy',
      code: 'ACC',
      hodName: 'Dr. Anita Sharma',
      hodEmail: 'hod.accountancy@saraswaticollege.edu.in',
      facultyCount: 16,
      studentCount: 460,
      stream: 'Commerce',
    },
    {
      id: 'aff-dept-phy',
      name: 'Department of Physics',
      code: 'PHY',
      hodName: 'Dr. S. K. Nair',
      hodEmail: 'hod.physics@saraswaticollege.edu.in',
      facultyCount: 14,
      studentCount: 220,
      stream: 'Sciences',
    },
    {
      id: 'aff-dept-bca',
      name: 'Department of Computer Applications',
      code: 'BCA',
      hodName: 'Dr. Ramesh Gupta',
      hodEmail: 'hod.bca@saraswaticollege.edu.in',
      facultyCount: 18,
      studentCount: 360,
      stream: 'Computing',
    },
  ],
  roles: [
    {
      id: 'faculty',
      title: '✍️ Faculty Member',
      personName: 'Dr. Ramesh Gupta',
      unitLabel: 'Dept. of Computer Applications',
      badgeColor: 'amber',
      description: 'Uploads documents, drafts qualitative SSR narratives, and attaches verified proof.',
    },
    {
      id: 'program',
      title: '📋 HOD / Dept Reviewer',
      personName: 'Dr. Anita Sharma',
      unitLabel: 'Dept. of Accountancy',
      badgeColor: 'emerald',
      description: 'Verifies departmental accuracy before submitting forward to College IQAC.',
    },
    {
      id: 'university',
      title: '🛡️ College IQAC Coordinator',
      personName: 'Dr. Vikram Malhotra',
      unitLabel: 'Saraswati College IQAC',
      badgeColor: 'purple',
      description: 'Reviews, approves, and publishes accredited documents to the Public SSR / Website.',
    },
  ],
};

export const AUTONOMOUS_COLLEGE_PROFILE: InstitutionHierarchyProfile = {
  id: 'autonomous_college',
  trackLabel: 'Autonomous College',
  name: 'Horizon Autonomous College',
  shortName: 'Horizon Autonomous College',
  subtitle: 'Autonomous College • 6 Departments (Arts, Commerce & Science Streams) • NAAC Grade A++',
  badge: '🎓 Autonomous College',
  tenantId: 'elite-autonomous',
  hierarchyDepth: 2,
  hierarchyPath: 'Autonomous College ──▶ 6 Departments + Academic Council / CoE',
  description:
    'UGC-conferred autonomous college spanning Arts, Commerce, and Science disciplines with its own Board of Studies (BoS), syllabus revision autonomy, Academic Council, and Controller of Examinations.',
  naacManualName: 'NAAC Autonomous College Manual',
  naacManualHighlights: [
    'Own Board of Studies (BoS) & Curriculum Revision metrics (1.1.2, 1.2.1)',
    'Dedicated Controller of Examinations (CoE) & exam reforms (2.5.1–2.5.3)',
    'Academic Council & Governing Body autonomy governance (6.1–6.2)',
  ],
  schools: [],
  departments: [
    {
      id: 'auto-dept-hum',
      name: 'Department of History & Humanities',
      code: 'HUM',
      hodName: 'Dr. Vandana Joshi',
      hodEmail: 'hod.humanities@horizonautonomous.edu.in',
      facultyCount: 14,
      studentCount: 260,
      stream: 'Arts',
    },
    {
      id: 'auto-dept-eco',
      name: 'Department of Economics',
      code: 'ECO',
      hodName: 'Dr. Arvind Patwardhan',
      hodEmail: 'hod.economics@horizonautonomous.edu.in',
      facultyCount: 12,
      studentCount: 310,
      stream: 'Arts',
    },
    {
      id: 'auto-dept-fin',
      name: 'Department of Financial Accounting',
      code: 'FIN',
      hodName: 'Dr. Neha Agarwal',
      hodEmail: 'hod.finance@horizonautonomous.edu.in',
      facultyCount: 20,
      studentCount: 540,
      stream: 'Commerce',
    },
    {
      id: 'auto-dept-phy',
      name: 'Department of Physics',
      code: 'PHY',
      hodName: 'Dr. K. Raman',
      hodEmail: 'hod.physics@horizonautonomous.edu.in',
      facultyCount: 15,
      studentCount: 270,
      stream: 'Science',
    },
    {
      id: 'auto-dept-chem',
      name: 'Department of Chemistry',
      code: 'CHEM',
      hodName: 'Dr. Suniti Sen',
      hodEmail: 'hod.chemistry@horizonautonomous.edu.in',
      facultyCount: 16,
      studentCount: 290,
      stream: 'Science',
    },
    {
      id: 'auto-dept-cs',
      name: 'Department of Computer Applications',
      code: 'CS',
      hodName: 'Dr. Pravin Kulkarni',
      hodEmail: 'hod.cs@horizonautonomous.edu.in',
      facultyCount: 22,
      studentCount: 440,
      stream: 'Science',
    },
  ],
  roles: [
    {
      id: 'faculty',
      title: '✍️ Faculty & BoS Member',
      personName: 'Dr. Pravin Kulkarni',
      unitLabel: 'Dept. of Computer Applications',
      badgeColor: 'amber',
      description: 'Uploads syllabus revisions, BoS minutes, CIE rubrics, and criterion proofs.',
    },
    {
      id: 'program',
      title: '📋 HOD / BoS Chairperson',
      personName: 'Dr. Neha Agarwal',
      unitLabel: 'Dept. of Financial Accounting',
      badgeColor: 'emerald',
      description: 'Endorses departmental curriculum revisions and forwards to College IQAC / CoE.',
    },
    {
      id: 'university',
      title: '🛡️ Autonomous IQAC Coordinator',
      personName: 'Dr. Vikram Malhotra',
      unitLabel: 'Horizon IQAC & Academic Council',
      badgeColor: 'purple',
      description: 'Validates Autonomous SSR metrics, CoE exam records, and locks final dossier.',
    },
  ],
};

export const MULTI_COLLEGE_UNIVERSITY_PROFILE: InstitutionHierarchyProfile = {
  id: 'multi_college_university',
  trackLabel: 'Multi-College University',
  name: 'ITM Skills University',
  shortName: 'ITM Skills University',
  subtitle: 'Multi-College University • 3 Constituent Colleges • 9 Departments',
  badge: '🏫 Multi-College University',
  tenantId: 'elite-tech',
  hierarchyDepth: 3,
  hierarchyPath: 'University ──▶ 3 Constituent Colleges ──▶ 9 Departments',
  description:
    'Multi-campus university managing 3 constituent colleges with dedicated Deans, College IQAC cells, and a Central University IQAC Directorate.',
  naacManualName: 'NAAC University Manual',
  naacManualHighlights: [
    '3-Tier Consolidation: Dept ➔ Constituent College ➔ Central University IQAC',
    'University-wide Research, Patents & Ph.D. Supervision (Criterion 3)',
    'Central Academic Council, Board of Management & Registrar Sign-off',
  ],
  schools: [
    {
      id: 'school-eng',
      name: 'College of Engineering',
      code: 'COE',
      deanName: 'Dr. Rajesh Sharma',
      deanEmail: 'dean.eng@apexuniversity.edu.in',
      departments: [
        {
          id: 'dept-cse',
          name: 'Computer Science & Engineering',
          code: 'CSE',
          hodName: 'Prof. Anita Verma',
          hodEmail: 'hod.cse@apexuniversity.edu.in',
          facultyCount: 28,
          studentCount: 540,
          schoolId: 'school-eng',
        },
        {
          id: 'dept-ai',
          name: 'AI & Data Science',
          code: 'AIDS',
          hodName: 'Dr. K. Raman',
          hodEmail: 'hod.ai@apexuniversity.edu.in',
          facultyCount: 18,
          studentCount: 320,
          schoolId: 'school-eng',
        },
        {
          id: 'dept-mech',
          name: 'Mechanical Engineering',
          code: 'MECH',
          hodName: 'Dr. V. Pillai',
          hodEmail: 'hod.mech@apexuniversity.edu.in',
          facultyCount: 20,
          studentCount: 290,
          schoolId: 'school-eng',
        },
      ],
    },
    {
      id: 'school-biz',
      name: 'Business School',
      code: 'BS',
      deanName: 'Dr. Sunita Singhania',
      deanEmail: 'dean.business@apexuniversity.edu.in',
      departments: [
        {
          id: 'dept-mba',
          name: 'Master of Business Administration (MBA)',
          code: 'MBA',
          hodName: 'Prof. R. K. Goel',
          hodEmail: 'hod.mba@apexuniversity.edu.in',
          facultyCount: 24,
          studentCount: 380,
          schoolId: 'school-biz',
        },
        {
          id: 'dept-bba',
          name: 'Bachelor of Business Administration (BBA)',
          code: 'BBA',
          hodName: 'Dr. Neha Agarwal',
          hodEmail: 'hod.bba@apexuniversity.edu.in',
          facultyCount: 16,
          studentCount: 410,
          schoolId: 'school-biz',
        },
        {
          id: 'dept-fin',
          name: 'Financial Markets & Analytics',
          code: 'FMA',
          hodName: 'Dr. Tarun Roy',
          hodEmail: 'hod.finance@apexuniversity.edu.in',
          facultyCount: 14,
          studentCount: 260,
          schoolId: 'school-biz',
        },
      ],
    },
    {
      id: 'school-design',
      name: 'College of Design & Media',
      code: 'CDM',
      deanName: 'Dr. Vandana Joshi',
      deanEmail: 'dean.design@apexuniversity.edu.in',
      departments: [
        {
          id: 'dept-ux',
          name: 'User Experience (UX) Design',
          code: 'UXD',
          hodName: 'Dr. Maya Iyer',
          hodEmail: 'hod.ux@apexuniversity.edu.in',
          facultyCount: 12,
          studentCount: 190,
          schoolId: 'school-design',
        },
        {
          id: 'dept-jour',
          name: 'Journalism & Mass Communication',
          code: 'JMC',
          hodName: 'Prof. S. Bose',
          hodEmail: 'hod.journalism@apexuniversity.edu.in',
          facultyCount: 14,
          studentCount: 240,
          schoolId: 'school-design',
        },
        {
          id: 'dept-viscom',
          name: 'Visual Communication',
          code: 'VISCOM',
          hodName: 'Prof. Manisha Patil',
          hodEmail: 'hod.viscom@apexuniversity.edu.in',
          facultyCount: 11,
          studentCount: 180,
          schoolId: 'school-design',
        },
      ],
    },
    {
      id: 'school-health',
      name: 'School of Health & Allied Sciences',
      code: 'SHAS',
      deanName: 'Dr. Kavita Menon',
      deanEmail: 'dean.health@itmuniversity.edu.in',
      departments: [
        {
          id: 'dept-optom',
          name: 'Optometry & Vision Science',
          code: 'OPTOM',
          hodName: 'Dr. R. Deshpande',
          hodEmail: 'hod.optom@itmuniversity.edu.in',
          facultyCount: 12,
          studentCount: 180,
          schoolId: 'school-health',
        },
        {
          id: 'dept-mlt',
          name: 'Medical Lab Technology',
          code: 'MLT',
          hodName: 'Prof. S. Kulkarni',
          hodEmail: 'hod.mlt@itmuniversity.edu.in',
          facultyCount: 10,
          studentCount: 160,
          schoolId: 'school-health',
        },
      ],
    },
    {
      id: 'school-hosp',
      name: 'School of Hospitality & Tourism',
      code: 'SHT',
      deanName: 'Chef & Prof. A. Kapoor',
      deanEmail: 'dean.hosp@itmuniversity.edu.in',
      departments: [
        {
          id: 'dept-ihm',
          name: 'Hotel & Hospitality Management',
          code: 'HHM',
          hodName: 'Prof. N. Joshi',
          hodEmail: 'hod.hhm@itmuniversity.edu.in',
          facultyCount: 14,
          studentCount: 220,
          schoolId: 'school-hosp',
        },
        {
          id: 'dept-culinary',
          name: 'Culinary Arts',
          code: 'CUL',
          hodName: 'Chef R. Verma',
          hodEmail: 'hod.culinary@itmuniversity.edu.in',
          facultyCount: 10,
          studentCount: 150,
          schoolId: 'school-hosp',
        },
      ],
    },
  ],
  departments: [
    { id: 'dept-cse', name: 'Computer Science & Engineering', code: 'CSE', hodName: 'Prof. Anita Verma', facultyCount: 28, studentCount: 540, schoolId: 'school-eng' },
    { id: 'dept-ai', name: 'AI & Data Science', code: 'AIDS', hodName: 'Dr. K. Raman', facultyCount: 18, studentCount: 320, schoolId: 'school-eng' },
    { id: 'dept-mech', name: 'Mechanical Engineering', code: 'MECH', hodName: 'Dr. V. Pillai', facultyCount: 20, studentCount: 290, schoolId: 'school-eng' },
    { id: 'dept-mba', name: 'Master of Business Administration (MBA)', code: 'MBA', hodName: 'Prof. R. K. Goel', facultyCount: 24, studentCount: 380, schoolId: 'school-biz' },
    { id: 'dept-bba', name: 'Bachelor of Business Administration (BBA)', code: 'BBA', hodName: 'Dr. Neha Agarwal', facultyCount: 16, studentCount: 410, schoolId: 'school-biz' },
    { id: 'dept-fin', name: 'Financial Markets & Analytics', code: 'FMA', hodName: 'Dr. Tarun Roy', facultyCount: 14, studentCount: 260, schoolId: 'school-biz' },
    { id: 'dept-ux', name: 'User Experience (UX) Design', code: 'UXD', hodName: 'Dr. Maya Iyer', facultyCount: 12, studentCount: 190, schoolId: 'school-design' },
    { id: 'dept-jour', name: 'Journalism & Mass Communication', code: 'JMC', hodName: 'Prof. S. Bose', facultyCount: 14, studentCount: 240, schoolId: 'school-design' },
    { id: 'dept-viscom', name: 'Visual Communication', code: 'VISCOM', hodName: 'Prof. Manisha Patil', facultyCount: 11, studentCount: 180, schoolId: 'school-design' },
    { id: 'dept-optom', name: 'Optometry & Vision Science', code: 'OPTOM', hodName: 'Dr. R. Deshpande', facultyCount: 12, studentCount: 180, schoolId: 'school-health' },
    { id: 'dept-mlt', name: 'Medical Lab Technology', code: 'MLT', hodName: 'Prof. S. Kulkarni', facultyCount: 10, studentCount: 160, schoolId: 'school-health' },
    { id: 'dept-ihm', name: 'Hotel & Hospitality Management', code: 'HHM', hodName: 'Prof. N. Joshi', facultyCount: 14, studentCount: 220, schoolId: 'school-hosp' },
    { id: 'dept-culinary', name: 'Culinary Arts', code: 'CUL', hodName: 'Chef R. Verma', facultyCount: 10, studentCount: 150, schoolId: 'school-hosp' },
  ],
  roles: [
    {
      id: 'faculty',
      title: '✍️ Department Faculty',
      personName: 'Dr. Ramesh Gupta',
      unitLabel: 'CSE • College of Engineering',
      badgeColor: 'amber',
      description: 'Uploads ground proof and prepares criteria metric writeups.',
    },
    {
      id: 'program',
      title: '📋 Department HOD / Dept IQAC',
      personName: 'Prof. Anita Verma',
      unitLabel: 'CSE (HOD)',
      badgeColor: 'emerald',
      description: 'Compiles departmental submissions and forwards to Constituent College Dean.',
    },
    {
      id: 'school',
      title: '🏛️ Constituent College Dean',
      personName: 'Dr. Rajesh Sharma',
      unitLabel: 'College of Engineering',
      badgeColor: 'blue',
      description: 'Reviews constituent college readiness across all its departments.',
    },
    {
      id: 'university',
      title: '🛡️ University IQAC Coordinator',
      personName: 'Dr. Vikram Malhotra',
      unitLabel: 'ITM Skills University Central IQAC',
      badgeColor: 'purple',
      description: 'Final university accreditation authority; approves and publishes to Public SSR.',
    },
  ],
};

export const EDUCATIONAL_INSTITUTE_PROFILE: InstitutionHierarchyProfile = {
  id: 'educational_institute',
  trackLabel: 'Educational Institute',
  name: 'Gyanodaya Education Society',
  shortName: 'Gyanodaya Education Society',
  subtitle: 'Umbrella Trust / Society • 7 Independent Colleges & 3 Schools',
  badge: '🏢 Educational Institute',
  tenantId: 'elite-tech',
  hierarchyDepth: 2,
  hierarchyPath: 'Education Society ──▶ 7 Independent Colleges + 3 Schools',
  description:
    'Multi-institution educational trust governing 7 independent colleges (each with its own Principal & statutory accreditation) and 3 K-12 schools under a single Governing Board.',
  naacManualName: 'Multi-Institution Society & Trust Governance',
  naacManualHighlights: [
    '7 Independent Colleges with distinct regulatory bodies (UGC, AICTE, PCI, BCI, NCTE)',
    '3 Independent K-12 Schools (CBSE & State Board compliance)',
    'Central Society Trust Board & General Secretary oversight across all 10 campuses',
  ],
  schools: [],
  societyUnits: [
    // 7 Independent Colleges
    {
      id: 'ges-senior',
      name: 'Gyanodaya Senior College',
      code: 'GSC',
      unitType: 'college',
      headTitle: 'Principal',
      headName: 'Dr. Ashok Deshpande',
      headEmail: 'principal.senior@gyanodaya.edu.in',
      affiliationOrBoard: 'State Affiliating University',
      accreditationStatus: 'NAAC Grade A+ (Cycle 3)',
      naacCycle: 'Cycle 3',
      naacGrade: 'A+',
      naacScore: '3.42',
      validUntil: 'Oct 2027',
      nextCycleDue: 'Cycle 4 • Oct 2027',
      nextCycleStatus: 'valid',
      departmentCount: 8,
      facultyCount: 64,
      studentCount: 1850,
    },
    {
      id: 'ges-engg',
      name: 'Gyanodaya Engineering College',
      code: 'GEC',
      unitType: 'college',
      headTitle: 'Principal',
      headName: 'Dr. Rajesh Sharma',
      headEmail: 'principal.engg@gyanodaya.edu.in',
      affiliationOrBoard: 'AICTE • Technical University',
      accreditationStatus: 'NAAC Grade A • NBA',
      naacCycle: 'Cycle 2',
      naacGrade: 'A',
      naacScore: '3.18',
      validUntil: 'Mar 2027',
      nextCycleDue: 'Cycle 3 • Mar 2027',
      nextCycleStatus: 'due_soon',
      departmentCount: 6,
      facultyCount: 82,
      studentCount: 1620,
    },
    {
      id: 'ges-pharm',
      name: 'Gyanodaya College of Pharmacy',
      code: 'GCP',
      unitType: 'college',
      headTitle: 'Principal',
      headName: 'Dr. Kavita Gokhale',
      headEmail: 'principal.pharmacy@gyanodaya.edu.in',
      affiliationOrBoard: 'PCI • Health Sciences Univ',
      accreditationStatus: 'NAAC Cycle 1 (SSR Ready)',
      naacCycle: 'Cycle 1',
      naacGrade: 'In Progress',
      naacScore: '—',
      validUntil: 'First Cycle',
      nextCycleDue: 'SSR Filing • Feb 2027',
      nextCycleStatus: 'in_progress',
      departmentCount: 4,
      facultyCount: 34,
      studentCount: 480,
    },
    {
      id: 'ges-law',
      name: 'Gyanodaya Law College',
      code: 'GLC',
      unitType: 'college',
      headTitle: 'Principal',
      headName: 'Dr. Nitin Joshi',
      headEmail: 'principal.law@gyanodaya.edu.in',
      affiliationOrBoard: 'Bar Council of India (BCI)',
      accreditationStatus: 'NAAC Cycle 1 (In Progress)',
      naacCycle: 'Cycle 1',
      naacGrade: 'Preparing',
      naacScore: '—',
      validUntil: 'First Cycle',
      nextCycleDue: 'IIQA Due • Jun 2027',
      nextCycleStatus: 'in_progress',
      departmentCount: 3,
      facultyCount: 24,
      studentCount: 540,
    },
    {
      id: 'ges-mgmt',
      name: 'Gyanodaya Management Institute',
      code: 'GMI',
      unitType: 'college',
      headTitle: 'Director',
      headName: 'Dr. Anita Sharma',
      headEmail: 'director.mgmt@gyanodaya.edu.in',
      affiliationOrBoard: 'AICTE • MBA / MCA',
      accreditationStatus: 'NAAC Grade A (Cycle 2)',
      naacCycle: 'Cycle 2',
      naacGrade: 'A',
      naacScore: '3.12',
      validUntil: 'Nov 2028',
      nextCycleDue: 'Cycle 3 • Nov 2028',
      nextCycleStatus: 'valid',
      departmentCount: 4,
      facultyCount: 36,
      studentCount: 620,
    },
    {
      id: 'ges-bed',
      name: 'Gyanodaya College of Education (B.Ed.)',
      code: 'GCE',
      unitType: 'college',
      headTitle: 'Principal',
      headName: 'Dr. Sunanda Patkar',
      headEmail: 'principal.bed@gyanodaya.edu.in',
      affiliationOrBoard: 'NCTE • State University',
      accreditationStatus: 'NAAC Grade B++ (Cycle 2)',
      naacCycle: 'Cycle 2',
      naacGrade: 'B++',
      naacScore: '2.88',
      validUntil: 'Jan 2027',
      nextCycleDue: 'Cycle 3 • Jan 2027',
      nextCycleStatus: 'due_soon',
      departmentCount: 2,
      facultyCount: 18,
      studentCount: 220,
    },
    {
      id: 'ges-junior',
      name: 'Gyanodaya Junior College',
      code: 'GJC',
      unitType: 'college',
      headTitle: 'Vice Principal',
      headName: 'Prof. Mahesh Sawant',
      headEmail: 'vp.junior@gyanodaya.edu.in',
      affiliationOrBoard: 'State HSC Board (XI–XII)',
      accreditationStatus: 'State Govt. Graded A',
      naacCycle: 'Not Applicable',
      naacGrade: 'N/A',
      naacScore: '—',
      validUntil: 'State HSC Board',
      nextCycleDue: 'Board Inspection • 2027',
      nextCycleStatus: 'not_applicable',
      departmentCount: 3,
      facultyCount: 42,
      studentCount: 1140,
    },
    // 3 Independent Schools
    {
      id: 'ges-primary',
      name: 'Gyanodaya Primary School',
      code: 'GPS',
      unitType: 'school',
      headTitle: 'Headmistress',
      headName: 'Mrs. Deepa Chitale',
      headEmail: 'head.primary@gyanodaya.edu.in',
      affiliationOrBoard: 'State Primary Board',
      accreditationStatus: 'ISO 9001 Certified',
      gradeRange: 'Grades I – V',
      facultyCount: 28,
      studentCount: 680,
    },
    {
      id: 'ges-high',
      name: 'Gyanodaya High School',
      code: 'GHS',
      unitType: 'school',
      headTitle: 'Headmaster',
      headName: 'Shri. Vivek Kulkarni',
      headEmail: 'head.highschool@gyanodaya.edu.in',
      affiliationOrBoard: 'State SSC Board',
      accreditationStatus: '99.2% Board Result Award',
      gradeRange: 'Grades VI – X',
      facultyCount: 40,
      studentCount: 960,
    },
    {
      id: 'ges-public',
      name: 'Gyanodaya Public School',
      code: 'GPBS',
      unitType: 'school',
      headTitle: 'Principal',
      headName: 'Mrs. Shobha Menon',
      headEmail: 'principal.publicschool@gyanodaya.edu.in',
      affiliationOrBoard: 'CBSE Affiliated',
      accreditationStatus: 'CBSE Affiliation Renewed',
      gradeRange: 'Grades I – XII',
      facultyCount: 58,
      studentCount: 1320,
    },
  ],
  departments: [
    // Mapped to the 7 independent colleges + 3 schools so user/workflow scope pickers work seamlessly
    { id: 'ges-senior', name: 'Gyanodaya Senior College', code: 'GSC', hodName: 'Dr. Ashok Deshpande', facultyCount: 64, studentCount: 1850, stream: 'College' },
    { id: 'ges-engg', name: 'Gyanodaya Engineering College', code: 'GEC', hodName: 'Dr. Rajesh Sharma', facultyCount: 82, studentCount: 1620, stream: 'College' },
    { id: 'ges-pharm', name: 'Gyanodaya College of Pharmacy', code: 'GCP', hodName: 'Dr. Kavita Gokhale', facultyCount: 34, studentCount: 480, stream: 'College' },
    { id: 'ges-law', name: 'Gyanodaya Law College', code: 'GLC', hodName: 'Dr. Nitin Joshi', facultyCount: 24, studentCount: 540, stream: 'College' },
    { id: 'ges-mgmt', name: 'Gyanodaya Management Institute', code: 'GMI', hodName: 'Dr. Anita Sharma', facultyCount: 36, studentCount: 620, stream: 'College' },
    { id: 'ges-bed', name: 'Gyanodaya College of Education (B.Ed.)', code: 'GCE', hodName: 'Dr. Sunanda Patkar', facultyCount: 18, studentCount: 220, stream: 'College' },
    { id: 'ges-junior', name: 'Gyanodaya Junior College', code: 'GJC', hodName: 'Prof. Mahesh Sawant', facultyCount: 42, studentCount: 1140, stream: 'College' },
    { id: 'ges-primary', name: 'Gyanodaya Primary School', code: 'GPS', hodName: 'Mrs. Deepa Chitale', facultyCount: 28, studentCount: 680, stream: 'School' },
    { id: 'ges-high', name: 'Gyanodaya High School', code: 'GHS', hodName: 'Shri. Vivek Kulkarni', facultyCount: 40, studentCount: 960, stream: 'School' },
    { id: 'ges-public', name: 'Gyanodaya Public School', code: 'GPBS', hodName: 'Mrs. Shobha Menon', facultyCount: 58, studentCount: 1320, stream: 'School' },
  ],
  roles: [
    {
      id: 'faculty',
      title: '✍️ Unit Coordinator / Faculty',
      personName: 'Dr. Ramesh Gupta',
      unitLabel: 'Gyanodaya Engineering College',
      badgeColor: 'amber',
      description: 'Uploads institutional compliance files, accreditation proofs, and annual reports.',
    },
    {
      id: 'program',
      title: '📋 College Principal / School Head',
      personName: 'Dr. Ashok Deshpande',
      unitLabel: 'Gyanodaya Senior College',
      badgeColor: 'emerald',
      description: 'Reviews unit-level documents before submitting to Central Society Governance.',
    },
    {
      id: 'university',
      title: '🛡️ Society IQAC & Trust Secretary',
      personName: 'Shri. M. K. Singhania',
      unitLabel: 'Gyanodaya Education Society',
      badgeColor: 'blue',
      description: 'Oversees all 7 colleges & 3 schools and signs off statutory disclosures.',
    },
  ],
};

export const ALL_INSTITUTION_PROFILES: InstitutionHierarchyProfile[] = [
  AFFILIATED_COLLEGE_PROFILE,
  AUTONOMOUS_COLLEGE_PROFILE,
  MULTI_COLLEGE_UNIVERSITY_PROFILE,
  EDUCATIONAL_INSTITUTE_PROFILE,
];

const STORAGE_KEY_INSTITUTION_MODE = 'cms_institution_demo_mode';

/**
 * Get active institution demo mode (defaults to 'affiliated_college')
 */
export const getStoredInstitutionMode = (): InstitutionDemoMode => {
  return 'multi_college_university';
};

/**
 * Get profile by mode
 */
export const getInstitutionProfileByMode = (mode: InstitutionDemoMode): InstitutionHierarchyProfile => {
  switch (mode) {
    case 'autonomous_college':
      return AUTONOMOUS_COLLEGE_PROFILE;
    case 'multi_college_university':
      return MULTI_COLLEGE_UNIVERSITY_PROFILE;
    case 'educational_institute':
      return EDUCATIONAL_INSTITUTE_PROFILE;
    case 'affiliated_college':
    default:
      return AFFILIATED_COLLEGE_PROFILE;
  }
};

/**
 * Get active profile based on stored mode
 */
export const getActiveInstitutionProfile = (): InstitutionHierarchyProfile => {
  return getInstitutionProfileByMode(getStoredInstitutionMode());
};

/**
 * Switch institution demo mode live with 1 click
 */
export const setStoredInstitutionMode = (mode: InstitutionDemoMode): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY_INSTITUTION_MODE, mode);

  // Sync tenant and hierarchy mode to maintain backward compatibility
  if (mode === 'multi_college_university') {
    setTenantHierarchyMode('elite-tech', 'university_schools');
    setActiveTenantId('elite-tech');
    setActiveNaacRole('university');
  } else if (mode === 'educational_institute') {
    setTenantHierarchyMode('elite-tech', 'college_departments');
    setActiveTenantId('elite-tech');
    setActiveNaacRole('university');
  } else {
    // affiliated_college or autonomous_college
    setTenantHierarchyMode('elite-autonomous', 'college_departments');
    setActiveTenantId('elite-autonomous');
    setActiveNaacRole('university');
  }

  // Dispatch events for all listening components (including isolated NAAC buckets)
  window.dispatchEvent(new CustomEvent('institution-mode-changed', { detail: { mode } }));
  window.dispatchEvent(new Event('tenant-changed'));
  window.dispatchEvent(new Event('naac-hierarchy-changed'));
  window.dispatchEvent(new Event('naac-role-changed'));
  window.dispatchEvent(new Event('naac-dms-updated'));
  window.dispatchEvent(new Event('naac-cycles-updated'));
  window.dispatchEvent(new Event('naac-extended-profile-updated'));
  window.dispatchEvent(new Event('naac-dvv-updated'));
  window.dispatchEvent(new Event('naac-dvv-docs-updated'));
};

/**
 * Helper to get departments for current mode and optional schoolId filter
 */
export const getActiveDepartments = (schoolId?: string): DepartmentNode[] => {
  const profile = getActiveInstitutionProfile();
  if (profile.id !== 'multi_college_university') {
    return profile.departments;
  }
  if (schoolId) {
    const school = profile.schools.find(s => s.id === schoolId);
    return school ? school.departments : profile.departments;
  }
  return profile.departments;
};
