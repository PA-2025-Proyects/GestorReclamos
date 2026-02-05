import React from 'react';
import type { ClaimHistory } from '../../../types';
import { formatDate } from '../../../utils/ui';

interface Props {
  history: ClaimHistory[];
}

const ClaimHistoryTab: React.FC<Props> = ({ history }) => {
  return (
    <div>
      <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>Historial de Cambios</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {history.map((item, index) => (
          <div key={index} style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: '0.75rem', height: '0.75rem', borderRadius: '50%', backgroundColor: '#D1D5DB', marginTop: '0.375rem' }}></div>
              {index < history.length - 1 && <div style={{ width: '2px', flexGrow: 1, backgroundColor: '#E5E7EB', margin: '0.25rem 0' }}></div>}
            </div>
            <div>
              <p style={{ fontWeight: '500', color: '#111827' }}>{item.action}</p>
              <p style={{ color: '#6B7280', fontSize: '0.875rem', marginTop: '0.125rem' }}>{item.description}</p>
              <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.75rem', color: '#9CA3AF', marginTop: '0.25rem' }}>
                <span>{formatDate(item.createdAt)}</span>
                <span>•</span>
                <span>Por: {item.performedBy?.name || 'Sistema'}</span>
              </div>
            </div>
          </div>
        ))}
        {history.length === 0 && <p style={{ color: '#6B7280', fontStyle: 'italic' }}>No hay historial disponible.</p>}
      </div>
    </div>
  );
};

export default ClaimHistoryTab;
