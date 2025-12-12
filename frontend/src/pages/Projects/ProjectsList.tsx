import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { ProjectType, UserRole } from '../../types';
import type { Project, User } from '../../types';
import { useAuth } from '../../context/AuthContext';

const ProjectsList: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const itemsPerPage = 5;

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async (search: string = '', type: string = '') => {
    try {
      setLoading(true);
      const params: any = {};
      if (search) params.search = search;
      if (type) params.type = type;
      
      const response = await api.get('/projects', { params });
      setProjects(response.data);
      setCurrentPage(1);
    } catch (err) {
      console.error(err);
      setError('Error al cargar los proyectos.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProjects(searchTerm, typeFilter);
  };

  const handleClear = () => {
      setSearchTerm('');
      setTypeFilter('');
      fetchProjects('', '');
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = projects.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(projects.length / itemsPerPage);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este proyecto?')) return;
    
    try {
      await api.delete(`/projects/${id}`);
      setProjects(projects.filter(p => p._id !== id));
      // Adjust pagination if needed
      if (currentItems.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
      }
    } catch (err: any) {
      console.error(err);
      const errorMessage = err.response?.data?.message || 'Error al eliminar el proyecto';
      alert(errorMessage);
    }
  };

  const getClientName = (client: User | string) => {
    if (typeof client === 'string') return client;
    return client?.name || 'Cliente desconocido';
  };

  if (loading) return <div>Cargando proyectos...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827' }}>Proyectos</h1>
        {user?.role !== UserRole.SUPERVISOR && (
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
            onClick={() => navigate('/projects/new')}
        >
            + Nuevo Proyecto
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
            <div style={{ width: '200px' }}>
                <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    style={{ 
                        width: '100%', 
                        padding: '0.5rem', 
                        border: '1px solid #D1D5DB', 
                        borderRadius: '0.375rem',
                        backgroundColor: 'white',
                        color: 'black' 
                    }}
                >
                    <option value="">Todos los tipos</option>
                    <option value={ProjectType.SOFTWARE_DEV}>Desarrollo de Software</option>
                    <option value={ProjectType.MARKETING}>Marketing</option>
                    <option value={ProjectType.CONSULTING}>Consultoría</option>
                    <option value={ProjectType.OTHER}>Otro</option>
                </select>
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
        <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                <tr>
                <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Nombre</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Tipo</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Cliente</th>
                {user?.role !== UserRole.AGENT && user?.role !== UserRole.SUPERVISOR && (
                  <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Acciones</th>
                )}
                </tr>
            </thead>
            <tbody>
                {currentItems.length === 0 ? (
                    <tr>
                        <td colSpan={user?.role !== UserRole.AGENT && user?.role !== UserRole.SUPERVISOR ? 4 : 3} style={{ padding: '2rem', textAlign: 'center', color: '#6B7280' }}>
                            No hay proyectos registrados.
                        </td>
                    </tr>
                ) : (
                    currentItems.map((project) => (
                    <tr key={project._id} style={{ borderBottom: '1px solid #E5E7EB' }}>
                        <td style={{ padding: '1rem' }}>
                            <div style={{ fontWeight: '500', color: '#111827' }}>{project.name}</div>
                            {project.description && (
                                <div style={{ fontSize: '0.875rem', color: '#6B7280' }}>{project.description}</div>
                            )}
                        </td>
                        <td style={{ padding: '1rem', color: '#374151' }}>
                            {project.type}
                        </td>
                        <td style={{ padding: '1rem', color: '#374151' }}>
                            {getClientName(project.client)}
                        </td>
                        {user?.role !== UserRole.AGENT && user?.role !== UserRole.SUPERVISOR && (
                        <td style={{ padding: '1rem', whiteSpace: 'nowrap' }}>
                            <button
                                onClick={() => navigate(`/projects/edit/${project._id}`)}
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
                                onClick={() => handleDelete(project._id)}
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
                        </td>
                        )}
                    </tr>
                    ))
                )}
            </tbody>
            </table>
        </div>
        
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

export default ProjectsList;
