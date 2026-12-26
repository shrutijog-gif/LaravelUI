/**
 * Approver Flow Data Engine
 * Enterprise Multi-Tier Configurable Workflow for Academic & Administrative Submissions
 * Powers NAAC Document Submissions across:
 * 1. Affiliated College (College ──▶ Academic Departments)
 * 2. Multi-College University (University ──▶ Constituent Colleges ──▶ Departments / Programs)
 * 3. Educational Society / Institute (Institute ──▶ Departments ──▶ Society Trustee)
 * 
 * 100% Client-Side LocalStorage with Scope Isolation, List Persistence, and Live Event Synchronization.
 */

import { InstitutionDemoMode, getStoredInstitutionMode } from './institutionHierarchyData';
import { getStoredRoles, getStoredUsers, getRolesForActiveMode } from './userRoleData';

export type ApprovalModuleType =
  | 'naac'
  | 'naac_aqar'
  | 'departments'
  | 'faculty'
  | 'news_notices'
  | 'research'
  | 'testimonials'
  | 'webpage'
  | 'events'
  | 'careers';

export type ApproverRoleId =
  | 'faculty'
  | 'hod'
  | 'department_iqac'
  | 'dean'
  | 'coe'
  | 'college_iqac'
  | 'university_iqac'
  | 'institute_iqac'
  | 'principal'
  | 'director'
  | 'trustee'
  | 'registrar'
  | 'vice_chancellor'
  | 'custom';

export interface ApproverRoleOption {
  id: string;
  label: string;
  defaultPersonName: string;
  levelBadge: string;
  avatarIcon: string;
  description: string;
}

export interface RoleUserOption {
  id: string;
  name: string;
  title: string;
  departmentOrSchool?: string;
}

/**
 * Users mapped to each Approver Role for intuitive selection
 */
export const USERS_BY_ROLE: Record<string, RoleUserOption[]> = {
  faculty: [
    { id: 'u-ramesh', name: 'Dr. Ramesh Gupta', title: 'Assistant Professor', departmentOrSchool: 'Dept. of Computer Science' },
    { id: 'u-priya', name: 'Dr. Priya Desai', title: 'Associate Professor', departmentOrSchool: 'Dept. of Management' },
    { id: 'u-suresh', name: 'Prof. Suresh Kumar', title: 'Assistant Professor', departmentOrSchool: 'Dept. of Electrical Engg' },
  ],
  hod: [
    { id: 'u-anita', name: 'Prof. Anita Verma', title: 'Program Coordinator / HOD', departmentOrSchool: 'B.Tech CSE' },
    { id: 'u-raman', name: 'Dr. K. Raman', title: 'HOD', departmentOrSchool: 'AI & Data Science' },
    { id: 'u-pillai', name: 'Dr. V. Pillai', title: 'HOD', departmentOrSchool: 'Electronics & Comm' },
    { id: 'u-goel', name: 'Prof. R. K. Goel', title: 'HOD', departmentOrSchool: 'MBA Studies' },
    { id: 'u-neha', name: 'Dr. Neha Agarwal', title: 'HOD', departmentOrSchool: 'Commerce & Financial Markets' },
    { id: 'u-sharma', name: 'Dr. Anita Sharma', title: 'HOD', departmentOrSchool: 'Dept. of Commerce' },
  ],
  dean: [
    { id: 'u-rajesh', name: 'Dr. Rajesh Sharma', title: 'College Dean', departmentOrSchool: 'College of Technology & Engineering' },
    { id: 'u-sunita', name: 'Dr. Sunita Singhania', title: 'College Dean', departmentOrSchool: 'College of Commerce & Business Studies' },
    { id: 'u-manisha', name: 'Prof. Manisha Patil', title: 'College Dean', departmentOrSchool: 'College of Design & Media Arts' },
    { id: 'u-arvind', name: 'Dr. Arvind Joshi', title: 'College Dean', departmentOrSchool: 'College of Pharmacy & Life Sciences' },
    { id: 'u-michael', name: 'Chef Michael D\'Souza', title: 'College Dean', departmentOrSchool: 'College of Hospitality & Culinary Studies' },
  ],
  department_iqac: [
    { id: 'u-auto-suniti', name: 'Dr. Suniti Sen', title: 'Department IQAC Coordinator', departmentOrSchool: 'Department IQAC' },
  ],
  coe: [
    { id: 'u-auto-coe', name: 'Dr. K. Raman', title: 'Controller of Examinations (CoE)', departmentOrSchool: 'Examination Cell' },
  ],
  college_iqac: [
    { id: 'u-vikram', name: 'Dr. Vikram Malhotra', title: 'College IQAC Coordinator', departmentOrSchool: 'College IQAC' },
    { id: 'u-nair-iqac', name: 'Dr. S. K. Nair', title: 'IQAC Dy. Coordinator', departmentOrSchool: 'Quality Cell' },
  ],
  university_iqac: [
    { id: 'u-vikram-univ', name: 'Dr. Vikram Malhotra', title: 'Central University IQAC Director', departmentOrSchool: 'Central Directorate' },
    { id: 'u-suniti-univ', name: 'Dr. Suniti Sen', title: 'Joint Director IQAC', departmentOrSchool: 'Accreditation Directorate' },
  ],
  institute_iqac: [
    { id: 'u-vikram-inst', name: 'Dr. Vikram Malhotra', title: 'Institute IQAC Coordinator', departmentOrSchool: 'Institute Quality Cell' },
  ],
  principal: [
    { id: 'u-rajesh-p', name: 'Dr. Rajesh Sharma', title: 'College Principal', departmentOrSchool: 'Principal Office' },
    { id: 'u-meenakshi', name: 'Dr. Meenakshi Sundaram', title: 'Vice Principal', departmentOrSchool: 'Academic Administration' },
  ],
  director: [
    { id: 'u-rajesh-d', name: 'Dr. Rajesh Sharma', title: 'Institute Director', departmentOrSchool: 'Directorate' },
  ],
  trustee: [
    { id: 'u-singhania', name: 'Shri. M. K. Singhania', title: 'General Secretary / Trustee', departmentOrSchool: 'Governing Board of Trustees' },
    { id: 'u-patel', name: 'Dr. P. B. Patel', title: 'Governing Council Member', departmentOrSchool: 'Executive Council' },
  ],
  registrar: [
    { id: 'u-nair-reg', name: 'Prof. S. K. Nair', title: 'University Registrar', departmentOrSchool: 'Office of the Registrar' },
  ],
  vice_chancellor: [
    { id: 'u-sen-vc', name: 'Prof. (Dr.) A. K. Sen', title: 'Vice Chancellor / Provost', departmentOrSchool: 'Office of the Vice Chancellor' },
  ],
  custom: [
    { id: 'u-custom', name: 'Designated User', title: 'Appointed Officer', departmentOrSchool: 'Institutional Office' },
  ],
};

