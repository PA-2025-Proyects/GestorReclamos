import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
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
import { getStatusColor, getStatusLabel, MODAL_OVERLAY_STYLE, MODAL_CONTAINER_LARGE, CLOSE_ROW_STYLE, CLOSE_BUTTON_STYLE, CHART_CARD_STYLE, CHART_BOX_STYLE, LOADING_CONTAINER_STYLE, LOADING_TEXT_STYLE } from '../../../../utils/ui';
import ModalFilterBar from '../Shared/ModalFilterBar';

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
  statusChartType: 'pie' | 'bar' | 'area';
  setStatusChartType: (v: 'pie' | 'bar' | 'area') => void;
  loadingModal: boolean;
  modalStats: DashboardStats | null;
  comparisonStats: DashboardStats | null;
  comparisonDates: { start: string; end: string } | null;
  onClose: () => void;
}

const StatusModal: React.FC<Props> = (props) => {
  const {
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
    statusChartType,
    setStatusChartType,
    loadingModal,
    modalStats,
    comparisonStats,
    comparisonDates,
    onClose,
  } = props;

  return (
    <div style={MODAL_OVERLAY_STYLE}>
      <div style={MODAL_CONTAINER_LARGE}>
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
            setStatusChartType('pie');
          }}
        >
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Gráfico</label>
            <select value={statusChartType} onChange={e => setStatusChartType(e.target.value as 'pie' | 'bar' | 'area')} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
              <option value="pie">Gráfico de Torta</option>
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
              <div style={CHART_CARD_STYLE}>
                <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#6B7280' }}>
                  Periodo Anterior {comparisonDates ? `(${comparisonDates.start} - ${comparisonDates.end})` : ''}
                </h4>
                <div style={CHART_BOX_STYLE}>
                  <ResponsiveContainer width="100%" height="100%">
                    {statusChartType === 'pie' ? (
                      <PieChart>
                        <Pie
                          data={comparisonStats.statsByStatus}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }: { name?: string | number; percent?: number }) => `${name ?? ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                          outerRadius={120}
                          fill="#8884d8"
                          dataKey="count"
                          nameKey="_id"
                        >
                          {comparisonStats.statsByStatus.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={getStatusColor(entry._id)} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    ) : statusChartType === 'bar' ? (
                      <BarChart data={comparisonStats.statsByStatus} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="_id" tickFormatter={getStatusLabel} />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="count" name="Cantidad">
                          {comparisonStats.statsByStatus.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={getStatusColor(entry._id)} />
                          ))}
                        </Bar>
                      </BarChart>
                    ) : (
                      <AreaChart data={comparisonStats.statsByStatus} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="_id" tickFormatter={getStatusLabel} />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <RechartsArea type="monotone" dataKey="count" stroke="#8884d8" fill="#8884d8" name="Cantidad" />
                      </AreaChart>
                    )}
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
                  {statusChartType === 'pie' ? (
                    <PieChart>
                      <Pie
                        data={modalStats?.statsByStatus}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }: { name?: string | number; percent?: number }) => `${name ?? ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="count"
                        nameKey="_id"
                      >
                        {modalStats?.statsByStatus.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={getStatusColor(entry._id)} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  ) : statusChartType === 'bar' ? (
                    <BarChart data={modalStats?.statsByStatus} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="_id" tickFormatter={getStatusLabel} />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="count" name="Cantidad">
                        {modalStats?.statsByStatus.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={getStatusColor(entry._id)} />
                        ))}
                      </Bar>
                    </BarChart>
                  ) : (
                    <AreaChart data={modalStats?.statsByStatus} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="_id" tickFormatter={getStatusLabel} />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <RechartsArea type="monotone" dataKey="count" stroke="#8884d8" fill="#8884d8" name="Cantidad" />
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

export default StatusModal;
