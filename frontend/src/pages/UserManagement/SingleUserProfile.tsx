import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import UserMetaCard from "../../components/UserProfile/UserMetaCard";
import UserInfoCard from "../../components/UserProfile/UserInfoCard";
import UserAddressCard from "../../components/UserProfile/UserAddressCard";
import PageMeta from "../../components/common/PageMeta";
import { useQuery } from "@tanstack/react-query";
import { userProfileService } from "../../services/userProfileService";
import { useParams } from 'react-router-dom';

const SingleUserProfile = () => {
    const { userId } = useParams();
const { data: user, isLoading } = useQuery({
    queryKey: ['UserProfile'],
    queryFn: () => userProfileService.getUserById(userId ? parseInt(userId) : 0)
  });
 

  return (
    <>
      <PageMeta
        title="EmPowerProfile Dashboard | TailAdmin - Next.js Admin Dashboard Template"
        description="This is EmPowerProfile Dashboard page for TailAdmin - EmPowerTailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="Profile" />
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
        <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-7">
          Profile of {user?.data?.name}
        </h3>
        <div className="space-y-6">
          <UserMetaCard user={user?.data} />
          <UserInfoCard user={user?.data} />
          <UserAddressCard user={user?.data} />
        </div>
      </div>
    </>
  );
};

export default SingleUserProfile;