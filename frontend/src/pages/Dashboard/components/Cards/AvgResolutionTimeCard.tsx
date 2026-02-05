import React from 'react';
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Bar } from 'recharts';
import { CHART_CARD_STYLE, CHART_BOX_STYLE } from '../../../../utils/ui';

interface Props {
  data: Array<{ type: string; avgDurationHours: number | string }>;
  onOpenDetails: () => void;
}

const AvgResolutionTimeCard: React.FC<Props> = ({ data, onOpenDetails }) => {
  const normalized = (data || []).map(d => ({
    ...d,
    avgDurationHours: typeof d.avgDurationHours === 'string' ? Number(d.avgDurationHours) : d.avgDurationHours,
  }));

  return (
    <div style={CHART_CARD_STYLE}>
      <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
        Tiempo Promedio de Resolución (Horas)
      </h3>
      <div style={CHART_BOX_STYLE}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={normalized}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="type" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="avgDurationHours" fill="#82ca9d" name="Horas Promedio" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <button
        onClick={onOpenDetails}
        style={{
          marginTop: '1rem',
          backgroundColor: '#2563EB',
          color: 'white',
          padding: '0.5rem 1rem',
          borderRadius: '0.375rem',
          border: 'none',
          cursor: 'pointer',
          fontSize: '0.875rem',
        }}
      >
        Detalles
      </button>
    </div>
  );
};

export default AvgResolutionTimeCard;
