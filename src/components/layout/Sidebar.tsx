import React, { useState, useEffect } from 'react';
import { 
  Home, 
  ChevronDown, 
  ChevronRight, 
  Circle, 
  Database,
  Search,
  ShoppingBag,
  Code2,
  Layers,
  Briefcase,
  X,
  FileText,
  Plus,
  Send,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  Workflow,
  Users,
  MessageSquare
} from 'lucide-react';
import { MenuItem } from '../../types/navigation';
import { getActiveTenant, CollegeTenant } from '../../data/tenantData';
import { getStoredNaacCycles, NaacSsrCycle } from '../../data/naacDmsData';
import {
  getStoredFeedbackForms,
  getVisibleFeedbackForms,
  FeedbackForm,
} from '../../data/feedbackData';
import { getStoredAuthUser } from '../../services/authService';

export interface SidebarProps {
  activeItem: string;
  onSelectMenuItem: (id: string, label: string) => void;
  isOpen: boolean;
  onClose?: () => void;
  portalRole?: 'superadmin' | 'collegeadmin';
}

import { getStoredStudioTemplates } from '../../data/mockStudioData';

export const facultyMenuItems: MenuItem[] = [
  {
    id: 'naac-faculty',
    label: 'Quick Proof Drop',
    icon: 'file',
  },
  {
    id: 'faculty-evidence',
    label: 'My Evidence',
    icon: 'layers',
  },
];

export const programCoordinatorMenuItems: MenuItem[] = [
  {
    id: 'naac-aqar',
    label: 'AQAR',
    icon: 'file',
  },
  {
    id: 'naac-ssr',
    label: 'SSR Cycles',
    icon: 'layers',
  },
  {
    id: 'naac-dvv',
    label: 'DVV',
    icon: 'check',
  },
];


export const schoolCoordinatorMenuItems: MenuItem[] = [
  {
    id: 'school-readiness',
    label: 'NAAC Readiness',
    icon: 'home',
  },
  {
    id: 'school-queue',
    label: 'Department Review Queue',
    icon: 'layers',
  },
  {
    id: 'school-departments',
    label: 'Academic Programs',
    icon: 'circle',
  },
  {
    id: 'school-revisions',
    label: 'Revision Requests',
    icon: 'alert',
  },
  {
    id: 'school-forwarded',
    label: 'Forwarded to University',
    icon: 'send',
  },
];

export const universityCoordinatorMenuItems: MenuItem[] = [
  {
    id: 'univ-dashboard',
    label: 'Executive Dashboard',
    icon: 'home',
  },
  {
    id: 'univ-heatmap',
    label: '5 Constituent Colleges',
    icon: 'layers',
  },
  {
    id: 'univ-drop',
    label: 'Quick Proof Drop',
    icon: 'circle',
  },
  {
    id: 'univ-dossier',
    label: 'Master SSR Evidence',
    icon: 'database',
  },
  {
    id: 'univ-export',
    label: 'Export NAAC Dossier',
    icon: 'briefcase',
  },
];

export const superadminMenuItems: MenuItem[] = [
  {
    id: 'platform-overview',
    label: 'Platform Dashboard',
    icon: 'home',
  },
  {
    id: 'module-studio',
    label: 'Module Studio ⚡',
    icon: 'database',
  },
  {
    id: 'naac-dms',
    label: 'NAAC',
    icon: 'circle',
    children: [
      { id: 'naac-evidence-repository', label: 'Evidence Repository' },
      { id: 'naac-evidence-repository', label: 'Evidence Repository' },
    { id: 'naac-quick-drop', label: 'Quick Evidence Drop' },
      { id: 'naac-framework-master', label: 'Framework Master' },
      { id: 'naac-criteria-allocation', label: 'Framework Allocation' },
      { id: 'naac-ssr-cycle', label: 'SSR Cycles' },
      { id: 'naac-aqar', label: 'AQAR' },
    ],
  },
  {
    id: 'feedback-module',
    label: 'Feedback',
    icon: 'message-square',
  },
  {
    id: 'developers-area',
    label: 'Developers Area',
    icon: 'code',
    children: [
      { id: 'dev-importer', label: 'Convert Design (AI) ✨' },
      { id: 'dev-appearance', label: 'Website Appearance (CSS)' },
      { id: 'dev-header', label: 'Header' },
      { id: 'dev-footer', label: 'Footer' },
    ],
  },
  {
    id: 'tenant-management',
    label: 'Colleges & SaaS Tenants',
    icon: 'circle',
  },
  {
    id: 'global-notifications',
    label: 'Notification Studio',
    icon: 'circle',
  },
  {
    id: 'schema-registry',
    label: 'Global Schema Registry',
    icon: 'circle',
  },
  {
    id: 'user-roles',
    label: 'User Roles & Access Control',
    icon: 'circle',
  },
  {
    id: 'careers',
    label: 'Careers',
    icon: 'briefcase',
    children: [
      { id: 'career-postings', label: 'Job Postings' },
      { id: 'career-responses', label: 'Job Posting Responses' },
    ],
  },
];