/**
 * Roles specifically configured for each institutional track
 */
export const TRACK_APPROVER_ROLES: Record<InstitutionDemoMode, ApproverRoleOption[]> = {
  affiliated_college: [
    {
      id: 'hod',
      label: 'Department HOD / Head',
      defaultPersonName: 'Dr. Anita Sharma',
      levelBadge: 'L1 Dept Reviewer',
      avatarIcon: '📋',
      description: 'Verifies departmental accuracy, completeness, and student attainments',
    },
    {
      id: 'department_iqac',
      label: 'Department IQAC Coordinator',
      defaultPersonName: 'Dr. Meera Kulkarni',
      levelBadge: 'L1 Dept IQAC',
      avatarIcon: '🛡️',
      description: 'Coordinates departmental NAAC evidence compilation and reviews faculty submissions',
    },
    {
      id: 'college_iqac',
      label: 'College IQAC Coordinator',
      defaultPersonName: 'Dr. Vikram Malhotra',
      levelBadge: 'L2 Quality Directorate',
      avatarIcon: '🛡️',
      description: 'Reviews SSR metric compliance, audit readiness, and benchmarks',
    },
    {
      id: 'principal',
      label: 'College Principal',
      defaultPersonName: 'Dr. Rajesh Sharma',
      levelBadge: 'L3 Head of Institution',
      avatarIcon: '🏛️',
      description: 'Apex institutional sign-off and public statutory release',
    },
    {
      id: 'custom',
      label: 'Other / Custom Role...',
      defaultPersonName: 'Institutional Appointee',
      levelBadge: 'Custom Authority',
      avatarIcon: '⚙️',
      description: 'User-specified designation (e.g. Academic Coordinator, Criteria Lead)',
    },
  ],

  autonomous_college: [
    {
      id: 'hod',
      label: 'Department HOD / BoS Chairperson',
      defaultPersonName: 'Dr. Neha Agarwal',
      levelBadge: 'L1 Dept / BoS',
      avatarIcon: '📋',
      description: 'Verifies departmental syllabus revisions, BoS minutes, and academic proofs',
    },
    {
      id: 'department_iqac',
      label: 'Department IQAC Coordinator',
      defaultPersonName: 'Dr. Suniti Sen',
      levelBadge: 'L1 Dept IQAC',
      avatarIcon: '🛡️',
      description: 'Compiles autonomous departmental evidence and validates NAAC readiness',
    },
    {
      id: 'coe',
      label: 'Controller of Examinations (CoE)',
      defaultPersonName: 'Dr. K. Raman',
      levelBadge: 'L2 Exam Authority',
      avatarIcon: '📝',
      description: 'Certifies autonomous examination reforms, CIE schedules, and pass percentages',
    },
    {
      id: 'college_iqac',
      label: 'Autonomous IQAC Coordinator',
      defaultPersonName: 'Dr. Vikram Malhotra',
      levelBadge: 'L2 Quality Directorate',
      avatarIcon: '🛡️',
      description: 'Reviews Autonomous College NAAC SSR metrics and audit compliance',
    },
    {
      id: 'principal',
      label: 'Principal',
      defaultPersonName: 'Dr. Vandana Joshi',
      levelBadge: 'L3 Head of Institution',
      avatarIcon: '🏛️',
      description: 'Apex institutional & Academic Council sign-off for SSR release',
    },
    {
      id: 'custom',
      label: 'Other / Custom Role...',
      defaultPersonName: 'Institutional Appointee',
      levelBadge: 'Custom Authority',
      avatarIcon: '⚙️',
      description: 'User-specified designation (e.g. Dean Academics, Academic Council Member)',
    },
  ],

  multi_college_university: [
    {
      id: 'hod',
      label: 'Program Coordinator / HOD',
      defaultPersonName: 'Prof. Anita Verma',
      levelBadge: 'L1 Program Level',
      avatarIcon: '📋',
      description: 'Reviews program-level data and endorses to constituent college dean',
    },
    {
      id: 'dean',
      label: 'Constituent College Dean / Principal',
      defaultPersonName: 'Dr. Rajesh Sharma',
      levelBadge: 'L2 College Authority',
      avatarIcon: '🏛️',
      description: 'Constituent college approval across engineering, management, or arts',
    },
    {
      id: 'university_iqac',
      label: 'Central University IQAC Director',
      defaultPersonName: 'Dr. Vikram Malhotra',
      levelBadge: 'L3 Central Directorate',
      avatarIcon: '🛡️',
      description: 'Multi-college consolidation, audit validation, and SSR Dossier lock',
    },
    {
      id: 'registrar',
      label: 'University Registrar',
      defaultPersonName: 'Prof. S. K. Nair',
      levelBadge: 'L4 Statutory Sign-off',
      avatarIcon: '📜',
      description: 'Statutory compliance and administrative sign-off',
    },
    {
      id: 'vice_chancellor',
      label: 'Vice Chancellor / Provost',
      defaultPersonName: 'Prof. (Dr.) A. K. Sen',
      levelBadge: 'L5 Apex Executive',
      avatarIcon: '👑',
      description: 'Apex executive approval for university-wide disclosures',
    },
    {
      id: 'custom',
      label: 'Other / Custom Role...',
      defaultPersonName: 'University Appointee',
      levelBadge: 'Custom Authority',
      avatarIcon: '⚙️',
      description: 'User-specified designation (e.g. Controller of Examinations, Dean of Research)',
    },
  ],

  educational_institute: [
    {
      id: 'hod',
      label: 'Department Head (HOD)',
      defaultPersonName: 'Dr. Anita Sharma',
      levelBadge: 'L1 Dept Reviewer',
      avatarIcon: '📋',
      description: 'Verifies syllabus completion, lab logs, and departmental metrics',
    },
    {
      id: 'director',
      label: 'Institute Director / Principal',
      defaultPersonName: 'Dr. Rajesh Sharma',
      levelBadge: 'L2 Institute Head',
      avatarIcon: '🏛️',
      description: 'Academic and campus-level executive sign-off',
    },
    {
      id: 'trustee',
      label: 'Society General Secretary / Trustee',
      defaultPersonName: 'Shri. M. K. Singhania',
      levelBadge: 'L3 Governance Trust',
      avatarIcon: '🏢',
      description: 'Management trust board sign-off and statutory endorsement',
    },
    {
      id: 'custom',
      label: 'Other / Custom Role...',
      defaultPersonName: 'Society Appointee',
      levelBadge: 'Custom Authority',
      avatarIcon: '⚙️',
      description: 'User-specified designation (e.g. Governing Council Member, Trust Auditor)',
    },
  ],
};

