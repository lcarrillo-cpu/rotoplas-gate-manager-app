export type Role = 'Admin' | 'Project Manager' | 'Team Member' | 'Viewer' | 'Sponsor';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export type Gate = 'L0' | 'L1' | 'L2' | 'L3' | 'L4' | 'L5';

export type TaskStatus = 'To Do' | 'In Progress' | 'Review' | 'Done';

export interface Task {
  id: string;
  projectId: string;
  gate: Gate;
  title: string;
  description: string;
  status: TaskStatus;
  assigneeId?: string;
  startDate?: string;
  endDate?: string;
  cost?: number;
  dependencies?: string[]; // Task IDs
}

export interface FileAttachment {
  id: string;
  projectId: string;
  gate: Gate;
  name: string;
  url: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface L0Form {
  executiveSummary: string;
  strategicAlignment: string;
  objectives: string;
  successCriteria: string;
  highLevelScope: string;
  outOfScope: string;
  estimatedBudget: number;
  highLevelRisks: string;
  stakeholders: { id: string; name: string; role: string; influence: string }[];
  charterFileUrl: string;
}

export interface L1Form {
  detailedScope: string;
  requirementsMatrix: string;
  technicalArchitecture: string;
  alternativesAnalysis: string;
  assumptions: string;
  constraints: string;
  resourceRequirements: string;
  architectureFileUrl: string;
}

export interface L2Form {
  businessCase: string;
  capex: number;
  opex: number;
  roi: number;
  npv: number;
  irr: number;
  paybackPeriod: number;
  risksMatrix: { id: string; risk: string; probability: number; impact: number; response: string; mitigation: string }[];
  businessCaseFileUrl: string;
}

export interface L3Form {
  wbs: string;
  communicationPlan: string;
  qualityPlan: string;
  procurementPlan: string;
  scheduleBaselineApproved: boolean;
  projectManagementPlanUrl: string;
}

export interface L4Form {
  issueLog: { id: string; issue: string; impact: string; resolution: string; status: string }[];
  changeRequests: { id: string; description: string; status: string }[];
  cpi: number;
  spi: number;
  qualityMetrics: string;
  acceptanceAct: boolean;
  acceptanceFileUrl: string;
}

export interface L5Form {
  longTermPerformance: string;
  roiMet: boolean;
  budgetVariance: number;
  lessonsLearned: string;
  handoverChecklist: { id: string; item: string; completed: boolean }[];
  resourcesReleased: boolean;
  finalReportFileUrl: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  currentGate: Gate;
  ownerId: string;
  createdAt: string;
  budget?: number; // Presupuesto total (BAC - Budget at Completion)
  status?: 'On Track' | 'At Risk' | 'Delayed';
  forms?: {
    L0?: L0Form;
    L1?: L1Form;
    L2?: L2Form;
    L3?: L3Form;
    L4?: L4Form;
    L5?: L5Form;
  };
}

export interface BenefitRecord {
  id: string;
  projectId: string;
  month: string; // YYYY-MM
  baseline: number;
  forecast: number;
  actual: number;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  type: 'email_simulated' | 'system';
}

export interface GateApproval {
  id: string;
  projectId: string;
  fromGate: Gate;
  toGate: Gate;
  requestedBy: string;
  approvers: string[]; // User IDs
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
}