export const getCollegeAdminMenuItems = (): MenuItem[] => {
  const templates = getStoredStudioTemplates();

  const studioChildren = templates.map(t => ({
    id: `module-${t.schema.slug}`,
    label: t.schema.name || t.schema.slug,
  }));

  const defaultStudioChildren = [
    { id: 'module-awards', label: 'Awards & Recognitions' },
    { id: 'module-reports', label: 'Examination Reports' },
  ];

  const dynamicModules = studioChildren.length > 0 
    ? Array.from(new Map(studioChildren.map(item => [item.id, item])).values())
    : defaultStudioChildren;

  const menu: MenuItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: 'home',
    },
    {
      id: 'naac-dms',
      label: 'NAAC',
      icon: 'circle',
      children: [
        { id: 'naac-evidence-repository', label: 'Evidence Repository' },
        { id: 'naac-evidence-repository', label: 'Evidence Repository' },
    { id: 'naac-quick-drop', label: 'Quick Evidence Drop' },
        { id: 'naac-framework-master', label: 'Framework Master' },
        { id: 'naac-criteria-allocation', label: 'Framework Allocation' },
        { id: 'naac-ssr-cycle', label: 'SSR Cycles' },
        { id: 'naac-aqar', label: 'AQAR' },
      ],
    },
    {
      id: 'academics',
      label: 'Academics',
      icon: 'circle',
      children: [
        { id: 'academics-stream', label: 'Stream' },
        { id: 'academics-department', label: 'Departments' },
        { id: 'academics-program', label: 'Programs' },
        { id: 'academics-program-2', label: 'Programs 2' },
        { id: 'academics-subjects', label: 'Subjects' },
        { id: 'academics-courses', label: 'Courses (Coursework)' },
        { id: 'program-course-mapping-2', label: 'Department–Course Mapping' },
        { id: 'academics-bulk-import', label: 'Bulk Data Import' },
        { id: 'course-teacher-mapping', label: 'Course Teacher Mapping' },
      ],
    },
    {
      id: 'feedback-module',
      label: 'Feedback',
      icon: 'message-square',
    },
    {
      id: 'dynamic-modules-group',
      label: 'Dynamic Modules',
      icon: 'circle',
      children: dynamicModules,
    },
    {
      id: 'homepage',
      label: 'Home Page',
      icon: 'circle',
      children: [
        { id: 'news-notices', label: 'News And Notices' },
        { id: 'dynamic-popup', label: 'Dynamic Popup' },
        { id: 'home-slider', label: 'Home Slider' },
        { id: 'testimonials', label: 'Testimonials' },
      ],
    },
    {
      id: 'website-builder',
      label: 'Website Builder',
      icon: 'circle',
      children: [
        { id: 'webpage', label: 'Webpage' },
        { id: 'menu-builder', label: 'Menu Builder' },
      ],
    },
    {
      id: 'website',
      label: 'Website',
      icon: 'circle',
      children: [
        { id: 'photo-gallery', label: 'Photo Gallery' },
        { id: 'events', label: 'Events' },
        { id: 'activities', label: 'Activities' },
        { id: 'admission-enquiry', label: 'Website Admission Enquiry Form' },
        { id: 'staff', label: 'Staff' },
        { id: 'college-research', label: 'College Research' },
        { id: 'departments', label: 'Department' },
        { id: 'quick-links', label: 'Quick Links' },
        { id: 'nirf-showcase', label: 'NIRF Showcase' },
      ],
    },
    {
      id: 'careers',
      label: 'Careers',
      icon: 'briefcase',
      children: [
        { id: 'career-postings', label: 'Job Postings' },
        { id: 'career-responses', label: 'Job Posting Responses' },
      ],
    },
    {
      id: 'ecommerce',
      label: 'Ecommerce',
      icon: 'shopping-bag',
      children: [
        { id: 'ecommerce-dashboard', label: 'Dashboard' },
        { id: 'ecommerce-products', label: 'List of Products' },
        { id: 'ecommerce-offers', label: 'Offers & Coupons' },
        { id: 'ecommerce-categories', label: 'Categories' },
        { id: 'ecommerce-orders', label: 'Orders' },
      ],
    },
    {
      id: 'developers-area',
      label: 'Developers Area',
      icon: 'code',
      children: [
        { id: 'dev-importer', label: 'Convert Design (AI) ✨' },
        { id: 'dev-appearance', label: 'Website Appearance' },
        { id: 'dev-footer', label: 'Footer' },
        { id: 'dev-header', label: 'Header' },
        { id: 'file-manager', label: 'File Manager' },
        { id: 'dev-shortcode', label: 'ShortCode' },
        { id: 'dev-findreplace', label: 'Find and Replace' },
      ],
    },
    {
      id: 'setup-config',
      label: 'Setup/Config',
      icon: 'database',
      children: [
        { id: 'design-settings', label: 'Design Settings' },
        { id: 'card-builder-studio', label: 'Card Builder' },
        { id: 'module-studio', label: 'Custom Module Studio ⚡' },
        { id: 'setup-email-template', label: 'Email Template' },
        { id: 'setup-manage-users', label: 'Manage Users' },
        { id: 'approval-flow', label: 'Approval Flow' },
      ],
    },
  ];

  return menu;
};

