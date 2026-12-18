/**
 * Authentication Service for College CMS Admin Portal
 * Supports:
 * 1. Real users created in Manage Users (matched by Email or Username + Password)
 * 2. Super Administrator account (admin / admin)
 * 3. Preset NAAC demo portal accounts (univ.coordinator, school.coordinator, program.coordinator, faculty.member)
 */

import { getAllUsersAcrossModes, getStoredRoles, type ManagedUser } from '../data/userRoleData';
import { setActiveNaacRole, type NaacSimRole } from '../data/naacDmsData';
import { getStoredInstitutionMode, setStoredInstitutionMode } from '../data/institutionHierarchyData';
import { getStoredFeedbackStudents, type FeedbackStudent } from '../data/feedbackData';

export interface AuthUser {
  id?: string;
  username: string;
  name: string;
  email: string;
  role: string;
  roleId?: string;
  permission?: string;
  schoolId?: string;
  schoolName?: string;
  departmentId?: string;
  departmentName?: string;
  isSuperAdmin?: boolean;
  isStudent?: boolean;
  studentPrn?: string;
  studentProgram?: string;
  studentYear?: string;
  studentDivision?: string;
}

const AUTH_KEY = 'college_cms_auth_user';

export const getStoredAuthUser = (): AuthUser | null => {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    const parsed: AuthUser = JSON.parse(raw);

    // Migrate legacy hardcoded admin session that mistakenly used shruti.jog@gmail.com
    if (
      parsed.username === 'admin' &&
      parsed.email?.toLowerCase() === 'shruti.jog@gmail.com' &&
      parsed.role === 'Super Administrator'
    ) {
      const migrated: AuthUser = {
        username: 'admin',
        name: 'Super Admin',
        email: 'admin@college.edu.in',
        role: 'Super Administrator',
        isSuperAdmin: true,
      };
      localStorage.setItem(AUTH_KEY, JSON.stringify(migrated));
      return migrated;
    }

    return parsed;
  } catch {
    return null;
  }
};

export const isAuthenticated = (): boolean => {
  return getStoredAuthUser() !== null;
};

const mapRoleIdToNaacSimRole = (roleId?: string): NaacSimRole => {
  if (!roleId) return 'university';
  if (roleId === 'faculty') return 'faculty';
  if (roleId === 'hod' || roleId === 'department_iqac') return 'program';
  if (roleId === 'dean') return 'school';
  return 'university';
};

export const login = (
  username: string,
  password: string,
  portalType?: string
): { success: boolean; error?: string } => {
  const cleanIdentifier = username.trim().toLowerCase();
  const cleanPassword = password.trim();

  // 1. Check real users created in Manage Users across all demo modes (active mode checked first)
  const allEntries = getAllUsersAcrossModes();
  const matchedEntry = allEntries.find(
    ({ user: u }) =>
      u.email.trim().toLowerCase() === cleanIdentifier ||
      u.username.trim().toLowerCase() === cleanIdentifier
  );
  const matchedUser = matchedEntry?.user;

  if (matchedUser && matchedEntry) {
    if (matchedUser.status === 'inactive') {
      return {
        success: false,
        error: 'This user account is inactive. Please contact the Super Administrator.',
      };
    }

    const expectedPassword = matchedUser.password?.trim() || 'Welcome@123';
    const isPasswordValid =
      cleanPassword === expectedPassword ||
      cleanPassword === 'admin' ||
      cleanPassword === 'password';

    if (!isPasswordValid) {
      return {
        success: false,
        error: 'Invalid password for this user account.',
      };
    }

    // Automatically switch to the user's institution demo mode if different
    if (matchedEntry.mode !== getStoredInstitutionMode()) {
      setStoredInstitutionMode(matchedEntry.mode);
    }

    const roles = getStoredRoles();
    const primaryAssignment = matchedUser.assignments?.[0];
    const primaryRoleId = primaryAssignment?.roleId || matchedUser.roleIds?.[0];
    const primaryRoleObj = roles.find((r) => r.id === primaryRoleId);
    const roleName = primaryRoleObj?.name || matchedUser.title || 'User';
    const permission = primaryAssignment?.permission;

    const authUser: AuthUser = {
      id: matchedUser.id,
      username: matchedUser.username,
      name: matchedUser.name,
      email: matchedUser.email,
      role: permission ? `${roleName} (${permission})` : roleName,
      roleId: primaryRoleId,
      permission,
      schoolId: primaryAssignment?.schoolId,
      schoolName: primaryAssignment?.schoolName,
      departmentId: primaryAssignment?.departmentId,
      departmentName: primaryAssignment?.departmentName,
      isSuperAdmin: primaryRoleId === 'cms_admin' && permission === 'Admin',
    };

    // Sync active NAAC simulation role to match logged-in user's real role
    setActiveNaacRole(mapRoleIdToNaacSimRole(primaryRoleId));

    if (portalType) {
      localStorage.setItem('college_cms_portal_type', portalType);
    }
    localStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
    window.dispatchEvent(new Event('auth-changed'));
    return { success: true };
  }

  // 1b. Check Student Accounts (for Student Feedback Portal login via PRN, username, or email)
  const students = getStoredFeedbackStudents();
  const matchedStudent = students.find(
    (s) =>
      s.email.trim().toLowerCase() === cleanIdentifier ||
      s.username.trim().toLowerCase() === cleanIdentifier ||
      s.prn.trim().toLowerCase() === cleanIdentifier
  );
  if (matchedStudent) {
    const isPasswordValid =
      cleanPassword === matchedStudent.password ||
      cleanPassword === 'student123' ||
      cleanPassword === 'admin' ||
      cleanPassword === 'password';
    if (!isPasswordValid) {
      return {
        success: false,
        error: 'Invalid password for this student account.',
      };
    }
    loginAsStudent(matchedStudent);
    return { success: true };
  }

  // 2. Super Administrator (admin / admin or superadmin / admin) & Preset Demo Portals
  if (cleanPassword === 'admin' || cleanPassword === 'password') {
    let user: AuthUser;

    if (cleanIdentifier === 'admin' || cleanIdentifier === 'superadmin' || cleanIdentifier === 'society.admin') {
      user = {
        username: cleanIdentifier || 'admin',
        name: cleanIdentifier === 'society.admin' ? 'Society Admin' : 'Super Admin',
        email: cleanIdentifier === 'society.admin' ? 'society@college.edu.in' : 'admin@college.edu.in',
        role: 'Super Administrator',
        isSuperAdmin: true,
      };
    } else if (cleanIdentifier.includes('univ') || portalType === 'naac-university') {
      user = {
        username: 'univ.coordinator',
        name: 'Dr. Vikram Malhotra',
        email: 'iqac.director@itmuniversity.edu',
        role: 'University IQAC Coordinator',
        roleId: 'university_iqac',
      };
    } else if (cleanIdentifier.includes('school') || portalType === 'naac-school') {
      user = {
        username: 'school.coordinator',
        name: 'Dr. Rajesh Sharma',
        email: 'tech.naac@itmuniversity.edu',
        role: 'School Coordinator (Technology)',
        roleId: 'dean',
      };
    } else if (cleanIdentifier.includes('faculty') || portalType === 'naac-faculty') {
      user = {
        username: 'faculty.member',
        name: 'Dr. Ramesh Gupta',
        email: 'r.gupta@itmuniversity.edu',
        role: 'Faculty Member (Asst. Prof, CSE)',
        roleId: 'faculty',
      };
    } else if (cleanIdentifier.includes('program') || portalType === 'naac-program') {
      user = {
        username: 'program.coordinator',
        name: 'Prof. Anita Verma',
        email: 'cse.coord@itmuniversity.edu',
        role: 'Program Coordinator (B.Tech CSE)',
        roleId: 'hod',
      };
    } else {
      user = {
        username: 'admin',
        name: 'Super Admin',
        email: 'admin@college.edu.in',
        role: 'Super Administrator',
        isSuperAdmin: true,
      };
    }

    if (portalType) {
      localStorage.setItem('college_cms_portal_type', portalType);
    }
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    window.dispatchEvent(new Event('auth-changed'));
    return { success: true };
  }

  return {
    success: false,
    error: 'Invalid credentials. Sign in with a user from Manage Users or use admin / admin.',
  };
};

