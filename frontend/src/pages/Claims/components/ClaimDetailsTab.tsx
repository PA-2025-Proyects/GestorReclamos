import React from 'react';
import type { Claim } from '../../../types';
import { getPriorityColor, formatDate } from '../../../utils/ui';

interface Props {
  claim: Claim;
}

const ClaimDetailsTab: React.FC<Props> = ({ claim }) => {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
      <div>
        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>Información General</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280', marginBottom: '0px' }}>Tipo</label>
            <p style={{ color: '#111827', marginTop: '0px' }}>{claim.type}</p>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280' }}>Prioridad</label>
            <span style={{ color: getPriorityColor(claim.priority), fontWeight: '500' }}>{claim.priority}</span>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280' }}>Criticidad</label>
            <p style={{ color: '#111827', marginTop: '0px' }}>{claim.criticality}</p>
          </div>
        </div>
      </div>

      <div>
        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>Asignación y Relaciones</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280' }}>Cliente</label>
            {claim.client ? (
              <div style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: '#111827' }}>
                <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>{claim.client.name}</div>
                <div style={{ marginBottom: '0.25rem' }}>Email: {claim.client.email}</div>
                <div>Telefono: {claim.client.phone || 'N/A'}</div>
              </div>
            ) : (
              <p style={{ color: '#111827', fontWeight: '500' }}>N/A</p>
            )}
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280' }}>Proyecto</label>
            <p style={{ color: '#111827', marginTop: '0px' }}>{claim.project?.name || 'N/A'}</p>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280' }}>Asignado a</label>
            <p style={{ color: '#111827', marginTop: '0px' }}>{claim.assignedTo?.name || 'Sin asignar'}</p>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280' }}>Área</label>
            <p style={{ color: '#111827', marginTop: '0px' }}>{claim.area?.name || 'No disponible'}</p>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280' }}>Fecha Creación</label>
            <p style={{ color: '#111827', marginTop: '0px' }}>{formatDate(claim.createdAt)}</p>
          </div>
          {claim.attachments && claim.attachments.length > 0 && (
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280' }}>Adjuntos</label>
              <ul style={{ listStyle: 'none', padding: 0, marginTop: '0.5rem' }}>
                {claim.attachments.map((path, idx) => (
                  <li key={idx} style={{ marginBottom: '0.25rem' }}>
                    <a href={`http://localhost:3000${path}`} target="_blank" rel="noopener noreferrer" style={{ color: '#2563EB', textDecoration: 'underline' }}>
                      {path.split('/').pop()}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>Descripción</h3>
        <div style={{ backgroundColor: '#F9FAFB', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #E5E7EB' }}>
          <p style={{ color: '#111827', whiteSpace: 'pre-wrap', margin: 0 }}>{claim.description}</p>
        </div>
      </div>
    </div>
  );
};

export default ClaimDetailsTab;
