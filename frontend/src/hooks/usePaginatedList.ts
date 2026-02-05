import { useState } from 'react';
import api from '../services/api';

export default function usePaginatedList<T>(endpoint: string, itemsPerPage = 6) {
  const [items, setItems] = useState<T[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const fetchItems = async (
    extraParams: Record<string, string> = {},
    transform?: (data: T[]) => T[]
  ) => {
    try {
      setLoading(true);
      const params: any = { ...filters, ...extraParams };
      if (searchTerm) params.search = searchTerm;
      const response = await api.get(endpoint, { params });
      const raw = response.data || [];
      setItems(transform ? transform(raw) : raw);
      setCurrentPage(1);
    } catch (err) {
      setError('Error al cargar datos.');
    } finally {
      setLoading(false);
    }
  };

  const clear = async () => {
    setSearchTerm('');
    setFilters({});
    await fetchItems({});
  };

  const safeItems = Array.isArray(items) ? items : [];
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = safeItems.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(safeItems.length / itemsPerPage);

  return {
    items,
    setItems,
    currentItems,
    currentPage,
    setCurrentPage,
    totalPages,
    searchTerm,
    setSearchTerm,
    filters,
    setFilters,
    fetchItems,
    clear,
    loading,
    error,
  };
}
