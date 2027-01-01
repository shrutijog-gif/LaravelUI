import React, { useState, useEffect } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';
import { DashboardModule } from '../modules/DashboardModule';
import { EcommerceContainer } from '../modules/ecommerce/EcommerceContainer';
import { ModulePlaceholder } from '../modules/ModulePlaceholder';
import { TimetableAdmin } from '../modules/website/timetable/TimetableAdmin';
import { PageAdmin } from '../modules/website/pages/PageAdmin';

import { ModuleStudio } from '../modules/website/studio/ModuleStudio';
import { DynamicEntityManager } from '../modules/website/studio/DynamicEntityManager';
import { DesignSettings } from '../modules/developer/DesignSettings';
import { CardBuilderStudio } from '../modules/developer/CardBuilderStudio';
import { DevHeaderFooterStudio } from '../modules/developer/DevHeaderFooterStudio';
import { FileManager } from '../modules/fileManager/FileManager';
import { CommitteesAdmin } from '../modules/website/committees/CommitteesAdmin';
import { DepartmentsAdmin } from '../modules/website/departments/DepartmentsAdmin'; // Clean departments module
import { CareersAdmin } from '../modules/website/careers/CareersAdmin';
import { NirfShowcaseAdmin } from '../modules/website/nirf/NirfShowcaseAdmin';
import { NewsNoticesAdmin } from '../modules/website/news/NewsNoticesAdmin';
import { NaacSsrCycleModule } from '../modules/naac/NaacSsrCycleModule';
import { NaacCriteriaAllocation } from '../modules/naac/NaacCriteriaAllocation';
import { NaacQuickUploadLanding } from '../modules/naac/NaacQuickUploadLanding';
import { NaacEvidenceRepository } from '../modules/naac/NaacEvidenceRepository';
import { CourseTeacherMappingModule } from '../modules/feedback/CourseTeacherMappingModule';
import { ProgramCourseMapping2Module } from '../modules/ProgramCourseMapping2Module';
import { Programs2Module } from '../modules/Programs2Module';
import { BulkImportModule } from '../modules/BulkImportModule';
import { AddCoursesModule } from '../modules/AddCoursesModule';
import { AcademicsStreamsModule, AcademicsSubjectsModule, AcademicsProgramsModule, AcademicsDepartmentsModule } from '../modules/AcademicsMastersModule';
import { NaacDmsWorkspace } from '../modules/naac/NaacDmsWorkspace';
import { NaacFrameworkMaster } from '../modules/naac/NaacFrameworkMaster';
import { ProgramCoordinatorDesk } from '../modules/naac/ProgramCoordinatorDesk';
import { SchoolCoordinatorDesk } from '../modules/naac/SchoolCoordinatorDesk';
import { UniversityCoordinatorDesk } from '../modules/naac/UniversityCoordinatorDesk';
import { FacultyDesk } from '../modules/naac/FacultyDesk';
import { ApprovalFlowModule } from '../modules/approval/ApprovalFlowModule';
import { ManageUsersModule } from '../modules/users/ManageUsersModule';
import { FeedbackModule } from '../modules/feedback/FeedbackModule';
import { StudentFeedbackPortal } from '../modules/feedback/StudentFeedbackPortal';
import { getStoredNaacCycles } from '../../data/naacDmsData';
import { getStoredAuthUser } from '../../services/authService';

