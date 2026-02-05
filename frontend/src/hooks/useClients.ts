import { useEffect, useState } from 'react';
import api from '../services/api';
import { UserRole } from '../types';
import type { User } from '../types';
import { useAuth } from '../context/AuthContext';

export default function useClients() {
  const { user } = useAuth();
  const [clients, setClients] = useState<User[]>([]);
  const [clientId, setClientId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const fetchClients = async () => {
      try {
        if (user?.role === UserRole.CLIENT) {
          const myClient = user as unknown as User;
          setClients([myClient]);
          setClientId((myClient as any)._id || (myClient as any).sub || '');
        } else {
          const response = await api.get('/users?role=Client');
          setClients(response.data);
        }
      } catch (err) {
        setError('Error al cargar clientes.');
      } finally {
        setLoading(false);
      }
    };
    fetchClients();
  }, [user]);

  return { clients, clientId, setClientId, loading, error };
}
