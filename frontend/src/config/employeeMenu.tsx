
import { AiOutlineInfoCircle } from "react-icons/ai";
import { MdAccessTime } from "react-icons/md";
import { FaCalendarAlt } from "react-icons/fa";
import { GridIcon, UserCircleIcon } from "../icons";
import { IoIosInformationCircleOutline } from "react-icons/io";

// Type definitions for menu items
type SubItem = { name: string; path: string; pro?: boolean; new?: boolean };
type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: SubItem[];
};

export const employeeMainMenu: NavItem[] = [
  { name: "Dashboard", icon: <GridIcon />, path: "/" },
  {
    name: "Information",
    icon: <IoIosInformationCircleOutline />,
   subItems: [
      { name: "Weekend", path: "/weekend" },
      { name: "Holiday", path: "/holiday-management" },
      { name: "Leave", path: "/leave-management" },
      
    ],
  },
  {
    name: "Leave Management",
    icon: <FaCalendarAlt />,
    subItems: [
      { name: "Leave Dashboard", path: "/leave-dashboard" },
      { name: "My Leave Applications", path: "/leave-applications" },
    ],
  },
  {
    name: "My Timesheet",
    icon: <MdAccessTime />,
    subItems: [
      { name: "Timesheet Entry", path: "/timesheet" },
      { name: "Add New Entry", path: "/timesheet/create" },
      { name: "My Reports", path: "/timesheet/reports" },
    ],
  },
  {
    name: "Leave Applications",
    icon: <FaCalendarAlt />,
    subItems: [
      { name: "Leave Dashboard", path: "/leave-dashboard" },
      { name: "My Leave Applications", path: "/leave-applications" },
    ],
  }, 
  {
    name: "Information Center",
    icon: <AiOutlineInfoCircle />,
    subItems: [
      { name: "Company Notices", path: "/notices" },
       
      { name: "Employee Handbook", path: "/handbook",new: true  },
    ],
  },
  { name: "My Profile", icon: <UserCircleIcon />, path: "/profile" },
];

export const employeeOthersMenu: NavItem[] = [
 
  { name: "About Company", icon: <AiOutlineInfoCircle />, path: "/about-us" },
];

export const employeeMenuTitles = {
  main: "Employee Menu",
  others: "Employee Resources"
};