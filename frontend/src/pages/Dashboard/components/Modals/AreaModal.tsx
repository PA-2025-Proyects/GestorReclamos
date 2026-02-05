import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, BarChart, CartesianGrid, XAxis, YAxis, Bar } from 'recharts';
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
  areaChartType: 'pie' | 'bar';
  setAreaChartType: (v: 'pie' | 'bar') => void;
  loadingModal: boolean;
  modalStats: DashboardStats | null;
  comparisonStats: DashboardStats | null;
  comparisonDates: { start: string; end: string } | null;
  areaColorMap: Record<string, string>;
  onClose: () => void;
}

const AreaModal: React.FC<Props> = ({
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
  areaChartType,
  setAreaChartType,
  loadingModal,
  modalStats,
  comparisonStats,
  comparisonDates,
  areaColorMap,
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
            setAreaChartType('pie');
          }}
        >
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Gráfico</label>
            <select value={areaChartType} onChange={e => setAreaChartType(e.target.value as 'pie' | 'bar')} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
              <option value="pie">Gráfico de Torta</option>
              <option value="bar">Gráfico de Barras</option>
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
                    {areaChartType === 'pie' ? (
                      <PieChart>
                        <Pie data={comparisonStats?.statsByArea} cx="50%" cy="50%" labelLine={false} label={({ name, percent }: { name?: string | number; percent?: number }) => `${name ?? ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`} outerRadius={120} fill="#8884d8" dataKey="count" nameKey="_id">
                          {(comparisonStats?.statsByArea || []).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={areaColorMap[entry._id]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    ) : (
                      <BarChart data={comparisonStats?.statsByArea} layout="vertical" margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="_id" type="category" width={100} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="count" name="Cantidad" fill="#9CA3AF">
                          {(comparisonStats?.statsByArea || []).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={areaColorMap[entry._id]} />
                          ))}
                        </Bar>
                      </BarChart>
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
                  {areaChartType === 'pie' ? (
                    <PieChart>
                      <Pie data={modalStats?.statsByArea} cx="50%" cy="50%" labelLine={false} label={({ name, percent }: { name?: string | number; percent?: number }) => `${name ?? ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`} outerRadius={120} fill="#8884d8" dataKey="count" nameKey="_id">
                        {(modalStats?.statsByArea || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={areaColorMap[entry._id]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  ) : (
                    <BarChart data={modalStats?.statsByArea} layout="vertical" margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="_id" type="category" width={100} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="count" name="Cantidad" fill="#8884d8">
                        {(modalStats?.statsByArea || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={areaColorMap[entry._id]} />
                        ))}
                      </Bar>
                    </BarChart>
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

export default AreaModal;
