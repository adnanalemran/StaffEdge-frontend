 
import TimesheetDashboardWidget from "../../components/timesheet/TimesheetDashboardWidget";
import TimesheetStatusSummary from "../../components/timesheet/TimesheetStatusSummary";
import PageMeta from "../../components/common/PageMeta";

export default function Home() {
  return (
    <>
      <PageMeta
        title="EmPowerEcommerce Dashboard | TailAdmin - EmPowerAdmin Dashboard Template"
        description="This is EmPowerEcommerce Dashboard page for TailAdmin - EmPowerTailwind CSS Admin Dashboard Template"
      />
      <div className="grid grid-cols-12 gap-4 md:gap-6">
        {/* Timesheet Widgets - Priority placement */}
        <div className="col-span-12 xl:col-span-8">
          <TimesheetDashboardWidget />
        </div>
        
        <div className="col-span-12 xl:col-span-4">
          <TimesheetStatusSummary />
        </div>

      </div>
    </>
  );
}
