import { InstitutionDemoMode, getStoredInstitutionMode } from './institutionHierarchyData';

export type UserPermission = 'Approver' | 'Admin' | 'Editor' | 'Viewer';

export const USER_PERMISSIONS: UserPermission[] = ['Approver', 'Admin', 'Editor', 'Viewer'];

export interface ManagedRole {
  id: string;
  name: string;
  levelBadge: string;
  avatarIcon: string;
  description: string;
  applicableTracks: InstitutionDemoMode[];
  isSystem?: boolean;
  createdAt: string;
}

export interface UserScopeAssignment {
  id: string;
  schoolId?: string;
  schoolName?: string;
  departmentId?: string;
  departmentName?: string;
  roleId: string;
  permission: UserPermission;
}

export interface ManagedUser {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  username: string;
  password?: string;
  phone?: string;
  title: string;
  departmentOrSchool: string;
  roleIds: string[];
  assignments: UserScopeAssignment[];
  status: 'active' | 'inactive';
  institutionMode?: InstitutionDemoMode;
  createdAt: string;
}

const STORAGE_KEY_ROLES = 'cms_managed_roles_v2';
const STORAGE_KEY_USERS_PREFIX = 'cms_managed_users_v3_';
const LEGACY_STORAGE_KEY_USERS_V2 = 'cms_managed_users_v2';
const MIGRATION_FLAG_KEY = 'cms_managed_users_v3_migrated';

const ALL_TRACKS: InstitutionDemoMode[] = [
  'affiliated_college',
  'autonomous_college',
  'multi_college_university',
  'educational_institute',
];

