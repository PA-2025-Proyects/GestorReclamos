// Enumeraciones y tipos compartidos para toda la aplicación
export enum ClaimType {
  TECHNICAL_SUPPORT = 'Soporte Técnico',
  BILLING = 'Facturación',
  SALES = 'Ventas',
  OTHER = 'Otro',
}

export enum ClaimPriority {
  UNASSIGNED = 'Sin Asignar',
  LOW = 'Baja',
  MEDIUM = 'Media',
  HIGH = 'Alta',
  CRITICAL = 'Crítica',
}

export enum ClaimCriticality {
  LOW = 'Baja',
  MEDIUM = 'Media',
  HIGH = 'Alta',
  SEVERE = 'Severa',
}

export enum ClaimStatus {
  PENDING = 'Pendiente',
  IN_PROCESS = 'En Proceso',
  RESOLVED = 'Resuelto',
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

export interface AuthUser {
  _id?: string;
  sub?: string;
  name?: string;
  email?: string;
  role?: UserRole | string;
  phone?: string;
  area?: Area | string;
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
      day?: number;
      week?: number;
      month: number;
      year: number;
      status: ClaimStatus;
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
  CREATED = 'Creado',
  STATUS_CHANGED = 'Estado Cambiado',
  ASSIGNED = 'Asignado',
  REASSIGNED = 'Reasignado',
  AREA_CHANGED = 'Área Cambiada',
  COMMENT_ADDED = 'Comentario Agregado',
  RESOLVED = 'Resuelto',
  CLOSED = 'Cerrado',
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

