import React, { useState, useEffect, useMemo } from 'react';
import {
  Home,
  Plus,
  Trash2,
  CheckCircle2,
  Save,
  ChevronDown,
  ArrowDown,
  X,
  Edit3,
  Check,
  Layers,
  Info,
  FileText
} from 'lucide-react';
import {
  ApprovalWorkflowConfig,
  ApprovalStage,
  ApprovalModuleType,
  getDynamicRolesForTrack,
  getDynamicUsersForRole,
  getAllStoredWorkflows,
  saveWorkflowToList,
  toggleWorkflowEnabled,
  deleteWorkflowFromList,
  createInitialSingleStepWorkflow,
} from '../../../data/approvalWorkflowData';
import {
  InstitutionDemoMode,
  getStoredInstitutionMode,
  getActiveInstitutionProfile,
} from '../../../data/institutionHierarchyData';
import { InstitutionLogoBadge } from '../../common/InstitutionLogoBadge';
import { RowActionButtons, DeleteActionButton } from '../../common/RowActionButtons';

// Approver Flow Module - Multi-Tier Reviewer Chains & Workflow Management
export const ApprovalFlowModule: React.FC = () => {
  // Active institution demo mode driven exclusively by the right-side Demo Settings drawer
  const [demoMode, setDemoMode] = useState<InstitutionDemoMode>(() => getStoredInstitutionMode());
  const activeProfile = useMemo(() => getActiveInstitutionProfile(), [demoMode]);
  const isUniversity3Tier = demoMode === 'multi_college_university';
  const isEducationalInstitute = demoMode === 'educational_institute';

  // Master list of workflows
  const [workflows, setWorkflows] = useState<ApprovalWorkflowConfig[]>(() => getAllStoredWorkflows());

  // Drawer Open/Close State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Active workflow being created or edited in the drawer
  const [drawerConfig, setDrawerConfig] = useState<ApprovalWorkflowConfig>(() =>
    createInitialSingleStepWorkflow('naac', getStoredInstitutionMode(), 'all')
  );

  // Active step ID whose user multi-select dropdown is open
  const [openUserDropdownStageId, setOpenUserDropdownStageId] = useState<string | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [rolesSyncTick, setRolesSyncTick] = useState(0);

  // Refresh workflows on mount and listen to custom events (including right-drawer demo switches)
  useEffect(() => {
    setWorkflows(getAllStoredWorkflows());

    const handleSync = () => {
      setWorkflows(getAllStoredWorkflows());
    };

    const handleModeSync = () => {
      setDemoMode(getStoredInstitutionMode());
      setWorkflows(getAllStoredWorkflows());
      setIsDrawerOpen(false);
    };

    const handleUsersRolesSync = () => {
      setRolesSyncTick((t) => t + 1);
    };

    window.addEventListener('approval-workflow-changed', handleSync);
    window.addEventListener('institution-mode-changed', handleModeSync);
    window.addEventListener('users-roles-updated', handleUsersRolesSync);
    window.addEventListener('storage', handleSync);
    window.addEventListener('storage', handleUsersRolesSync);

    return () => {
      window.removeEventListener('approval-workflow-changed', handleSync);
      window.removeEventListener('institution-mode-changed', handleModeSync);
      window.removeEventListener('users-roles-updated', handleUsersRolesSync);
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('storage', handleUsersRolesSync);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Master list of available approval modules (NAAC is per-college, not society-level in Educational Institute)
  const APPROVAL_MODULE_OPTIONS: { id: ApprovalModuleType; name: string }[] = useMemo(() => {
    const base: { id: ApprovalModuleType; name: string }[] = [
      { id: 'naac', name: 'NAAC: SSR' },
      { id: 'naac_aqar', name: 'NAAC: AQAR' },
      { id: 'departments', name: 'Departments' },
      { id: 'faculty', name: 'Faculty' },
      { id: 'news_notices', name: 'News & Notices' },
      { id: 'research', name: 'Research' },
      { id: 'testimonials', name: 'Testimonials' },
    ];
    return isEducationalInstitute
      ? base.filter((m) => m.id !== 'naac' && m.id !== 'naac_aqar')
      : base;
  }, [isEducationalInstitute]);

  // Scope options adapt automatically to active demo mode
  const availableScopes = useMemo(() => {
    if (isUniversity3Tier) {
      return [
        { id: 'all', name: `All ${activeProfile.schools.length} Constituent Colleges (Default Policy)` },
        ...activeProfile.schools.map((s) => ({
          id: s.id,
          name: s.name,
        })),
      ];
    }
    if (isEducationalInstitute) {
      return [
        { id: 'all', name: `${activeProfile.shortName} (Central Trust)` },
        ...(activeProfile.societyUnits || []).map((u) => ({
          id: u.id,
          name: u.name,
        })),
      ];
    }
    return [
      { id: 'all', name: `${activeProfile.shortName} (All ${activeProfile.departments.length} Departments)` },
      ...activeProfile.departments.map((d) => ({
        id: d.id,
        name: d.name,
      })),
    ];
  }, [activeProfile, isUniversity3Tier, isEducationalInstitute]);

  // Filtered workflows strictly for the active institution demo mode
  const filteredWorkflows = useMemo(() => {
    return workflows.filter((w) => {
      if (w.institutionMode !== demoMode) return false;
      if (isEducationalInstitute && (w.moduleId === 'naac' || w.moduleId === 'naac_aqar')) return false;
      return true;
    });
  }, [workflows, demoMode, isEducationalInstitute]);

  // Open Drawer for Create
  const handleOpenCreateDrawer = () => {
    const defaultScope = availableScopes[0];
    const defaultModule: ApprovalModuleType = isEducationalInstitute ? 'news_notices' : 'naac';
    const fresh = createInitialSingleStepWorkflow(
      defaultModule,
      demoMode,
      defaultScope?.id || 'all',
      defaultScope?.name || 'All Departments (Default Policy)'
    );
    fresh.moduleName = isEducationalInstitute ? 'News & Notices' : 'NAAC: SSR';
    setDrawerConfig(fresh);
    setIsDirty(false);
    setIsDrawerOpen(true);
  };

  // Open Drawer for Edit
  const handleOpenEditDrawer = (wf: ApprovalWorkflowConfig) => {
    setDrawerConfig({ ...wf, institutionMode: demoMode });
    setIsDirty(false);
    setIsDrawerOpen(true);
  };

  // Close Drawer
  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setIsDirty(false);
  };

  // Toggle Workflow Active / Inactive
  const handleToggleWorkflowStatus = (e: React.MouseEvent, wf: ApprovalWorkflowConfig) => {
    e.stopPropagation();
    const nextEnabled = wf.isEnabled === false ? true : false;
    const updated = toggleWorkflowEnabled(wf.id || '', nextEnabled);
    setWorkflows(updated);
    showToast(
      nextEnabled
        ? `"${wf.workflowTitle || wf.scopeTargetName}" is now Active.`
        : `"${wf.workflowTitle || wf.scopeTargetName}" set to Inactive (submissions will publish directly).`
    );
  };

  // Delete Workflow
  const handleDeleteWorkflow = (e: React.MouseEvent, id: string, name: string) => {
    e.stopPropagation();
    if (confirm(`Are you sure you want to delete the approval workflow for "${name}"?`)) {
      const updated = deleteWorkflowFromList(id);
      setWorkflows(updated);
      showToast(`Deleted approval workflow for "${name}".`);
    }
  };

  // Handle Module Change in Drawer
  const handleModuleChange = (newModuleId: ApprovalModuleType) => {
    const matched = APPROVAL_MODULE_OPTIONS.find((m) => m.id === newModuleId);
    setDrawerConfig((prev) => ({
      ...prev,
      moduleId: newModuleId,
      moduleName: matched ? matched.name : 'NAAC: SSR',
    }));
    setIsDirty(true);
  };

  // Handle Scope (College or Department) Change in Drawer
  const handleScopeChange = (newScopeId: string) => {
    const matched = availableScopes.find((c) => c.id === newScopeId);
    setDrawerConfig((prev) => ({
      ...prev,
      scopeTargetId: newScopeId,
      scopeTargetName: matched ? matched.name : newScopeId,
    }));
    setIsDirty(true);
  };

  // Roles available for active demo mode (live synced with Manage Users)
  const availableRoles = useMemo(() => {
    return getDynamicRolesForTrack(demoMode);
  }, [demoMode, rolesSyncTick]);

  // Handle Step Role Change (select all role holders by default when flow covers All Colleges/Departments)
  const handleRoleChange = (stageId: string, newRoleId: string) => {
    setDrawerConfig((prev) => {
      const selectAllByDefault = prev.scopeTargetId === 'all';
      const updatedStages = prev.stages.map((stage) => {
        if (stage.id !== stageId) return stage;

        const roleObj = availableRoles.find((r) => r.id === newRoleId);
        const usersForRole = getDynamicUsersForRole(newRoleId);
        const pickedUsers = selectAllByDefault ? usersForRole : usersForRole.slice(0, 1);
        const pickedIds = pickedUsers.map((u) => u.id);
        const pickedNames = pickedUsers.map((u) => u.name);

        return {
          ...stage,
          roleId: newRoleId,
          roleLabel: roleObj ? roleObj.label : 'Approver Role',
          userId: pickedIds[0] || '',
          personName: pickedNames.join(', ') || (roleObj ? roleObj.defaultPersonName : 'Designated Person'),
          userIds: pickedIds,
          personNames: pickedNames,
          multiApproverRule: 'any_one' as const,
          isCustomRole: false,
        };
      });

      return { ...prev, stages: updatedStages };
    });
    setIsDirty(true);
  };

  // Toggle user selection in multi-select (always pruned against valid usersForRole)
  const handleToggleUserInStage = (stageId: string, userId: string) => {
    setDrawerConfig((prev) => {
      const updatedStages = prev.stages.map((stage) => {
        if (stage.id !== stageId) return stage;

        const usersForRole = getDynamicUsersForRole(stage.roleId);
        const validRoleIdSet = new Set(usersForRole.map((u) => u.id));
        const rawSelected: string[] = (stage.userIds && stage.userIds.length > 0)
          ? stage.userIds
          : stage.userId ? [stage.userId] : [];
        const currentSelected = rawSelected.filter((id) => validRoleIdSet.has(id));
        const effectiveSelected =
          currentSelected.length > 0
            ? currentSelected
            : prev.scopeTargetId === 'all'
            ? usersForRole.map((u) => u.id)
            : usersForRole[0]
            ? [usersForRole[0].id]
            : [];

        let newSelected: string[];
        if (effectiveSelected.includes(userId)) {
          if (effectiveSelected.length <= 1) {
            return stage;
          }
          newSelected = effectiveSelected.filter((id) => id !== userId);
        } else {
          newSelected = [...effectiveSelected, userId];
        }

        const matchedUsers = usersForRole.filter((u) => newSelected.includes(u.id));
        const matchedNames = matchedUsers.map((u) => u.name);

        return {
          ...stage,
          userIds: matchedUsers.map((u) => u.id),
          personNames: matchedNames,
          userId: matchedUsers[0]?.id || '',
          personName: matchedNames.join(', '),
          multiApproverRule: 'any_one' as const,
        };
      });

      return { ...prev, stages: updatedStages };
    });
    setIsDirty(true);
  };

  // Select all users in stage
  const handleSelectAllUsersInStage = (stageId: string) => {
    setDrawerConfig((prev) => {
      const updatedStages = prev.stages.map((stage) => {
        if (stage.id !== stageId) return stage;

        const usersForRole = getDynamicUsersForRole(stage.roleId);
        const allIds = usersForRole.map((u) => u.id);
        const allNames = usersForRole.map((u) => u.name);

        return {
          ...stage,
          userIds: allIds,
          personNames: allNames,
          userId: allIds[0] || '',
          personName: allNames.join(', '),
          multiApproverRule: 'any_one' as const,
        };
      });

      return { ...prev, stages: updatedStages };
    });
    setIsDirty(true);
  };

  // Add Step: "then it should be approved by..."
  const handleAddNextStep = () => {
    const nextStepNum = drawerConfig.stages.length + 1;
    const defaultRole = availableRoles[Math.min(nextStepNum - 1, Math.max(0, availableRoles.length - 1))] || availableRoles[0];
    const usersForRole = defaultRole ? getDynamicUsersForRole(defaultRole.id) : [];
    const pickedUsers = drawerConfig.scopeTargetId === 'all' ? usersForRole : usersForRole.slice(0, 1);
    const pickedIds = pickedUsers.map((u) => u.id);
    const pickedNames = pickedUsers.map((u) => u.name);

    const newStage: ApprovalStage = {
      id: `stage-${Date.now()}-${nextStepNum}`,
      stepNumber: nextStepNum,
      title: `Step ${nextStepNum} Approval`,
      roleId: defaultRole.id,
      roleLabel: defaultRole.label,
      userId: pickedIds[0] || '',
      personName: pickedNames.join(', ') || defaultRole.defaultPersonName,
      userIds: pickedIds,
      personNames: pickedNames,
      multiApproverRule: 'any_one',
      isCustomRole: false,
      actionRequired: 'final_verify_lock',
      allowRejectionNotes: true,
      canEditEvidence: false,
      autoNotifyNext: true,
      slaDays: 2,
    };

    const newStages: ApprovalStage[] = [...drawerConfig.stages, newStage].map((s, idx) => ({
      ...s,
      stepNumber: idx + 1,
      actionRequired: (idx === drawerConfig.stages.length ? 'final_verify_lock' : 'review_endorse') as 'review_endorse' | 'final_verify_lock',
    }));

    setDrawerConfig((prev) => ({
      ...prev,
      stages: newStages,
    }));
    setIsDirty(true);
  };

  // Remove Step
  const handleRemoveStep = (stageId: string) => {
    const filtered: ApprovalStage[] = drawerConfig.stages
      .filter((s) => s.id !== stageId)
      .map((s, idx, arr) => ({
        ...s,
        stepNumber: idx + 1,
        title: `Step ${idx + 1} Approval`,
        actionRequired: (idx === arr.length - 1 ? 'final_verify_lock' : 'review_endorse') as 'review_endorse' | 'final_verify_lock',
      }));

    setDrawerConfig((prev) => ({ ...prev, stages: filtered }));
    setIsDirty(true);
  };

  // Save Workflow from Drawer
  const handleSaveFromDrawer = () => {
    if (drawerConfig.stages.length === 0) {
      showToast('⚠️ Please add at least 1 approval step before saving.');
      return;
    }
    const saved = saveWorkflowToList({ ...drawerConfig, institutionMode: demoMode });
    setWorkflows(getAllStoredWorkflows());
    setIsDrawerOpen(false);
    setIsDirty(false);
    showToast(`✅ Approver Flow saved for "${saved.scopeTargetName}"!`);
  };

  return (
    <div className="min-h-full space-y-5">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl border border-slate-800 flex items-center gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Standard CMS Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-gray-500 font-medium">
        <Home className="w-3.5 h-3.5 text-gray-400" />
        <span>/</span>
        <span className="text-gray-800 font-semibold">Approver Flow</span>
      </nav>

      {/* Standard CMS Header Row */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-xl font-semibold text-gray-800">Approver Flow</h1>

        {/* Header Actions: Add Workflow Button */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleOpenCreateDrawer}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-all flex items-center gap-2 shadow-sm cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>{isEducationalInstitute ? 'Add Society Flow' : 'Add Workflow'}</span>
          </button>
        </div>
      </div>

      {/* Educational Institute Clarification Banner: Each College has its own separate approval flows */}
      {isEducationalInstitute && (
        <div className="bg-white border border-emerald-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3.5">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0 mt-0.5">
              <Info className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Independent College Approval Flows
              </h2>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                <strong>{activeProfile.name}</strong> does not maintain a single shared NAAC SSR approval flow. Each of the{' '}
                <strong>7 independent colleges</strong> below runs its own separate SSR cycle and internal approval chain; only central society-level portal flows are configured here.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
            {(activeProfile.societyUnits || [])
              .filter((u) => u.unitType === 'college')
              .map((college) => (
                <div
                  key={college.id}
                  className="px-3 py-2.5 rounded-xl bg-slate-50/80 border border-slate-200/80 flex items-center gap-2.5"
                >
                  <InstitutionLogoBadge unitId={college.id} size={32} />
                  <div className="min-w-0">
                    <div className="text-[12px] font-bold text-slate-800 truncate">
                      {college.name}
                    </div>
                    <div className="text-[10px] font-semibold text-emerald-700">
                      Separate College Flow
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* APPROVAL WORKFLOWS TABLE VIEW (Scoped to active Demo Institution Mode)    */}
      {/* ========================================================================= */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 border-b border-gray-200 text-gray-500 font-bold text-[10px] uppercase tracking-wider sticky top-0">
              <tr>
                <th className="py-3 px-4 min-w-[260px]">
                  {isUniversity3Tier ? 'Workflow Title & College Scope' : 'Workflow Title'}
                </th>
                <th className="py-3 px-4 whitespace-nowrap">Module</th>
                <th className="py-3 px-4 text-center whitespace-nowrap">Steps</th>
                <th className="py-3 px-4 text-center whitespace-nowrap">Status</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredWorkflows.length > 0 ? (
                filteredWorkflows.map((wf) => {
                  const isActive = wf.isEnabled !== false;
                  return (
                    <tr
                      key={wf.id || `${wf.institutionMode}-${wf.scopeTargetId}`}
                      onClick={() => handleOpenEditDrawer(wf)}
                      className={`hover:bg-blue-50/40 transition-colors cursor-pointer group ${
                        isActive ? '' : 'bg-slate-50/60 opacity-75'
                      }`}
                    >
                      {/* Workflow Title (and College Scope only for Multi-College University) */}
                      <td className="py-3.5 px-4 min-w-[260px]">
                        <span className="font-bold text-sm text-gray-900 group-hover:text-blue-700 transition-colors block">
                          {wf.workflowTitle || wf.scopeTargetName}
                        </span>
                        {isUniversity3Tier && (
                          <span className="text-[11px] text-gray-500 block mt-0.5">
                            {wf.scopeTargetName}
                            <span className="text-gray-400 ml-1.5">
                              ({wf.scopeTargetId === 'all' ? 'Default Policy' : 'College Policy'})
                            </span>
                          </span>
                        )}
                      </td>

                      {/* Module */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          {wf.moduleName}
                        </span>
                      </td>

                      {/* Steps Count */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <span className="font-bold text-gray-800 bg-gray-100 px-3 py-1 rounded-lg text-xs border border-gray-200/80">
                          {wf.stages.length} Step{wf.stages.length > 1 ? 's' : ''}
                        </span>
                      </td>

                      {/* Status: Interactive Active / Inactive Toggle */}
                      <td
                        className="py-3.5 px-4 text-center whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isActive}
                          onClick={(e) => handleToggleWorkflowStatus(e, wf)}
                          title={
                            isActive
                              ? 'Click to deactivate approval flow (allow direct publishing)'
                              : 'Click to activate approval flow'
                          }
                          className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                            isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70'
                              : 'bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200/70'
                          }`}
                        >
                          <span
                            className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                              isActive ? 'bg-emerald-600' : 'bg-slate-400'
                            }`}
                          >
                            <span
                              className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-xs transition-transform ${
                                isActive ? 'translate-x-3.5' : 'translate-x-0.5'
                              }`}
                            />
                          </span>
                          <span>{isActive ? 'Active' : 'Inactive'}</span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <RowActionButtons
                          onEdit={() => handleOpenEditDrawer(wf)}
                          onDelete={(e) => handleDeleteWorkflow(e, wf.id || '', wf.scopeTargetName)}
                          editTitle="Edit Flow"
                          deleteTitle="Delete Flow"
                        />
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center">
                    <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-2">
                      <Layers className="w-5 h-5" />
                    </div>
                    <h4 className="text-xs font-bold text-gray-800">No approval workflows configured yet</h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Create an approval workflow for {activeProfile.shortName}.
                    </p>
                    <button
                      type="button"
                      onClick={handleOpenCreateDrawer}
                      className="mt-3 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Add Workflow</span>
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. SLIDE-OVER DRAWER FOR ADD / EDIT WORKFLOW                              */}
      {/* ========================================================================= */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end animate-in fade-in duration-200">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity cursor-pointer"
            onClick={handleCloseDrawer}
            aria-label="Close Drawer"
          />

          {/* Slide-over Drawer Panel */}
          <div className="relative w-full sm:w-[90vw] md:w-[80vw] lg:w-[75vw] max-w-[1300px] bg-white h-full shadow-2xl flex flex-col z-10 overflow-hidden border-l border-gray-200 animate-in slide-in-from-right duration-300">
            
            {/* Drawer Header */}
            <div className="px-6 py-3 bg-white text-gray-900 flex items-center justify-between shrink-0 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <h2 className="text-base font-bold text-gray-900 tracking-tight">
                  {drawerConfig.id ? 'Configure Approver Flow' : 'Add New Approver Flow'}
                </h2>
                <span className="text-[11px] font-bold text-blue-800 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                  {activeProfile.badge}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={drawerConfig.isEnabled !== false}
                  onClick={() => {
                    setDrawerConfig((prev) => ({
                      ...prev,
                      isEnabled: prev.isEnabled === false ? true : false,
                    }));
                    setIsDirty(true);
                  }}
                  className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                    drawerConfig.isEnabled !== false
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70'
                      : 'bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200/70'
                  }`}
                  title="Toggle whether this approval flow is Active or Inactive"
                >
                  <span
                    className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                      drawerConfig.isEnabled !== false ? 'bg-emerald-600' : 'bg-slate-400'
                    }`}
                  >
                    <span
                      className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-xs transition-transform ${
                        drawerConfig.isEnabled !== false ? 'translate-x-3.5' : 'translate-x-0.5'
                      }`}
                    />
                  </span>
                  <span>{drawerConfig.isEnabled !== false ? 'Active' : 'Inactive'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                  title="Close Drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Drawer Body (Scrollable, Compact Layout for Maximum Approval Area) */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              
              {/* COMPACT SINGLE-BAND CONFIGURATION STRIP (Title + Module; College only for Multi-College University) */}
              <div className="bg-slate-50/80 border border-gray-200 rounded-xl p-3.5 shadow-2xs">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                  {/* Workflow Title */}
                  <div className={`${isUniversity3Tier ? 'md:col-span-5' : 'md:col-span-7'} flex items-center gap-2`}>
                    <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wide shrink-0">
                      Title:
                    </label>
                    <input
                      type="text"
                      value={drawerConfig.workflowTitle || ''}
                      onChange={(e) => {
                        setDrawerConfig((prev) => ({ ...prev, workflowTitle: e.target.value }));
                        setIsDirty(true);
                      }}
                      placeholder="e.g. Standard NAAC Approval Flow"
                      className="flex-1 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 shadow-2xs transition-all"
                    />
                  </div>

                  {/* Module */}
                  <div className={`${isUniversity3Tier ? 'md:col-span-3' : 'md:col-span-5'} flex items-center gap-2`}>
                    <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wide shrink-0">
                      Module:
                    </label>
                    <div className="relative flex-1">
                      <select
                        value={drawerConfig.moduleId}
                        onChange={(e) => handleModuleChange(e.target.value as ApprovalModuleType)}
                        className="w-full appearance-none px-2.5 py-1.5 pr-7 bg-white border border-gray-300 rounded-lg text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 cursor-pointer shadow-2xs truncate"
                      >
                        {APPROVAL_MODULE_OPTIONS.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* College Scope (only for Multi-College University) */}
                  {isUniversity3Tier && (
                    <div className="md:col-span-4 flex items-center gap-2">
                      <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wide shrink-0">
                        College:
                      </label>
                      <div className="relative flex-1">
                        <select
                          value={drawerConfig.scopeTargetId}
                          onChange={(e) => handleScopeChange(e.target.value)}
                          className="w-full appearance-none px-2.5 py-1.5 pr-7 bg-white border border-gray-300 rounded-lg text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 cursor-pointer shadow-2xs truncate"
                        >
                          {availableScopes.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* SECTION 2: Approval Sequence Builder */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between pb-1.5 border-b border-gray-200/80">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800">
                      Approval Sequence Flow
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                      {drawerConfig.stages.length} {drawerConfig.stages.length === 1 ? 'Step' : 'Steps'}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 hidden sm:block">
                    Uploaded documents will travel sequentially through these verification stages
                  </p>
                </div>

                {/* START NODE: Document gets uploaded */}
                <div className="p-2.5 sm:px-4 sm:py-2.5 rounded-xl border border-slate-200 bg-slate-50/80 flex items-center justify-between gap-3 shadow-2xs">
                  <div className="flex items-center gap-2.5 text-xs">
                    <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                      <FileText className="w-3.5 h-3.5" />
                    </span>
                    <span className="font-bold text-gray-900">Document gets uploaded</span>
                    <span className="text-gray-400 hidden sm:inline">•</span>
                    <span className="text-gray-500 text-[11px] hidden sm:inline">by Faculty Member / Committee</span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/90 border border-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                    Start
                  </span>
                </div>

                {drawerConfig.stages.length > 0 && (
                  <div className="flex items-center gap-2 pl-4 text-xs font-bold text-blue-600">
                    <ArrowDown className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span className="text-[11px] text-gray-400 font-medium">then passes to</span>
                  </div>
                )}

                <div className="space-y-2.5">
                  {drawerConfig.stages.map((stage, index) => {
                    const isFirst = index === 0;
                    const usersForRole = getDynamicUsersForRole(stage.roleId);
                    const validRoleIdSet = new Set(usersForRole.map((u) => u.id));
                    const rawSelectedIds: string[] = (stage.userIds && stage.userIds.length > 0)
                      ? stage.userIds
                      : stage.userId ? [stage.userId] : [];
                    const prunedSelectedIds = rawSelectedIds.filter((id) => validRoleIdSet.has(id));
                    // Default to all role holders when flow covers All Colleges/Departments and stored IDs are stale/empty
                    const selectedUserIds: string[] =
                      prunedSelectedIds.length > 0
                        ? prunedSelectedIds
                        : drawerConfig.scopeTargetId === 'all'
                        ? usersForRole.map((u) => u.id)
                        : usersForRole[0]
                        ? [usersForRole[0].id]
                        : [];
                    const matchedSelectedUsers = usersForRole.filter((u) => selectedUserIds.includes(u.id));

                    return (
                      <div key={stage.id} className="space-y-2">
                        {!isFirst && (
                          <div className="flex items-center gap-2 pl-4 text-xs font-bold text-blue-600">
                            <ArrowDown className="w-3.5 h-3.5 stroke-[2.5]" />
                            <span className="text-[11px] text-gray-400 font-medium">then passes to</span>
                          </div>
                        )}

                        <div className="p-3 sm:px-4 sm:py-3 rounded-xl border border-blue-200 bg-blue-50/25 hover:border-blue-400 transition-all shadow-2xs space-y-2">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-gray-800 flex-1">
                              <span className="w-6 h-6 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                                {stage.stepNumber}
                              </span>

                              <span className="font-semibold text-gray-900 shrink-0">
                                {isFirst ? 'This should be approved by' : 'then it should be approved by'}
                              </span>

                              {/* Role Dropdown */}
                              <div className="relative min-w-[210px]">
                                <select
                                  value={stage.roleId}
                                  onChange={(e) => handleRoleChange(stage.id, e.target.value)}
                                  className="w-full appearance-none px-3 py-1.5 pr-8 bg-white border border-gray-300 rounded-lg text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 cursor-pointer shadow-2xs"
                                >
                                  {availableRoles.map((r) => (
                                    <option key={r.id} value={r.id}>
                                      {r.label}
                                    </option>
                                  ))}
                                </select>
                                <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                              </div>

                              {/* Multi-Select Approver Dropdown */}
                              <div className="relative min-w-[260px] flex-1 max-w-[460px]">
                                <div
                                  onClick={() => setOpenUserDropdownStageId(openUserDropdownStageId === stage.id ? null : stage.id)}
                                  className="w-full min-h-[34px] px-3 py-1.5 pr-8 bg-white hover:bg-slate-50 border border-gray-300 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 rounded-lg text-xs font-bold text-gray-900 cursor-pointer shadow-2xs flex items-center justify-between gap-1.5 transition-all"
                                >
                                  {/* Selected Users Display */}
                                  <div className="flex items-center gap-1.5 flex-wrap truncate flex-1">
                                    {matchedSelectedUsers.length === 0 ? (
                                      <span className="text-gray-400 font-normal">Select approvers...</span>
                                    ) : matchedSelectedUsers.length === 1 ? (
                                      <span className="text-gray-900 truncate">
                                        {matchedSelectedUsers[0].name}
                                        {matchedSelectedUsers[0].departmentOrSchool
                                          ? ` (${matchedSelectedUsers[0].departmentOrSchool})`
                                          : ''}
                                      </span>
                                    ) : (
                                      <div className="flex items-center gap-1.5 truncate">
                                        <span className="px-1.5 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[10px] font-bold shrink-0">
                                          {matchedSelectedUsers.length === usersForRole.length
                                            ? `All ${matchedSelectedUsers.length}`
                                            : `Any 1 of ${matchedSelectedUsers.length}`}
                                        </span>
                                        <span className="text-gray-800 font-medium truncate text-xs">
                                          {matchedSelectedUsers.map((u) => u.name).join(', ')}
                                        </span>
                                      </div>
                                    )}
                                  </div>

                                  {/* Down Chevron */}
                                  <ChevronDown className={`w-3.5 h-3.5 text-gray-500 shrink-0 transition-transform ${openUserDropdownStageId === stage.id ? 'rotate-180 text-blue-600' : ''}`} />
                                </div>

                                {/* Floating Multiselect Popover */}
                                {openUserDropdownStageId === stage.id && (
                                  <>
                                    <div
                                      className="fixed inset-0 z-40"
                                      onClick={() => setOpenUserDropdownStageId(null)}
                                    />
                                    <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-50 p-2 space-y-1 animate-in fade-in zoom-in-95 duration-150 min-w-[280px]">
                                      {/* Header with count and Select All */}
                                      <div className="px-2 py-1 text-[11px] font-bold text-gray-500 flex items-center justify-between border-b border-gray-100 mb-1">
                                        <span>{usersForRole.length} Available Approver{usersForRole.length > 1 ? 's' : ''}</span>
                                        {usersForRole.length > 1 && (
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              if (selectedUserIds.length === usersForRole.length) {
                                                handleToggleUserInStage(stage.id, usersForRole[0].id);
                                              } else {
                                                handleSelectAllUsersInStage(stage.id);
                                              }
                                            }}
                                            className="text-blue-600 hover:text-blue-800 hover:underline cursor-pointer text-[11px] font-bold"
                                          >
                                            {selectedUserIds.length === usersForRole.length ? 'Reset to 1' : 'Select All'}
                                          </button>
                                        )}
                                      </div>

                                      {/* Option Checkbox List */}
                                      <div className="max-h-52 overflow-y-auto space-y-1">
                                        {usersForRole.length === 0 && (
                                          <div className="px-3 py-3 text-center text-[11px] text-gray-500">
                                            No active users assigned to this role yet. Add one in <strong>Manage Users</strong>.
                                          </div>
                                        )}
                                        {usersForRole.map((u) => {
                                          const isChecked = selectedUserIds.includes(u.id);
                                          return (
                                            <div
                                              key={u.id}
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                handleToggleUserInStage(stage.id, u.id);
                                              }}
                                              className={`px-2.5 py-1.5 rounded-lg flex items-center gap-2.5 cursor-pointer transition-colors text-xs ${
                                                isChecked
                                                  ? 'bg-blue-50/80 text-blue-900 font-bold'
                                                  : 'hover:bg-slate-100 text-gray-700 font-medium'
                                              }`}
                                            >
                                              <div
                                                className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                                                  isChecked
                                                    ? 'bg-blue-600 border-blue-600 text-white'
                                                    : 'border-gray-300 bg-white'
                                                }`}
                                              >
                                                {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                                              </div>

                                              <div className="flex-1 truncate">
                                                <span className="block truncate">{u.name}</span>
                                                {u.departmentOrSchool && (
                                                  <span className="block text-[10px] text-gray-400 font-normal truncate">
                                                    {u.departmentOrSchool}
                                                  </span>
                                                )}
                                              </div>
                                            </div>
                                          );
                                        })}
                                      </div>

                                      {/* Multi-Approver Explanatory Message */}
                                      <div className="pt-2 mt-1 border-t border-slate-100 px-2.5 py-1.5 bg-blue-50/70 rounded-lg flex items-center gap-2 text-[11px] text-blue-900 font-medium">
                                        <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                        <span>Approval of any one of selected will be valid</span>
                                      </div>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Delete Step */}
                            <DeleteActionButton
                              onClick={() => handleRemoveStep(stage.id)}
                              title="Remove step"
                              className="shrink-0"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Empty State when 0 steps */}
                {drawerConfig.stages.length === 0 && (
                  <div className="py-6 px-4 text-center rounded-xl border border-dashed border-gray-300 bg-gray-50/50">
                    <p className="text-xs text-gray-500 font-medium">No approval steps defined yet.</p>
                    <p className="text-[11px] text-gray-400 mt-1">Click below to add the first approval step.</p>
                  </div>
                )}

                {/* Add Next Step Button */}
                <button
                  type="button"
                  onClick={handleAddNextStep}
                  className="w-full py-2 border-2 border-dashed border-blue-300 hover:border-blue-500 hover:bg-blue-50/50 text-blue-700 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xs group"
                >
                  <Plus className="w-4 h-4 text-blue-600 group-hover:scale-110 transition-transform stroke-[2.5]" />
                  <span>{drawerConfig.stages.length === 0 ? '+ Add First Approval Step' : '+ Then it should be approved by...'}</span>
                </button>
              </div>

            </div>

            {/* Drawer Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-gray-200 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={handleCloseDrawer}
                className="px-4 py-2 bg-white hover:bg-slate-100 text-gray-700 border border-gray-300 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSaveFromDrawer}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Workflow</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
