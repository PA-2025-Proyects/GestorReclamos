import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import type { Area } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

const AreasList: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const itemsPerPage = 6;

  // Validar que areas sea un arreglo
  const safeAreas = Array.isArray(areas) ? areas : [];
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = safeAreas.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(safeAreas.length / itemsPerPage);

  useEffect(() => {
    fetchAreas();
  }, []);

  const fetchAreas = async (search: string = '') => {
    try {
      setLoading(true);
      const params: any = {};
      if (search) params.search = search;

      const response = await api.get('/areas', { params });
      setAreas(response.data);
      setCurrentPage(1);
    } catch (err) {
      console.error(err);
      setError('Error al cargar las áreas.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchAreas(searchTerm);
  };

  const handleClear = () => {
      setSearchTerm('');
      fetchAreas('');
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar esta área?')) return;
    
    try {
      await api.delete(`/areas/${id}`);
      setAreas(areas.filter(a => a._id !== id));
      
      // Ajustar paginación si es necesario
      if (currentItems.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
      }
    } catch (err) {
      console.error(err);
      alert('Error al eliminar el área');
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  if (loading) return <div>Cargando áreas...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827' }}>Áreas</h1>
        {user?.role === UserRole.ADMIN && (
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
            onClick={() => navigate('/areas/new')}
        >
            + Nueva Área
        </button>
        )}
      </div>

      {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}

      <div style={{ backgroundColor: 'white', padding: '1rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', marginBottom: '1.5rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '200px' }}>
                <input
                    type="text"
                    placeholder="Buscar por nombre o descripción..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ 
                        width: '100%', 
                        padding: '0.5rem', 
                        border: '1px solid #D1D5DB', 
                        borderRadius: '0.375rem',
                        backgroundColor: 'white',
                        color: 'black' 
                    }}
                />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                    type="submit"
                    style={{
                        backgroundColor: '#2563EB',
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
                {searchTerm && (
                    <button
                        type="button"
                        onClick={handleClear}
                        style={{
                            backgroundColor: '#9CA3AF',
                            color: 'white',
                            padding: '0.5rem 1rem',
                            borderRadius: '0.375rem',
                            border: 'none',
                            cursor: 'pointer',
                            fontWeight: '500'
                        }}
                    >
                        Limpiar
                    </button>
                )}
            </div>
        </form>
      </div>

      <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
            <tr>
              <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Nombre</th>
              <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Código</th>
              <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Descripción</th>
              <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.length === 0 ? (
                <tr>
                    <td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: '#6B7280' }}>
                        No hay áreas registradas.
                    </td>
                </tr>
            ) : (
                currentItems.map((area) => (
                <tr key={area._id} style={{ borderBottom: '1px solid #E5E7EB' }}>
                    <td style={{ padding: '1rem' }}>
                        <div style={{ fontWeight: '500', color: '#111827' }}>{area.name}</div>
                    </td>
                    <td style={{ padding: '1rem', color: '#374151' }}>
                        {area.code}
                    </td>
                    <td style={{ padding: '1rem', color: '#374151' }}>
                        {area.description || '-'}
                    </td>
                    <td style={{ padding: '1rem', whiteSpace: 'nowrap' }}>
                        {user?.role === UserRole.ADMIN && (
                        <>
                        <button
                            onClick={() => navigate(`/areas/edit/${area._id}`)}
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
                        <button
                            onClick={() => handleDelete(area._id)}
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
                        </>
                        )}
                    </td>
                </tr>
                ))
            )}
          </tbody>
        </table>

        {/* Controles de paginación */}
        {totalPages > 1 && (
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem',
                borderTop: '1px solid #E5E7EB',
                backgroundColor: '#F9FAFB',
                borderRadius: '0 0 0.5rem 0.5rem'
            }}>
                <div style={{ flex: 1 }}>
                    <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        style={{
                            padding: '0.5rem 1rem',
                            border: '1px solid #D1D5DB',
                            borderRadius: '0.375rem',
                            backgroundColor: currentPage === 1 ? '#F3F4F6' : 'white',
                            color: currentPage === 1 ? '#9CA3AF' : '#374151',
                            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                            fontWeight: '500',
                            transition: 'all 0.2s',
                            ':hover': currentPage !== 1 ? {
                                backgroundColor: '#F3F4F6',
                                borderColor: '#9CA3AF'
                            } : {}
                        }}
                    >
                        &larr; Anterior
                    </button>
                </div>
                
                <div style={{
                    flex: 1,
                    textAlign: 'center',
                    color: '#4B5563',
                    fontSize: '0.875rem',
                    fontWeight: '500'
                }}>
                    Página <strong>{currentPage}</strong> de <strong>{totalPages}</strong>
                </div>
                
                <div style={{ flex: 1, textAlign: 'right' }}>
                    <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        style={{
                            padding: '0.5rem 1rem',
                            border: '1px solid #D1D5DB',
                            borderRadius: '0.375rem',
                            backgroundColor: currentPage === totalPages ? '#F3F4F6' : 'white',
                            color: currentPage === totalPages ? '#9CA3AF' : '#374151',
                            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                            fontWeight: '500',
                            transition: 'all 0.2s',
                            ':hover': currentPage !== totalPages ? {
                                backgroundColor: '#F3F4F6',
                                borderColor: '#9CA3AF'
                            } : {}
                        }}
                    >
                        Siguiente &rarr;
                    </button>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default AreasList;
