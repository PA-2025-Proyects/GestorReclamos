import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';

const EditClient: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  // Form Data
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    fetchClient();
  }, [id]);

  const fetchClient = async () => {
    try {
      const response = await api.get(`/clients/${id}`);
      const client = response.data;
      setName(client.name);
      setEmail(client.email);
      setPhone(client.phone || '');
    } catch (err) {
      console.error(err);
      setError('Error al cargar los datos del cliente.');
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        name,
        email,
        phone: phone || undefined,
      };

      await api.patch(`/clients/${id}`, payload);
      navigate('/clients'); // Redirect back to list
    } catch (err: any) {
      console.error('Error updating client:', err);
      setError(err.response?.data?.message || 'Error al actualizar el cliente.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div>Cargando datos...</div>;

  return (
    <div>
      <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827', marginBottom: '2rem' }}>
        Editar Cliente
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
                    placeholder="Nombre de la empresa o cliente"
                />
            </div>

            {/* Email */}
            <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Correo Electrónico</label>
                <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none', backgroundColor: 'white', color: '#111827' }}
                    placeholder="contacto@empresa.com"
                />
            </div>

            {/* Phone */}
            <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Teléfono (Opcional)</label>
                <input 
                    type="tel" 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none', backgroundColor: 'white', color: '#111827' }}
                    placeholder="+54 11 1234-5678"
                />
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button
                    type="button"
                    onClick={() => navigate('/clients')}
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

export default EditClient;
