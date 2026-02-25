import React from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Hotel
} from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Bookings", href: "/bookings", icon: CalendarDays },
  { name: "Customers", href: "/customers", icon: Users },
];

export const MainSidebar: React.FC<{ isMobile?: boolean, onNavItemClick?: () => void }> = ({ isMobile, onNavItemClick }) => {
  const [location] = useLocation();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed" && !isMobile;

  return (
    <aside
      className={`bg-card border-r border-border/50 transition-all duration-300 ease-in-out flex flex-col
        ${isMobile ? "w-full h-full" : isCollapsed ? "w-20" : "w-64"} 
        ${!isMobile ? "h-screen hidden lg:flex sticky top-0" : "flex"}
      `}
    >
      {!isMobile && (
        <div className={`p-8 flex items-center transition-all duration-300 ${isCollapsed ? "px-6" : "px-8"}`}>
          <div className={`transition-all duration-300 min-h-[32px] flex items-center ${isCollapsed ? "justify-center w-full" : "gap-3"}`}>
            <Hotel className={`transition-all duration-300 ${isCollapsed ? "w-6 h-6 text-foreground" : "w-6 h-6 text-foreground"}`} />
            {!isCollapsed && (
              <h1 className="font-display font-black text-xl tracking-tight text-foreground whitespace-nowrap overflow-hidden">
                Booking Manager
              </h1>
            )}
          </div>
        </div>
      )}

      <nav className={`flex-1 px-4 py-2 space-y-2 overflow-y-auto custom-scrollbar ${isCollapsed ? "flex flex-col items-center" : ""}`}>
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.name} href={item.href} onClick={onNavItemClick}>
              <div
                className={`
                  flex items-center rounded-xl cursor-pointer transition-all duration-300 group relative
                  ${isCollapsed ? "justify-center w-12 h-12" : "gap-3 px-4 py-3"}
                  ${isActive
                    ? "bg-primary text-white font-semibold shadow-lg shadow-primary/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }
                `}
                title={isCollapsed ? item.name : ""}
              >
                <item.icon className={`w-5 h-5 flex-shrink-0 transition-transform duration-300 ${isActive ? "text-white" : "text-muted-foreground group-hover:text-foreground"} ${isCollapsed ? "group-hover:scale-110" : ""}`} />
                {!isCollapsed && (
                  <span className="font-bold whitespace-nowrap overflow-hidden transition-all duration-300">
                    {item.name}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};
