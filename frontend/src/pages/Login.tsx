import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      const { access_token } = response.data;
      
      // Decode token to get user data for context (simple decode)
      const payload = JSON.parse(atob(access_token.split('.')[1]));
      
      login(access_token, payload);

      if (payload.role === 'Client') {
        navigate('/claims');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      console.error(err);
      if (!err.response) {
        setError('No se pudo conectar con el servidor. Asegúrate de que el backend esté encendido.');
      } else {
        setError(err.response?.data?.message || 'Error al iniciar sesión. Verifica tus credenciales.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '80vh' 
    }}>
      <div style={{ 
          backgroundColor: 'white', 
          padding: '2.5rem', 
          borderRadius: '0.5rem', 
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          width: '100%',
          maxWidth: '400px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
            <Logo />
        </div>
        
        <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', fontSize: '1.5rem', fontWeight: '600', color: '#111827' }}>
            Iniciar Sesión
        </h2>

        {error && (
            <div style={{ 
                backgroundColor: '#FEE2E2', 
                border: '1px solid #F87171', 
                color: '#B91C1C', 
                padding: '0.75rem', 
                borderRadius: '0.375rem', 
                marginBottom: '1rem',
                fontSize: '0.875rem'
            }}>
                {error}
            </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label htmlFor="email" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>
                Correo Electrónico
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '0.375rem',
                  border: '1px solid #D1D5DB',
                  outline: 'none',
                  boxSizing: 'border-box',
                  backgroundColor: 'white',
                  color: 'black'
              }}
              placeholder="ejemplo@nexus.com"
            />
          </div>

          <div>
            <label htmlFor="password" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>
                Contraseña
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '0.375rem',
                  border: '1px solid #D1D5DB',
                  outline: 'none',
                  boxSizing: 'border-box',
                  backgroundColor: 'white',
                  color: 'black'
              }}
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
                marginTop: '1rem',
                width: '100%',
                padding: '0.75rem',
                backgroundColor: '#2563EB',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                fontWeight: '600',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                transition: 'background-color 0.2s'
            }}
          >
            {loading ? 'Cargando...' : 'Ingresar'}
          </button>
        </form>
        
        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <p style={{ color: '#6B7280', fontSize: '0.875rem' }}>
                ¿No tienes una cuenta?{' '}
                <span 
                    onClick={() => navigate('/register')}
                    style={{ color: '#2563EB', cursor: 'pointer', fontWeight: '500' }}
                >
                    Regístrate aquí
                </span>
            </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
