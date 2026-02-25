import React, { useState } from "react";
import { Bell, Search, CheckCircle, Clock, XCircle, Menu } from "lucide-react";
import { useNotifications } from "@/context/NotificationContext";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";

interface HeaderProps {
  onSearch?: (term: string) => void;
  onMenuClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onSearch, onMenuClick }) => {
  const { history, markAllAsRead, unreadCount } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const [location] = useLocation();

  const isBookingsPage = location === "/bookings";
  const isCustomersPage = location === "/customers";

  return (
    <header className="h-20 px-4 md:px-8 bg-background/80 backdrop-blur-md border-b border-border/10 flex items-center gap-4 sticky top-0 z-40">
      {/* Sidebar Toggle Trigger */}
      <button
        onClick={onMenuClick}
        className="p-2 hover:bg-muted rounded-xl transition-colors"
      >
        <Menu className="w-6 h-6 text-foreground" />
      </button>

      {/* Left: Greeting - Hidden on small mobile */}
      <div className="hidden sm:block flex-shrink-0">
        <h1 className="text-xl font-black text-foreground tracking-tight">
          {isBookingsPage ? "Booking Management" : isCustomersPage ? "Customer Management" : "Dashboard"}
        </h1>
      </div>

      {/* Center: Search Bar - Flex growth */}
      <div className="flex-1 max-w-md mx-auto">
        <div className="relative group">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            placeholder="Search bookings..."
            onChange={(e) => onSearch?.(e.target.value)}
            className="w-full bg-muted/40 border border-border/50 rounded-2xl py-2.5 pl-11 pr-4 text-xs focus:ring-2 focus:ring-primary/20 transition-all outline-none font-medium"
          />
        </div>
      </div>

      {/* Right: Icons */}
      <div className="flex items-center gap-3 ml-auto">
        {/* WhatsApp Direct Connect */}
        <a
          href="https://wa.me/15551669022" // Standard WhatsApp format
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-2.5 bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#25D366] border border-[#25D366]/20 rounded-xl transition-all group"
          title="Connect via WhatsApp"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-5 h-5 fill-current transition-transform group-hover:scale-110"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .018 5.396.015 12.03c0 2.12.553 4.189 1.606 6.06L0 24l6.117-1.605a11.82 11.82 0 005.925 1.585h.005c6.635 0 12.032-5.396 12.035-12.032a11.77 11.77 0 00-3.525-8.491" />
          </svg>
          <span className="text-[10px] font-black uppercase tracking-wider hidden md:block">For Bookings</span>
        </a>

        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className={`relative p-2.5 rounded-xl transition-all border ${showNotifications ? 'bg-primary/10 text-primary border-primary/20' : 'text-muted-foreground hover:bg-muted hover:text-foreground border-transparent hover:border-border/50'} group`}
        >
          <Bell className="w-5 h-5 group-hover:rotate-12 transition-transform" />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full border-2 border-background shadow-sm" />
          )}
        </button>
      </div>

      <AnimatePresence>
        {showNotifications && (
          <>
            <div
              className="fixed inset-0 z-50"
              onClick={() => setShowNotifications(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute top-16 right-6 w-80 bg-card border border-border rounded-2xl shadow-xl z-[60] overflow-hidden"
            >
              <div className="p-4 border-b border-border/50 flex items-center justify-between bg-muted/30">
                <h3 className="font-bold text-sm">Recent Updates</h3>
                <button
                  onClick={markAllAsRead}
                  className="text-[10px] font-bold text-primary hover:underline uppercase tracking-wider"
                >
                  Clear All
                </button>
              </div>
              <div className="max-h-[400px] overflow-y-auto p-2">
                {history.length > 0 ? (
                  history.map((change, idx) => (
                    <div key={idx} className="p-3 rounded-xl hover:bg-muted/50 transition-colors flex gap-3 border border-transparent hover:border-border/50 mb-1 last:mb-0">
                      <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center ${change.newStatus.includes('Approve') ? 'bg-green-100 text-green-600' :
                        change.newStatus.includes('Cancel') ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                        }`}>
                        {change.newStatus.includes('Approve') ? <CheckCircle className="w-4 h-4" /> :
                          change.newStatus.includes('Cancel') ? <XCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-foreground truncate">{change.customer_name}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          Status changed to <span className="font-bold text-foreground">{change.newStatus}</span>
                        </p>
                        <p className="text-[9px] text-muted-foreground mt-1 opacity-70">
                          {new Date(change.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center">
                    <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
                      <Bell className="w-6 h-6 text-muted-foreground opacity-20" />
                    </div>
                    <p className="text-xs text-muted-foreground">No recent activity</p>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};
