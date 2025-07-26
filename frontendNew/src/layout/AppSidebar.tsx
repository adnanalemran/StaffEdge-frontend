import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { IoSettingsOutline } from "react-icons/io5";
import { AiOutlineInfoCircle } from "react-icons/ai";
import { TiWeatherCloudy } from "react-icons/ti";
import { PiTrafficSign, PiChatTeardrop } from "react-icons/pi";
import { IoMdHelpCircleOutline } from "react-icons/io";

import {
  ChevronDownIcon,
  GridIcon,
  HorizontaLDots,
  UserCircleIcon,
} from "../icons";
import { useSidebar } from "../context/SidebarContext";
import useAuth from "../hooks/useAuth";
import SidebarWidget from "./SidebarWidget";

// Type definitions
type SubItem = { name: string; path: string; pro?: boolean; new?: boolean };
type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: SubItem[];
};
type RoleBasedNavItems = {
  [role: number]: NavItem[];
};

// Role-based nav items
const roleBasedNavItems: RoleBasedNavItems = {
  1: [
    { name: "Dashboard", icon: <GridIcon />, path: "/" },
    {
      name: "Admin Setup",
      icon: <IoSettingsOutline />,
      subItems: [
        { name: "City", path: "/citys" },
        { name: "Complaint category", path: "/soon" },
      ],
    },
    {
      name: "Information",
      icon: <AiOutlineInfoCircle />,
      subItems: [
        { name: "Notice", path: "/soon"},
        { name: "Quick alert", path: "/soon"},
      ],
    },
    { name: "Weather", icon: <TiWeatherCloudy />, path: "/Weather"  },
    { name: "Complaint", icon: <TiWeatherCloudy />, path: "/complaints" },
    
    { name: "Traffic", icon: <PiTrafficSign />, path: "/soon" },
    { name: "User Profile", icon: <UserCircleIcon />, path: "/profile" },
  ],
  2: [
    { name: "Dashboard", icon: <GridIcon />, path: "/" },
    {
      name: "Information",
      icon: <AiOutlineInfoCircle />,
      subItems: [
        { name: "Notice", path: "/Notice" },
        { name: "Quick alert", path: "/complaint-category", new: true },
      ],
    },
    { name: "Weather", icon: <TiWeatherCloudy />, path: "/Weather" }, { name: "Weather", icon: <TiWeatherCloudy />, path: "/Weather" },
  ],
  3: [
    { name: "Dashboard", icon: <GridIcon />, path: "/" },
    { name: "User Profile", icon: <UserCircleIcon />, path: "/profile" },
  ],
};

const roleBasedOthersItems: RoleBasedNavItems = {
  1: [
    { name: "Help Info", icon: <IoMdHelpCircleOutline />, path: "/help-info" },
    { name: "About Us", icon: <PiChatTeardrop />, path: "/about-us" },
  ],
  2: [
    { name: "About Us", icon: <PiChatTeardrop />, path: "/about-us" },
  ],
  3: [],
};

