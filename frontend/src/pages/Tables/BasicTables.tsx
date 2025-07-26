import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import PageMeta from "../../components/common/PageMeta";
import Tables from "../../components/common/Tables";

export default function BasicTables() {
  return (
    <>
      <PageMeta
        title="Time Sheets"
        description="Build insightful timesheets effortlessly with our super flexible table component and easy-to-use React application."
      />
      <div className="mx-auto max-w-7xl">
        <PageBreadcrumb pageTitle="Basic Tables" />
        <ComponentCard title="Sample Data Table">
          <Tables
            data={[
              { id: 1, name: "John Doe", email: "john@example.com", role: "Admin" },
              { id: 2, name: "Jane Smith", email: "jane@example.com", role: "User" },
              { id: 3, name: "Bob Johnson", email: "bob@example.com", role: "Manager" }
            ]}
            columns={[
              { title: "Name", dataIndex: "name" },
              { title: "Email", dataIndex: "email" },
              { title: "Role", dataIndex: "role" }
            ]}
          />
        </ComponentCard>
      </div>
    </>
  );
}
