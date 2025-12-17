import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { ClaimType, ClaimPriority, ClaimCriticality, UserRole } from '../../types';
import type { Project, User, Area } from '../../types';
import FileUploader from '../../components/FileUploader';
import { useAuth } from '../../context/AuthContext';

const CreateClaim: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Estado del formulario
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<ClaimType>(ClaimType.TECHNICAL_SUPPORT);
  const [priority, setPriority] = useState<ClaimPriority>(ClaimPriority.MEDIUM);
  const [criticality, setCriticality] = useState<ClaimCriticality>(ClaimCriticality.MEDIUM);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedAreaId, setSelectedAreaId] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);

  // Efecto para establecer prioridad por defecto para clientes
  useEffect(() => {
    if (user?.role === UserRole.CLIENT) {
      setPriority(ClaimPriority.UNASSIGNED);
    }
  }, [user]);

  // Datos para los selectores
  const [clients, setClients] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);
  const [loadingProjects, setLoadingProjects] = useState(false);

  // Cargar áreas al inicio
  useEffect(() => {
    fetchAreas();
  }, []);

  // Cargar clientes al iniciar
  useEffect(() => {
    if (user) {
        fetchClients();
    }
  }, [user]);

  // Actualizar proyectos al cambiar cliente
  useEffect(() => {
    if (selectedClientId) {
      fetchProjects(selectedClientId);
    } else {
      setProjects([]);
      setSelectedProjectId('');
    }
  }, [selectedClientId]);

  const fetchClients = async () => {
    try {
      if (user?.role === UserRole.CLIENT) {
          // Usar datos del cliente actual
          const myClient = user;
          setClients([myClient]);
          setSelectedClientId(myClient._id || myClient.sub);
      } else {
          // Cargar lista de clientes
          const response = await api.get('/users?role=Client');
          setClients(response.data);
      }
    } catch (err) {
      console.error('Error fetching clients:', err);
      setError('Error al cargar clientes. Por favor recarga la página.');
    } finally {
      setLoadingClients(false);
    }
  };

  const fetchAreas = async () => {
    try {
        const response = await api.get('/areas');
        setAreas(response.data);
    } catch (err) {
        console.error('Error fetching areas:', err);
    }
  };

  const fetchProjects = async (clientId: string) => {
    setLoadingProjects(true);
    try {
      const response = await api.get(`/projects/client/${clientId}`);
      setProjects(response.data);
    } catch (err) {
      console.error('Error fetching projects:', err);
      // Continuar sin bloquear la interfaz
    } finally {
      setLoadingProjects(false);
    }
  };

  const handleUploadComplete = (fileData: { path: string; originalName: string }) => {
    setAttachments(prev => [...prev, fileData.path]);
  };

  const handleRemoveAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!selectedClientId) {
        setError('Debes seleccionar un cliente.');
        setLoading(false);
        return;
    }

    if (!selectedProjectId) {
        setError('Debes seleccionar un proyecto.');
        setLoading(false);
        return;
    }

    if (!selectedAreaId) {
        setError('Debes seleccionar un área.');
        setLoading(false);
        return;
    }

    try {
      const payload = {
        title,
        description,
        type,
        priority,
        criticality,
        clientId: selectedClientId,
        projectId: selectedProjectId,
        areaId: selectedAreaId,
        attachments,
      };

      await api.post('/claims', payload);
      navigate('/claims'); // Redirect back to list
    } catch (err: any) {
      console.error('Error creating claim:', err);
      setError(err.response?.data?.message || 'Error al crear el reclamo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827', marginBottom: '2rem' }}>
        Nuevo Reclamo
      </h1>

      <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', maxWidth: '800px' }}>
        {error && (
            <div style={{ backgroundColor: '#FEE2E2', border: '1px solid #F87171', color: '#B91C1C', padding: '1rem', borderRadius: '0.375rem', marginBottom: '1.5rem' }}>
                {error}
            </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Título */}
            <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Título</label>
                <input 
                    type="text" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none', backgroundColor: 'white', color: '#111827' }}
                    placeholder="Resumen del problema"
                />
            </div>

            {/* Fila Cliente y Proyecto */}
            <div style={{ display: 'flex', gap: '1rem', flexDirection: 'row' }}>
                <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Cliente</label>
                    <select
                        value={selectedClientId}
                        onChange={(e) => setSelectedClientId(e.target.value)}
                        required
                        disabled={loadingClients || user?.role === UserRole.CLIENT}
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none', backgroundColor: 'white', color: '#111827' }}
                    >
                        <option value="">Seleccionar Cliente</option>
                        {clients.map(client => (
                            <option key={client._id} value={client._id}>{client.name}</option>
                        ))}
                    </select>
                </div>
                <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Proyecto</label>
                    <select
                        value={selectedProjectId}
                        onChange={(e) => setSelectedProjectId(e.target.value)}
                        required
                        disabled={!selectedClientId || loadingProjects}
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none', backgroundColor: !selectedClientId ? '#F3F4F6' : 'white', color: '#111827' }}
                    >
                        <option value="">Seleccionar Proyecto</option>
                        {projects.map(project => (
                            <option key={project._id} value={project._id}>{project.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Fila Tipo y Área */}
            <div style={{ display: 'flex', gap: '1rem', flexDirection: 'row' }}>
                <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Tipo</label>
                    <select
                        value={type}
                        onChange={(e) => setType(e.target.value as ClaimType)}
                        required
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none', backgroundColor: 'white', color: '#111827' }}
                    >
                        {Object.values(ClaimType).map(t => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                </div>
                <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Área</label>
                    <select
                        value={selectedAreaId}
                        onChange={(e) => setSelectedAreaId(e.target.value)}
                        required
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none', backgroundColor: 'white', color: '#111827' }}
                    >
                        <option value="">Seleccionar Área</option>
                        {areas.map(area => (
                            <option key={area._id} value={area._id}>{area.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Fila Prioridad y Criticidad */}
            <div style={{ display: 'flex', gap: '1rem', flexDirection: 'row' }}>
                <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Prioridad</label>
                    <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as ClaimPriority)}
                        required
                        disabled={user?.role === UserRole.CLIENT}
                        style={{ 
                            width: '100%', 
                            padding: '0.75rem', 
                            borderRadius: '0.375rem', 
                            border: '1px solid #D1D5DB', 
                            outline: 'none', 
                            backgroundColor: user?.role === UserRole.CLIENT ? '#F3F4F6' : 'white', 
                            color: '#111827' 
                        }}
                    >
                        {Object.values(ClaimPriority).map(p => (
                            <option key={p} value={p}>{p}</option>
                        ))}
                    </select>
                </div>
                
                <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Criticidad</label>
                    <select
                        value={criticality}
                        onChange={(e) => setCriticality(e.target.value as ClaimCriticality)}
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none', backgroundColor: 'white', color: '#111827' }}
                    >
                        {Object.values(ClaimCriticality).map(c => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Descripción */}
            <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Descripción</label>
                <textarea 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    rows={5}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none', resize: 'vertical', backgroundColor: 'white', color: '#111827' }}
                    placeholder="Detalla el problema..."
                />
            </div>

            {/* Archivos adjuntos */}
            <div>
                <FileUploader onUploadComplete={handleUploadComplete} label="Adjuntar archivos" />
                {attachments.length > 0 && (
                    <ul style={{ listStyle: 'none', padding: 0, marginTop: '0.5rem' }}>
                        {attachments.map((path, index) => (
                            <li key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                                <span style={{ color: '#4B5563' }}>{path.split('/').pop()}</span>
                                <button 
                                    type="button" 
                                    onClick={() => handleRemoveAttachment(index)}
                                    style={{ color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem', textDecoration: 'underline' }}
                                >
                                    Eliminar
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* Acciones */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button
                    type="button"
                    onClick={() => navigate('/claims')}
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
                    {loading ? 'Creando...' : 'Crear Reclamo'}
                </button>
            </div>

        </form>
      </div>
    </div>
  );
};

export default CreateClaim;
