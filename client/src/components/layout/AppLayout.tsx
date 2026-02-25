import React from "react";
import { MainSidebar } from "./MainSidebar";
import { Header } from "./Header";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";

const AppLayoutContent: React.FC<{ children: React.ReactNode, onSearch?: (term: string) => void }> = ({ children, onSearch }) => {
  const { openMobile, setOpenMobile, toggleSidebar } = useSidebar();

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden relative">
      {/* Sidebar - Desktop */}
      <MainSidebar />

      {/* Sidebar - Mobile Overlay */}
      <AnimatePresence>
        {openMobile && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpenMobile(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[50] lg:hidden"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-72 bg-card z-[60] lg:hidden shadow-2xl"
            >
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between p-6 border-b border-border/10">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-black flex items-center justify-center">
                      <span className="text-white font-black text-xl italic">C</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setOpenMobile(false)}
                    className="p-2 hover:bg-muted rounded-xl transition-colors"
                  >
                    <X className="w-6 h-6 text-foreground" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <MainSidebar isMobile onNavItemClick={() => setOpenMobile(false)} />
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        <Header onSearch={onSearch} onMenuClick={toggleSidebar} />
        <main className="flex-1 overflow-y-auto overflow-x-hidden relative">
          {children}
        </main>
      </div>
    </div>
  );
};

export const AppLayout: React.FC<{ children: React.ReactNode, onSearch?: (term: string) => void }> = (props) => {
  return (
    <AppLayoutContent {...props} />
  );
};
