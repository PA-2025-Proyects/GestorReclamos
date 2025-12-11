import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { ProjectType, UserRole } from '../../types';
import type { User } from '../../types';
import { useAuth } from '../../context/AuthContext';

const CreateProject: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form Data
  const [name, setName] = useState('');
  const [type, setType] = useState<ProjectType>(ProjectType.SOFTWARE_DEV);
  const [description, setDescription] = useState('');
  const [clientId, setClientId] = useState('');

  // Dropdown Data
  const [clients, setClients] = useState<User[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);

  useEffect(() => {
    if (user) {
        console.log('Current User in CreateProject:', user);
        console.log('User Role:', user.role);
        console.log('UserRole.CLIENT enum:', UserRole.CLIENT);
        fetchClients();
    }
  }, [user]);

  const fetchClients = async () => {
    try {
      console.log('Fetching clients. Current user role:', user?.role);
      if (user?.role === UserRole.CLIENT) {
          console.log('User is Client. Setting clientId to:', user._id || user.sub);
          // If logged in as Client, use the user itself
          const myClient = user;
          setClients([myClient]);
          // Use _id if available, otherwise fallback to sub (JWT subject)
          setClientId(myClient._id || myClient.sub);
      } else {
          console.log('User is NOT Client. Fetching list from API.');
          // If Admin/Agent, fetch all users with Client role
          const response = await api.get('/users?role=Client');
          setClients(response.data);
      }
    } catch (err) {
      console.error('Error fetching clients:', err);
      setError('Error al cargar clientes.');
    } finally {
      setLoadingClients(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!clientId) {
        setError('Debes seleccionar un cliente.');
        setLoading(false);
        return;
    }

    try {
      const payload = {
        name,
        type,
        description,
        clientId,
      };

      await api.post('/projects', payload);
      navigate('/projects');
    } catch (err: any) {
      console.error('Error creating project:', err);
      setError(err.response?.data?.message || 'Error al crear el proyecto.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827', marginBottom: '2rem' }}>
        Nuevo Proyecto
      </h1>

      <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', maxWidth: '600px' }}>
        {error && (
            <div style={{ backgroundColor: '#FEE2E2', border: '1px solid #F87171', color: '#B91C1C', padding: '1rem', borderRadius: '0.375rem', marginBottom: '1.5rem' }}>
                {error}
            </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Name */}
            <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Nombre</label>
                <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none', backgroundColor: 'white', color: '#111827' }}
                    placeholder="Nombre del proyecto"
                />
            </div>

            {/* Type */}
            <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Tipo</label>
                <select
                    value={type}
                    onChange={(e) => setType(e.target.value as ProjectType)}
                    required
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none', backgroundColor: 'white', color: '#111827' }}
                >
                    {Object.values(ProjectType).map(t => (
                        <option key={t} value={t}>{t}</option>
                    ))}
                </select>
            </div>

            {/* Client */}
            <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Cliente</label>
                <select
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    required
                    disabled={loadingClients || user?.role === UserRole.CLIENT}
                    style={{ 
                        width: '100%', 
                        padding: '0.75rem', 
                        borderRadius: '0.375rem', 
                        border: '1px solid #D1D5DB', 
                        outline: 'none', 
                        backgroundColor: (loadingClients || user?.role === UserRole.CLIENT) ? '#F3F4F6' : 'white', 
                        color: '#111827',
                        cursor: (loadingClients || user?.role === UserRole.CLIENT) ? 'not-allowed' : 'default'
                    }}
                >
                    <option value="">Seleccionar Cliente</option>
                    {clients.map(client => (
                        <option key={client._id} value={client._id}>{client.name}</option>
                    ))}
                </select>
            </div>

            {/* Description */}
            <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Descripción</label>
                <textarea 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none', resize: 'vertical', backgroundColor: 'white', color: '#111827' }}
                    placeholder="Descripción del proyecto (opcional)"
                />
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button
                    type="button"
                    onClick={() => navigate('/projects')}
                    style={{ padding: '0.75rem 1.5rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', backgroundColor: 'white', color: '#374151', cursor: 'pointer', fontWeight: '500' }}
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    style={{ 
                        padding: '0.75rem 1.5rem', 
                        borderRadius: '0.375rem', 
                        border: 'none', 
                        backgroundColor: '#2563EB', 
                        color: 'white', 
                        cursor: loading ? 'not-allowed' : 'pointer', 
                        fontWeight: '600',
                        opacity: loading ? 0.7 : 1
                    }}
                >
                    {loading ? 'Creando...' : 'Crear Proyecto'}
                </button>
            </div>

        </form>
      </div>
    </div>
  );
};

export default CreateProject;
