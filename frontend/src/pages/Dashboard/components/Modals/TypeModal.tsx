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
import { getTypeColor, MODAL_OVERLAY_STYLE, MODAL_CONTAINER_LARGE, CHART_CARD_STYLE, CHART_BOX_STYLE } from '../../../../utils/ui';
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
  typeChartType: 'bar' | 'pie' | 'area';
  setTypeChartType: (v: 'bar' | 'pie' | 'area') => void;
  typeSortOrder: 'none' | 'asc' | 'desc';
  setTypeSortOrder: (v: 'none' | 'asc' | 'desc') => void;
  loadingModal: boolean;
  modalStats: DashboardStats | null;
  comparisonStats: DashboardStats | null;
  comparisonDates: { start: string; end: string } | null;
  onClose: () => void;
}

const processTypeStats = (data: Array<{ _id: string; count: number }> | undefined, order: 'none' | 'asc' | 'desc') => {
  if (!data) return [];
  if (order === 'none') return data;
  const sorted = [...data].sort((a, b) => order === 'asc' ? a.count - b.count : b.count - a.count);
  return sorted;
};

const TypeModal: React.FC<Props> = ({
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
  typeChartType,
  setTypeChartType,
  typeSortOrder,
  setTypeSortOrder,
  loadingModal,
  modalStats,
  comparisonStats,
  comparisonDates,
  onClose,
}) => {
  return (
    <div style={MODAL_OVERLAY_STYLE}>
      <div style={MODAL_CONTAINER_LARGE}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', backgroundColor: 'transparent', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#6B7280', zIndex: 10 }}>
          &times;
        </button>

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
            setTypeChartType('bar');
            setTypeSortOrder('none');
          }}
        >
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Gráfico</label>
            <select value={typeChartType} onChange={e => setTypeChartType(e.target.value as 'bar' | 'pie' | 'area')} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
              <option value="bar">Gráfico de Barras</option>
              <option value="pie">Gráfico de Torta</option>
              <option value="area">Gráfico de Área</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Orden</label>
            <select value={typeSortOrder} onChange={e => setTypeSortOrder(e.target.value as 'none' | 'asc' | 'desc')} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
              <option value="none">Por Defecto</option>
              <option value="asc">Menor a Mayor</option>
              <option value="desc">Mayor a Menor</option>
            </select>
          </div>
        </ModalFilterBar>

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
                    {typeChartType === 'pie' ? (
                      <PieChart>
                        <Pie
                          data={processTypeStats(comparisonStats?.statsByType, typeSortOrder)}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }: { name?: string | number; percent?: number }) => `${name ?? ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                          outerRadius={120}
                          fill="#8884d8"
                          dataKey="count"
                          nameKey="_id"
                        >
                          {processTypeStats(comparisonStats?.statsByType, typeSortOrder).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={getTypeColor(entry._id)} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    ) : typeChartType === 'bar' ? (
                      <BarChart data={processTypeStats(comparisonStats?.statsByType, typeSortOrder)} layout="vertical" margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="_id" type="category" width={100} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="count" name="Cantidad" fill="#8884d8">
                          {processTypeStats(comparisonStats?.statsByType, typeSortOrder).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={getTypeColor(entry._id)} />
                          ))}
                        </Bar>
                      </BarChart>
                    ) : (
                      <AreaChart data={processTypeStats(comparisonStats?.statsByType, typeSortOrder)} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="_id" />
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
                  {typeChartType === 'pie' ? (
                    <PieChart>
                      <Pie
                        data={processTypeStats(modalStats?.statsByType, typeSortOrder)}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }: { name?: string | number; percent?: number }) => `${name ?? ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="count"
                        nameKey="_id"
                      >
                        {processTypeStats(modalStats?.statsByType, typeSortOrder).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={getTypeColor(entry._id)} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  ) : typeChartType === 'bar' ? (
                    <BarChart data={processTypeStats(modalStats?.statsByType, typeSortOrder)} layout="vertical" margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="_id" type="category" width={100} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="count" name="Cantidad" fill="#8884d8">
                        {processTypeStats(modalStats?.statsByType, typeSortOrder).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={getTypeColor(entry._id)} />
                        ))}
                      </Bar>
                    </BarChart>
                  ) : (
                    <AreaChart data={processTypeStats(modalStats?.statsByType, typeSortOrder)} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="_id" />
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

export default TypeModal;
