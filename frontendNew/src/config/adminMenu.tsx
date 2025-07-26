import { IoSettingsOutline } from "react-icons/io5";
import { AiOutlineInfoCircle } from "react-icons/ai";
import { TiWeatherCloudy } from "react-icons/ti";
import { PiTrafficSign, PiChatTeardrop } from "react-icons/pi";
import { IoMdHelpCircleOutline } from "react-icons/io";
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
      { name: "City Management", path: "/citys" },
      { name: "Complaint Categories", path: "/complaint-categories" },
      { name: "User Management", path: "/users" },
      { name: "System Settings", path: "/settings" },
    ],
  },
  {
    name: "Content Management",
    icon: <AiOutlineInfoCircle />,
    subItems: [
      { name: "Notice Board", path: "/notices"},
      { name: "Quick Alerts", path: "/quick-alerts"},
      { name: "Announcements", path: "/announcements"},
    ],
  },
  { name: "Weather System", icon: <TiWeatherCloudy />, path: "/Weather" },
  { name: "Complaint Management", icon: <PiChatTeardrop />, path: "/complaints" },
  { name: "Traffic Management", icon: <PiTrafficSign />, path: "/traffic" },
  { name: "Reports & Analytics", icon: <AiOutlineInfoCircle />, path: "/reports" },
  { name: "Admin Profile", icon: <UserCircleIcon />, path: "/profile" },
];

export const adminOthersMenu: NavItem[] = [
  { name: "System Help", icon: <IoMdHelpCircleOutline />, path: "/help-info" },
  { name: "Admin Documentation", icon: <PiChatTeardrop />, path: "/admin-docs" },
  { name: "About System", icon: <PiChatTeardrop />, path: "/about-us" },
];

export const adminMenuTitles = {
  main: "Admin Menu",
  others: "Admin Tools"
};
