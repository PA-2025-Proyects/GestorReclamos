import React from 'react';
import { ResponsiveContainer, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Line } from 'recharts';
import { CHART_CARD_STYLE, CHART_BOX_STYLE } from '../../../../utils/ui';

interface Props {
  data: Array<{ date: string; created: number; resolved: number }>;
  onOpenDetails: () => void;
}

const CreatedVsResolvedCard: React.FC<Props> = ({ data, onOpenDetails }) => {
  return (
    <div style={CHART_CARD_STYLE}>
      <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
        Reclamos Creados vs Resueltos
      </h3>
      <div style={CHART_BOX_STYLE}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="created" stroke="#8884d8" name="Creados" />
            <Line type="monotone" dataKey="resolved" stroke="#82ca9d" name="Resueltos" />
          </LineChart>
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

export default CreatedVsResolvedCard;
