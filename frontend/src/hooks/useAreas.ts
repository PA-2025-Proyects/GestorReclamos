import { useEffect, useState } from 'react';
import api from '../services/api';
import type { Area } from '../types';

export default function useAreas() {
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const fetchAreas = async () => {
      try {
        const response = await api.get('/areas');
        setAreas(response.data || []);
      } catch {
        setError('Error al cargar áreas.');
      } finally {
        setLoading(false);
      }
    };
    fetchAreas();
  }, []);

  return { areas, loading, error, setAreas };
}
