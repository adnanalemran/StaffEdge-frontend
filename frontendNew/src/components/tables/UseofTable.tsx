import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import ReusableTable from "../../components/tables/ReusableTable";
import { CiEdit } from "react-icons/ci"; // Import CiEdit icon
import { MdDeleteOutline } from "react-icons/md"; // Import MdDeleteOutline icon
import React from "react"; // Import React explicitly

const ForUSE = () => {
  interface TableDataItem {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [key: string]: any;
  }

  const userColumns = [
    { id: "id", title: "ID" },
    { id: "image", title: "Photo" },
    { id: "name", title: "Name" },
    { id: "role", title: "Role" },
    { id: "gender?.name", title: "Gender", accessor: "gender?.name" },
    { id: "status", title: "Status" },
  ];

  const userData: TableDataItem[] = [
    {
      id: 1,
      image: "/images/user/user-17.jpg",
      name: "Lindsey Curtis",
      role: "Web Designer",
      status: "Active",
      gender: { id: 1, name: "Male" },
    },
    {
      id: 2,
      image: "/images/user/user-18.jpg",
      name: "John Doe",
      role: "Project Manager",
      status: "Inactive",
      gender: { id: 2, name: "Female" },
    },
    // More user data
  ];

  const handleEdit = (row: TableDataItem): void => {
    alert(`Editing user: ${row.name}`);
  };

  const handleDelete = (row: TableDataItem): void => {
    alert(`Deleting user: ${row.name}`);
  };

  const userActions = [
    {
      label: React.createElement(CiEdit), // Convert to React element
      onClick: (row: TableDataItem) => handleEdit(row),
      className: "bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600",
    },
    {
      label: React.createElement(MdDeleteOutline), // Convert to React element
      onClick: (row: TableDataItem) => handleDelete(row),
      className: "bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600",
      show: (row: TableDataItem) => row.status !== "Active", // Only show if status is not "Active"
    },
  ];

  return (
    <div>
      <PageMeta title="Citys Page" description="Nogor Probaho" />
      <PageBreadcrumb pageTitle="List of City" />
      <div className="space-y-6">
        <ComponentCard title="Basic Table 1" link="/add-city"> 
          <ReusableTable columns={userColumns} data={userData} actions={userActions} />
        </ComponentCard>
      </div>
    </div>
  );
};

export default ForUSE;
