import React, { useState } from "react";
import { Link } from "wouter";
import { DashboardData } from "@shared/schema";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell, AreaChart, Area, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  PieChart, Pie, Legend
} from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Info, X, User, Mail, Phone, MapPin, Calendar, CreditCard, Warehouse, MousePointer2, TrendingUp, Target, BarChart3, Users, Hotel, LogIn, LogOut, Clock, Search } from "lucide-react";
import { format, parseISO, isValid } from "date-fns";

const formatProfessionalDate = (dateStr?: string) => {
  if (!dateStr || dateStr === "N/A" || dateStr === "TBD" || dateStr === "Earlier") return dateStr || 'TBD';
  try {
    const date = parseISO(dateStr);
    if (!isValid(date)) return dateStr;
    return format(date, "dd MMM yyyy");
  } catch {
    return dateStr;
  }
};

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

export const RevenueStat: React.FC<{ data: DashboardData['dailyRevenue'], total: number }> = ({ data = [], total }) => {
  return (
    <div className="bg-card rounded-[1.5rem] p-5 border border-border/10 shadow-sm h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-black text-lg text-foreground">Revenue Stat</h3>
        <button className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-muted/50 text-xs font-bold text-foreground hover:bg-muted transition-colors">
          Weekly <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="mb-4">
        <div className="flex items-baseline gap-3">
          <h2 className="text-2xl font-black text-foreground tracking-tight">₹{total.toLocaleString()}</h2>
          <span className="text-primary font-bold text-[10px] flex items-center gap-1">
            <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 24 24"><path d="M13 20h-2V8l-5.5 5.5-1.42-1.42L12 4.16l7.92 7.92-1.42 1.42L13 8v12z" /></svg>
            Live
          </span>
        </div>
      </div>

      <div className="flex-1 min-h-[180px] w-full mt-auto">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border)/0.5)" />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontWeight: 500 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontWeight: 500 }}
              tickFormatter={(v) => `₹${v / 1000}k`}
            />
            <Tooltip
              cursor={{ fill: 'transparent' }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-foreground text-background px-3 py-1.5 rounded-lg shadow-xl text-[10px] font-bold flex items-center gap-2">
                      Revenue: ₹{(payload[0].value as number)?.toLocaleString() ?? '0'}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="revenue" radius={[4, 4, 4, 4]} barSize={28}>
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.revenue > 0 ? "hsl(var(--primary))" : "hsl(var(--muted))"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const BookingDistribution: React.FC<{ bookings: DashboardData['bookings'] }> = ({ bookings = [] }) => {
  // Defensive Number Conversion for calculations
  const parseNum = (val: any) => {
    if (typeof val === 'number') return val;
    if (typeof val === 'string') {
      const parsed = parseFloat(val.replace(/,/g, ''));
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  };

  // 1. Calculate AOV (Average Order Value)
  const totalRev = bookings.reduce((sum, b) => sum + parseNum(b.estimated_price), 0);
  const aov = bookings.length > 0 ? Math.round(totalRev / bookings.length) : 0;

  // 2. Calculate Total Guests (Operational Load)
  const totalGuests = bookings.reduce((sum, b) => sum + parseNum(b.guest_count), 0);

  // 3. Status Pipeline Ratio (Approved vs Pending)
  const approved = bookings.filter(b =>
    b.status && (b.status.includes('Approved') || b.status.includes('Checked-In'))
  ).length;
  const approvedPercent = bookings.length > 0 ? (approved / bookings.length) * 100 : 0;

  // 4. Source Split - simplified to only banquet metrics
  const banquetCount = bookings.filter(b =>
    b.booking_type?.toLowerCase().includes('banquet') ||
    b.booking_type?.toLowerCase().includes('both') ||
    b.booking_type === 'hall'
  ).length;

  // 5. Total counts of Check-In and Check-Out dates
  const checkIns = bookings.filter(b => b.check_in_date && b.check_in_date !== "N/A").length;
  const checkOuts = bookings.filter(b => b.check_out_date && b.check_out_date !== "N/A").length;

  return (
    <div className="bg-card rounded-[1.2rem] p-3 border border-border/10 shadow-sm flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display font-black text-base text-foreground">Total Bookings</h3>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1 flex items-center justify-center">
          <h2 className="text-7xl font-black text-foreground tracking-tight leading-none">{bookings.length}</h2>
        </div>

        <div className="flex flex-col gap-1.5 flex-shrink-0 w-[160px]">
          <div className="p-2.5 rounded-xl bg-muted/5 border border-border/5 flex items-center justify-between group hover:bg-primary/5 transition-colors">
            <div className="flex flex-col">
              <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-tighter mb-0.5">Avg Deal</p>
              <p className="text-sm font-black text-foreground group-hover:text-primary transition-colors font-display">
                ₹{Math.round(aov / 1000)}k
              </p>
            </div>
            <CreditCard className="w-4 h-4 text-primary opacity-30 group-hover:opacity-100 transition-opacity" />
          </div>

          <div className="p-2.5 rounded-xl bg-muted/5 border border-border/5 flex items-center justify-between group hover:bg-primary/5 transition-colors">
            <div className="flex flex-col">
              <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-tighter mb-0.5">Guests</p>
              <p className="text-sm font-black text-foreground group-hover:text-primary transition-colors font-display">
                {totalGuests}
              </p>
            </div>
            <User className="w-4 h-4 text-primary opacity-30 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>
      </div>
    </div>
  );
};

export const RecentActivities: React.FC<{ bookings: DashboardData['bookings'] }> = ({ bookings = [] }) => {
  const [selectedBooking, setSelectedBooking] = useState<any>(null);

  const activities = (bookings || []).map(b => {
    let dateDesc = "No Date Set";
    if (b.check_in_date && b.check_in_date !== "N/A" && b.check_out_date && b.check_out_date !== "N/A") {
      dateDesc = `In: ${formatProfessionalDate(b.check_in_date)} • Out: ${formatProfessionalDate(b.check_out_date)}`;
    } else if (b.check_in_date && b.check_in_date !== "N/A") {
      dateDesc = `In: ${formatProfessionalDate(b.check_in_date)}`;
    } else if (b.event_date && b.event_date !== "N/A") {
      dateDesc = formatProfessionalDate(b.event_date);
    }

    return {
      ...b,
      name: b.customer_name,
      desc: `${b.hotel_name || b.room_or_hall_preference || 'No Preference'} • ${dateDesc}`,
      time: (b as any).created_at ? new Date((b as any).created_at).toLocaleDateString([], { day: '2-digit', month: 'short' }) : "Recently",
      seed: b.customer_name
    };
  });

  return (
    <>
      <div className="bg-card rounded-[1.5rem] p-5 border border-border/10 shadow-sm flex flex-col h-full min-h-[460px]">
        <div className="flex items-center justify-between mb-4 flex-shrink-0">
          <div className="flex flex-col">
            <h3 className="font-display font-black text-lg text-foreground">Customer Engagement</h3>
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Historical Activity Log</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[10px] font-bold text-foreground uppercase tracking-widest">{activities.length} entries</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3" style={{ maxHeight: '380px' }}>
          {activities.length > 0 ? activities.map((item, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-muted/50 transition-all cursor-pointer border border-transparent hover:border-border/5 group"
              onClick={() => setSelectedBooking(item)}
            >
              <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-white text-[12px] font-black border border-white/20 shadow-sm transition-transform duration-300 group-hover:scale-105 ${getAvatarColor(item.name)}`}>
                {getInitials(item.name)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-bold text-foreground text-sm group-hover:text-primary transition-colors truncate">{item.name}</h4>
                  <p className="text-[8px] font-black text-muted-foreground uppercase">{item.time}</p>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-[11px] text-muted-foreground truncate font-medium">{item.desc}</p>
                  <span className={`text-[7px] font-black uppercase px-1.5 py-0.5 rounded-md ${item.status.includes('Approved') ? 'bg-green-500/10 text-green-600' :
                    item.status.includes('Pending') ? 'bg-amber-500/10 text-amber-600' :
                      'bg-blue-500/10 text-blue-600'
                    }`}>
                    {item.status.split(' ')[0]}
                  </span>
                </div>
              </div>
            </div>
          )) : (
            <div className="h-full flex flex-col items-center justify-center opacity-20 py-10">
              <User className="w-12 h-12 mb-2" />
              <p className="text-sm font-bold">No engagement logs</p>
            </div>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-border/5 flex-shrink-0">
          <Link href="/customers">
            <button className="w-full py-3 bg-muted/30 hover:bg-primary/10 text-foreground font-black text-xs uppercase tracking-widest rounded-xl transition-all border border-border/5 hover:border-primary/20 hover:text-primary flex items-center justify-center gap-2 group">
              For More Details
              <ChevronDown className="w-3 h-3 -rotate-90 group-hover:translate-x-1 transition-transform" />
            </button>
          </Link>
        </div>
      </div>

      <AnimatePresence>
        {selectedBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedBooking(null)}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-card border border-border/10 rounded-[2rem] shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-border/5 flex items-center justify-between bg-primary/5">
                <div className="flex items-center gap-4">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white text-xl font-black border border-white/20 shadow-sm ${getAvatarColor(selectedBooking.customer_name)}`}>
                    {getInitials(selectedBooking.customer_name)}
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-foreground">{selectedBooking.customer_name}</h2>
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${selectedBooking.status.includes('Approved') ? 'bg-green-500/10 text-green-600' : 'bg-amber-500/10 text-amber-600'
                      }`}>
                      {selectedBooking.status}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedBooking(null)}
                  className="p-2 rounded-xl hover:bg-muted text-muted-foreground transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center flex-shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Email Address</p>
                      <p className="text-sm font-bold text-foreground truncate" title={selectedBooking.email}>{selectedBooking.email || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center flex-shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Phone Number</p>
                      <p className="text-sm font-bold text-foreground">{selectedBooking.contact_number || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-lg bg-green-500/10 text-green-500 flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      {selectedBooking.booking_type?.toLowerCase().includes('room') ? (
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase">Check-In</p>
                            <p className="text-sm font-bold text-foreground">{formatProfessionalDate(selectedBooking.check_in_date)}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase">Check-Out</p>
                            <p className="text-sm font-bold text-foreground">{formatProfessionalDate(selectedBooking.check_out_date)}</p>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase">Event Date</p>
                          <p className="text-sm font-bold text-foreground">{formatProfessionalDate(selectedBooking.event_date || selectedBooking.check_in_date)}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Venue / Hotel</p>
                      <p className="text-sm font-bold text-foreground truncate" title={selectedBooking.hotel_name || 'VIP Banquet Hall'}>{selectedBooking.hotel_name || 'VIP Banquet Hall'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Preference</p>
                      <p className="text-sm font-bold text-foreground truncate" title={selectedBooking.room_or_hall_preference || 'Standard'}>{selectedBooking.room_or_hall_preference || 'Standard'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center flex-shrink-0">
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Budget</p>
                      <p className="text-sm font-black text-foreground">₹{selectedBooking.estimated_price?.toLocaleString() || 'Quote Req'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-muted/20 border-t border-border/5 text-center">
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Customer Insight Profile</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export const AvailableVenuesCarousel: React.FC<{ tours: DashboardData['availableTours'] }> = ({ tours = [] }) => {
  const [currentIndex, setCurrentIndex] = React.useState(0);

  // Mapping venue names to the user-provided high-res images
  const venueImages: Record<string, string> = {
    'Emarald Banquet': '/Emarald Banquet.jpeg',
    'M Hotel Singapore - Grand Banquet Suite': '/M Hotel Singapore - Grand Banquet.jpeg',
    'Peerless Hotel': '/Peerless Hotel.jpeg',
    'VIP Banquet Hall': '/Emarald Banquet.jpeg' // Fallback
  };

  React.useEffect(() => {
    if (tours.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % Math.min(tours.length, 3));
    }, 3000);
    return () => clearInterval(timer);
  }, [tours.length]);

  if (tours.length === 0) {
    return (
      <div className="bg-card rounded-[1.5rem] p-5 border border-border/10 shadow-sm flex flex-col items-center justify-center min-h-[220px] opacity-50">
        <Hotel className="w-10 h-10 mb-2" />
        <p className="text-xs font-bold">No Venues Available</p>
      </div>
    );
  }

  const currentVenue = tours[currentIndex] || tours[0];
  const hotelName = currentVenue?.hotel_name || '';
  const imageSrc = (hotelName && venueImages[hotelName]) || '/Emarald Banquet.jpeg';

  return (
    <div className="bg-card rounded-[1.5rem] border border-border/10 shadow-sm relative overflow-hidden group h-[280px]">
      {/* Background Image with Cross-fade */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          <img
            src={imageSrc}
            alt={currentVenue.hotel_name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Header Badge */}
      <div className="absolute top-4 left-4 z-10 flex items-center justify-between w-[calc(100%-32px)]">
        <h3 className="font-display font-black text-xs text-foreground uppercase tracking-widest drop-shadow-md">Available Venues</h3>
        <div className="px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-[8px] font-black uppercase tracking-wider shadow-lg">Active Deals</div>
      </div>

      {/* Glass-morphic Info Card */}
      <div className="absolute bottom-4 left-4 right-4 z-10">
        <motion.div
          key={`info-${currentIndex}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-background/40 backdrop-blur-xl border border-foreground/10 rounded-2xl p-4 shadow-2xl"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h4 className="text-sm font-black text-foreground truncate drop-shadow-sm flex items-center gap-2">
                {currentVenue.hotel_name}
              </h4>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-[8px] text-foreground/50 font-black uppercase mb-0.5 text-right">Starting At</p>
              <p className="text-sm font-black text-foreground">₹{currentVenue.pricing || 'Req'}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Progress Indicators */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex gap-1.5">
        {tours.slice(0, 3).map((_, idx) => (
          <div
            key={idx}
            className={`h-1 rounded-full transition-all duration-500 ${idx === currentIndex ? 'w-4 bg-primary' : 'w-1 bg-foreground/20'
              }`}
          />
        ))}
      </div>
    </div>
  );
};

export const AvailableVenuesList: React.FC<{ tours: DashboardData['availableTours'] }> = ({ tours = [] }) => {
  return (
    <div className="bg-card rounded-[1.5rem] p-5 border border-border/10 shadow-sm flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-black text-xs text-muted-foreground uppercase tracking-widest">Venue Directory</h3>
        <span className="text-[10px] font-black text-primary uppercase">{tours.length} Total</span>
      </div>

      <div className="space-y-1">
        {tours.map((tour, i) => (
          <div
            key={i}
            className="flex items-center justify-between p-3 rounded-2xl hover:bg-muted/50 transition-all border border-transparent hover:border-border/5 group"
          >
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-sm font-black text-foreground truncate group-hover:text-primary transition-colors">
                {tour.hotel_name}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-muted-foreground font-bold uppercase">
                  {tour.availability}
                </span>
                <span className="w-1 h-1 rounded-full bg-border" />
                <span className="text-[10px] text-primary font-bold uppercase tracking-tighter">Instant Avail.</span>
              </div>
            </div>
            <div className="text-right flex-shrink-0 ml-4">
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter leading-none mb-1">Starting</p>
              <p className="text-sm font-black text-foreground group-hover:scale-110 transition-transform origin-right">
                ₹{tour.pricing}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
export const SalesPipelineChart: React.FC<{ bookings: DashboardData['bookings'] }> = ({ bookings = [] }) => {
  const STAGES = [
    { label: "Pending", fullLabel: "Pending Sales Approval", key: "pending", color: "hsl(215, 80%, 60%)" },
    { label: "CRM", fullLabel: "Sent to CRM", key: "crm", color: "hsl(180, 70%, 45%)" },
    { label: "Review", fullLabel: "Under Review By Sales", key: "review", color: "hsl(250, 80%, 60%)" },
    { label: "Approved", fullLabel: "Approved By Sales", key: "approved", color: "hsl(280, 80%, 60%)" },
    { label: "E-Sign", fullLabel: "Sent for E-Sign", key: "sign", color: "#1783DF" }
  ];

  const stageData = STAGES.map(stage => ({
    ...stage,
    count: (bookings || []).filter(b => b.status.toLowerCase().includes(stage.key)).length
  }));

  const rejectedCount = (bookings || []).filter(b => b.status.toLowerCase().includes('reject')).length;
  const totalActive = stageData.reduce((sum, s) => sum + s.count, 0);

  return (
    <div className="bg-card rounded-[1.5rem] p-5 border border-border/10 shadow-sm flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <div className="flex flex-col">
          <h3 className="font-display font-black text-lg text-foreground">Booking Lifecycle Tracker</h3>
          <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
            {totalActive} Leads
          </p>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <span className="text-[8px] text-muted-foreground font-black uppercase tracking-widest">Leakage Rate</span>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black text-rose-500">{rejectedCount}</span>
              <span className="text-[9px] text-muted-foreground uppercase font-black">Rejected</span>
            </div>
          </div>
          <div className="h-6 w-px bg-border/10" />
          <div className="flex flex-col items-end">
            <span className="text-[8px] text-muted-foreground font-black uppercase tracking-widest">E-Sign Accuracy</span>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black text-primary">{totalActive > 0 ? Math.round((stageData[4].count / totalActive) * 100) : 0}%</span>
              <span className="text-[9px] text-muted-foreground uppercase font-black">Success</span>
            </div>
          </div>
        </div>
      </div>

      <div className="relative pt-2 pb-6 px-2">
        {/* Connection Line */}
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-muted/20 -translate-y-[200%] hidden lg:block" />

        <div className="grid grid-cols-5 gap-2 relative">
          {stageData.map((stage, i) => {
            const hasData = stage.count > 0;
            return (
              <div key={i} className="flex flex-col items-center gap-4 group">
                {/* Stage Indicator Node */}
                <div className="relative">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-lg border-2 ${hasData ? 'border-transparent text-white scale-110' : 'bg-muted/10 border-muted/20 text-muted-foreground grayscale'
                      }`}
                    style={{ backgroundColor: hasData ? stage.color : undefined }}
                  >
                    <span className="text-sm font-black italic">{stage.count}</span>
                    {hasData && (
                      <div className="absolute -inset-1 rounded-2xl bg-current opacity-20 animate-pulse" style={{ color: stage.color }} />
                    )}
                  </div>

                  {/* Pipeline Drop Arrow */}
                  {i < stageData.length - 1 && (
                    <div className="absolute top-1/2 -right-1/2 translate-x-1/2 -translate-y-1/2 text-muted/30 hidden lg:block">
                      <svg width="20" height="12" viewBox="0 0 20 12" fill="none">
                        <path d="M1 6H19M19 6L14 1M19 6L14 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  )}
                </div>

                <div className="text-center">
                  <p className={`text-[10px] font-black uppercase tracking-tighter transition-colors ${hasData ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {stage.label}
                  </p>
                </div>

                {/* Hover Details Card */}
                <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 scale-0 group-hover:scale-100 transition-transform bg-foreground text-background px-3 py-1.5 rounded-xl z-20 pointer-events-none whitespace-nowrap">
                  <p className="text-[9px] font-black uppercase">{stage.fullLabel}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
export const RevenueIntelligence: React.FC<{ bookings: DashboardData['bookings'] }> = ({ bookings = [] }) => {
  // Process monthly revenue vs guest volume
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const currentMonthIdx = new Date().getMonth();
  const displayMonths = months.slice(Math.max(0, currentMonthIdx - 5), currentMonthIdx + 1);

  const data = displayMonths.map(m => {
    const monthIndex = months.indexOf(m);
    const monthBookings = bookings.filter(b => {
      const date = (b as any).created_at ? new Date((b as any).created_at) : null;
      return date && date.getMonth() === monthIndex;
    });

    const revenue = monthBookings.reduce((sum, b) => {
      const val = b.estimated_price;
      const numericVal = typeof val === 'number' ? val : parseFloat((val as any)?.toString().replace(/,/g, '')) || 0;
      return sum + numericVal;
    }, 0);
    const guests = monthBookings.reduce((sum, b) => sum + (parseInt(b.guest_count as any) || 0), 0);

    return { month: m, revenue: revenue / 1000, guests }; // Revenue in 'k' for scale
  });

  return (
    <div className="bg-card rounded-[1.5rem] p-6 border border-border/10 shadow-sm flex flex-col min-h-[360px]">
      <div className="flex items-center justify-between mb-8">
        <div className="flex flex-col">
          <h3 className="font-display font-black text-xl text-foreground">Revenue Yield</h3>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-primary" />
            <span className="text-[10px] font-bold text-muted-foreground uppercase">Revenue</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]" />
            <span className="text-[10px] font-bold text-muted-foreground uppercase">Guests</span>
          </div>
        </div>
      </div>

      <div className="h-[240px] w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border)/0.3)" />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10, fontWeight: 700 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10, fontWeight: 500 }}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const m = payload[0].payload.month;
                  const monthBookings = bookings.filter(b => {
                    const date = (b as any).created_at ? new Date((b as any).created_at) : new Date();
                    return date.toLocaleString('default', { month: 'short' }) === m;
                  });

                  // Hotel breakdown
                  const hotels = Array.from(new Set(monthBookings.map(b => b.hotel_name || 'Unspecified')));
                  const breakdown = hotels.map(h => ({
                    name: h,
                    rev: monthBookings.filter(b => (b.hotel_name || 'Unspecified') === h)
                      .reduce((sum, b) => {
                        const val = b.estimated_price;
                        const numericVal = typeof val === 'number' ? val : parseFloat((val as any)?.toString().replace(/,/g, '')) || 0;
                        return sum + numericVal;
                      }, 0)
                  })).sort((a, b) => b.rev - a.rev).slice(0, 3);

                  return (
                    <div className="bg-foreground text-background p-4 rounded-2xl shadow-2xl border border-border/10 min-w-[180px]">
                      <p className="text-[10px] font-black uppercase mb-3 border-b border-background/10 pb-2 tracking-widest">{m} Performance</p>

                      <div className="space-y-3">
                        <div className="flex flex-col">
                          <span className="text-[8px] opacity-60 font-bold uppercase">Amount</span>
                          <span className="text-sm font-black text-primary">₹{Math.round(payload[0].value as number)}k</span>
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="hsl(var(--primary))"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorRev)"
            />
            <Area
              type="monotone"
              dataKey="guests"
              stroke="#f59e0b"
              strokeWidth={2}
              fill="transparent"
              strokeDasharray="5 5"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const VenuePreferenceRadar: React.FC<{ bookings: DashboardData['bookings'] }> = ({ bookings = [] }) => {
  // Aggregate data by event type or booking type
  const eventTypes = ["Wedding", "Corporate", "Party", "Meeting", "Exhibition"];
  const data = eventTypes.map(type => ({
    subject: type,
    A: bookings.filter(b => (b.event_type || '').toLowerCase().includes(type.toLowerCase())).length,
    fullMark: Math.max(...eventTypes.map(t => bookings.filter(b => (b.event_type || '').toLowerCase().includes(t.toLowerCase())).length), 5)
  }));

  return (
    <div className="bg-card rounded-[1.5rem] p-5 border border-border/10 shadow-sm flex flex-col min-h-[360px]">
      <div className="flex items-center justify-between mb-2">
        <div className="flex flex-col">
          <h3 className="font-display font-black text-lg text-foreground">Venue Pressures</h3>
          <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Demand Distribution</p>
        </div>
        <BarChart3 className="w-5 h-5 text-primary opacity-30" />
      </div>

      <div className="h-[280px] w-full flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
            <PolarGrid stroke="hsl(var(--border)/0.5)" />
            <PolarAngleAxis
              dataKey="subject"
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10, fontWeight: 700 }}
            />
            <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={false} axisLine={false} />
            <Radar
              name="Bookings"
              dataKey="A"
              stroke="hsl(var(--primary))"
              fill="hsl(var(--primary))"
              fillOpacity={0.5}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-foreground text-background px-3 py-1.5 rounded-xl text-[10px] font-black uppercase">
                      {payload[0].payload.subject}: {payload[0].value} Events
                    </div>
                  );
                }
                return null;
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const ProductMixIntelligence: React.FC<{ bookings: DashboardData['bookings'] }> = ({ bookings = [] }) => {
  const banquetBookings = bookings.filter(b =>
    b.booking_type?.toLowerCase().includes('banquet') ||
    b.booking_type?.toLowerCase().includes('both') ||
    b.booking_type === 'hall'
  );

  const roomBookings = bookings.filter(b =>
    b.booking_type?.toLowerCase().includes('room') &&
    !b.booking_type?.toLowerCase().includes('both')
  );

  const banquetRev = banquetBookings.reduce((sum, b) => {
    const val = b.estimated_price;
    return sum + (typeof val === 'number' ? val : parseFloat((val as any)?.toString().replace(/,/g, '')) || 0);
  }, 0);

  const roomRev = roomBookings.reduce((sum, b) => {
    const val = b.estimated_price;
    return sum + (typeof val === 'number' ? val : parseFloat((val as any)?.toString().replace(/,/g, '')) || 0);
  }, 0);

  const allData = [
    { name: 'Banquets', value: banquetRev, color: 'hsl(var(--primary))' },
    { name: 'Rooms', value: roomRev, color: 'hsl(208, 81%, 30%)' }
  ];

  const chartData = allData.filter(d => d.value > 0);
  const total = banquetRev + roomRev;

  return (
    <div className="bg-card rounded-[1.5rem] p-6 border border-border/10 shadow-sm flex flex-col h-full min-h-[360px]">
      <div className="flex items-center justify-between mb-6">
        <div className="flex flex-col">
          <h3 className="font-display font-black text-xl text-foreground">Service Split</h3>
        </div>
      </div>

      <div className="flex-1 w-full flex items-center justify-center relative">
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie
              data={chartData.length > 0 ? chartData : [{ name: 'Empty', value: 1, color: 'hsl(var(--muted)/0.2)' }]}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={chartData.length > 1 ? 8 : 0}
              dataKey="value"
              stroke="none"
            >
              {chartData.length > 0 ? (
                chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))
              ) : (
                <Cell fill="hsl(var(--muted)/0.2)" />
              )}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length && chartData.length > 0) {
                  return (
                    <div className="bg-foreground text-background px-3 py-2 rounded-xl border border-border/10 shadow-2xl overflow-hidden">
                      <p className="text-[10px] font-black uppercase tracking-tight text-background/60 mb-1">{payload[0].name}</p>
                      <p className="text-sm font-black text-background">₹{Math.round((payload[0].value as number) / 1000)}k</p>
                      <p className="text-[9px] font-bold opacity-70 mt-1 text-background">
                        {total > 0 ? Math.round(((payload[0].value as number) / total) * 100) : 0}% of Revenue
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Label */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
          <p className="text-[10px] text-muted-foreground font-black uppercase">Total</p>
          <p className="text-lg font-black text-foreground leading-none">₹{Math.round(total / 1000)}k</p>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {allData.map((item, i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-xs font-bold text-foreground">{item.name}</span>
            </div>
            <span className="text-xs font-black text-muted-foreground">{total > 0 ? Math.round((item.value / total) * 100) : 0}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const BookingTimeline: React.FC<{ bookings: DashboardData['bookings'] }> = ({ bookings }) => {
  const upcoming = React.useMemo(() => {
    return [...bookings]
      .filter(b => b.status !== 'Cancelled')
      .sort((a, b) => {
        const dateA = new Date(a.check_in_date || a.event_date || 0).getTime();
        const dateB = new Date(b.check_in_date || b.event_date || 0).getTime();
        return dateA - dateB;
      })
      .slice(0, 6);
  }, [bookings]);

  return (
    <div className="bg-card border border-border/10 rounded-[2rem] p-6 shadow-sm flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-black text-foreground">Timeline</h3>
        </div>
        <div className="p-2 bg-primary/10 rounded-xl">
          <Clock className="w-4 h-4 text-primary" />
        </div>
      </div>

      <div className="flex-1 relative">
        <div className="absolute left-[19px] top-2 bottom-2 w-px bg-border/20" />

        <div className="space-y-6 relative">
          {upcoming.map((item, idx) => {
            const rawDate = item.check_in_date || item.event_date;
            const date = (!rawDate || rawDate === "N/A") ? "Schedule To Be Confirmed" : rawDate;
            const isBanquet = item.booking_type?.toLowerCase().includes('banquet');

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="flex items-start gap-4 group"
              >
                <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center relative z-10 border-4 border-card shadow-sm ${idx === 0 ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
                  }`}>
                  {isBanquet ? <Hotel className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                <div className="flex-1 min-w-0 pt-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-black text-primary uppercase tracking-widest text-xs">{date}</span>
                    <span className="text-[9px] font-bold text-muted-foreground">{item.status}</span>
                  </div>
                  <h4 className="text-sm font-bold text-foreground truncate group-hover:text-primary transition-colors">
                    {item.customer_name}
                  </h4>
                  <p className="text-[11px] text-muted-foreground truncate font-medium">
                    {item.hotel_name || item.room_or_hall_preference} • {item.booking_type}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const BookingLedger: React.FC<{ bookings: DashboardData['bookings'] }> = ({ bookings }) => {
  const [query, setQuery] = React.useState("");

  const filtered = React.useMemo(() => {
    return bookings.filter(b =>
      b.customer_name.toLowerCase().includes(query.toLowerCase()) ||
      b.hotel_name?.toLowerCase().includes(query.toLowerCase()) ||
      b.status.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 8);
  }, [bookings, query]);

  return (
    <div className="bg-card border border-border/10 rounded-[2rem] overflow-hidden shadow-sm flex flex-col h-full">
      <div className="p-6 border-b border-border/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-black text-foreground">Transaction Logs</h3>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10 pr-4 py-2 bg-muted/30 border border-border/5 rounded-xl text-xs focus:ring-1 focus:ring-primary/20 outline-none w-full sm:w-48 transition-all"
          />
        </div>
      </div>

      <div className="flex-1 overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-muted/10">
              <th className="px-6 py-3 text-[9px] font-black text-muted-foreground uppercase tracking-widest">Customer</th>
              <th className="px-6 py-3 text-[9px] font-black text-muted-foreground uppercase tracking-widest">Property</th>
              <th className="px-6 py-3 text-[9px] font-black text-muted-foreground uppercase tracking-widest text-right">Value</th>
              <th className="px-6 py-3 text-[9px] font-black text-muted-foreground uppercase tracking-widest text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/5">
            {filtered.map((b, i) => (
              <tr key={i} className="hover:bg-muted/10 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-foreground truncate max-w-[120px]">{b.customer_name}</span>
                    <span className="text-[10px] text-muted-foreground">{b.booking_type}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-xs font-medium text-muted-foreground">
                  {b.hotel_name || b.room_or_hall_preference || 'N/A'}
                </td>
                <td className="px-6 py-4 text-right">
                  <span className="text-sm font-black text-foreground">
                    ₹{Math.round((b.estimated_price || 0) / 1000)}k
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-center">
                    <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-md ${b.status.includes('Approved') ? 'bg-green-500/10 text-green-600' :
                      b.status.includes('Pending') ? 'bg-amber-500/10 text-amber-600' :
                        'bg-blue-500/10 text-blue-600'
                      }`}>
                      {b.status.split(' ')[0]}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
