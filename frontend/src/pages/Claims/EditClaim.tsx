import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import { ClaimType, ClaimPriority, ClaimCriticality, ClaimStatus, UserRole } from '../../types';
import type { Project, User, Area } from '../../types';
import FileUploader from '../../components/FileUploader';
import { useAuth } from '../../context/AuthContext';

const EditClaim: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  // Form Data
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<ClaimType>(ClaimType.TECHNICAL_SUPPORT);
  const [priority, setPriority] = useState<ClaimPriority>(ClaimPriority.MEDIUM);
  const [criticality, setCriticality] = useState<ClaimCriticality>(ClaimCriticality.MEDIUM);
  const [status, setStatus] = useState<ClaimStatus>(ClaimStatus.PENDING);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [areaId, setAreaId] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);

  // Dropdown Data
  const [clients, setClients] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  
  const [loadingClients, setLoadingClients] = useState(true);
  const [loadingProjects, setLoadingProjects] = useState(false);

  useEffect(() => {
    const init = async () => {
        await Promise.all([
            fetchClients(),
            fetchUsers(),
            fetchAreas()
        ]);
        if (id) {
            await fetchClaim(id);
        }
    };
    init();
  }, [id]);

  // Fetch Projects when Client changes
  useEffect(() => {
    // Only fetch projects if we have a client ID AND projects list is empty or we changed client
    // But since this is EditClaim and client is disabled, we really only need to fetch once.
    if (selectedClientId) {
      fetchProjects(selectedClientId);
    } else {
       // Do NOT reset projects if selectedClientId is empty initially, 
       // wait for it to be populated.
       // setProjects([]);
       // setSelectedProjectId('');
    }
  }, [selectedClientId]);

  const fetchUsers = async () => {
      try {
          const response = await api.get('/users');
          setUsers(response.data);
      } catch (err) { console.error('Error fetching users', err); }
  };

  const fetchAreas = async () => {
      try {
          const response = await api.get('/areas');
          setAreas(response.data);
      } catch (err) { console.error('Error fetching areas', err); }
  };

  const fetchClaim = async (claimId: string) => {
      try {
          const response = await api.get(`/claims/${claimId}`);
          const claim = response.data;
          setTitle(claim.title);
          setDescription(claim.description);
          setType(claim.type);
          setPriority(claim.priority);
          setCriticality(claim.criticality || ClaimCriticality.MEDIUM);
          setStatus(claim.status);
          setAttachments(claim.attachments || []);
          
          if (claim.assignedTo) {
             setAssignedTo(typeof claim.assignedTo === 'object' ? claim.assignedTo._id : claim.assignedTo);
          }
          if (claim.area) {
             setAreaId(typeof claim.area === 'object' ? claim.area._id : claim.area);
          }

          if (claim.client) {
              console.log('Claim Client:', claim.client);
              const clientId = typeof claim.client === 'object' ? claim.client._id : claim.client;
              console.log('Setting Client ID:', clientId);
              setSelectedClientId(clientId);
              
              // Ensure we fetch projects for this client immediately
              await fetchProjects(clientId);
              
              if (claim.project) {
                  const projectId = typeof claim.project === 'object' ? claim.project._id : claim.project;
                  console.log('Setting Project ID:', projectId);
                  setSelectedProjectId(projectId);
              }
          } else {
              console.warn('Claim has no client!');
          }
      } catch (err) {
          console.error('Error fetching claim:', err);
          setError('Error al cargar el reclamo.');
      } finally {
          setFetching(false);
      }
  };

  const fetchClients = async () => {
    try {
      // Always fetch all clients for Agent/Admin to ensure we can resolve the ID
      // even if the user role logic is slightly off.
      const response = await api.get('/users?role=Client');
      setClients(response.data);
      
      // If current user is client, just ensure they are in the list (redundant if API returns them)
      if (user?.role === UserRole.CLIENT) {
           // Maybe filter? No, API ?role=Client should return them.
      }
    } catch (err) {
      console.error('Error fetching clients:', err);
      setError('Error al cargar clientes.');
    } finally {
      setLoadingClients(false);
    }
  };

  const fetchProjects = async (clientId: string) => {
    setLoadingProjects(true);
    try {
      const response = await api.get(`/projects/client/${clientId}`);
      setProjects(response.data);
    } catch (err) {
      console.error('Error fetching projects:', err);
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
        // If client ID is missing but we are editing, we might want to allow it if the backend handles it.
        // But for now, let's just log it and proceed if it's disabled (read-only mode).
        if (!loading) { // Just a check to avoid loop, though redundant
             console.warn('Proceeding with empty Client ID (Read-Only Mode)');
        }
    }

    if (!selectedProjectId) {
         console.warn('Proceeding with empty Project ID (Read-Only Mode)');
    }

    try {
      const payload = {
        title,
        description,
        type,
        priority,
        criticality,
        status,
        clientId: selectedClientId,
        projectId: selectedProjectId,
        assignedTo: assignedTo || null,
        areaId: areaId || null,
        attachments,
      };

      await api.patch(`/claims/${id}`, payload);
      navigate('/claims'); // Redirect back to list
    } catch (err: any) {
      console.error('Error updating claim:', err);
      setError(err.response?.data?.message || 'Error al actualizar el reclamo.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div>Cargando datos...</div>;

  return (
    <div>
      <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827', marginBottom: '2rem' }}>
        Editar Reclamo
      </h1>

      <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', maxWidth: '800px' }}>
        {error && (
            <div style={{ backgroundColor: '#FEE2E2', border: '1px solid #F87171', color: '#B91C1C', padding: '1rem', borderRadius: '0.375rem', marginBottom: '1.5rem' }}>
                {error}
            </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Title */}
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

            {/* Client & Project Row - Read Only */}
            <div style={{ display: 'flex', gap: '1rem', flexDirection: 'row' }}>
                <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Cliente</label>
                    <select
                        value={selectedClientId}
                        disabled={true}
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none', backgroundColor: '#F3F4F6', color: '#6B7280', cursor: 'not-allowed' }}
                    >
                        {clients.map(client => (
                            <option key={client._id} value={client._id}>{client.name}</option>
                        ))}
                    </select>
                </div>
                <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Proyecto</label>
                    <select
                        value={selectedProjectId}
                        disabled={true}
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none', backgroundColor: '#F3F4F6', color: '#6B7280', cursor: 'not-allowed' }}
                    >
                        {projects.map(project => (
                            <option key={project._id} value={project._id}>{project.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Type & Priority Row */}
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
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Prioridad</label>
                    <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as ClaimPriority)}
                        required
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none', backgroundColor: 'white', color: '#111827' }}
                    >
                        {Object.values(ClaimPriority).map(p => (
                            <option key={p} value={p}>{p}</option>
                        ))}
                    </select>
                </div>
                <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Criticalidad</label>
                    <select
                        value={criticality}
                        onChange={(e) => setCriticality(e.target.value as ClaimCriticality)}
                        required
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none', backgroundColor: 'white', color: '#111827' }}
                    >
                        {Object.values(ClaimCriticality).map(c => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Status, Assigned To, Area Row */}
            <div style={{ display: 'flex', gap: '1rem', flexDirection: 'row' }}>
                <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Estado</label>
                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value as ClaimStatus)}
                        required
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none', backgroundColor: 'white', color: '#111827' }}
                    >
                        {Object.values(ClaimStatus).map(s => (
                            <option key={s} value={s}>{s}</option>
                        ))}
                    </select>
                </div>
                <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Asignado a</label>
                    <select
                        value={assignedTo}
                        onChange={(e) => setAssignedTo(e.target.value)}
                        disabled={user?.role === UserRole.AGENT}
                        style={{ 
                            width: '100%', 
                            padding: '0.75rem', 
                            borderRadius: '0.375rem', 
                            border: '1px solid #D1D5DB', 
                            outline: 'none', 
                            backgroundColor: user?.role === UserRole.AGENT ? '#F3F4F6' : 'white', 
                            color: user?.role === UserRole.AGENT ? '#6B7280' : '#111827',
                            cursor: user?.role === UserRole.AGENT ? 'not-allowed' : 'default'
                        }}
                    >
                        <option value="">Sin asignar</option>
                        {users.map(user => (
                            <option key={user._id} value={user._id}>{user.name} ({user.role})</option>
                        ))}
                    </select>
                </div>
                <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Área</label>
                    <select
                        value={areaId}
                        onChange={(e) => setAreaId(e.target.value)}
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none', backgroundColor: 'white', color: '#111827' }}
                    >
                        <option value="">Sin área</option>
                        {areas.map(area => (
                            <option key={area._id} value={area._id}>{area.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Description */}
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

            {/* Attachments */}
            <div>
                <FileUploader onUploadComplete={handleUploadComplete} label="Adjuntar archivos" />
                {attachments.length > 0 && (
                    <ul style={{ listStyle: 'none', padding: 0, marginTop: '0.5rem' }}>
                        {attachments.map((path, index) => (
                            <li key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                                <a href={`http://localhost:3000${path}`} target="_blank" rel="noopener noreferrer" style={{ color: '#2563EB', textDecoration: 'underline' }}>
                                    {path.split('/').pop()}
                                </a>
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

            {/* Buttons */}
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
                    {loading ? 'Guardando...' : 'Guardar Cambios'}
                </button>
            </div>

        </form>
      </div>
    </div>
  );
};

export default EditClaim;