export const DEFAULT_MANAGED_ROLES: ManagedRole[] = [
  {
    id: 'faculty',
    name: 'Faculty Member',
    levelBadge: 'L0 Contributor',
    avatarIcon: '🎓',
    description: 'Uploads academic evidence, research records, and criterion proofs',
    applicableTracks: ALL_TRACKS,
    isSystem: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'hod',
    name: 'Department HOD / Head',
    levelBadge: 'L1 Dept Reviewer',
    avatarIcon: '📋',
    description: 'Verifies departmental accuracy, completeness, and endorses upward',
    applicableTracks: ALL_TRACKS,
    isSystem: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'department_iqac',
    name: 'Department IQAC Coordinator',
    levelBadge: 'L1 Dept IQAC',
    avatarIcon: '🛡️',
    description: 'Coordinates departmental NAAC evidence compilation and reviews faculty submissions',
    applicableTracks: ALL_TRACKS,
    isSystem: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'dean',
    name: 'Constituent College Dean',
    levelBadge: 'L2 College Authority',
    avatarIcon: '🏛️',
    description: 'Constituent college approval across engineering, management, or arts',
    applicableTracks: ['multi_college_university'],
    isSystem: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'college_iqac',
    name: 'College IQAC Coordinator',
    levelBadge: 'L2 Quality Directorate',
    avatarIcon: '🛡️',
    description: 'Reviews SSR metric compliance, audit readiness, and benchmarks at college level',
    applicableTracks: ALL_TRACKS,
    isSystem: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'coe',
    name: 'Controller of Examinations (CoE)',
    levelBadge: 'L2 Exam Authority',
    avatarIcon: '📝',
    description: 'Certifies autonomous examination reforms, result declarations, and pass percentages (NAAC 2.5)',
    applicableTracks: ['autonomous_college', 'multi_college_university'],
    isSystem: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'principal',
    name: 'Principal',
    levelBadge: 'L3 Head of Institution',
    avatarIcon: '🏛️',
    description: 'Apex institutional sign-off and public statutory release',
    applicableTracks: ['affiliated_college', 'autonomous_college', 'educational_institute'],
    isSystem: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'vice_principal',
    name: 'Vice Principal',
    levelBadge: 'L3 Academic Admin',
    avatarIcon: '🎖️',
    description: 'Deputy institutional review and academic sign-off authority',
    applicableTracks: ['affiliated_college', 'autonomous_college'],
    isSystem: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'university_iqac',
    name: 'University IQAC Coordinator',
    levelBadge: 'L3 Central Directorate',
    avatarIcon: '🛡️',
    description: 'Multi-college consolidation, audit validation, and SSR dossier lock',
    applicableTracks: ['multi_college_university'],
    isSystem: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'director',
    name: 'Institute Director',
    levelBadge: 'L2 Institute Head',
    avatarIcon: '🏛️',
    description: 'Academic and campus-level executive sign-off',
    applicableTracks: ['educational_institute'],
    isSystem: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'trustee',
    name: 'Society General Secretary / Trustee',
    levelBadge: 'L3 Governance Trust',
    avatarIcon: '🏢',
    description: 'Management trust board sign-off and statutory endorsement',
    applicableTracks: ['educational_institute'],
    isSystem: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'registrar',
    name: 'University Registrar',
    levelBadge: 'L4 Statutory Sign-off',
    avatarIcon: '📜',
    description: 'Statutory compliance and administrative sign-off',
    applicableTracks: ['multi_college_university'],
    isSystem: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'vice_chancellor',
    name: 'Vice Chancellor / Provost',
    levelBadge: 'L5 Apex Executive',
    avatarIcon: '👑',
    description: 'Apex executive approval for university-wide disclosures',
    applicableTracks: ['multi_college_university'],
    isSystem: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'cms_admin',
    name: 'CMS Admin',
    levelBadge: 'System Admin',
    avatarIcon: '⚙️',
    description: 'Platform administrator across departments and modules',
    applicableTracks: ALL_TRACKS,
    isSystem: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

// ============================================================================
// ISOLATED DEFAULT USERS PER INSTITUTION DEMO MODE
// ============================================================================

const DEFAULT_AFFILIATED_COLLEGE_USERS: ManagedUser[] = [
  {
    id: 'u-aff-ramesh',
    firstName: 'Dr. Ramesh',
    lastName: 'Gupta',
    name: 'Dr. Ramesh Gupta',
    email: 'ramesh.gupta@saraswaticollege.edu.in',
    username: 'rameshgupta101',
    password: 'Welcome@123',
    phone: '+91 98201 11223',
    title: 'Faculty Member',
    departmentOrSchool: 'Department of Computer Applications',
    roleIds: ['faculty'],
    assignments: [
      {
        id: 'asg-aff-ramesh',
        departmentId: 'aff-dept-bca',
        departmentName: 'Department of Computer Applications',
        roleId: 'faculty',
        permission: 'Editor',
      },
    ],
    status: 'active',
    institutionMode: 'affiliated_college',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-aff-anita',
    firstName: 'Dr. Anita',
    lastName: 'Sharma',
    name: 'Dr. Anita Sharma',
    email: 'anita.sharma@saraswaticollege.edu.in',
    username: 'anitasharma202',
    password: 'Welcome@123',
    phone: '+91 98202 77889',
    title: 'Department HOD / Head',
    departmentOrSchool: 'Department of Accountancy',
    roleIds: ['hod'],
    assignments: [
      {
        id: 'asg-aff-anita',
        departmentId: 'aff-dept-acc',
        departmentName: 'Department of Accountancy',
        roleId: 'hod',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'affiliated_college',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-aff-meera',
    firstName: 'Dr. Meera',
    lastName: 'Kulkarni',
    name: 'Dr. Meera Kulkarni',
    email: 'meera.kulkarni@saraswaticollege.edu.in',
    username: 'meerakulkarni205',
    password: 'Welcome@123',
    phone: '+91 98203 44112',
    title: 'Department IQAC Coordinator',
    departmentOrSchool: 'Department of English',
    roleIds: ['department_iqac'],
    assignments: [
      {
        id: 'asg-aff-meera',
        departmentId: 'aff-dept-eng',
        departmentName: 'Department of English',
        roleId: 'department_iqac',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'affiliated_college',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-aff-vikram',
    firstName: 'Dr. Vikram',
    lastName: 'Malhotra',
    name: 'Dr. Vikram Malhotra',
    email: 'iqac@saraswaticollege.edu.in',
    username: 'vikramiqac401',
    password: 'Welcome@123',
    phone: '+91 98200 20001',
    title: 'College IQAC Coordinator',
    departmentOrSchool: 'All Departments',
    roleIds: ['college_iqac'],
    assignments: [
      {
        id: 'asg-aff-vikram',
        departmentName: 'All Departments',
        roleId: 'college_iqac',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'affiliated_college',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-aff-rajesh',
    firstName: 'Dr. Rajesh',
    lastName: 'Sharma',
    name: 'Dr. Rajesh Sharma',
    email: 'principal@saraswaticollege.edu.in',
    username: 'rajeshprincipal301',
    password: 'Welcome@123',
    phone: '+91 98200 10001',
    title: 'Principal',
    departmentOrSchool: 'All Departments',
    roleIds: ['principal'],
    assignments: [
      {
        id: 'asg-aff-rajesh',
        departmentName: 'All Departments',
        roleId: 'principal',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'affiliated_college',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-aff-meenakshi',
    firstName: 'Dr. Meenakshi',
    lastName: 'Sundaram',
    name: 'Dr. Meenakshi Sundaram',
    email: 'vp@saraswaticollege.edu.in',
    username: 'meenakshivp305',
    password: 'Welcome@123',
    phone: '+91 98200 30005',
    title: 'Vice Principal',
    departmentOrSchool: 'All Departments',
    roleIds: ['vice_principal'],
    assignments: [
      {
        id: 'asg-aff-vp',
        departmentName: 'All Departments',
        roleId: 'vice_principal',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'affiliated_college',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
];

const DEFAULT_UNIVERSITY_USERS: ManagedUser[] = [
  {
    id: 'u-univ-ramesh',
    firstName: 'Dr. Ramesh',
    lastName: 'Gupta',
    name: 'Dr. Ramesh Gupta',
    email: 'ramesh.gupta@apexuniversity.edu.in',
    username: 'ramesh_cse',
    password: 'Welcome@123',
    phone: '+91 98201 11223',
    title: 'Faculty Member',
    departmentOrSchool: 'Computer Science & Engineering',
    roleIds: ['faculty'],
    assignments: [
      {
        id: 'asg-u-ramesh',
        schoolId: 'school-eng',
        schoolName: 'College of Engineering',
        departmentId: 'dept-cse',
        departmentName: 'Computer Science & Engineering',
        roleId: 'faculty',
        permission: 'Editor',
      },
    ],
    status: 'active',
    institutionMode: 'multi_college_university',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-univ-neha-biz',
    firstName: 'Dr. Neha',
    lastName: 'Agarwal',
    name: 'Dr. Neha Agarwal',
    email: 'neha.agarwal@apexuniversity.edu.in',
    username: 'neha_mba',
    password: 'Welcome@123',
    phone: '+91 98201 22334',
    title: 'Faculty Member',
    departmentOrSchool: 'Master of Business Administration',
    roleIds: ['faculty'],
    assignments: [
      {
        id: 'asg-u-neha-biz',
        schoolId: 'school-biz',
        schoolName: 'Business School',
        departmentId: 'dept-mba',
        departmentName: 'Master of Business Administration',
        roleId: 'faculty',
        permission: 'Editor',
      },
    ],
    status: 'active',
    institutionMode: 'multi_college_university',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-univ-anita',
    firstName: 'Prof. Anita',
    lastName: 'Verma',
    name: 'Prof. Anita Verma',
    email: 'anita.verma@apexuniversity.edu.in',
    username: 'anita_hod_cse',
    password: 'Welcome@123',
    phone: '+91 98202 33445',
    title: 'Department HOD / Head',
    departmentOrSchool: 'Computer Science & Engineering',
    roleIds: ['hod'],
    assignments: [
      {
        id: 'asg-u-anita',
        schoolId: 'school-eng',
        schoolName: 'College of Engineering',
        departmentId: 'dept-cse',
        departmentName: 'Computer Science & Engineering',
        roleId: 'hod',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'multi_college_university',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-univ-neha',
    firstName: 'Dr. Neha',
    lastName: 'Agarwal',
    name: 'Dr. Neha Agarwal',
    email: 'neha.agarwal@apexuniversity.edu.in',
    username: 'neha_iqac_biz',
    password: 'Welcome@123',
    phone: '+91 98203 67890',
    title: 'College IQAC Coordinator',
    departmentOrSchool: 'Business School',
    roleIds: ['college_iqac'],
    assignments: [
      {
        id: 'asg-u-neha',
        schoolId: 'school-biz',
        schoolName: 'Business School',
        departmentName: 'All Departments',
        roleId: 'college_iqac',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'multi_college_university',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-univ-rajesh',
    firstName: 'Dr. Rajesh',
    lastName: 'Sharma',
    name: 'Dr. Rajesh Sharma',
    email: 'dean.eng@apexuniversity.edu.in',
    username: 'rajesh_dean_eng',
    password: 'Welcome@123',
    phone: '+91 98200 10001',
    title: 'Constituent College Dean',
    departmentOrSchool: 'College of Engineering',
    roleIds: ['dean', 'college_iqac'],
    assignments: [
      {
        id: 'asg-u-rajesh',
        schoolId: 'school-eng',
        schoolName: 'College of Engineering',
        departmentName: 'All Departments',
        roleId: 'dean',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'multi_college_university',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-univ-goel',
    firstName: 'Prof. R. K.',
    lastName: 'Goel',
    name: 'Prof. R. K. Goel',
    email: 'rk.goel@apexuniversity.edu.in',
    username: 'rkgoel_hod_mba',
    password: 'Welcome@123',
    phone: '+91 98202 55661',
    title: 'Department HOD / Head',
    departmentOrSchool: 'Master of Business Administration (MBA)',
    roleIds: ['hod'],
    assignments: [
      {
        id: 'asg-u-goel',
        schoolId: 'school-biz',
        schoolName: 'Business School',
        departmentId: 'dept-mba',
        departmentName: 'Master of Business Administration (MBA)',
        roleId: 'hod',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'multi_college_university',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-univ-maya',
    firstName: 'Dr. Maya',
    lastName: 'Iyer',
    name: 'Dr. Maya Iyer',
    email: 'maya.iyer@apexuniversity.edu.in',
    username: 'maya_hod_ux',
    password: 'Welcome@123',
    phone: '+91 98202 88991',
    title: 'Department HOD / Head',
    departmentOrSchool: 'User Experience (UX) Design',
    roleIds: ['hod'],
    assignments: [
      {
        id: 'asg-u-maya',
        schoolId: 'school-design',
        schoolName: 'College of Design & Media',
        departmentId: 'dept-ux',
        departmentName: 'User Experience (UX) Design',
        roleId: 'hod',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'multi_college_university',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-univ-sunita',
    firstName: 'Dr. Sunita',
    lastName: 'Singhania',
    name: 'Dr. Sunita Singhania',
    email: 'dean.business@apexuniversity.edu.in',
    username: 'sunita_dean_biz',
    password: 'Welcome@123',
    phone: '+91 98200 10002',
    title: 'Constituent College Dean',
    departmentOrSchool: 'Business School',
    roleIds: ['dean'],
    assignments: [
      {
        id: 'asg-u-sunita',
        schoolId: 'school-biz',
        schoolName: 'Business School',
        departmentName: 'All Departments',
        roleId: 'dean',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'multi_college_university',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-univ-vandana',
    firstName: 'Dr. Vandana',
    lastName: 'Joshi',
    name: 'Dr. Vandana Joshi',
    email: 'dean.design@apexuniversity.edu.in',
    username: 'vandana_dean_design',
    password: 'Welcome@123',
    phone: '+91 98200 10003',
    title: 'Constituent College Dean',
    departmentOrSchool: 'College of Design & Media',
    roleIds: ['dean', 'college_iqac'],
    assignments: [
      {
        id: 'asg-u-vandana',
        schoolId: 'school-design',
        schoolName: 'College of Design & Media',
        departmentName: 'All Departments',
        roleId: 'dean',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'multi_college_university',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-univ-vikram',
    firstName: 'Dr. Vikram',
    lastName: 'Malhotra',
    name: 'Dr. Vikram Malhotra',
    email: 'iqac.director@apexuniversity.edu.in',
    username: 'vikram_univ_iqac',
    password: 'Welcome@123',
    phone: '+91 98200 20001',
    title: 'University IQAC Coordinator',
    departmentOrSchool: 'All Colleges',
    roleIds: ['university_iqac'],
    assignments: [
      {
        id: 'asg-u-vikram',
        schoolName: 'All Colleges',
        departmentName: 'All Departments',
        roleId: 'university_iqac',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'multi_college_university',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-univ-nair',
    firstName: 'Prof. S. K.',
    lastName: 'Nair',
    name: 'Prof. S. K. Nair',
    email: 'registrar@apexuniversity.edu.in',
    username: 'sknair_registrar',
    password: 'Welcome@123',
    phone: '+91 98200 50001',
    title: 'University Registrar',
    departmentOrSchool: 'All Colleges',
    roleIds: ['registrar'],
    assignments: [
      {
        id: 'asg-u-nair',
        schoolName: 'All Colleges',
        departmentName: 'All Departments',
        roleId: 'registrar',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'multi_college_university',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-univ-sen',
    firstName: 'Prof. (Dr.) A. K.',
    lastName: 'Sen',
    name: 'Prof. (Dr.) A. K. Sen',
    email: 'vc@apexuniversity.edu.in',
    username: 'aksen_vc',
    password: 'Welcome@123',
    phone: '+91 98200 60001',
    title: 'Vice Chancellor / Provost',
    departmentOrSchool: 'All Colleges',
    roleIds: ['vice_chancellor'],
    assignments: [
      {
        id: 'asg-u-vc',
        schoolName: 'All Colleges',
        departmentName: 'All Departments',
        roleId: 'vice_chancellor',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'multi_college_university',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
];

const DEFAULT_INSTITUTE_USERS: ManagedUser[] = [
  {
    id: 'u-inst-ashok',
    firstName: 'Dr. Ashok',
    lastName: 'Deshpande',
    name: 'Dr. Ashok Deshpande',
    email: 'principal.senior@gyanodaya.edu.in',
    username: 'ashok_senior_principal',
    password: 'Welcome@123',
    phone: '+91 98201 11223',
    title: 'Principal',
    departmentOrSchool: 'Gyanodaya Senior College',
    roleIds: ['principal'],
    assignments: [
      {
        id: 'asg-i-ashok',
        departmentId: 'ges-senior',
        departmentName: 'Gyanodaya Senior College',
        roleId: 'principal',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'educational_institute',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-inst-anita',
    firstName: 'Dr. Anita',
    lastName: 'Sharma',
    name: 'Dr. Anita Sharma',
    email: 'director.mgmt@gyanodaya.edu.in',
    username: 'anita_mgmt_dir',
    password: 'Welcome@123',
    phone: '+91 98202 77889',
    title: 'Institute Director',
    departmentOrSchool: 'Gyanodaya Management Institute',
    roleIds: ['director'],
    assignments: [
      {
        id: 'asg-i-anita',
        departmentId: 'ges-mgmt',
        departmentName: 'Gyanodaya Management Institute',
        roleId: 'director',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'educational_institute',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-inst-shobha',
    firstName: 'Mrs. Shobha',
    lastName: 'Menon',
    name: 'Mrs. Shobha Menon',
    email: 'principal.publicschool@gyanodaya.edu.in',
    username: 'shobha_public_school',
    password: 'Welcome@123',
    phone: '+91 98200 10009',
    title: 'Principal',
    departmentOrSchool: 'Gyanodaya Public School',
    roleIds: ['principal'],
    assignments: [
      {
        id: 'asg-i-shobha',
        departmentId: 'ges-public',
        departmentName: 'Gyanodaya Public School',
        roleId: 'principal',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'educational_institute',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-inst-trustee',
    firstName: 'Shri. M. K.',
    lastName: 'Singhania',
    name: 'Shri. M. K. Singhania',
    email: 'trustee@gyanodaya.edu.in',
    username: 'mksinghania_trustee',
    password: 'Welcome@123',
    phone: '+91 98200 70001',
    title: 'Society General Secretary / Trustee',
    departmentOrSchool: 'All Institutions (7 Colleges + 3 Schools)',
    roleIds: ['trustee'],
    assignments: [
      {
        id: 'asg-i-trustee',
        departmentName: 'All Departments',
        roleId: 'trustee',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'educational_institute',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
];

const DEFAULT_AUTONOMOUS_COLLEGE_USERS: ManagedUser[] = [
  {
    id: 'u-auto-pravin',
    firstName: 'Dr. Pravin',
    lastName: 'Kulkarni',
    name: 'Dr. Pravin Kulkarni',
    email: 'pravin.kulkarni@horizonautonomous.edu.in',
    username: 'pravin_auto_cs',
    password: 'Welcome@123',
    phone: '+91 98211 44556',
    title: 'Faculty Member',
    departmentOrSchool: 'Department of Computer Applications',
    roleIds: ['faculty'],
    assignments: [
      {
        id: 'asg-auto-pravin',
        departmentId: 'auto-dept-cs',
        departmentName: 'Department of Computer Applications',
        roleId: 'faculty',
        permission: 'Editor',
      },
    ],
    status: 'active',
    institutionMode: 'autonomous_college',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-auto-neha',
    firstName: 'Dr. Neha',
    lastName: 'Agarwal',
    name: 'Dr. Neha Agarwal',
    email: 'neha.agarwal@horizonautonomous.edu.in',
    username: 'neha_auto_hod',
    password: 'Welcome@123',
    phone: '+91 98212 77889',
    title: 'Department HOD / Head',
    departmentOrSchool: 'Department of Financial Accounting',
    roleIds: ['hod'],
    assignments: [
      {
        id: 'asg-auto-neha',
        departmentId: 'auto-dept-fin',
        departmentName: 'Department of Financial Accounting',
        roleId: 'hod',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'autonomous_college',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-auto-suniti',
    firstName: 'Dr. Suniti',
    lastName: 'Sen',
    name: 'Dr. Suniti Sen',
    email: 'suniti.sen@horizonautonomous.edu.in',
    username: 'suniti_dept_iqac',
    password: 'Welcome@123',
    phone: '+91 98213 55667',
    title: 'Department IQAC Coordinator',
    departmentOrSchool: 'Department of Chemistry',
    roleIds: ['department_iqac'],
    assignments: [
      {
        id: 'asg-auto-suniti',
        departmentId: 'auto-dept-chem',
        departmentName: 'Department of Chemistry',
        roleId: 'department_iqac',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'autonomous_college',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-auto-coe',
    firstName: 'Dr. K.',
    lastName: 'Raman',
    name: 'Dr. K. Raman',
    email: 'coe@horizonautonomous.edu.in',
    username: 'kraman_coe',
    password: 'Welcome@123',
    phone: '+91 98214 30001',
    title: 'Controller of Examinations (CoE)',
    departmentOrSchool: 'All Departments',
    roleIds: ['coe'],
    assignments: [
      {
        id: 'asg-auto-coe',
        departmentName: 'All Departments',
        roleId: 'coe',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'autonomous_college',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-auto-vikram',
    firstName: 'Dr. Vikram',
    lastName: 'Malhotra',
    name: 'Dr. Vikram Malhotra',
    email: 'iqac@horizonautonomous.edu.in',
    username: 'vikram_auto_iqac',
    password: 'Welcome@123',
    phone: '+91 98215 20001',
    title: 'College IQAC Coordinator',
    departmentOrSchool: 'All Departments',
    roleIds: ['college_iqac'],
    assignments: [
      {
        id: 'asg-auto-vikram',
        departmentName: 'All Departments',
        roleId: 'college_iqac',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'autonomous_college',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-auto-principal',
    firstName: 'Dr. Vandana',
    lastName: 'Joshi',
    name: 'Dr. Vandana Joshi',
    email: 'principal@horizonautonomous.edu.in',
    username: 'vandana_principal',
    password: 'Welcome@123',
    phone: '+91 98216 10001',
    title: 'Principal',
    departmentOrSchool: 'All Departments',
    roleIds: ['principal'],
    assignments: [
      {
        id: 'asg-auto-principal',
        departmentName: 'All Departments',
        roleId: 'principal',
        permission: 'Approver',
      },
    ],
    status: 'active',
    institutionMode: 'autonomous_college',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
];

const DEFAULT_USERS_BY_MODE: Record<InstitutionDemoMode, ManagedUser[]> = {
  affiliated_college: DEFAULT_AFFILIATED_COLLEGE_USERS,
  autonomous_college: DEFAULT_AUTONOMOUS_COLLEGE_USERS,
  multi_college_university: DEFAULT_UNIVERSITY_USERS,
  educational_institute: DEFAULT_INSTITUTE_USERS,
};

export const DEFAULT_MANAGED_USERS: ManagedUser[] = DEFAULT_AFFILIATED_COLLEGE_USERS;

const dispatchSyncEvent = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('users-roles-updated'));
    window.dispatchEvent(new Event('storage'));
  }
};

/**
 * One-time smart migration from shared v2 user list into isolated per-mode v3 buckets
 * Preserves custom users created by the tester (e.g., shruti.*, uni-naac-head.*)
 */
const ensurePerModeUsersMigrated = () => {
  if (typeof window === 'undefined') return;
  if (localStorage.getItem(MIGRATION_FLAG_KEY) === '1') return;

  try {
    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY_USERS_V2);
    const affiliated = [...DEFAULT_AFFILIATED_COLLEGE_USERS];
    const university = [...DEFAULT_UNIVERSITY_USERS];
    const institute = [...DEFAULT_INSTITUTE_USERS];

    if (legacyRaw) {
      const legacyUsers: ManagedUser[] = JSON.parse(legacyRaw);
      if (Array.isArray(legacyUsers)) {
        // Identify user-created custom entries (ids starting with 'u-17' or non-seeded ids)
        const seededLegacyIds = new Set([
          'u-ramesh', 'u-priya', 'u-anita', 'u-sharma', 'u-raman', 'u-neha',
          'u-rajesh', 'u-sunita', 'u-vikram', 'u-suniti-univ', 'u-meenakshi',
          'u-nair-reg', 'u-sen-vc', 'u-singhania', 'u-pravin',
        ]);
        const customUsers = legacyUsers.filter((u) => u && u.id && !seededLegacyIds.has(u.id));

        customUsers.forEach((cu) => {
          const isUnivRole = cu.roleIds?.some((rid) =>
            ['university_iqac', 'dean', 'registrar', 'vice_chancellor'].includes(rid)
          ) || cu.assignments?.some((a) => Boolean(a.schoolId) || a.schoolName === 'All Colleges');

          const isInstRole = cu.roleIds?.some((rid) => ['director', 'trustee'].includes(rid));

          if (isUnivRole) {
            university.unshift({ ...cu, institutionMode: 'multi_college_university' });
          } else if (isInstRole) {
            institute.unshift({ ...cu, institutionMode: 'educational_institute' });
          } else {
            affiliated.unshift({ ...cu, institutionMode: 'affiliated_college' });
          }
        });
      }
    }

    localStorage.setItem(`${STORAGE_KEY_USERS_PREFIX}affiliated_college`, JSON.stringify(affiliated));
    localStorage.setItem(`${STORAGE_KEY_USERS_PREFIX}autonomous_college`, JSON.stringify(DEFAULT_AUTONOMOUS_COLLEGE_USERS));
    localStorage.setItem(`${STORAGE_KEY_USERS_PREFIX}multi_college_university`, JSON.stringify(university));
    localStorage.setItem(`${STORAGE_KEY_USERS_PREFIX}educational_institute`, JSON.stringify(institute));
    localStorage.setItem(MIGRATION_FLAG_KEY, '1');
  } catch (e) {
    console.error('Failed migrating users to per-mode buckets:', e);
  }
};

export const getStoredRoles = (): ManagedRole[] => {
  if (typeof window === 'undefined') return DEFAULT_MANAGED_ROLES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ROLES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        let migrated = false;
        const normalized: ManagedRole[] = parsed.map((r: ManagedRole) => {
          const defMatch = DEFAULT_MANAGED_ROLES.find((d) => d.id === r.id);
          let nextRole = r;
          if (defMatch && defMatch.applicableTracks.includes('autonomous_college') && r.applicableTracks && !r.applicableTracks.includes('autonomous_college')) {
            migrated = true;
            nextRole = {
              ...nextRole,
              applicableTracks: Array.from(new Set([...nextRole.applicableTracks, 'autonomous_college'])) as InstitutionDemoMode[],
            };
          }
          if (nextRole.id === 'college_iqac' && (!nextRole.applicableTracks || !nextRole.applicableTracks.includes('multi_college_university'))) {
            migrated = true;
            nextRole = {
              ...nextRole,
              applicableTracks: Array.from(new Set([...(nextRole.applicableTracks || []), 'multi_college_university'])) as InstitutionDemoMode[],
            };
          }
          if (nextRole.id === 'principal' && nextRole.applicableTracks && !nextRole.applicableTracks.includes('educational_institute')) {
            migrated = true;
            nextRole = {
              ...nextRole,
              applicableTracks: Array.from(new Set([...nextRole.applicableTracks, 'educational_institute'])) as InstitutionDemoMode[],
            };
          }
          if (nextRole.id === 'university_iqac' && nextRole.name === 'Central University IQAC Director') {
            migrated = true;
            nextRole = {
              ...nextRole,
              name: 'University IQAC Coordinator',
            };
          }
          return nextRole;
        });

        DEFAULT_MANAGED_ROLES.forEach((defRole) => {
          if (
            (defRole.id === 'university_iqac' || defRole.id === 'college_iqac' || defRole.id === 'department_iqac' || defRole.id === 'coe') &&
            !normalized.some((r) => r.id === defRole.id)
          ) {
            if (defRole.id === 'department_iqac') {
              const hodIdx = normalized.findIndex((r) => r.id === 'hod');
              if (hodIdx >= 0) {
                normalized.splice(hodIdx + 1, 0, defRole);
              } else {
                normalized.push(defRole);
              }
            } else {
              normalized.push(defRole);
            }
            migrated = true;
          }
        });

        if (migrated) {
          localStorage.setItem(STORAGE_KEY_ROLES, JSON.stringify(normalized));
        }
        return normalized;
      }
    }
  } catch (e) {
    console.error('Failed reading managed roles:', e);
  }
  return DEFAULT_MANAGED_ROLES;
};

export const getRolesForActiveMode = (mode: InstitutionDemoMode): ManagedRole[] => {
  return getStoredRoles().filter(
    (r) =>
      !r.applicableTracks ||
      r.applicableTracks.length === 0 ||
      r.applicableTracks.includes(mode)
  );
};

export const saveRole = (role: ManagedRole): ManagedRole[] => {
  const current = getStoredRoles();
  const idx = current.findIndex((r) => r.id === role.id);
  const updated =
    idx >= 0
      ? current.map((r, i) => (i === idx ? role : r))
      : [role, ...current];

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY_ROLES, JSON.stringify(updated));
    dispatchSyncEvent();
  }
  return updated;
};

export const deleteRoleById = (roleId: string): ManagedRole[] => {
  const updated = getStoredRoles().filter((r) => r.id !== roleId);
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY_ROLES, JSON.stringify(updated));

    // Detach deleted role across all demo modes
    ALL_TRACKS.forEach((m) => {
      const modeUsers = getStoredUsers(m).map((u) => {
        const nextAssignments = (u.assignments || []).filter((a) => a.roleId !== roleId);
        const nextRoleIds = Array.from(new Set(nextAssignments.map((a) => a.roleId)));
        return {
          ...u,
          assignments: nextAssignments,
          roleIds: nextRoleIds,
        };
      });
      localStorage.setItem(`${STORAGE_KEY_USERS_PREFIX}${m}`, JSON.stringify(modeUsers));
    });
    dispatchSyncEvent();
  }
  return updated;
};

export const getStoredUsers = (mode?: InstitutionDemoMode): ManagedUser[] => {
  const targetMode = mode || getStoredInstitutionMode();
  if (typeof window === 'undefined') return DEFAULT_USERS_BY_MODE[targetMode];
  ensurePerModeUsersMigrated();
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY_USERS_PREFIX}${targetMode}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        if (targetMode === 'multi_college_university') {
          let changed = false;

          // Normalize legacy constituent college IDs/names to clean constituent college names (without Apex prefix)
          const normalizeSchool = (sid?: string, sname?: string) => {
            if (
              sid === 'school-tech' ||
              sname === 'College of Technology & Engineering' ||
              sname === 'Apex College of Engineering'
            ) {
              return { schoolId: 'school-eng', schoolName: 'College of Engineering' };
            }
            if (
              sid === 'school-mgmt' ||
              sname === 'College of Commerce & Business Studies' ||
              sname === 'Apex Business School'
            ) {
              return { schoolId: 'school-biz', schoolName: 'Business School' };
            }
            if (
              sid === 'school-arts' ||
              sid === 'school-health' ||
              sname === 'School of Humanities, Media & Design' ||
              sname === 'College of Life Sciences & Health Technologies' ||
              sname === 'Apex College of Design & Media'
            ) {
              return { schoolId: 'school-design', schoolName: 'College of Design & Media' };
            }
            return null;
          };

          let list: ManagedUser[] = parsed.map((u: ManagedUser) => {
            let uChanged = false;
            const nextAssignments = (u.assignments || []).map((a) => {
              const norm = normalizeSchool(a.schoolId, a.schoolName);
              if (norm && (norm.schoolId !== a.schoolId || norm.schoolName !== a.schoolName)) {
                uChanged = true;
                return { ...a, ...norm };
              }
              return a;
            });
            const deptNorm = normalizeSchool(undefined, u.departmentOrSchool);
            const nextDeptOrSchool = deptNorm ? deptNorm.schoolName : u.departmentOrSchool;
            if (nextDeptOrSchool !== u.departmentOrSchool) uChanged = true;

            if (uChanged) {
              changed = true;
              return { ...u, assignments: nextAssignments, departmentOrSchool: nextDeptOrSchool };
            }
            return u;
          });

          // One-time non-destructive backfill of 3-college HODs & Deans for ITM Skills University
          if (localStorage.getItem('cms_apex_3college_leaders_seeded') !== '1') {
            const existingIds = new Set(list.map((u) => u.id));
            const extraLeaders = DEFAULT_UNIVERSITY_USERS.filter(
              (u) =>
                ['u-univ-goel', 'u-univ-maya', 'u-univ-sunita', 'u-univ-vandana'].includes(u.id) &&
                !existingIds.has(u.id)
            );
            if (extraLeaders.length > 0) {
              list = [...list, ...extraLeaders];
              changed = true;
            }
            localStorage.setItem('cms_apex_3college_leaders_seeded', '1');
          }

          if (changed) {
            localStorage.setItem(`${STORAGE_KEY_USERS_PREFIX}${targetMode}`, JSON.stringify(list));
          }
          return list;
        }
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed reading managed users:', e);
  }
  return DEFAULT_USERS_BY_MODE[targetMode];
};

export const getAllUsersAcrossModes = (): { user: ManagedUser; mode: InstitutionDemoMode }[] => {
  const activeMode = getStoredInstitutionMode();
  const orderedModes: InstitutionDemoMode[] = [
    activeMode,
    ...ALL_TRACKS.filter((m) => m !== activeMode),
  ];
  const results: { user: ManagedUser; mode: InstitutionDemoMode }[] = [];
  orderedModes.forEach((m) => {
    getStoredUsers(m).forEach((u) => {
      results.push({ user: u, mode: m });
    });
  });
  return results;
};

export const saveUser = (user: ManagedUser, mode?: InstitutionDemoMode): ManagedUser[] => {
  const targetMode = mode || user.institutionMode || getStoredInstitutionMode();
  const current = getStoredUsers(targetMode);
  const normalizedRoleIds = Array.from(
    new Set(
      (user.assignments || []).length > 0
        ? user.assignments.map((a) => a.roleId)
        : user.roleIds
    )
  );
  const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name;
  const normalizedUser: ManagedUser = {
    ...user,
    name: fullName,
    roleIds: normalizedRoleIds,
    institutionMode: targetMode,
  };

  const idx = current.findIndex((u) => u.id === normalizedUser.id);
  const updated =
    idx >= 0
      ? current.map((u, i) => (i === idx ? normalizedUser : u))
      : [normalizedUser, ...current];

  if (typeof window !== 'undefined') {
    localStorage.setItem(`${STORAGE_KEY_USERS_PREFIX}${targetMode}`, JSON.stringify(updated));
    dispatchSyncEvent();
  }
  return updated;
};

export const deleteUserById = (userId: string, mode?: InstitutionDemoMode): ManagedUser[] => {
  const targetMode = mode || getStoredInstitutionMode();
  const updated = getStoredUsers(targetMode).filter((u) => u.id !== userId);
  if (typeof window !== 'undefined') {
    localStorage.setItem(`${STORAGE_KEY_USERS_PREFIX}${targetMode}`, JSON.stringify(updated));
    dispatchSyncEvent();
  }
  return updated;
};