export const SYSTEM_APPROVER_ROLES: ApproverRoleOption[] = TRACK_APPROVER_ROLES.multi_college_university;

export interface ApprovalStage {
  id: string;
  stepNumber: number;
  title: string;
  roleId: ApproverRoleId | string;
  roleLabel: string;
  userId?: string;
  personName: string;
  userIds?: string[];
  personNames?: string[];
  multiApproverRule?: 'any_one' | 'all';
  isCustomRole?: boolean;
  customRoleTitle?: string;
  actionRequired: 'review_endorse' | 'final_verify_lock';
  allowRejectionNotes: boolean;
  canEditEvidence: boolean;
  autoNotifyNext: boolean;
  slaDays: number;
}

export interface ApprovalWorkflowConfig {
  id?: string;
  workflowTitle?: string; // e.g. "Standard 3-Tier Academic Verification Flow"
  moduleId: ApprovalModuleType;
  institutionMode: InstitutionDemoMode;
  scopeTargetId: string; // 'all' or specific constituent college/school id
  scopeTargetName: string; // 'All 5 Constituent Colleges (Default Policy)' or 'College of Technology & Engineering'
  moduleName: string;
  moduleDescription: string;
  isEnabled: boolean;
  activePreset: string;
  autoPublishOnFinalApproval: boolean;
  requireRevisionFeedback: boolean;
  allowAuthorWithdrawal: boolean;
  updatedAt: string;
  stages: ApprovalStage[];
}

