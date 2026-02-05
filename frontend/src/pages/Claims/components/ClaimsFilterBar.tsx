import React from 'react';
import { ClaimStatus, ClaimPriority } from '../../../types';

interface ClaimsFilterBarProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  filterStatus: string;
  setFilterStatus: (value: string) => void;
  filterPriority: string;
  setFilterPriority: (value: string) => void;
  filterSort: string;
  setFilterSort: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
}

const ClaimsFilterBar: React.FC<ClaimsFilterBarProps> = ({
  searchTerm,
  setSearchTerm,
  filterStatus,
  setFilterStatus,
  filterPriority,
  setFilterPriority,
  filterSort,
  setFilterSort,
  onSubmit,
  onClear,
}) => {
  return (
    <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', marginBottom: '2rem' }}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'end' }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: '200px' }}>
          <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.25rem' }}>Buscar</label>
          <input
            type="text"
            placeholder="Buscar por título o descripción..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem', backgroundColor: 'white', color: 'black' }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', minWidth: '150px' }}>
          <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.25rem' }}>Estado</label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem', backgroundColor: 'white', color: 'black' }}
          >
            <option value="">Todos</option>
            {Object.values(ClaimStatus).map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', minWidth: '150px' }}>
          <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.25rem' }}>Prioridad</label>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            style={{ padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem', backgroundColor: 'white', color: 'black' }}
          >
            <option value="">Todas</option>
            {Object.values(ClaimPriority).map((priority) => (
              <option key={priority} value={priority}>{priority}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', minWidth: '150px' }}>
          <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.25rem' }}>Orden</label>
          <select
            value={filterSort}
            onChange={(e) => setFilterSort(e.target.value)}
            style={{ padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem', backgroundColor: 'white', color: 'black' }}
          >
            <option value="asc">Más antiguos</option>
            <option value="desc">Más recientes</option>
          </select>
        </div>

        <button
          type="submit"
          style={{
            backgroundColor: '#4B5563',
            color: 'white',
            padding: '0.5rem 1rem',
            borderRadius: '0.375rem',
            border: 'none',
            cursor: 'pointer',
            fontWeight: '500',
          }}
        >
          Buscar
        </button>

        {(filterStatus || filterPriority || searchTerm) && (
          <button
            type="button"
            onClick={onClear}
            style={{
              backgroundColor: 'transparent',
              color: '#6B7280',
              padding: '0.5rem',
              border: '1px solid #D1D5DB',
              borderRadius: '0.375rem',
              cursor: 'pointer',
            }}
          >
            Limpiar
          </button>
        )}
      </form>
    </div>
  );
};

export default ClaimsFilterBar;
