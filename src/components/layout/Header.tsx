import React, { useState, useEffect, useRef } from 'react';
import { Menu, Globe, Building2, ChevronDown, ShieldCheck, Layers, FileText, Wrench, FileSpreadsheet, LogOut, User, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { collegeTenantsList, getActiveTenant, setActiveTenantId, CollegeTenant } from '../../data/tenantData';
import { logout, getStoredAuthUser } from '../../services/authService';
import { 
  resetNaacDemoData,
  HIERARCHY_CONFIGS,
  type NaacHierarchyMode,
  type NaacSimRole,
  getTenantDefaultHierarchyMode,
  setTenantHierarchyMode,
  getActiveNaacRole,
  setActiveNaacRole
} from '../../data/naacDmsData';
import { DemoSettingsDrawer } from './DemoSettingsDrawer';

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
  const [hierarchyMode, setHierarchyMode] = useState<NaacHierarchyMode>(() =>
    getTenantDefaultHierarchyMode(getActiveTenant().id)
  );
  const [activeSimRole, setActiveSimRole] = useState<NaacSimRole>(() => getActiveNaacRole());
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isDemoDrawerOpen, setIsDemoDrawerOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const [currentUser, setCurrentUser] = useState(() => getStoredAuthUser());
  const isSuperadmin = portalRole === 'superadmin';
  const [isResettingDemo, setIsResettingDemo] = useState(false);
  const [resetToast, setResetToast] = useState<string | null>(null);

  useEffect(() => {
    const syncAuth = () => setCurrentUser(getStoredAuthUser());
    window.addEventListener('auth-changed', syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener('auth-changed', syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  const getUserInitials = (name?: string): string => {
    if (!name) return 'SA';
    const cleaned = name.replace(/^(Dr\.|Prof\.|Shri\.|Chef|Mr\.|Ms\.|Mrs\.)\s*/gi, '').trim();
    const parts = cleaned.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'SA';
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const handleResetDemo = () => {
    setIsResettingDemo(true);
    resetNaacDemoData();
    setResetToast('Demo reset: All NAAC documents restored to Draft status.');
    setTimeout(() => {
      setIsResettingDemo(false);
    }, 600);
    setTimeout(() => {
      setResetToast(null);
    }, 3500);
  };

  useEffect(() => {
    const handleSync = () => {
      const activeT = getActiveTenant();
      setCurrentTenant(activeT);
      setHierarchyMode(getTenantDefaultHierarchyMode(activeT.id));
      setActiveSimRole(getActiveNaacRole());
    };
    window.addEventListener('tenant-changed', handleSync);
    window.addEventListener('naac-role-changed', handleSync);
    window.addEventListener('naac-hierarchy-changed', handleSync);
    return () => {
      window.removeEventListener('tenant-changed', handleSync);
      window.removeEventListener('naac-role-changed', handleSync);
      window.removeEventListener('naac-hierarchy-changed', handleSync);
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

  const handleSelectTenant = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setActiveTenantId(e.target.value);
  };

  const portalType = typeof window !== 'undefined' ? localStorage.getItem('college_cms_portal_type') : null;
  const isNaacFaculty = portalType === 'naac-faculty';
  const isNaacProgram = portalType === 'naac-program';
  const isNaacSchool = portalType === 'naac-school';
  const isNaacUniversity = portalType === 'naac-university';
  const isNaacPortal = isNaacFaculty || isNaacProgram || isNaacSchool || isNaacUniversity;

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

          <div className="hidden sm:block text-left max-w-[200px] md:max-w-[300px] lg:max-w-[420px]">
            <span className="block text-xs font-black text-gray-900 leading-tight truncate">
              {currentTenant.name}
            </span>
            <span className="block text-[10px] font-semibold text-gray-500 truncate">
              {currentTenant.subtitle}
            </span>
          </div>
        </div>
      </div>

      {/* Right Action Icons & Profile */}
      <div className="flex items-center gap-2 sm:gap-3 text-gray-600 shrink-0">
        {/* Modern Demo Settings Button */}
        <button
          type="button"
          onClick={() => setIsDemoDrawerOpen(true)}
          className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-800 text-white font-bold text-xs shadow-xs hover:shadow-md transition-all cursor-pointer ring-2 ring-blue-500/20 active:scale-95"
          title="Open Demo Setup & Customizer Drawer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-blue-200" />
          <span>Demo Settings</span>
        </button>

        {/* Reset Demo Button */}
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

        {/* Globe icon to visit storefront */}
        <button 
          type="button"
          onClick={onToggleViewMode}
          className="p-1.5 sm:p-2 hover:bg-blue-50 rounded-lg text-gray-700 hover:text-blue-600 transition-colors cursor-pointer relative group"
          title="Visit Website"
        >
          <Globe className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="absolute top-full mt-2 right-0 bg-gray-900 text-white text-[11px] font-semibold px-2.5 py-1 rounded shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
            Visit Website
          </span>
        </button>

        {/* User Avatar Circle & Dropdown */}
        <div className="relative" ref={profileMenuRef}>
          <button 
            type="button"
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#0f2748] text-white flex items-center justify-center text-xs sm:text-sm font-semibold shadow-xs select-none cursor-pointer hover:ring-2 hover:ring-blue-500/50 hover:opacity-95 transition-all"
            title="Account Menu"
          >
            {getUserInitials(currentUser?.name)}
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-56 sm:w-60 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-4 py-2.5 border-b border-gray-100">
                <p className="text-xs font-bold text-gray-900">{currentUser?.name || 'Super Admin'}</p>
                <p className="text-[11px] text-gray-500 font-mono truncate">{currentUser?.email || 'admin@college.edu.in'}</p>
                <span className="inline-block mt-1 text-[10px] font-extrabold uppercase px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md">
                  {currentUser?.role || 'Super Administrator'}
                </span>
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
                  <span>WhiteCode Master Console</span>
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
