import { getStoredInstitutionMode, type InstitutionDemoMode } from './institutionHierarchyData';
import { getStoredUsers, type ManagedUser } from './userRoleData';
import { getActiveNaacFrameworkLists } from './naacFrameworkData';

export type NaacCycleRegime = 'raf_7' | 'binary_10';

export interface CriterionCommitteeAssignment {
  headUserId: string | null;
  teamUserIds: string[];
}

export interface CriteriaAllocationMap {
  /** criterionCode (e.g. "Criterion 1" or "Attribute 1") -> Head + Team */
  committees: Record<string, CriterionCommitteeAssignment>;
  /** Legacy support for earlier stored criterionOwners */
  criterionOwners?: Record<string, string[]>;
  /** metricCode (e.g. "1.1.1") -> ManagedUser.id[] (optional metric-specific assignment) */
  metricOwners: Record<string, string[]>;
}

export interface StoredCriteriaAllocations {
  defaults: {
    raf_7: CriteriaAllocationMap;
    binary_10: CriteriaAllocationMap;
  };
  cycleOverrides: Record<string, CriteriaAllocationMap>;
}

const STORAGE_PREFIX = 'naac_criteria_allocations_v2_';

const getStorageKey = (mode?: InstitutionDemoMode): string =>
  `${STORAGE_PREFIX}${mode || getStoredInstitutionMode()}`;

const dispatchSync = () => {
  window.dispatchEvent(new Event('naac-allocation-updated'));
  window.dispatchEvent(new Event('storage'));
};

/**
 * Build sensible default Head + Team assignments from the active institution's Manage Users list
 */
export const buildSeedAllocationForRegime = (
  mode: InstitutionDemoMode,
  regime: NaacCycleRegime
): CriteriaAllocationMap => {
  const activeUsers = getStoredUsers(mode).filter((u) => u.status === 'active');
  const fw = getActiveNaacFrameworkLists(mode, regime);
  const committees: Record<string, CriterionCommitteeAssignment> = {};

  if (activeUsers.length === 0) {
    fw.criteria.forEach((c) => {
      committees[c.code] = { headUserId: null, teamUserIds: [] };
    });
    return { committees, metricOwners: {} };
  }

  const preferredPool = activeUsers.filter(
    (u) =>
      !u.roleIds.includes('cms_admin') &&
      !u.roleIds.includes('principal') &&
      !u.roleIds.includes('vice_chancellor')
  );
  const pool = preferredPool.length > 0 ? preferredPool : activeUsers;

  fw.criteria.forEach((c, idx) => {
    const head = pool[idx % pool.length];
    const teamIds: string[] = [];
    if (pool.length > 1) {
      const m1 = pool[(idx + 1) % pool.length];
      if (m1 && m1.id !== head.id) teamIds.push(m1.id);
    }
    if (pool.length > 2) {
      const m2 = pool[(idx + 2) % pool.length];
      if (m2 && m2.id !== head.id && !teamIds.includes(m2.id)) teamIds.push(m2.id);
    }
    committees[c.code] = {
      headUserId: head ? head.id : null,
      teamUserIds: teamIds,
    };
  });

  return {
    committees,
    metricOwners: {},
  };
};

const normalizeAllocationMap = (
  rawMap: Partial<CriteriaAllocationMap> | undefined,
  mode: InstitutionDemoMode,
  regime: NaacCycleRegime
): CriteriaAllocationMap => {
  if (!rawMap) return buildSeedAllocationForRegime(mode, regime);

  const committees: Record<string, CriterionCommitteeAssignment> = {
    ...(rawMap.committees || {}),
  };

  // Migrate legacy criterionOwners if committees was not populated
  if (Object.keys(committees).length === 0 && rawMap.criterionOwners) {
    Object.entries(rawMap.criterionOwners).forEach(([code, ids]) => {
      const unique = Array.from(new Set(ids || []));
      committees[code] = {
        headUserId: unique[0] || null,
        teamUserIds: unique.slice(1),
      };
    });
  }

  return {
    committees,
    metricOwners: rawMap.metricOwners || {},
  };
};

export const getStoredCriteriaAllocations = (
  mode?: InstitutionDemoMode
): StoredCriteriaAllocations => {
  const activeMode = mode || getStoredInstitutionMode();
  const key = getStorageKey(activeMode);

  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredCriteriaAllocations>;
      if (parsed && parsed.defaults) {
        return {
          defaults: {
            raf_7: normalizeAllocationMap(parsed.defaults.raf_7, activeMode, 'raf_7'),
            binary_10: normalizeAllocationMap(parsed.defaults.binary_10, activeMode, 'binary_10'),
          },
          cycleOverrides: parsed.cycleOverrides || {},
        };
      }
    }
  } catch {
    // fallback to seed
  }

  const seeded: StoredCriteriaAllocations = {
    defaults: {
      raf_7: buildSeedAllocationForRegime(activeMode, 'raf_7'),
      binary_10: buildSeedAllocationForRegime(activeMode, 'binary_10'),
    },
    cycleOverrides: {},
  };

  try {
    localStorage.setItem(key, JSON.stringify(seeded));
  } catch {
    // ignore storage quota errors
  }
  return seeded;
};