interface LayoutProps {
  initialPortalRole?: 'superadmin' | 'collegeadmin';
  onToggleViewMode?: () => void;
  onLogout?: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  initialPortalRole = 'collegeadmin',
  onToggleViewMode, 
  onLogout 
}) => {
  const [authUser, setAuthUser] = useState(() => getStoredAuthUser());

  const getInitialModule = (): string => {
    if (getStoredAuthUser()?.isStudent) return 'student-feedback';
    return initialPortalRole === 'superadmin' ? 'module-studio' : 'dashboard';
  };

  const [activeModuleId, setActiveModuleId] = useState<string>(() => getInitialModule());
  const [cycleQifTarget, setCycleQifTarget] = useState<{
    critCode?: string;
    metricCode?: string;
    toastMsg?: string;
  } | null>(null);
  const [activeModuleLabel, setActiveModuleLabel] = useState<string>(() => {
    const initMod = getInitialModule();
    if (initMod === 'student-feedback') return 'My Feedbacks';
    if (initMod === 'dashboard') return 'Dashboard';
    if (initMod === 'naac-evidence-repository') return 'Evidence Repository';
    if (initMod === 'naac-quick-drop') return 'Quick Evidence Drop';
    if (initMod === 'naac-framework-master') return 'Framework Master';
    if (initMod === 'naac-ssr-cycle') return 'SSR Cycles';
    if (initMod.startsWith('naac-cycle-')) return 'Cycle Workspace';
    if (initMod === 'naac-faculty') return 'Faculty Desk';
    if (initMod === 'naac-aqar-standalone') return 'AQAR';
    if (initMod === 'naac-school') return 'School Coordinator';
    if (initMod === 'naac-university') return 'University Coordinator';
    if (initMod === 'approval-flow') return 'Approver Flow';
    return initialPortalRole === 'superadmin' ? 'Module Studio' : 'Dashboard';
  });

  const getInitialNaacRole = (moduleId?: string): 'dashboard' | 'program' | 'school' | 'university' | 'criteria' | 'schools' => {
    const portalType = typeof window !== 'undefined' ? localStorage.getItem('college_cms_portal_type') : null;
    const target = moduleId || activeModuleId || getInitialModule();
    if (target === 'naac-program') return 'program';
    if (target === 'naac-school') return 'school';
    if (target === 'naac-university') return 'university';
    if (target === 'naac-criteria') return 'criteria';
    if (target === 'naac-schools') return 'schools';
    if (target === 'naac-dashboard') return 'dashboard';
    
    if (portalType === 'naac-school') return 'school';
    if (portalType === 'naac-university') return 'university';
    if (portalType === 'naac-program') return 'program';
    return 'dashboard';
  };

  const [sidebarOpen, setSidebarOpen] = useState(() => 
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [portalRole, setPortalRole] = useState<'superadmin' | 'collegeadmin'>(initialPortalRole);

  // Whenever auth changes (e.g. switching into/out of a Student demo account), route cleanly
  useEffect(() => {
    const handleAuthChange = () => {
      const next = getStoredAuthUser();
      setAuthUser(next);
      if (next?.isStudent) {
        setActiveModuleId('student-feedback');
        setActiveModuleLabel('My Feedbacks');
      } else {
        setActiveModuleId((prev) => (prev === 'student-feedback' ? 'dashboard' : prev));
        setActiveModuleLabel((prev) => (prev === 'My Feedbacks' ? 'Dashboard' : prev));
      }
    };
    window.addEventListener('auth-changed', handleAuthChange);
    window.addEventListener('storage', handleAuthChange);
    return () => {
      window.removeEventListener('auth-changed', handleAuthChange);
      window.removeEventListener('storage', handleAuthChange);
    };
  }, []);

  // Whenever the user switches institutional demo mode, navigate straight to that demo's Dashboard
  useEffect(() => {
    const handleDemoSwitch = () => {
      setPortalRole('collegeadmin');
      setCycleQifTarget(null);
      setActiveModuleId('dashboard');
      setActiveModuleLabel('Dashboard');
    };
    window.addEventListener('institution-mode-changed', handleDemoSwitch);
    return () => {
      window.removeEventListener('institution-mode-changed', handleDemoSwitch);
    };
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  const handleSelectMenuItem = (id: string, label: string) => {
    if (id === 'naac-evidence-directory') {
      const cycles = getStoredNaacCycles();
      const activeCycle = cycles.find((c) => c.status === 'Active') || cycles[0];
      if (activeCycle) {
        setCycleQifTarget({});
        setActiveModuleId(`naac-cycle-${activeCycle.id}`);
        setActiveModuleLabel(activeCycle.cycleNumber);
        return;
      }
      setActiveModuleId('naac-ssr-cycle');
      setActiveModuleLabel('SSR Cycles');
      return;
    }
    setActiveModuleId(id);
    setActiveModuleLabel(label);
  };

  const handleSwitchPortalRole = (role: 'superadmin' | 'collegeadmin') => {
    setPortalRole(role);
    if (role === 'superadmin') {
      setActiveModuleId('module-studio');
      setActiveModuleLabel('Module Studio');
    } else {
      setActiveModuleId('dashboard');
      setActiveModuleLabel('Dashboard');
    }
  };

  const getEcommerceSubTab = (): 'dashboard' | 'products' | 'offers' | 'categories' | 'orders' => {
    switch (activeModuleId) {
      case 'ecommerce-dashboard':
        return 'dashboard';
      case 'ecommerce-offers':
        return 'offers';
      case 'ecommerce-categories':
        return 'categories';
      case 'ecommerce-orders':
        return 'orders';
      default:
        return 'products';
    }
  };

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-[#f3f4f6]">
      {/* Top Navigation Header */}
      <Header
        toggleSidebar={toggleSidebar}
        onToggleViewMode={onToggleViewMode}
        onSelectModule={handleSelectMenuItem}
        portalRole={portalRole}
        onSwitchPortalRole={handleSwitchPortalRole}
        onLogout={onLogout}
      />

      {/* Main Body Area (Sidebar + Content) */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Mobile Backdrop Overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden transition-opacity cursor-pointer"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Left Sidebar with Dynamic Superadmin / Collegeadmin Styling */}
        <Sidebar 
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          activeItem={activeModuleId}
          onSelectMenuItem={handleSelectMenuItem}
          portalRole={portalRole}
        />

        {/* Right Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          <main className="flex-1 p-3.5 sm:p-6 min-w-0 w-full overflow-x-hidden">
            {authUser?.isStudent || activeModuleId === 'student-feedback' ? (
              <StudentFeedbackPortal />
            ) : activeModuleId === 'card-builder-studio' ? (
              <CardBuilderStudio />
            ) : activeModuleId === 'design-settings' ? (
              <DesignSettings />
            ) : activeModuleId === 'dev-importer' ? (
              <DevHeaderFooterStudio initialTab="importer" />
            ) : activeModuleId === 'dev-header' ? (
              <DevHeaderFooterStudio initialTab="header" />
            ) : activeModuleId === 'dev-footer' ? (
              <DevHeaderFooterStudio initialTab="footer" />
            ) : activeModuleId === 'dev-appearance' ? (
              <DevHeaderFooterStudio initialTab="css" />
            ) : activeModuleId === 'file-manager' ? (
              <FileManager />
            ) : activeModuleId === 'dashboard' ? (
              <DashboardModule onNavigate={handleSelectMenuItem} />
            ) : activeModuleId.startsWith('ecommerce') ? (
              <EcommerceContainer initialSubTab={getEcommerceSubTab()} />
            ) : activeModuleId.includes('studio') || activeModuleId === 'module-studio' ? (
              <ModuleStudio />
            ) : activeModuleId.startsWith('module-') ? (
              <DynamicEntityManager moduleSlug={activeModuleId.replace('module-', '')} />
            ) : activeModuleId.includes('content-manager') || activeModuleId === 'content-manager' ? (
              <DynamicEntityManager moduleSlug="awards" />
            ) : activeModuleId === 'career-postings' ? (
              <CareersAdmin initialTab="jobs" />
            ) : activeModuleId === 'career-responses' ? (
              <CareersAdmin initialTab="applicants" />
            ) : activeModuleId.startsWith('career') || activeModuleId === 'website-careers' ? (
              <CareersAdmin />
            ) : activeModuleId === 'committees' ? (
              <CommitteesAdmin />
            ) : activeModuleId === 'departments' ? (
              <DepartmentsAdmin />
            ) : activeModuleId === 'webpage' ? (
              <PageAdmin />
            ) : activeModuleId === 'nirf-showcase' ? (
              <NirfShowcaseAdmin />
            ) : activeModuleId === 'naac-aqar-standalone' || (typeof window !== 'undefined' && localStorage.getItem('college_cms_portal_type') === 'naac-program' && (activeModuleId === 'naac-aqar' || activeModuleId === 'naac-ssr' || activeModuleId === 'naac-dvv')) ? (
              <ProgramCoordinatorDesk activeSection={activeModuleId === 'naac-ssr' ? 'ssr' : activeModuleId === 'naac-dvv' ? 'dvv' : 'aqar'} />
            ) : activeModuleId === 'naac-evidence-repository' ? (
              <NaacEvidenceRepository
                onNavigateToQuickDrop={() =>
                  handleSelectMenuItem('naac-quick-drop', 'Quick Evidence Drop')
                }
              />
            ) : activeModuleId === 'naac-quick-drop' ? (
              <NaacQuickUploadLanding
                academicYear="2024-25"
                onNavigateToDocumentList={(critCode, metricCode, toastMsg, targetCycleId) => {
                  const cycles = getStoredNaacCycles();
                  const activeCycle = cycles.find((c) => c.status === 'Active') || cycles[0];
                  const effectiveCycle = targetCycleId || activeCycle?.id || 'cycle-1';
                  setCycleQifTarget({ critCode, metricCode, toastMsg });
                  handleSelectMenuItem(`naac-cycle-${effectiveCycle}`, activeCycle?.cycleNumber || `Cycle ${effectiveCycle.replace('cycle-', '')}`);
                }}
              />
            ) : activeModuleId === 'academics-stream' ? (
              <AcademicsStreamsModule />
            ) : activeModuleId === 'academics-subjects' ? (
              <AcademicsSubjectsModule />
            ) : activeModuleId === 'academics-program' ? (
              <AcademicsProgramsModule />
            ) : activeModuleId === 'academics-program-2' ? (
              <Programs2Module />
            ) : activeModuleId === 'academics-department' ? (
              <AcademicsDepartmentsModule />
            ) : activeModuleId === 'academics-courses' ? (
              <AddCoursesModule />
            ) : activeModuleId === 'program-course-mapping-2' ? (
              <ProgramCourseMapping2Module />
            ) : activeModuleId === 'academics-bulk-import' ? (
              <BulkImportModule />
            ) : activeModuleId === 'course-teacher-mapping' ? (
              <CourseTeacherMappingModule />
            ) : activeModuleId === 'naac-ssr-cycle' || activeModuleId === 'naac-dms' || activeModuleId === 'naac-ssr' || activeModuleId === 'naac-dvv' || activeModuleId.startsWith('naac-cycle-') ? (
              <NaacSsrCycleModule
                mode="ssr"
                initialCycleId={activeModuleId.startsWith('naac-cycle-') ? activeModuleId.replace('naac-cycle-', '') : null}
                initialTab={cycleQifTarget ? 'qif' : undefined}
                initialCriterionCode={cycleQifTarget?.critCode}
                initialMetricCode={cycleQifTarget?.metricCode}
                initialToastMessage={cycleQifTarget?.toastMsg}
                onSelectCycle={(cycleId) => {
                  setCycleQifTarget(null);
                  if (cycleId) {
                    handleSelectMenuItem(`naac-cycle-${cycleId}`, `Cycle ${cycleId.replace('cycle-', '')}`);
                  } else {
                    handleSelectMenuItem('naac-ssr-cycle', 'All Cycles');
                  }
                }}
                onNavigateToAllocation={() =>
                  handleSelectMenuItem('naac-criteria-allocation', 'Framework Allocation')
                }
              />
            ) : activeModuleId === 'naac-aqar' ? (
              <NaacSsrCycleModule
                mode="aqar"
                onNavigateToAllocation={() =>
                  handleSelectMenuItem('naac-criteria-allocation', 'Framework Allocation')
                }
              />
            ) : activeModuleId === 'naac-framework-master' ? (
              <NaacFrameworkMaster
                initialCycleId={cycleQifTarget ? 'cycle-1' : null}
                onNavigateToCycle={(cycleId) =>
                  handleSelectMenuItem(`naac-cycle-${cycleId}`, `Cycle ${cycleId.replace('cycle-', '')}`)
                }
                onNavigateToQuickDrop={() =>
                  handleSelectMenuItem('naac-quick-drop', 'Quick Evidence Drop')
                }
              />
            ) : activeModuleId === 'naac-criteria-allocation' ? (
              <NaacCriteriaAllocation
                onBackToCycles={() => handleSelectMenuItem('naac-ssr-cycle', 'All Cycles')}
              />
            ) : activeModuleId === 'feedback-module' ||
              activeModuleId === 'feedback-all' ||
              activeModuleId.startsWith('feedback-form-') ? (
              <FeedbackModule
                initialFormId={
                  activeModuleId.startsWith('feedback-form-')
                    ? activeModuleId.replace('feedback-form-', '')
                    : null
                }
                onSelectForm={(formId, label) => {
                  if (formId) {
                    handleSelectMenuItem(`feedback-form-${formId}`, label || 'Feedback');
                  } else {
                    handleSelectMenuItem('feedback-all', 'All Feedbacks');
                  }
                }}
              />
            ) : activeModuleId === 'naac-faculty' || activeModuleId.startsWith('faculty-') ? (
              <FacultyDesk initialTab={activeModuleId === 'faculty-evidence' ? 'my-evidence' : 'quick-upload'} />
            ) : activeModuleId === 'naac-school' || activeModuleId.startsWith('school-') ? (
              <SchoolCoordinatorDesk initialTab={activeModuleId === 'school-queue' ? 'review-queue' : 'ssr-matrix'} />
            ) : activeModuleId === 'naac-university' || activeModuleId.startsWith('univ-') ? (
              <UniversityCoordinatorDesk
                initialTab={
                  activeModuleId === 'univ-dossier'
                    ? 'repository'
                    : activeModuleId === 'univ-export'
                    ? 'verification-queue'
                    : activeModuleId === 'univ-drop'
                    ? 'quick-upload'
                    : 'ssr-matrix'
                }
              />
            ) : activeModuleId === 'news-notices' || activeModuleId === 'website-news' ? (
              <NewsNoticesAdmin />
            ) : activeModuleId === 'approval-flow' ? (
              <ApprovalFlowModule />
            ) : activeModuleId === 'manage-users' || activeModuleId === 'setup-manage-users' || activeModuleId === 'user-roles' ? (
              <ManageUsersModule />
            ) : activeModuleId.startsWith('naac-') ? (
              <NaacDmsWorkspace initialRole={getInitialNaacRole(activeModuleId)} />
            ) : (
              <ModulePlaceholder 
                moduleId={activeModuleId} 
                moduleLabel={activeModuleLabel} 
              />
            )}
          </main>

          {/* Footer */}
          <Footer />
        </div>
      </div>
    </div>
  );
};
