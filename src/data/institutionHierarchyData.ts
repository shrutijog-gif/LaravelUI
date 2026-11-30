/**
 * Institutional Hierarchy Data Architecture
 * Supports 1-Click Demo Switching between:
 * 1. Affiliated College Demo: College ──▶ Academic Departments
 * 2. Multi-College University Demo: University ──▶ Constituent Colleges / Schools ──▶ Departments / Programs
 * 100% Client-Side LocalStorage with Live Sync
 */

import { setTenantHierarchyMode, setActiveNaacRole, NaacSimRole, NaacHierarchyMode } from './naacDmsData';
import { setActiveTenantId } from './tenantData';

export type InstitutionDemoMode = 'affiliated_college' | 'multi_college_university' | 'educational_institute';

export interface DepartmentNode {
  id: string;
  name: string;
  code: string;
  hodName: string;
  hodEmail?: string;
  facultyCount: number;
  studentCount: number;
  schoolId?: string;
}

export interface SchoolCollegeNode {
  id: string;
  name: string;
  code: string;
  deanName: string;
  deanEmail?: string;
  departments: DepartmentNode[];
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
  name: string;
  shortName: string;
  subtitle: string;
  badge: string;
  tenantId: string;
  hierarchyDepth: 2 | 3;
  hierarchyPath: string;
  description: string;
  schools: SchoolCollegeNode[];
  departments: DepartmentNode[];
  roles: WorkflowRoleNode[];
}

export const AFFILIATED_COLLEGE_PROFILE: InstitutionHierarchyProfile = {
  id: 'affiliated_college',
  name: 'Elite College of Arts, Science and Commerce (Autonomous)',
  shortName: 'Elite Autonomous College',
  subtitle: 'Autonomous Affiliated College • Grade A++ (CGPA 3.78)',
  badge: '🏛️ Affiliated College Demo',
  tenantId: 'elite-autonomous',
  hierarchyDepth: 2,
  hierarchyPath: 'College ──▶ Academic Departments',
  description: 'Designed for single-campus autonomous and affiliated colleges. Authors submit within their department directly to the College IQAC Coordinator.',
  schools: [],
  departments: [
    {
      id: 'dept-cs',
      name: 'Department of Computer Science & Data Analytics',
      code: 'CS-DEPT',
      hodName: 'Dr. Ramesh Gupta',
      hodEmail: 'hod.cs@elitecollege.edu',
      facultyCount: 22,
      studentCount: 420,
    },
    {
      id: 'dept-comm',
      name: 'Department of Commerce & Financial Management',
      code: 'COMM-DEPT',
      hodName: 'Dr. Anita Sharma',
      hodEmail: 'hod.commerce@elitecollege.edu',
      facultyCount: 18,
      studentCount: 560,
    },
    {
      id: 'dept-biotech',
      name: 'Department of Food Science & Clinical Nutrition',
      code: 'FSN-DEPT',
      hodName: 'Dr. Suniti Sen',
      hodEmail: 'hod.foodsci@elitecollege.edu',
      facultyCount: 14,
      studentCount: 280,
    },
    {
      id: 'dept-phys',
      name: 'Department of Physical Sciences & Electronics',
      code: 'PHYS-DEPT',
      hodName: 'Dr. S. K. Nair',
      hodEmail: 'hod.physics@elitecollege.edu',
      facultyCount: 16,
      studentCount: 310,
    },
    {
      id: 'dept-hum',
      name: 'Department of Humanities & Social Sciences',
      code: 'HUM-DEPT',
      hodName: 'Dr. Meenakshi Sundaram',
      hodEmail: 'hod.humanities@elitecollege.edu',
      facultyCount: 15,
      studentCount: 340,
    },
  ],
  roles: [
    {
      id: 'faculty',
      title: '✍️ Author (Faculty)',
      personName: 'Dr. Ramesh Gupta',
      unitLabel: 'Dept. of Computer Science',
      badgeColor: 'amber',
      description: 'Uploads documents, drafts qualitative SSR narratives, and attaches verified proof.',
    },
    {
      id: 'program',
      title: '📋 HOD / Reviewer',
      personName: 'Dr. Anita Sharma',
      unitLabel: 'Dept. Reviewer',
      badgeColor: 'emerald',
      description: 'Verifies departmental accuracy before submitting forward to IQAC.',
    },
    {
      id: 'university',
      title: '🛡️ College IQAC Coordinator',
      personName: 'Dr. Vikram Malhotra',
      unitLabel: 'College IQAC Directorate',
      badgeColor: 'purple',
      description: 'Reviews, approves, and publishes accredited documents to the Public SSR / Website.',
    },
  ],
};