export const saveCriteriaAllocations = (
  data: StoredCriteriaAllocations,
  mode?: InstitutionDemoMode
): void => {
  const key = getStorageKey(mode);
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn('Could not save criteria allocations to localStorage', err);
  }
  dispatchSync();
};

/**
 * Set (or clear) the Head for a Criterion / Attribute.
 * Automatically removes the chosen user from teamUserIds if they were previously in the team.
 */
export const setCriterionHead = (
  regime: NaacCycleRegime,
  criterionCode: string,
  headUserId: string | null,
  mode?: InstitutionDemoMode
): StoredCriteriaAllocations => {
  const current = getStoredCriteriaAllocations(mode);
  const existing = current.defaults[regime].committees[criterionCode] || {
    headUserId: null,
    teamUserIds: [],
  };
  const nextTeam = headUserId
    ? existing.teamUserIds.filter((id) => id !== headUserId)
    : existing.teamUserIds;

  current.defaults[regime] = {
    ...current.defaults[regime],
    committees: {
      ...current.defaults[regime].committees,
      [criterionCode]: {
        headUserId,
        teamUserIds: nextTeam,
      },
    },
  };

  saveCriteriaAllocations(current, mode);
  return current;
};

/**
 * Set Team member user IDs for a Criterion / Attribute (automatically excludes current Head).
 */
export const setCriterionTeam = (
  regime: NaacCycleRegime,
  criterionCode: string,
  teamUserIds: string[],
  mode?: InstitutionDemoMode
): StoredCriteriaAllocations => {
  const current = getStoredCriteriaAllocations(mode);
  const existing = current.defaults[regime].committees[criterionCode] || {
    headUserId: null,
    teamUserIds: [],
  };
  const filteredTeam = Array.from(new Set(teamUserIds)).filter(
    (id) => id !== existing.headUserId
  );

  current.defaults[regime] = {
    ...current.defaults[regime],
    committees: {
      ...current.defaults[regime].committees,
      [criterionCode]: {
        headUserId: existing.headUserId,
        teamUserIds: filteredTeam,
      },
    },
  };

  saveCriteriaAllocations(current, mode);
  return current;
};

/**
 * Set or clear a Metric-level user assignment.
 * Pass `null` to clear so the metric follows its parent Criterion's Head & Team.
 */
export const setMetricOwners = (
  _scope: 'default' | string,
  regime: NaacCycleRegime,
  metricCode: string,
  userIds: string[] | null,
  mode?: InstitutionDemoMode
): StoredCriteriaAllocations => {
  const current = getStoredCriteriaAllocations(mode);
  const nextMetricOwners = { ...current.defaults[regime].metricOwners };
  if (userIds === null) {
    delete nextMetricOwners[metricCode];
  } else {
    nextMetricOwners[metricCode] = Array.from(new Set(userIds));
  }
  current.defaults[regime] = {
    ...current.defaults[regime],
    metricOwners: nextMetricOwners,
  };
  saveCriteriaAllocations(current, mode);
  return current;
};

/**
 * Check whether a specific SSR Cycle or AQAR year has its own customized team
 */
export const hasCustomCycleTeam = (
  cycleId: string | undefined,
  allocations?: StoredCriteriaAllocations,
  mode?: InstitutionDemoMode
): boolean => {
  if (!cycleId) return false;
  const store = allocations || getStoredCriteriaAllocations(mode);
  return Boolean(store.cycleOverrides[cycleId]);
};

const ensureCycleClone = (
  store: StoredCriteriaAllocations,
  cycleId: string,
  regime: NaacCycleRegime
): CriteriaAllocationMap => {
  if (!store.cycleOverrides[cycleId]) {
    const base = store.defaults[regime]?.committees || {};
    const clonedCommittees: Record<string, CriterionCommitteeAssignment> = {};
    Object.entries(base).forEach(([code, entry]) => {
      clonedCommittees[code] = {
        headUserId: entry.headUserId,
        teamUserIds: [...(entry.teamUserIds || [])],
      };
    });
    store.cycleOverrides[cycleId] = {
      committees: clonedCommittees,
      metricOwners: {},
    };
  }
  return store.cycleOverrides[cycleId];
};

/**
 * Copy-on-write: Customize the Head for a Criterion/Attribute strictly for ONE Cycle or AQAR year
 */
export const setCycleCriterionHead = (
  cycleId: string,
  regime: NaacCycleRegime,
  criterionCode: string,
  headUserId: string | null,
  mode?: InstitutionDemoMode
): StoredCriteriaAllocations => {
  const current = getStoredCriteriaAllocations(mode);
  const cycleMap = ensureCycleClone(current, cycleId, regime);
  const existing = cycleMap.committees[criterionCode] || {
    headUserId: null,
    teamUserIds: [],
  };
  const nextTeam = headUserId
    ? existing.teamUserIds.filter((id) => id !== headUserId)
    : existing.teamUserIds;

  cycleMap.committees[criterionCode] = {
    headUserId,
    teamUserIds: nextTeam,
  };

  saveCriteriaAllocations(current, mode);
  return current;
};

