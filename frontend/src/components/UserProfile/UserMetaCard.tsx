import { Link } from "react-router";

import UserAvatar from "../ui/UserAvatar";
import { FaUserEdit } from "react-icons/fa";

export default function UserMetaCard( { user }: { user?: any } ) {
   

  return (
    <>
      <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
         
         
          <div className="flex flex-col items-center w-full gap-6 xl:flex-row">
            <UserAvatar 
              src={user?.photoURL} 
              alt={user?.name || "User"} 
              size="xl"
            />
            <div className="order-3 xl:order-2">
              <h4 className="mb-2 text-lg font-semibold text-center text-gray-800 dark:text-white/90 xl:text-left">
               {user?.name || user?.email?.split('@')[0] || "User"}
              </h4>
              <div className="flex flex-col items-center text-center xl:flex-row xl:gap-1 xl:text-left">
                 
                
                {user?.bio && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 xl:mt-0">
                    {user.bio}
                  </p>
                )}
              </div>
            </div>
          </div>


          <div className="flex gap-2">
            <Link
              to="/edit-profile"
              className="flex whitespace-nowrap w-full items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200 lg:inline-flex lg:w-auto"
            >
              <FaUserEdit className="text-2xl" />
              Edit Profile
            </Link>
            
          </div>
        </div>
      </div>
     
    </>
  );
}
