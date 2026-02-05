import type { DashboardStats } from '../types';

export const processStatsData = (data: DashboardStats | null) => {
  if (!data) return [];
  const dataMap: { [key: string]: any } = {};
  data.monthlyStats.forEach(item => {
    let key = '';
    let sortValue = 0;
    if (item._id.day) {
      const dayStr = item._id.day.toString().padStart(2, '0');
      const monthStr = item._id.month.toString().padStart(2, '0');
      key = `${dayStr}/${monthStr}/${item._id.year}`;
      sortValue = item._id.year * 10000 + item._id.month * 100 + item._id.day;
    } else if (item._id.week) {
      key = `S${item._id.week}/${item._id.year}`;
      sortValue = item._id.year * 100 + item._id.week;
    } else {
      const monthStr = item._id.month.toString().padStart(2, '0');
      key = `${monthStr}/${item._id.year}`;
      sortValue = item._id.year * 100 + item._id.month;
    }
    if (!dataMap[key]) {
      dataMap[key] = { name: key, sortValue };
    }
    dataMap[key][item._id.status] = item.count;
  });
  return Object.values(dataMap).sort((a, b) => a.sortValue - b.sortValue);
};
