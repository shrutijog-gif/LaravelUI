import React, { useState, useEffect, useRef } from 'react';
import { Menu, Globe, ShieldCheck, Layers, LogOut, RotateCcw, SlidersHorizontal, Check, Users, ChevronDown, GraduationCap } from 'lucide-react';
import { getActiveTenant, CollegeTenant } from '../../data/tenantData';
import { logout, getStoredAuthUser, impersonateManagedUser, loginAsStudent } from '../../services/authService';
import { getStoredFeedbackStudents, type FeedbackStudent } from '../../data/feedbackData';
import { resetNaacDemoData } from '../../data/naacDmsData';
import { resetQualitativeDemoData } from '../../data/naacQualitativeData';
import { resetQuantitativeDemoData } from '../../data/naacQuantitativeData';
import { getStoredUsers, getStoredRoles, type ManagedUser } from '../../data/userRoleData';
import { DemoSettingsDrawer } from './DemoSettingsDrawer';
import {
  getStoredInstitutionMode,
  getActiveInstitutionProfile,
  type InstitutionDemoMode,
  type InstitutionHierarchyProfile,
} from '../../data/institutionHierarchyData';

interface HeaderProps {
  toggleSidebar: () => void;
  onToggleViewMode?: () => void;
  onSelectModule?: (id: string, label: string) => void;
  portalRole?: 'superadmin' | 'collegeadmin';
  onSwitchPortalRole?: (role: 'superadmin' | 'collegeadmin') => void;
  collegeSubRole?: 'tech_configurator' | 'data_entry';
  onSwitchCollegeSubRole?: (role: 'tech_configurator' | 'data_entry') => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  toggleSidebar,
  onToggleViewMode,
  onSelectModule,
  portalRole = 'superadmin',
  onSwitchPortalRole,
  collegeSubRole = 'tech_configurator',
  onSwitchCollegeSubRole,
  onLogout,
}) => {
  const [currentTenant, setCurrentTenant] = useState<CollegeTenant>(getActiveTenant());
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isDemoDrawerOpen, setIsDemoDrawerOpen] = useState(false);
  const [demoMode, setDemoMode] = useState<InstitutionDemoMode>(() => getStoredInstitutionMode());
  const [demoProfile, setDemoProfile] = useState<InstitutionHierarchyProfile>(() => getActiveInstitutionProfile());
  const [trackUsers, setTrackUsers] = useState<ManagedUser[]>(() =>
    getStoredUsers(getStoredInstitutionMode()).filter((u) => u.status === 'active')
  );
  const [rolesList, setRolesList] = useState(() => getStoredRoles());
  const [demoStudents, setDemoStudents] = useState<FeedbackStudent[]>(() =>
    getStoredFeedbackStudents()
  );
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const [currentUser, setCurrentUser] = useState(() => getStoredAuthUser());
  const isSuperadmin = portalRole === 'superadmin';
  const [isResettingDemo, setIsResettingDemo] = useState(false);
  const [resetToast, setResetToast] = useState<string | null>(null);

  useEffect(() => {
    const syncAuth = () => setCurrentUser(getStoredAuthUser());
    const syncDemoMode = () => {
      const m = getStoredInstitutionMode();
      setDemoMode(m);
      setDemoProfile(getActiveInstitutionProfile());
      setTrackUsers(getStoredUsers(m).filter((u) => u.status === 'active'));
      setRolesList(getStoredRoles());
    };
    const syncUsers = () => {
      setTrackUsers(getStoredUsers(getStoredInstitutionMode()).filter((u) => u.status === 'active'));
      setRolesList(getStoredRoles());
      setDemoStudents(getStoredFeedbackStudents());
    };
    window.addEventListener('auth-changed', syncAuth);
    window.addEventListener('institution-mode-changed', syncDemoMode);
    window.addEventListener('users-roles-updated', syncUsers);
    window.addEventListener('feedback-data-updated', syncUsers);
    window.addEventListener('storage', syncAuth);
    window.addEventListener('storage', syncDemoMode);
    return () => {
      window.removeEventListener('auth-changed', syncAuth);
      window.removeEventListener('institution-mode-changed', syncDemoMode);
      window.removeEventListener('users-roles-updated', syncUsers);
      window.removeEventListener('feedback-data-updated', syncUsers);
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener('storage', syncDemoMode);
    };
  }, []);

  const handleQuickSwitchUser = (user: ManagedUser | null) => {
    const switched = impersonateManagedUser(user);
    setCurrentUser(switched);
    setIsProfileOpen(false);
    if (onSelectModule) {
      onSelectModule('dashboard', 'Dashboard');
    }
    setResetToast(`Switched user: ${switched.name} (${switched.role})`);
    setTimeout(() => setResetToast(null), 3500);
  };

  const handleQuickSwitchStudent = (student: FeedbackStudent) => {
    loginAsStudent(student);
    setCurrentUser(getStoredAuthUser());
    setIsProfileOpen(false);
    if (onSelectModule) {
      onSelectModule('student-feedback', 'My Feedbacks');
    }
    setResetToast(`Signed in as Student: ${student.name} (${student.program} · ${student.year})`);
    setTimeout(() => setResetToast(null), 3500);
  };

  const demoModeLabel = demoProfile.trackLabel;
  const demoInstitutionName = demoProfile.name;

  // Group & order users top-down by role hierarchy: University/Society -> College -> Department
  const ROLE_RANK: Record<string, { tier: 'top' | 'college' | 'department'; order: number }> = {
    vice_chancellor: { tier: 'top', order: 1 },
    registrar: { tier: 'top', order: 2 },
    university_iqac: { tier: 'top', order: 3 },
    trustee: { tier: 'top', order: 4 },
    cms_admin: { tier: 'top', order: 5 },
    principal: { tier: 'college', order: 10 },
    vice_principal: { tier: 'college', order: 11 },
    director: { tier: 'college', order: 12 },
    dean: { tier: 'college', order: 13 },
    college_iqac: { tier: 'college', order: 14 },
    coe: { tier: 'college', order: 15 },
    hod: { tier: 'department', order: 20 },
    department_iqac: { tier: 'department', order: 21 },
    faculty: { tier: 'department', order: 22 },
  };

  const getUserRoleRank = (u: ManagedUser) => {
    const primaryRoleId = u.assignments?.[0]?.roleId || u.roleIds?.[0] || '';
    return ROLE_RANK[primaryRoleId] || { tier: 'department' as const, order: 99 };
  };

  const groupedTrackUsers = (() => {
    const topLabel =
      demoMode === 'multi_college_university'
        ? 'University Level'
        : demoMode === 'educational_institute'
        ? 'Society Level'
        : 'Institution Level';
    const collegeLabel =
      demoMode === 'educational_institute' ? 'College & School Level' : 'College Level';
    const deptLabel = 'Department Level';

    const sortByRank = (list: ManagedUser[]) =>
      [...list].sort((a, b) => getUserRoleRank(a).order - getUserRoleRank(b).order);

    const topUsers = sortByRank(trackUsers.filter((u) => getUserRoleRank(u).tier === 'top'));
    const collegeUsers = sortByRank(trackUsers.filter((u) => getUserRoleRank(u).tier === 'college'));
    const deptUsers = sortByRank(trackUsers.filter((u) => getUserRoleRank(u).tier === 'department'));

    return [
      { key: 'top', label: topLabel, users: topUsers },
      { key: 'college', label: collegeLabel, users: collegeUsers },
      { key: 'department', label: deptLabel, users: deptUsers },
    ].filter((g) => g.users.length > 0);
  })();

  const getUserInitials = (name?: string): string => {
    if (!name) return 'SA';
    const cleaned = name.replace(/^(Dr\.|Prof\.|Shri\.|Chef|Mr\.|Ms\.|Mrs\.)\s*/gi, '').trim();
    const parts = cleaned.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'SA';
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  // Resolve live active user's Name, Role, and College/Department for the top bar
  const activeUserDisplay = (() => {
    if (currentUser?.isStudent) {
      const classLine = [
        currentUser.studentProgram,
        currentUser.studentYear,
        currentUser.studentDivision,
      ]
        .filter(Boolean)
        .join(' • ');
      return {
        name: currentUser.name,
        role: 'Student',
        school: currentUser.studentProgram || '',
        dept: [currentUser.studentYear, currentUser.studentDivision].filter(Boolean).join(' • '),
        collegeLine: classLine || demoInstitutionName,
      };
    }

    const matchedLive = currentUser?.id
      ? trackUsers.find((u) => u.id === currentUser.id)
      : undefined;
    const primaryAsg = matchedLive?.assignments?.[0];
    const roleObj = rolesList.find(
      (r) => r.id === (primaryAsg?.roleId || currentUser?.roleId || matchedLive?.roleIds?.[0])
    );

    const name = matchedLive?.name || currentUser?.name || 'Super Admin';
    const rawRole = roleObj?.name || currentUser?.role || 'Super Administrator';
    const role = rawRole.replace(/\s*\((Admin|Approver|Contributor|Viewer)\)\s*$/i, '').trim();

    const rawSchool = primaryAsg?.schoolName || currentUser?.schoolName || '';
    const school =
      rawSchool && rawSchool !== 'All Colleges'
        ? rawSchool
            .replace(/^Apex\s+/i, '')
            .replace(/^College of Technology & Engineering$/i, 'College of Engineering')
        : '';

    const rawDept = primaryAsg?.departmentName || currentUser?.departmentName || '';
    const dept =
      rawDept && rawDept !== 'All Departments'
        ? rawDept.replace(/^Department of\s+/i, '')
        : '';

    const collegeLine = school
      ? dept
        ? `${school} • ${dept}`
        : school
      : dept
      ? `${demoInstitutionName} • ${dept}`
      : demoInstitutionName;

    return { name, role, school, dept, collegeLine };
  })();

  const handleResetDemo = () => {
    setIsResettingDemo(true);
    resetNaacDemoData();
    resetQualitativeDemoData();
    resetQuantitativeDemoData();
    setResetToast('Demo reset: All NAAC documents & qualitative answers restored to Draft.');
    setTimeout(() => {
      setIsResettingDemo(false);
    }, 600);
    setTimeout(() => {
      setResetToast(null);
    }, 3500);
  };

  useEffect(() => {
    const handleSync = () => {
      setCurrentTenant(getActiveTenant());
    };
    window.addEventListener('tenant-changed', handleSync);
    return () => {
      window.removeEventListener('tenant-changed', handleSync);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-16 bg-white border-b border-gray-200 px-3 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      {/* Left: Hamburger Button + Branding Logo */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Mobile & Desktop Hamburger Toggle Button */}
        <button 
          onClick={toggleSidebar}
          className="p-2 -ml-1 mr-0.5 sm:mr-1 hover:bg-gray-100 active:bg-gray-200 rounded-lg text-gray-700 transition-colors cursor-pointer shrink-0"
          title="Toggle Navigation"
          aria-label="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Dynamic Logo & Title */}
        <div 
          className="cursor-default group flex items-center gap-2 sm:gap-2.5"
          title={`${currentTenant.name} — ${currentTenant.subtitle}`}
        >
          <div 
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center p-1 bg-white shadow-xs transition-all shrink-0 group-hover:scale-105"
            style={{ borderColor: `${currentTenant.primaryColor}40` }}
          >
            {(currentTenant.logoType === 'elite-crest' || currentTenant.logoType === 'lady-irwin') && (
              <div className="w-7 h-7 rounded-full bg-[#0f2748] text-amber-300 flex items-center justify-center font-black text-xs shadow-xs">
                🎓
              </div>
            )}

            {(currentTenant.logoType === 'elite-tech' || currentTenant.logoType === 'university-crest') && (
              <div className="w-7 h-7 rounded-full bg-slate-900 text-cyan-300 flex items-center justify-center font-bold text-xs">
                ⚡
              </div>
            )}

            {(currentTenant.logoType === 'elite-agri' || currentTenant.logoType === 'kvk-leaf') && (
              <div className="w-7 h-7 rounded-full bg-emerald-800 text-emerald-200 flex items-center justify-center font-bold text-xs">
                🌿
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Action Icons & Profile */}
      <div className="flex items-center gap-2 sm:gap-2.5 text-gray-600 shrink-0">
        {/* Active Demo Type & Institution Name Indicator */}
        <span
          className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-medium select-none max-w-[300px]"
          title={`${demoModeLabel} • ${demoInstitutionName}`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              demoMode === 'autonomous_college'
                ? 'bg-indigo-600'
                : demoMode === 'multi_college_university'
                ? 'bg-purple-600'
                : demoMode === 'educational_institute'
                ? 'bg-emerald-600'
                : 'bg-blue-600'
            }`}
          />
          <span className="text-slate-500 font-semibold whitespace-nowrap">{demoModeLabel}</span>
          <span className="text-slate-300">•</span>
          <span className="text-slate-900 font-bold truncate">{demoInstitutionName}</span>
        </span>

        {/* Reset Demo Button */}
        {!currentUser?.isStudent && (
          <button 
            type="button"
            onClick={handleResetDemo}
            disabled={isResettingDemo}
            className="p-1.5 sm:p-2 hover:bg-amber-50 rounded-lg text-gray-700 hover:text-amber-600 transition-colors cursor-pointer relative group disabled:opacity-50"
            title="Reset Demo (Restore all documents to Draft)"
          >
            <RotateCcw className={`w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-500 ${isResettingDemo ? 'animate-spin text-amber-600' : 'group-hover:-rotate-45'}`} />
            <span className="absolute top-full mt-2 right-0 bg-gray-900 text-white text-[11px] font-semibold px-2.5 py-1 rounded shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
              Reset Demo (Set all to Draft)
            </span>
          </button>
        )}

        {/* Visit Website Globe Icon */}
        <button
          type="button"
          onClick={() => window.open('?mode=storefront', '_blank')}
          className="p-1.5 sm:p-2 hover:bg-blue-50 rounded-lg text-gray-700 hover:text-blue-600 transition-colors cursor-pointer relative group"
          title="Visit Website"
        >
          <Globe className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="absolute top-full mt-2 right-0 bg-gray-900 text-white text-[11px] font-semibold px-2.5 py-1 rounded shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
            Visit Website
          </span>
        </button>

        {/* User Identity Bar (Name, Role, College) + Avatar Circle & Dropdown */}
        <div className="relative" ref={profileMenuRef}>
          <button
            type="button"
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-xl border border-slate-200/90 bg-slate-50/70 hover:bg-slate-100/90 hover:border-slate-300 transition-all cursor-pointer text-left max-w-[360px] sm:max-w-[420px]"
            title={`${activeUserDisplay.name} — ${activeUserDisplay.role} (${activeUserDisplay.collegeLine})`}
          >
            <span className="w-8 h-8 rounded-full bg-[#0f2748] text-white flex items-center justify-center text-xs font-semibold shadow-xs select-none shrink-0">
              {getUserInitials(activeUserDisplay.name)}
            </span>
            <div className="hidden md:flex flex-col min-w-0 leading-tight">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-xs font-bold text-slate-900 truncate">
                  {activeUserDisplay.name}
                </span>
                <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200/80 px-1.5 py-0.5 rounded shrink-0 truncate max-w-[180px]">
                  {activeUserDisplay.role}
                </span>
              </div>
              <span className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                {activeUserDisplay.collegeLine}
              </span>
            </div>
            <ChevronDown
              className={`hidden md:block w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${
                isProfileOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-xl border border-gray-200/90 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              {/* Current Active User */}
              <div className="px-4 py-2.5 border-b border-gray-100">
                <p className="text-xs font-bold text-gray-900">{activeUserDisplay.name}</p>
                <p className="text-[11px] text-gray-500 font-mono truncate">{currentUser?.email || 'admin@college.edu.in'}</p>
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                  <span className="inline-block text-[10px] font-extrabold uppercase px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md">
                    {activeUserDisplay.role}
                  </span>
                  {activeUserDisplay.school && (
                    <span className="inline-block text-[10px] font-semibold px-2 py-0.5 bg-purple-50 text-purple-700 rounded-md truncate max-w-[180px]">
                      {activeUserDisplay.school}
                    </span>
                  )}
                </div>
              </div>

              {/* Quick Switch User (Live from Manage Users for active track) */}
              <div className="py-2 border-b border-gray-100">
                <div className="px-4 pb-1.5 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                    <Users className="w-3 h-3 text-blue-500" />
                    Quick Switch User
                  </span>
                  <span className="text-[10px] font-semibold text-gray-400 truncate max-w-[120px]">
                    {demoProfile.shortName}
                  </span>
                </div>

                <div className="max-h-72 overflow-y-auto px-2 space-y-2">
                  {/* Super Admin option */}
                  <button
                    type="button"
                    onClick={() => handleQuickSwitchUser(null)}
                    className={`w-full px-2.5 py-2 rounded-xl text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      currentUser?.isSuperAdmin || (!currentUser?.id && currentUser?.username === 'admin')
                        ? 'bg-blue-50/80 text-blue-900'
                        : 'hover:bg-slate-50 text-gray-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 h-7 rounded-full bg-[#0f2748] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        SA
                      </span>
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-gray-900 truncate">Super Admin</div>
                        <div className="text-[11px] text-gray-500 truncate">Full Institutional Access</div>
                      </div>
                    </div>
                    {(currentUser?.isSuperAdmin || (!currentUser?.id && currentUser?.username === 'admin')) && (
                      <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    )}
                  </button>

                  {/* Grouped Managed Users: University -> College -> Department (Role Prominent, Name Smaller) */}
                  {groupedTrackUsers.map((group) => (
                    <div key={group.key} className="space-y-0.5">
                      <div className="px-2.5 pt-1 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {group.label}
                      </div>
                      {group.users.map((u) => {
                        const isCurrent =
                          currentUser?.id === u.id ||
                          currentUser?.email?.toLowerCase() === u.email.toLowerCase();
                        const primaryAsg = u.assignments?.[0];
                        const roleObj = rolesList.find(
                          (r) => r.id === (primaryAsg?.roleId || u.roleIds?.[0])
                        );
                        const roleLabel = roleObj?.name || u.title;
                        const collegeScope =
                          primaryAsg?.schoolName && primaryAsg.schoolName !== 'All Colleges'
                            ? primaryAsg.schoolName
                            : '';
                        const deptScope =
                          primaryAsg?.departmentName && primaryAsg.departmentName !== 'All Departments'
                            ? primaryAsg.departmentName
                            : '';
                        const locationLine =
                          collegeScope && deptScope
                            ? `${collegeScope} • ${deptScope}`
                            : collegeScope || deptScope || (group.key === 'top' ? demoProfile.name : '');

                        return (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => handleQuickSwitchUser(u)}
                            className={`w-full px-2.5 py-2.5 rounded-xl text-left flex items-start justify-between gap-2 transition-colors cursor-pointer ${
                              isCurrent
                                ? 'bg-blue-50/80 text-blue-900'
                                : 'hover:bg-slate-50 text-gray-700'
                            }`}
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              <span
                                className={`w-7 h-7 mt-0.5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                                  group.key === 'top'
                                    ? 'bg-purple-100 text-purple-700'
                                    : group.key === 'college'
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-slate-200 text-slate-700'
                                }`}
                              >
                                {getUserInitials(u.name)}
                              </span>
                              <div className="min-w-0 space-y-0.5">
                                <div className="text-[13px] font-bold text-gray-900 leading-tight truncate">
                                  {roleLabel}
                                </div>
                                {locationLine && (
                                  <div className="text-[11.5px] font-semibold text-blue-700 leading-tight truncate">
                                    {locationLine}
                                  </div>
                                )}
                                <div className="text-[11px] text-gray-500 leading-tight truncate">
                                  {u.name}
                                </div>
                              </div>
                            </div>
                            {isCurrent && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-1" />}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                  {/* Demo Students for Feedback */}
                  {demoStudents.length > 0 && (
                    <div className="space-y-0.5 pt-1 border-t border-slate-100">
                      <div className="px-2.5 pt-1 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <GraduationCap className="w-3 h-3 text-emerald-600" />
                        <span>Students (Feedback Demo)</span>
                      </div>
                      {demoStudents.map((stu) => {
                        const isCurrent = currentUser?.isStudent && currentUser?.id === stu.id;
                        return (
                          <button
                            key={stu.id}
                            type="button"
                            onClick={() => handleQuickSwitchStudent(stu)}
                            className={`w-full px-2.5 py-2 rounded-xl text-left flex items-start justify-between gap-2 transition-colors cursor-pointer ${
                              isCurrent
                                ? 'bg-emerald-50 text-emerald-900'
                                : 'hover:bg-slate-50 text-gray-700'
                            }`}
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              <span className="w-7 h-7 mt-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                                {getUserInitials(stu.name)}
                              </span>
                              <div className="min-w-0 space-y-0.5">
                                <div className="text-[12.5px] font-bold text-gray-900 leading-tight truncate">
                                  {stu.name}
                                </div>
                                <div className="text-[11px] font-semibold text-emerald-700 leading-tight truncate">
                                  {stu.program} · {stu.year}
                                  {stu.division ? ` · ${stu.division}` : ''}
                                </div>
                              </div>
                            </div>
                            {isCurrent && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-1" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Mobile Portal Switcher inside dropdown */}
              <div className="xl:hidden py-1 border-b border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen(false);
                    if (onSwitchPortalRole) onSwitchPortalRole('collegeadmin');
                    if (onSelectModule) onSelectModule('dashboard', 'Dashboard');
                  }}
                  className={`w-full px-4 py-2 text-left text-xs flex items-center gap-2 cursor-pointer transition-colors ${
                    !isSuperadmin ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-blue-600" />
                  <span>College Admin Panel</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen(false);
                    if (onSwitchPortalRole) onSwitchPortalRole('superadmin');
                    if (onSelectModule) onSelectModule('module-studio', 'Module Studio');
                  }}
                  className={`w-full px-4 py-2 text-left text-xs flex items-center gap-2 cursor-pointer transition-colors ${
                    isSuperadmin ? 'bg-amber-50 text-amber-800 font-bold' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                  <span>White Code Master Console</span>
                </button>
              </div>

              <div className="py-1">
                {onToggleViewMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileOpen(false);
                      onToggleViewMode();
                    }}
                    className="w-full px-4 py-2 text-left text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5 text-gray-500" />
                    <span>Visit Public Website</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen(false);
                    logout();
                    if (onLogout) onLogout();
                  }}
                  className="w-full px-4 py-2 text-left text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Compact Demo Settings Button (Far Right) */}
        <button
          type="button"
          onClick={() => setIsDemoDrawerOpen(true)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[11px] shadow-2xs transition-colors cursor-pointer active:scale-95 shrink-0"
          title="Open Demo Setup & Customizer Drawer"
        >
          <SlidersHorizontal className="w-3 h-3 text-blue-100" />
          <span>Demo Settings</span>
        </button>
      </div>

      {/* Demo Reset Toast Notification */}
      {resetToast && (
        <div className="fixed top-16 right-6 z-50 bg-[#0f2748] text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2.5 border border-blue-400/30 animate-in slide-in-from-top-2">
          <RotateCcw className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{resetToast}</span>
        </div>
      )}

      {/* Demo Setup & Settings Right Drawer */}
      <DemoSettingsDrawer
        isOpen={isDemoDrawerOpen}
        onClose={() => setIsDemoDrawerOpen(false)}
        onVisitWebsite={onToggleViewMode}
        onShowToast={(msg) => {
          setResetToast(msg);
          setTimeout(() => setResetToast(null), 3500);
        }}
      />
    </header>
  );
};
