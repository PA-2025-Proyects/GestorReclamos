import { useEffect, useState } from 'react';
import api from '../services/api';
import type { DashboardStats, ClaimType } from '../types';

interface Params {
  isAnyModalOpen: boolean;
  filterStartDate: string;
  filterEndDate: string;
  filterType: ClaimType | '';
  filterArea: string;
  includeTopClientsLimit?: boolean;
  topClientsLimit?: number;
}

export function useModalData({
  isAnyModalOpen,
  filterStartDate,
  filterEndDate,
  filterType,
  filterArea,
  includeTopClientsLimit = false,
  topClientsLimit = 5
}: Params) {
  const [modalStats, setModalStats] = useState<DashboardStats | null>(null);
  const [comparisonStats, setComparisonStats] = useState<DashboardStats | null>(null);
  const [comparisonDates, setComparisonDates] = useState<{ start: string; end: string } | null>(null);
  const [loadingModal, setLoadingModal] = useState(false);

  useEffect(() => {
    if (!isAnyModalOpen) return;

    const fetchModalData = async () => {
      setLoadingModal(true);
      try {
        const currentParams = new URLSearchParams();
        if (filterStartDate) currentParams.append('startDate', filterStartDate);
        if (filterEndDate) currentParams.append('endDate', filterEndDate);
        if (filterType) currentParams.append('type', filterType);
        if (filterArea) currentParams.append('area', filterArea);
        if (includeTopClientsLimit) currentParams.append('limit', String(topClientsLimit));

        const currentRes = await api.get(`/reports/dashboard?${currentParams.toString()}`);
        setModalStats(currentRes.data);

        if (filterStartDate && filterEndDate) {
          const start = new Date(filterStartDate);
          const end = new Date(filterEndDate);
          const diffTime = Math.abs(end.getTime() - start.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          const prevEnd = new Date(start);
          prevEnd.setDate(prevEnd.getDate() - 1);

          const prevStart = new Date(prevEnd);
          prevStart.setDate(prevStart.getDate() - diffDays);

          const prevStartStr = prevStart.toISOString().split('T')[0];
          const prevEndStr = prevEnd.toISOString().split('T')[0];
          setComparisonDates({ start: prevStartStr, end: prevEndStr });

          const prevParams = new URLSearchParams();
          prevParams.append('startDate', prevStartStr);
          prevParams.append('endDate', prevEndStr);
          if (filterType) prevParams.append('type', filterType);
          if (filterArea) prevParams.append('area', filterArea);
          if (includeTopClientsLimit) prevParams.append('limit', String(topClientsLimit));

          const prevRes = await api.get(`/reports/dashboard?${prevParams.toString()}`);
          setComparisonStats(prevRes.data);
        } else {
          setComparisonStats(null);
          setComparisonDates(null);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingModal(false);
      }
    };

    fetchModalData();
  }, [isAnyModalOpen, filterStartDate, filterEndDate, filterType, filterArea, includeTopClientsLimit, topClientsLimit]);

  return { modalStats, comparisonStats, comparisonDates, loadingModal };
}
