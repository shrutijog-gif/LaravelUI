import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  SlidersHorizontal,
  Building2,
  GraduationCap,
  Landmark,
  Layers,
  Users,
} from 'lucide-react';
import {
  ALL_INSTITUTION_PROFILES,
  getStoredInstitutionMode,
  setStoredInstitutionMode,
  getInstitutionProfileByMode,
  type InstitutionDemoMode,
} from '../../data/institutionHierarchyData';
import { getStoredAuthUser, impersonateManagedUser } from '../../services/authService';

interface DemoSettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onVisitWebsite?: () => void;
  onShowToast?: (msg: string) => void;
}

const TRACK_VISUALS: Record<
  InstitutionDemoMode,
  { icon: React.ReactNode; iconBg: string; activeBorder: string; activeBg: string; badge: string }
> = {
  affiliated_college: {
    icon: <Building2 className="w-4 h-4" />,
    iconBg: 'bg-blue-100 text-blue-700',
    activeBorder: 'border-blue-600 ring-2 ring-blue-100',
    activeBg: 'bg-blue-50/40',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  autonomous_college: {
    icon: <Landmark className="w-4 h-4" />,
    iconBg: 'bg-indigo-100 text-indigo-700',
    activeBorder: 'border-indigo-600 ring-2 ring-indigo-100',
    activeBg: 'bg-indigo-50/40',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  multi_college_university: {
    icon: <GraduationCap className="w-4 h-4" />,
    iconBg: 'bg-purple-100 text-purple-700',
    activeBorder: 'border-purple-600 ring-2 ring-purple-100',
    activeBg: 'bg-purple-50/40',
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  educational_institute: {
    icon: <Layers className="w-4 h-4" />,
    iconBg: 'bg-emerald-100 text-emerald-700',
    activeBorder: 'border-emerald-600 ring-2 ring-emerald-100',
    activeBg: 'bg-emerald-50/40',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
};

export const DemoSettingsDrawer: React.FC<DemoSettingsDrawerProps> = ({
  isOpen,
  onClose,
  onShowToast,
}) => {
  const [demoMode, setDemoMode] = useState<InstitutionDemoMode>(() => getStoredInstitutionMode());

  useEffect(() => {
    const handleSync = () => {
      setDemoMode(getStoredInstitutionMode());
    };
    window.addEventListener('institution-mode-changed', handleSync);
    return () => {
      window.removeEventListener('institution-mode-changed', handleSync);
    };
  }, []);

  if (!isOpen) return null;

  const handleSelectMode = (mode: InstitutionDemoMode) => {
    if (mode === demoMode) {
      onClose();
      return;
    }
    setStoredInstitutionMode(mode);
    setDemoMode(mode);

    // Reset impersonated user to Super Admin when switching institutions so stale cross-track users don't linger
    const currentAuth = getStoredAuthUser();
    if (currentAuth && !currentAuth.isSuperAdmin) {
      impersonateManagedUser(null);
    }

    const profile = getInstitutionProfileByMode(mode);
    if (onShowToast) {
      onShowToast(`Switched to: ${profile.trackLabel} • ${profile.name}`);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end animate-in fade-in duration-150">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-xs transition-opacity cursor-pointer"
        onClick={onClose}
        aria-label="Close Drawer"
      />

      {/* Slim Slide-over Drawer Panel */}
      <div className="relative w-full sm:w-[400px] bg-white h-full shadow-2xl flex flex-col z-10 overflow-hidden border-l border-gray-200">
        {/* Clean Header */}
        <div className="px-5 py-4 bg-white flex items-center justify-between shrink-0 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-4 h-4 text-blue-600" />
            <h2 className="text-base font-bold text-gray-900 tracking-tight">Demo Settings</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body: 4 Clean Institutional Track Cards */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-400">
            Select Institution Demo
          </span>

          <div className="space-y-2.5">
            {ALL_INSTITUTION_PROFILES.map((track) => {
              const isSelected = demoMode === track.id;
              const visual = TRACK_VISUALS[track.id];
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => handleSelectMode(track.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? `${visual.activeBorder} ${visual.activeBg}`
                      : 'border-gray-200 hover:border-gray-300 hover:bg-slate-50/70 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${visual.iconBg}`}
                      >
                        {visual.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${visual.badge}`}
                          >
                            {track.trackLabel}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-gray-900 mt-1 leading-snug">
                          {track.name}
                        </p>
                        <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">
                          {track.hierarchyPath}
                        </p>
                      </div>
                    </div>

                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-1" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Subtle Footer Tip pointing to Avatar Quick User Switcher */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-gray-100 flex items-start gap-2.5 text-[11px] text-gray-500 shrink-0">
          <Users className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            To switch roles or preview as a specific user, click your{' '}
            <strong className="text-gray-800">profile avatar</strong> in the top-right header.
          </p>
        </div>
      </div>
    </div>
  );
};
