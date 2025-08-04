import { IoSettingsOutline } from "react-icons/io5";
import { AiOutlineInfoCircle } from "react-icons/ai";
import { IoMdHelpCircleOutline } from "react-icons/io";
import { HiOutlineUserGroup } from "react-icons/hi";
import { MdAccessTime } from "react-icons/md";
import { FaCalendarAlt } from "react-icons/fa";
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
    name: "Admin Setup",
    icon: <IoSettingsOutline />,
    subItems: [
      { name: "Weekend Settings", path: "/weekend" },
      { name: "Holiday Management", path: "/holiday-management" },
      { name: "Leave Settings", path: "/leave-management" },
      
    ],
  },
  {
    name: "Timesheet Management",
    icon: <MdAccessTime />,
    subItems: [
      { name: "My Timesheet", path: "/timesheet" },
      { name: "Create Entry", path: "/timesheet/create" },
      { name: "Timesheet Reports", path: "/timesheet/reports" },
      { name: "Pending Approvals", path: "/timesheet/approval" },
    ],
  },
  {
    name: "Leave Management",
    icon: <FaCalendarAlt />,
    subItems: [
      { name: "Leave Dashboard", path: "/leave-dashboard" },
      { name: "All Leave Applications", path: "/leave-applications" },
      { name: "Apply for Leave", path: "/leave-applications" },
      { name: "My Leave Applications", path: "/leave-applications" },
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