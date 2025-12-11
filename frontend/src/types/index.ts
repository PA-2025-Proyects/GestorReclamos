// Enums y Tipos unificados para evitar problemas de resolución en Vite
export enum ClaimType {
  TECHNICAL_SUPPORT = 'Technical Support',
  BILLING = 'Billing',
  SALES = 'Sales',
  OTHER = 'Other',
}

export enum ClaimPriority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical',
}

export enum ClaimCriticality {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  SEVERE = 'Severe',
}

export enum ClaimStatus {
  OPEN = 'Open',
  IN_PROGRESS = 'In Progress',
  PENDING = 'Pending',
  RESOLVED = 'Resolved',
  CLOSED = 'Closed',
}

export enum UserRole {
  ADMIN = 'Admin',
  AGENT = 'Agent',
  SUPERVISOR = 'Supervisor',
  CLIENT = 'Client',
}

export enum ProjectType {
  SOFTWARE_DEV = 'Software Development',
  MARKETING = 'Marketing Campaign',
  CONSULTING = 'Consulting',
  OTHER = 'Other',
}

export interface Project {
    _id: string;
    name: string;
    type: ProjectType;
    description?: string;
    client: User | string;
}

export interface Area {
  _id: string;
  name: string;
  code: string;
  description?: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  area?: Area;
}

export interface Claim {
  _id: string;
  title: string;
  description: string;
  type: ClaimType;
  priority: ClaimPriority;
  criticality: ClaimCriticality;
  status: ClaimStatus;
  client: User;
  project?: Project;
  assignedTo?: User;
  area?: Area;
  createdAt: string;
  updatedAt: string;
  feedback?: string;
  feedbackRating?: number;
  attachments?: string[];
}

export interface Notification {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'SUCCESS' | 'ERROR';
  isRead: boolean;
  relatedEntityId?: string;
  createdAt: string;
}

export interface DashboardStats {
  monthlyStats: {
    _id: {
      month: number;
      year: number;
      status: string;
    };
    count: number;
  }[];
  statsByType: { _id: string; count: number }[];
  statsByStatus: { _id: string; count: number }[];
  statsByArea: { _id: string; count: number }[];
  statsByAssignee: { _id: string; count: number }[];
  avgResolutionTime: { type: string; avgDurationHours: string }[];
    avgResolutionTimeByPriority: { priority: string; avgDurationHours: string }[];
    topClients: { name: string; count: number }[];
    createdVsResolved: { date: string; created: number; resolved: number }[];
}

export enum HistoryAction {
  CREATED = 'Created',
  STATUS_CHANGED = 'Status Changed',
  ASSIGNED = 'Assigned',
  REASSIGNED = 'Reassigned',
  AREA_CHANGED = 'Area Changed',
  COMMENT_ADDED = 'Comment Added',
  RESOLVED = 'Resolved',
  CLOSED = 'Closed',
}

export interface ClaimHistory {
  _id: string;
  action: HistoryAction;
  description: string;
  performedBy?: User;
  createdAt: string;
  previousArea?: Area;
  newArea?: Area;
  previousAssignee?: User;
  newAssignee?: User;
  previousStatus?: string;
  newStatus?: string;
}

export interface InternalComment {
  _id: string;
  message: string;
  user: User;
  createdAt: string;
  attachments?: string[];
}

