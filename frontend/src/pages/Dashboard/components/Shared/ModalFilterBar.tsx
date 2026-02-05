import React from 'react';
import type { Area } from '../../../../types';
import { ClaimType } from '../../../../types';
import { FILTER_BAR_STYLE } from '../../../../utils/ui';

interface Props {
  filterStartDate: string;
  filterEndDate: string;
  filterType: ClaimType | '';
  filterArea: string;
  areas: Area[];
  setFilterStartDate: (v: string) => void;
  setFilterEndDate: (v: string) => void;
  setFilterType: (v: ClaimType | '') => void;
  setFilterArea: (v: string) => void;
  onReset: () => void;
  children?: React.ReactNode;
}

const ModalFilterBar: React.FC<Props> = ({
  filterStartDate,
  filterEndDate,
  filterType,
  filterArea,
  areas,
  setFilterStartDate,
  setFilterEndDate,
  setFilterType,
  setFilterArea,
  onReset,
  children
}) => {
  return (
    <div style={FILTER_BAR_STYLE}>
      <div>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Desde</label>
        <input type="date" value={filterStartDate} onChange={e => setFilterStartDate(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', colorScheme: 'light' }} />
      </div>
      <div>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Hasta</label>
        <input type="date" value={filterEndDate} onChange={e => setFilterEndDate(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', colorScheme: 'light' }} />
      </div>
      <div>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Reclamo</label>
        <select value={filterType} onChange={e => setFilterType(e.target.value as ClaimType)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
          <option value="">Todos</option>
          {(Object.values(ClaimType) as string[]).map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Área</label>
        <select value={filterArea} onChange={e => setFilterArea(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
          <option value="">Todas</option>
          {areas.map(a => <option key={a._id} value={a._id}>{a.name}</option>)}
        </select>
      </div>

      {children}

      <div>
        <button
          onClick={onReset}
          style={{ padding: '0.5rem 1rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: '#F3F4F6', color: '#374151', cursor: 'pointer', fontWeight: '500', height: '38px' }}
        >
          Limpiar Filtros
        </button>
      </div>
    </div>
  );
};

export default ModalFilterBar;
