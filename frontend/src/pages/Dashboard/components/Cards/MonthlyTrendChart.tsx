import React from 'react';
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Bar } from 'recharts';
import { ClaimStatus } from '../../../../types';
import { CHART_CARD_STYLE, CHART_BOX_STYLE } from '../../../../utils/ui';

interface Props {
  data: any[];
  onOpenDetails: () => void;
}

const MonthlyTrendChart: React.FC<Props> = ({ data, onOpenDetails }) => {
  return (
    <div style={CHART_CARD_STYLE}>
      <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
        Tendencia de Reclamos
      </h3>
      <div style={CHART_BOX_STYLE}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey={ClaimStatus.PENDING} stackId="a" fill="#3B82F6" name="Pendiente" />
            <Bar dataKey={ClaimStatus.IN_PROCESS} stackId="a" fill="#F59E0B" name="En Proceso" />
            <Bar dataKey={ClaimStatus.RESOLVED} stackId="a" fill="#10B981" name="Resuelto" />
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

export default MonthlyTrendChart;
