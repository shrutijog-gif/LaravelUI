import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Users,
  Search,
  Check,
  UserPlus,
  UserCheck,
  RotateCcw,
} from 'lucide-react';
import { getActiveNaacFrameworkLists } from '../../../data/naacFrameworkData';
import {
  getStoredInstitutionMode,
  type InstitutionDemoMode,
} from '../../../data/institutionHierarchyData';
import { getStoredUsers, getStoredRoles, type ManagedUser } from '../../../data/userRoleData';
import {
  getStoredCriteriaAllocations,
  hasCustomCycleTeam,
  setCycleCriterionHead,
  setCycleCriterionTeam,
  resetCycleTeamToStandard,
  resolveCriterionCommittee,
  type StoredCriteriaAllocations,
  type NaacCycleRegime,
} from '../../../data/naacCriteriaAllocationData';

interface CycleTeamAllocationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cycleId: string;
  cycleTitle: string;
  yearRange: string;
  regime: NaacCycleRegime;
  contextLabel?: string; // e.g., "Cycle" or "AQAR"
  onToast?: (msg: string) => void;
}

const DrawerUserPicker: React.FC<{
  users: ManagedUser[];
  roleNameById: Map<string, string>;
  selectedIds: string[];
  disabledUserId?: string | null;
  mode: 'single' | 'multi';
  onSelectUser: (userId: string) => void;
  onClose: () => void;
  title: string;
  align?: 'left' | 'right';
}> = ({
  users,
  roleNameById,
  selectedIds,
  disabledUserId,
  mode,
  onSelectUser,
  onClose,
  title,
  align = 'right',
}) => {
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.departmentOrSchool || '').toLowerCase().includes(q) ||
        (u.title || '').toLowerCase().includes(q)
    );
  }, [users, query]);

  return (
    <div
      ref={ref}
      onClick={(e) => e.stopPropagation()}
      className={`absolute ${
        align === 'left' ? 'left-0' : 'right-0'
      } top-full mt-1.5 z-50 w-72 bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-100`}
    >
      <div className="px-3 py-2 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-slate-700 truncate">{title}</span>
        <button
          type="button"
          onClick={onClose}
          className="p-0.5 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="p-2 border-b border-slate-100">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search user..."
            className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-500"
          />
        </div>
      </div>

      <div className="max-h-56 overflow-y-auto divide-y divide-slate-50">
        {filtered.length === 0 ? (
          <div className="px-3 py-5 text-center text-xs text-slate-400">No matching users</div>
        ) : (
          filtered.map((u) => {
            const checked = selectedIds.includes(u.id);
            const isDisabled = Boolean(disabledUserId && disabledUserId === u.id);
            const primaryRole =
              (u.roleIds[0] && roleNameById.get(u.roleIds[0])) || u.title || 'Member';
            return (
              <button
                key={u.id}
                type="button"
                disabled={isDisabled}
                onClick={() => {
                  onSelectUser(u.id);
                  if (mode === 'single') onClose();
                }}
                className={`w-full text-left px-3 py-2 flex items-center justify-between gap-2 transition-colors ${
                  isDisabled
                    ? 'opacity-50 cursor-not-allowed bg-slate-50'
                    : checked
                    ? 'bg-blue-50/70 hover:bg-blue-50 cursor-pointer'
                    : 'hover:bg-slate-50 cursor-pointer'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-semibold text-slate-900 truncate">{u.name}</p>
                    {isDisabled && (
                      <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 text-[9.5px] font-bold shrink-0">
                        Head
                      </span>
                    )}
                  </div>
                  <p className="text-[10.5px] text-slate-500 truncate">
                    {primaryRole}
                    {u.departmentOrSchool ? ` · ${u.departmentOrSchool}` : ''}
                  </p>
                </div>
                {!isDisabled && (
                  <span
                    className={`w-4 h-4 ${
                      mode === 'single' ? 'rounded-full' : 'rounded'
                    } flex items-center justify-center border shrink-0 transition-colors ${
                      checked
                        ? 'bg-[#1d4ed8] border-[#1d4ed8] text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

export const CycleTeamAllocationDrawer: React.FC<CycleTeamAllocationDrawerProps> = ({
  isOpen,
  onClose,
  cycleId,
  cycleTitle,
  yearRange,
  regime,
  contextLabel = 'Cycle',
  onToast,
}) => {
  const [demoMode, setDemoMode] = useState<InstitutionDemoMode>(() => getStoredInstitutionMode());
  const [users, setUsers] = useState<ManagedUser[]>(() =>
    getStoredUsers(getStoredInstitutionMode()).filter((u) => u.status === 'active')
  );
  const [allocations, setAllocations] = useState<StoredCriteriaAllocations>(() =>
    getStoredCriteriaAllocations(getStoredInstitutionMode())
  );
  const [openPickerKey, setOpenPickerKey] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const m = getStoredInstitutionMode();
    setDemoMode(m);
    setUsers(getStoredUsers(m).filter((u) => u.status === 'active'));
    setAllocations(getStoredCriteriaAllocations(m));
    setOpenPickerKey(null);
  }, [isOpen, cycleId]);

  useEffect(() => {
    const sync = () => {
      const m = getStoredInstitutionMode();
      setDemoMode(m);
      setUsers(getStoredUsers(m).filter((u) => u.status === 'active'));
      setAllocations(getStoredCriteriaAllocations(m));
    };
    window.addEventListener('naac-allocation-updated', sync);
    window.addEventListener('users-roles-updated', sync);
    window.addEventListener('institution-mode-changed', sync);
    return () => {
      window.removeEventListener('naac-allocation-updated', sync);
      window.removeEventListener('users-roles-updated', sync);
      window.removeEventListener('institution-mode-changed', sync);
    };
  }, []);

  const roleNameById = useMemo(() => {
    const map = new Map<string, string>();
    getStoredRoles().forEach((r) => map.set(r.id, r.name));
    return map;
  }, [demoMode]);

  const framework = useMemo(
    () => getActiveNaacFrameworkLists(demoMode, regime, cycleId),
    [demoMode, regime, cycleId]
  );

  if (!isOpen) return null;

  const isBinaryRegime = regime === 'binary_10';
  const isCustom = hasCustomCycleTeam(cycleId, allocations, demoMode);

  const handleSelectHead = (criterionCode: string, userId: string | null) => {
    const updated = setCycleCriterionHead(cycleId, regime, criterionCode, userId, demoMode);
    setAllocations(updated);
  };

  const handleToggleTeamMember = (criterionCode: string, userId: string) => {
    const comm = resolveCriterionCommittee(
      regime,
      criterionCode,
      allocations,
      users,
      demoMode,
      cycleId
    );
    const currentTeamIds = comm.team.map((u) => u.id);
    const nextTeamIds = currentTeamIds.includes(userId)
      ? currentTeamIds.filter((id) => id !== userId)
      : [...currentTeamIds, userId];

    const updated = setCycleCriterionTeam(cycleId, regime, criterionCode, nextTeamIds, demoMode);
    setAllocations(updated);
  };

  const handleResetToStandard = () => {
    const updated = resetCycleTeamToStandard(cycleId, demoMode);
    setAllocations(updated);
    setOpenPickerKey(null);
    onToast?.(`${cycleTitle} reconnected to standard Framework Allocation`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[2px] animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ─── HEADER ─── */}
        <div className="px-6 py-4 border-b border-slate-200 bg-white flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Users className="w-4 h-4 text-blue-600 shrink-0" />
              <h2 className="text-base font-bold text-slate-900">
                Team Allocation — {cycleTitle}
              </h2>
              <span className="text-xs font-medium text-slate-400">({yearRange})</span>
              {isCustom ? (
                <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[10.5px] font-bold">
                  Customized for this {contextLabel}
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[10.5px] font-semibold">
                  Using Standard Team
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Any edits made here apply only to <strong>{cycleTitle}</strong> and will not change your standard Framework Allocation.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isCustom && (
              <button
                type="button"
                onClick={handleResetToStandard}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                title="Discard cycle-specific edits and follow standard Framework Allocation"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Standard</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ─── TABLE COLUMN HEADER ─── */}
        <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 py-2 bg-slate-50 border-b border-slate-200 text-[10.5px] font-bold uppercase tracking-wider text-slate-500 shrink-0">
          <div className="col-span-5">{isBinaryRegime ? 'Attribute' : 'Criterion'}</div>
          <div className="col-span-3">Head</div>
          <div className="col-span-4">Team</div>
        </div>

        {/* ─── SCROLLABLE ROWS ─── */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 pb-48">
          {framework.criteria.map((crit) => {
            const committee = resolveCriterionCommittee(
              regime,
              crit.code,
              allocations,
              users,
              demoMode,
              cycleId
            );
            const headPickerKey = `head::${crit.code}`;
            const teamPickerKey = `team::${crit.code}`;

            return (
              <div
                key={crit.code}
                className="px-6 py-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-start md:items-center hover:bg-slate-50/50 transition-colors"
              >
                {/* Col 1: Criterion / Attribute */}
                <div className="md:col-span-5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200 shrink-0">
                      {crit.code}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900 truncate" title={crit.name}>
                      {crit.name}
                    </span>
                  </div>
                </div>

                {/* Col 2: Head */}
                <div className="md:col-span-3 flex items-center gap-2 flex-wrap">
                  <span className="md:hidden text-[10.5px] font-bold uppercase text-slate-400">
                    Head:
                  </span>
                  <div className="relative">
                    {committee.head ? (
                      <div className="inline-flex items-center gap-1.5 pl-2 pr-1.5 py-1 rounded-full bg-indigo-50 text-indigo-950 border border-indigo-200 text-xs font-bold">
                        <span className="w-4 h-4 rounded-full bg-[#0f2748] text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                          {committee.head.firstName?.[0] || committee.head.name[0]}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenPickerKey(
                              openPickerKey === headPickerKey ? null : headPickerKey
                            );
                          }}
                          className="max-w-[130px] truncate hover:underline cursor-pointer text-left"
                        >
                          {committee.head.name}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectHead(crit.code, null);
                          }}
                          className="p-0.5 text-indigo-500 hover:text-rose-600 hover:bg-white rounded-full cursor-pointer"
                          title="Remove Head"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenPickerKey(openPickerKey === headPickerKey ? null : headPickerKey);
                        }}
                        className="px-2.5 py-1 rounded-lg border border-dashed border-slate-300 bg-white hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 text-slate-500 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Assign Head</span>
                      </button>
                    )}

                    {openPickerKey === headPickerKey && (
                      <DrawerUserPicker
                        users={users}
                        roleNameById={roleNameById}
                        selectedIds={committee.head ? [committee.head.id] : []}
                        mode="single"
                        align="left"
                        onSelectUser={(uid) => handleSelectHead(crit.code, uid)}
                        onClose={() => setOpenPickerKey(null)}
                        title={`Select Head — ${crit.code}`}
                      />
                    )}
                  </div>
                </div>

                {/* Col 3: Team */}
                <div className="md:col-span-4 flex flex-wrap items-center gap-1.5">
                  <span className="md:hidden text-[10.5px] font-bold uppercase text-slate-400">
                    Team:
                  </span>
                  {committee.team.slice(0, 2).map((u) => (
                    <span
                      key={u.id}
                      className="inline-flex items-center gap-1 pl-2 pr-1.5 py-1 rounded-full bg-slate-100 text-slate-800 border border-slate-200 text-xs font-medium"
                    >
                      <span className="max-w-[115px] truncate">{u.name}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleTeamMember(crit.code, u.id);
                        }}
                        className="p-0.5 text-slate-400 hover:text-rose-600 hover:bg-white rounded-full cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  {committee.team.length > 2 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenPickerKey(openPickerKey === teamPickerKey ? null : teamPickerKey);
                      }}
                      title={committee.team
                        .slice(2)
                        .map((u) => u.name)
                        .join(', ')}
                      className="px-2 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-[11px] font-bold cursor-pointer"
                    >
                      +{committee.team.length - 2}
                    </button>
                  )}

                  <div className="relative">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenPickerKey(openPickerKey === teamPickerKey ? null : teamPickerKey);
                      }}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 text-slate-600 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>{committee.team.length > 0 ? 'Add' : 'Add Team'}</span>
                    </button>

                    {openPickerKey === teamPickerKey && (
                      <DrawerUserPicker
                        users={users}
                        roleNameById={roleNameById}
                        selectedIds={committee.team.map((u) => u.id)}
                        disabledUserId={committee.head?.id}
                        mode="multi"
                        align="right"
                        onSelectUser={(uid) => handleToggleTeamMember(crit.code, uid)}
                        onClose={() => setOpenPickerKey(null)}
                        title={`Select Team — ${crit.code}`}
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ─── FOOTER ─── */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
          <span className="text-[11px] text-slate-500">
            {isCustom
              ? `Saved for ${cycleTitle} only`
              : `Synced live with Framework Allocation`}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-[#1d4ed8] hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs cursor-pointer transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