export const DEFAULT_PRESEEDED_WORKFLOWS: ApprovalWorkflowConfig[] = [
  {
    id: 'wf-univ-default',
    workflowTitle: 'ITM Skills University 3-Tier SSR Approval',
    moduleId: 'naac',
    institutionMode: 'multi_college_university',
    scopeTargetId: 'all',
    scopeTargetName: 'All 3 Constituent Colleges (Default Policy)',
    moduleName: 'NAAC: SSR',
    moduleDescription: 'Standard university-wide multi-tier compliance sequence.',
    isEnabled: true,
    activePreset: 'custom',
    autoPublishOnFinalApproval: true,
    requireRevisionFeedback: true,
    allowAuthorWithdrawal: true,
    updatedAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    stages: [
      {
        id: 'stg-1',
        stepNumber: 1,
        title: 'Step 1 Approval',
        roleId: 'hod',
        roleLabel: 'Program Coordinator / HOD',
        userId: 'u-anita',
        personName: 'Prof. Anita Verma',
        isCustomRole: false,
        actionRequired: 'review_endorse',
        allowRejectionNotes: true,
        canEditEvidence: false,
        autoNotifyNext: true,
        slaDays: 3,
      },
      {
        id: 'stg-2',
        stepNumber: 2,
        title: 'Step 2 Approval',
        roleId: 'college_iqac',
        roleLabel: 'College IQAC Coordinator',
        userId: 'u-rajesh',
        personName: 'College IQAC Coordinator',
        isCustomRole: false,
        actionRequired: 'review_endorse',
        allowRejectionNotes: true,
        canEditEvidence: false,
        autoNotifyNext: true,
        slaDays: 3,
      },
    ],
  },
  {
    id: 'wf-univ-hod-upload',
    workflowTitle: 'HOD Upload -> College IQAC Coordinator',
    moduleId: 'naac',
    institutionMode: 'multi_college_university',
    scopeTargetId: 'all',
    scopeTargetName: 'All Constituent Colleges (Default Policy)',
    moduleName: 'NAAC: SSR',
    moduleDescription: 'Approval flow when Department Head uploads evidence.',
    isEnabled: true,
    activePreset: 'custom',
    autoPublishOnFinalApproval: true,
    requireRevisionFeedback: true,
    allowAuthorWithdrawal: true,
    updatedAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    stages: [
      {
        id: 'stg-hod-1',
        stepNumber: 1,
        title: 'Step 1 Approval',
        roleId: 'college_iqac',
        roleLabel: 'College IQAC Coordinator',
        userId: 'u-rajesh',
        personName: 'College IQAC Coordinator',
        isCustomRole: false,
        actionRequired: 'review_endorse',
        allowRejectionNotes: true,
        canEditEvidence: false,
        autoNotifyNext: true,
        slaDays: 3,
      },
    ],
  },
  {
    id: 'wf-univ-tech',
    workflowTitle: 'Engineering Constituent Fast-Track Approval',
    moduleId: 'naac',
    institutionMode: 'multi_college_university',
    scopeTargetId: 'school-eng',
    scopeTargetName: 'College of Engineering',
    moduleName: 'NAAC: SSR',
    moduleDescription: 'Custom fast-track engineering approval chain.',
    isEnabled: true,
    activePreset: 'custom',
    autoPublishOnFinalApproval: true,
    requireRevisionFeedback: true,
    allowAuthorWithdrawal: true,
    updatedAt: new Date(Date.now() - 3600000 * 24 * 4).toISOString(),
    stages: [
      {
        id: 'stg-t-1',
        stepNumber: 1,
        title: 'Step 1 Approval',
        roleId: 'hod',
        roleLabel: 'Program Coordinator / HOD',
        userId: 'u-raman',
        personName: 'Dr. K. Raman',
        isCustomRole: false,
        actionRequired: 'review_endorse',
        allowRejectionNotes: true,
        canEditEvidence: false,
        autoNotifyNext: true,
        slaDays: 2,
      },
      {
        id: 'stg-t-2',
        stepNumber: 2,
        title: 'Step 2 Approval',
        roleId: 'dean',
        roleLabel: 'Constituent College Dean / Principal',
        userId: 'u-rajesh',
        personName: 'Dr. Rajesh Sharma',
        isCustomRole: false,
        actionRequired: 'review_endorse',
        allowRejectionNotes: true,
        canEditEvidence: false,
        autoNotifyNext: true,
        slaDays: 2,
      },
      {
        id: 'stg-t-3',
        stepNumber: 3,
        title: 'Step 3 Approval',
        roleId: 'university_iqac',
        roleLabel: 'University IQAC Coordinator',
        userId: 'u-vikram-univ',
        personName: 'Dr. Vikram Malhotra',
        isCustomRole: false,
        actionRequired: 'final_verify_lock',
        allowRejectionNotes: true,
        canEditEvidence: true,
        autoNotifyNext: true,
        slaDays: 2,
      },
    ],
  },
  {
    id: 'wf-col-default',
    workflowTitle: 'Saraswati College Departmental Approval',
    moduleId: 'naac',
    institutionMode: 'affiliated_college',
    scopeTargetId: 'all',
    scopeTargetName: 'Saraswati College (All 5 Departments)',
    moduleName: 'NAAC: SSR',
    moduleDescription: 'Affiliated college departmental verification to IQAC and Principal.',
    isEnabled: true,
    activePreset: 'custom',
    autoPublishOnFinalApproval: true,
    requireRevisionFeedback: true,
    allowAuthorWithdrawal: true,
    updatedAt: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
    stages: [
      {
        id: 'stg-c-1',
        stepNumber: 1,
        title: 'Step 1 Approval',
        roleId: 'hod',
        roleLabel: 'Department HOD / Head',
        userId: 'u-sharma',
        personName: 'Dr. Anita Sharma',
        isCustomRole: false,
        actionRequired: 'review_endorse',
        allowRejectionNotes: true,
        canEditEvidence: false,
        autoNotifyNext: true,
        slaDays: 2,
      },
      {
        id: 'stg-c-2',
        stepNumber: 2,
        title: 'Step 2 Approval',
        roleId: 'college_iqac',
        roleLabel: 'College IQAC Coordinator',
        userId: 'u-vikram',
        personName: 'Dr. Vikram Malhotra',
        isCustomRole: false,
        actionRequired: 'review_endorse',
        allowRejectionNotes: true,
        canEditEvidence: true,
        autoNotifyNext: true,
        slaDays: 2,
      },
      {
        id: 'stg-c-3',
        stepNumber: 3,
        title: 'Step 3 Approval',
        roleId: 'principal',
        roleLabel: 'College Principal',
        userId: 'u-rajesh-p',
        personName: 'Dr. Rajesh Sharma',
        isCustomRole: false,
        actionRequired: 'final_verify_lock',
        allowRejectionNotes: true,
        canEditEvidence: false,
        autoNotifyNext: true,
        slaDays: 2,
      },
    ],
  },
  {
    id: 'wf-auto-default',
    workflowTitle: 'Horizon Autonomous College SSR & BoS Approval',
    moduleId: 'naac',
    institutionMode: 'autonomous_college',
    scopeTargetId: 'all',
    scopeTargetName: 'Horizon Autonomous College (All 6 Departments)',
    moduleName: 'NAAC: SSR',
    moduleDescription: 'Autonomous college verification via Dept HOD, Autonomous IQAC, and Principal.',
    isEnabled: true,
    activePreset: 'custom',
    autoPublishOnFinalApproval: true,
    requireRevisionFeedback: true,
    allowAuthorWithdrawal: true,
    updatedAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
    stages: [
      {
        id: 'stg-a-1',
        stepNumber: 1,
        title: 'Step 1 Approval',
        roleId: 'hod',
        roleLabel: 'Department HOD / BoS Chairperson',
        userId: 'u-auto-neha',
        personName: 'Dr. Neha Agarwal',
        isCustomRole: false,
        actionRequired: 'review_endorse',
        allowRejectionNotes: true,
        canEditEvidence: false,
        autoNotifyNext: true,
        slaDays: 2,
      },
      {
        id: 'stg-a-2',
        stepNumber: 2,
        title: 'Step 2 Approval',
        roleId: 'college_iqac',
        roleLabel: 'Autonomous IQAC Coordinator',
        userId: 'u-auto-vikram',
        personName: 'Dr. Vikram Malhotra',
        isCustomRole: false,
        actionRequired: 'review_endorse',
        allowRejectionNotes: true,
        canEditEvidence: true,
        autoNotifyNext: true,
        slaDays: 2,
      },
      {
        id: 'stg-a-3',
        stepNumber: 3,
        title: 'Step 3 Approval',
        roleId: 'principal',
        roleLabel: 'Principal',
        userId: 'u-auto-principal',
        personName: 'Dr. Vandana Joshi',
        isCustomRole: false,
        actionRequired: 'final_verify_lock',
        allowRejectionNotes: true,
        canEditEvidence: false,
        autoNotifyNext: true,
        slaDays: 2,
      },
    ],
  },
  {
    id: 'wf-inst-default',
    workflowTitle: 'Society News & Public Notices Approval',
    moduleId: 'news_notices',
    institutionMode: 'educational_institute',
    scopeTargetId: 'all',
    scopeTargetName: 'Gyanodaya Education Society (Central Trust)',
    moduleName: 'News & Notices',
    moduleDescription: 'Society-level public notices and central portal publishing flow.',
    isEnabled: true,
    activePreset: 'custom',
    autoPublishOnFinalApproval: true,
    requireRevisionFeedback: true,
    allowAuthorWithdrawal: true,
    updatedAt: new Date(Date.now() - 3600000 * 24 * 7).toISOString(),
    stages: [
      {
        id: 'stg-i-1',
        stepNumber: 1,
        title: 'Step 1 Approval',
        roleId: 'director',
        roleLabel: 'Institute Director / Principal',
        userId: 'u-rajesh-d',
        personName: 'Dr. Rajesh Sharma',
        isCustomRole: false,
        actionRequired: 'review_endorse',
        allowRejectionNotes: true,
        canEditEvidence: false,
        autoNotifyNext: true,
        slaDays: 2,
      },
      {
        id: 'stg-i-2',
        stepNumber: 2,
        title: 'Step 2 Approval',
        roleId: 'trustee',
        roleLabel: 'Society General Secretary / Trustee',
        userId: 'u-singhania',
        personName: 'Shri. M. K. Singhania',
        isCustomRole: false,
        actionRequired: 'final_verify_lock',
        allowRejectionNotes: true,
        canEditEvidence: true,
        autoNotifyNext: true,
        slaDays: 3,
      },
    ],
  },
];

