import { ClaimStatus, ClaimPriority, ClaimType } from '../types';
import type { CSSProperties } from 'react';

export function getStatusColor(status: string) {
  switch (status) {
    case ClaimStatus.PENDING: return '#3B82F6';
    case ClaimStatus.IN_PROCESS: return '#F59E0B';
    case ClaimStatus.RESOLVED: return '#10B981';
    default: return '#6B7280';
  }
}

export function getPriorityColor(priority: ClaimPriority) {
  switch (priority) {
    case ClaimPriority.CRITICAL: return '#EF4444';
    case ClaimPriority.HIGH: return '#F97316';
    case ClaimPriority.MEDIUM: return '#EAB308';
    case ClaimPriority.LOW: return '#10B981';
    case ClaimPriority.UNASSIGNED: return '#9CA3AF';
    default: return '#6B7280';
  }
}

export function formatDate(dateString: string, includeTime = false) {
  const d = new Date(dateString);
  return includeTime ? d.toLocaleString('es-ES') : d.toLocaleDateString('es-ES');
}

export const DEFAULT_COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export function getStatusLabel(status: string) {
  switch (status) {
    case ClaimStatus.PENDING: return 'Pendiente';
    case ClaimStatus.IN_PROCESS: return 'En Proceso';
    case ClaimStatus.RESOLVED: return 'Resuelto';
    default: return status;
  }
}

export function getTypeColor(type: string) {
  switch (type) {
    case ClaimType.TECHNICAL_SUPPORT: return '#0088FE';
    case ClaimType.BILLING: return '#00C49F';
    case ClaimType.SALES: return '#FFBB28';
    case ClaimType.OTHER: return '#FF8042';
    default: return '#8884d8';
  }
}

export function getDynamicColorMap(
  data1: Array<Record<string, any>> | undefined,
  data2: Array<Record<string, any>> | undefined,
  keyField: string = '_id'
) {
  const uniqueKeys = new Set<string>();
  if (data1) data1.forEach(item => uniqueKeys.add(String(item[keyField])));
  if (data2) data2.forEach(item => uniqueKeys.add(String(item[keyField])));

  const colorMap: Record<string, string> = {};
  const sortedKeys = Array.from(uniqueKeys).sort();

  sortedKeys.forEach((key, index) => {
    colorMap[key] = DEFAULT_COLORS[index % DEFAULT_COLORS.length];
  });

  return colorMap;
}

export const MODAL_OVERLAY_STYLE: CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000
};

export const MODAL_CONTAINER_LARGE: CSSProperties = {
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '0.5rem',
  width: '95%',
  maxWidth: '1400px',
  maxHeight: '90vh',
  overflowY: 'auto',
  position: 'relative',
  display: 'flex',
  flexDirection: 'column'
};

export const MODAL_CONTAINER_DEFAULT: CSSProperties = {
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '0.5rem',
  width: '90%',
  maxWidth: '1200px',
  maxHeight: '90vh',
  overflowY: 'auto',
  position: 'relative',
  display: 'flex',
  flexDirection: 'column'
};

export const CLOSE_ROW_STYLE: CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
  alignItems: 'center',
  marginBottom: '2rem'
};

export const CLOSE_BUTTON_STYLE: CSSProperties = {
  fontSize: '1.5rem',
  color: '#6B7280',
  border: 'none',
  background: 'none',
  cursor: 'pointer'
};

export const CLOSE_BUTTON_FLOAT_STYLE: CSSProperties = {
  position: 'absolute',
  top: '1rem',
  right: '1rem',
  backgroundColor: 'transparent',
  border: 'none',
  fontSize: '1.5rem',
  cursor: 'pointer',
  color: '#6B7280',
  zIndex: 10
};

export const FILTER_BAR_STYLE: CSSProperties = {
  display: 'flex',
  gap: '1rem',
  marginBottom: '2rem',
  flexWrap: 'wrap',
  padding: '1.5rem',
  backgroundColor: '#FFFFFF',
  borderRadius: '0.5rem',
  border: '1px solid #E5E7EB',
  alignItems: 'flex-end',
  boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
};

export const CHART_CARD_STYLE: CSSProperties = {
  border: '1px solid #E5E7EB',
  borderRadius: '0.5rem',
  padding: '1rem'
};

export const CHART_BOX_STYLE: CSSProperties = {
  height: '400px'
};

export const CHART_BOX_MUTED_STYLE: CSSProperties = {
  height: '400px',
  backgroundColor: '#F9FAFB',
  padding: '1rem',
  borderRadius: '0.5rem'
};

export const LOADING_CONTAINER_STYLE: CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  padding: '4rem'
};

export const LOADING_TEXT_STYLE: CSSProperties = {
  fontSize: '1.125rem',
  color: '#4B5563'
};
