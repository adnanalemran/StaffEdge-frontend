import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { CiEdit } from "react-icons/ci";
import { toast } from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

import PageMeta from "../../components/common/PageMeta";
import ComponentCard from "../../components/common/ComponentCard";
import ReusableTable from "../../components/tables/ReusableTable";
import Button from "../../components/ui/button/Button";
import http from "../../utils/http";
import EditComplaintModal from "../../components/complaints/EditComplaintModal";
import { TableDataItem, TableAction } from "../../components/tables/ReusableTable";

// Define our specific complaint type
interface Complaint {
  id: number;
  title: string;
  description: string;
  location: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'resolved' | 'rejected';
  user: {
    name: string;
  };
  assign_task_name?: string;
  admin_remarks?: string;
}

const Complaints = () => {
  const navigate = useNavigate();
  const { getRole, isAuth, user } = useAuth();
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const isAdmin = getRole() === 1;

  useEffect(() => {
    // Check authentication and role
    if (!isAuth()) {
      console.log("User not authenticated, redirecting to login");
      navigate("/signin");
      return;
    }
  }, [isAuth, navigate]);

  const { data, refetch, isLoading, error } = useQuery({
    queryKey: ["complaints", isAdmin],
    queryFn: async () => {
      try {
        console.log("Fetching complaints...");
        const res = await http.get("/complaints");
        console.log("Complaints response:", res.data);
        return res?.data.data;
      } catch (err) {
        console.error("Error fetching complaints:", err);
        throw err;
      }
    },
  });

  const formattedData: TableDataItem[] = data?.data || [];

  const userColumns = [
    { id: "title", title: "Title" },
    { id: "description", title: "Description" },
    { id: "location", title: "Location" },
    { id: "category", title: "Category" },
    { id: "priority", title: "Priority" },
    { id: "status", title: "Status" },
    { 
      id: "user", 
      title: "Complainer",
      accessor: "user?.name"
    },
  ];

  const handleEdit = (row: TableDataItem): void => {
    // Cast the row to our Complaint type since we know it matches
    const complaint = row as unknown as Complaint;
    navigate(`/complaints/${complaint.id}/edit`);
  };

  const handleEditSuccess = () => {
    refetch(); // Refresh the table data after successful edit
  };

  const tableActions: TableAction[] = isAdmin ? [
    {
      label: <CiEdit className="h-4 w-4" />,
      onClick: handleEdit,
      className: "text-blue-500 hover:text-blue-700"
    },
  ] : [];

  return (
    <div>
      <PageMeta title="Complaints List" description="Nogor Probaho" />

      <div className="space-y-6">
        <ComponentCard 
          title={`Complaints List ${isAdmin ? '(All Complaints)' : '(My Complaints)'}`}
          button={
            !isAdmin && (
              <Link to="/complaints/add">
                <Button variant="primary">
                  Add
                </Button>
              </Link>
            )
          }
        >
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-500 text-lg">Error loading complaints. Please try again later.</p>
            </div>
          ) : formattedData.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                {isAdmin 
                  ? "No complaints found in the system."
                  : "You haven't submitted any complaints yet."}
              </p>
            </div>
          ) : (
            <ReusableTable
              columns={userColumns}
              data={formattedData}
              actions={isAdmin ? tableActions : []}
            />
          )}
        </ComponentCard>
      </div>

      {selectedComplaint && (
        <EditComplaintModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedComplaint(null);
          }}
          complaint={selectedComplaint}
          onSuccess={handleEditSuccess}
        />
      )}
    </div>
  );
};

export default Complaints;