export const EDUCATIONAL_INSTITUTE_PROFILE: InstitutionHierarchyProfile = {
  id: 'educational_institute',
  name: 'Elite Institute of Technology & Management',
  shortName: 'Elite Educational Institute',
  subtitle: 'Stand-alone Professional Institute • AICTE & NAAC Approved',
  badge: '🏢 Educational Institute Demo',
  tenantId: 'elite-tech',
  hierarchyDepth: 2,
  hierarchyPath: 'Institute ──▶ Academic Departments',
  description: 'Designed for stand-alone polytechnics, engineering/management institutes, and specialized academies.',
  schools: [],
  departments: [
    {
      id: 'inst-dept-cs',
      name: 'Department of Computer Science & Engineering',
      code: 'CS-DEPT',
      hodName: 'Dr. Ramesh Gupta',
      hodEmail: 'hod.cs@eliteinstitute.edu',
      facultyCount: 20,
      studentCount: 380,
    },
    {
      id: 'inst-dept-mech',
      name: 'Department of Mechanical & Mechatronics Engineering',
      code: 'ME-DEPT',
      hodName: 'Dr. V. K. Sharma',
      hodEmail: 'hod.mech@eliteinstitute.edu',
      facultyCount: 16,
      studentCount: 290,
    },
    {
      id: 'inst-dept-mgmt',
      name: 'Department of Management Studies (MBA)',
      code: 'MBA-DEPT',
      hodName: 'Dr. Anita Sharma',
      hodEmail: 'hod.mba@eliteinstitute.edu',
      facultyCount: 14,
      studentCount: 240,
    },
    {
      id: 'inst-dept-app',
      name: 'Department of Applied Sciences & Humanities',
      code: 'ASH-DEPT',
      hodName: 'Dr. Suniti Sen',
      hodEmail: 'hod.ash@eliteinstitute.edu',
      facultyCount: 12,
      studentCount: 210,
    },
  ],
  roles: [
    {
      id: 'faculty',
      title: '✍️ Faculty (Author)',
      personName: 'Dr. Ramesh Gupta',
      unitLabel: 'Dept. of Computer Science',
      badgeColor: 'amber',
      description: 'Uploads documents, drafts qualitative SSR narratives, and attaches verified proof.',
    },
    {
      id: 'program',
      title: '📋 HOD / Reviewer',
      personName: 'Dr. Anita Sharma',
      unitLabel: 'Department Head',
      badgeColor: 'emerald',
      description: 'Verifies departmental accuracy before submitting forward to IQAC.',
    },
    {
      id: 'university',
      title: '🛡️ Institute IQAC Coordinator',
      personName: 'Dr. Vikram Malhotra',
      unitLabel: 'Institute IQAC Directorate',
      badgeColor: 'blue',
      description: 'Reviews, approves, and locks accredited documentation for final SSR Dossier.',
    },
  ],
};

