import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { ClaimStatus, ClaimType } from '../types';
import type { DashboardStats, Area } from '../types';
import { getStatusColor, getDynamicColorMap, MODAL_OVERLAY_STYLE, MODAL_CONTAINER_LARGE, CLOSE_BUTTON_FLOAT_STYLE, FILTER_BAR_STYLE, CHART_CARD_STYLE, CHART_BOX_STYLE } from '../utils/ui';
import { processStatsData } from '../utils/data';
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
import MonthlyTrendChart from './Dashboard/components/Cards/MonthlyTrendChart';
import StatusDistributionCard from './Dashboard/components/Cards/StatusDistributionCard';
import TypeDistributionCard from './Dashboard/components/Cards/TypeDistributionCard';
import AvgResolutionTimeCard from './Dashboard/components/Cards/AvgResolutionTimeCard';
import AreaWorkloadCard from './Dashboard/components/Cards/AreaWorkloadCard';
import AssigneeWorkloadCard from './Dashboard/components/Cards/AssigneeWorkloadCard';
import TopClientsCard from './Dashboard/components/Cards/TopClientsCard';
import CreatedVsResolvedCard from './Dashboard/components/Cards/CreatedVsResolvedCard';
import AreaModal from './Dashboard/components/Modals/AreaModal';
import ResponsibleModal from './Dashboard/components/Modals/ResponsibleModal';
import TopClientsModal from './Dashboard/components/Modals/TopClientsModal';
import CreatedVsResolvedModal from './Dashboard/components/Modals/CreatedVsResolvedModal';
import StatusModal from './Dashboard/components/Modals/StatusModal';
import TypeModal from './Dashboard/components/Modals/TypeModal';
import AvgTimeModal from './Dashboard/components/Modals/AvgTimeModal';
import { useModalData } from '../hooks/useModalData';
import SlideDeck from './Dashboard/components/Shared/SlideDeck';
import OverviewModal from './Dashboard/components/Modals/OverviewModal';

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
  
  const isAnyModalOpen = isModalOpen || isStatusModalOpen || isTypeModalOpen || isAvgTimeModalOpen || isAreaModalOpen || isResponsibleModalOpen || isTopClientsModalOpen || isCreatedVsResolvedModalOpen;
  const { modalStats, comparisonStats, comparisonDates, loadingModal } = useModalData({
    isAnyModalOpen,
    filterStartDate,
    filterEndDate,
    filterType,
    filterArea,
    includeTopClientsLimit: isTopClientsModalOpen,
    topClientsLimit: topClientsLimit
  });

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
    // Lógica de datos de modales migrada a useModalData
  }, []);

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

  

  // Procesar datos para los gráficos

  const processTypeStats = (data: any[] | undefined) => {
    if (!data) return [];
    if (typeSortOrder === 'none') return data;
    
    return [...data].sort((a, b) => {
        if (typeSortOrder === 'asc') return a.count - b.count;
        return b.count - a.count;
    });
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
              <MonthlyTrendChart key="monthly" data={monthlyData} onOpenDetails={() => setIsModalOpen(true)} />,
              <StatusDistributionCard key="status" data={stats?.statsByStatus || []} onOpenDetails={() => setIsStatusModalOpen(true)} />
          ]
      },
      {
          title: "Análisis por Tipo",
          components: [
              <TypeDistributionCard key="type" data={stats?.statsByType || []} onOpenDetails={() => setIsTypeModalOpen(true)} />,
              <AvgResolutionTimeCard key="avgTime" data={stats?.avgResolutionTime || []} onOpenDetails={() => setIsAvgTimeModalOpen(true)} />
          ]
      },
      {
          title: "Carga de Trabajo",
          components: [
              <AreaWorkloadCard key="area" data={stats?.statsByArea || []} onOpenDetails={() => setIsAreaModalOpen(true)} />,
              <AssigneeWorkloadCard key="assignee" data={stats?.statsByAssignee || []} onOpenDetails={() => setIsResponsibleModalOpen(true)} />
          ]
      },
      {
          title: "Métricas Avanzadas",
          components: [
              <TopClientsCard key="topClients" data={stats?.topClients || []} onOpenDetails={() => setIsTopClientsModalOpen(true)} />,
              <CreatedVsResolvedCard key="createdVsResolved" data={stats?.createdVsResolved || []} onOpenDetails={() => setIsCreatedVsResolvedModalOpen(true)} />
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
        <SlideDeck slides={slides} currentSlide={currentSlide} setCurrentSlide={setCurrentSlide} />
      )}

      {isModalOpen && (
        <OverviewModal
          filterStartDate={filterStartDate}
          filterEndDate={filterEndDate}
          filterType={filterType}
          filterArea={filterArea}
          areas={areas}
          setFilterStartDate={setFilterStartDate}
          setFilterEndDate={setFilterEndDate}
          setFilterType={setFilterType}
          setFilterArea={setFilterArea}
          getFirstDayOfCurrentMonth={getFirstDayOfCurrentMonth}
          getLastDayOfCurrentMonth={getLastDayOfCurrentMonth}
          isStacked={isStacked}
          setIsStacked={setIsStacked}
          isHorizontal={isHorizontal}
          setIsHorizontal={setIsHorizontal}
          loadingModal={loadingModal}
          modalStats={modalStats}
          comparisonStats={comparisonStats}
          comparisonDates={comparisonDates}
          modalPrevData={modalPrevData}
          modalCurrentData={modalCurrentData}
          onClose={() => setIsModalOpen(false)}
        />
      )}

      {isStatusModalOpen && (
        <StatusModal
          filterStartDate={filterStartDate}
          filterEndDate={filterEndDate}
          filterType={filterType}
          filterArea={filterArea}
          areas={areas}
          setFilterStartDate={setFilterStartDate}
          setFilterEndDate={setFilterEndDate}
          setFilterType={setFilterType}
          setFilterArea={setFilterArea}
          getFirstDayOfCurrentMonth={getFirstDayOfCurrentMonth}
          getLastDayOfCurrentMonth={getLastDayOfCurrentMonth}
          statusChartType={statusChartType}
          setStatusChartType={setStatusChartType}
          loadingModal={loadingModal}
          modalStats={modalStats}
          comparisonStats={comparisonStats}
          comparisonDates={comparisonDates}
          onClose={() => {
            setIsStatusModalOpen(false);
            setFilterStartDate('');
            setFilterEndDate('');
            setFilterType('');
            setFilterArea('');
            setStatusChartType('pie');
          }}
        />
      )}

      {isTypeModalOpen && (
        <TypeModal
          filterStartDate={filterStartDate}
          filterEndDate={filterEndDate}
          filterType={filterType}
          filterArea={filterArea}
          areas={areas}
          setFilterStartDate={setFilterStartDate}
          setFilterEndDate={setFilterEndDate}
          setFilterType={setFilterType}
          setFilterArea={setFilterArea}
          getFirstDayOfCurrentMonth={getFirstDayOfCurrentMonth}
          getLastDayOfCurrentMonth={getLastDayOfCurrentMonth}
          typeChartType={typeChartType}
          setTypeChartType={setTypeChartType}
          typeSortOrder={typeSortOrder}
          setTypeSortOrder={setTypeSortOrder}
          loadingModal={loadingModal}
          modalStats={modalStats}
          comparisonStats={comparisonStats}
          comparisonDates={comparisonDates}
          onClose={() => {
            setIsTypeModalOpen(false);
            setFilterStartDate('');
            setFilterEndDate('');
            setFilterType('');
            setFilterArea('');
            setTypeChartType('bar');
            setTypeSortOrder('none');
          }}
        />
      )}
      
      {isAvgTimeModalOpen && (
        <AvgTimeModal
          filterStartDate={filterStartDate}
          filterEndDate={filterEndDate}
          filterType={filterType}
          filterArea={filterArea}
          areas={areas}
          setFilterStartDate={setFilterStartDate}
          setFilterEndDate={setFilterEndDate}
          setFilterType={setFilterType}
          setFilterArea={setFilterArea}
          getFirstDayOfCurrentMonth={getFirstDayOfCurrentMonth}
          getLastDayOfCurrentMonth={getLastDayOfCurrentMonth}
          avgTimeChartType={avgTimeChartType}
          setAvgTimeChartType={setAvgTimeChartType}
          avgTimeGroupBy={avgTimeGroupBy}
          setAvgTimeGroupBy={setAvgTimeGroupBy}
          loadingModal={loadingModal}
          modalStats={modalStats}
          comparisonStats={comparisonStats}
          comparisonDates={comparisonDates}
          onClose={() => {
            setIsAvgTimeModalOpen(false);
            setFilterStartDate('');
            setFilterEndDate('');
            setFilterType('');
            setFilterArea('');
            setAvgTimeChartType('bar');
            setAvgTimeGroupBy('type');
          }}
        />
      )}

      {isAreaModalOpen && (
        <AreaModal
          filterStartDate={filterStartDate}
          filterEndDate={filterEndDate}
          filterType={filterType}
          filterArea={filterArea}
          areas={areas}
          setFilterStartDate={setFilterStartDate}
          setFilterEndDate={setFilterEndDate}
          setFilterType={setFilterType}
          setFilterArea={setFilterArea}
          getFirstDayOfCurrentMonth={getFirstDayOfCurrentMonth}
          getLastDayOfCurrentMonth={getLastDayOfCurrentMonth}
          areaChartType={areaChartType}
          setAreaChartType={setAreaChartType}
          loadingModal={loadingModal}
          modalStats={modalStats}
          comparisonStats={comparisonStats}
          comparisonDates={comparisonDates}
          areaColorMap={areaColorMap}
          onClose={() => {
            setIsAreaModalOpen(false);
            setFilterStartDate('');
            setFilterEndDate('');
            setFilterType('');
            setFilterArea('');
            setAreaChartType('pie');
          }}
        />
      )}

      {isResponsibleModalOpen && (
        <ResponsibleModal
          filterStartDate={filterStartDate}
          filterEndDate={filterEndDate}
          filterType={filterType}
          filterArea={filterArea}
          areas={areas}
          setFilterStartDate={setFilterStartDate}
          setFilterEndDate={setFilterEndDate}
          setFilterType={setFilterType}
          setFilterArea={setFilterArea}
          getFirstDayOfCurrentMonth={getFirstDayOfCurrentMonth}
          getLastDayOfCurrentMonth={getLastDayOfCurrentMonth}
          responsibleChartType={responsibleChartType}
          setResponsibleChartType={setResponsibleChartType}
          responsibleLimit={responsibleLimit}
          setResponsibleLimit={setResponsibleLimit}
          responsibleSort={responsibleSort}
          setResponsibleSort={setResponsibleSort}
          loadingModal={loadingModal}
          modalStats={modalStats}
          comparisonStats={comparisonStats}
          comparisonDates={comparisonDates}
          colorMap={responsibleColorMap}
          onClose={() => {
            setIsResponsibleModalOpen(false);
            setFilterStartDate('');
            setFilterEndDate('');
            setFilterType('');
            setFilterArea('');
            setResponsibleChartType('bar');
            setResponsibleLimit(10);
            setResponsibleSort('desc');
          }}
        />
      )}

      {isTopClientsModalOpen && (
        <TopClientsModal
          filterStartDate={filterStartDate}
          filterEndDate={filterEndDate}
          filterType={filterType}
          filterArea={filterArea}
          areas={areas}
          setFilterStartDate={setFilterStartDate}
          setFilterEndDate={setFilterEndDate}
          setFilterType={setFilterType}
          setFilterArea={setFilterArea}
          getFirstDayOfCurrentMonth={getFirstDayOfCurrentMonth}
          getLastDayOfCurrentMonth={getLastDayOfCurrentMonth}
          chartType={topClientsChartType}
          setChartType={setTopClientsChartType}
          limit={topClientsLimit}
          setLimit={setTopClientsLimit}
          sortOrder={topClientsSort}
          setSortOrder={setTopClientsSort}
          loadingModal={loadingModal}
          modalStats={modalStats}
          comparisonStats={comparisonStats}
          comparisonDates={comparisonDates}
          colorMap={topClientsColorMap}
          onClose={() => {
            setIsTopClientsModalOpen(false);
            setFilterStartDate('');
            setFilterEndDate('');
            setFilterType('');
            setFilterArea('');
            setTopClientsChartType('bar');
            setTopClientsLimit(5);
            setTopClientsSort('desc');
          }}
        />
      )}

      {isCreatedVsResolvedModalOpen && (
        <CreatedVsResolvedModal
          filterStartDate={filterStartDate}
          filterEndDate={filterEndDate}
          filterType={filterType}
          filterArea={filterArea}
          areas={areas}
          setFilterStartDate={setFilterStartDate}
          setFilterEndDate={setFilterEndDate}
          setFilterType={setFilterType}
          setFilterArea={setFilterArea}
          getFirstDayOfCurrentMonth={getFirstDayOfCurrentMonth}
          getLastDayOfCurrentMonth={getLastDayOfCurrentMonth}
          chartType={createdVsResolvedChartType}
          setChartType={setCreatedVsResolvedChartType}
          loadingModal={loadingModal}
          modalStats={modalStats}
          comparisonStats={comparisonStats}
          comparisonDates={comparisonDates}
          onClose={() => {
            setIsCreatedVsResolvedModalOpen(false);
            setFilterStartDate('');
            setFilterEndDate('');
            setFilterType('');
            setFilterArea('');
            setCreatedVsResolvedChartType('line');
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;
