import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import { ProjectType, UserRole } from '../../types';
import type { Project, User } from '../../types';
import { useAuth } from '../../context/AuthContext';

const EditProject: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Form Data
  const [name, setName] = useState('');
  const [type, setType] = useState<ProjectType>(ProjectType.SOFTWARE_DEV);
  const [description, setDescription] = useState('');
  const [clientId, setClientId] = useState('');

  // Dropdown Data
  const [clients, setClients] = useState<User[]>([]);

  useEffect(() => {
    // Wait for user to be loaded
    if (!user) return;

    // Security check for Agent
    if (user.role === UserRole.AGENT) {
        navigate('/projects');
        return;
    }

    const loadData = async () => {
        try {
            // Fetch Clients
            if (user?.role === UserRole.CLIENT) {
                const myClient = user;
                setClients([myClient]);
            } else {
                const clientsResponse = await api.get('/users?role=Client');
                setClients(clientsResponse.data);
            }

            // Fetch Project
            const projectResponse = await api.get(`/projects/${id}`);
            const project: Project = projectResponse.data;

            setName(project.name);
            setType(project.type);
            setDescription(project.description || '');
            
            // Handle client population
            if (typeof project.client === 'object') {
                // If the user is a client, we don't overwrite their selection unless it's wrong?
                // Actually, we just set the initial value.
                setClientId(project.client._id || (project.client as any).sub);
            } else {
                setClientId(project.client);
            }
        } catch (err) {
            console.error(err);
            setError('Error al cargar datos.');
        } finally {
            setLoading(false);
        }
    };
    loadData();
  }, [id, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    if (!clientId) {
        setError('Debes seleccionar un cliente.');
        setSaving(false);
        return;
    }

    try {
      const payload = {
        name,
        type,
        description,
        clientId, // Backend expects clientId, not client object
      };

      await api.patch(`/projects/${id}`, payload);
      navigate('/projects');
    } catch (err: any) {
      console.error('Error updating project:', err);
      setError(err.response?.data?.message || 'Error al actualizar el proyecto.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Cargando...</div>;

  return (
    <div>
      <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827', marginBottom: '2rem' }}>
        Editar Proyecto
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
                    disabled={user?.role === UserRole.CLIENT}
                    style={{ 
                        width: '100%', 
                        padding: '0.75rem', 
                        borderRadius: '0.375rem', 
                        border: '1px solid #D1D5DB', 
                        outline: 'none', 
                        backgroundColor: user?.role === UserRole.CLIENT ? '#F3F4F6' : 'white', 
                        color: '#111827',
                        cursor: user?.role === UserRole.CLIENT ? 'not-allowed' : 'default'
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
                    disabled={saving}
                    style={{ 
                        padding: '0.75rem 1.5rem', 
                        borderRadius: '0.375rem', 
                        border: 'none', 
                        backgroundColor: '#2563EB', 
                        color: 'white', 
                        cursor: saving ? 'not-allowed' : 'pointer', 
                        fontWeight: '600',
                        opacity: saving ? 0.7 : 1
                    }}
                >
                    {saving ? 'Guardando...' : 'Guardar Cambios'}
                </button>
            </div>

        </form>
      </div>
    </div>
  );
};

export default EditProject;
