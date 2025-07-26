import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Link } from 'react-router-dom';

interface Complaint {
  id: number;
  title: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'rejected';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  created_at: string;
  user: {
    name: string;
  };
}

const RecentComplaints: React.FC = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentComplaints = async () => {
      try {
        const response = await axios.get('/api/complaints?limit=5');
        setComplaints(response.data.data);
      } catch (error) {
        console.error('Error fetching recent complaints:', error);
        toast.error('Failed to fetch recent complaints');
      } finally {
        setLoading(false);
      }
    };

    fetchRecentComplaints();
  }, []);

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      in_progress: 'bg-blue-100 text-blue-800',
      resolved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      low: 'bg-gray-100 text-gray-800',
      medium: 'bg-blue-100 text-blue-800',
      high: 'bg-orange-100 text-orange-800',
      urgent: 'bg-red-100 text-red-800'
    };
    return colors[priority as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="rounded-lg bg-white p-6 shadow-md">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Recent Complaints</h3>
        <Link
          to="/complaints"
          className="text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          View All
        </Link>
      </div>

      <div className="space-y-4">
        {complaints.length === 0 ? (
          <p className="text-center text-gray-500">No recent complaints</p>
        ) : (
          complaints.map((complaint) => (
            <div
              key={complaint.id}
              className="flex items-center justify-between border-b border-gray-100 pb-4 last:border-0 last:pb-0"
            >
              <div className="flex-1">
                <Link
                  to={`/complaints/${complaint.id}`}
                  className="block text-sm font-medium text-gray-900 hover:text-blue-600"
                >
                  {complaint.title}
                </Link>
                <p className="mt-1 text-xs text-gray-500">
                  By {complaint.user.name} • {new Date(complaint.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="ml-4 flex space-x-2">
                <span
                  className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(
                    complaint.status
                  )}`}
                >
                  {complaint.status.replace('_', ' ')}
                </span>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${getPriorityColor(
                    complaint.priority
                  )}`}
                >
                  {complaint.priority}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RecentComplaints; 