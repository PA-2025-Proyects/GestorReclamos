import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { ClaimStatus, ClaimPriority, UserRole } from '../../types';
import type { Claim, Area } from '../../types';

interface ClaimsListProps {
    onlyMine?: boolean;
}

const ClaimsList: React.FC<ClaimsListProps> = ({ onlyMine = false }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isClient = user?.role === UserRole.CLIENT;
  const [claims, setClaims] = useState<Claim[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Filters
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterPriority, setFilterPriority] = useState<string>('');
  const [filterArea, setFilterArea] = useState<string>('');
  const [filterSort, setFilterSort] = useState<string>('asc');
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    fetchAreas();
  }, []);

  useEffect(() => {
    // If filtering by "my claims", wait until user is loaded
    if (onlyMine && !user) return;
    
    fetchClaims();
  }, [filterStatus, filterPriority, filterArea, filterSort, onlyMine, user]); // Re-fetch when filters or user change

  const fetchAreas = async () => {
      try {
          const response = await api.get('/areas');
          setAreas(response.data);
      } catch (err) { console.error('Error fetching areas', err); }
  };

  const fetchClaims = async () => {
    try {
      setLoading(true);
      const params: any = {};
      
      if (filterStatus) {
        params.status = filterStatus;
      }
      
      if (filterPriority) params.priority = filterPriority;
      if (filterArea) params.areaId = filterArea;
      if (searchTerm) params.search = searchTerm;
      if (filterSort) params.sort = filterSort;
      
      if (onlyMine) {
          if (user?._id) {
            params.assignedTo = user._id;
          } else {
             console.warn("User ID missing for onlyMine filter");
          }
      }

      const response = await api.get('/claims', { params });
      let data = response.data;

      // Apply default status filter if no specific status is selected
      if (!filterStatus) {
          data = data.filter((c: Claim) => c.status !== ClaimStatus.RESOLVED);
      }

      setClaims(data);
      setCurrentPage(1);
    } catch (err) {
      console.error(err);
      setError('Error al cargar los reclamos.');
    } finally {
      setLoading(false);
    }
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentClaims = claims.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(claims.length / itemsPerPage);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchClaims();
  };

  const handleClear = () => {
    setFilterStatus('');
    setFilterPriority('');
    setSearchTerm('');
    // Effect will trigger fetch due to status/priority change.
    // If only search term was present, effect won't trigger. 
    // We need to ensure fetch runs if only search term was cleared.
    if (!filterStatus && !filterPriority && searchTerm) {
        // Manually trigger if only search term is cleared (and effect won't run)
        // But we need to wait for state update... 
        // Simplest: pass explicit empty params to a helper or just force reload.
        // Actually, let's just add a small timeout or use a ref. 
        // Or better: just make the Search button required for text search changes.
        // For clearing, we can just reload window? No, that's bad.
        setTimeout(() => fetchClaims(), 0); 
    }
  };

  const getStatusColor = (status: ClaimStatus) => {
    switch (status) {
      case ClaimStatus.PENDING: return '#3B82F6'; // Blue
      case ClaimStatus.IN_PROCESS: return '#F59E0B'; // Yellow
      case ClaimStatus.RESOLVED: return '#10B981'; // Green
      default: return '#6B7280';
    }
  };

  const getPriorityColor = (priority: ClaimPriority) => {
      switch (priority) {
          case ClaimPriority.CRITICAL: return '#EF4444'; // Red
          case ClaimPriority.HIGH: return '#F97316'; // Orange
          case ClaimPriority.MEDIUM: return '#EAB308'; // Yellow
          case ClaimPriority.LOW: return '#10B981'; // Green
          default: return '#6B7280';
      }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este reclamo?')) return;
    
    try {
      await api.delete(`/claims/${id}`);
      setClaims(claims.filter(c => c._id !== id));
      // Adjust pagination if needed
      if (currentClaims.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
      }
    } catch (err) {
      console.error(err);
      alert('Error al eliminar el reclamo');
    }
  };

  const handleTakeClaim = async (id: string) => {
    if (!user?._id) return;
    try {
      // Assuming we can update just the assignedTo field using PATCH
      await api.patch(`/claims/${id}`, { assignedTo: user._id });
      
      // Update local state
      setClaims(claims.map(c => {
          if (c._id === id) {
              return { ...c, assignedTo: { _id: user._id, name: user.name, email: user.email, role: user.role } as any };
          }
          return c;
      }));
      alert('Reclamo asignado correctamente');
    } catch (err) {
      console.error(err);
      alert('Error al asignar el reclamo');
    }
  };

  const handleLeaveClaim = async (id: string) => {
    try {
        await api.patch(`/claims/${id}`, { assignedTo: null, status: ClaimStatus.PENDING });

        setClaims(claims.map(c => {
            if (c._id === id) {
                return { ...c, assignedTo: undefined, status: ClaimStatus.PENDING };
            }
            return c;
        }));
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

      {/* Filters */}
      <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', marginBottom: '2rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'end' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: '200px' }}>
             <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.25rem' }}>Buscar</label>
             <input
                type="text"
                placeholder="Buscar por título o descripción..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem', backgroundColor: 'white', color: 'black' }}
             />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', minWidth: '150px' }}>
             <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.25rem' }}>Estado</label>
             <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{ padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem', backgroundColor: 'white', color: 'black' }}
             >
                <option value="">Todos</option>
                {Object.values(ClaimStatus).map((status) => (
                    <option key={status} value={status}>{status}</option>
                ))}
             </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', minWidth: '150px' }}>
             <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.25rem' }}>Prioridad</label>
             <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                style={{ padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem', backgroundColor: 'white', color: 'black' }}
             >
                <option value="">Todas</option>
                {Object.values(ClaimPriority).map((priority) => (
                    <option key={priority} value={priority}>{priority}</option>
                ))}
             </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', minWidth: '150px' }}>
             <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.25rem' }}>Orden</label>
             <select
                value={filterSort}
                onChange={(e) => setFilterSort(e.target.value)}
                style={{ padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem', backgroundColor: 'white', color: 'black' }}
             >
                <option value="asc">Más antiguos</option>
                <option value="desc">Más recientes</option>
             </select>
          </div>

          <button 
             type="submit"
             style={{ 
                 backgroundColor: '#4B5563', 
                 color: 'white', 
                 padding: '0.5rem 1rem', 
                 borderRadius: '0.375rem', 
                 border: 'none', 
                 cursor: 'pointer',
                 fontWeight: '500'
             }}
          >
             Buscar
          </button>

          {(filterStatus || filterPriority || searchTerm) && (
             <button 
                type="button"
                onClick={handleClear}
                style={{ 
                    backgroundColor: 'transparent', 
                    color: '#6B7280', 
                    padding: '0.5rem', 
                    border: '1px solid #D1D5DB', 
                    borderRadius: '0.375rem', 
                    cursor: 'pointer'
                }}
             >
                Limpiar
             </button>
          )}
        </form>
      </div>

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
                        {(user?.role === UserRole.AGENT || user?.role === UserRole.SUPERVISOR) && !claim.assignedTo && (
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
                        {(user?.role === UserRole.AGENT || user?.role === UserRole.SUPERVISOR) && claim.assignedTo?._id === user?._id && claim.status !== ClaimStatus.RESOLVED && (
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
                        {user?.role === UserRole.ADMIN && (
                        <button
                            onClick={() => handleDelete(claim._id)}
                            style={{
                                backgroundColor: '#DC2626',
                                color: 'white',
                                padding: '0.5rem 1rem',
                                borderRadius: '0.375rem',
                                border: 'none',
                                cursor: 'pointer',
                                fontWeight: '600'
                            }}
                        >
                            Eliminar
                        </button>
                        )}
                        </>
                        )}
                    </td>
                </tr>
                ))
            )}
          </tbody>
        </table>
        
        {/* Pagination Controls */}
        {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderTop: '1px solid #E5E7EB' }}>
                <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    style={{
                        padding: '0.5rem 1rem',
                        border: '1px solid #D1D5DB',
                        borderRadius: '0.375rem',
                        backgroundColor: currentPage === 1 ? '#F3F4F6' : 'white',
                        color: currentPage === 1 ? '#9CA3AF' : '#374151',
                        cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                    }}
                >
                    Anterior
                </button>
                <span style={{ color: '#374151' }}>
                    Página {currentPage} de {totalPages}
                </span>
                <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    style={{
                        padding: '0.5rem 1rem',
                        border: '1px solid #D1D5DB',
                        borderRadius: '0.375rem',
                        backgroundColor: currentPage === totalPages ? '#F3F4F6' : 'white',
                        color: currentPage === totalPages ? '#9CA3AF' : '#374151',
                        cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
                    }}
                >
                    Siguiente
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default ClaimsList;
