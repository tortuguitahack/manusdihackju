export enum WorkflowStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export interface Workflow {
  id: string;
  name: string;
  status: WorkflowStatus;
  lastExecution: string; // ISO Date
  successRate: number; // 0-100
  totalExecutions: number;
  tags: string[];
}

export interface ExecutionStat {
  date: string;
  success: number;
  error: number;
}

export interface DashboardMetrics {
  totalWorkflows: number;
  activeWorkflows: number;
  totalExecutions: number;
  avgSuccessRate: number;
  recentExecutions: ExecutionStat[];
}

export interface Review {
  id: string;
  user: string;
  rating: number; // 1-5
  comment: string;
  date: string;
}

export interface MarketplaceItem {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  reviews: Review[];
  rating: number; // Calculated average
  sales: number;
  imageColor: string;
  imageUrl?: string;
  createdAt: string;
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  WORKFLOWS = 'WORKFLOWS',
  MARKETPLACE = 'MARKETPLACE',
  SETTINGS = 'SETTINGS',
}

export interface N8NConfig {
  baseUrl: string;
  apiKey: string;
}

// N8N API Response Types
export interface N8NWorkflowResponse {
  id: string;
  name: string;
  active: boolean;
  tags?: { name: string }[];
  updatedAt: string;
}

export interface N8NExecutionResponse {
  id: string;
  finished: boolean;
  mode: string;
  retryOf: string;
  retrySuccessId: string;
  status: string;
  startedAt: string;
  stoppedAt: string;
  workflowId: string;
}