export const MULTI_COLLEGE_UNIVERSITY_PROFILE: InstitutionHierarchyProfile = {
  id: 'multi_college_university',
  name: 'ITM Skills University',
  shortName: 'ITM Skills University',
  subtitle: 'Multi-Campus University • 5 Constituent Colleges • 18 Programs',
  badge: '🎓 Multi-College University Demo',
  tenantId: 'elite-tech',
  hierarchyDepth: 3,
  hierarchyPath: 'University ──▶ Constituent Colleges ──▶ Departments / Programs',
  description: 'Designed for state, central, and private universities managing multiple constituent colleges and academic departments.',
  schools: [
    {
      id: 'school-tech',
      name: 'College of Technology & Engineering',
      code: 'COE',
      deanName: 'Dr. Rajesh Sharma',
      deanEmail: 'dean.tech@itmuniversity.edu',
      departments: [
        {
          id: 'prog-cse',
          name: 'B.Tech Computer Science & Engineering',
          code: 'BTECH-CSE',
          hodName: 'Prof. Anita Verma',
          hodEmail: 'hod.cse@itmuniversity.edu',
          facultyCount: 28,
          studentCount: 540,
          schoolId: 'school-tech',
        },
        {
          id: 'prog-ai',
          name: 'B.Tech AI & Data Science',
          code: 'BTECH-AIDS',
          hodName: 'Dr. K. Raman',
          hodEmail: 'hod.aids@itmuniversity.edu',
          facultyCount: 18,
          studentCount: 320,
          schoolId: 'school-tech',
        },
        {
          id: 'prog-ece',
          name: 'B.Tech Electronics & Communication',
          code: 'BTECH-ECE',
          hodName: 'Dr. V. Pillai',
          hodEmail: 'hod.ece@itmuniversity.edu',
          facultyCount: 16,
          studentCount: 260,
          schoolId: 'school-tech',
        },
      ],
    },
    {
      id: 'school-mgmt',
      name: 'College of Commerce & Business Studies',
      code: 'CCBS',
      deanName: 'Dr. Sunita Singhania',
      deanEmail: 'dean.mgmt@itmuniversity.edu',
      departments: [
        {
          id: 'prog-mba',
          name: 'Master of Business Administration (MBA)',
          code: 'MBA',
          hodName: 'Prof. R. K. Goel',
          hodEmail: 'hod.mba@itmuniversity.edu',
          facultyCount: 24,
          studentCount: 380,
          schoolId: 'school-mgmt',
        },
        {
          id: 'prog-bcom',
          name: 'B.Com Honors & Financial Markets',
          code: 'BCOM-FIN',
          hodName: 'Dr. Neha Agarwal',
          hodEmail: 'hod.bcom@itmuniversity.edu',
          facultyCount: 15,
          studentCount: 420,
          schoolId: 'school-mgmt',
        },
      ],
    },
    {
      id: 'school-health',
      name: 'College of Life Sciences & Health Technologies',
      code: 'CLSH',
      deanName: 'Dr. Alok Mathur',
      deanEmail: 'dean.health@itmuniversity.edu',
      departments: [
        {
          id: 'prog-nutr',
          name: 'M.Sc Clinical Nutrition & Dietetics',
          code: 'MSC-CND',
          hodName: 'Dr. Suniti Sen',
          hodEmail: 'hod.nutr@itmuniversity.edu',
          facultyCount: 12,
          studentCount: 190,
          schoolId: 'school-health',
        },
        {
          id: 'prog-biotech',
          name: 'B.Sc Medical Biotechnology',
          code: 'BSC-BIOTECH',
          hodName: 'Dr. Tarun Roy',
          hodEmail: 'hod.biotech@itmuniversity.edu',
          facultyCount: 14,
          studentCount: 210,
          schoolId: 'school-health',
        },
      ],
    },
    {
      id: 'school-arts',
      name: 'School of Humanities, Media & Design',
      code: 'SHMD',
      deanName: 'Dr. Vandana Joshi',
      deanEmail: 'dean.arts@itmuniversity.edu',
      departments: [
        {
          id: 'prog-media',
          name: 'B.A. Media & Digital Communication',
          code: 'BA-MEDIA',
          hodName: 'Prof. S. Bose',
          hodEmail: 'hod.media@itmuniversity.edu',
          facultyCount: 14,
          studentCount: 280,
          schoolId: 'school-arts',
        },
        {
          id: 'prog-design',
          name: 'B.Des User Experience & Digital Arts',
          code: 'BDES-UX',
          hodName: 'Dr. Maya Iyer',
          hodEmail: 'hod.design@itmuniversity.edu',
          facultyCount: 11,
          studentCount: 170,
          schoolId: 'school-arts',
        },
      ],
    },
  ],
  departments: [
    // Flat convenience list for university mode
    { id: 'prog-cse', name: 'B.Tech Computer Science & Engineering', code: 'BTECH-CSE', hodName: 'Prof. Anita Verma', facultyCount: 28, studentCount: 540, schoolId: 'school-tech' },
    { id: 'prog-ai', name: 'B.Tech AI & Data Science', code: 'BTECH-AIDS', hodName: 'Dr. K. Raman', facultyCount: 18, studentCount: 320, schoolId: 'school-tech' },
    { id: 'prog-ece', name: 'B.Tech Electronics & Communication', code: 'BTECH-ECE', hodName: 'Dr. V. Pillai', facultyCount: 16, studentCount: 260, schoolId: 'school-tech' },
    { id: 'prog-mba', name: 'Master of Business Administration (MBA)', code: 'MBA', hodName: 'Prof. R. K. Goel', facultyCount: 24, studentCount: 380, schoolId: 'school-mgmt' },
    { id: 'prog-bcom', name: 'B.Com Honors & Financial Markets', code: 'BCOM-FIN', hodName: 'Dr. Neha Agarwal', facultyCount: 15, studentCount: 420, schoolId: 'school-mgmt' },
    { id: 'prog-nutr', name: 'M.Sc Clinical Nutrition & Dietetics', code: 'MSC-CND', hodName: 'Dr. Suniti Sen', facultyCount: 12, studentCount: 190, schoolId: 'school-health' },
    { id: 'prog-biotech', name: 'B.Sc Medical Biotechnology', code: 'BSC-BIOTECH', hodName: 'Dr. Tarun Roy', facultyCount: 14, studentCount: 210, schoolId: 'school-health' },
    { id: 'prog-media', name: 'B.A. Media & Digital Communication', code: 'BA-MEDIA', hodName: 'Prof. S. Bose', facultyCount: 14, studentCount: 280, schoolId: 'school-arts' },
    { id: 'prog-design', name: 'B.Des User Experience & Digital Arts', code: 'BDES-UX', hodName: 'Dr. Maya Iyer', facultyCount: 11, studentCount: 170, schoolId: 'school-arts' },
  ],
  roles: [
    {
      id: 'faculty',
      title: '✍️ Department Faculty',
      personName: 'Dr. Ramesh Gupta',
      unitLabel: 'B.Tech CSE (Dept Faculty)',
      badgeColor: 'amber',
      description: 'Uploads ground proof and prepares criteria metric writeups.',
    },
    {
      id: 'program',
      title: '📋 Program Coordinator (HOD)',
      personName: 'Prof. Anita Verma',
      unitLabel: 'B.Tech CSE (HOD)',
      badgeColor: 'emerald',
      description: 'Compiles departmental submissions and forwards to College/School Dean.',
    },
    {
      id: 'school',
      title: '🏛️ College / School Dean',
      personName: 'Dr. Rajesh Sharma',
      unitLabel: 'School of Technology Dean',
      badgeColor: 'blue',
      description: 'Reviews constituent college readiness across all programs.',
    },
    {
      id: 'university',
      title: '🛡️ Central University IQAC',
      personName: 'Dr. Vikram Malhotra',
      unitLabel: 'Central IQAC Directorate',
      badgeColor: 'purple',
      description: 'Final university accreditation authority; approves and publishes to Public SSR.',
    },
  ],
};