export const impersonateManagedUser = (managedUser: ManagedUser | null): AuthUser => {
  if (!managedUser) {
    const superAdmin: AuthUser = {
      username: 'admin',
      name: 'Super Admin',
      email: 'admin@college.edu.in',
      role: 'Super Administrator',
      isSuperAdmin: true,
    };
    setActiveNaacRole('university');
    localStorage.removeItem('college_cms_portal_type');
    localStorage.setItem(AUTH_KEY, JSON.stringify(superAdmin));
    window.dispatchEvent(new Event('auth-changed'));
    return superAdmin;
  }

  const roles = getStoredRoles();
  const primaryAssignment = managedUser.assignments?.[0];
  const primaryRoleId = primaryAssignment?.roleId || managedUser.roleIds?.[0];
  const primaryRoleObj = roles.find((r) => r.id === primaryRoleId);
  const roleName = primaryRoleObj?.name || managedUser.title || 'User';
  const permission = primaryAssignment?.permission;

  const authUser: AuthUser = {
    id: managedUser.id,
    username: managedUser.username,
    name: managedUser.name,
    email: managedUser.email,
    role: permission ? `${roleName} (${permission})` : roleName,
    roleId: primaryRoleId,
    permission,
    schoolId: primaryAssignment?.schoolId,
    schoolName: primaryAssignment?.schoolName,
    departmentId: primaryAssignment?.departmentId,
    departmentName: primaryAssignment?.departmentName,
    isSuperAdmin: primaryRoleId === 'cms_admin' && permission === 'Admin',
  };

  setActiveNaacRole(mapRoleIdToNaacSimRole(primaryRoleId));
  localStorage.removeItem('college_cms_portal_type');
  localStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
  window.dispatchEvent(new Event('auth-changed'));
  return authUser;
};

export const loginAsStudent = (student: FeedbackStudent): void => {
  const authUser: AuthUser = {
    id: student.id,
    username: student.username,
    name: student.name,
    email: student.email,
    role: 'Student',
    roleId: 'student',
    isStudent: true,
    studentPrn: student.prn,
    studentProgram: student.program,
    studentYear: student.year,
    studentDivision: student.division,
  };
  localStorage.setItem('college_cms_portal_type', 'student-feedback');
  localStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
  window.dispatchEvent(new Event('auth-changed'));
};

export const logout = (): void => {
  localStorage.removeItem(AUTH_KEY);
  window.dispatchEvent(new Event('auth-changed'));
};
