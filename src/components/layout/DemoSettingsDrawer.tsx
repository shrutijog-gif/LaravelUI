import React, { useState, useEffect } from 'react';
import { 
  X, 
  RotateCcw, 
  Globe, 
  CheckCircle2, 
  SlidersHorizontal,
  ChevronDown 
} from 'lucide-react';
import { 
  collegeTenantsList, 
  getActiveTenant, 
  setActiveTenantId, 
  CollegeTenant 
} from '../../data/tenantData';
import { 
  resetNaacDemoData, 
  getActiveNaacRole, 
  setActiveNaacRole, 
  type NaacSimRole 
} from '../../data/naacDmsData';
import {
  getStoredInstitutionMode,
  setStoredInstitutionMode,
  getActiveInstitutionProfile,
  AFFILIATED_COLLEGE_PROFILE,
  MULTI_COLLEGE_UNIVERSITY_PROFILE,
  EDUCATIONAL_INSTITUTE_PROFILE,
  type InstitutionDemoMode,
  type InstitutionHierarchyProfile
} from '../../data/institutionHierarchyData';

interface DemoSettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onVisitWebsite?: () => void;
  onShowToast?: (msg: string) => void;
}

export const DemoSettingsDrawer: React.FC<DemoSettingsDrawerProps> = ({
  isOpen,
  onClose,
  onVisitWebsite,
  onShowToast,
}) => {
  const [currentTenant, setCurrentTenant] = useState<CollegeTenant>(getActiveTenant());
  const [demoMode, setDemoMode] = useState<InstitutionDemoMode>(() => getStoredInstitutionMode());
  const [demoProfile, setDemoProfile] = useState<InstitutionHierarchyProfile>(() => getActiveInstitutionProfile());
  const [activeSimRole, setActiveSimRole] = useState<NaacSimRole>(() => getActiveNaacRole());
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    const handleSync = () => {
      setCurrentTenant(getActiveTenant());
      setDemoMode(getStoredInstitutionMode());
      setDemoProfile(getActiveInstitutionProfile());
      setActiveSimRole(getActiveNaacRole());
    };
    window.addEventListener('tenant-changed', handleSync);
    window.addEventListener('naac-role-changed', handleSync);
    window.addEventListener('institution-mode-changed', handleSync);
    return () => {
      window.removeEventListener('tenant-changed', handleSync);
      window.removeEventListener('naac-role-changed', handleSync);
      window.removeEventListener('institution-mode-changed', handleSync);
    };
  }, []);

  if (!isOpen) return null;

  const handleSelectMode = (mode: InstitutionDemoMode) => {
    setStoredInstitutionMode(mode);
    setDemoMode(mode);
    const profile = mode === 'multi_college_university' 
      ? MULTI_COLLEGE_UNIVERSITY_PROFILE 
      : mode === 'educational_institute'
      ? EDUCATIONAL_INSTITUTE_PROFILE
      : AFFILIATED_COLLEGE_PROFILE;
    setDemoProfile(profile);
    if (onShowToast) {
      onShowToast(
        mode === 'multi_college_university'
          ? 'Switched to: Multi-College University Demo'
          : mode === 'educational_institute'
          ? 'Switched to: Educational Institute Demo'
          : 'Switched to: Affiliated College Demo'
      );
    }
  };

  const handleSelectRole = (role: NaacSimRole) => {
    setActiveNaacRole(role);
    setActiveSimRole(role);
    if (onShowToast) {
      const roleObj = demoProfile.roles.find(r => r.id === role);
      onShowToast(`Simulating: ${roleObj?.title || role} (${roleObj?.personName})`);
    }
  };

  const handleSelectTenant = (tenantId: string) => {
    setActiveTenantId(tenantId);
    if (onShowToast) {
      const t = collegeTenantsList.find(item => item.id === tenantId);
      onShowToast(`Active Tenant: ${t?.name || tenantId}`);
    }
  };

  const handleReset = () => {
    setIsResetting(true);
    resetNaacDemoData();
    setTimeout(() => {
      setIsResetting(false);
      if (onShowToast) {
        onShowToast('Demo reset: All documents set to Draft.');
      }
    }, 600);
  };

  const handleApplyAndLaunch = () => {
    let targetPortal = 'naac-university';
    if (activeSimRole === 'faculty') {
      targetPortal = 'naac-faculty';
    } else if (activeSimRole === 'program') {
      targetPortal = 'naac-program';
    } else if (activeSimRole === 'school') {
      targetPortal = 'naac-school';
    } else if (activeSimRole === 'university') {
      targetPortal = demoMode === 'multi_college_university' ? 'naac-university' : 'cms-naac';
    }
    
    localStorage.setItem('college_cms_portal_type', targetPortal);
    onClose();
    window.location.reload();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end animate-in fade-in duration-200">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity cursor-pointer"
        onClick={onClose}
        aria-label="Close Drawer"
      />

      {/* Slide-over Drawer Panel */}
      <div className="relative w-full sm:w-[460px] bg-white h-full shadow-2xl flex flex-col z-10 overflow-hidden border-l border-gray-200">
        
        {/* White Header (Minimal & Clean) */}
        <div className="px-5 py-4 bg-white text-gray-900 flex items-center justify-between shrink-0 border-b border-gray-200">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-4 h-4 text-blue-600" />
            <h2 className="text-base font-bold text-gray-900 tracking-tight">Demo Setup</h2>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            title="Close Drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body (Clean & Minimal Text) */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          
          {/* SECTION 1: Institutional Track (Space-Saving Compact Dropdown) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
              1. Institutional Track
            </label>

            <div className="relative">
              <select
                value={demoMode}
                onChange={(e) => handleSelectMode(e.target.value as InstitutionDemoMode)}
                className="w-full pl-3.5 pr-9 py-2.5 bg-white border-2 border-gray-200 hover:border-blue-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 rounded-xl text-xs sm:text-sm font-bold text-gray-900 transition-all appearance-none cursor-pointer shadow-2xs"
              >
                <option value="affiliated_college">🏛️ Affiliated College (2-Tier)</option>
                <option value="multi_college_university">🎓 Multi-College University (3-Tier)</option>
                <option value="educational_institute">🏢 Educational Institute (Stand-alone)</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400">
                <ChevronDown className="w-4 h-4 text-gray-600" />
              </div>
            </div>

            <div className="mt-2 px-3 py-1.5 bg-slate-50 border border-slate-200/80 rounded-lg flex items-center justify-between text-xs">
              <span className="text-[11px] text-gray-500 font-medium">Hierarchy:</span>
              <span className="font-mono text-[11px] font-bold text-blue-900">{demoProfile.hierarchyPath}</span>
            </div>
          </div>

          {/* SECTION 2: Presenter Role (View As) */}
          <div>
            <span className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
              2. View As Role
            </span>

            <div className="space-y-1.5">
              {demoProfile.roles.map((r) => {
                const isSelected = activeSimRole === r.id;
                return (
                  <div
                    key={r.id}
                    onClick={() => handleSelectRole(r.id)}
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/50 font-bold text-blue-950'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm">{r.title.slice(0, 2)}</span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-gray-900">{r.title.replace(/^[^a-zA-Z]+/, '')}</span>
                          <span className="text-xs text-gray-500 font-medium">• {r.personName}</span>
                        </div>
                        <p className="text-[11px] text-gray-400 font-normal">
                          {r.unitLabel}
                        </p>
                      </div>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION 3: Select College Tenant */}
          {demoMode !== 'multi_college_university' && (
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                3. Tenant Profile
              </span>
              <div className="space-y-1.5">
                {collegeTenantsList.map((t) => {
                  const isCurrent = currentTenant.id === t.id;
                  return (
                    <div
                      key={t.id}
                      onClick={() => handleSelectTenant(t.id)}
                      className={`p-2.5 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition-all ${
                        isCurrent
                          ? 'border-blue-600 bg-blue-50/50 font-bold text-blue-950'
                          : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="text-sm">🏛️</span>
                        <span className="truncate text-xs font-semibold">{t.name}</span>
                      </div>
                      {isCurrent && <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 ml-2" />}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION 4: Quick Actions */}
          <div className="pt-2 border-t border-gray-100">
            <span className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
              Quick Actions
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleReset}
                disabled={isResetting}
                className="flex items-center justify-center gap-1.5 p-2.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                title="Reset all sample documents to Draft"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin text-amber-600' : ''}`} />
                <span>Reset Demo</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onVisitWebsite) {
                    onVisitWebsite();
                  } else {
                    window.open('?mode=storefront', '_blank');
                  }
                }}
                className="flex items-center justify-center gap-1.5 p-2.5 bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
                title="Open public website in a new tab"
              >
                <Globe className="w-3.5 h-3.5 text-blue-600" />
                <span>Visit Website</span>
              </button>
            </div>
          </div>

        </div>

        {/* Footer with Launch Button */}
        <div className="p-3.5 bg-gray-50 border-t border-gray-200 flex items-center justify-between shrink-0">
          <span className="text-xs text-gray-500 font-medium">
            Active: <strong className="text-gray-900">{demoProfile.shortName}</strong>
          </span>
          <button
            type="button"
            onClick={handleApplyAndLaunch}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm active:scale-95"
          >
            <span>Launch Demo View</span>
            <span>→</span>
          </button>
        </div>

      </div>
    </div>
  );
};
