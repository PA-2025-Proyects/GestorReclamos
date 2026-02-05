import React from 'react';
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Bar } from 'recharts';
import { CHART_CARD_STYLE, CHART_BOX_STYLE } from '../../../../utils/ui';

interface Props {
  data: Array<{ name: string; count: number }>;
  onOpenDetails: () => void;
}

const TopClientsCard: React.FC<Props> = ({ data, onOpenDetails }) => {
  return (
    <div style={CHART_CARD_STYLE}>
      <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
        Clientes con más reclamos
      </h3>
      <div style={CHART_BOX_STYLE}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart layout="vertical" data={data} margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="name" type="category" width={100} />
            <Tooltip />
            <Legend />
            <Bar dataKey="count" fill="#8884d8" name="Cantidad" />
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

export default TopClientsCard;
