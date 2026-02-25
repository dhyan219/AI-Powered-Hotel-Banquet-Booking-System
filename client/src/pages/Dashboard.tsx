import { useEffect, useState, useMemo } from "react";
import { useDashboardData } from "@/hooks/use-dashboard";
import { AppLayout } from "@/components/layout/AppLayout";
import { KPICards } from "@/components/dashboard/KPICards";
import {
  BookingDistribution,
  RecentActivities,
  AvailableVenuesCarousel,
  AvailableVenuesList,
  SalesPipelineChart,
  RevenueIntelligence,
  VenuePreferenceRadar,
  ProductMixIntelligence
} from "@/components/dashboard/DashboardWidgets";
import { useNotifications } from "@/context/NotificationContext";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Info, RefreshCw } from "lucide-react";

export default function Dashboard() {
  const { data, isLoading, isError, error } = useDashboardData();
  const { pushStatusChanges } = useNotifications();
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (data?.statusChanges) {
      pushStatusChanges(data.statusChanges);
    }
  }, [data?.statusChanges, pushStatusChanges]);

  const filteredData = useMemo(() => {
    if (!data) return null;
    if (!searchQuery.trim()) return data;

    const query = searchQuery.toLowerCase();

    const filteredBookings = (data.bookings || []).filter(b =>
      b.customer_name?.toLowerCase().includes(query) ||
      b.hotel_name?.toLowerCase().includes(query) ||
      b.status?.toLowerCase().includes(query)
    );

    const filteredTours = (data.availableTours || []).filter(t =>
      String(t.hotel_name || '').toLowerCase().includes(query) ||
      String(t.availability || '').toLowerCase().includes(query)
    );

    return {
      ...data,
      bookings: filteredBookings,
      availableTours: filteredTours
    };
  }, [data, searchQuery]);

  if (isError) {
    return (
      <AppLayout>
        <div className="p-8 lg:p-12 max-w-[1600px] mx-auto h-[80vh] flex flex-col items-center justify-center text-center">
          <div className="bg-destructive/10 text-destructive p-4 rounded-full mb-4">
            <Info className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-foreground mb-2">Connection Timeout</h2>
          <p className="text-muted-foreground max-w-md">
            We're having trouble connecting to the database. This could be due to a poor network connection or a firewall blocking the service.
          </p>
          <p className="text-xs text-muted-foreground/60 mt-4 uppercase font-bold tracking-widest">
            Error: {error?.message || "Unknown Network Error"}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-8 px-6 py-3 bg-primary text-primary-foreground font-black rounded-2xl hover:scale-105 transition-transform flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Retry Connection
          </button>
        </div>
      </AppLayout>
    );
  }

  if (isLoading || !data) {
    return (
      <AppLayout>
        <div className="p-8 lg:p-12 max-w-[1600px] mx-auto">
          <Skeleton className="h-[800px] w-full rounded-[3rem]" />
        </div>
      </AppLayout>
    );
  }

  const activeData = filteredData || data;

  return (
    <AppLayout onSearch={setSearchQuery}>
      <div className="p-4 lg:p-3 max-w-[1600px] mx-auto space-y-4">

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
        >
          {/* Left Column: Intelligence & Flow */}
          <div className="lg:col-span-7 space-y-4">
            <KPICards kpis={activeData.kpis} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <RevenueIntelligence bookings={activeData.bookings} />
              <ProductMixIntelligence bookings={activeData.bookings} />
            </div>
            <SalesPipelineChart bookings={activeData.bookings} />
            <RecentActivities bookings={activeData.bookings} />
          </div>

          {/* Right Column: Distribution & Support */}
          <div className="lg:col-span-5 space-y-4">
            <BookingDistribution bookings={activeData.bookings} />
            <VenuePreferenceRadar bookings={activeData.bookings} />
            <AvailableVenuesCarousel tours={activeData.availableTours} />
            <AvailableVenuesList tours={activeData.availableTours} />
          </div>
        </motion.div>
      </div>
    </AppLayout>
  );
}
