import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import Avatar from "../../components/ui/avatar/Avatar";
import PageMeta from "../../components/common/PageMeta";

export default function Avatars() {
  return (
    <>
      <PageMeta
        title="React.js Avatars Dashboard | TailAdmin - React.js Admin Dashboard Template"
        description="This is React.js Avatars Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="Avatars" />
      <div className="space-y-5 sm:space-y-6">
        <ComponentCard title="Default Avatar">
          {/* Default Avatar (No Status) */}
          <div className="flex flex-col items-center justify-center gap-5 sm:flex-row">
            <Avatar useIcon={true} size="xsmall" />
            <Avatar useIcon={true} size="small" />
            <Avatar useIcon={true} size="medium" />
            <Avatar useIcon={true} size="large" />
            <Avatar useIcon={true} size="xlarge" />
            <Avatar useIcon={true} size="xxlarge" />
          </div>
        </ComponentCard>
        <ComponentCard title="Avatar with online indicator">
          <div className="flex flex-col items-center justify-center gap-5 sm:flex-row">
            <Avatar
              useIcon={true}
              size="xsmall"
              status="online"
            />
            <Avatar
              useIcon={true}
              size="small"
              status="online"
            />
            <Avatar
              useIcon={true}
              size="medium"
              status="online"
            />
            <Avatar
              useIcon={true}
              size="large"
              status="online"
            />
            <Avatar
              useIcon={true}
              size="xlarge"
              status="online"
            />
            <Avatar
              useIcon={true}
              size="xxlarge"
              status="online"
            />
          </div>
        </ComponentCard>
        <ComponentCard title="Avatar with Offline indicator">
          <div className="flex flex-col items-center justify-center gap-5 sm:flex-row">
            <Avatar
              useIcon={true}
              size="xsmall"
              status="offline"
            />
            <Avatar
              useIcon={true}
              size="small"
              status="offline"
            />
            <Avatar
              useIcon={true}
              size="medium"
              status="offline"
            />
            <Avatar
              useIcon={true}
              size="large"
              status="offline"
            />
            <Avatar
              useIcon={true}
              size="xlarge"
              status="offline"
            />
            <Avatar
              useIcon={true}
              size="xxlarge"
              status="offline"
            />
          </div>
        </ComponentCard>{" "}
        <ComponentCard title="Avatar with busy indicator">
          <div className="flex flex-col items-center justify-center gap-5 sm:flex-row">
            <Avatar
              useIcon={true}
              size="xsmall"
              status="busy"
            />
            <Avatar useIcon={true} size="small" status="busy" />
            <Avatar
              useIcon={true}
              size="medium"
              status="busy"
            />
            <Avatar useIcon={true} size="large" status="busy" />
            <Avatar
              useIcon={true}
              size="xlarge"
              status="busy"
            />
            <Avatar
              useIcon={true}
              size="xxlarge"
              status="busy"
            />
          </div>
        </ComponentCard>
      </div>
    </>
  );
}
