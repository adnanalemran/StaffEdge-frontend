import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';

interface Complaint {
  id: number;
  title: string;
  description: string;
  location: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'resolved' | 'rejected';
  image_path: string | null;
  admin_remarks: string | null;
  created_at: string;
  resolved_at: string | null;
  user: {
    id: number;
    name: string;
  };
}

const ComplaintDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminRemarks, setAdminRemarks] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const response = await axios.get(`/api/complaints/${id}`);
        setComplaint(response.data.data);
        setStatus(response.data.data.status);
        setAdminRemarks(response.data.data.admin_remarks || '');
        
        // Check if user is admin
        const userResponse = await axios.get('/api/user');
        setIsAdmin(userResponse.data.role === 'admin');
      } catch (error) {
        console.error('Error fetching complaint:', error);
        toast.error('Failed to fetch complaint details');
        navigate('/complaints');
      } finally {
        setLoading(false);
      }
    };

    fetchComplaint();
  }, [id, navigate]);

  const handleStatusUpdate = async () => {
    if (!isAdmin) return;

    try {
      const response = await axios.patch(`/api/complaints/${id}/status`, {
        status,
        admin_remarks: adminRemarks
      });

      setComplaint(response.data.data);
      toast.success('Complaint status updated successfully');
    } catch (error) {
      console.error('Error updating complaint status:', error);
      toast.error('Failed to update complaint status');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this complaint?')) return;

    try {
      await axios.delete(`/api/complaints/${id}`);
      toast.success('Complaint deleted successfully');
      navigate('/complaints');
    } catch (error) {
      console.error('Error deleting complaint:', error);
      toast.error('Failed to delete complaint');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">Complaint not found</p>
      </div>
    );
  }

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

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md overflow-hidden">
        {complaint.image_path && (
          <img
            src={`/storage/${complaint.image_path}`}
            alt={complaint.title}
            className="w-full h-64 object-cover"
          />
        )}

        <div className="p-6">
          <div className="flex justify-between items-start mb-6">
            <h1 className="text-2xl font-bold text-gray-900">{complaint.title}</h1>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(complaint.status)}`}>
              {complaint.status.replace('_', ' ')}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <p className="text-sm text-gray-500">Category</p>
              <p className="font-medium">{complaint.category}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Priority</p>
              <span className={`px-2 py-1 rounded-full text-sm font-medium ${getPriorityColor(complaint.priority)}`}>
                {complaint.priority}
              </span>
            </div>
            <div>
              <p className="text-sm text-gray-500">Submitted By</p>
              <p className="font-medium">{complaint.user.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Submitted On</p>
              <p className="font-medium">{new Date(complaint.created_at).toLocaleString()}</p>
            </div>
          </div>

          {complaint.location && (
            <div className="mb-6">
              <p className="text-sm text-gray-500">Location</p>
              <p className="font-medium">{complaint.location}</p>
            </div>
          )}

          <div className="mb-6">
            <p className="text-sm text-gray-500 mb-2">Description</p>
            <p className="text-gray-700 whitespace-pre-wrap">{complaint.description}</p>
          </div>

          {isAdmin && (
            <div className="border-t pt-6 mt-6">
              <h2 className="text-lg font-semibold mb-4">Admin Actions</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Update Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Admin Remarks
                  </label>
                  <textarea
                    value={adminRemarks}
                    onChange={(e) => setAdminRemarks(e.target.value)}
                    rows={4}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    placeholder="Add remarks about this complaint..."
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={handleStatusUpdate}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    Update Status
                  </button>
                  <button
                    onClick={handleDelete}
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                  >
                    Delete Complaint
                  </button>
                </div>
              </div>
            </div>
          )}

          {complaint.admin_remarks && (
            <div className="border-t pt-6 mt-6">
              <h2 className="text-lg font-semibold mb-2">Admin Remarks</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{complaint.admin_remarks}</p>
              {complaint.resolved_at && (
                <p className="text-sm text-gray-500 mt-2">
                  Resolved on: {new Date(complaint.resolved_at).toLocaleString()}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetail; 