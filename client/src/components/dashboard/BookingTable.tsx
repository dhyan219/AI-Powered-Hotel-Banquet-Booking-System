import React, { useState } from "react";
import { DashboardData } from "@shared/schema";
import { Search, Filter, Calendar as CalendarIcon } from "lucide-react";

export const BookingTable: React.FC<{ bookings: DashboardData['bookings'] }> = ({ bookings }) => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredBookings = bookings.filter(b =>
    b.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.booking_type?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    let classes = "bg-gray-100 text-gray-700 border-gray-200";

    if (s.includes("approve")) classes = "bg-green-50 text-green-700 border-green-200";
    else if (s.includes("cancel")) classes = "bg-red-50 text-red-700 border-red-200";
    else if (s.includes("check")) classes = "bg-blue-50 text-blue-700 border-blue-200";
    else if (s.includes("pend")) classes = "bg-yellow-50 text-yellow-700 border-yellow-200";

    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${classes}`}>
        {status}
      </span>
    );
  };

  const formatDate = (dateString?: string) => {
    if (!dateString || dateString === "N/A") return "N/A";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      return date.toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const formatPrice = (price?: number | string) => {
    if (!price || price === "N/A" || price === "Quote Required") return price || "-";
    const numericPrice = typeof price === 'number' ? price : parseFloat(price as string);
    if (isNaN(numericPrice)) return price;
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(numericPrice);
  };

  return (
    <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-border/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-lg text-foreground">Recent Bookings</h3>
          <p className="text-xs text-muted-foreground">Manage and track guest reservations</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-1.5 bg-background border border-border rounded-lg text-xs focus:outline-none focus:border-primary transition-colors w-full sm:w-48"
            />
          </div>
          <button className="p-1.5 border border-border rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" />
            <span className="text-xs hidden sm:inline">Filter</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto flex-1">
        <table className="w-full text-xs text-left">
          <thead className="text-[10px] text-muted-foreground uppercase bg-muted/30 sticky top-0 z-10 backdrop-blur-md">
            <tr>
              <th className="px-4 py-3 font-semibold">ID / Customer</th>
              <th className="px-4 py-3 font-semibold">Type & Pref</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Guests</th>
              <th className="px-4 py-3 font-semibold">Est. Price</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {filteredBookings.length > 0 ? (
              filteredBookings.map((booking, idx) => (
                <tr key={idx} className="hover:bg-muted/20 transition-colors group">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-[10px]">
                        {booking.customer_name?.charAt(0) || '#'}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground text-xs">{booking.customer_name}</p>
                        <p className="text-[10px] text-muted-foreground">#{1000 + idx}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{booking.booking_type}</p>
                    <p className="text-[10px] text-muted-foreground">{booking.room_or_hall_preference || 'Standard'}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 text-foreground">
                      <CalendarIcon className="w-3.5 h-3.5 text-muted-foreground" />
                      {formatDate(booking.check_in_date || booking.event_date)}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-foreground font-medium">
                    {booking.guest_count || '-'}
                  </td>
                  <td className="px-4 py-3 text-foreground font-medium">
                    {formatPrice(booking.estimated_price)}
                  </td>
                  <td className="px-4 py-3">
                    {getStatusBadge(booking.status)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                  No bookings found matching your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
