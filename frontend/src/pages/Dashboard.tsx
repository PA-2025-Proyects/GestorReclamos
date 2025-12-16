import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { ClaimStatus } from '../types';
import type { DashboardStats } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/reports/dashboard');
        setStats(response.data);
      } catch (err) {
        console.error(err);
        setError('Error al cargar estadísticas.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const handleDownloadReport = async () => {
    try {
      const response = await api.get('/reports/export/csv', {
        responseType: 'blob', // Importante para la descarga de archivos
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `reclamos_reporte_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error(err);
      setError('Error al descargar el reporte.');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case ClaimStatus.PENDING: return '#3B82F6'; // Azul
      case ClaimStatus.IN_PROCESS: return '#F59E0B'; // Amarillo
      case ClaimStatus.RESOLVED: return '#10B981'; // Verde
      default: return '#6B7280';
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  // Procesar datos para los gráficos
  const processMonthlyData = () => {
    if (!stats) return [];
    
    const dataMap: { [key: string]: any } = {};

    stats.monthlyStats.forEach(item => {
        const key = `${item._id.month}/${item._id.year}`;
        if (!dataMap[key]) {
            dataMap[key] = { name: key };
        }
        dataMap[key][item._id.status] = item.count;
    });

    return Object.values(dataMap).sort((a, b) => {
        const [monthA, yearA] = a.name.split('/').map(Number);
        const [monthB, yearB] = b.name.split('/').map(Number);
        if (yearA !== yearB) return yearA - yearB;
        return monthA - monthB;
    });
  };

  const monthlyData = processMonthlyData();

  if (loading) return <div style={{ padding: '2rem' }}>Cargando panel...</div>;

  const slides = [
      {
          title: "Visión General",
          components: [
              // Gráfico de Tendencia Mensual
              <div key="monthly" style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
                      Tendencia Mensual de Reclamos
                  </h3>
                  <div style={{ height: '300px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={monthlyData}>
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
              </div>,
              // Reclamos por Estado
              <div key="status" style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
                      Distribución por Estado
                  </h3>
                  <div style={{ height: '300px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                              <Pie
                                  data={stats?.statsByStatus}
                                  cx="50%"
                                  cy="50%"
                                  labelLine={false}
                                  label={({ name, percent }: { name?: string | number; percent?: number }) => `${name ?? ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                                  outerRadius={80}
                                  fill="#8884d8"
                                  dataKey="count"
                                  nameKey="_id"
                              >
                                  {stats?.statsByStatus.map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={getStatusColor(entry._id)} />
                                  ))}
                              </Pie>
                              <Tooltip />
                              <Legend />
                          </PieChart>
                      </ResponsiveContainer>
                  </div>
              </div>
          ]
      },
      {
          title: "Análisis por Tipo",
          components: [
              // Reclamos por Tipo
              <div key="type" style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
                      Reclamos por Tipo
                  </h3>
                  <div style={{ height: '300px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                              layout="vertical"
                              data={stats?.statsByType}
                              margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                          >
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis type="number" />
                              <YAxis dataKey="_id" type="category" width={100} />
                              <Tooltip />
                              <Legend />
                              <Bar dataKey="count" fill="#8884d8" name="Cantidad" />
                          </BarChart>
                      </ResponsiveContainer>
                  </div>
              </div>,
              // Average Resolution Time
              <div key="avgTime" style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
                      Tiempo Promedio de Resolución por Tipo (Horas)
                  </h3>
                  <div style={{ height: '300px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                              data={stats?.avgResolutionTime}
                          >
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="type" />
                              <YAxis />
                              <Tooltip />
                              <Legend />
                              <Bar dataKey="avgDurationHours" fill="#82ca9d" name="Horas Promedio" />
                          </BarChart>
                      </ResponsiveContainer>
                  </div>
              </div>,
              // Tiempo Promedio de Resolución por Prioridad
              <div key="avgTimePriority" style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
                      Tiempo Promedio de Resolución por Prioridad (Horas)
                  </h3>
                  <div style={{ height: '300px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                              data={stats?.avgResolutionTimeByPriority}
                          >
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="priority" />
                              <YAxis />
                              <Tooltip />
                              <Legend />
                              <Bar dataKey="avgDurationHours" fill="#FF8042" name="Horas Promedio" />
                          </BarChart>
                      </ResponsiveContainer>
                  </div>
              </div>
          ]
      },
      {
          title: "Carga de Trabajo",
          components: [
              // Carga de Trabajo por Área
              <div key="area" style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
                      Carga por Área
                  </h3>
                  <div style={{ height: '300px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                              <Pie
                                  data={stats?.statsByArea}
                                  cx="50%"
                                  cy="50%"
                                  labelLine={false}
                                  label={({ name, percent }: { name?: string | number; percent?: number }) => `${name ?? ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                                  outerRadius={80}
                                  fill="#8884d8"
                                  dataKey="count"
                                  nameKey="_id"
                              >
                                  {stats?.statsByArea.map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                  ))}
                              </Pie>
                              <Tooltip />
                              <Legend />
                          </PieChart>
                      </ResponsiveContainer>
                  </div>
              </div>,
              // Carga de Trabajo por Responsable
              <div key="assignee" style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
                      Carga por Responsable
                  </h3>
                  <div style={{ height: '300px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                              layout="vertical"
                              data={stats?.statsByAssignee}
                              margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                          >
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis type="number" />
                              <YAxis dataKey="_id" type="category" width={100} />
                              <Tooltip />
                              <Legend />
                              <Bar dataKey="count" fill="#82ca9d" name="Cantidad" />
                          </BarChart>
                      </ResponsiveContainer>
                  </div>
              </div>
          ]
      },
      {
          title: "Métricas Avanzadas",
          components: [
              // Top 5 Clientes
              <div key="topClients" style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
                      Top 5 Clientes con Más Reclamos
                  </h3>
                  <div style={{ height: '300px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                              layout="vertical"
                              data={stats?.topClients}
                              margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                          >
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis type="number" />
                              <YAxis dataKey="name" type="category" width={100} />
                              <Tooltip />
                              <Legend />
                              <Bar dataKey="count" fill="#8884d8" name="Cantidad" />
                          </BarChart>
                      </ResponsiveContainer>
                  </div>
              </div>,
              // Creados vs Resueltos
              <div key="createdVsResolved" style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
                      Reclamos Creados vs Resueltos (Últimos 30 Días)
                  </h3>
                  <div style={{ height: '300px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                              data={stats?.createdVsResolved}
                          >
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
              </div>
          ]
      }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827' }}>
            Panel de Control
            </h1>
            <p style={{ color: '#6B7280', marginTop: '0.5rem' }}>
                Bienvenido de nuevo, {user?.name}.
            </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
            <button
                onClick={handleDownloadReport}
                style={{
                    backgroundColor: '#6B7280', // Gris
                    color: 'white',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '0.375rem',
                    border: 'none',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}
            >
                📥 Exportar CSV
            </button>
            <button
                onClick={() => navigate('/claims/new')}
                style={{
                    backgroundColor: '#2563EB',
                    color: 'white',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '0.375rem',
                    border: 'none',
                    fontWeight: '600',
                    cursor: 'pointer'
                }}
            >
                + Nuevo Reclamo
            </button>
            <button
                onClick={() => navigate('/clients/new')}
                style={{
                    backgroundColor: '#10B981',
                    color: 'white',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '0.375rem',
                    border: 'none',
                    fontWeight: '600',
                    cursor: 'pointer'
                }}
            >
                + Nuevo Cliente
            </button>
        </div>
      </div>

      {error && (
        <div style={{ backgroundColor: '#FEE2E2', color: '#DC2626', padding: '1rem', borderRadius: '0.5rem', marginBottom: '2rem' }}>
            {error}
        </div>
      )}

      {stats && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Navegación de Diapositivas */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white', padding: '1rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)' }}>
                <button 
                    onClick={() => setCurrentSlide(prev => Math.max(0, prev - 1))}
                    disabled={currentSlide === 0}
                    style={{
                        padding: '0.5rem 1rem',
                        borderRadius: '0.375rem',
                        border: '1px solid #D1D5DB',
                        backgroundColor: currentSlide === 0 ? '#F3F4F6' : 'white',
                        color: currentSlide === 0 ? '#9CA3AF' : '#374151',
                        cursor: currentSlide === 0 ? 'not-allowed' : 'pointer',
                        fontWeight: '500'
                    }}
                >
                    &larr; Anterior
                </button>
                
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    {slides.map((slide, index) => (
                        <button
                            key={index}
                            onClick={() => setCurrentSlide(index)}
                            style={{
                                width: '10px',
                                height: '10px',
                                borderRadius: '50%',
                                border: 'none',
                                backgroundColor: currentSlide === index ? '#2563EB' : '#D1D5DB',
                                cursor: 'pointer',
                                padding: 0
                            }}
                            title={slide.title}
                        />
                    ))}
                    <span style={{ marginLeft: '1rem', fontWeight: '600', color: '#374151' }}>
                        {slides[currentSlide].title}
                    </span>
                </div>

                <button 
                    onClick={() => setCurrentSlide(prev => Math.min(slides.length - 1, prev + 1))}
                    disabled={currentSlide === slides.length - 1}
                    style={{
                        padding: '0.5rem 1rem',
                        borderRadius: '0.375rem',
                        border: '1px solid #D1D5DB',
                        backgroundColor: currentSlide === slides.length - 1 ? '#F3F4F6' : 'white',
                        color: currentSlide === slides.length - 1 ? '#9CA3AF' : '#374151',
                        cursor: currentSlide === slides.length - 1 ? 'not-allowed' : 'pointer',
                        fontWeight: '500'
                    }}
                >
                    Siguiente &rarr;
                </button>
            </div>

            {/* Contenido de la Diapositiva */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '1.5rem' }}>
                {slides[currentSlide].components}
            </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;
