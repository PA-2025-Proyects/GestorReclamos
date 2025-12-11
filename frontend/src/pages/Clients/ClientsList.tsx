import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import type { Client } from '../../types';

const ClientsList: React.FC = () => {
  const navigate = useNavigate();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async (search: string = '') => {
    try {
      setLoading(true);
      const params: any = {};
      if (search) params.search = search;
      
      const response = await api.get('/clients', { params });
      setClients(response.data);
      setCurrentPage(1);
    } catch (err) {
      console.error(err);
      setError('Error al cargar los clientes.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchClients(searchTerm);
  };

  const handleClear = () => {
      setSearchTerm('');
      fetchClients('');
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = clients.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(clients.length / itemsPerPage);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este cliente?')) return;
    
    try {
      await api.delete(`/clients/${id}`);
      setClients(clients.filter(c => c._id !== id));
      // Adjust pagination if needed
      if (currentItems.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
      }
    } catch (err) {
      console.error(err);
      alert('Error al eliminar el cliente');
    }
  };

  if (loading) return <div>Cargando clientes...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827' }}>Clientes</h1>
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
            onClick={() => navigate('/clients/new')}
        >
            + Nuevo Cliente
        </button>
      </div>

      {/* Filters */}
      <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', marginBottom: '2rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'end' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: '200px' }}>
             <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.25rem' }}>Buscar</label>
             <input
                type="text"
                placeholder="Buscar por nombre, email o CUIT..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem', backgroundColor: 'white', color: 'black' }}
             />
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

          {searchTerm && (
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
        <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                <tr>
                <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Nombre</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Email</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Teléfono</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Acciones</th>
                </tr>
            </thead>
            <tbody>
                {currentItems.length === 0 ? (
                    <tr>
                        <td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: '#6B7280' }}>
                            No hay clientes registrados.
                        </td>
                    </tr>
                ) : (
                    currentItems.map((client) => (
                    <tr key={client._id} style={{ borderBottom: '1px solid #E5E7EB' }}>
                        <td style={{ padding: '1rem' }}>
                            <div style={{ fontWeight: '500', color: '#111827' }}>{client.name}</div>
                        </td>
                        <td style={{ padding: '1rem', color: '#374151' }}>
                            {client.email}
                        </td>
                        <td style={{ padding: '1rem', color: '#374151' }}>
                            {client.phone || '-'}
                        </td>
                        <td style={{ padding: '1rem', whiteSpace: 'nowrap' }}>
                            <button
                                onClick={() => navigate(`/clients/edit/${client._id}`)}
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
                                onClick={() => handleDelete(client._id)}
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

export default ClientsList;
