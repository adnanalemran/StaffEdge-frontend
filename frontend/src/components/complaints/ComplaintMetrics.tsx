import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface ComplaintStats {
  total: number;
  pending: number;
  in_progress: number;
  resolved: number;
  rejected: number;
  byPriority: {
    low: number;
    medium: number;
    high: number;
    urgent: number;
  };
  byCategory: Record<string, number>;
}

const ComplaintMetrics: React.FC = () => {
  const [stats, setStats] = useState<ComplaintStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get('/api/complaints/stats');
        setStats(response.data.data);
      } catch (error) {
        console.error('Error fetching complaint stats:', error);
        toast.error('Failed to fetch complaint statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const statusData = {
    labels: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
    datasets: [
      {
        label: 'Complaints by Status',
        data: [stats.pending, stats.in_progress, stats.resolved, stats.rejected],
        backgroundColor: [
          'rgba(255, 206, 86, 0.6)',
          'rgba(54, 162, 255, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(255, 99, 132, 0.6)',
        ],
        borderColor: [
          'rgba(255, 206, 86, 1)',
          'rgba(54, 162, 255, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(255, 99, 132, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const priorityData = {
    labels: ['Low', 'Medium', 'High', 'Urgent'],
    datasets: [
      {
        label: 'Complaints by Priority',
        data: [
          stats.byPriority.low,
          stats.byPriority.medium,
          stats.byPriority.high,
          stats.byPriority.urgent,
        ],
        backgroundColor: [
          'rgba(156, 163, 175, 0.6)',
          'rgba(59, 130, 246, 0.6)',
          'rgba(249, 115, 22, 0.6)',
          'rgba(239, 68, 68, 0.6)',
        ],
        borderColor: [
          'rgba(156, 163, 175, 1)',
          'rgba(59, 130, 246, 1)',
          'rgba(249, 115, 22, 1)',
          'rgba(239, 68, 68, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const categoryData = {
    labels: Object.keys(stats.byCategory),
    datasets: [
      {
        label: 'Complaints by Category',
        data: Object.values(stats.byCategory),
        backgroundColor: [
          'rgba(59, 130, 246, 0.6)',
          'rgba(16, 185, 129, 0.6)',
          'rgba(245, 158, 11, 0.6)',
          'rgba(239, 68, 68, 0.6)',
          'rgba(139, 92, 246, 0.6)',
          'rgba(236, 72, 153, 0.6)',
          'rgba(14, 165, 233, 0.6)',
          'rgba(34, 197, 94, 0.6)',
        ],
        borderColor: [
          'rgba(59, 130, 246, 1)',
          'rgba(16, 185, 129, 1)',
          'rgba(245, 158, 11, 1)',
          'rgba(239, 68, 68, 1)',
          'rgba(139, 92, 246, 1)',
          'rgba(236, 72, 153, 1)',
          'rgba(14, 165, 233, 1)',
          'rgba(34, 197, 94, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      {/* Summary Cards */}
      <div className="rounded-lg bg-white p-6 shadow-md">
        <h3 className="text-lg font-semibold text-gray-900">Total Complaints</h3>
        <p className="mt-2 text-3xl font-bold text-blue-600">{stats.total}</p>
      </div>
      <div className="rounded-lg bg-white p-6 shadow-md">
        <h3 className="text-lg font-semibold text-gray-900">Pending</h3>
        <p className="mt-2 text-3xl font-bold text-yellow-600">{stats.pending}</p>
      </div>
      <div className="rounded-lg bg-white p-6 shadow-md">
        <h3 className="text-lg font-semibold text-gray-900">In Progress</h3>
        <p className="mt-2 text-3xl font-bold text-blue-600">{stats.in_progress}</p>
      </div>
      <div className="rounded-lg bg-white p-6 shadow-md">
        <h3 className="text-lg font-semibold text-gray-900">Resolved</h3>
        <p className="mt-2 text-3xl font-bold text-green-600">{stats.resolved}</p>
      </div>

      {/* Charts */}
      <div className="col-span-1 rounded-lg bg-white p-6 shadow-md md:col-span-2">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Complaints by Status</h3>
        <div className="h-64">
          <Pie data={statusData} options={{ maintainAspectRatio: false }} />
        </div>
      </div>

      <div className="col-span-1 rounded-lg bg-white p-6 shadow-md md:col-span-2">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Complaints by Priority</h3>
        <div className="h-64">
          <Pie data={priorityData} options={{ maintainAspectRatio: false }} />
        </div>
      </div>

      <div className="col-span-1 rounded-lg bg-white p-6 shadow-md md:col-span-2 lg:col-span-4">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Complaints by Category</h3>
        <div className="h-64">
          <Bar
            data={categoryData}
            options={{
              maintainAspectRatio: false,
              scales: {
                y: {
                  beginAtZero: true,
                },
              },
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default ComplaintMetrics; 