const STORAGE_KEY_WORKFLOW_LIST = 'cms_approval_workflows_master_list';

/**
 * Get all configured workflows
 */
export const getAllStoredWorkflows = (): ApprovalWorkflowConfig[] => {
  if (typeof window === 'undefined') return DEFAULT_PRESEEDED_WORKFLOWS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_WORKFLOW_LIST);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        let changed = false;

        // Migrate legacy seeded institution titles/scopes from earlier demo versions to the 4-track galaxy
        const migratedList: ApprovalWorkflowConfig[] = parsed.map((w: ApprovalWorkflowConfig) => {
          let next = w;

          if (
            next.institutionMode === 'multi_college_university' &&
            next.stages?.some((s) => s.roleId === 'department_iqac')
          ) {
            changed = true;
            next = {
              ...next,
              stages: next.stages.map((s) =>
                s.roleId === 'department_iqac'
                  ? { ...s, roleId: 'hod', roleLabel: 'Department Head' }
                  : s
              ),
            };
          }

          // Migrate legacy Affiliated College default workflow naming
          if (
            next.institutionMode === 'affiliated_college' &&
            (next.scopeTargetName?.includes('Elite Autonomous College') ||
              next.workflowTitle?.includes('Elite Autonomous College') ||
              next.workflowTitle === 'Autonomous College Departmental Approval')
          ) {
            changed = true;
            next = {
              ...next,
              workflowTitle:
                next.workflowTitle?.includes('Elite Autonomous College') ||
                  next.workflowTitle === 'Autonomous College Departmental Approval' ||
                  !next.workflowTitle
                  ? 'Saraswati College Departmental Approval'
                  : next.workflowTitle,
              scopeTargetName: next.scopeTargetName?.includes('Elite Autonomous College')
                ? 'Saraswati College (All 5 Departments)'
                : next.scopeTargetName,
            };
          }

          // Migrate legacy Multi-College University naming to ITM Skills University (3 Constituent Colleges)
          if (next.institutionMode === 'multi_college_university') {
            if (next.scopeTargetName?.includes('All 5 Constituent Colleges')) {
              changed = true;
              next = {
                ...next,
                workflowTitle:
                  next.workflowTitle === 'University Standard 3-Tier SSR Approval'
                    ? 'ITM Skills University 3-Tier SSR Approval'
                    : next.workflowTitle,
                scopeTargetName: 'All 3 Constituent Colleges (Default Policy)',
              };
            }
            if (
              next.scopeTargetId === 'school-tech' ||
              next.scopeTargetName === 'College of Technology & Engineering' ||
              next.scopeTargetName === 'Apex College of Engineering'
            ) {
              changed = true;
              next = {
                ...next,
                scopeTargetId: 'school-eng',
                scopeTargetName: 'College of Engineering',
              };
            }
            if (next.scopeTargetName === 'Apex Business School') {
              changed = true;
              next = { ...next, scopeTargetId: 'school-biz', scopeTargetName: 'Business School' };
            }
            if (next.scopeTargetName === 'Apex College of Design & Media') {
              changed = true;
              next = { ...next, scopeTargetId: 'school-design', scopeTargetName: 'College of Design & Media' };
            }
          }

          // Backfill missing or blank workflowTitle on legacy stored workflows so Dashboard & Approver Flow always show real titles
          if (!next.workflowTitle || !next.workflowTitle.trim()) {
            changed = true;
            const defaultMatch = DEFAULT_PRESEEDED_WORKFLOWS.find((d) => d.id === next.id);
            next = {
              ...next,
              workflowTitle:
                defaultMatch?.workflowTitle ||
                (next.scopeTargetName && next.scopeTargetName !== 'all'
                  ? `${next.scopeTargetName} — Approval Flow`
                  : `${next.moduleName || 'NAAC: SSR'} Approval Flow`),
            };
          }

          // Migrate legacy module labels to concise module names
          if (next.moduleId === 'naac' && next.moduleName === 'NAAC Document Submissions') {
            changed = true;
            next = { ...next, moduleName: 'NAAC: SSR' };
          }
          if (next.moduleId === 'webpage' || next.moduleName === 'Webpage & Public Disclosures') {
            changed = true;
            next = { ...next, moduleId: 'news_notices', moduleName: 'News & Notices' };
          }

          // Migrate legacy Educational Institute default workflow away from NAAC & Elite branding
          if (
            next.institutionMode === 'educational_institute' &&
            (next.scopeTargetName?.includes('Elite Educational Institute') ||
              next.id === 'wf-inst-default')
          ) {
            if (next.moduleId === 'naac' || next.scopeTargetName?.includes('Elite Educational Institute')) {
              changed = true;
              next = {
                ...next,
                workflowTitle: 'Society News & Public Notices Approval',
                moduleId: 'news_notices',
                moduleName: 'News & Notices',
                scopeTargetName: 'Gyanodaya Education Society (Central Trust)',
              };
            }
          }

          return next;
        });

        // Ensure autonomous_college default workflow is seeded once for previously-initialized localStorage
        const autoSeedKey = 'cms_wf_autonomous_seeded_v1';
        if (!localStorage.getItem(autoSeedKey)) {
          localStorage.setItem(autoSeedKey, '1');
          const hasAutonomous = migratedList.some((w) => w.institutionMode === 'autonomous_college');
          if (!hasAutonomous) {
            const autoDef = DEFAULT_PRESEEDED_WORKFLOWS.find((w) => w.institutionMode === 'autonomous_college');
            if (autoDef) {
              migratedList.push(autoDef);
              changed = true;
            }
          }
        }

        if (changed) {
          localStorage.setItem(STORAGE_KEY_WORKFLOW_LIST, JSON.stringify(migratedList));
        }
        return migratedList;
      }
    }
    // Pre-seed default list
    localStorage.setItem(STORAGE_KEY_WORKFLOW_LIST, JSON.stringify(DEFAULT_PRESEEDED_WORKFLOWS));
    return DEFAULT_PRESEEDED_WORKFLOWS;
  } catch (e) {
    console.error('Failed reading workflows list:', e);
    return DEFAULT_PRESEEDED_WORKFLOWS;
  }
};

