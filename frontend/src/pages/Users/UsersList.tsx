import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { UserRole } from '../../types';
import type { User } from '../../types';

const UsersList: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const itemsPerPage = 6;

  // Validar usuarios
  const safeUsers = Array.isArray(users) ? users : [];
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = safeUsers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(safeUsers.length / itemsPerPage);

  useEffect(() => {
    if (user?.role === UserRole.SUPERVISOR) {
      setRoleFilter(UserRole.AGENT);
      fetchUsers('', UserRole.AGENT);
    } else {
      fetchUsers();
    }
  }, [user]);

  const fetchUsers = async (search: string = '', role: string = '') => {
    try {
      setLoading(true);
      const params: any = {};
      if (search) params.search = search;
      if (role) params.role = role;
      
      const response = await api.get('/users', { params });
      setUsers(response.data);
      setCurrentPage(1);
    } catch (err) {
      console.error(err);
      setError('Error al cargar los usuarios.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchUsers(searchTerm, roleFilter);
  };

  const handleClear = () => {
      setSearchTerm('');
      if (user?.role === UserRole.SUPERVISOR) {
          setRoleFilter(UserRole.AGENT);
          fetchUsers('', UserRole.AGENT);
      } else {
          setRoleFilter('');
          fetchUsers('', '');
      }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este usuario?')) return;
    
    try {
      await api.delete(`/users/${id}`);
      setUsers(users.filter(u => u._id !== id));
      
      // Ajustar paginación si es necesario
      if (currentItems.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
      }
    } catch (err) {
      console.error(err);
      alert('Error al eliminar el usuario');
    }
  };

  const getRoleColor = (role: UserRole) => {
      switch (role) {
          case UserRole.ADMIN: return '#EF4444'; // Red
          case UserRole.SUPERVISOR: return '#F59E0B'; // Yellow
          case UserRole.AGENT: return '#3B82F6'; // Blue
          case UserRole.CLIENT: return '#10B981'; // Green
          default: return '#6B7280';
      }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  if (loading) return <div>Cargando usuarios...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827' }}>Usuarios</h1>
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
            onClick={() => navigate('/users/new')}
        >
            + Nuevo Usuario
        </button>
      </div>

      {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}

      <div style={{ backgroundColor: 'white', padding: '1rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', marginBottom: '1.5rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '200px' }}>
                <input
                    type="text"
                    placeholder="Buscar por nombre o email..."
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
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    style={{ 
                        width: '100%', 
                        padding: '0.5rem', 
                        border: '1px solid #D1D5DB', 
                        borderRadius: '0.375rem',
                        backgroundColor: 'white',
                        color: 'black' 
                    }}
                >
                    <option value="" disabled={user?.role === UserRole.SUPERVISOR}>Todos los roles</option>
                    <option value={UserRole.ADMIN}>Admin</option>
                    <option value={UserRole.SUPERVISOR}>Supervisor</option>
                    <option value={UserRole.AGENT}>Agente</option>
                    <option value={UserRole.CLIENT}>Cliente</option>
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
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
            <tr>
              <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Nombre</th>
              <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Email</th>
              <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Rol</th>
              <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Área</th>
              <th style={{ padding: '1rem', fontWeight: '600', color: '#4B5563' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.length === 0 ? (
                <tr>
                    <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#6B7280' }}>
                        No hay usuarios registrados.
                    </td>
                </tr>
            ) : (
                currentItems.map((user) => (
                <tr key={user._id} style={{ borderBottom: '1px solid #E5E7EB' }}>
                    <td style={{ padding: '1rem' }}>
                        <div style={{ fontWeight: '500', color: '#111827' }}>{user.name}</div>
                    </td>
                    <td style={{ padding: '1rem', color: '#374151' }}>
                        {user.email}
                    </td>
                    <td style={{ padding: '1rem' }}>
                        <span style={{ 
                            padding: '0.25rem 0.75rem', 
                            borderRadius: '9999px', 
                            fontSize: '0.75rem', 
                            fontWeight: '500',
                            backgroundColor: `${getRoleColor(user.role)}20`,
                            color: getRoleColor(user.role)
                        }}>
                            {user.role}
                        </span>
                    </td>
                    <td style={{ padding: '1rem', color: '#374151' }}>
                        {user.area ? (typeof user.area === 'object' ? user.area.name : '-') : '-'}
                    </td>
                    <td style={{ padding: '1rem', whiteSpace: 'nowrap' }}>
                        <button
                            onClick={() => navigate(`/users/edit/${user._id}`)}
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
                            onClick={() => handleDelete(user._id)}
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

        {/* Controles de paginación */}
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

export default UsersList;
