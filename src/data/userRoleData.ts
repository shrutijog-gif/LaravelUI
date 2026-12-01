import { InstitutionDemoMode } from './institutionHierarchyData';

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
  departmentId?: string; // '' or 'all' means College/Institution-wide (N/A)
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
  createdAt: string;
}

const STORAGE_KEY_ROLES = 'cms_managed_roles_v2';
const STORAGE_KEY_USERS = 'cms_managed_users_v2';

const ALL_TRACKS: InstitutionDemoMode[] = [
  'multi_college_university',
  'affiliated_college',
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
    description: 'Reviews SSR metric compliance, audit readiness, and benchmarks',
    applicableTracks: ['affiliated_college', 'educational_institute'],
    isSystem: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'principal',
    name: 'Principal',
    levelBadge: 'L3 Head of Institution',
    avatarIcon: '🏛️',
    description: 'Apex institutional sign-off and public statutory release',
    applicableTracks: ['affiliated_college'],
    isSystem: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'vice_principal',
    name: 'Vice Principal',
    levelBadge: 'L3 Academic Admin',
    avatarIcon: '🎖️',
    description: 'Deputy institutional review and academic sign-off authority',
    applicableTracks: ['affiliated_college'],
    isSystem: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'university_iqac',
    name: 'Central University IQAC Director',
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

export const DEFAULT_MANAGED_USERS: ManagedUser[] = [
  {
    id: 'u-ramesh',
    firstName: 'Dr. Ramesh',
    lastName: 'Gupta',
    name: 'Dr. Ramesh Gupta',
    email: 'ramesh.gupta@college.edu.in',
    username: 'rameshgupta101',
    phone: '+91 98201 11223',
    title: 'Assistant Professor',
    departmentOrSchool: 'Department of Computer Science & Data Analytics',
    roleIds: ['faculty'],
    assignments: [
      {
        id: 'asg-ramesh-1',
        schoolId: 'school-tech',
        schoolName: 'College of Technology & Engineering',
        departmentId: 'dept-cs',
        departmentName: 'Department of Computer Science & Data Analytics',
        roleId: 'faculty',
        permission: 'Editor',
      },
    ],
    status: 'active',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-priya',
    firstName: 'Dr. Priya',
    lastName: 'Desai',
    name: 'Dr. Priya Desai',
    email: 'priya.desai@college.edu.in',
    username: 'priyadesai102',
    phone: '+91 98201 44556',
    title: 'Associate Professor',
    departmentOrSchool: 'Department of Commerce & Financial Management',
    roleIds: ['faculty'],
    assignments: [
      {
        id: 'asg-priya-1',
        schoolId: 'school-mgmt',
        schoolName: 'College of Commerce & Business Studies',
        departmentId: 'dept-comm',
        departmentName: 'Department of Commerce & Financial Management',
        roleId: 'faculty',
        permission: 'Editor',
      },
    ],
    status: 'active',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-anita',
    firstName: 'Prof. Anita',
    lastName: 'Verma',
    name: 'Prof. Anita Verma',
    email: 'anita.verma@college.edu.in',
    username: 'anitaverma201',
    phone: '+91 98202 33445',
    title: 'Program Coordinator / HOD',
    departmentOrSchool: 'B.Tech Computer Science & Engineering',
    roleIds: ['hod'],
    assignments: [
      {
        id: 'asg-anita-1',
        schoolId: 'school-tech',
        schoolName: 'College of Technology & Engineering',
        departmentId: 'prog-cse',
        departmentName: 'B.Tech Computer Science & Engineering',
        roleId: 'hod',
        permission: 'Approver',
      },
    ],
    status: 'active',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-sharma',
    firstName: 'Dr. Anita',
    lastName: 'Sharma',
    name: 'Dr. Anita Sharma',
    email: 'anita.sharma@college.edu.in',
    username: 'anitasharma202',
    phone: '+91 98202 77889',
    title: 'HOD - Commerce',
    departmentOrSchool: 'Department of Commerce & Financial Management',
    roleIds: ['hod'],
    assignments: [
      {
        id: 'asg-sharma-1',
        departmentId: 'dept-comm',
        departmentName: 'Department of Commerce & Financial Management',
        roleId: 'hod',
        permission: 'Approver',
      },
    ],
    status: 'active',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-raman',
    firstName: 'Dr. K.',
    lastName: 'Raman',
    name: 'Dr. K. Raman',
    email: 'k.raman@college.edu.in',
    username: 'kraman203',
    phone: '+91 98203 12345',
    title: 'HOD - AI & Data Science',
    departmentOrSchool: 'B.Tech AI & Data Science',
    roleIds: ['hod'],
    assignments: [
      {
        id: 'asg-raman-1',
        schoolId: 'school-tech',
        schoolName: 'College of Technology & Engineering',
        departmentId: 'prog-ai',
        departmentName: 'B.Tech AI & Data Science',
        roleId: 'hod',
        permission: 'Approver',
      },
    ],
    status: 'active',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-neha',
    firstName: 'Dr. Neha',
    lastName: 'Agarwal',
    name: 'Dr. Neha Agarwal',
    email: 'neha.agarwal@college.edu.in',
    username: 'nehaagarwal204',
    phone: '+91 98203 67890',
    title: 'HOD - Commerce & Financial Markets',
    departmentOrSchool: 'B.Com Honors & Financial Markets',
    roleIds: ['hod'],
    assignments: [
      {
        id: 'asg-neha-1',
        schoolId: 'school-mgmt',
        schoolName: 'College of Commerce & Business Studies',
        departmentId: 'prog-bcom',
        departmentName: 'B.Com Honors & Financial Markets',
        roleId: 'hod',
        permission: 'Approver',
      },
    ],
    status: 'active',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-rajesh',
    firstName: 'Dr. Rajesh',
    lastName: 'Sharma',
    name: 'Dr. Rajesh Sharma',
    email: 'rajesh.sharma@college.edu.in',
    username: 'rajeshsharma301',
    phone: '+91 98200 10001',
    title: 'Principal / College Dean',
    departmentOrSchool: 'College of Technology & Engineering',
    roleIds: ['dean', 'principal', 'director'],
    assignments: [
      {
        id: 'asg-rajesh-1',
        schoolId: 'school-tech',
        schoolName: 'College of Technology & Engineering',
        departmentName: 'All Departments',
        roleId: 'dean',
        permission: 'Approver',
      },
      {
        id: 'asg-rajesh-2',
        departmentName: 'All Departments',
        roleId: 'principal',
        permission: 'Approver',
      },
      {
        id: 'asg-rajesh-3',
        departmentName: 'All Departments',
        roleId: 'director',
        permission: 'Approver',
      },
    ],
    status: 'active',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-sunita',
    firstName: 'Dr. Sunita',
    lastName: 'Singhania',
    name: 'Dr. Sunita Singhania',
    email: 'sunita.singhania@college.edu.in',
    username: 'sunitasinghania302',
    phone: '+91 98200 10002',
    title: 'College Dean',
    departmentOrSchool: 'College of Commerce & Business Studies',
    roleIds: ['dean'],
    assignments: [
      {
        id: 'asg-sunita-1',
        schoolId: 'school-mgmt',
        schoolName: 'College of Commerce & Business Studies',
        departmentName: 'All Departments',
        roleId: 'dean',
        permission: 'Approver',
      },
    ],
    status: 'active',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-vikram',
    firstName: 'Dr. Vikram',
    lastName: 'Malhotra',
    name: 'Dr. Vikram Malhotra',
    email: 'vikram.malhotra@college.edu.in',
    username: 'vikrammalhotra401',
    phone: '+91 98200 20001',
    title: 'IQAC Coordinator & Director',
    departmentOrSchool: 'Central Quality Assurance Cell',
    roleIds: ['college_iqac', 'university_iqac'],
    assignments: [
      {
        id: 'asg-vikram-1',
        departmentName: 'All Departments',
        roleId: 'college_iqac',
        permission: 'Approver',
      },
      {
        id: 'asg-vikram-2',
        schoolName: 'All Constituent Colleges',
        departmentName: 'All Departments',
        roleId: 'university_iqac',
        permission: 'Approver',
      },
    ],
    status: 'active',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-suniti-univ',
    firstName: 'Dr. Suniti',
    lastName: 'Sen',
    name: 'Dr. Suniti Sen',
    email: 'suniti.sen@college.edu.in',
    username: 'sunitisen402',
    phone: '+91 98200 20002',
    title: 'Joint Director IQAC',
    departmentOrSchool: 'Accreditation Directorate',
    roleIds: ['university_iqac', 'college_iqac'],
    assignments: [
      {
        id: 'asg-suniti-1',
        departmentName: 'All Departments',
        roleId: 'college_iqac',
        permission: 'Approver',
      },
      {
        id: 'asg-suniti-2',
        schoolName: 'All Constituent Colleges',
        departmentName: 'All Departments',
        roleId: 'university_iqac',
        permission: 'Approver',
      },
    ],
    status: 'active',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-meenakshi',
    firstName: 'Dr. Meenakshi',
    lastName: 'Sundaram',
    name: 'Dr. Meenakshi Sundaram',
    email: 'meenakshi.s@college.edu.in',
    username: 'meenakshis305',
    phone: '+91 98200 30005',
    title: 'Vice Principal',
    departmentOrSchool: 'Academic Administration',
    roleIds: ['vice_principal', 'principal'],
    assignments: [
      {
        id: 'asg-meenakshi-1',
        departmentName: 'All Departments',
        roleId: 'vice_principal',
        permission: 'Approver',
      },
    ],
    status: 'active',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-nair-reg',
    firstName: 'Prof. S. K.',
    lastName: 'Nair',
    name: 'Prof. S. K. Nair',
    email: 'sk.nair@university.edu.in',
    username: 'sknair501',
    phone: '+91 98200 50001',
    title: 'University Registrar',
    departmentOrSchool: 'Office of the Registrar',
    roleIds: ['registrar'],
    assignments: [
      {
        id: 'asg-nair-1',
        schoolName: 'All Constituent Colleges',
        departmentName: 'All Departments',
        roleId: 'registrar',
        permission: 'Approver',
      },
    ],
    status: 'active',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-sen-vc',
    firstName: 'Prof. (Dr.) A. K.',
    lastName: 'Sen',
    name: 'Prof. (Dr.) A. K. Sen',
    email: 'vc@university.edu.in',
    username: 'aksenvc601',
    phone: '+91 98200 60001',
    title: 'Vice Chancellor',
    departmentOrSchool: 'Office of the Vice Chancellor',
    roleIds: ['vice_chancellor'],
    assignments: [
      {
        id: 'asg-vc-1',
        schoolName: 'All Constituent Colleges',
        departmentName: 'All Departments',
        roleId: 'vice_chancellor',
        permission: 'Approver',
      },
    ],
    status: 'active',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-singhania',
    firstName: 'Shri. M. K.',
    lastName: 'Singhania',
    name: 'Shri. M. K. Singhania',
    email: 'mk.singhania@trust.edu.in',
    username: 'mksinghania701',
    phone: '+91 98200 70001',
    title: 'General Secretary / Trustee',
    departmentOrSchool: 'Governing Board of Trustees',
    roleIds: ['trustee'],
    assignments: [
      {
        id: 'asg-trustee-1',
        departmentName: 'All Departments',
        roleId: 'trustee',
        permission: 'Approver',
      },
    ],
    status: 'active',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'u-pravin',
    firstName: 'Pravin',
    lastName: 'Patil',
    name: 'Pravin Patil',
    email: 'patilpraving96@gmail.com',
    username: 'PravinPatil896697',
    phone: '+91 98200 90001',
    title: 'CMS Admin',
    departmentOrSchool: 'All Departments',
    roleIds: ['cms_admin'],
    assignments: [
      {
        id: 'asg-pravin-1',
        departmentName: 'All Departments',
        roleId: 'cms_admin',
        permission: 'Admin',
      },
    ],
    status: 'active',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
];

const dispatchSyncEvent = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('users-roles-updated'));
    window.dispatchEvent(new Event('storage'));
  }
};

