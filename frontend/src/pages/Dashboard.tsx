import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { ClaimStatus, ClaimType } from '../types';
import type { DashboardStats, Area } from '../types';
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
  Line,
  AreaChart,
  Area as RechartsArea
} from 'recharts';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Modal Filters & State
  const [areas, setAreas] = useState<Area[]>([]);
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [filterType, setFilterType] = useState<ClaimType | ''>('');
  const [filterArea, setFilterArea] = useState('');
  const [isStacked, setIsStacked] = useState(false);
  const [isHorizontal, setIsHorizontal] = useState(false);
  const [statusChartType, setStatusChartType] = useState<'pie' | 'bar' | 'area'>('pie');
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  
  const [typeChartType, setTypeChartType] = useState<'bar' | 'pie' | 'area'>('bar');
  const [typeSortOrder, setTypeSortOrder] = useState<'none' | 'asc' | 'desc'>('none');
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);

  const [avgTimeChartType, setAvgTimeChartType] = useState<'bar' | 'area'>('bar');
  const [avgTimeGroupBy, setAvgTimeGroupBy] = useState<'type' | 'priority'>('type');
  const [isAvgTimeModalOpen, setIsAvgTimeModalOpen] = useState(false);

  const [areaChartType, setAreaChartType] = useState<'pie' | 'bar'>('pie');
  const [isAreaModalOpen, setIsAreaModalOpen] = useState(false);

  const [responsibleChartType, setResponsibleChartType] = useState<'bar' | 'pie'>('bar');
  const [responsibleLimit, setResponsibleLimit] = useState<number>(10);
  const [responsibleSort, setResponsibleSort] = useState<'desc' | 'asc'>('desc');
  const [isResponsibleModalOpen, setIsResponsibleModalOpen] = useState(false);

  const [topClientsLimit, setTopClientsLimit] = useState<number>(5);
  const [topClientsChartType, setTopClientsChartType] = useState<'bar' | 'pie'>('bar');
  const [topClientsSort, setTopClientsSort] = useState<'desc' | 'asc'>('desc');
  const [isTopClientsModalOpen, setIsTopClientsModalOpen] = useState(false);

  const [createdVsResolvedChartType, setCreatedVsResolvedChartType] = useState<'line' | 'bar' | 'area'>('line');
  const [isCreatedVsResolvedModalOpen, setIsCreatedVsResolvedModalOpen] = useState(false);
  
  const [modalStats, setModalStats] = useState<DashboardStats | null>(null);
  const [comparisonStats, setComparisonStats] = useState<DashboardStats | null>(null);
  const [comparisonDates, setComparisonDates] = useState<{start: string, end: string} | null>(null);
  const [loadingModal, setLoadingModal] = useState(false);

  const [currentSlide, setCurrentSlide] = useState(0);

  const getFirstDayOfCurrentMonth = () => {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1).toISOString().split('T')[0];
  };

  const getLastDayOfCurrentMonth = () => {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).toISOString().split('T')[0];
  };

  // Inicializar fechas con el mes actual
  useEffect(() => {
    if (!filterStartDate) setFilterStartDate(getFirstDayOfCurrentMonth());
    if (!filterEndDate) setFilterEndDate(getLastDayOfCurrentMonth());
  }, []);

  useEffect(() => {
    const fetchAreas = async () => {
        try {
            const res = await api.get('/areas');
            setAreas(res.data);
        } catch (error) {
            console.error("Error fetching areas", error);
        }
    };
    fetchAreas();
  }, []);

  useEffect(() => {
    if (!isModalOpen && !isStatusModalOpen && !isTypeModalOpen && !isAvgTimeModalOpen && !isAreaModalOpen && !isResponsibleModalOpen && !isTopClientsModalOpen && !isCreatedVsResolvedModalOpen) return;

    const fetchModalData = async () => {
        setLoadingModal(true);
        try {
            // 1. Fetch Current Period Data
            const currentParams = new URLSearchParams();
            if (filterStartDate) currentParams.append('startDate', filterStartDate);
            if (filterEndDate) currentParams.append('endDate', filterEndDate);
            if (filterType) currentParams.append('type', filterType);
            if (filterArea) currentParams.append('area', filterArea);
            if (isTopClientsModalOpen) currentParams.append('limit', topClientsLimit.toString());

            const currentRes = await api.get(`/reports/dashboard?${currentParams.toString()}`);
            setModalStats(currentRes.data);

            // 2. Calculate & Fetch Previous Period Data
            if (filterStartDate && filterEndDate) {
                const start = new Date(filterStartDate);
                const end = new Date(filterEndDate);
                const diffTime = Math.abs(end.getTime() - start.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
                
                const prevEnd = new Date(start);
                prevEnd.setDate(prevEnd.getDate() - 1);
                
                const prevStart = new Date(prevEnd);
                prevStart.setDate(prevStart.getDate() - diffDays);

                const prevStartStr = prevStart.toISOString().split('T')[0];
                const prevEndStr = prevEnd.toISOString().split('T')[0];
                setComparisonDates({ start: prevStartStr, end: prevEndStr });

                const prevParams = new URLSearchParams();
                prevParams.append('startDate', prevStartStr);
                prevParams.append('endDate', prevEndStr);
                if (filterType) prevParams.append('type', filterType);
                if (filterArea) prevParams.append('area', filterArea);
                if (isTopClientsModalOpen) prevParams.append('limit', topClientsLimit.toString());

                const prevRes = await api.get(`/reports/dashboard?${prevParams.toString()}`);
                setComparisonStats(prevRes.data);
            } else {
                 setComparisonStats(null);
                 setComparisonDates(null);
            }

        } catch (err) {
            console.error(err);
        } finally {
            setLoadingModal(false);
        }
    };

    fetchModalData();
  }, [isModalOpen, isStatusModalOpen, isTypeModalOpen, isAvgTimeModalOpen, isAreaModalOpen, isResponsibleModalOpen, isTopClientsModalOpen, isCreatedVsResolvedModalOpen, filterStartDate, filterEndDate, filterType, filterArea, topClientsLimit]);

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

  const getStatusLabel = (status: string) => {
    switch (status) {
      case ClaimStatus.PENDING: return 'Pendiente';
      case ClaimStatus.IN_PROCESS: return 'En Proceso';
      case ClaimStatus.RESOLVED: return 'Resuelto';
      default: return status;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case ClaimType.TECHNICAL_SUPPORT: return '#0088FE';
      case ClaimType.BILLING: return '#00C49F';
      case ClaimType.SALES: return '#FFBB28';
      case ClaimType.OTHER: return '#FF8042';
      default: return '#8884d8';
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  // Procesar datos para los gráficos
  const processStatsData = (data: DashboardStats | null) => {
    if (!data) return [];
    
    const dataMap: { [key: string]: any } = {};

    data.monthlyStats.forEach(item => {
        let key = '';
        let sortValue = 0;

        if (item._id.day) {
            const dayStr = item._id.day.toString().padStart(2, '0');
            const monthStr = item._id.month.toString().padStart(2, '0');
            key = `${dayStr}/${monthStr}/${item._id.year}`;
            sortValue = item._id.year * 10000 + item._id.month * 100 + item._id.day;
        } else if (item._id.week) {
             key = `S${item._id.week}/${item._id.year}`;
             sortValue = item._id.year * 100 + item._id.week;
        } else {
             const monthStr = item._id.month.toString().padStart(2, '0');
             key = `${monthStr}/${item._id.year}`;
             sortValue = item._id.year * 100 + item._id.month;
        }

        if (!dataMap[key]) {
            dataMap[key] = { name: key, sortValue };
        }
        dataMap[key][item._id.status] = item.count;
    });

    return Object.values(dataMap).sort((a, b) => a.sortValue - b.sortValue);
  };

  const processTypeStats = (data: any[] | undefined) => {
    if (!data) return [];
    if (typeSortOrder === 'none') return data;
    
    return [...data].sort((a, b) => {
        if (typeSortOrder === 'asc') return a.count - b.count;
        return b.count - a.count;
    });
  };

  const getDynamicColorMap = (data1: any[] | undefined, data2: any[] | undefined, keyField: string = '_id') => {
    const uniqueKeys = new Set<string>();
    if (data1) data1.forEach(item => uniqueKeys.add(item[keyField]));
    if (data2) data2.forEach(item => uniqueKeys.add(item[keyField]));
    
    const colorMap: { [key: string]: string } = {};
    const sortedKeys = Array.from(uniqueKeys).sort(); // Ordenar para consistencia
    
    sortedKeys.forEach((key, index) => {
        colorMap[key] = COLORS[index % COLORS.length];
    });
    
    return colorMap;
  };

  const monthlyData = processStatsData(stats);
  const modalCurrentData = processStatsData(modalStats);
  const modalPrevData = processStatsData(comparisonStats);

  const areaColorMap = React.useMemo(() => getDynamicColorMap(modalStats?.statsByArea, comparisonStats?.statsByArea), [modalStats, comparisonStats]);
  const responsibleColorMap = React.useMemo(() => getDynamicColorMap(modalStats?.statsByAssignee, comparisonStats?.statsByAssignee), [modalStats, comparisonStats]);
  const topClientsColorMap = React.useMemo(() => getDynamicColorMap(modalStats?.topClients, comparisonStats?.topClients, 'name'), [modalStats, comparisonStats]);

  const getProcessedTopClientsData = (data: any[] | undefined) => {
    return [...(data || [])].sort((a, b) => topClientsSort === 'desc' ? b.count - a.count : a.count - b.count);
  };

  const getProcessedResponsibleData = (data: any[] | undefined) => {
    const sorted = [...(data || [])].sort((a, b) => responsibleSort === 'desc' ? b.count - a.count : a.count - b.count);
    return responsibleLimit > 0 ? sorted.slice(0, responsibleLimit) : sorted;
  };

  if (loading) return <div style={{ padding: '2rem' }}>Cargando panel...</div>;

  const slides = [
      {
          title: "Visión General",
          components: [
              // Gráfico de Tendencia Mensual
              <div key="monthly" style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
                      Tendencia de Reclamos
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
                  <button
                    onClick={() => setIsModalOpen(true)}
                    style={{
                        marginTop: '1rem',
                        backgroundColor: '#2563EB',
                        color: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: '0.375rem',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.875rem'
                    }}
                  >
                    Detalles
                  </button>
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
                  <button
                    onClick={() => setIsStatusModalOpen(true)}
                    style={{
                        marginTop: '1rem',
                        backgroundColor: '#2563EB',
                        color: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: '0.375rem',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.875rem'
                    }}
                  >
                    Detalles
                  </button>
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
                              <Bar dataKey="count" fill="#8884d8" name="Cantidad">
                                  {stats?.statsByType.map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={getTypeColor(entry._id)} />
                                  ))}
                              </Bar>
                          </BarChart>
                      </ResponsiveContainer>
                  </div>
                  <button
                    onClick={() => setIsTypeModalOpen(true)}
                    style={{
                        marginTop: '1rem',
                        backgroundColor: '#2563EB',
                        color: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: '0.375rem',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.875rem'
                    }}
                  >
                    Detalles
                  </button>
              </div>,
              // Average Resolution Time
              <div key="avgTime" style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
                      Tiempo Promedio de Resolución (Horas)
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
                  <button
                    onClick={() => setIsAvgTimeModalOpen(true)}
                    style={{
                        marginTop: '1rem',
                        backgroundColor: '#2563EB',
                        color: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: '0.375rem',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.875rem'
                    }}
                  >
                    Detalles
                  </button>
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
                  <button
                    onClick={() => setIsAreaModalOpen(true)}
                    style={{
                        marginTop: '1rem',
                        backgroundColor: '#2563EB',
                        color: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: '0.375rem',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.875rem'
                    }}
                  >
                    Detalles
                  </button>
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
                  <button
                    onClick={() => setIsResponsibleModalOpen(true)}
                    style={{
                        marginTop: '1rem',
                        backgroundColor: '#2563EB',
                        color: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: '0.375rem',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.875rem'
                    }}
                  >
                    Detalles
                  </button>
              </div>
          ]
      },
      {
          title: "Métricas Avanzadas",
          components: [
              // Top 5 Clientes
              <div key="topClients" style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
                      Clientes con más reclamos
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
                  <button
                    onClick={() => setIsTopClientsModalOpen(true)}
                    style={{
                        marginTop: '1rem',
                        backgroundColor: '#2563EB',
                        color: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: '0.375rem',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.875rem'
                    }}
                  >
                    Detalles
                  </button>
              </div>,
              // Creados vs Resueltos
              <div key="createdVsResolved" style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
                      Reclamos Creados vs Resueltos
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
                  <button
                    onClick={() => setIsCreatedVsResolvedModalOpen(true)}
                    style={{
                        marginTop: '1rem',
                        backgroundColor: '#2563EB',
                        color: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: '0.375rem',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.875rem'
                    }}
                  >
                    Detalles
                  </button>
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

      {isModalOpen && (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000
        }}>
            <div style={{
                backgroundColor: 'white',
                padding: '2rem',
                borderRadius: '0.5rem',
                width: '95%',
                maxWidth: '1400px',
                maxHeight: '90vh',
                overflowY: 'auto',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <button
                    onClick={() => setIsModalOpen(false)}
                    style={{
                        position: 'absolute',
                        top: '1rem',
                        right: '1rem',
                        backgroundColor: 'transparent',
                        border: 'none',
                        fontSize: '1.5rem',
                        cursor: 'pointer',
                        color: '#6B7280',
                        zIndex: 10
                    }}
                >
                    &times;
                </button>
                
                {/* Barra de Filtros */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap', padding: '1.5rem', backgroundColor: '#FFFFFF', borderRadius: '0.5rem', border: '1px solid #E5E7EB', alignItems: 'flex-end', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Desde</label>
                        <input type="date" value={filterStartDate} onChange={e => setFilterStartDate(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', colorScheme: 'light' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Hasta</label>
                        <input type="date" value={filterEndDate} onChange={e => setFilterEndDate(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', colorScheme: 'light' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Reclamo</label>
                        <select value={filterType} onChange={e => setFilterType(e.target.value as ClaimType)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="">Todos</option>
                            {Object.values(ClaimType).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Área</label>
                        <select value={filterArea} onChange={e => setFilterArea(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="">Todas</option>
                            {areas.map(a => <option key={a._id} value={a._id}>{a.name}</option>)}
                        </select>
                    </div>
                    <div style={{ height: '62px', display: 'flex', alignItems: 'flex-end', gap: '0.5rem' }}>
                        <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', color: '#374151', fontWeight: '500', fontSize: '0.875rem', padding: '0.5rem', backgroundColor: 'white', border: '1px solid #D1D5DB', borderRadius: '0.375rem', height: '38px', boxSizing: 'border-box' }}>
                            <input 
                                type="checkbox" 
                                checked={isStacked} 
                                onChange={e => setIsStacked(e.target.checked)} 
                                style={{ marginRight: '0.5rem', width: '1rem', height: '1rem', cursor: 'pointer' }} 
                            />
                            Apilar
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', color: '#374151', fontWeight: '500', fontSize: '0.875rem', padding: '0.5rem', backgroundColor: 'white', border: '1px solid #D1D5DB', borderRadius: '0.375rem', height: '38px', boxSizing: 'border-box' }}>
                            <input 
                                type="checkbox" 
                                checked={isHorizontal} 
                                onChange={e => setIsHorizontal(e.target.checked)} 
                                style={{ marginRight: '0.5rem', width: '1rem', height: '1rem', cursor: 'pointer' }} 
                            />
                            Horizontal
                        </label>
                    </div>
                    <div>
                        <button 
                            onClick={() => {
                                setFilterStartDate(getFirstDayOfCurrentMonth());
                                setFilterEndDate(getLastDayOfCurrentMonth());
                                setFilterType('');
                                setFilterArea('');
                                setIsStacked(false);
                                setIsHorizontal(false);
                            }}
                            style={{ 
                                padding: '0.5rem 1rem', 
                                borderRadius: '0.375rem', 
                                border: '1px solid #D1D5DB', 
                                backgroundColor: '#F3F4F6', 
                                color: '#374151', 
                                cursor: 'pointer',
                                fontWeight: '500',
                                height: '38px' // Alineación visual con los inputs
                            }}
                        >
                            Limpiar Filtros
                        </button>
                    </div>
                </div>

                {loadingModal ? (
                    <div style={{ padding: '2rem', textAlign: 'center' }}>Cargando datos...</div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: comparisonStats ? '1fr 1fr' : '1fr', gap: '2rem' }}>
                        
                        {/* Gráfico Comparativo (Anterior) */}
                        {comparisonStats && (
                            <div style={{ border: '1px solid #E5E7EB', borderRadius: '0.5rem', padding: '1rem' }}>
                                <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#6B7280' }}>
                                    Periodo Anterior {comparisonDates ? `(${comparisonDates.start} - ${comparisonDates.end})` : ''}
                                </h4>
                                <div style={{ height: '400px' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart 
                                            layout={isHorizontal ? "vertical" : "horizontal"}
                                            data={modalPrevData} 
                                            margin={{ top: 20, right: 30, left: 20, bottom: 5 }} 
                                            barGap={0} 
                                            barCategoryGap="20%"
                                        >
                                            <CartesianGrid strokeDasharray="3 3" />
                                            {isHorizontal ? (
                                                <>
                                                    <XAxis type="number" />
                                                    <YAxis dataKey="name" type="category" width={100} />
                                                </>
                                            ) : (
                                                <>
                                                    <XAxis dataKey="name" />
                                                    <YAxis />
                                                </>
                                            )}
                                            <Tooltip />
                                            <Legend />
                                            <Bar dataKey={ClaimStatus.PENDING} stackId={isStacked ? "a" : undefined} fill="#93C5FD" name="Pendiente" />
                                            <Bar dataKey={ClaimStatus.IN_PROCESS} stackId={isStacked ? "a" : undefined} fill="#FCD34D" name="En Proceso" />
                                            <Bar dataKey={ClaimStatus.RESOLVED} stackId={isStacked ? "a" : undefined} fill="#6EE7B7" name="Resuelto" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        )}

                        {/* Gráfico Actual */}
                        <div style={{ border: '1px solid #E5E7EB', borderRadius: '0.5rem', padding: '1rem' }}>
                            <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
                                Periodo Seleccionado {filterStartDate && filterEndDate ? `(${filterStartDate} - ${filterEndDate})` : ''}
                            </h4>
                            <div style={{ height: '400px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart 
                                        layout={isHorizontal ? "vertical" : "horizontal"}
                                        data={modalCurrentData} 
                                        margin={{ top: 20, right: 30, left: 20, bottom: 5 }} 
                                        barGap={0} 
                                        barCategoryGap="20%"
                                    >
                                        <CartesianGrid strokeDasharray="3 3" />
                                        {isHorizontal ? (
                                            <>
                                                <XAxis type="number" />
                                                <YAxis dataKey="name" type="category" width={100} />
                                            </>
                                        ) : (
                                            <>
                                                <XAxis dataKey="name" />
                                                <YAxis />
                                            </>
                                        )}
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey={ClaimStatus.PENDING} stackId={isStacked ? "a" : undefined} fill="#3B82F6" name="Pendiente" />
                                         <Bar dataKey={ClaimStatus.IN_PROCESS} stackId={isStacked ? "a" : undefined} fill="#F59E0B" name="En Proceso" />
                                         <Bar dataKey={ClaimStatus.RESOLVED} stackId={isStacked ? "a" : undefined} fill="#10B981" name="Resuelto" />
                                     </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                    </div>
                )}
            </div>
        </div>
      )}

      {isStatusModalOpen && (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000
        }}>
            <div style={{
                backgroundColor: 'white',
                padding: '2rem',
                borderRadius: '0.5rem',
                width: '95%',
                maxWidth: '1400px',
                maxHeight: '90vh',
                overflowY: 'auto',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <button
                    onClick={() => setIsStatusModalOpen(false)}
                    style={{
                        position: 'absolute',
                        top: '1rem',
                        right: '1rem',
                        backgroundColor: 'transparent',
                        border: 'none',
                        fontSize: '1.5rem',
                        cursor: 'pointer',
                        color: '#6B7280',
                        zIndex: 10
                    }}
                >
                    &times;
                </button>
                
                {/* Barra de Filtros (Reutilizada) */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap', padding: '1.5rem', backgroundColor: '#FFFFFF', borderRadius: '0.5rem', border: '1px solid #E5E7EB', alignItems: 'flex-end', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Desde</label>
                        <input type="date" value={filterStartDate} onChange={e => setFilterStartDate(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', colorScheme: 'light' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Hasta</label>
                        <input type="date" value={filterEndDate} onChange={e => setFilterEndDate(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', colorScheme: 'light' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Reclamo</label>
                        <select value={filterType} onChange={e => setFilterType(e.target.value as ClaimType)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="">Todos</option>
                            {Object.values(ClaimType).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Área</label>
                        <select value={filterArea} onChange={e => setFilterArea(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="">Todas</option>
                            {areas.map(a => <option key={a._id} value={a._id}>{a.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Gráfico</label>
                        <select value={statusChartType} onChange={e => setStatusChartType(e.target.value as 'pie' | 'bar' | 'area')} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="pie">Gráfico de Torta</option>
                            <option value="bar">Gráfico de Barras</option>
                            <option value="area">Gráfico de Área</option>
                        </select>
                    </div>
                    <div>
                        <button 
                            onClick={() => {
                                setFilterStartDate(getFirstDayOfCurrentMonth());
                                setFilterEndDate(getLastDayOfCurrentMonth());
                                setFilterType('');
                                setFilterArea('');
                                setStatusChartType('pie');
                            }}
                            style={{ 
                                padding: '0.5rem 1rem', 
                                borderRadius: '0.375rem', 
                                border: '1px solid #D1D5DB', 
                                backgroundColor: '#F3F4F6', 
                                color: '#374151', 
                                cursor: 'pointer',
                                fontWeight: '500',
                                height: '38px'
                            }}
                        >
                            Limpiar Filtros
                        </button>
                    </div>
                </div>

                {loadingModal ? (
                    <div style={{ padding: '2rem', textAlign: 'center' }}>Cargando datos...</div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: comparisonStats ? '1fr 1fr' : '1fr', gap: '2rem' }}>
                        
                        {/* Gráfico Comparativo (Anterior) */}
                        {comparisonStats && (
                            <div style={{ border: '1px solid #E5E7EB', borderRadius: '0.5rem', padding: '1rem' }}>
                                <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#6B7280' }}>
                                    Periodo Anterior {comparisonDates ? `(${comparisonDates.start} - ${comparisonDates.end})` : ''}
                                </h4>
                                <div style={{ height: '400px' }}>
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

                        {/* Gráfico Actual */}
                        <div style={{ border: '1px solid #E5E7EB', borderRadius: '0.5rem', padding: '1rem' }}>
                            <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
                                Periodo Seleccionado {filterStartDate && filterEndDate ? `(${filterStartDate} - ${filterEndDate})` : ''}
                            </h4>
                            <div style={{ height: '400px' }}>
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
      )}

      {isTypeModalOpen && (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000
        }}>
            <div style={{
                backgroundColor: 'white',
                padding: '2rem',
                borderRadius: '0.5rem',
                width: '95%',
                maxWidth: '1400px',
                maxHeight: '90vh',
                overflowY: 'auto',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <button
                    onClick={() => setIsTypeModalOpen(false)}
                    style={{
                        position: 'absolute',
                        top: '1rem',
                        right: '1rem',
                        backgroundColor: 'transparent',
                        border: 'none',
                        fontSize: '1.5rem',
                        cursor: 'pointer',
                        color: '#6B7280',
                        zIndex: 10
                    }}
                >
                    &times;
                </button>
                
                {/* Barra de Filtros (Reutilizada) */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap', padding: '1.5rem', backgroundColor: '#FFFFFF', borderRadius: '0.5rem', border: '1px solid #E5E7EB', alignItems: 'flex-end', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Desde</label>
                        <input type="date" value={filterStartDate} onChange={e => setFilterStartDate(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', colorScheme: 'light' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Hasta</label>
                        <input type="date" value={filterEndDate} onChange={e => setFilterEndDate(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', colorScheme: 'light' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Reclamo</label>
                        <select value={filterType} onChange={e => setFilterType(e.target.value as ClaimType)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="">Todos</option>
                            {Object.values(ClaimType).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Área</label>
                        <select value={filterArea} onChange={e => setFilterArea(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="">Todas</option>
                            {areas.map(a => <option key={a._id} value={a._id}>{a.name}</option>)}
                        </select>
                    </div>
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
                    <div>
                        <button 
                            onClick={() => {
                                setFilterStartDate(getFirstDayOfCurrentMonth());
                                setFilterEndDate(getLastDayOfCurrentMonth());
                                setFilterType('');
                                setFilterArea('');
                                setTypeChartType('bar');
                                setTypeSortOrder('none');
                            }}
                            style={{ 
                                padding: '0.5rem 1rem', 
                                borderRadius: '0.375rem', 
                                border: '1px solid #D1D5DB', 
                                backgroundColor: '#F3F4F6', 
                                color: '#374151', 
                                cursor: 'pointer',
                                fontWeight: '500',
                                height: '38px'
                            }}
                        >
                            Limpiar Filtros
                        </button>
                    </div>
                </div>

                {loadingModal ? (
                    <div style={{ padding: '2rem', textAlign: 'center' }}>Cargando datos...</div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: comparisonStats ? '1fr 1fr' : '1fr', gap: '2rem' }}>
                        
                        {/* Gráfico Comparativo (Anterior) */}
                        {comparisonStats && (
                            <div style={{ border: '1px solid #E5E7EB', borderRadius: '0.5rem', padding: '1rem' }}>
                                <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#6B7280' }}>
                                    Periodo Anterior {comparisonDates ? `(${comparisonDates.start} - ${comparisonDates.end})` : ''}
                                </h4>
                                <div style={{ height: '400px' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        {typeChartType === 'pie' ? (
                                            <PieChart>
                                                <Pie
                                                    data={processTypeStats(comparisonStats.statsByType)}
                                                    cx="50%"
                                                    cy="50%"
                                                    labelLine={false}
                                                    label={({ name, percent }: { name?: string | number; percent?: number }) => `${name ?? ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                                                    outerRadius={120}
                                                    fill="#8884d8"
                                                    dataKey="count"
                                                    nameKey="_id"
                                                >
                                                    {processTypeStats(comparisonStats.statsByType).map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={getTypeColor(entry._id)} />
                                                    ))}
                                                </Pie>
                                                <Tooltip />
                                                <Legend />
                                            </PieChart>
                                        ) : typeChartType === 'bar' ? (
                                            <BarChart data={processTypeStats(comparisonStats.statsByType)} layout="vertical" margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis type="number" />
                                                <YAxis dataKey="_id" type="category" width={100} />
                                                <Tooltip />
                                                <Legend />
                                                <Bar dataKey="count" name="Cantidad" fill="#8884d8">
                                                     {processTypeStats(comparisonStats.statsByType).map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={getTypeColor(entry._id)} />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        ) : (
                                            <AreaChart data={processTypeStats(comparisonStats.statsByType)} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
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

                        {/* Gráfico Actual */}
                        <div style={{ border: '1px solid #E5E7EB', borderRadius: '0.5rem', padding: '1rem' }}>
                            <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
                                Periodo Seleccionado {filterStartDate && filterEndDate ? `(${filterStartDate} - ${filterEndDate})` : ''}
                            </h4>
                            <div style={{ height: '400px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    {typeChartType === 'pie' ? (
                                        <PieChart>
                                            <Pie
                                                data={processTypeStats(modalStats?.statsByType)}
                                                cx="50%"
                                                cy="50%"
                                                labelLine={false}
                                                label={({ name, percent }: { name?: string | number; percent?: number }) => `${name ?? ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                                                outerRadius={120}
                                                fill="#8884d8"
                                                dataKey="count"
                                                nameKey="_id"
                                            >
                                                {processTypeStats(modalStats?.statsByType).map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={getTypeColor(entry._id)} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                            <Legend />
                                        </PieChart>
                                    ) : typeChartType === 'bar' ? (
                                        <BarChart data={processTypeStats(modalStats?.statsByType)} layout="vertical" margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis type="number" />
                                            <YAxis dataKey="_id" type="category" width={100} />
                                            <Tooltip />
                                            <Legend />
                                            <Bar dataKey="count" name="Cantidad" fill="#8884d8">
                                                {processTypeStats(modalStats?.statsByType).map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={getTypeColor(entry._id)} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    ) : (
                                        <AreaChart data={processTypeStats(modalStats?.statsByType)} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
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
      )}
      
      {/* Modal para Tiempo Promedio de Resolución */}
      {isAvgTimeModalOpen && (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000
        }}>
            <div style={{
                backgroundColor: 'white',
                padding: '2rem',
                borderRadius: '0.5rem',
                width: '90%',
                maxWidth: '1200px',
                maxHeight: '90vh',
                overflowY: 'auto',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '2rem' }}>
                    <button 
                        onClick={() => {
                            setIsAvgTimeModalOpen(false);
                            setFilterStartDate('');
                            setFilterEndDate('');
                            setFilterType('');
                            setFilterArea('');
                            setAvgTimeChartType('bar');
                            setAvgTimeGroupBy('type');
                        }}
                        style={{ fontSize: '1.5rem', color: '#6B7280', border: 'none', background: 'none', cursor: 'pointer' }}
                    >
                        ✕
                    </button>
                </div>

                {/* Filtros Modal */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap', padding: '1.5rem', backgroundColor: '#FFFFFF', borderRadius: '0.5rem', border: '1px solid #E5E7EB', alignItems: 'flex-end', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Desde</label>
                        <input type="date" value={filterStartDate} onChange={e => setFilterStartDate(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', colorScheme: 'light' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Hasta</label>
                        <input type="date" value={filterEndDate} onChange={e => setFilterEndDate(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', colorScheme: 'light' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Reclamo</label>
                        <select value={filterType} onChange={e => setFilterType(e.target.value as ClaimType)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="">Todos</option>
                            {Object.values(ClaimType).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Área</label>
                        <select value={filterArea} onChange={e => setFilterArea(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="">Todas</option>
                            {areas.map(a => <option key={a._id} value={a._id}>{a.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Agrupar por</label>
                        <select value={avgTimeGroupBy} onChange={e => setAvgTimeGroupBy(e.target.value as 'type' | 'priority')} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="type">Tipo</option>
                            <option value="priority">Prioridad</option>
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Gráfico</label>
                        <select value={avgTimeChartType} onChange={e => setAvgTimeChartType(e.target.value as 'bar' | 'area')} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="bar">Gráfico de Barras</option>
                            <option value="area">Gráfico de Área</option>
                        </select>
                    </div>
                    <div>
                        <button 
                            onClick={() => {
                                setFilterStartDate(getFirstDayOfCurrentMonth());
                                setFilterEndDate(getLastDayOfCurrentMonth());
                                setFilterType('');
                                setFilterArea('');
                                setAvgTimeChartType('bar');
                                setAvgTimeGroupBy('type');
                            }}
                            style={{ 
                                padding: '0.5rem 1rem', 
                                borderRadius: '0.375rem', 
                                border: '1px solid #D1D5DB', 
                                backgroundColor: '#F3F4F6', 
                                color: '#374151', 
                                cursor: 'pointer',
                                fontWeight: '500',
                                height: '38px'
                            }}
                        >
                            Limpiar Filtros
                        </button>
                    </div>
                </div>

                {loadingModal ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
                        <div style={{ fontSize: '1.125rem', color: '#4B5563' }}>Cargando datos...</div>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: comparisonStats ? '1fr 1fr' : '1fr', gap: '2rem' }}>
                        {comparisonStats && (
                            <div>
                                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151', textAlign: 'center' }}>
                                    Periodo Anterior ({new Date(comparisonDates!.start).toLocaleDateString()} - {new Date(comparisonDates!.end).toLocaleDateString()})
                                </h3>
                                <div style={{ height: '400px', backgroundColor: '#F9FAFB', padding: '1rem', borderRadius: '0.5rem' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        {avgTimeChartType === 'bar' ? (
                                            <BarChart data={avgTimeGroupBy === 'type' ? comparisonStats.avgResolutionTime : comparisonStats.avgResolutionTimeByPriority}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey={avgTimeGroupBy === 'type' ? 'type' : 'priority'} />
                                                <YAxis />
                                                <Tooltip />
                                                <Legend />
                                                <Bar dataKey="avgDurationHours" fill="#9CA3AF" name="Horas Promedio (Anterior)" />
                                            </BarChart>
                                        ) : (
                                            <AreaChart data={avgTimeGroupBy === 'type' ? comparisonStats.avgResolutionTime : comparisonStats.avgResolutionTimeByPriority} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey={avgTimeGroupBy === 'type' ? 'type' : 'priority'} />
                                                <YAxis />
                                                <Tooltip />
                                                <Legend />
                                                <RechartsArea type="monotone" dataKey="avgDurationHours" stroke="#9CA3AF" fill="#E5E7EB" name="Horas Promedio (Anterior)" />
                                            </AreaChart>
                                        )}
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        )}

                        <div>
                            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151', textAlign: 'center' }}>
                                Periodo Actual {filterStartDate && filterEndDate ? `(${new Date(filterStartDate).toLocaleDateString()} - ${new Date(filterEndDate).toLocaleDateString()})` : ''}
                            </h3>
                            <div style={{ height: '400px', backgroundColor: '#F9FAFB', padding: '1rem', borderRadius: '0.5rem' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    {avgTimeChartType === 'bar' ? (
                                        <BarChart data={avgTimeGroupBy === 'type' ? modalStats?.avgResolutionTime : modalStats?.avgResolutionTimeByPriority}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey={avgTimeGroupBy === 'type' ? 'type' : 'priority'} />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <Bar dataKey="avgDurationHours" fill="#82ca9d" name="Horas Promedio" />
                                        </BarChart>
                                    ) : (
                                        <AreaChart data={avgTimeGroupBy === 'type' ? modalStats?.avgResolutionTime : modalStats?.avgResolutionTimeByPriority} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey={avgTimeGroupBy === 'type' ? 'type' : 'priority'} />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <RechartsArea type="monotone" dataKey="avgDurationHours" stroke="#82ca9d" fill="#82ca9d" name="Horas Promedio" />
                                        </AreaChart>
                                    )}
                                </ResponsiveContainer>
                            </div>
                        </div>

                    </div>
                )}
            </div>
        </div>
      )}

      {/* Modal para Carga por Área */}
      {isAreaModalOpen && (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000
        }}>
            <div style={{
                backgroundColor: 'white',
                padding: '2rem',
                borderRadius: '0.5rem',
                width: '90%',
                maxWidth: '1200px',
                maxHeight: '90vh',
                overflowY: 'auto',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '2rem' }}>
                    <button  
                        onClick={() => {
                            setIsAreaModalOpen(false);
                            setFilterStartDate('');
                            setFilterEndDate('');
                            setFilterType('');
                            setFilterArea('');
                            setAreaChartType('pie');
                        }}
                        style={{ fontSize: '1.5rem', color: '#6B7280', border: 'none', background: 'none', cursor: 'pointer' }}
                    >
                        ✕
                    </button>
                </div>

                {/* Filtros Modal */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap', padding: '1.5rem', backgroundColor: '#FFFFFF', borderRadius: '0.5rem', border: '1px solid #E5E7EB', alignItems: 'flex-end', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Desde</label>
                        <input type="date" value={filterStartDate} onChange={e => setFilterStartDate(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', colorScheme: 'light' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Hasta</label>
                        <input type="date" value={filterEndDate} onChange={e => setFilterEndDate(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', colorScheme: 'light' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Reclamo</label>
                        <select value={filterType} onChange={e => setFilterType(e.target.value as ClaimType)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="">Todos</option>
                            {Object.values(ClaimType).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Área</label>
                        <select value={filterArea} onChange={e => setFilterArea(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="">Todas</option>
                            {areas.map(a => <option key={a._id} value={a._id}>{a.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Gráfico</label>
                        <select value={areaChartType} onChange={e => setAreaChartType(e.target.value as 'pie' | 'bar')} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="pie">Gráfico de Torta</option>
                            <option value="bar">Gráfico de Barras</option>
                        </select>
                    </div>
                    <div>
                        <button 
                            onClick={() => {
                                setFilterStartDate(getFirstDayOfCurrentMonth());
                                setFilterEndDate(getLastDayOfCurrentMonth());
                                setFilterType('');
                                setFilterArea('');
                                setAreaChartType('pie');
                            }}
                            style={{ 
                                padding: '0.5rem 1rem', 
                                borderRadius: '0.375rem', 
                                border: '1px solid #D1D5DB', 
                                backgroundColor: '#F3F4F6', 
                                color: '#374151', 
                                cursor: 'pointer',
                                fontWeight: '500',
                                height: '38px'
                            }}
                        >
                            Limpiar Filtros
                        </button>
                    </div>
                </div>

                {loadingModal ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
                        <div style={{ fontSize: '1.125rem', color: '#4B5563' }}>Cargando datos...</div>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: comparisonStats ? '1fr 1fr' : '1fr', gap: '2rem' }}>
                        {comparisonStats && (
                            <div>
                                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151', textAlign: 'center' }}>
                                    Periodo Anterior ({new Date(comparisonDates!.start).toLocaleDateString()} - {new Date(comparisonDates!.end).toLocaleDateString()})
                                </h3>
                                <div style={{ height: '400px', backgroundColor: '#F9FAFB', padding: '1rem', borderRadius: '0.5rem' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        {areaChartType === 'pie' ? (
                                            <PieChart>
                                                <Pie
                                                    data={comparisonStats.statsByArea}
                                                    cx="50%"
                                                    cy="50%"
                                                    labelLine={false}
                                                    label={({ name, percent }: { name?: string | number; percent?: number }) => `${name ?? ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                                                    outerRadius={120}
                                                    fill="#8884d8"
                                                    dataKey="count"
                                                    nameKey="_id"
                                                >
                                                    {comparisonStats.statsByArea.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={areaColorMap[entry._id]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip />
                                                <Legend />
                                            </PieChart>
                                        ) : (
                                            <BarChart data={comparisonStats.statsByArea} layout="vertical" margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis type="number" />
                                                <YAxis dataKey="_id" type="category" width={100} />
                                                <Tooltip />
                                                <Legend />
                                                <Bar dataKey="count" name="Cantidad" fill="#9CA3AF">
                                                     {comparisonStats.statsByArea.map((entry, index) => (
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
                            <div style={{ height: '400px', backgroundColor: '#F9FAFB', padding: '1rem', borderRadius: '0.5rem' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    {areaChartType === 'pie' ? (
                                        <PieChart>
                                            <Pie
                                                data={modalStats?.statsByArea}
                                                cx="50%"
                                                cy="50%"
                                                labelLine={false}
                                                label={({ name, percent }: { name?: string | number; percent?: number }) => `${name ?? ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                                                outerRadius={120}
                                                fill="#8884d8"
                                                dataKey="count"
                                                nameKey="_id"
                                            >
                                                {modalStats?.statsByArea.map((entry, index) => (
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
                                                 {modalStats?.statsByArea.map((entry, index) => (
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
      )}

      {/* Modal para Carga por Responsable */}
      {isResponsibleModalOpen && (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000
        }}>
            <div style={{
                backgroundColor: 'white',
                padding: '2rem',
                borderRadius: '0.5rem',
                width: '90%',
                maxWidth: '1200px',
                maxHeight: '90vh',
                overflowY: 'auto',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '2rem' }}>
                    <button 
                        onClick={() => {
                            setIsResponsibleModalOpen(false);
                            setFilterStartDate('');
                            setFilterEndDate('');
                            setFilterType('');
                            setFilterArea('');
                            setResponsibleChartType('bar');
                            setResponsibleLimit(10);
                            setResponsibleSort('desc');
                        }}
                        style={{ fontSize: '1.5rem', color: '#6B7280', border: 'none', background: 'none', cursor: 'pointer' }}
                    >
                        ✕
                    </button>
                </div>

                {/* Filtros Modal */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap', padding: '1.5rem', backgroundColor: '#FFFFFF', borderRadius: '0.5rem', border: '1px solid #E5E7EB', alignItems: 'flex-end', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Desde</label>
                        <input type="date" value={filterStartDate} onChange={e => setFilterStartDate(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', colorScheme: 'light' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Hasta</label>
                        <input type="date" value={filterEndDate} onChange={e => setFilterEndDate(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', colorScheme: 'light' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Reclamo</label>
                        <select value={filterType} onChange={e => setFilterType(e.target.value as ClaimType)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="">Todos</option>
                            {Object.values(ClaimType).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Área</label>
                        <select value={filterArea} onChange={e => setFilterArea(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="">Todas</option>
                            {areas.map(a => <option key={a._id} value={a._id}>{a.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Límite</label>
                        <input type="number" min="1" value={responsibleLimit} onChange={e => setResponsibleLimit(parseInt(e.target.value) || 10)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', width: '80px' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Orden</label>
                        <select value={responsibleSort} onChange={e => setResponsibleSort(e.target.value as 'desc' | 'asc')} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="desc">Mayor a Menor</option>
                            <option value="asc">Menor a Mayor</option>
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Gráfico</label>
                        <select value={responsibleChartType} onChange={e => setResponsibleChartType(e.target.value as 'bar' | 'pie')} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="bar">Gráfico de Barras</option>
                            <option value="pie">Gráfico de Torta</option>
                        </select>
                    </div>
                    <div>
                        <button 
                            onClick={() => {
                                setFilterStartDate(getFirstDayOfCurrentMonth());
                                setFilterEndDate(getLastDayOfCurrentMonth());
                                setFilterType('');
                                setFilterArea('');
                                setResponsibleChartType('bar');
                                setResponsibleLimit(10);
                                setResponsibleSort('desc');
                            }}
                            style={{ 
                                padding: '0.5rem 1rem', 
                                borderRadius: '0.375rem', 
                                border: '1px solid #D1D5DB', 
                                backgroundColor: '#F3F4F6', 
                                color: '#374151', 
                                cursor: 'pointer',
                                fontWeight: '500',
                                height: '38px'
                            }}
                        >
                            Limpiar Filtros
                        </button>
                    </div>
                </div>

                {loadingModal ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
                        <div style={{ fontSize: '1.125rem', color: '#4B5563' }}>Cargando datos...</div>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: comparisonStats ? '1fr 1fr' : '1fr', gap: '2rem' }}>
                        {comparisonStats && (
                            <div>
                                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151', textAlign: 'center' }}>
                                    Periodo Anterior ({new Date(comparisonDates!.start).toLocaleDateString()} - {new Date(comparisonDates!.end).toLocaleDateString()})
                                </h3>
                                <div style={{ height: '400px', backgroundColor: '#F9FAFB', padding: '1rem', borderRadius: '0.5rem' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        {responsibleChartType === 'pie' ? (
                                            <PieChart>
                                                <Pie
                                                    data={getProcessedResponsibleData(comparisonStats?.statsByAssignee)}
                                                    cx="50%"
                                                    cy="50%"
                                                    labelLine={false}
                                                    label={({ name, percent }: { name?: string | number; percent?: number }) => `${name ?? ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                                                    outerRadius={120}
                                                    fill="#8884d8"
                                                    dataKey="count"
                                                    nameKey="_id"
                                                >
                                                    {getProcessedResponsibleData(comparisonStats?.statsByAssignee).map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={responsibleColorMap[entry._id]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip />
                                                <Legend />
                                            </PieChart>
                                        ) : (
                                            <BarChart 
                                                layout="vertical"
                                                data={getProcessedResponsibleData(comparisonStats?.statsByAssignee)}
                                                margin={{ top: 20, right: 30, left: 40, bottom: 5 }}
                                            >
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis type="number" />
                                                <YAxis dataKey="_id" type="category" width={100} />
                                                <Tooltip />
                                                <Legend />
                                                <Bar dataKey="count" name="Cantidad" fill="#9CA3AF">
                                                     {getProcessedResponsibleData(comparisonStats?.statsByAssignee).map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={responsibleColorMap[entry._id]} />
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
                            <div style={{ height: '400px', backgroundColor: '#F9FAFB', padding: '1rem', borderRadius: '0.5rem' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    {responsibleChartType === 'pie' ? (
                                        <PieChart>
                                            <Pie
                                                data={getProcessedResponsibleData(modalStats?.statsByAssignee)}
                                                cx="50%"
                                                cy="50%"
                                                labelLine={false}
                                                label={({ name, percent }: { name?: string | number; percent?: number }) => `${name ?? ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                                                outerRadius={120}
                                                fill="#8884d8"
                                                dataKey="count"
                                                nameKey="_id"
                                            >
                                                {getProcessedResponsibleData(modalStats?.statsByAssignee).map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={responsibleColorMap[entry._id]} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                            <Legend />
                                        </PieChart>
                                    ) : (
                                        <BarChart 
                                            layout="vertical"
                                            data={getProcessedResponsibleData(modalStats?.statsByAssignee)}
                                            margin={{ top: 20, right: 30, left: 40, bottom: 5 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis type="number" />
                                            <YAxis dataKey="_id" type="category" width={100} />
                                            <Tooltip />
                                            <Legend />
                                            <Bar dataKey="count" name="Cantidad" fill="#8884d8">
                                                 {getProcessedResponsibleData(modalStats?.statsByAssignee).map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={responsibleColorMap[entry._id]} />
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
      )}

      {/* Modal para Top Clientes */}
      {isTopClientsModalOpen && (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000
        }}>
            <div style={{
                backgroundColor: 'white',
                padding: '2rem',
                borderRadius: '0.5rem',
                width: '90%',
                maxWidth: '1200px',
                maxHeight: '90vh',
                overflowY: 'auto',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '2rem' }}>
                    <button 
                        onClick={() => {
                            setIsTopClientsModalOpen(false);
                            setFilterStartDate('');
                            setFilterEndDate('');
                            setFilterType('');
                            setFilterArea('');
                            setTopClientsChartType('bar');
                            setTopClientsLimit(5);
                            setTopClientsSort('desc');
                        }}
                        style={{ fontSize: '1.5rem', color: '#6B7280', border: 'none', background: 'none', cursor: 'pointer' }}
                    >
                        ✕
                    </button>
                </div>

                {/* Filtros Modal */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap', padding: '1.5rem', backgroundColor: '#FFFFFF', borderRadius: '0.5rem', border: '1px solid #E5E7EB', alignItems: 'flex-end', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Desde</label>
                        <input type="date" value={filterStartDate} onChange={e => setFilterStartDate(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', colorScheme: 'light' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Hasta</label>
                        <input type="date" value={filterEndDate} onChange={e => setFilterEndDate(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', colorScheme: 'light' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Reclamo</label>
                        <select value={filterType} onChange={e => setFilterType(e.target.value as ClaimType)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="">Todos</option>
                            {Object.values(ClaimType).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Área</label>
                        <select value={filterArea} onChange={e => setFilterArea(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="">Todas</option>
                            {areas.map(a => <option key={a._id} value={a._id}>{a.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Límite</label>
                        <input type="number" min="1" value={topClientsLimit} onChange={e => setTopClientsLimit(parseInt(e.target.value) || 5)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', width: '80px' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Gráfico</label>
                        <select value={topClientsChartType} onChange={e => setTopClientsChartType(e.target.value as 'bar' | 'pie')} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="bar">Gráfico de Barras</option>
                            <option value="pie">Gráfico de Torta</option>
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Orden</label>
                        <select value={topClientsSort} onChange={e => setTopClientsSort(e.target.value as 'asc' | 'desc')} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="desc">Mayor a Menor</option>
                            <option value="asc">Menor a Mayor</option>
                        </select>
                    </div>
                    <div>
                        <button 
                            onClick={() => {
                                setFilterStartDate(getFirstDayOfCurrentMonth());
                                setFilterEndDate(getLastDayOfCurrentMonth());
                                setFilterType('');
                                setFilterArea('');
                                setTopClientsChartType('bar');
                                setTopClientsLimit(5);
                                setTopClientsSort('desc');
                            }}
                            style={{ 
                                padding: '0.5rem 1rem', 
                                borderRadius: '0.375rem', 
                                border: '1px solid #D1D5DB', 
                                backgroundColor: '#F3F4F6', 
                                color: '#374151', 
                                cursor: 'pointer',
                                fontWeight: '500',
                                height: '38px'
                            }}
                        >
                            Limpiar Filtros
                        </button>
                    </div>
                </div>

                {loadingModal ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
                        <div style={{ fontSize: '1.125rem', color: '#4B5563' }}>Cargando datos...</div>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: comparisonStats ? '1fr 1fr' : '1fr', gap: '2rem' }}>
                        {comparisonStats && (
                            <div>
                                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151', textAlign: 'center' }}>
                                    Periodo Anterior ({new Date(comparisonDates!.start).toLocaleDateString()} - {new Date(comparisonDates!.end).toLocaleDateString()})
                                </h3>
                                <div style={{ height: '400px', backgroundColor: '#F9FAFB', padding: '1rem', borderRadius: '0.5rem' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        {topClientsChartType === 'pie' ? (
                                            <PieChart>
                                                <Pie
                                                    data={getProcessedTopClientsData(comparisonStats?.topClients)}
                                                    cx="50%"
                                                    cy="50%"
                                                    labelLine={false}
                                                    label={({ name, percent }: { name?: string | number; percent?: number }) => `${name ?? ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                                                    outerRadius={120}
                                                    fill="#8884d8"
                                                    dataKey="count"
                                                    nameKey="name"
                                                >
                                                    {getProcessedTopClientsData(comparisonStats?.topClients).map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={topClientsColorMap[entry.name]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip />
                                                <Legend />
                                            </PieChart>
                                        ) : (
                                            <BarChart 
                                                layout="vertical"
                                                data={getProcessedTopClientsData(comparisonStats?.topClients)}
                                                margin={{ top: 20, right: 30, left: 40, bottom: 5 }}
                                            >
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis type="number" />
                                                <YAxis dataKey="name" type="category" width={100} />
                                                <Tooltip />
                                                <Legend />
                                                <Bar dataKey="count" name="Cantidad" fill="#9CA3AF">
                                                     {getProcessedTopClientsData(comparisonStats?.topClients).map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={topClientsColorMap[entry.name]} />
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
                            <div style={{ height: '400px', backgroundColor: '#F9FAFB', padding: '1rem', borderRadius: '0.5rem' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    {topClientsChartType === 'pie' ? (
                                        <PieChart>
                                            <Pie
                                                data={getProcessedTopClientsData(modalStats?.topClients)}
                                                cx="50%"
                                                cy="50%"
                                                labelLine={false}
                                                label={({ name, percent }: { name?: string | number; percent?: number }) => `${name ?? ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                                                outerRadius={120}
                                                fill="#8884d8"
                                                dataKey="count"
                                                nameKey="name"
                                            >
                                                {getProcessedTopClientsData(modalStats?.topClients).map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={topClientsColorMap[entry.name]} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                            <Legend />
                                        </PieChart>
                                    ) : (
                                        <BarChart 
                                            layout="vertical"
                                            data={getProcessedTopClientsData(modalStats?.topClients)}
                                            margin={{ top: 20, right: 30, left: 40, bottom: 5 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis type="number" />
                                            <YAxis dataKey="name" type="category" width={100} />
                                            <Tooltip />
                                            <Legend />
                                            <Bar dataKey="count" name="Cantidad" fill="#8884d8">
                                                 {getProcessedTopClientsData(modalStats?.topClients).map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={topClientsColorMap[entry.name]} />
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
      )}

      {/* Modal para Creados vs Resueltos */}
      {isCreatedVsResolvedModalOpen && (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000
        }}>
            <div style={{
                backgroundColor: 'white',
                padding: '2rem',
                borderRadius: '0.5rem',
                width: '90%',
                maxWidth: '1200px',
                maxHeight: '90vh',
                overflowY: 'auto',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '2rem' }}>
                    <button 
                        onClick={() => {
                            setIsCreatedVsResolvedModalOpen(false);
                            setFilterStartDate('');
                            setFilterEndDate('');
                            setFilterType('');
                            setFilterArea('');
                            setCreatedVsResolvedChartType('line');
                        }}
                        style={{ fontSize: '1.5rem', color: '#6B7280', border: 'none', background: 'none', cursor: 'pointer' }}
                    >
                        ✕
                    </button>
                </div>

                {/* Filtros Modal */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap', padding: '1.5rem', backgroundColor: '#FFFFFF', borderRadius: '0.5rem', border: '1px solid #E5E7EB', alignItems: 'flex-end', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Desde</label>
                        <input type="date" value={filterStartDate} onChange={e => setFilterStartDate(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', colorScheme: 'light' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Hasta</label>
                        <input type="date" value={filterEndDate} onChange={e => setFilterEndDate(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none', colorScheme: 'light' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Reclamo</label>
                        <select value={filterType} onChange={e => setFilterType(e.target.value as ClaimType)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="">Todos</option>
                            {Object.values(ClaimType).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Área</label>
                        <select value={filterArea} onChange={e => setFilterArea(e.target.value)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="">Todas</option>
                            {areas.map(a => <option key={a._id} value={a._id}>{a.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Tipo Gráfico</label>
                        <select value={createdVsResolvedChartType} onChange={e => setCreatedVsResolvedChartType(e.target.value as 'line' | 'bar' | 'area')} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#111827', outline: 'none' }}>
                            <option value="line">Línea</option>
                            <option value="bar">Barras</option>
                            <option value="area">Área</option>
                        </select>
                    </div>
                    <div>
                        <button 
                            onClick={() => {
                                setFilterStartDate(getFirstDayOfCurrentMonth());
                                setFilterEndDate(getLastDayOfCurrentMonth());
                                setFilterType('');
                                setFilterArea('');
                                setCreatedVsResolvedChartType('line');
                            }}
                            style={{ 
                                padding: '0.5rem 1rem', 
                                borderRadius: '0.375rem', 
                                border: '1px solid #D1D5DB', 
                                backgroundColor: '#F3F4F6', 
                                color: '#374151', 
                                cursor: 'pointer',
                                fontWeight: '500',
                                height: '38px'
                            }}
                        >
                            Limpiar Filtros
                        </button>
                    </div>
                </div>

                {loadingModal ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
                        <div style={{ fontSize: '1.125rem', color: '#4B5563' }}>Cargando datos...</div>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: comparisonStats ? '1fr 1fr' : '1fr', gap: '2rem' }}>
                        {comparisonStats && (
                            <div>
                                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151', textAlign: 'center' }}>
                                    Periodo Anterior ({new Date(comparisonDates!.start).toLocaleDateString()} - {new Date(comparisonDates!.end).toLocaleDateString()})
                                </h3>
                                <div style={{ height: '400px', backgroundColor: '#F9FAFB', padding: '1rem', borderRadius: '0.5rem' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        {createdVsResolvedChartType === 'bar' ? (
                                            <BarChart data={comparisonStats?.createdVsResolved || []}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="date" />
                                                <YAxis />
                                                <Tooltip />
                                                <Legend />
                                                <Bar dataKey="created" fill="#8884d8" name="Creados" />
                                                <Bar dataKey="resolved" fill="#82ca9d" name="Resueltos" />
                                            </BarChart>
                                        ) : createdVsResolvedChartType === 'area' ? (
                                            <AreaChart data={comparisonStats?.createdVsResolved || []}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="date" />
                                                <YAxis />
                                                <Tooltip />
                                                <Legend />
                                                <RechartsArea type="monotone" dataKey="created" stackId="1" stroke="#8884d8" fill="#8884d8" name="Creados" />
                                                <RechartsArea type="monotone" dataKey="resolved" stackId="1" stroke="#82ca9d" fill="#82ca9d" name="Resueltos" />
                                            </AreaChart>
                                        ) : (
                                            <LineChart data={comparisonStats?.createdVsResolved || []}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="date" />
                                                <YAxis />
                                                <Tooltip />
                                                <Legend />
                                                <Line type="monotone" dataKey="created" stroke="#8884d8" name="Creados" />
                                                <Line type="monotone" dataKey="resolved" stroke="#82ca9d" name="Resueltos" />
                                            </LineChart>
                                        )}
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        )}

                        <div>
                            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151', textAlign: 'center' }}>
                                Periodo Actual {filterStartDate && filterEndDate ? `(${new Date(filterStartDate).toLocaleDateString()} - ${new Date(filterEndDate).toLocaleDateString()})` : ''}
                            </h3>
                            <div style={{ height: '400px', backgroundColor: '#F9FAFB', padding: '1rem', borderRadius: '0.5rem' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    {createdVsResolvedChartType === 'bar' ? (
                                        <BarChart data={modalStats?.createdVsResolved || []}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="date" />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <Bar dataKey="created" fill="#8884d8" name="Creados" />
                                            <Bar dataKey="resolved" fill="#82ca9d" name="Resueltos" />
                                        </BarChart>
                                    ) : createdVsResolvedChartType === 'area' ? (
                                        <AreaChart data={modalStats?.createdVsResolved || []}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="date" />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <RechartsArea type="monotone" dataKey="created" stackId="1" stroke="#8884d8" fill="#8884d8" name="Creados" />
                                            <RechartsArea type="monotone" dataKey="resolved" stackId="1" stroke="#82ca9d" fill="#82ca9d" name="Resueltos" />
                                        </AreaChart>
                                    ) : (
                                        <LineChart data={modalStats?.createdVsResolved || []}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="date" />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <Line type="monotone" dataKey="created" stroke="#8884d8" name="Creados" />
                                            <Line type="monotone" dataKey="resolved" stroke="#82ca9d" name="Resueltos" />
                                        </LineChart>
                                    )}
                                </ResponsiveContainer>
                            </div>
                        </div>

                    </div>
                )}
            </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
