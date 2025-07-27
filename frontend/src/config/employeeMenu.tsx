import { IoSettingsOutline } from "react-icons/io5";
import { AiOutlineInfoCircle } from "react-icons/ai";
import { IoMdHelpCircleOutline } from "react-icons/io";
import { MdAccessTime } from "react-icons/md";
import { GridIcon, UserCircleIcon } from "../icons";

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
    name: "My Timesheet",
    icon: <MdAccessTime />,
    subItems: [
      { name: "Timesheet Entry", path: "/timesheet" },
      { name: "Add New Entry", path: "/timesheet/create" },
      { name: "My Reports", path: "/timesheet/reports" },
    ],
  },
  { name: "My Tasks", icon: <IoSettingsOutline />, path: "/my-tasks" },
  {
    name: "Information Center",
    icon: <AiOutlineInfoCircle />,
    subItems: [
      { name: "Company Notices", path: "/notices" },
      { name: "Alerts & Updates", path: "/alerts", new: true },
      { name: "Employee Handbook", path: "/handbook" },
    ],
  },
  { name: "My Profile", icon: <UserCircleIcon />, path: "/profile" },
];

export const employeeOthersMenu: NavItem[] = [
  { name: "Employee Help", icon: <IoMdHelpCircleOutline />, path: "/employee-help" },
  { name: "About Company", icon: <AiOutlineInfoCircle />, path: "/about-us" },
];

export const employeeMenuTitles = {
  main: "Employee Menu",
  others: "Employee Resources"
};