export const getStoredRoles = (): ManagedRole[] => {
  if (typeof window === 'undefined') return DEFAULT_MANAGED_ROLES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ROLES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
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

    const users = getStoredUsers().map((u) => {
      const nextAssignments = (u.assignments || []).filter((a) => a.roleId !== roleId);
      const nextRoleIds = Array.from(new Set(nextAssignments.map((a) => a.roleId)));
      return {
        ...u,
        assignments: nextAssignments,
        roleIds: nextRoleIds,
      };
    });
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
    dispatchSyncEvent();
  }
  return updated;
};

export const getStoredUsers = (): ManagedUser[] => {
  if (typeof window === 'undefined') return DEFAULT_MANAGED_USERS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USERS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed reading managed users:', e);
  }
  return DEFAULT_MANAGED_USERS;
};

export const saveUser = (user: ManagedUser): ManagedUser[] => {
  const current = getStoredUsers();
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
  };

  const idx = current.findIndex((u) => u.id === normalizedUser.id);
  const updated =
    idx >= 0
      ? current.map((u, i) => (i === idx ? normalizedUser : u))
      : [normalizedUser, ...current];

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(updated));
    dispatchSyncEvent();
  }
  return updated;
};

export const deleteUserById = (userId: string): ManagedUser[] => {
  const updated = getStoredUsers().filter((u) => u.id !== userId);
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(updated));
    dispatchSyncEvent();
  }
  return updated;
};
