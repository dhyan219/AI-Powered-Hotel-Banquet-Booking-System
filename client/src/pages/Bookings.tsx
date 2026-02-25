import { useDashboardData } from "@/hooks/use-dashboard";
import { AppLayout } from "@/components/layout/AppLayout";
import {
    BookingDistribution,
    SalesPipelineChart,
    BookingTimeline,
    BookingLedger,
} from "@/components/dashboard/DashboardWidgets";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Info, RefreshCw } from "lucide-react";

export default function Bookings() {
    const { data, isLoading, isError, error } = useDashboardData();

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

    return (
        <AppLayout>
            <div className="p-4 lg:p-8 max-w-[1600px] mx-auto space-y-8">

                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start"
                >
                    <div className="space-y-8">
                        <BookingDistribution bookings={data.bookings} />
                    </div>
                    <div className="space-y-8">
                        <SalesPipelineChart bookings={data.bookings} />
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.2 }}
                    className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-8 items-stretch"
                >
                    <BookingTimeline bookings={data.bookings} />
                    <BookingLedger bookings={data.bookings} />
                </motion.div>
            </div>
        </AppLayout>
    );
}
