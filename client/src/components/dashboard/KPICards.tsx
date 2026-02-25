import React from "react";
import { DashboardData } from "@shared/schema";
import {
  Calendar,
  Warehouse,
  LogIn,
  LogOut
} from "lucide-react";

interface KPICardsProps {
  kpis: DashboardData['kpis'];
}

export const KPICards: React.FC<KPICardsProps> = ({ kpis }) => {
  const cards = [
    {
      title: "New Booking",
      value: kpis.totalBookings.toLocaleString(),
      icon: Calendar,
      color: "bg-blue-500",
      iconBg: "bg-blue-500/10 text-blue-500",
    },
    {
      title: "Availability",
      value: kpis.availableRooms.toLocaleString(),
      icon: Warehouse,
      color: "bg-yellow-500",
      iconBg: "bg-yellow-500/10 text-yellow-500",
    },
    {
      title: "Check In",
      value: kpis.totalCheckIns.toLocaleString(),
      icon: LogIn,
      color: "bg-green-500",
      iconBg: "bg-green-500/10 text-green-500",
    },
    {
      title: "Check Out",
      value: kpis.totalCheckOuts.toLocaleString(),
      icon: LogOut,
      color: "bg-red-500",
      iconBg: "bg-red-500/10 text-red-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card, index) => {
        return (
          <div
            key={index}
            className="bg-card rounded-[1.2rem] p-3 border border-border/10 shadow-sm flex flex-row items-center justify-between hover:shadow-md transition-all duration-300 group overflow-hidden relative min-h-[75px]"
          >
            <div className={`w-10 h-10 rounded-xl ${card.iconBg} flex items-center justify-center flex-shrink-0 relative z-10 shadow-sm border border-white/10`}>
              <card.icon className="w-5 h-5" />
            </div>

            <div className="flex-1 flex flex-col items-center justify-center relative z-10">
              <h2 className="text-3xl font-black text-foreground tracking-tight leading-none">{card.value}</h2>
              <p className="text-[10px] text-muted-foreground font-bold mt-2 uppercase tracking-widest">{card.title}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
