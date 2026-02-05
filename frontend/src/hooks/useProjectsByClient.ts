import { useEffect, useState } from 'react';
import api from '../services/api';
import type { Project } from '../types';

export default function useProjectsByClient(clientId: string) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const fetchProjects = async () => {
      if (!clientId) {
        setProjects([]);
        return;
      }
      setLoading(true);
      try {
        const response = await api.get(`/projects/client/${clientId}`);
        setProjects(response.data);
      } catch (err) {
        setError('Error al cargar proyectos.');
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, [clientId]);

  return { projects, loading, error };
}
