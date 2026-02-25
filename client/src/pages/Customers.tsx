import { useDashboardData } from "@/hooks/use-dashboard";
import { AppLayout } from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Info, RefreshCw, Mail, Phone, Calendar, User, Search, Filter, Download, CheckCircle2, Clock, Send } from "lucide-react";
import { useState } from "react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const getInitials = (name: string) => {
    const parts = name.split(' ').filter(Boolean);
    if (parts.length === 0) return '??';
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getAvatarColor = (name: string) => {
    const colors = [
        'bg-blue-500', 'bg-indigo-500', 'bg-violet-500',
        'bg-emerald-500', 'bg-rose-500', 'bg-amber-500',
        'bg-cyan-500', 'bg-teal-500'
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
};

export default function Customers() {
    const { data, isLoading, isError, error } = useDashboardData();
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    if (isError) {
        return (
            <AppLayout>
                <div className="p-8 lg:p-12 max-w-[1600px] mx-auto h-[80vh] flex flex-col items-center justify-center text-center">
                    <div className="bg-destructive/10 text-destructive p-4 rounded-full mb-4">
                        <Info className="w-8 h-8" />
                    </div>
                    <h2 className="text-2xl font-black text-foreground mb-2">Connection Timeout</h2>
                    <p className="text-muted-foreground max-w-md">
                        We're having trouble connecting to the database.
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

    const filteredCustomers = data.bookings.filter(b => {
        const matchesSearch = b.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            b.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            b.contact_number?.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesStatus = statusFilter === "All" || b.status?.toLowerCase().includes(statusFilter.toLowerCase());

        return matchesSearch && matchesStatus;
    });

    const handleDownload = () => {
        const headers = ["Customer Name", "Email", "Phone", "Hotel/Venue", "Booking Type", "Revenue", "Status"];
        const rows = filteredCustomers.map(c => [
            c.customer_name,
            c.email || "N/A",
            c.contact_number || "N/A",
            c.hotel_name || c.room_or_hall_preference || "N/A",
            c.booking_type || "N/A",
            c.estimated_price || "0",
            c.status || "Active"
        ]);

        const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `customers_export_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <AppLayout>
            <div className="p-4 lg:p-8 max-w-[1600px] mx-auto space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-foreground tracking-tight">Customer Directory</h1>
                        <p className="text-muted-foreground text-sm font-medium uppercase tracking-widest mt-1">Manage and track all customer interactions</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search customers..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 pr-4 py-2.5 bg-card border border-border/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 w-full md:w-64 transition-all"
                            />
                        </div>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className={`p-2.5 border border-border/10 rounded-xl hover:bg-muted transition-colors flex items-center gap-2 ${statusFilter !== "All" ? "bg-primary/10 text-primary border-primary/20" : "bg-card text-foreground"}`}>
                                    <Filter className="w-4 h-4" />
                                    {statusFilter !== "All" && <span className="text-xs font-black uppercase tracking-widest">{statusFilter}</span>}
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48 rounded-2xl p-2 border-border/10 shadow-2xl">
                                <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-2 py-1.5">Filter by Status</DropdownMenuLabel>
                                <DropdownMenuSeparator className="bg-border/5" />
                                <DropdownMenuItem onClick={() => setStatusFilter("All")} className="rounded-xl flex items-center gap-3 px-3 py-2.5 cursor-pointer font-bold text-sm">
                                    <div className="w-1.5 h-1.5 rounded-full bg-foreground/20" />
                                    All Customers
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setStatusFilter("Approved")} className="rounded-xl flex items-center gap-3 px-3 py-2.5 cursor-pointer font-bold text-sm text-green-600 hover:text-green-700">
                                    <CheckCircle2 className="w-4 h-4" />
                                    Approved
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setStatusFilter("Pending")} className="rounded-xl flex items-center gap-3 px-3 py-2.5 cursor-pointer font-bold text-sm text-amber-600 hover:text-amber-700">
                                    <Clock className="w-4 h-4" />
                                    Pending
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setStatusFilter("Sent")} className="rounded-xl flex items-center gap-3 px-3 py-2.5 cursor-pointer font-bold text-sm text-blue-600 hover:text-blue-700">
                                    <Send className="w-4 h-4" />
                                    Link Sent
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <button
                            onClick={handleDownload}
                            className="p-2.5 bg-primary text-white rounded-xl hover:scale-105 transition-all shadow-lg shadow-primary/20 flex items-center gap-2"
                            title="Download CSV"
                        >
                            <Download className="w-4 h-4" />
                            <span className="hidden sm:inline text-xs font-black uppercase tracking-widest">Export</span>
                        </button>
                    </div>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-card border border-border/10 rounded-[2rem] overflow-hidden shadow-sm"
                >
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-muted/30 border-b border-border/5">
                                    <th className="px-6 py-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Customer</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Contact Information</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Latest Booking</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-right">Revenue</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/5">
                                {filteredCustomers.map((customer, idx) => (
                                    <tr key={idx} className="hover:bg-muted/20 transition-colors group">
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white text-xs font-black border border-white/20 shadow-sm ${getAvatarColor(customer.customer_name)}`}>
                                                    {getInitials(customer.customer_name)}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-foreground text-sm group-hover:text-primary transition-colors">{customer.customer_name}</span>
                                                    <span className="text-[10px] text-muted-foreground font-medium">{customer.hotel_name || customer.room_or_hall_preference || 'No Hotel Assigned'}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                                                    <Mail className="w-3 h-3" />
                                                    {customer.email || 'N/A'}
                                                </div>
                                                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                                                    <Phone className="w-3 h-3" />
                                                    {customer.contact_number || 'N/A'}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex flex-col">
                                                <span className="text-[11px] font-black text-foreground uppercase tracking-tight">
                                                    {customer.hotel_name || customer.room_or_hall_preference || 'Individual Booking'}
                                                </span>
                                                <span className="text-[10px] text-muted-foreground font-medium mt-0.5">{customer.booking_type || 'General'}</span>
                                                <div className="flex items-center gap-1.5 mt-2 text-[10px] text-primary font-bold">
                                                    <Calendar className="w-3 h-3" />
                                                    {customer.booking_type?.toLowerCase().includes('banquet') && (!customer.check_in_date || customer.check_in_date === "N/A")
                                                        ? "Single Day Event"
                                                        : (customer.check_in_date || customer.event_date || 'No Date')}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-right">
                                            <span className="font-display font-black text-sm text-foreground">
                                                {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(customer.estimated_price) || 0)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex justify-center">
                                                <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-lg ${customer.status?.includes('Approved') ? 'bg-green-500/10 text-green-600' :
                                                    customer.status?.includes('Pending') ? 'bg-amber-500/10 text-amber-600' :
                                                        'bg-blue-500/10 text-blue-600'
                                                    }`}>
                                                    {customer.status || 'Active'}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredCustomers.length === 0 && (
                            <div className="p-12 text-center">
                                <User className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                                <h3 className="text-lg font-bold text-foreground">No customers found</h3>
                                <p className="text-sm text-muted-foreground">Try adjusting your search criteria</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </AppLayout>
    );
}
