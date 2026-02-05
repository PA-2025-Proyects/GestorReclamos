import React from 'react';
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Bar, Cell, PieChart, Pie } from 'recharts';
import { ClaimType } from '../../../../types';
import { CHART_CARD_STYLE, CHART_BOX_STYLE } from '../../../../utils/ui';

interface Props {
  data: Array<{ _id: string; count: number }>;
  chartType?: 'bar' | 'pie';
  onOpenDetails: () => void;
}

const getTypeColor = (type: string) => {
  switch (type) {
    case ClaimType.TECHNICAL_SUPPORT: return '#0088FE';
    case ClaimType.BILLING: return '#00C49F';
    case ClaimType.SALES: return '#FFBB28';
    case ClaimType.OTHER: return '#FF8042';
    default: return '#8884d8';
  }
};

const TypeDistributionCard: React.FC<Props> = ({ data, chartType = 'bar', onOpenDetails }) => {
  return (
    <div style={CHART_CARD_STYLE}>
      <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
        Reclamos por Tipo
      </h3>
      <div style={CHART_BOX_STYLE}>
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'bar' ? (
            <BarChart layout="vertical" data={data} margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="_id" type="category" width={100} />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#8884d8" name="Cantidad">
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getTypeColor(entry._id)} />
                ))}
              </Bar>
            </BarChart>
          ) : (
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }: { name?: string | number; percent?: number }) => `${name ?? ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
                nameKey="_id"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getTypeColor(entry._id)} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          )}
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

export default TypeDistributionCard;
