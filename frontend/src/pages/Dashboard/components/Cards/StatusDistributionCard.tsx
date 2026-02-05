import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { getStatusColor, CHART_CARD_STYLE, CHART_BOX_STYLE } from '../../../../utils/ui';

interface Props {
  data: Array<{ _id: string; count: number }>;
  onOpenDetails: () => void;
}

const StatusDistributionCard: React.FC<Props> = ({ data, onOpenDetails }) => {
  return (
    <div style={CHART_CARD_STYLE}>
      <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
        Distribución por Estado
      </h3>
      <div style={CHART_BOX_STYLE}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }: { name?: string | number; percent?: number }) =>
                `${name ?? ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`
              }
              outerRadius={80}
              fill="#8884d8"
              dataKey="count"
              nameKey="_id"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getStatusColor(entry._id)} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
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

export default StatusDistributionCard;