/**
 * Copy-on-write: Customize the Team for a Criterion/Attribute strictly for ONE Cycle or AQAR year
 */
export const setCycleCriterionTeam = (
  cycleId: string,
  regime: NaacCycleRegime,
  criterionCode: string,
  teamUserIds: string[],
  mode?: InstitutionDemoMode
): StoredCriteriaAllocations => {
  const current = getStoredCriteriaAllocations(mode);
  const cycleMap = ensureCycleClone(current, cycleId, regime);
  const existing = cycleMap.committees[criterionCode] || {
    headUserId: null,
    teamUserIds: [],
  };
  const filteredTeam = Array.from(new Set(teamUserIds)).filter(
    (id) => id !== existing.headUserId
  );

  cycleMap.committees[criterionCode] = {
    headUserId: existing.headUserId,
    teamUserIds: filteredTeam,
  };

  saveCriteriaAllocations(current, mode);
  return current;
};

/**
 * Reconnect a specific Cycle or AQAR year back to the live Standard Team from Framework Allocation
 */
export const resetCycleTeamToStandard = (
  cycleId: string,
  mode?: InstitutionDemoMode
): StoredCriteriaAllocations => {
  const current = getStoredCriteriaAllocations(mode);
  if (current.cycleOverrides[cycleId]) {
    delete current.cycleOverrides[cycleId];
    saveCriteriaAllocations(current, mode);
  }
  return current;
};

export interface ResolvedCommittee {
  head: ManagedUser | null;
  team: ManagedUser[];
  allUsers: ManagedUser[];
  allUserIds: string[];
  isCustomForCycle: boolean;
}

/**
 * Resolve Head and Team members for a Criterion / Attribute.
 * If cycleId is provided and customized, reads that cycle's team; otherwise live from Framework Allocation.
 */
export const resolveCriterionCommittee = (
  regime: NaacCycleRegime,
  criterionCode: string,
  allocations?: StoredCriteriaAllocations,
  allUsers?: ManagedUser[],
  mode?: InstitutionDemoMode,
  cycleId?: string
): ResolvedCommittee => {
  const activeMode = mode || getStoredInstitutionMode();
  const store = allocations || getStoredCriteriaAllocations(activeMode);
  const usersList = allUsers || getStoredUsers(activeMode).filter((u) => u.status === 'active');
  const userById = new Map(usersList.map((u) => [u.id, u]));

  const customCycleMap = cycleId ? store.cycleOverrides[cycleId] : undefined;
  const isCustomForCycle = Boolean(customCycleMap);
  const entry = isCustomForCycle
    ? customCycleMap?.committees?.[criterionCode] ??
      store.defaults[regime]?.committees?.[criterionCode]
    : store.defaults[regime]?.committees?.[criterionCode];

  const head = entry?.headUserId ? userById.get(entry.headUserId) || null : null;
  const team = (entry?.teamUserIds || [])
    .filter((id) => id !== head?.id)
    .map((id) => userById.get(id))
    .filter((u): u is ManagedUser => Boolean(u));

  const combined = [...(head ? [head] : []), ...team];
  return {
    head,
    team,
    allUsers: combined,
    allUserIds: combined.map((u) => u.id),
    isCustomForCycle,
  };
};

export interface ResolvedOwnership {
  userIds: string[];
  users: ManagedUser[];
  head: ManagedUser | null;
  team: ManagedUser[];
  isCycleOverride: boolean;
  isMetricOverride: boolean;
}

/**
 * Resolve effective owners (Head + Team) for a Criterion / Attribute
 */
export const resolveCriterionOwners = (
  cycleId: string | undefined,
  regime: NaacCycleRegime,
  criterionCode: string,
  allocations?: StoredCriteriaAllocations,
  allUsers?: ManagedUser[],
  mode?: InstitutionDemoMode
): ResolvedOwnership => {
  const committee = resolveCriterionCommittee(
    regime,
    criterionCode,
    allocations,
    allUsers,
    mode,
    cycleId
  );
  return {
    userIds: committee.allUserIds,
    users: committee.allUsers,
    head: committee.head,
    team: committee.team,
    isCycleOverride: committee.isCustomForCycle,
    isMetricOverride: false,
  };
};

/**
 * Resolve effective owners for a specific Metric (always inherits parent Criterion's Head + Team)
 */
export const resolveMetricOwners = (
  cycleId: string | undefined,
  regime: NaacCycleRegime,
  criterionCode: string,
  _metricCode: string,
  allocations?: StoredCriteriaAllocations,
  allUsers?: ManagedUser[],
  mode?: InstitutionDemoMode
): ResolvedOwnership => {
  return resolveCriterionOwners(cycleId, regime, criterionCode, allocations, allUsers, mode);
};