/**
 * Save or update a workflow in the master list
 */
export const saveWorkflowToList = (config: ApprovalWorkflowConfig): ApprovalWorkflowConfig => {
  const currentList = getAllStoredWorkflows();
  const workflowId = config.id || `wf-${Date.now()}`;
  const updatedItem: ApprovalWorkflowConfig = {
    ...config,
    id: workflowId,
    updatedAt: new Date().toISOString(),
  };

  const existingIndex = currentList.findIndex((item) => item.id === workflowId);
  let updatedList: ApprovalWorkflowConfig[];
  if (existingIndex >= 0) {
    updatedList = [...currentList];
    updatedList[existingIndex] = updatedItem;
  } else {
    updatedList = [updatedItem, ...currentList];
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY_WORKFLOW_LIST, JSON.stringify(updatedList));
    window.dispatchEvent(new CustomEvent('approval-workflow-changed', { detail: { workflow: updatedItem } }));
    window.dispatchEvent(new Event('storage'));
  }

  return updatedItem;
};

/**
 * Toggle Active / Inactive state on a workflow without deleting it
 */
export const toggleWorkflowEnabled = (
  workflowId: string,
  isEnabled: boolean
): ApprovalWorkflowConfig[] => {
  const currentList = getAllStoredWorkflows();
  const updatedList = currentList.map((item) =>
    item.id === workflowId
      ? { ...item, isEnabled, updatedAt: new Date().toISOString() }
      : item
  );
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY_WORKFLOW_LIST, JSON.stringify(updatedList));
    window.dispatchEvent(
      new CustomEvent('approval-workflow-changed', { detail: { toggledId: workflowId, isEnabled } })
    );
    window.dispatchEvent(new Event('storage'));
  }
  return updatedList;
};

/**
 * Delete a workflow from the list
 */
export const deleteWorkflowFromList = (workflowId: string): ApprovalWorkflowConfig[] => {
  const currentList = getAllStoredWorkflows();
  const updatedList = currentList.filter((item) => item.id !== workflowId);
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY_WORKFLOW_LIST, JSON.stringify(updatedList));
    window.dispatchEvent(new CustomEvent('approval-workflow-changed', { detail: { deletedId: workflowId } }));
    window.dispatchEvent(new Event('storage'));
  }
  return updatedList;
};

/**
 * Creates default 1-step workflow
 */
export const createInitialSingleStepWorkflow = (
  moduleId: ApprovalModuleType = 'naac',
  institutionMode?: InstitutionDemoMode,
  scopeTargetId: string = 'all',
  scopeTargetName: string = 'All Institutional Units',
  workflowTitle?: string
): ApprovalWorkflowConfig => {
  const mode = institutionMode || getStoredInstitutionMode();
  const roles = TRACK_APPROVER_ROLES[mode] || TRACK_APPROVER_ROLES.multi_college_university;
  const initialRole = roles[0]; // e.g. HOD
  const initialUserList = USERS_BY_ROLE[initialRole.id] || [];
  const initialUser = initialUserList[0]?.name || initialRole.defaultPersonName;

  const defaultTitle = workflowTitle || (
    scopeTargetId === 'all'
      ? `${mode === 'multi_college_university'
        ? 'University-Wide'
        : mode === 'autonomous_college'
          ? 'Autonomous College'
          : mode === 'affiliated_college'
            ? 'College-Wide'
            : 'Society-Wide'
      } Standard Approval Flow`
      : `${scopeTargetName} Custom Approval Flow`
  );

  return {
    id: `wf-${Date.now()}`,
    workflowTitle: defaultTitle,
    moduleId,
    institutionMode: mode,
    scopeTargetId,
    scopeTargetName,
    moduleName: moduleId === 'naac' ? 'NAAC: SSR' : moduleId === 'naac_aqar' ? 'NAAC: AQAR' : 'News & Notices',
    moduleDescription: 'Approver workflow sequence for document verification and publishing.',
    isEnabled: true,
    activePreset: 'custom',
    autoPublishOnFinalApproval: true,
    requireRevisionFeedback: true,
    allowAuthorWithdrawal: true,
    updatedAt: new Date().toISOString(),
    stages: [
      {
        id: `stage-${Date.now()}-1`,
        stepNumber: 1,
        title: 'Step 1 Approval',
        roleId: initialRole.id,
        roleLabel: initialRole.label,
        userId: initialUserList[0]?.id || 'u-default',
        personName: initialUser,
        isCustomRole: false,
        actionRequired: 'final_verify_lock',
        allowRejectionNotes: true,
        canEditEvidence: false,
        autoNotifyNext: true,
        slaDays: 2,
      },
    ],
  };
};

const STORAGE_KEY_PREFIX = 'cms_approval_workflow_v2';

const getStorageKey = (moduleId: string, institutionMode: string, scopeTargetId: string = 'all'): string => {
  return `${STORAGE_KEY_PREFIX}_${moduleId}_${institutionMode}_${scopeTargetId}`;
};

