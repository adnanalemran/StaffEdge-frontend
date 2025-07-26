import { AiOutlineInfoCircle } from "react-icons/ai";
import { TiWeatherCloudy } from "react-icons/ti";
import { PiChatTeardrop } from "react-icons/pi";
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

export const guestMainMenu: NavItem[] = [
  { name: "Dashboard", icon: <GridIcon />, path: "/" },
  { name: "Public Information", icon: <AiOutlineInfoCircle />, path: "/public-info" },
  { name: "Weather", icon: <TiWeatherCloudy />, path: "/Weather" },
  { name: "Guest Profile", icon: <UserCircleIcon />, path: "/profile" },
];

export const guestOthersMenu: NavItem[] = [
  { name: "Public Help", icon: <IoMdHelpCircleOutline />, path: "/public-help" },
  { name: "About Us", icon: <PiChatTeardrop />, path: "/about-us" },
];

export const guestMenuTitles = {
  main: "Guest Menu",
  others: "Public Resources"
};