const STORAGE_KEY_INSTITUTION_MODE = 'cms_institution_demo_mode';

/**
 * Get active institution demo mode (defaults to 'affiliated_college')
 */
export const getStoredInstitutionMode = (): InstitutionDemoMode => {
  if (typeof window === 'undefined') return 'affiliated_college';
  const saved = localStorage.getItem(STORAGE_KEY_INSTITUTION_MODE) as InstitutionDemoMode | null;
  if (saved === 'affiliated_college' || saved === 'multi_college_university' || saved === 'educational_institute') {
    return saved;
  }
  return 'affiliated_college';
};

/**
 * Get active profile based on stored mode
 */
export const getActiveInstitutionProfile = (): InstitutionHierarchyProfile => {
  const mode = getStoredInstitutionMode();
  if (mode === 'multi_college_university') return MULTI_COLLEGE_UNIVERSITY_PROFILE;
  if (mode === 'educational_institute') return EDUCATIONAL_INSTITUTE_PROFILE;
  return AFFILIATED_COLLEGE_PROFILE;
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
    setTenantHierarchyMode('elite-autonomous', 'college_departments');
    setActiveTenantId('elite-autonomous');
    setActiveNaacRole('university');
  }

  // Dispatch events for all listening components
  window.dispatchEvent(new CustomEvent('institution-mode-changed', { detail: { mode } }));
  window.dispatchEvent(new Event('tenant-changed'));
  window.dispatchEvent(new Event('naac-hierarchy-changed'));
  window.dispatchEvent(new Event('naac-role-changed'));
};

/**
 * Helper to get departments for current mode and optional schoolId filter
 */
export const getActiveDepartments = (schoolId?: string): DepartmentNode[] => {
  const profile = getActiveInstitutionProfile();
  if (profile.id === 'affiliated_college') {
    return profile.departments;
  }
  if (schoolId) {
    const school = profile.schools.find(s => s.id === schoolId);
    return school ? school.departments : profile.departments;
  }
  return profile.departments;
};