/**
 * Get stored approval workflow config for a given module, institution track, and scope
 */
export const getStoredWorkflowConfig = (
  moduleId: ApprovalModuleType = 'naac',
  institutionMode?: InstitutionDemoMode,
  scopeTargetId: string = 'all'
): ApprovalWorkflowConfig => {
  const mode = institutionMode || getStoredInstitutionMode();
  if (typeof window === 'undefined') {
    return createInitialSingleStepWorkflow(moduleId, mode, scopeTargetId);
  }
  try {
    const key = getStorageKey(moduleId, mode, scopeTargetId);
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.stages && parsed.stages.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed reading approval workflow config:', e);
  }

  return createInitialSingleStepWorkflow(moduleId, mode, scopeTargetId);
};

/**
 * Save approval workflow config to LocalStorage and dispatch sync events
 */
export const saveWorkflowConfig = (config: ApprovalWorkflowConfig): void => {
  if (typeof window === 'undefined') return;
  try {
    const mode = config.institutionMode || getStoredInstitutionMode();
    const scopeId = config.scopeTargetId || 'all';
    const updated: ApprovalWorkflowConfig = {
      ...config,
      institutionMode: mode,
      scopeTargetId: scopeId,
      updatedAt: new Date().toISOString(),
    };
    const key = getStorageKey(config.moduleId, mode, scopeId);
    localStorage.setItem(key, JSON.stringify(updated));

    // Also update in master list
    saveWorkflowToList(updated);

    // Also update legacy key for backward compatibility
    localStorage.setItem(`cms_approval_workflows_config_${config.moduleId}`, JSON.stringify(updated));

    window.dispatchEvent(
      new CustomEvent('approval-workflow-changed', {
        detail: {
          moduleId: config.moduleId,
          institutionMode: mode,
          scopeTargetId: scopeId,
          config: updated,
        },
      })
    );
    window.dispatchEvent(new Event('storage'));
  } catch (e) {
    console.error('Failed saving approval workflow config:', e);
  }
};

/**
 * Find the most specific active workflow for a given scope.
 * If no active workflow exists (deleted or marked Inactive), returns a disabled 0-stage config
 * so submissions publish directly without requiring approval.
 */
export const getResolvedWorkflowForScope = (
  moduleId: ApprovalModuleType = 'naac',
  schoolOrCollegeId?: string,
  institutionMode?: InstitutionDemoMode,
  uploaderRoleId?: string
): ApprovalWorkflowConfig => {
  const all = getAllStoredWorkflows();
  const mode = institutionMode || getStoredInstitutionMode();

  // Only consider active workflows belonging to the current institution mode
  const modeActiveWorkflows = all.filter(
    (w) => w.moduleId === moduleId && w.institutionMode === mode && w.isEnabled !== false && (w.stages?.length || 0) > 0
  );

  // 0. If uploaderRoleId is provided, match an active workflow configured for that uploader's path
  if (uploaderRoleId) {
    const targetFirstRole = uploaderRoleId === 'hod' ? 'college_iqac' : uploaderRoleId === 'faculty' ? 'hod' : undefined;
    if (targetFirstRole) {
      const roleMatched =
        (schoolOrCollegeId && schoolOrCollegeId !== 'all'
          ? modeActiveWorkflows.find((w) => w.scopeTargetId === schoolOrCollegeId && w.stages?.[0]?.roleId === targetFirstRole)
          : undefined) ||
        modeActiveWorkflows.find((w) => w.stages?.[0]?.roleId === targetFirstRole);
      if (roleMatched) return roleMatched;
    }
  }

  // 1. Exact match on module + institutionMode + schoolOrCollegeId
  if (schoolOrCollegeId && schoolOrCollegeId !== 'all') {
    const specific = modeActiveWorkflows.find((w) => w.scopeTargetId === schoolOrCollegeId);
    if (specific) return specific;
  }

  // 2. Match on module + institutionMode + 'all'
  const modeDefault = modeActiveWorkflows.find((w) => w.scopeTargetId === 'all');
  if (modeDefault) return modeDefault;

  // 3. Any other active workflow in the same institutionMode for this module
  if (modeActiveWorkflows[0]) return modeActiveWorkflows[0];

  // 4. No active workflow configured (deleted or set Inactive) -> direct submission, 0 approval steps
  return {
    id: `wf-inactive-${moduleId}-${mode}`,
    workflowTitle: 'No Active Approval Flow',
    moduleId,
    institutionMode: mode,
    scopeTargetId: schoolOrCollegeId || 'all',
    scopeTargetName: 'Direct Submission',
    moduleName: moduleId === 'naac' ? 'NAAC: SSR' : moduleId === 'naac_aqar' ? 'NAAC: AQAR' : 'General',
    moduleDescription: 'Approval flow is inactive or not configured; items are published directly.',
    isEnabled: false,
    activePreset: 'custom',
    autoPublishOnFinalApproval: true,
    requireRevisionFeedback: false,
    allowAuthorWithdrawal: true,
    updatedAt: new Date().toISOString(),
    stages: [],
  };
};

/**
 * Get ALL active users assigned to a role from Managed Users store (live synced across all colleges/departments).
 * Prioritizes users with Approver or Admin permission first, while still listing all active role holders.
 */
export const getDynamicUsersForRole = (roleId: string): RoleUserOption[] => {
  const activeUsers = getStoredUsers().filter(
    (u) =>
      u.status === 'active' &&
      (u.roleIds.includes(roleId) || (u.assignments || []).some((a) => a.roleId === roleId))
  );
  if (activeUsers.length > 0) {
    const isApproverPerm = (u: { assignments?: { roleId: string; permission?: string }[] }) =>
      (u.assignments || []).some(
        (a) => a.roleId === roleId && (a.permission === 'Approver' || a.permission === 'Admin')
      );
    const sorted = [...activeUsers].sort((a, b) => Number(isApproverPerm(b)) - Number(isApproverPerm(a)));
    return sorted.map((u) => {
      const matchingAssignment = (u.assignments || []).find((a) => a.roleId === roleId);
      const parts: string[] = [];
      if (matchingAssignment?.schoolName && matchingAssignment.schoolName !== 'All Colleges') {
        parts.push(matchingAssignment.schoolName);
      }
      if (matchingAssignment?.departmentName && matchingAssignment.departmentName !== 'All Departments') {
        parts.push(matchingAssignment.departmentName);
      }
      const scopeLabel = parts.length > 0 ? parts.join(' • ') : u.departmentOrSchool;
      return {
        id: u.id,
        name: u.name,
        title: u.title,
        departmentOrSchool: scopeLabel,
      };
    });
  }
  return USERS_BY_ROLE[roleId] || [];
};

