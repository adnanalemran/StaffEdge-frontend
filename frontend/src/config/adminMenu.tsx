import { LiaCalendarDaySolid } from "react-icons/lia";

import { AiOutlineInfoCircle } from "react-icons/ai";
import { IoMdHelpCircleOutline } from "react-icons/io";
import { HiOutlineUserGroup } from "react-icons/hi";
import { MdOutlineTimeToLeave } from "react-icons/md";
import { FaSeedling } from "react-icons/fa";
import { GridIcon, UserCircleIcon } from "../icons";

// Type definitions for menu items
type SubItem = { name: string; path: string; pro?: boolean; new?: boolean };
type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: SubItem[];
};

export const adminMainMenu: NavItem[] = [
  { name: "Dashboard", icon: <GridIcon />, path: "/" },
  {
    name: "Setup",
    icon: <FaSeedling />,
    subItems: [
      { name: "Weekend ", path: "/weekend" },
      { name: "Holiday Management", path: "/holiday-management" },
      { name: "Leave Setup", path: "/leave-setup" },

    ],
  },
  {
    name: "Timesheet Management",
    icon: <LiaCalendarDaySolid />,
    subItems: [

      { name: "My Timesheet Reports", path: "/timesheet/my-reports" },
      { name: "Create Entry", path: "/timesheet/create" },

      { name: "Pending Approvals", path: "/timesheet/approval" },
      { name: " Timesheet (ALL)", path: "/timesheet" },
    ],
  },
  {
    name: "Employee Leave",
    icon: <MdOutlineTimeToLeave />,
    subItems: [

      { name: "Employee Leave Applications", path: "/leave-applications" },

    ],
  },
  {
    name: "User Management",
    icon: <HiOutlineUserGroup />,
    subItems: [
      { name: "Role Management", path: "/role-management" },

    ],
  },


  { name: "Admin Profile", icon: <UserCircleIcon />, path: "/profile" },
];

export const adminOthersMenu: NavItem[] = [
  { name: "System Help", icon: <IoMdHelpCircleOutline />, path: "/help-info" },
  { name: "Admin Documentation", icon: <AiOutlineInfoCircle />, path: "/admin-docs" },
  { name: "About System", icon: <AiOutlineInfoCircle />, path: "/about-us" },
];

export const adminMenuTitles = {
  main: "Admin Menu",
  others: "Admin Tools"
};