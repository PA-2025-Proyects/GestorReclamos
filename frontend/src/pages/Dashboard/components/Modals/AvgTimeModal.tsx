import React from 'react';
import {
  ResponsiveContainer,
  Tooltip,
  Legend,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Bar,
  AreaChart,
  Area as RechartsArea
} from 'recharts';
import type { DashboardStats, Area } from '../../../../types';
import { ClaimType } from '../../../../types';
import ModalFilterBar from '../Shared/ModalFilterBar';
import { MODAL_OVERLAY_STYLE, MODAL_CONTAINER_DEFAULT, CLOSE_ROW_STYLE, CLOSE_BUTTON_STYLE, CHART_BOX_MUTED_STYLE, LOADING_CONTAINER_STYLE, LOADING_TEXT_STYLE } from '../../../../utils/ui';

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
  avgTimeChartType: 'bar' | 'area';
  setAvgTimeChartType: (v: 'bar' | 'area') => void;
  avgTimeGroupBy: 'type' | 'priority';
  setAvgTimeGroupBy: (v: 'type' | 'priority') => void;
  loadingModal: boolean;
  modalStats: DashboardStats | null;
  comparisonStats: DashboardStats | null;
  comparisonDates: { start: string; end: string } | null;
  onClose: () => void;
}

const AvgTimeModal: React.FC<Props> = ({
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
  avgTimeChartType,
  setAvgTimeChartType,
  avgTimeGroupBy,
  setAvgTimeGroupBy,
  loadingModal,
  modalStats,
  comparisonStats,
  comparisonDates,
  onClose,
}) => {
  const prevData = avgTimeGroupBy === 'type' ? comparisonStats?.avgResolutionTime : comparisonStats?.avgResolutionTimeByPriority;
  const currentData = avgTimeGroupBy === 'type' ? modalStats?.avgResolutionTime : modalStats?.avgResolutionTimeByPriority;
  const dataKey = avgTimeGroupBy === 'type' ? 'type' : 'priority';

  return (
    <div style={MODAL_OVERLAY_STYLE}>
      <div style={MODAL_CONTAINER_DEFAULT}>
        <div style={CLOSE_ROW_STYLE}>
          <button
            onClick={onClose}
            style={CLOSE_BUTTON_STYLE}
          >
            ✕
          </button>
        </div>

        <ModalFilterBar
          filterStartDate={filterStartDate}
          filterEndDate={filterEndDate}
          filterType={filterType}
          filterArea={filterArea}
          areas={areas}
          setFilterStartDate={setFilterStartDate}
          setFilterEndDate={setFilterEndDate}
          setFilterType={setFilterType}
          setFilterArea={setFilterArea}
          onReset={() => {
            setFilterStartDate(getFirstDayOfCurrentMonth());
            setFilterEndDate(getLastDayOfCurrentMonth());
            setFilterType('');
            setFilterArea('');
            setAvgTimeChartType('bar');
            setAvgTimeGroupBy('type');
          }}
        >
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Agrupar por</label>
            <select value={avgTimeGroupBy} onChange={e => setAvgTimeGroupBy(e.target.value as 'type' | 'priority')} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
              <option value="type">Tipo</option>
              <option value="priority">Prioridad</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Gráfico</label>
            <select value={avgTimeChartType} onChange={e => setAvgTimeChartType(e.target.value as 'bar' | 'area')} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
              <option value="bar">Gráfico de Barras</option>
              <option value="area">Gráfico de Área</option>
            </select>
          </div>
        </ModalFilterBar>

        {loadingModal ? (
          <div style={LOADING_CONTAINER_STYLE}>
            <div style={LOADING_TEXT_STYLE}>Cargando datos...</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: comparisonStats ? '1fr 1fr' : '1fr', gap: '2rem' }}>
            {comparisonStats && (
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151', textAlign: 'center' }}>
                  Periodo Anterior ({comparisonDates ? `${new Date(comparisonDates.start).toLocaleDateString()} - ${new Date(comparisonDates.end).toLocaleDateString()}` : ''})
                </h3>
                <div style={CHART_BOX_MUTED_STYLE}>
                  <ResponsiveContainer width="100%" height="100%">
                    {avgTimeChartType === 'bar' ? (
                      <BarChart data={prevData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey={dataKey} />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="avgDurationHours" fill="#9CA3AF" name="Horas Promedio (Anterior)" />
                      </BarChart>
                    ) : (
                      <AreaChart data={prevData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey={dataKey} />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <RechartsArea type="monotone" dataKey="avgDurationHours" stroke="#9CA3AF" fill="#E5E7EB" name="Horas Promedio (Anterior)" />
                      </AreaChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151', textAlign: 'center' }}>
                Periodo Actual {filterStartDate && filterEndDate ? `(${new Date(filterStartDate).toLocaleDateString()} - ${new Date(filterEndDate).toLocaleDateString()})` : ''}
              </h3>
              <div style={CHART_BOX_MUTED_STYLE}>
                <ResponsiveContainer width="100%" height="100%">
                  {avgTimeChartType === 'bar' ? (
                    <BarChart data={currentData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey={dataKey} />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="avgDurationHours" fill="#82ca9d" name="Horas Promedio" />
                    </BarChart>
                  ) : (
                    <AreaChart data={currentData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey={dataKey} />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <RechartsArea type="monotone" dataKey="avgDurationHours" stroke="#82ca9d" fill="#82ca9d" name="Horas Promedio" />
                    </AreaChart>
                  )}
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AvgTimeModal;
