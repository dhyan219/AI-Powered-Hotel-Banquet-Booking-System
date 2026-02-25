import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { StatusChange } from "@shared/schema";
import { CheckCircle, Clock, XCircle, LogIn, X } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface NotificationContextType {
  history: StatusChange[];
  unreadCount: number;
  markAllAsRead: () => void;
  pushStatusChanges: (changes: StatusChange[]) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const getStatusIcon = (status: string) => {
  const s = status.toLowerCase();
  if (s.includes("approve")) return <CheckCircle className="w-5 h-5 text-green-500" />;
  if (s.includes("cancel")) return <XCircle className="w-5 h-5 text-red-500" />;
  if (s.includes("check")) return <LogIn className="w-5 h-5 text-blue-500" />;
  return <Clock className="w-5 h-5 text-yellow-500" />;
};

export const NotificationProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [history, setHistory] = useState<StatusChange[]>([]);
  const [activeToasts, setActiveToasts] = useState<(StatusChange & { id: string })[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const initialLoadDone = useRef(false);
  const lastCount = useRef(0);

  const pushStatusChanges = useCallback((statusChanges: StatusChange[]) => {
    if (!statusChanges || statusChanges.length === 0) return;

    setHistory(prev => {
      // Merge unique changes
      const existingKeys = new Set(prev.map(p => `${p.customer_name}-${p.time}`));
      const newUnique = statusChanges.filter(s => !existingKeys.has(`${s.customer_name}-${s.time}`));

      if (newUnique.length === 0) return prev;

      const combined = [...newUnique, ...prev];
      // Sort and slice
      return combined
        .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
        .slice(0, 50);
    });

    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
    }
  }, []);

  // Set up Supabase Realtime Subscription
  useEffect(() => {
    const channel = supabase
      .channel('bookings-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings'
        },
        (payload: any) => {
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const newBooking = payload.new;

            // For updates, we usually want to know if status changed. 
            // If payload.old is empty (default), we'll notify on any update to ensure visibility.
            const isStatusChange = payload.eventType === 'INSERT' ||
              !payload.old ||
              payload.old.status !== newBooking.status;

            if (isStatusChange) {
              const notification: StatusChange = {
                customer_name: newBooking.customer_name,
                previousStatus: payload.eventType === 'INSERT' ? "New Lead" : (payload.old?.status || "Updated"),
                newStatus: newBooking.status,
                time: new Date().toISOString()
              };

              setHistory(prev => [notification, ...prev].slice(0, 50));
              setUnreadCount(prev => prev + 1);

              const toastId = Math.random().toString(36).substr(2, 9);
              setActiveToasts(prev => [{ ...notification, id: toastId }, ...prev].slice(0, 3));
              setTimeout(() => removeToast(toastId), 5000);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const markAllAsRead = () => {
    setUnreadCount(0);
    setHistory([]);
  };
  const removeToast = (id: string) => setActiveToasts(prev => prev.filter(t => t.id !== id));

  return (
    <NotificationContext.Provider value={{ history, unreadCount, markAllAsRead, pushStatusChanges }}>
      {children}

      <div className="fixed top-6 right-6 z-[100] flex flex-col gap-3 w-full max-w-[380px] pointer-events-none">
        <AnimatePresence mode="popLayout">
          {activeToasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, x: 100, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.95 }}
              className="pointer-events-auto bg-card/95 backdrop-blur-md border border-primary/20 shadow-2xl rounded-2xl p-4 flex items-start gap-4"
            >
              <div className="mt-1 bg-primary/10 p-2 rounded-xl">
                {getStatusIcon(toast.newStatus)}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-sm text-foreground">Status Updated</p>
                <p className="text-sm text-muted-foreground mt-0.5">
                  <span className="font-medium text-foreground">{toast.customer_name}</span> changed from
                  <span className="line-through mx-1">{toast.previousStatus}</span> to
                  <span className="font-medium text-primary ml-1">{toast.newStatus}</span>
                </p>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-muted-foreground hover:text-foreground transition-colors p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error("useNotifications must be used within NotificationProvider");
  return context;
};