export const initialMenuItems: MenuItem[] = getCollegeAdminMenuItems();

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeItem, 
  onSelectMenuItem,
  isOpen,
  onClose,
  portalRole = 'superadmin'
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTenant, setCurrentTenant] = useState<CollegeTenant>(getActiveTenant());
  const [cycles, setCycles] = useState<NaacSsrCycle[]>(() => getStoredNaacCycles());
  const [feedbackForms, setFeedbackForms] = useState<FeedbackForm[]>(() => getStoredFeedbackForms());
  const [authUser, setAuthUser] = useState(() => getStoredAuthUser());

  useEffect(() => {
    const handleTenantChange = () => {
      setCurrentTenant(getActiveTenant());
    };
    const handleCyclesChange = () => {
      setCycles(getStoredNaacCycles());
    };
    const handleFeedbackChange = () => {
      setFeedbackForms(getStoredFeedbackForms());
      setAuthUser(getStoredAuthUser());
      setOpenSubmenus((prev) => ({ ...prev, 'feedback-module': true }));
    };

    window.addEventListener('tenant-changed', handleTenantChange);
    window.addEventListener('naac-cycles-updated', handleCyclesChange);
    window.addEventListener('feedback-data-updated', handleFeedbackChange);
    window.addEventListener('institution-mode-changed', handleFeedbackChange);
    window.addEventListener('auth-changed', handleFeedbackChange);
    window.addEventListener('storage', handleCyclesChange);

    return () => {
      window.removeEventListener('tenant-changed', handleTenantChange);
      window.removeEventListener('naac-cycles-updated', handleCyclesChange);
      window.removeEventListener('feedback-data-updated', handleFeedbackChange);
      window.removeEventListener('institution-mode-changed', handleFeedbackChange);
      window.removeEventListener('auth-changed', handleFeedbackChange);
      window.removeEventListener('storage', handleCyclesChange);
    };
  }, []);

  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>({
    'naac-dms': true,
    'feedback-module': true,
    'developers-area': false,
    'dynamic-modules-group': false,
    'setup-config': false,
    ecommerce: false,
    homepage: false,
    website: false,
    'website-builder': false,
    careers: false,
  });

  const portalType = typeof window !== 'undefined' ? localStorage.getItem('college_cms_portal_type') : null;
  const isStudent = Boolean(authUser?.isStudent);
  const isNaacFaculty = !isStudent && portalType === 'naac-faculty';
  const isNaacProgram = !isStudent && portalType === 'naac-program';
  const isNaacSchool = !isStudent && portalType === 'naac-school';
  const isNaacUniversity = !isStudent && portalType === 'naac-university';

  const isSuperAdmin = !isStudent && portalRole === 'superadmin';

  const getNaacChildren = (cyclesList: NaacSsrCycle[]): MenuItem[] => [
    { id: 'naac-evidence-repository', label: 'Evidence Repository' },
    { id: 'naac-quick-drop', label: 'Quick Evidence Drop' },
    { id: 'naac-framework-master', label: 'Framework Master' },
    { id: 'naac-criteria-allocation', label: 'Framework Allocation' },
    { id: 'naac-ssr-cycle', label: 'SSR Cycles' },
    ...cyclesList.map((c) => {
      const cleanNum = c.cycleNumber.replace('NAAC ', '');
      const startYr = c.yearFrom ? c.yearFrom.split('-')[0] : '';
      const endYr = c.yearTo ? (c.yearTo.length > 2 ? c.yearTo.slice(-2) : c.yearTo) : '';
      const yearLabel = startYr && endYr ? ` (${startYr}-${endYr})` : '';
      return {
        id: `naac-cycle-${c.id}`,
        label: `${cleanNum}${yearLabel}`,
        isIndent: true,
      };
    }),
    { id: 'naac-aqar', label: 'AQAR' },
  ];

  const studentMenuItems: MenuItem[] = [
    {
      id: 'student-feedback',
      label: 'My Feedbacks',
      icon: 'message-square',
    },
  ];

  const rawMenuList = isStudent
    ? studentMenuItems
    : isNaacFaculty
    ? facultyMenuItems
    : isNaacProgram
    ? programCoordinatorMenuItems
    : isNaacSchool
    ? schoolCoordinatorMenuItems
    : isNaacUniversity
    ? universityCoordinatorMenuItems
    : isSuperAdmin
    ? superadminMenuItems
    : getCollegeAdminMenuItems();

  const getFeedbackChildren = (formsList: FeedbackForm[]): MenuItem[] => {
    const scopedForms = getVisibleFeedbackForms(formsList, authUser);
    return [
      { id: 'feedback-all', label: 'All Feedbacks' },
      ...scopedForms.map((f) => ({
        id: `feedback-form-${f.id}`,
        label: f.menuLabel || f.title,
        isIndent: true,
      })),
    ];
  };

  const menuList = rawMenuList.map((item) => {
    if (item.id === 'naac-dms') {
      return {
        ...item,
        children: getNaacChildren(cycles),
      };
    }
    if (item.id === 'feedback-module') {
      return {
        ...item,
        children: getFeedbackChildren(feedbackForms),
      };
    }
    return item;
  });

  const sidebarBg = 'bg-[#1d4ed8] text-white';

  const getActiveItemBg = (isActive: boolean) => {
    if (!isActive) return 'text-white/80 hover:text-white hover:bg-white/10 font-medium';
    return 'bg-[#2563eb] text-white shadow-xs font-bold ring-1 ring-white/20';
  };

  const toggleSubmenu = (id: string) => {
    setOpenSubmenus(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleItemClick = (id: string, label: string) => {
    onSelectMenuItem(id, label);
    if (onClose && typeof window !== 'undefined' && window.innerWidth < 1024) {
      onClose();
    }
  };

  const filteredMenuItems = menuList.filter(item => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const matchesLabel = item.label.toLowerCase().includes(query);
    const matchesChildren = item.children?.some(child => 
      child.label.toLowerCase().includes(query)
    );
    return matchesLabel || matchesChildren;
  });

  return (
    <aside 
      className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] h-full lg:h-auto lg:static lg:flex-shrink-0 flex flex-col transition-all duration-300 shadow-2xl lg:shadow-none ${sidebarBg} ${
        isOpen 
          ? 'translate-x-0 lg:w-64' 
          : '-translate-x-full lg:translate-x-0 lg:w-0 lg:overflow-hidden pointer-events-none lg:pointer-events-auto'
      }`}
      style={{ minHeight: 'calc(100vh - 4rem)' }}
    >
      {/* Mobile Drawer Header with Close Button */}
      <div className={`flex items-center justify-between px-4 py-3.5 border-b border-white/10 lg:hidden shrink-0`}>
        <div className="flex items-center gap-2 min-w-0 pr-2">
          <div className="w-7 h-7 rounded-lg bg-white/10 text-white flex items-center justify-center font-black text-xs shrink-0">
            {isNaacProgram ? '📋' : isNaacSchool ? '🏫' : isNaacUniversity ? '🏛️' : isSuperAdmin ? '⚡' : '🏛️'}
          </div>
          <span className="font-bold text-sm text-white truncate">
            {isNaacProgram ? 'Program Coordinator' : isNaacSchool ? 'College Dean' : isNaacUniversity ? 'University IQAC' : isSuperAdmin ? 'White Code Master Console' : currentTenant.name}
          </span>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
          title="Close Navigation"
          aria-label="Close Navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Role-Specific Institutional Badge Header in Sidebar */}
      {isStudent && authUser && (
        <div className="p-3.5 pb-1 shrink-0">
          <div className="bg-blue-900/60 border border-blue-400/30 rounded-xl p-3 flex items-center gap-2.5 shadow-2xs">
            <div className="w-8 h-8 rounded-lg bg-blue-800 text-white flex items-center justify-center font-bold text-xs shrink-0 border border-blue-400/30">
              🎓
            </div>
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase text-blue-200 tracking-wider">
                Student Portal
              </span>
              <span className="block text-xs font-bold text-white truncate">
                {authUser.name}
              </span>
              <span className="block text-[10px] text-blue-100/80 truncate mt-0.5">
                {[authUser.studentProgram, authUser.studentYear, authUser.studentDivision]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </div>
          </div>
        </div>
      )}

      {isNaacFaculty && (
        <div className="p-3.5 pb-0 shrink-0">
          <div className="bg-blue-900/60 border border-blue-400/30 rounded-xl p-3 flex items-center gap-2.5 shadow-2xs">
            <div className="w-8 h-8 rounded-lg bg-blue-800 text-white flex items-center justify-center font-bold text-xs shrink-0 border border-blue-400/30">
              🎓
            </div>
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase text-blue-200 tracking-wider">
                Faculty Member
              </span>
              <span className="block text-xs font-bold text-white truncate">
                Dr. Ramesh Gupta (CSE)
              </span>
            </div>
          </div>
        </div>
      )}

      {isNaacProgram && (
        <div className="p-3.5 pb-0 shrink-0">
          <div className="bg-blue-900/60 border border-blue-400/30 rounded-xl p-3 flex items-center gap-2.5 shadow-2xs">
            <div className="w-8 h-8 rounded-lg bg-blue-800 text-white flex items-center justify-center font-bold text-xs shrink-0 border border-blue-400/30">
              📋
            </div>
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase text-blue-200 tracking-wider">
                Program Coordinator
              </span>
              <span className="block text-xs font-bold text-white truncate">
                B.Tech CSE Department
              </span>
            </div>
          </div>
        </div>
      )}

      {isNaacSchool && (
        <div className="p-3.5 pb-0 shrink-0">
          <div className="bg-blue-900/60 border border-blue-400/30 rounded-xl p-3 flex items-center gap-2.5 shadow-2xs">
            <div className="w-8 h-8 rounded-lg bg-blue-800 text-white flex items-center justify-center font-bold text-xs shrink-0 border border-blue-400/30">
              🏫
            </div>
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase text-blue-200 tracking-wider">
                College Dean
              </span>
              <span className="block text-xs font-bold text-white truncate">
                College of Technology
              </span>
            </div>
          </div>
        </div>
      )}

      {isNaacUniversity && (
        <div className="p-3.5 pb-0 shrink-0">
          <div className="bg-blue-900/60 border border-blue-400/30 rounded-xl p-3 flex items-center gap-2.5 shadow-2xs">
            <div className="w-8 h-8 rounded-lg bg-blue-800 text-white flex items-center justify-center font-bold text-xs shrink-0 border border-blue-400/30">
              🏛️
            </div>
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase text-blue-200 tracking-wider">
                University IQAC
              </span>
              <span className="block text-xs font-bold text-white truncate">
                Master SSR Directorate
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Module Search Input */}
      {!isStudent && (
        <div className="p-3.5 shrink-0">
          <div className="relative">
            <input
              type="text"
              placeholder={
                isNaacProgram ? "Search department..." : 
                isNaacSchool ? "Search school..." : 
                isNaacUniversity ? "Search university..." : 
                "Search modules..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs rounded-lg pl-3 pr-8 py-2 bg-white/15 text-white placeholder-white/60 border border-white/20 focus:outline-none focus:ring-2 focus:ring-white/30"
            />
            <Search className="w-3.5 h-3.5 absolute right-2.5 top-2.5 pointer-events-none text-white/50" />
          </div>
        </div>
      )}

      {/* Menu items */}
      <nav className="flex-1 px-3 py-1 space-y-1 overflow-y-auto">
        {filteredMenuItems.map((item) => {
          const hasChildren = Boolean(item.children && item.children.length > 0);
          const isSubOpen = Boolean(openSubmenus[item.id]);
          const isActive = 
            activeItem === item.id || 
            (item.id === 'naac-dms' && activeItem.startsWith('naac-')) ||
            (item.id === 'feedback-module' && activeItem.startsWith('feedback-')) ||
            (isNaacUniversity && (activeItem === 'naac-university' || !activeItem) && item.id === 'univ-dashboard') ||
            (isNaacSchool && (activeItem === 'naac-school' || !activeItem) && item.id === 'school-queue') ||
            (isNaacProgram && (activeItem === 'naac-program' || !activeItem) && item.id === 'naac-aqar');

          return (
            <div key={item.id} className="space-y-1">
              <button
                onClick={() => {
                  if (hasChildren) {
                    toggleSubmenu(item.id);
                    if (item.id === 'naac-dms' && !activeItem.startsWith('naac-')) {
                      handleItemClick('naac-ssr-cycle', 'All Cycles');
                    }
                    if (item.id === 'feedback-module' && !activeItem.startsWith('feedback-')) {
                      handleItemClick('feedback-all', 'All Feedbacks');
                    }
                  } else {
                    handleItemClick(item.id, item.label);
                  }
                }}
                className={`w-full text-left px-3 py-2 rounded-lg flex items-center justify-between text-xs font-semibold transition-colors cursor-pointer ${getActiveItemBg(isActive)}`}
              >
                <div className="flex items-center gap-2.5">
                  {item.icon === 'home' && <Home className="w-4 h-4 shrink-0" />}
                  {item.icon === 'file' && <FileText className="w-4 h-4 shrink-0" />}
                  {item.icon === 'plus' && <Plus className="w-4 h-4 shrink-0" />}
                  {item.icon === 'send' && <Send className="w-4 h-4 shrink-0" />}
                  {item.icon === 'alert' && <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />}
                  {item.icon === 'check' && <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />}
                  {item.icon === 'book' && <BookOpen className="w-4 h-4 shrink-0" />}
                  {item.icon === 'shopping-bag' && <ShoppingBag className="w-4 h-4 shrink-0" />}
                  {item.icon === 'database' && <Database className="w-4 h-4 shrink-0" />}
                  {item.icon === 'code' && <Code2 className="w-4 h-4 shrink-0" />}
                  {item.icon === 'circle' && <Circle className="w-4 h-4 stroke-[2] shrink-0" />}
                  {item.icon === 'layers' && <Layers className="w-4 h-4 shrink-0" />}
                  {item.icon === 'workflow' && <Workflow className="w-4 h-4 shrink-0" />}
                  {item.icon === 'users' && <Users className="w-4 h-4 shrink-0" />}
                  {item.icon === 'briefcase' && <Briefcase className="w-4 h-4 shrink-0" />}
                  {item.icon === 'message-square' && <MessageSquare className="w-4 h-4 shrink-0" />}
                  <span className="truncate">{item.label}</span>
                </div>
                {hasChildren && (
                  <span className="shrink-0 ml-1">
                    {isSubOpen ? (
                      <ChevronDown className={`w-4 h-4 ${isNaacProgram ? 'text-gray-400' : 'text-white/70'}`} />
                    ) : (
                      <ChevronRight className={`w-4 h-4 ${isNaacProgram ? 'text-gray-400' : 'text-white/70'}`} />
                    )}
                  </span>
                )}
              </button>


              {/* Submenu render */}
              {hasChildren && isSubOpen && (
                <div className="pl-6 space-y-1 py-1">
                  {item.children?.map((child) => {
                    const isChildActive = activeItem === child.id;
                    return (
                      <button
                        key={child.id}
                        onClick={() => handleItemClick(child.id, child.label)}
                        className={`w-full text-left px-3 py-1.5 rounded-md text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          isChildActive
                            ? 'bg-white/20 text-white font-semibold'
                            : 'text-white/80 hover:text-white hover:bg-white/10'
                        } ${child.isIndent ? 'pl-5 text-[11px]' : ''}`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {child.isIndent ? (
                            <span className="text-white/50 text-[11px] font-mono shrink-0 select-none">↳</span>
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-white/70 inline-block shrink-0"></span>
                          )}
                          <span className="truncate">{child.label}</span>
                        </div>
                        {child.badge && (
                          <span className="px-1.5 py-0.5 text-[9px] font-bold rounded-sm bg-emerald-400/25 text-emerald-200 border border-emerald-400/30 uppercase tracking-wider shrink-0">
                            {child.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
};
