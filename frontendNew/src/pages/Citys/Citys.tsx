import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import ReusableTable from "../../components/tables/ReusableTable";
import { CiEdit } from "react-icons/ci"; // Import CiEdit icon
 
import React from "react"; // Import React explicitly
import { useQuery } from "@tanstack/react-query";
import http from "../../utils/http";

const Citys = () => {

    const { data } = useQuery({
        queryKey: ["city"],
        queryFn: async () => {
          const res = await http.get("/city");
          return res.data.data;
        },
      });

      const formattedData = data?.map((item: TableDataItem) => ({
        ...item,
        status: item.status === 1 ? "Active" : "Deactive",
      }));
  interface TableDataItem {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [key: string]: any;
  }

const userColumns = [
    
    { id: "title", title: "Name of city" },
    { id: "details", title: "Details" },
    { id: "status", title: "Status" },
];
 

  const handleEdit = (row: TableDataItem): void => {
    alert(`Editing user: ${row.name}`);
  };

   

  const userActions = [
    {
      label: React.createElement(CiEdit), // Convert to React element
      onClick: (row: TableDataItem) => handleEdit(row),
      className: "bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600",
    },
     
  ];

  return (
    <div>
      <PageMeta title="Citys Page" description="Nogor Probaho" />
      <PageBreadcrumb pageTitle="List of City" />
      <div className="space-y-6">
        <ComponentCard title="Basic Table 1" link="/add-city"> 
        <div className="min-h-screen rounded-2xl border border-gray-200 bg-white px-5 py-7 dark:border-gray-800 dark:bg-white/[0.03] xl:px-10 xl:py-12">
        <div className="mx-auto w-full max-w-[630px] text-center">
          <h3 className="mb-4 font-semibold text-gray-800 text-theme-xl dark:text-white/90 sm:text-2xl">
            Come In soon !
          </h3>

          <p className="text-sm text-gray-500 dark:text-gray-400 sm:text-base">
             This page is under construction. We are working hard to bring you
            the best experience possible. Stay tuned for updates!
          </p>
        </div>
      </div>
        </ComponentCard>
      </div>
    </div>
  );
};

export default Citys;
