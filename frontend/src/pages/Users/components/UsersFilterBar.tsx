import React from 'react';
import { UserRole } from '../../../types';

interface UsersFilterBarProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  roleFilter: string;
  setRoleFilter: (value: string) => void;
  isSupervisor: boolean;
  onSubmit: () => void;
  onClear: () => void;
}

const UsersFilterBar: React.FC<UsersFilterBarProps> = ({
  searchTerm,
  setSearchTerm,
  roleFilter,
  setRoleFilter,
  isSupervisor,
  onSubmit,
  onClear,
}) => {
  return (
    <div style={{ backgroundColor: 'white', padding: '1rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', marginBottom: '1.5rem' }}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}
      >
        <div style={{ flex: 1, minWidth: '200px' }}>
          <input
            type="text"
            placeholder="Buscar por nombre o email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: '1px solid #D1D5DB',
              borderRadius: '0.375rem',
              backgroundColor: 'white',
              color: 'black',
            }}
          />
        </div>
        <div style={{ width: '200px' }}>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: '1px solid #D1D5DB',
              borderRadius: '0.375rem',
              backgroundColor: 'white',
              color: 'black',
            }}
          >
            <option value="" disabled={isSupervisor}>Todos los roles</option>
            <option value={UserRole.ADMIN}>Admin</option>
            <option value={UserRole.SUPERVISOR}>Supervisor</option>
            <option value={UserRole.AGENT}>Agente</option>
            <option value={UserRole.CLIENT}>Cliente</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="submit"
            style={{
              backgroundColor: '#2563EB',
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
          {searchTerm && (
            <button
              type="button"
              onClick={onClear}
              style={{
                backgroundColor: '#9CA3AF',
                color: 'white',
                padding: '0.5rem 1rem',
                borderRadius: '0.375rem',
                border: 'none',
                cursor: 'pointer',
                fontWeight: '500',
              }}
            >
              Limpiar
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default UsersFilterBar;
