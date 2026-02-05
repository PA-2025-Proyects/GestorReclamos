import React from 'react';
import { ResponsiveContainer, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Line, BarChart, Bar, AreaChart, Area as RechartsArea } from 'recharts';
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
  chartType: 'line' | 'bar' | 'area';
  setChartType: (v: 'line' | 'bar' | 'area') => void;
  loadingModal: boolean;
  modalStats: DashboardStats | null;
  comparisonStats: DashboardStats | null;
  comparisonDates: { start: string; end: string } | null;
  onClose: () => void;
}

const CreatedVsResolvedModal: React.FC<Props> = ({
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
  chartType,
  setChartType,
  loadingModal,
  modalStats,
  comparisonStats,
  comparisonDates,
  onClose,
}) => {
  return (
    <div style={MODAL_OVERLAY_STYLE}>
      <div style={MODAL_CONTAINER_DEFAULT}>
        <div style={CLOSE_ROW_STYLE}>
          <button onClick={onClose} style={CLOSE_BUTTON_STYLE}>✕</button>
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
            setChartType('line');
          }}
        >
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Gráfico</label>
            <select value={chartType} onChange={e => setChartType(e.target.value as 'line' | 'bar' | 'area')} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
              <option value="line">Línea</option>
              <option value="bar">Barras</option>
              <option value="area">Área</option>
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
                    {chartType === 'bar' ? (
                      <BarChart data={comparisonStats?.createdVsResolved || []}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="created" fill="#8884d8" name="Creados" />
                        <Bar dataKey="resolved" fill="#82ca9d" name="Resueltos" />
                      </BarChart>
                    ) : chartType === 'area' ? (
                      <AreaChart data={comparisonStats?.createdVsResolved || []}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <RechartsArea type="monotone" dataKey="created" stackId="1" stroke="#8884d8" fill="#8884d8" name="Creados" />
                        <RechartsArea type="monotone" dataKey="resolved" stackId="1" stroke="#82ca9d" fill="#82ca9d" name="Resueltos" />
                      </AreaChart>
                    ) : (
                      <LineChart data={comparisonStats?.createdVsResolved || []}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="created" stroke="#8884d8" name="Creados" />
                        <Line type="monotone" dataKey="resolved" stroke="#82ca9d" name="Resueltos" />
                      </LineChart>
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
                  {chartType === 'bar' ? (
                    <BarChart data={modalStats?.createdVsResolved || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="created" fill="#8884d8" name="Creados" />
                      <Bar dataKey="resolved" fill="#82ca9d" name="Resueltos" />
                    </BarChart>
                  ) : chartType === 'area' ? (
                    <AreaChart data={modalStats?.createdVsResolved || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <RechartsArea type="monotone" dataKey="created" stackId="1" stroke="#8884d8" fill="#8884d8" name="Creados" />
                      <RechartsArea type="monotone" dataKey="resolved" stackId="1" stroke="#82ca9d" fill="#82ca9d" name="Resueltos" />
                    </AreaChart>
                  ) : (
                    <LineChart data={modalStats?.createdVsResolved || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="created" stroke="#8884d8" name="Creados" />
                      <Line type="monotone" dataKey="resolved" stroke="#82ca9d" name="Resueltos" />
                    </LineChart>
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

export default CreatedVsResolvedModal;
