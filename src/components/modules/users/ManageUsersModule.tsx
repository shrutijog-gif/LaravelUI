import React, { useState, useEffect, useMemo } from 'react';
import {
  Home,
  Users,
  Shield,
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  Save,
  CheckCircle2,
  Mail,
  Building2,
  UserPlus,
  ShieldPlus,
  Phone,
  ChevronDown,
  Eye,
  EyeOff,
  RefreshCw,
} from 'lucide-react';
import {
  ManagedRole,
  ManagedUser,
  UserPermission,
  UserScopeAssignment,
  USER_PERMISSIONS,
  getRolesForActiveMode,
  getStoredRoles,
  saveRole,
  deleteRoleById,
  getStoredUsers,
  saveUser,
  deleteUserById,
} from '../../../data/userRoleData';
import {
  InstitutionDemoMode,
  getStoredInstitutionMode,
  getActiveInstitutionProfile,
} from '../../../data/institutionHierarchyData';
import { RowActionButtons } from '../../common/RowActionButtons';

const ICON_OPTIONS = ['📋', '🏛️', '🛡️', '🎓', '📜', '👑', '🏢', '💼', '⚙️', '👤', '🎖️', '📊'];

const LEVEL_OPTIONS = [
  'L0 Contributor',
  'L1 Dept Reviewer',
  'L2 College Authority',
  'L2 Quality Directorate',
  'L3 Head of Institution',
  'L3 Central Directorate',
  'L4 Statutory Sign-off',
  'L5 Apex Executive',
  'System Admin',
  'Custom Authority',
];

