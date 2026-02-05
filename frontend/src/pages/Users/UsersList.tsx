import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { UserRole } from '../../types';
import type { User } from '../../types';
import usePaginatedList from '../../hooks/usePaginatedList';
import UsersFilterBar from './components/UsersFilterBar';
import UsersPaginationControls from './components/UsersPaginationControls';

const UsersList: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    items: users, 
    setItems, 
    currentItems, 
    currentPage, 
    setCurrentPage, 
    totalPages, 
    searchTerm, 
    setSearchTerm, 
    fetchItems, 
    loading, 
    error 
  } = usePaginatedList<User>('/users', 6);
  const [roleFilter, setRoleFilter] = useState<string>('');

  useEffect(() => {
    if (user?.role === UserRole.SUPERVISOR) {
      setRoleFilter(UserRole.AGENT);
      fetchItems({ role: UserRole.AGENT });
    } else {
      fetchItems();
    }
  }, [user]);

  const fetchUsers = async (search: string = '', role: string = '') => {
    const extra: Record<string, string> = {};
    if (role) extra.role = role;
    setSearchTerm(search);
    await fetchItems(extra);
  };

  const handleSubmitFilters = () => {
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
      setItems(users.filter(u => u._id !== id));
      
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

      <UsersFilterBar
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        roleFilter={roleFilter}
        setRoleFilter={setRoleFilter}
        isSupervisor={user?.role === UserRole.SUPERVISOR}
        onSubmit={handleSubmitFilters}
        onClear={handleClear}
      />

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

        <UsersPaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
};

export default UsersList;
