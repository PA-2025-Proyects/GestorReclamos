import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Bar
} from 'recharts';
import { ClaimStatus, ClaimType } from '../../../../types';
import type { DashboardStats, Area } from '../../../../types';
import { MODAL_OVERLAY_STYLE, MODAL_CONTAINER_LARGE, CLOSE_BUTTON_FLOAT_STYLE, FILTER_BAR_STYLE, CHART_CARD_STYLE, CHART_BOX_STYLE } from '../../../../utils/ui';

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
  getFirstDayOfCurrentMonth: () => string;
  getLastDayOfCurrentMonth: () => string;
  isStacked: boolean;
  setIsStacked: (v: boolean) => void;
  isHorizontal: boolean;
  setIsHorizontal: (v: boolean) => void;
  loadingModal: boolean;
  modalStats: DashboardStats | null;
  comparisonStats: DashboardStats | null;
  comparisonDates: { start: string; end: string } | null;
  modalPrevData: Array<{ name: string; sortValue: number } & Record<string, number>>;
  modalCurrentData: Array<{ name: string; sortValue: number } & Record<string, number>>;
  onClose: () => void;
}

const OverviewModal: React.FC<Props> = ({
  filterStartDate,
  filterEndDate,
  filterType,
  filterArea,
  areas,
  setFilterStartDate,
  setFilterEndDate,
  setFilterType,
  setFilterArea,
  getFirstDayOfCurrentMonth,
  getLastDayOfCurrentMonth,
  isStacked,
  setIsStacked,
  isHorizontal,
  setIsHorizontal,
  loadingModal,
  comparisonStats,
  comparisonDates,
  modalPrevData,
  modalCurrentData,
  onClose
}) => {
  return (
    <div style={MODAL_OVERLAY_STYLE}>
      <div style={MODAL_CONTAINER_LARGE}>
        <button onClick={onClose} style={CLOSE_BUTTON_FLOAT_STYLE}>&times;</button>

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
              {Object.values(ClaimType).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Área</label>
            <select value={filterArea} onChange={e => setFilterArea(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
              <option value="">Todas</option>
              {areas.map(a => <option key={a._id} value={a._id}>{a.name}</option>)}
            </select>
          </div>
          <div style={{ height: '62px', display: 'flex', alignItems: 'flex-end', gap: '0.5rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', color: '#374151', fontWeight: '500', fontSize: '0.875rem', padding: '0.5rem', backgroundColor: 'white', border: '1px solid #D1D5DB', borderRadius: '0.375rem', height: '38px', boxSizing: 'border-box' }}>
              <input 
                type="checkbox" 
                checked={isStacked} 
                onChange={e => setIsStacked(e.target.checked)} 
                style={{ marginRight: '0.5rem', width: '1rem', height: '1rem', cursor: 'pointer' }} 
              />
              Apilar
            </label>
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', color: '#374151', fontWeight: '500', fontSize: '0.875rem', padding: '0.5rem', backgroundColor: 'white', border: '1px solid #D1D5DB', borderRadius: '0.375rem', height: '38px', boxSizing: 'border-box' }}>
              <input 
                type="checkbox" 
                checked={isHorizontal} 
                onChange={e => setIsHorizontal(e.target.checked)} 
                style={{ marginRight: '0.5rem', width: '1rem', height: '1rem', cursor: 'pointer' }} 
              />
              Horizontal
            </label>
          </div>
          <div>
            <button 
              onClick={() => {
                setFilterStartDate(getFirstDayOfCurrentMonth());
                setFilterEndDate(getLastDayOfCurrentMonth());
                setFilterType('');
                setFilterArea('');
                setIsStacked(false);
                setIsHorizontal(false);
              }}
              style={{ 
                padding: '0.5rem 1rem', 
                borderRadius: '0.375rem', 
                border: '1px solid #D1D5DB', 
                backgroundColor: '#F3F4F6', 
                color: '#374151', 
                cursor: 'pointer',
                fontWeight: '500',
                height: '38px'
              }}
            >
              Limpiar Filtros
            </button>
          </div>
        </div>

        {loadingModal ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>Cargando datos...</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: comparisonStats ? '1fr 1fr' : '1fr', gap: '2rem' }}>
            {comparisonStats && (
              <div style={CHART_CARD_STYLE}>
                <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#6B7280' }}>
                  Periodo Anterior {comparisonDates ? `(${comparisonDates.start} - ${comparisonDates.end})` : ''}
                </h4>
                <div style={CHART_BOX_STYLE}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                      layout={isHorizontal ? 'vertical' : 'horizontal'}
                      data={modalPrevData} 
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }} 
                      barGap={0} 
                      barCategoryGap="20%"
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      {isHorizontal ? (
                        <>
                          <XAxis type="number" />
                          <YAxis dataKey="name" type="category" width={100} />
                        </>
                      ) : (
                        <>
                          <XAxis dataKey="name" />
                          <YAxis />
                        </>
                      )}
                      <Tooltip />
                      <Legend />
                      <Bar dataKey={ClaimStatus.PENDING} stackId={isStacked ? 'a' : undefined} fill="#93C5FD" name="Pendiente" />
                      <Bar dataKey={ClaimStatus.IN_PROCESS} stackId={isStacked ? 'a' : undefined} fill="#FCD34D" name="En Proceso" />
                      <Bar dataKey={ClaimStatus.RESOLVED} stackId={isStacked ? 'a' : undefined} fill="#6EE7B7" name="Resuelto" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <div style={CHART_CARD_STYLE}>
              <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
                Periodo Seleccionado {filterStartDate && filterEndDate ? `(${filterStartDate} - ${filterEndDate})` : ''}
              </h4>
              <div style={CHART_BOX_STYLE}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart 
                    layout={isHorizontal ? 'vertical' : 'horizontal'}
                    data={modalCurrentData} 
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }} 
                    barGap={0} 
                    barCategoryGap="20%"
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    {isHorizontal ? (
                      <>
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" width={100} />
                      </>
                    ) : (
                      <>
                        <XAxis dataKey="name" />
                        <YAxis />
                      </>
                    )}
                    <Tooltip />
                    <Legend />
                    <Bar dataKey={ClaimStatus.PENDING} stackId={isStacked ? 'a' : undefined} fill="#3B82F6" name="Pendiente" />
                    <Bar dataKey={ClaimStatus.IN_PROCESS} stackId={isStacked ? 'a' : undefined} fill="#F59E0B" name="En Proceso" />
                    <Bar dataKey={ClaimStatus.RESOLVED} stackId={isStacked ? 'a' : undefined} fill="#10B981" name="Resuelto" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OverviewModal;