const getInitials = (name: string): string => {
  const cleaned = name.replace(/^(Dr\.|Prof\.|Shri\.|Chef|Mr\.|Ms\.|Mrs\.)\s*/gi, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getPermissionBadgeStyle = (perm: UserPermission): string => {
  if (perm === 'Approver') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (perm === 'Admin') return 'bg-purple-50 text-purple-700 border-purple-200';
  if (perm === 'Editor') return 'bg-blue-50 text-blue-700 border-blue-200';
  return 'bg-slate-100 text-slate-600 border-slate-200';
};

type RoleScopeLevel = 'institution' | 'college' | 'department';

const getRoleScopeLevel = (roleId: string, isUniversity3Tier: boolean): RoleScopeLevel => {
  if (!roleId) return 'department';
  if (isUniversity3Tier) {
    if (['university_iqac', 'registrar', 'vice_chancellor', 'cms_admin'].includes(roleId)) {
      return 'institution';
    }
    if (['college_iqac', 'dean'].includes(roleId)) {
      return 'college';
    }
    return 'department';
  }
  // 2-tier Affiliated College or Educational Institute
  if (['college_iqac', 'principal', 'vice_principal', 'director', 'trustee', 'cms_admin'].includes(roleId)) {
    return 'institution';
  }
  return 'department';
};

export const ManageUsersModule: React.FC = () => {
  // Active demo institution mode driven exclusively by the right-side Demo Settings drawer
  const [demoMode, setDemoMode] = useState<InstitutionDemoMode>(() => getStoredInstitutionMode());
  const activeProfile = useMemo(() => getActiveInstitutionProfile(), [demoMode]);
  const isUniversity3Tier = demoMode === 'multi_college_university';

  const [activeTab, setActiveTab] = useState<'users' | 'roles'>('users');
  const [users, setUsers] = useState<ManagedUser[]>(() => getStoredUsers(getStoredInstitutionMode()));
  const [allRoles, setAllRoles] = useState<ManagedRole[]>(() => getStoredRoles());

  // Roles strictly scoped to the active institution demo type
  const activeModeRoles = useMemo(
    () => getRolesForActiveMode(demoMode),
    [demoMode, allRoles]
  );

  // List Filters
  const [userSearch, setUserSearch] = useState('');
  const [collegeFilter, setCollegeFilter] = useState<string>('all');
  const [deptFilter, setDeptFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [roleSearch, setRoleSearch] = useState('');

  // User Drawer State
  const [isUserDrawerOpen, setIsUserDrawerOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [userForm, setUserForm] = useState<{
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    password: string;
    phone: string;
    status: 'active' | 'inactive';
    assignments: UserScopeAssignment[];
  }>({
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    password: '',
    phone: '',
    status: 'active',
    assignments: [],
  });

  // Inline Assignment Row Builder State (matches Laravel screenshots 2-5)
  const [draftAssignment, setDraftAssignment] = useState<{
    editingAssignmentId: string | null;
    schoolId: string;
    departmentId: string;
    roleId: string;
    permission: UserPermission | '';
  }>({
    editingAssignmentId: null,
    schoolId: '',
    departmentId: '',
    roleId: '',
    permission: '',
  });

  // Role Drawer State
  const [isRoleDrawerOpen, setIsRoleDrawerOpen] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [roleForm, setRoleForm] = useState<{
    name: string;
    levelBadge: string;
    avatarIcon: string;
    description: string;
  }>({
    name: '',
    levelBadge: 'Custom Authority',
    avatarIcon: '👤',
    description: '',
  });

  // Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Sync on right-drawer demo mode switches and user/role updates
  useEffect(() => {
    const syncMode = () => {
      const nextMode = getStoredInstitutionMode();
      setDemoMode(nextMode);
      setUsers(getStoredUsers(nextMode));
      setCollegeFilter('all');
      setDeptFilter('all');
      setRoleFilter('all');
      setIsUserDrawerOpen(false);
    };
    const syncData = () => {
      setUsers(getStoredUsers(getStoredInstitutionMode()));
      setAllRoles(getStoredRoles());
    };

    window.addEventListener('institution-mode-changed', syncMode);
    window.addEventListener('users-roles-updated', syncData);
    window.addEventListener('storage', syncData);
    return () => {
      window.removeEventListener('institution-mode-changed', syncMode);
      window.removeEventListener('users-roles-updated', syncData);
      window.removeEventListener('storage', syncData);
    };
  }, []);

  const roleMap = useMemo(() => {
    const map: Record<string, ManagedRole> = {};
    allRoles.forEach((r) => {
      map[r.id] = r;
    });
    return map;
  }, [allRoles]);

  const activeRoleIdSet = useMemo(
    () => new Set(activeModeRoles.map((r) => r.id)),
    [activeModeRoles]
  );

  // Departments available for filter & drawer based on active demo profile
  const filterDepartments = useMemo(() => {
    if (isUniversity3Tier && collegeFilter !== 'all') {
      const school = activeProfile.schools.find((s) => s.id === collegeFilter);
      return school ? school.departments : activeProfile.departments;
    }
    return activeProfile.departments;
  }, [activeProfile, isUniversity3Tier, collegeFilter]);

  const drawerDepartments = useMemo(() => {
    if (isUniversity3Tier && draftAssignment.schoolId) {
      const school = activeProfile.schools.find((s) => s.id === draftAssignment.schoolId);
      return school ? school.departments : activeProfile.departments;
    }
    return activeProfile.departments;
  }, [activeProfile, isUniversity3Tier, draftAssignment.schoolId]);

  // Users relevant to the active Institution Type
  const modeScopedUsers = useMemo(() => {
    return users.filter((u) => {
      if (u.roleIds.length === 0) return true;
      return u.roleIds.some((rid) => activeRoleIdSet.has(rid));
    });
  }, [users, activeRoleIdSet]);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return modeScopedUsers.filter((u) => {
      if (roleFilter !== 'all' && !u.roleIds.includes(roleFilter)) return false;
      if (isUniversity3Tier && collegeFilter !== 'all') {
        const matchesCollege = (u.assignments || []).some(
          (a) => a.schoolId === collegeFilter
        );
        if (!matchesCollege) return false;
      }
      if (deptFilter !== 'all') {
        const deptObj = activeProfile.departments.find((d) => d.id === deptFilter);
        const matchesDept = (u.assignments || []).some(
          (a) =>
            a.departmentId === deptFilter ||
            (deptObj && a.departmentName?.toLowerCase() === deptObj.name.toLowerCase())
        );
        if (!matchesDept) return false;
      }
      if (q) {
        const assignText = (u.assignments || [])
          .map((a) => `${a.schoolName || ''} ${a.departmentName || ''} ${a.permission} ${roleMap[a.roleId]?.name || ''}`)
          .join(' ');
        const hay = `${u.name} ${u.email} ${u.username} ${u.phone || ''} ${assignText}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [modeScopedUsers, userSearch, roleFilter, collegeFilter, deptFilter, isUniversity3Tier, activeProfile, roleMap]);

  // Filtered Roles
  const filteredRoles = useMemo(() => {
    const q = roleSearch.trim().toLowerCase();
    return activeModeRoles.filter((r) => {
      if (!q) return true;
      return `${r.name} ${r.levelBadge} ${r.description}`.toLowerCase().includes(q);
    });
  }, [activeModeRoles, roleSearch]);

  // Count users per role
  const userCountByRole = useMemo(() => {
    const counts: Record<string, number> = {};
    modeScopedUsers.forEach((u) => {
      u.roleIds.forEach((rid) => {
        counts[rid] = (counts[rid] || 0) + 1;
      });
    });
    return counts;
  }, [modeScopedUsers]);

  const generateTempPassword = () => {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `Campus@${num}`;
  };

  // Open Add User Drawer
  const handleOpenCreateUser = (preselectRoleId?: string) => {
    setEditingUserId(null);
    setShowPassword(false);
    setUserForm({
      firstName: '',
      lastName: '',
      email: '',
      username: '',
      password: '',
      phone: '',
      status: 'active',
      assignments: [],
    });
    setDraftAssignment({
      editingAssignmentId: null,
      schoolId: '',
      departmentId: '',
      roleId: preselectRoleId || '',
      permission: preselectRoleId ? 'Approver' : '',
    });
    setIsUserDrawerOpen(true);
  };

  // Open Edit User Drawer
  const handleOpenEditUser = (u: ManagedUser) => {
    setEditingUserId(u.id);
    setShowPassword(false);
    const nameParts = (u.name || '').trim().split(/\s+/);
    setUserForm({
      firstName: u.firstName || nameParts.slice(0, -1).join(' ') || u.name,
      lastName: u.lastName || (nameParts.length > 1 ? nameParts[nameParts.length - 1] : ''),
      email: u.email,
      username: u.username || '',
      password: u.password || 'Welcome@123',
      phone: u.phone || '',
      status: u.status,
      assignments: (u.assignments || []).map((a) => ({ ...a })),
    });
    setDraftAssignment({
      editingAssignmentId: null,
      schoolId: '',
      departmentId: '',
      roleId: '',
      permission: '',
    });
    setIsUserDrawerOpen(true);
  };

  // Add or Update Assignment Row inside Drawer
  const handleAddAssignmentRow = () => {
    if (!draftAssignment.roleId) {
      showToast('Please select a User Role.');
      return;
    }
    if (!draftAssignment.permission) {
      showToast('Please select a Permission (Approver, Admin, Editor, or Viewer).');
      return;
    }

    const schoolObj = isUniversity3Tier && draftAssignment.schoolId
      ? activeProfile.schools.find((s) => s.id === draftAssignment.schoolId)
      : undefined;
    const deptObj = draftAssignment.departmentId
      ? drawerDepartments.find((d) => d.id === draftAssignment.departmentId)
      : undefined;

    const newRow: UserScopeAssignment = {
      id: draftAssignment.editingAssignmentId || `asg-${Date.now()}`,
      schoolId: schoolObj?.id,
      schoolName: isUniversity3Tier ? (schoolObj?.name || 'All Colleges') : undefined,
      departmentId: deptObj?.id,
      departmentName: deptObj?.name || 'All Departments',
      roleId: draftAssignment.roleId,
      permission: draftAssignment.permission as UserPermission,
    };

    setUserForm((prev) => {
      if (draftAssignment.editingAssignmentId) {
        return {
          ...prev,
          assignments: prev.assignments.map((a) =>
            a.id === draftAssignment.editingAssignmentId ? newRow : a
          ),
        };
      }
      return {
        ...prev,
        assignments: [...prev.assignments, newRow],
      };
    });

    setDraftAssignment({
      editingAssignmentId: null,
      schoolId: '',
      departmentId: '',
      roleId: '',
      permission: '',
    });
  };

  // Edit an existing assignment row
  const handleEditAssignmentRow = (row: UserScopeAssignment) => {
    setDraftAssignment({
      editingAssignmentId: row.id,
      schoolId: row.schoolId || '',
      departmentId: row.departmentId || '',
      roleId: row.roleId,
      permission: row.permission,
    });
  };

  // Delete an assignment row
  const handleDeleteAssignmentRow = (rowId: string) => {
    setUserForm((prev) => ({
      ...prev,
      assignments: prev.assignments.filter((a) => a.id !== rowId),
    }));
  };

  // Save User
  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userForm.firstName.trim() || !userForm.lastName.trim()) {
      showToast('Please enter both First Name and Last Name.');
      return;
    }
    if (!userForm.email.trim()) {
      showToast('Please enter an Email Address.');
      return;
    }

    // If the user filled the assignment row fields but forgot to click "Add", auto-include it
    let finalAssignments = [...userForm.assignments];
    if (draftAssignment.roleId && draftAssignment.permission) {
      const schoolObj = isUniversity3Tier && draftAssignment.schoolId
        ? activeProfile.schools.find((s) => s.id === draftAssignment.schoolId)
        : undefined;
      const deptObj = draftAssignment.departmentId
        ? drawerDepartments.find((d) => d.id === draftAssignment.departmentId)
        : undefined;
      const autoRow: UserScopeAssignment = {
        id: draftAssignment.editingAssignmentId || `asg-${Date.now()}`,
        schoolId: schoolObj?.id,
        schoolName: schoolObj?.name,
        departmentId: deptObj?.id,
        departmentName: deptObj?.name || 'All Departments',
        roleId: draftAssignment.roleId,
        permission: draftAssignment.permission as UserPermission,
      };
      if (draftAssignment.editingAssignmentId) {
        finalAssignments = finalAssignments.map((a) =>
          a.id === draftAssignment.editingAssignmentId ? autoRow : a
        );
      } else {
        finalAssignments.push(autoRow);
      }
    }

    if (finalAssignments.length === 0) {
      showToast('Please add at least one Role & Permission assignment.');
      return;
    }

    const existing = editingUserId ? users.find((u) => u.id === editingUserId) : undefined;
    const fullName = `${userForm.firstName.trim()} ${userForm.lastName.trim()}`;
    const autoUsername =
      userForm.username.trim() ||
      `${userForm.firstName.trim().replace(/[^a-zA-Z0-9]/g, '')}${userForm.lastName
        .trim()
        .replace(/[^a-zA-Z0-9]/g, '')}${Math.floor(100000 + Math.random() * 900000)}`;

    const primaryAssignment = finalAssignments[0];
    const primaryRole = roleMap[primaryAssignment.roleId];

    const nextUser: ManagedUser = {
      id: editingUserId || `u-${Date.now()}`,
      firstName: userForm.firstName.trim(),
      lastName: userForm.lastName.trim(),
      name: fullName,
      email: userForm.email.trim(),
      username: autoUsername,
      password: userForm.password.trim() || existing?.password || generateTempPassword(),
      phone: userForm.phone.trim(),
      title: primaryRole?.name || 'Institutional Officer',
      departmentOrSchool:
        primaryAssignment.departmentName && primaryAssignment.departmentName !== 'All Departments'
          ? primaryAssignment.departmentName
          : primaryAssignment.schoolName || activeProfile.shortName,
      roleIds: Array.from(new Set(finalAssignments.map((a) => a.roleId))),
      assignments: finalAssignments,
      status: userForm.status,
      institutionMode: demoMode,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };

    const updated = saveUser(nextUser, demoMode);
    setUsers(updated);
    setIsUserDrawerOpen(false);
    showToast(
      editingUserId
        ? `Updated user "${nextUser.name}"`
        : `Created "${nextUser.name}" — synced live with Approver Flow`
    );
  };

  // Delete User
  const handleDeleteUser = (u: ManagedUser) => {
    if (!window.confirm(`Delete user "${u.name}"?`)) return;
    setUsers(deleteUserById(u.id, demoMode));
    showToast(`Deleted user "${u.name}"`);
  };

  // Toggle status
  const handleToggleUserStatus = (u: ManagedUser) => {
    const next: ManagedUser = { ...u, status: u.status === 'active' ? 'inactive' : 'active' };
    setUsers(saveUser(next, demoMode));
    showToast(`${u.name} marked as ${next.status === 'active' ? 'Active' : 'Inactive'}`);
  };

  // Role Drawer handlers (automatically bound to active demo mode — no track checkboxes)
  const handleOpenCreateRole = () => {
    setEditingRoleId(null);
    setRoleForm({
      name: '',
      levelBadge: 'Custom Authority',
      avatarIcon: '👤',
      description: '',
    });
    setIsRoleDrawerOpen(true);
  };

  const handleOpenEditRole = (r: ManagedRole) => {
    setEditingRoleId(r.id);
    setRoleForm({
      name: r.name,
      levelBadge: r.levelBadge,
      avatarIcon: r.avatarIcon || '👤',
      description: r.description,
    });
    setIsRoleDrawerOpen(true);
  };

  const handleSaveRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleForm.name.trim()) {
      showToast('Please enter a role name.');
      return;
    }

    const existing = editingRoleId ? allRoles.find((r) => r.id === editingRoleId) : undefined;
    const slug = roleForm.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');

    const nextRole: ManagedRole = {
      id: editingRoleId || `role_${slug}_${Date.now().toString().slice(-4)}`,
      name: roleForm.name.trim(),
      levelBadge: roleForm.levelBadge,
      avatarIcon: roleForm.avatarIcon || '👤',
      description: roleForm.description.trim() || 'Institutional approval and review authority',
      applicableTracks: existing?.applicableTracks?.length
        ? Array.from(new Set([...existing.applicableTracks, demoMode]))
        : [demoMode],
      isSystem: existing?.isSystem ?? false,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };

    const updated = saveRole(nextRole);
    setAllRoles(updated);
    setIsRoleDrawerOpen(false);
    showToast(
      editingRoleId
        ? `Updated role "${nextRole.name}"`
        : `Created role "${nextRole.name}" — now available in Approver Flow`
    );
  };

  const handleDeleteRole = (r: ManagedRole) => {
    const assigned = userCountByRole[r.id] || 0;
    const msg =
      assigned > 0
        ? `Delete role "${r.name}"? ${assigned} user(s) currently hold this role.`
        : `Delete role "${r.name}"?`;
    if (!window.confirm(msg)) return;
    setAllRoles(deleteRoleById(r.id));
    setUsers(getStoredUsers(demoMode));
    showToast(`Deleted role "${r.name}"`);
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-300 pb-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
        <Home className="w-3.5 h-3.5 text-gray-400" />
        <span>/</span>
        <span className="text-gray-800 font-semibold">Manage Users</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            {activeTab === 'users' ? 'List of Users' : 'Manage Roles'}
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            {isUniversity3Tier
              ? 'Assign users across Constituent Colleges, Departments, Roles, and Permissions.'
              : 'Assign users across Academic Departments, Roles, and Permissions.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleOpenCreateRole}
            className="px-3.5 py-2 bg-white hover:bg-gray-50 text-gray-800 border border-gray-300 rounded-xl text-xs font-bold shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <ShieldPlus className="w-4 h-4 text-blue-600" />
            <span>Create Role</span>
          </button>
          <button
            type="button"
            onClick={() => handleOpenCreateUser()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <UserPlus className="w-4 h-4 stroke-[2.2]" />
            <span>Add User</span>
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center justify-between flex-wrap gap-3 border-b border-gray-200 pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-2 ${
              activeTab === 'users'
                ? 'bg-[#0f2748] text-white shadow-xs'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Manage Users ({modeScopedUsers.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('roles')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-2 ${
              activeTab === 'roles'
                ? 'bg-[#0f2748] text-white shadow-xs'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Manage Roles ({activeModeRoles.length})</span>
          </button>
        </div>

        <span className="text-[11px] text-gray-500 font-medium">
          Users with <strong className="text-emerald-700">Approver</strong> or <strong className="text-purple-700">Admin</strong> permission appear automatically in Approver Flow.
        </span>
      </div>

      {/* =====================================================================
          TAB 1: LIST OF USERS
          ===================================================================== */}
      {activeTab === 'users' && (
        <div className="space-y-3">
          {/* Top Filter Card (matches screenshot 1.png + adapts to 2-tier vs 3-tier) */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
            {/* College Filter (3-Tier University Mode Only) */}
            {isUniversity3Tier && (
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1.5">
                  Filter by Constituent College
                </label>
                <div className="relative">
                  <select
                    value={collegeFilter}
                    onChange={(e) => {
                      setCollegeFilter(e.target.value);
                      setDeptFilter('all');
                    }}
                    className="w-full pl-3 pr-8 py-2 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-800 appearance-none focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="all">All Constituent Colleges</option>
                    {activeProfile.schools.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            )}

            {/* Department Filter */}
            <div>
              <label className="block text-[11px] font-bold text-gray-700 mb-1.5">
                Filter by Department
              </label>
              <div className="relative">
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="w-full pl-3 pr-8 py-2 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-800 appearance-none focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="all">All Departments</option>
                  {filterDepartments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Role Filter */}
            <div>
              <label className="block text-[11px] font-bold text-gray-700 mb-1.5">
                Filter by Role
              </label>
              <div className="relative">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="w-full pl-3 pr-8 py-2 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-800 appearance-none focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="all">All Roles</option>
                  {activeModeRoles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({userCountByRole[r.id] || 0})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Search */}
            <div className={isUniversity3Tier ? '' : 'lg:col-span-2'}>
              <label className="block text-[11px] font-bold text-gray-700 mb-1.5">
                Search Users
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name, email, username, role..."
                  className="w-full pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-lg text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-gray-200 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Email & Contact</th>
                    <th className="py-3 px-4">Role & Permission</th>
                    <th className="py-3 px-4">
                      {isUniversity3Tier ? 'College / Department' : 'Department'}
                    </th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs">
                  {filteredUsers.map((u) => {
                    const visibleAssignments = (u.assignments || []).filter((a) =>
                      activeRoleIdSet.has(a.roleId)
                    );
                    const assignmentsToDisplay =
                      visibleAssignments.length > 0 ? visibleAssignments : u.assignments || [];

                    return (
                      <tr key={u.id} className="hover:bg-blue-50/20 transition-colors">
                        {/* Name */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-[#0f2748] text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                              {getInitials(u.name)}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-gray-900 truncate">{u.name}</p>
                              <p className="text-[11px] text-gray-400 font-mono truncate">@{u.username}</p>
                            </div>
                          </div>
                        </td>

                        {/* Email & Phone */}
                        <td className="py-3 px-4">
                          <p className="text-gray-800 font-medium flex items-center gap-1.5">
                            <Mail className="w-3 h-3 text-gray-400 shrink-0" />
                            <span>{u.email}</span>
                          </p>
                          {u.phone && (
                            <p className="text-[11px] text-gray-500 flex items-center gap-1.5 mt-0.5">
                              <Phone className="w-3 h-3 text-gray-400 shrink-0" />
                              <span>{u.phone}</span>
                            </p>
                          )}
                        </td>

                        {/* Role & Permission */}
                        <td className="py-3 px-4">
                          <div className="space-y-1">
                            {assignmentsToDisplay.map((asg) => {
                              const r = roleMap[asg.roleId];
                              return (
                                <div key={asg.id} className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-semibold text-gray-900">
                                    {r?.avatarIcon || '👤'} {r?.name || asg.roleId}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getPermissionBadgeStyle(
                                      asg.permission
                                    )}`}
                                  >
                                    {asg.permission}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </td>

                        {/* College / Department */}
                        <td className="py-3 px-4 max-w-xs">
                          <div className="space-y-1">
                            {assignmentsToDisplay.map((asg) => (
                              <div key={asg.id} className="text-[11px] text-gray-700 leading-snug">
                                {isUniversity3Tier && asg.schoolName && (
                                  <span className="font-bold text-blue-900 block">
                                    {asg.schoolName}
                                  </span>
                                )}
                                <span className="inline-flex items-center gap-1 text-gray-600">
                                  <Building2 className="w-3 h-3 text-gray-400 shrink-0" />
                                  <span>{asg.departmentName || 'All Departments'}</span>
                                </span>
                              </div>
                            ))}
                          </div>
                        </td>

                        {/* Status */}
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => handleToggleUserStatus(u)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                              u.status === 'active'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                u.status === 'active' ? 'bg-emerald-500' : 'bg-gray-400'
                              }`}
                            />
                            <span>{u.status === 'active' ? 'Active' : 'Inactive'}</span>
                          </button>
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <RowActionButtons
                            onEdit={() => handleOpenEditUser(u)}
                            onDelete={() => handleDeleteUser(u)}
                            editTitle="Edit user"
                            deleteTitle="Delete user"
                          />
                        </td>
                      </tr>
                    );
                  })}

                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-12 text-center">
                        <p className="text-sm font-bold text-gray-700">No users match your filters</p>
                        <p className="text-xs text-gray-400 mt-1">
                          Clear filters or click <strong>Add User</strong> to create a new account.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: MANAGE ROLES (Scoped to active Institution Type)
          ===================================================================== */}
      {activeTab === 'roles' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
            <div className="relative flex-1 max-w-md">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={roleSearch}
                onChange={(e) => setRoleSearch(e.target.value)}
                placeholder="Search roles by name, authority level, or description..."
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-gray-200 rounded-lg text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
              />
            </div>

            <button
              type="button"
              onClick={handleOpenCreateRole}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>New Role</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-gray-200 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    <th className="py-3 px-4">Role Name</th>
                    <th className="py-3 px-4">Authority Level</th>
                    <th className="py-3 px-4">Assigned Users</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs">
                  {filteredRoles.map((r) => {
                    const count = userCountByRole[r.id] || 0;
                    return (
                      <tr key={r.id} className="hover:bg-blue-50/20 transition-colors">
                        <td className="py-3 px-4 max-w-md">
                          <div className="flex items-start gap-2.5">
                            <span className="w-8 h-8 rounded-lg bg-slate-100 border border-gray-200 flex items-center justify-center text-base shrink-0">
                              {r.avatarIcon || '👤'}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-bold text-gray-900">{r.name}</p>
                                {!r.isSystem && (
                                  <span className="px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-bold">
                                    Custom
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">
                                {r.description}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-bold">
                            {r.levelBadge}
                          </span>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setRoleFilter(r.id);
                                setActiveTab('users');
                              }}
                              className="px-2.5 py-1 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[11px] font-bold transition-colors cursor-pointer"
                            >
                              {count} {count === 1 ? 'User' : 'Users'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenCreateUser(r.id)}
                              className="text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
                            >
                              + Add User
                            </button>
                          </div>
                        </td>

                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <RowActionButtons
                            onEdit={() => handleOpenEditRole(r)}
                            onDelete={() => handleDeleteRole(r)}
                            editTitle="Edit role"
                            deleteTitle="Delete role"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SLIDE-OVER DRAWER: ADD / EDIT USER (Matches Screenshots 2.png - 5.png)
          ===================================================================== */}
      {isUserDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px] animate-in fade-in duration-200">
          <div className="w-full sm:w-[90vw] md:w-[75vw] lg:w-[68vw] max-w-[1000px] bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
            {/* Drawer Header */}
            <div className="px-6 py-4 bg-white border-b border-gray-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-bold text-gray-900">
                  {editingUserId ? 'Edit User' : 'Add User'}
                </h2>
                <span className="text-[11px] font-bold text-blue-800 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                  {activeProfile.badge}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsUserDrawerOpen(false)}
                className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSaveUser} className="flex-1 flex flex-col min-h-0">
              <div className="flex-1 overflow-y-auto p-6 space-y-5">
                {/* Basic User Details (Compact 2-column grid for space efficiency) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-800 mb-1.5">
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={userForm.firstName}
                      onChange={(e) => setUserForm((p) => ({ ...p, firstName: e.target.value }))}
                      placeholder="e.g., Dr. Kavita"
                      className="w-full px-3.5 py-2 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-900 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-800 mb-1.5">
                      Last Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={userForm.lastName}
                      onChange={(e) => setUserForm((p) => ({ ...p, lastName: e.target.value }))}
                      placeholder="e.g., Deshmukh"
                      className="w-full px-3.5 py-2 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-900 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-800 mb-1.5">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={userForm.email}
                      onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="e.g., kavita.deshmukh@college.edu.in"
                      className="w-full px-3.5 py-2 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-900 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-800 mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={userForm.phone}
                      onChange={(e) => setUserForm((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="e.g., +91 98200 12345"
                      className="w-full px-3.5 py-2 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-900 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-800 mb-1.5">
                      Username
                    </label>
                    <input
                      type="text"
                      value={userForm.username}
                      onChange={(e) => setUserForm((p) => ({ ...p, username: e.target.value }))}
                      placeholder="Auto-generated if left empty"
                      className="w-full px-3.5 py-2 bg-slate-50 border border-gray-300 rounded-lg text-xs font-medium text-gray-800 focus:bg-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold text-gray-800">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setUserForm((p) => ({ ...p, password: generateTempPassword() }));
                          setShowPassword(true);
                        }}
                        className="text-[11px] font-bold text-blue-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                        title="Generate a temporary password"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Generate</span>
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={userForm.password}
                        onChange={(e) => setUserForm((p) => ({ ...p, password: e.target.value }))}
                        placeholder="Auto-generated if left empty"
                        className="w-full pl-3.5 pr-9 py-2 bg-slate-50 border border-gray-300 rounded-lg text-xs font-medium text-gray-800 focus:bg-white focus:outline-none focus:border-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                        title={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="sm:col-span-2 flex items-center justify-between pt-1">
                    <label className="text-xs font-bold text-gray-800">
                      Account Status
                    </label>
                    <div className="flex items-center gap-2">
                      {(['active', 'inactive'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setUserForm((p) => ({ ...p, status: st }))}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border capitalize cursor-pointer transition-all ${
                            userForm.status === st
                              ? st === 'active'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                : 'bg-gray-200 text-gray-800 border-gray-400'
                              : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Scoped Assignment Builder Box (Matches Screenshots 2.png - 5.png) */}
                <div className="p-4 rounded-xl border border-gray-200 bg-slate-50/70 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-800">
                      Assign Scope, Role & Permission
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsUserDrawerOpen(false);
                        handleOpenCreateRole();
                      }}
                      className="text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
                    >
                      + Create New Role
                    </button>
                  </div>

                  {(() => {
                    const roleScope = getRoleScopeLevel(draftAssignment.roleId, isUniversity3Tier);
                    const showCollegePicker = isUniversity3Tier && (roleScope === 'college' || roleScope === 'department');
                    const showDeptPicker = roleScope === 'department';

                    return (
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                        {/* 1. User Role FIRST */}
                        <div className={roleScope === 'institution' ? 'md:col-span-4' : 'md:col-span-3'}>
                          <label className="block text-[11px] font-bold text-gray-700 mb-1">
                            User Role <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <select
                              value={draftAssignment.roleId}
                              onChange={(e) => {
                                const nextRoleId = e.target.value;
                                const nextScope = getRoleScopeLevel(nextRoleId, isUniversity3Tier);
                                setDraftAssignment((p) => ({
                                  ...p,
                                  roleId: nextRoleId,
                                  schoolId: nextScope === 'institution' ? '' : p.schoolId,
                                  departmentId: nextScope !== 'department' ? '' : p.departmentId,
                                }));
                              }}
                              className="w-full pl-3 pr-7 py-2 bg-white border border-gray-300 rounded-lg text-xs text-gray-800 appearance-none focus:outline-none focus:border-blue-500 cursor-pointer"
                            >
                              <option value="">Select user role</option>
                              {activeModeRoles.map((r) => (
                                <option key={r.id} value={r.id}>
                                  {r.name}
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                          </div>
                        </div>

                        {/* 2. Permission */}
                        <div className="md:col-span-2">
                          <label className="block text-[11px] font-bold text-gray-700 mb-1">
                            Permission <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <select
                              value={draftAssignment.permission}
                              onChange={(e) =>
                                setDraftAssignment((p) => ({
                                  ...p,
                                  permission: e.target.value as UserPermission | '',
                                }))
                              }
                              className="w-full pl-3 pr-7 py-2 bg-white border border-gray-300 rounded-lg text-xs text-gray-800 appearance-none focus:outline-none focus:border-blue-500 cursor-pointer"
                            >
                              <option value="">Select</option>
                              {USER_PERMISSIONS.map((perm) => (
                                <option key={perm} value={perm}>
                                  {perm}
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                          </div>
                        </div>

                        {/* 3. Adaptive Scope */}
                        {roleScope === 'institution' && (
                          <div className="md:col-span-4">
                            <label className="block text-[11px] font-bold text-gray-700 mb-1">
                              Scope
                            </label>
                            <div className="px-3 py-2 bg-blue-50/60 border border-blue-200/80 rounded-lg text-xs font-semibold text-blue-900 truncate">
                              {isUniversity3Tier
                                ? 'All Colleges (University-Wide)'
                                : `All Departments (${activeProfile.shortName})`}
                            </div>
                          </div>
                        )}

                        {showCollegePicker && (
                          <div className={showDeptPicker ? 'md:col-span-3' : 'md:col-span-5'}>
                            <label className="block text-[11px] font-bold text-gray-700 mb-1">
                              Constituent College
                            </label>
                            <div className="relative">
                              <select
                                value={draftAssignment.schoolId}
                                onChange={(e) =>
                                  setDraftAssignment((p) => ({
                                    ...p,
                                    schoolId: e.target.value,
                                    departmentId: '',
                                  }))
                                }
                                className="w-full pl-3 pr-7 py-2 bg-white border border-gray-300 rounded-lg text-xs text-gray-800 appearance-none focus:outline-none focus:border-blue-500 cursor-pointer"
                              >
                                <option value="">All Colleges</option>
                                {activeProfile.schools.map((s) => (
                                  <option key={s.id} value={s.id}>
                                    {s.name}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                            </div>
                          </div>
                        )}

                        {showDeptPicker && (
                          <div className={showCollegePicker ? 'md:col-span-2' : 'md:col-span-5'}>
                            <label className="block text-[11px] font-bold text-gray-700 mb-1">
                              Department
                            </label>
                            <div className="relative">
                              <select
                                value={draftAssignment.departmentId}
                                onChange={(e) =>
                                  setDraftAssignment((p) => ({ ...p, departmentId: e.target.value }))
                                }
                                className="w-full pl-3 pr-7 py-2 bg-white border border-gray-300 rounded-lg text-xs text-gray-800 appearance-none focus:outline-none focus:border-blue-500 cursor-pointer"
                              >
                                <option value="">All Departments</option>
                                {drawerDepartments.map((d) => (
                                  <option key={d.id} value={d.id}>
                                    {d.name}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                            </div>
                          </div>
                        )}

                        {/* 4. Add / Update Row Button */}
                        <div className="md:col-span-2">
                          <button
                            type="button"
                            onClick={handleAddAssignmentRow}
                            className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-2xs transition-colors cursor-pointer"
                          >
                            {draftAssignment.editingAssignmentId ? 'Update' : 'Add'}
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Assigned Rows Table (Matches Screenshot 5.png) */}
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-gray-200 text-[11px] font-bold text-gray-700">
                        {isUniversity3Tier && <th className="py-2.5 px-4">College / School</th>}
                        <th className="py-2.5 px-4">Department</th>
                        <th className="py-2.5 px-4">User Role</th>
                        <th className="py-2.5 px-4">Permission</th>
                        <th className="py-2.5 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {userForm.assignments.map((row) => {
                        const r = roleMap[row.roleId];
                        return (
                          <tr key={row.id} className="hover:bg-slate-50/60">
                            {isUniversity3Tier && (
                              <td className="py-2.5 px-4 text-gray-800 font-medium">
                                {row.schoolName || 'All Colleges'}
                              </td>
                            )}
                            <td className="py-2.5 px-4 text-gray-700">
                              {row.departmentName || 'N/A'}
                            </td>
                            <td className="py-2.5 px-4 font-semibold text-gray-900">
                              {r?.name || row.roleId}
                            </td>
                            <td className="py-2.5 px-4">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getPermissionBadgeStyle(
                                  row.permission
                                )}`}
                              >
                                {row.permission}
                              </span>
                            </td>
                            <td className="py-2.5 px-4 text-right whitespace-nowrap">
                              <RowActionButtons
                                size="sm"
                                onEdit={() => handleEditAssignmentRow(row)}
                                onDelete={() => handleDeleteAssignmentRow(row.id)}
                                editTitle="Edit assignment"
                                deleteTitle="Remove assignment"
                              />
                            </td>
                          </tr>
                        );
                      })}
                      {userForm.assignments.length === 0 && (
                        <tr>
                          <td
                            colSpan={isUniversity3Tier ? 5 : 4}
                            className="py-6 text-center text-gray-400 text-xs"
                          >
                            No role assignments added yet. Pick a Role & Permission above and click{' '}
                            <strong>Add</strong>.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Drawer Footer */}
              <div className="px-6 py-4 bg-slate-50 border-t border-gray-200 flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsUserDrawerOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-gray-700 bg-white border border-gray-300 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          SLIDE-OVER DRAWER: CREATE / EDIT ROLE (Clean — Auto-scoped to active demo)
          ===================================================================== */}
      {isRoleDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px] animate-in fade-in duration-200">
          <div className="w-full sm:w-[500px] max-w-full bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
            <div className="px-6 py-4 bg-white border-b border-gray-200 flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editingRoleId ? 'Edit Role' : 'Create New Role'}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Created for <strong>{activeProfile.shortName}</strong> ({activeProfile.badge})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsRoleDrawerOpen(false)}
                className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRole} className="flex-1 flex flex-col min-h-0">
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Role Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={roleForm.name}
                    onChange={(e) => setRoleForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g., Controller of Examinations, Finance Officer"
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-900 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Authority Level
                  </label>
                  <select
                    value={roleForm.levelBadge}
                    onChange={(e) => setRoleForm((p) => ({ ...p, levelBadge: e.target.value }))}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs font-semibold text-gray-800 focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    {LEVEL_OPTIONS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Role Icon</label>
                  <div className="flex flex-wrap gap-1.5">
                    {ICON_OPTIONS.map((icon) => (
                      <button
                        key={icon}
                        type="button"
                        onClick={() => setRoleForm((p) => ({ ...p, avatarIcon: icon }))}
                        className={`w-9 h-9 rounded-lg border text-base flex items-center justify-center transition-all cursor-pointer ${
                          roleForm.avatarIcon === icon
                            ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-200'
                            : 'bg-white border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Description</label>
                  <textarea
                    rows={3}
                    value={roleForm.description}
                    onChange={(e) => setRoleForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Briefly describe what this role reviews or approves..."
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs text-gray-900 focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-gray-200 flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsRoleDrawerOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-gray-700 bg-white border border-gray-300 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{editingRoleId ? 'Update Role' : 'Save Role'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0f2748] text-white px-5 py-3 rounded-xl shadow-2xl border border-blue-400/30 flex items-center gap-3 text-xs font-semibold animate-in slide-in-from-bottom-4 duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
};
