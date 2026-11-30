import React, { useState, useEffect, useMemo } from 'react';
import {
  Home,
  Plus,
  Trash2,
  CheckCircle2,
  RotateCcw,
  Save,
  ChevronDown,
  Building2,
  School,
  Landmark,
  ArrowDown,
  X,
  Edit3,
  SlidersHorizontal,
  Check,
  Calendar,
  Layers,
  ArrowRight,
  Info,
  FileText
} from 'lucide-react';
import {
  ApprovalWorkflowConfig,
  ApprovalStage,
  ApprovalModuleType,
  TRACK_APPROVER_ROLES,
  USERS_BY_ROLE,
  getAllStoredWorkflows,
  saveWorkflowToList,
  deleteWorkflowFromList,
  createInitialSingleStepWorkflow,
} from '../../../data/approvalWorkflowData';
import {
  InstitutionDemoMode,
  getStoredInstitutionMode,
  setStoredInstitutionMode,
  MULTI_COLLEGE_UNIVERSITY_PROFILE,
} from '../../../data/institutionHierarchyData';

// Approver Flow Module - Multi-Tier Reviewer Chains & Workflow Management
export const ApprovalFlowModule: React.FC = () => {
  // Master list of workflows
  const [workflows, setWorkflows] = useState<ApprovalWorkflowConfig[]>(() => getAllStoredWorkflows());
  
  // Track filter in list
  const [activeFilter, setActiveFilter] = useState<'all' | InstitutionDemoMode>('all');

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

  // Refresh workflows on mount and listen to custom events
  useEffect(() => {
    setWorkflows(getAllStoredWorkflows());

    const handleSync = () => {
      setWorkflows(getAllStoredWorkflows());
    };

    window.addEventListener('approval-workflow-changed', handleSync);
    window.addEventListener('storage', handleSync);

    return () => {
      window.removeEventListener('approval-workflow-changed', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Master list of available approval modules
  const APPROVAL_MODULE_OPTIONS: { id: ApprovalModuleType; name: string }[] = [
    { id: 'naac', name: 'NAAC Document Submissions' },
    { id: 'webpage', name: 'Webpage & Public Disclosures' },
    { id: 'events', name: 'Campus Events & Announcements' },
    { id: 'careers', name: 'Recruitment & Job Postings' },
  ];

  // College options based on selected institution track
  const availableColleges = useMemo(() => {
    if (drawerConfig.institutionMode === 'multi_college_university') {
      return [
        { id: 'all', name: 'All 5 Constituent Colleges (Default Policy)' },
        ...MULTI_COLLEGE_UNIVERSITY_PROFILE.schools.map((s) => ({
          id: s.id,
          name: s.name,
        })),
      ];
    }
    if (drawerConfig.institutionMode === 'affiliated_college') {
      return [
        { id: 'elite-autonomous', name: 'Elite Autonomous College (Main Campus)' },
        { id: 'elite-annex', name: 'Elite College Annex (South Campus)' },
        { id: 'all-departments', name: 'All Academic Departments (College-Wide)' },
      ];
    }
    return [
      { id: 'elite-institute', name: 'Elite Educational Institute (Main Campus)' },
      { id: 'exec-center', name: 'Executive Education Center (City Campus)' },
      { id: 'all-units', name: 'All Institute Centers & Units (Institute-Wide)' },
    ];
  }, [drawerConfig.institutionMode]);

  // Filtered workflows for grid/table
  const filteredWorkflows = useMemo(() => {
    if (activeFilter === 'all') return workflows;
    return workflows.filter((w) => w.institutionMode === activeFilter);
  }, [workflows, activeFilter]);

  // Open Drawer for Create
  const handleOpenCreateDrawer = () => {
    const currentMode = getStoredInstitutionMode();
    const fresh = createInitialSingleStepWorkflow('naac', currentMode, 'all');
    setDrawerConfig(fresh);
    setIsDirty(false);
    setIsDrawerOpen(true);
  };

  // Open Drawer for Edit
  const handleOpenEditDrawer = (wf: ApprovalWorkflowConfig) => {
    setDrawerConfig({ ...wf });
    setIsDirty(false);
    setIsDrawerOpen(true);
  };

  // Close Drawer
  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setIsDirty(false);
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
      moduleName: matched ? matched.name : 'NAAC Document Submissions',
    }));
    setIsDirty(true);
  };

  // Handle Type Change in Drawer
  const handleTypeChange = (newType: InstitutionDemoMode) => {
    setStoredInstitutionMode(newType);
    let defaultCollegeId = 'all';
    let defaultCollegeName = 'All 5 Constituent Colleges (Default Policy)';

    if (newType === 'affiliated_college') {
      defaultCollegeId = 'elite-autonomous';
      defaultCollegeName = 'Elite Autonomous College (Main Campus)';
    } else if (newType === 'educational_institute') {
      defaultCollegeId = 'elite-institute';
      defaultCollegeName = 'Elite Educational Institute (Main Campus)';
    }

    const fresh = createInitialSingleStepWorkflow(
      drawerConfig.moduleId || 'naac',
      newType,
      defaultCollegeId,
      defaultCollegeName
    );
    setDrawerConfig(fresh);
    setIsDirty(true);
  };

  // Handle College Change in Drawer
  const handleCollegeChange = (newCollegeId: string) => {
    const matched = availableColleges.find((c) => c.id === newCollegeId);
    setDrawerConfig((prev) => ({
      ...prev,
      scopeTargetId: newCollegeId,
      scopeTargetName: matched ? matched.name : newCollegeId,
    }));
    setIsDirty(true);
  };

  // Roles available for active drawer type (excluding custom role)
  const availableRoles = useMemo(() => {
    const rawRoles = TRACK_APPROVER_ROLES[drawerConfig.institutionMode] || TRACK_APPROVER_ROLES.multi_college_university;
    return rawRoles.filter((r) => r.id !== 'custom');
  }, [drawerConfig.institutionMode]);

  // Handle Step Role Change
  const handleRoleChange = (stageId: string, newRoleId: string) => {
    setDrawerConfig((prev) => {
      const updatedStages = prev.stages.map((stage) => {
        if (stage.id !== stageId) return stage;

        const roleObj = availableRoles.find((r) => r.id === newRoleId);
        const usersForRole = USERS_BY_ROLE[newRoleId] || [];
        const firstUser = usersForRole[0];

        return {
          ...stage,
          roleId: newRoleId,
          roleLabel: roleObj ? roleObj.label : 'Approver Role',
          userId: firstUser ? firstUser.id : '',
          personName: firstUser ? firstUser.name : (roleObj ? roleObj.defaultPersonName : 'Designated Person'),
          userIds: firstUser ? [firstUser.id] : [],
          personNames: firstUser ? [firstUser.name] : [],
          isCustomRole: false,
        };
      });

      return { ...prev, stages: updatedStages };
    });
    setIsDirty(true);
  };

  // Toggle user selection in multi-select
  const handleToggleUserInStage = (stageId: string, userId: string) => {
    setDrawerConfig((prev) => {
      const updatedStages = prev.stages.map((stage) => {
        if (stage.id !== stageId) return stage;

        const usersForRole = USERS_BY_ROLE[stage.roleId] || [];
        const currentSelected: string[] = (stage.userIds && stage.userIds.length > 0)
          ? stage.userIds
          : stage.userId ? [stage.userId] : (usersForRole[0] ? [usersForRole[0].id] : []);

        let newSelected: string[];
        if (currentSelected.includes(userId)) {
          if (currentSelected.length <= 1) {
            // Keep at least 1 approver selected
            return stage;
          }
          newSelected = currentSelected.filter((id) => id !== userId);
        } else {
          newSelected = [...currentSelected, userId];
        }

        const matchedUsers = usersForRole.filter((u) => newSelected.includes(u.id));
        const matchedNames = matchedUsers.map((u) => u.name);

        return {
          ...stage,
          userIds: newSelected,
          personNames: matchedNames,
          userId: newSelected[0] || '',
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

        const usersForRole = USERS_BY_ROLE[stage.roleId] || [];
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
    const defaultRole = availableRoles[Math.min(nextStepNum - 1, availableRoles.length - 2)] || availableRoles[0];
    const usersForRole = USERS_BY_ROLE[defaultRole.id] || [];
    const firstUser = usersForRole[0];

    const newStage: ApprovalStage = {
      id: `stage-${Date.now()}-${nextStepNum}`,
      stepNumber: nextStepNum,
      title: `Step ${nextStepNum} Approval`,
      roleId: defaultRole.id,
      roleLabel: defaultRole.label,
      userId: firstUser ? firstUser.id : '',
      personName: firstUser ? firstUser.name : defaultRole.defaultPersonName,
      userIds: firstUser ? [firstUser.id] : [],
      personNames: firstUser ? [firstUser.name] : [],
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
    const saved = saveWorkflowToList(drawerConfig);
    setWorkflows(getAllStoredWorkflows());
    setIsDrawerOpen(false);
    setIsDirty(false);
    showToast(`✅ Approver Flow saved for "${saved.scopeTargetName}"!`);
  };

  // Helper badge for track
  const getTrackBadge = (mode: InstitutionDemoMode) => {
    if (mode === 'multi_college_university') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
          <Landmark className="w-3.5 h-3.5 shrink-0" />
          <span>Multi-College University (3-Tier)</span>
        </span>
      );
    }
    if (mode === 'affiliated_college') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
          <School className="w-3.5 h-3.5 shrink-0" />
          <span>Affiliated College (2-Tier)</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <Building2 className="w-3.5 h-3.5 shrink-0" />
        <span>Educational Institute (Stand-alone)</span>
      </span>
    );
  };

  return (
    <div className="min-h-full space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl border border-slate-800 flex items-center gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Standard CMS Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500">
        <Home className="w-4 h-4 text-slate-600" />
        <span>/</span>
        <span className="text-gray-600">Approver Flow</span>
      </nav>

      {/* Standard CMS Header Row */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-800">Approver Flow</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Configure multi-tier reviewer sequences, approver chains, and document release gates.
          </p>
        </div>

        {/* Header Actions: Add Workflow Button */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleOpenCreateDrawer}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-all flex items-center gap-2 shadow-sm cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Workflow</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs Bar */}
      <div className="flex items-center gap-2 flex-wrap pb-1">
        <button
          type="button"
          onClick={() => setActiveFilter('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
            activeFilter === 'all'
              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
              : 'bg-white hover:bg-slate-50 text-gray-700 border-gray-200'
          }`}
        >
          All Workflows ({workflows.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('multi_college_university')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
            activeFilter === 'multi_college_university'
              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
              : 'bg-white hover:bg-slate-50 text-gray-700 border-gray-200'
          }`}
        >
          🎓 University (3-Tier)
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('affiliated_college')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
            activeFilter === 'affiliated_college'
              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
              : 'bg-white hover:bg-slate-50 text-gray-700 border-gray-200'
          }`}
        >
          🏛️ Affiliated College (2-Tier)
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('educational_institute')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
            activeFilter === 'educational_institute'
              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
              : 'bg-white hover:bg-slate-50 text-gray-700 border-gray-200'
          }`}
        >
          🏢 Educational Institute (Stand-alone)
        </button>
      </div>

      {/* ========================================================================= */}
      {/* APPROVAL WORKFLOWS TABLE VIEW (100% Full Width)                          */}
      {/* ========================================================================= */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 border-b border-gray-200 text-gray-500 font-bold text-[10px] uppercase tracking-wider sticky top-0">
              <tr>
                <th className="py-3 px-4 min-w-[240px]">Workflow Title &amp; Scope</th>
                <th className="py-3 px-4 whitespace-nowrap">Institutional Track</th>
                <th className="py-3 px-4 whitespace-nowrap">Module</th>
                <th className="py-3 px-4 text-center whitespace-nowrap">Steps</th>
                <th className="py-3 px-4 text-center whitespace-nowrap">Status</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredWorkflows.length > 0 ? (
                filteredWorkflows.map((wf) => {
                  return (
                    <tr
                      key={wf.id || `${wf.institutionMode}-${wf.scopeTargetId}`}
                      onClick={() => handleOpenEditDrawer(wf)}
                      className="hover:bg-blue-50/40 transition-colors cursor-pointer group"
                    >
                      {/* Workflow Title & Scope */}
                      <td className="py-3.5 px-4 min-w-[240px]">
                        <span className="font-bold text-sm text-gray-900 group-hover:text-blue-700 transition-colors block">
                          {wf.workflowTitle || wf.scopeTargetName}
                        </span>
                        <span className="text-[11px] text-gray-500 block mt-0.5">
                          {wf.scopeTargetName}
                          <span className="text-gray-400 ml-1.5">
                            ({wf.scopeTargetId === 'all' ? 'Default Policy' : 'Constituent Policy'})
                          </span>
                        </span>
                      </td>

                      {/* Institutional Track */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {getTrackBadge(wf.institutionMode)}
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

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full text-[11px] border border-emerald-200">
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span>Active</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEditDrawer(wf)}
                            className="px-2.5 py-1 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:bg-blue-50 border border-blue-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                            title="Edit Flow"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteWorkflow(e, wf.id || '', wf.scopeTargetName)}
                            className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Flow"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-2">
                      <Layers className="w-5 h-5" />
                    </div>
                    <h4 className="text-xs font-bold text-gray-800">No approval workflows found</h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Try switching the filter or create a new approval workflow.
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
                <span className="text-xs text-gray-400 hidden sm:inline">• Sequential reviewer & release gates</span>
              </div>

              <button
                type="button"
                onClick={handleCloseDrawer}
                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                title="Close Drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body (Scrollable, Compact Layout for Maximum Approval Area) */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              
              {/* COMPACT CONFIGURATION CONTROL STRIP (Title + Scope combined) */}
              <div className="bg-slate-50/80 border border-gray-200 rounded-xl p-3.5 space-y-2.5 shadow-2xs">
                {/* Row 1: Workflow Title & Module Name */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                  <div className="md:col-span-8 flex items-center gap-2.5">
                    <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wide shrink-0">
                      Workflow Title:
                    </label>
                    <input
                      type="text"
                      value={drawerConfig.workflowTitle || ''}
                      onChange={(e) => {
                        setDrawerConfig((prev) => ({ ...prev, workflowTitle: e.target.value }));
                        setIsDirty(true);
                      }}
                      placeholder="e.g. College-Wide Standard Approval Flow"
                      className="flex-1 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 shadow-2xs transition-all"
                    />
                  </div>

                  <div className="md:col-span-4 flex items-center gap-2">
                    <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wide shrink-0">
                      Module:
                    </label>
                    <div className="relative flex-1">
                      <select
                        value={drawerConfig.moduleId}
                        onChange={(e) => handleModuleChange(e.target.value as ApprovalModuleType)}
                        className="w-full appearance-none px-2.5 py-1.5 pr-8 bg-white border border-gray-300 rounded-lg text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 cursor-pointer shadow-2xs truncate"
                      >
                        {APPROVAL_MODULE_OPTIONS.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Row 2: Institution Type & College Dropdowns */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center pt-2 border-t border-gray-200/70">
                  {/* 1. Institution Type Dropdown */}
                  <div className="md:col-span-6 flex items-center gap-2.5">
                    <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wide shrink-0">
                      Institution:
                    </label>
                    <div className="relative flex-1">
                      <select
                        value={drawerConfig.institutionMode}
                        onChange={(e) => handleTypeChange(e.target.value as InstitutionDemoMode)}
                        className="w-full appearance-none px-2.5 py-1.5 pr-8 bg-white border border-gray-300 rounded-lg text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 cursor-pointer shadow-2xs truncate"
                      >
                        <option value="affiliated_college">🏛️ Affiliated College (2-Tier)</option>
                        <option value="multi_college_university">🎓 Multi-College University (3-Tier)</option>
                        <option value="educational_institute">🏢 Educational Institute (Stand-alone)</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* 2. College Dropdown */}
                  <div className="md:col-span-6 flex items-center gap-2">
                    <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wide shrink-0">
                      College:
                    </label>
                    <div className="relative flex-1">
                      <select
                        value={drawerConfig.scopeTargetId}
                        onChange={(e) => handleCollegeChange(e.target.value)}
                        className="w-full appearance-none px-2.5 py-1.5 pr-8 bg-white border border-gray-300 rounded-lg text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 cursor-pointer shadow-2xs truncate"
                      >
                        {availableColleges.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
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
                    const usersForRole = USERS_BY_ROLE[stage.roleId] || [];
                    const selectedUserIds: string[] = (stage.userIds && stage.userIds.length > 0)
                      ? stage.userIds
                      : stage.userId ? [stage.userId] : (usersForRole[0] ? [usersForRole[0].id] : []);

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
                                      {r.avatarIcon} {r.label}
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
                                    {selectedUserIds.length === 0 ? (
                                      <span className="text-gray-400 font-normal">Select approvers...</span>
                                    ) : selectedUserIds.length === 1 ? (
                                      (() => {
                                        const u = usersForRole.find((x) => x.id === selectedUserIds[0]);
                                        return (
                                          <span className="text-gray-900 truncate">
                                            {u ? `${u.name} ${u.departmentOrSchool ? `(${u.departmentOrSchool})` : ''}` : stage.personName}
                                          </span>
                                        );
                                      })()
                                    ) : (
                                      <div className="flex items-center gap-1.5 truncate">
                                        <span className="px-1.5 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[10px] font-bold shrink-0">
                                          Any 1 of {selectedUserIds.length}
                                        </span>
                                        <span className="text-gray-800 font-medium truncate text-xs">
                                          {usersForRole
                                            .filter((u) => selectedUserIds.includes(u.id))
                                            .map((u) => u.name)
                                            .join(', ')}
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
                            <button
                              type="button"
                              onClick={() => handleRemoveStep(stage.id)}
                              className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0 border border-transparent hover:border-red-200"
                              title="Remove step"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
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
