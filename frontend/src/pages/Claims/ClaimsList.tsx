import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { ClaimStatus, ClaimPriority, UserRole } from '../../types';
import type { Claim, Area } from '../../types';
import useAreas from '../../hooks/useAreas';
import usePaginatedList from '../../hooks/usePaginatedList';
import { getStatusColor, getPriorityColor, formatDate } from '../../utils/ui';
import ClaimsFilterBar from './components/ClaimsFilterBar';
import ClaimsPaginationControls from './components/ClaimsPaginationControls';

interface ClaimsListProps {
    onlyMine?: boolean;
}

const ClaimsList: React.FC<ClaimsListProps> = ({ onlyMine = false }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isClient = user?.role === UserRole.CLIENT;
  const { areas } = useAreas();
  const {
    items: claims,
    setItems,
    currentItems: currentClaims,
    currentPage,
    setCurrentPage,
    totalPages,
    searchTerm,
    setSearchTerm,
    fetchItems,
    loading,
    error
  } = usePaginatedList<Claim>('/claims', 6);

  // Filtros
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterPriority, setFilterPriority] = useState<string>('');
  const [filterArea, setFilterArea] = useState<string>('');
  const [filterSort, setFilterSort] = useState<string>('asc');

  useEffect(() => {
    // Esperar a que el usuario esté cargado
    if (onlyMine && !user) return;
    const params: Record<string, string> = {};
    if (filterStatus) params.status = filterStatus;
    if (filterPriority) params.priority = filterPriority;
    if (filterArea) params.areaId = filterArea;
    if (searchTerm) params.search = searchTerm;
    if (filterSort) params.sort = filterSort;
    if (onlyMine && user?._id) params.assignedTo = user._id;
    const transform = (data: Claim[]) => {
      if (!filterStatus) return data.filter(c => c.status !== ClaimStatus.RESOLVED);
      return data;
    };
    fetchItems(params, transform);
  }, [filterStatus, filterPriority, filterArea, filterSort, onlyMine, user]);

  

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleSubmitFilters = () => {
    const params: Record<string, string> = {};
    if (filterStatus) params.status = filterStatus;
    if (filterPriority) params.priority = filterPriority;
    if (filterArea) params.areaId = filterArea;
    if (searchTerm) params.search = searchTerm;
    if (filterSort) params.sort = filterSort;
    if (onlyMine && user?._id) params.assignedTo = user._id;
    const transform = (data: Claim[]) => {
      if (!filterStatus) return data.filter(c => c.status !== ClaimStatus.RESOLVED);
      return data;
    };
    fetchItems(params, transform);
  };

  const handleClear = () => {
    setFilterStatus('');
    setFilterPriority('');
    setSearchTerm('');
    const transform = (data: Claim[]) => data.filter(c => c.status !== ClaimStatus.RESOLVED);
    fetchItems({}, transform);
  };

 



  const handleTakeClaim = async (id: string) => {
    if (!user?._id) return;
    try {
      // Actualizar solo el campo assignedTo usando PATCH
      await api.patch(`/claims/${id}`, { assignedTo: user._id });
      
      // Actualizar el estado local
      setItems(claims.map(c => c._id === id ? { ...c, assignedTo: { _id: user._id, name: user.name, email: user.email, role: user.role } as any } : c));
      alert('Reclamo asignado correctamente');
    } catch (err) {
      console.error(err);
      alert('Error al asignar el reclamo');
    }
  };

  const handleLeaveClaim = async (id: string) => {
    try {
        await api.patch(`/claims/${id}`, { assignedTo: null, status: ClaimStatus.PENDING });

        setItems(claims.map(c => c._id === id ? { ...c, assignedTo: undefined, status: ClaimStatus.PENDING } : c));
        alert('Reclamo liberado correctamente');
    } catch (err) {
        console.error(err);
        alert('Error al liberar el reclamo');
    }
  };

  if (loading) return <div>Cargando reclamos...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827' }}>{onlyMine ? 'Reclamos Asignados' : 'Reclamos'}</h1>
        <button 
            style={{ 
                backgroundColor: '#2563EB', 
                color: 'white', 
                padding: '0.75rem 1.5rem', 
                borderRadius: '0.375rem', 
                border: 'none', 
                fontWeight: '600',
                cursor: 'pointer'
            }}
            onClick={() => navigate('/claims/new')}
        >
            + Nuevo Reclamo
        </button>
      </div>

      <ClaimsFilterBar
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        filterPriority={filterPriority}
        setFilterPriority={setFilterPriority}
        filterSort={filterSort}
        setFilterSort={setFilterSort}
        onSubmit={handleSubmitFilters}
        onClear={handleClear}
      />

      {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}

      <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
            <tr>
              <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Título</th>
              {!isClient && <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Cliente</th>}
              <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Proyecto</th>
              <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Área</th>
              <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Estado</th>
              <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Prioridad</th>
              {!isClient && !onlyMine && <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563', whiteSpace: 'nowrap' }}>Asignado a</th>}
              <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Fecha</th>
              <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {currentClaims.length === 0 ? (
                <tr>
                    <td colSpan={isClient ? 6 : 8} style={{ padding: '2rem', textAlign: 'center', color: '#6B7280' }}>
                        No hay reclamos registrados.
                    </td>
                </tr>
            ) : (
                currentClaims.map((claim) => (
                <tr key={claim._id} style={{ borderBottom: '1px solid #E5E7EB' }}>
                    <td style={{ padding: '1rem' }}>
                        <div 
                            style={{ fontWeight: '500', color: '#2563EB', cursor: 'pointer' }}
                            onClick={() => navigate(`/claims/${claim._id}`)}
                        >
                            {claim.title}
                        </div>
                    </td>
                    {!isClient && (
                    <td style={{ padding: '1rem' }}>
                        <div style={{ color: '#374151' }}>{claim.client?.name || 'N/A'}</div>
                    </td>
                    )}
                    <td style={{ padding: '1rem' }}>
                        <div style={{ fontSize: '0.875rem', color: '#6B7280' }}>{claim.project?.name || '-'}</div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                        <div style={{ fontSize: '0.875rem', color: '#6B7280' }}>{claim.area?.name || '-'}</div>
                    </td>
                    <td style={{ padding: '1rem', whiteSpace: 'nowrap' }}>
                        <span style={{ 
                            padding: '0.25rem 0.75rem', 
                            borderRadius: '9999px', 
                            fontSize: '0.75rem', 
                            fontWeight: '500',
                            backgroundColor: `${getStatusColor(claim.status)}20`,
                            color: getStatusColor(claim.status),
                            whiteSpace: 'nowrap',
                            display: 'inline-block'
                        }}>
                            {claim.status}
                        </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: getPriorityColor(claim.priority) }}></div>
                            <span style={{ color: '#374151' }}>{claim.priority}</span>
                        </div>
                    </td>
                    {!isClient && !onlyMine && (
                    <td style={{ padding: '1rem', color: '#4B5563' }}>
                        {claim.assignedTo?.name || 'Sin asignar'}
                    </td>
                    )}
                    <td style={{ padding: '1rem', color: '#6B7280', fontSize: '0.875rem' }}>
                        {new Date(claim.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '1rem', whiteSpace: 'nowrap' }}>
                        <button
                            onClick={() => navigate(`/claims/${claim._id}`)}
                            style={{
                                backgroundColor: '#10B981',
                                color: 'white',
                                padding: '0.5rem 1rem',
                                borderRadius: '0.375rem',
                                border: 'none',
                                cursor: 'pointer',
                                fontWeight: '600',
                                marginRight: '0.5rem'
                            }}
                        >
                            Ver
                        </button>
                        {(user?.role === UserRole.AGENT || user?.role === UserRole.SUPERVISOR || user?.role === UserRole.ADMIN) && !claim.assignedTo && (
                            <button
                                onClick={() => handleTakeClaim(claim._id)}
                                style={{
                                    backgroundColor: '#F59E0B',
                                    color: 'white',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '0.375rem',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    marginRight: '0.5rem'
                                }}
                            >
                                Tomar
                            </button>
                        )}
                        {(user?.role === UserRole.AGENT || user?.role === UserRole.SUPERVISOR || user?.role === UserRole.ADMIN) && claim.assignedTo?._id === user?._id && claim.status !== ClaimStatus.RESOLVED && (
                             <button
                                onClick={() => handleLeaveClaim(claim._id)}
                                style={{
                                    backgroundColor: '#EF4444', // Red-ish
                                    color: 'white',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '0.375rem',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    marginRight: '0.5rem'
                                }}
                            >
                                Dejar
                            </button>
                        )}
                        {!isClient && (
                        <>
                        <button
                            onClick={() => navigate(`/claims/edit/${claim._id}`)}
                            style={{
                                backgroundColor: '#2563EB',
                                color: 'white',
                                padding: '0.5rem 1rem',
                                borderRadius: '0.375rem',
                                border: 'none',
                                cursor: 'pointer',
                                fontWeight: '600',
                                marginRight: '0.5rem'
                            }}
                        >
                            Editar
                        </button>

                        </>
                        )}
                    </td>
                </tr>
                ))
            )}
          </tbody>
        </table>
        
        <ClaimsPaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
};

export default ClaimsList;
