import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Users,
  Search,
  Check,
  X,
  UserPlus,
  UserCheck,
} from 'lucide-react';
import { getActiveNaacFrameworkLists } from '../../../data/naacFrameworkData';
import {
  getStoredInstitutionMode,
  getActiveInstitutionProfile,
  type InstitutionDemoMode,
} from '../../../data/institutionHierarchyData';
import { getStoredUsers, getStoredRoles, type ManagedUser } from '../../../data/userRoleData';
import {
  getStoredCriteriaAllocations,
  setCriterionHead,
  setCriterionTeam,
  resolveCriterionCommittee,
  type StoredCriteriaAllocations,
  type NaacCycleRegime,
} from '../../../data/naacCriteriaAllocationData';

interface NaacCriteriaAllocationProps {
  onBackToCycles?: () => void;
}

/**
 * Compact searchable user picker popover (supports single-select for Head or multi-select for Team)
 */
const UserPickerPopover: React.FC<{
  users: ManagedUser[];
  roleNameById: Map<string, string>;
  selectedIds: string[];
  disabledUserId?: string | null;
  disabledLabel?: string;
  mode: 'single' | 'multi';
  onSelectUser: (userId: string) => void;
  onClose: () => void;
  title?: string;
  align?: 'left' | 'right';
}> = ({
  users,
  roleNameById,
  selectedIds,
  disabledUserId,
  disabledLabel = 'Head',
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
      } top-full mt-1.5 z-40 w-80 bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-100`}
    >
      <div className="px-3 py-2 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-slate-700 truncate">
          {title || 'Select User'}
        </span>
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
            placeholder="Search by name, role, department..."
            className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-500"
          />
        </div>
      </div>

      <div className="max-h-60 overflow-y-auto divide-y divide-slate-50">
        {filtered.length === 0 ? (
          <div className="px-3 py-6 text-center text-xs text-slate-400">
            No matching users in Manage Users
          </div>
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
                className={`w-full text-left px-3 py-2 flex items-center justify-between gap-2.5 transition-colors ${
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
                        {disabledLabel}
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

export const NaacCriteriaAllocation: React.FC<NaacCriteriaAllocationProps> = () => {
  const [demoMode, setDemoMode] = useState<InstitutionDemoMode>(() => getStoredInstitutionMode());
  const [users, setUsers] = useState<ManagedUser[]>(() =>
    getStoredUsers(getStoredInstitutionMode()).filter((u) => u.status === 'active')
  );
  const [allocations, setAllocations] = useState<StoredCriteriaAllocations>(() =>
    getStoredCriteriaAllocations(getStoredInstitutionMode())
  );

  const [activeRegime, setActiveRegime] = useState<NaacCycleRegime>('raf_7');
  const [searchQuery, setSearchQuery] = useState('');
  const [openPickerKey, setOpenPickerKey] = useState<string | null>(null);

  useEffect(() => {
    const syncAll = () => {
      const m = getStoredInstitutionMode();
      setDemoMode(m);
      setUsers(getStoredUsers(m).filter((u) => u.status === 'active'));
      setAllocations(getStoredCriteriaAllocations(m));
    };
    window.addEventListener('institution-mode-changed', syncAll);
    window.addEventListener('users-roles-updated', syncAll);
    window.addEventListener('naac-allocation-updated', syncAll);
    window.addEventListener('storage', syncAll);
    return () => {
      window.removeEventListener('institution-mode-changed', syncAll);
      window.removeEventListener('users-roles-updated', syncAll);
      window.removeEventListener('naac-allocation-updated', syncAll);
      window.removeEventListener('storage', syncAll);
    };
  }, []);

  const roleNameById = useMemo(() => {
    const map = new Map<string, string>();
    getStoredRoles().forEach((r) => map.set(r.id, r.name));
    return map;
  }, [demoMode]);

  const isBinaryRegime = activeRegime === 'binary_10';

  const framework = useMemo(
    () => getActiveNaacFrameworkLists(demoMode, activeRegime),
    [demoMode, activeRegime]
  );

  const activeProfile = getActiveInstitutionProfile();

  const stats = useMemo(() => {
    const memberIds = new Set<string>();
    let headsAssigned = 0;

    framework.criteria.forEach((c) => {
      const comm = resolveCriterionCommittee(activeRegime, c.code, allocations, users, demoMode);
      if (comm.head) headsAssigned += 1;
      comm.allUserIds.forEach((id) => memberIds.add(id));
    });

    return {
      headsAssigned,
      totalCriteria: framework.criteria.length,
      uniqueUsers: memberIds.size,
    };
  }, [framework, activeRegime, allocations, users, demoMode]);

  const handleSelectHead = (criterionCode: string, userId: string | null) => {
    const updated = setCriterionHead(activeRegime, criterionCode, userId, demoMode);
    setAllocations(updated);
  };

  const handleToggleTeamMember = (criterionCode: string, userId: string) => {
    const comm = resolveCriterionCommittee(activeRegime, criterionCode, allocations, users, demoMode);
    const currentTeamIds = comm.team.map((u) => u.id);
    const nextTeamIds = currentTeamIds.includes(userId)
      ? currentTeamIds.filter((id) => id !== userId)
      : [...currentTeamIds, userId];

    const updated = setCriterionTeam(activeRegime, criterionCode, nextTeamIds, demoMode);
    setAllocations(updated);
  };

  const filteredCriteria = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return framework.criteria;
    return framework.criteria.filter((c) => {
      const comm = resolveCriterionCommittee(activeRegime, c.code, allocations, users, demoMode);
      return (
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        comm.allUsers.some((u) => u.name.toLowerCase().includes(q))
      );
    });
  }, [framework, searchQuery, activeRegime, allocations, users, demoMode]);

  return (
    <div className="space-y-5">
      {/* ─── PAGE HEADER ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-slate-900">Framework Allocation</h1>
          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-semibold">
            {activeProfile.name}
          </span>
        </div>

        {/* Framework Dropdown */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs font-semibold text-slate-500">Framework:</span>
          <select
            value={activeRegime}
            onChange={(e) => {
              setActiveRegime(e.target.value as NaacCycleRegime);
              setOpenPickerKey(null);
            }}
            className="px-3 py-1.5 text-xs font-bold text-slate-900 bg-white border border-slate-200 rounded-xl shadow-2xs outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="raf_7">RAF · 7 Criteria</option>
            <option value="binary_10">Binary · 10 Attributes</option>
          </select>
        </div>
      </div>

      {/* ─── MAIN ALLOCATION CARD ─── */}
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-2xs overflow-visible">
        {/* Toolbar: Search + Quick Stats */}
        <div className="px-4 py-3 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50 rounded-t-2xl">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${isBinaryRegime ? 'attribute' : 'criterion'}, head, or team member...`}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
              {stats.headsAssigned} / {stats.totalCriteria}{' '}
              {isBinaryRegime ? 'Attributes' : 'Criteria'} with Head
            </span>
            <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-bold inline-flex items-center gap-1">
              <Users className="w-3 h-3" />
              {stats.uniqueUsers} {stats.uniqueUsers === 1 ? 'Member' : 'Members'}
            </span>
          </div>
        </div>

        {/* Column Header (Desktop) */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-4 py-2 bg-slate-50/80 border-b border-slate-200/80 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
          <div className="col-span-5">{isBinaryRegime ? 'Attribute' : 'Criterion'}</div>
          <div className="col-span-3">Head</div>
          <div className="col-span-4">Team</div>
        </div>

        {/* Criteria / Attributes Rows */}
        <div className="divide-y divide-slate-200/80">
          {filteredCriteria.map((crit) => {
            const committee = resolveCriterionCommittee(
              activeRegime,
              crit.code,
              allocations,
              users,
              demoMode
            );
            const metricsCount = framework.metrics.filter(
              (m) => !m.isLegacy && m.criterionCode.toLowerCase() === crit.code.toLowerCase()
            ).length;

            const headPickerKey = `head::${crit.code}`;
            const teamPickerKey = `team::${crit.code}`;

            return (
              <div
                key={crit.code}
                className="px-4 py-3.5 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-start lg:items-center bg-white hover:bg-slate-50/50 transition-colors last:rounded-b-2xl"
              >
                {/* Col 1: Criterion / Attribute Info */}
                <div className="lg:col-span-5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200 shrink-0">
                      {crit.code}
                    </span>
                    <span className="text-sm font-bold text-slate-900 truncate">
                      {crit.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                    {crit.weightage > 0 && <span>{crit.weightage} pts</span>}
                    {crit.weightage > 0 && <span>•</span>}
                    <span>{metricsCount} Metrics</span>
                  </div>
                </div>

                {/* Col 2: Head (Single Lead) */}
                <div className="lg:col-span-3 flex items-center gap-2 flex-wrap">
                  <span className="lg:hidden text-[10.5px] font-bold uppercase tracking-wider text-slate-400 mr-1">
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
                          className="max-w-[150px] truncate hover:underline cursor-pointer text-left"
                          title={`Change Head (${committee.head.name})`}
                        >
                          {committee.head.name}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectHead(crit.code, null);
                          }}
                          className="p-0.5 text-indigo-500 hover:text-rose-600 hover:bg-white rounded-full cursor-pointer transition-colors"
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
                          setOpenPickerKey(
                            openPickerKey === headPickerKey ? null : headPickerKey
                          );
                        }}
                        className="px-2.5 py-1 rounded-lg border border-dashed border-slate-300 bg-white hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 text-slate-500 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Assign Head</span>
                      </button>
                    )}

                    {openPickerKey === headPickerKey && (
                      <UserPickerPopover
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

                {/* Col 3: Team (Multiple Supporting Members) */}
                <div className="lg:col-span-4 flex flex-wrap items-center gap-1.5">
                  <span className="lg:hidden text-[10.5px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                    Team:
                  </span>
                  {committee.team.slice(0, 2).map((u) => (
                    <span
                      key={u.id}
                      className="inline-flex items-center gap-1.5 pl-2 pr-1.5 py-1 rounded-full bg-slate-100 text-slate-800 border border-slate-200 text-xs font-medium"
                    >
                      <span className="max-w-[130px] truncate">{u.name}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleTeamMember(crit.code, u.id);
                        }}
                        className="p-0.5 text-slate-400 hover:text-rose-600 hover:bg-white rounded-full cursor-pointer transition-colors"
                        title={`Remove ${u.name} from Team`}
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
                      className="px-2 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-[11px] font-bold cursor-pointer transition-colors"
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
                      className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 text-slate-600 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>{committee.team.length > 0 ? 'Add' : 'Add Team'}</span>
                    </button>

                    {openPickerKey === teamPickerKey && (
                      <UserPickerPopover
                        users={users}
                        roleNameById={roleNameById}
                        selectedIds={committee.team.map((u) => u.id)}
                        disabledUserId={committee.head?.id}
                        disabledLabel="Head"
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
      </div>
    </div>
  );
};
