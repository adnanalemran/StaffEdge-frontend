 
import TimesheetDashboardWidget from "../../components/timesheet/TimesheetDashboardWidget";
import TimesheetStatusSummary from "../../components/timesheet/TimesheetStatusSummary";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";

export default function Home() {
  return (
    <>
       <PageMeta
        title="EmPowerProfile Dashboard | TailAdmin - Next.js Admin Dashboard Template"
        description="This is EmPowerProfile Dashboard page for TailAdmin - EmPowerTailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="Home Page " />
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
        <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-7">
          Welcome to EmPowerProfile Dashboard
          This Block come in next release
        </h3>


      </div>
    </>
  );
}