/**
 * Get ALL roles available for a given institutional track directly from Manage Roles store (1-to-1 live sync)
 */
export const getDynamicRolesForTrack = (mode: InstitutionDemoMode): ApproverRoleOption[] => {
  const matching = getRolesForActiveMode(mode);

  if (matching.length > 0) {
    return matching.map((r) => {
      const users = getDynamicUsersForRole(r.id);
      return {
        id: r.id,
        label: r.name,
        defaultPersonName: users[0]?.name || r.name,
        levelBadge: r.levelBadge,
        avatarIcon: '',
        description: r.description,
      };
    });
  }

  return (TRACK_APPROVER_ROLES[mode] || TRACK_APPROVER_ROLES.multi_college_university).filter(
    (r) => r.id !== 'custom'
  );
};

/**
 * Get readable approver names and summary for an approval stage
 */
export const getStageApproversDisplay = (
  stage?: ApprovalStage
): {
  roleLabel: string;
  names: string[];
  summary: string;
  ruleText: string;
} => {
  if (!stage) {
    return {
      roleLabel: 'Reviewer',
      names: [],
      summary: 'Assigned Reviewer',
      ruleText: 'Single Approver',
    };
  }

  const roleUsers = getDynamicUsersForRole(stage.roleId);
  const selectedUserIds = stage.userIds && stage.userIds.length > 0
    ? stage.userIds
    : stage.userId ? [stage.userId] : [];

  const resolvedUsers = roleUsers.filter((u) => selectedUserIds.includes(u.id));
  const names = resolvedUsers.length > 0
    ? resolvedUsers.map((u) => u.name)
    : stage.personNames && stage.personNames.length > 0
      ? stage.personNames
      : stage.personName ? [stage.personName] : [stage.roleLabel];

  const ruleText = names.length > 1 ? `Any 1 of ${names.length} can approve` : 'Mandatory approver';
  const summary = names.length > 1
    ? `${names.join(', ')} (Any 1 of ${names.length})`
    : names[0] || stage.roleLabel;

  return {
    roleLabel: stage.roleLabel,
    names,
    summary,
    ruleText,
  };
};

/**
 * Resolves the dynamic workflow step info for a document given its status and optional step index
 */
export const getWorkflowStepInfoForDocument = (
  status?: string,
  coordinatorReviewStatus?: string,
  workflow?: ApprovalWorkflowConfig,
  explicitStepIndex?: number
) => {
  const wf = workflow || getResolvedWorkflowForScope('naac');
  const stages = wf.isEnabled === false ? [] : wf.stages || [];

  // No active approval flow configured -> treat as directly verified/published
  if (stages.length === 0) {
    return {
      stepIndex: 0,
      stepNumber: 0,
      totalSteps: 0,
      isCompleted: true,
      isDraft: false,
      badgeText: 'No Approval Required',
      badgeClass: 'text-slate-600 bg-slate-100 border-slate-200',
      currentStage: undefined,
      approvers: getStageApproversDisplay(undefined),
      workflow: wf,
    };
  }

  // Completed / Verified
  if (status === 'university_verified' || (typeof explicitStepIndex === 'number' && explicitStepIndex >= stages.length && stages.length > 0)) {
    const finalStage = stages[stages.length - 1];
    return {
      stepIndex: stages.length,
      stepNumber: stages.length,
      totalSteps: stages.length,
      isCompleted: true,
      isDraft: false,
      badgeText: 'Approved',
      badgeClass: 'text-emerald-800 bg-emerald-50 border-emerald-200',
      currentStage: finalStage,
      approvers: getStageApproversDisplay(finalStage),
      workflow: wf,
    };
  }

  // Changes requested
  if (coordinatorReviewStatus === 'changes_requested' || status === 'changes_requested') {
    const firstStage = stages[0];
    return {
      stepIndex: 0,
      stepNumber: 1,
      totalSteps: stages.length,
      isCompleted: false,
      isDraft: false,
      badgeText: 'Changes Requested',
      badgeClass: 'text-red-700 bg-red-50 border-red-200',
      currentStage: firstStage,
      approvers: getStageApproversDisplay(firstStage),
      workflow: wf,
    };
  }

  // Progression mapping: uploaded documents automatically enter Step 1 ("Approval Pending")
  let stepIndex = 0;
  if (typeof explicitStepIndex === 'number' && explicitStepIndex >= 0 && explicitStepIndex < stages.length) {
    stepIndex = explicitStepIndex;
  } else if (!status || status === 'draft' || status === 'submitted_to_program') {
    stepIndex = 0;
  } else if (status === 'submitted_to_school' || status === 'approved_by_school') {
    stepIndex = Math.min(1, Math.max(0, stages.length - 1));
  } else if (status === 'submitted_to_university') {
    stepIndex = Math.min(2, Math.max(0, stages.length - 1));
  }

  const currentStage = stages[stepIndex] || stages[0];
  const approvers = getStageApproversDisplay(currentStage);
  const stepNumber = stepIndex + 1;
  const badgeText =
    stages.length > 1
      ? `Approval Pending (Step ${stepNumber}/${stages.length})`
      : 'Approval Pending';

  return {
    stepIndex,
    stepNumber,
    totalSteps: stages.length,
    isCompleted: false,
    isDraft: false,
    badgeText,
    badgeClass: 'text-amber-800 bg-amber-50 border-amber-200',
    currentStage,
    approvers,
    workflow: wf,
  };
};

export default TRACK_APPROVER_ROLES;