const AppSidebar: React.FC = () => {
  const { user } = useAuth(); // useAuth must be called inside the component
  const role = user?.role ?? 3; // Default to 3 (least privileged) if undefined

  const navItems = roleBasedNavItems[role] || [];
  const othersItems = roleBasedOthersItems[role] || [];

  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const location = useLocation();

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main" | "others";
    index: number;
  } | null>(null);

  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>({});
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname]
  );

  useEffect(() => {
    let submenuMatched = false;
    ["main", "others"].forEach((menuType) => {
      const items = menuType === "main" ? navItems : othersItems;
      items.forEach((nav, index) => {
        if (nav.subItems) {
          nav.subItems.forEach((subItem) => {
            if (isActive(subItem.path)) {
              setOpenSubmenu({ type: menuType as "main" | "others", index });
              submenuMatched = true;
            }
          });
        }
      });
    });

    if (!submenuMatched) setOpenSubmenu(null);
  }, [location, isActive]);

  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      const element = subMenuRefs.current[key];
      if (element) {
        setSubMenuHeight((prev) => ({
          ...prev,
          [key]: element.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (index: number, type: "main" | "others") => {
    setOpenSubmenu((prev) =>
      prev?.type === type && prev.index === index ? null : { type, index }
    );
  };

  const renderMenuItems = (items: NavItem[], type: "main" | "others") => (
    <ul className="flex flex-col gap-4">
      {items.map((nav, index) => (
        <li key={nav.name}>
          {nav.subItems ? (
            <button
              onClick={() => handleSubmenuToggle(index, type)}
              className={`menu-item group ${
                openSubmenu?.type === type && openSubmenu?.index === index
                  ? "menu-item-active"
                  : "menu-item-inactive"
              } ${!isExpanded && !isHovered ? "lg:justify-center" : "lg:justify-start"}`}
            >
              <span className={`menu-item-icon-size ${openSubmenu?.type === type && openSubmenu?.index === index ? "menu-item-icon-active" : "menu-item-icon-inactive"}`}>
                {nav.icon}
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <>
                  <span className="menu-item-text">{nav.name}</span>
                  <ChevronDownIcon
                    className={`ml-auto w-5 h-5 transition-transform duration-200 ${
                      openSubmenu?.type === type && openSubmenu?.index === index
                        ? "rotate-180 text-brand-500"
                        : ""
                    }`}
                  />
                </>
              )}
            </button>
          ) : (
            nav.path && (
              <Link
                to={nav.path}
                className={`menu-item group ${isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"}`}
              >
                <span className={`menu-item-icon-size ${isActive(nav.path) ? "menu-item-icon-active" : "menu-item-icon-inactive"}`}>
                  {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="menu-item-text">{nav.name}</span>
                )}
              </Link>
            )
          )}

          {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
            <div
              ref={(el) => {
                subMenuRefs.current[`${type}-${index}`] = el;
              }}
              className="overflow-hidden transition-all duration-300"
              style={{
                height:
                  openSubmenu?.type === type && openSubmenu?.index === index
                    ? `${subMenuHeight[`${type}-${index}`]}px`
                    : "0px",
              }}
            >
              <ul className="mt-2 space-y-1 ml-9">
                {nav.subItems.map((subItem) => (
                  <li key={subItem.name}>
                    <Link
                      to={subItem.path}
                      className={`menu-dropdown-item ${
                        isActive(subItem.path)
                          ? "menu-dropdown-item-active"
                          : "menu-dropdown-item-inactive"
                      }`}
                    >
                      {subItem.name}
                      <span className="flex items-center gap-1 ml-auto">
                        {subItem.new && (
                          <span className={`menu-dropdown-badge ${isActive(subItem.path) ? "menu-dropdown-badge-active" : "menu-dropdown-badge-inactive"}`}>
                            new
                          </span>
                        )}
                        {subItem.pro && (
                          <span className={`menu-dropdown-badge ${isActive(subItem.path) ? "menu-dropdown-badge-active" : "menu-dropdown-badge-inactive"}`}>
                            pro
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <aside
    className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
      ${isExpanded || isMobileOpen
        ? "w-[290px]"
        : isHovered
          ? "w-[290px]"
          : "w-[90px]"
      }
      ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
      lg:translate-x-0`}
    onMouseEnter={() => !isExpanded && setIsHovered(true)}
    onMouseLeave={() => setIsHovered(false)}
  >
    <div
      className={`py-8 flex ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
        }`}
    >
      <Link to="/">
        {isExpanded || isHovered || isMobileOpen ? (
          <div className="flex items-center gap-2">

            <img
              src="/images/logo/logo.png"
              alt="Logo"
              width={70}
              height={40}
            />
            <h2 className="text-xl font-bold dark:text-white text-nowrap ">Nogor Probaho</h2>

          </div>
        ) : (
          <img
            src="/images/logo/logo.png"
            alt="Logo"
            width={32}
            height={32}
          />
        )}
      </Link>
    </div>
    <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
      <nav className="mb-6">
        <div className="flex flex-col gap-4">
          <div>
            <h2
              className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${!isExpanded && !isHovered
                ? "lg:justify-center"
                : "justify-start"
                }`}
            >
              {isExpanded || isHovered || isMobileOpen ? (
                "Menu"
              ) : (
                <HorizontaLDots className="size-6" />
              )}
            </h2>
            {renderMenuItems(navItems, "main")}
          </div>
          <div className="">
            <h2
              className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${!isExpanded && !isHovered
                ? "lg:justify-center"
                : "justify-start"
                }`}
            >
              {isExpanded || isHovered || isMobileOpen ? (
                "Others"
              ) : (
                <HorizontaLDots />
              )}
            </h2>
            {renderMenuItems(othersItems, "others")}
          </div>
        </div>
      </nav>
      {isExpanded || isHovered || isMobileOpen ? <SidebarWidget /> : null}
    </div>
  </aside>
  );
};

export default AppSidebar;
