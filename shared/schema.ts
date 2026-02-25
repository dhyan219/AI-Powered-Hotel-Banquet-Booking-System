import { z } from "zod";

export const kpiSchema = z.object({
  totalBookings: z.number(),
  totalRevenue: z.number(),
  activeBookings: z.number(),
  cancelledBookings: z.number(),
  occupancyRate: z.number(),
  upcomingEvents: z.number(),
  availableRooms: z.number(),
  totalCheckIns: z.number(),
  totalCheckOuts: z.number(),
});

export const bookingSchema = z.object({
  customer_name: z.string(),
  contact_number: z.string().optional(),
  email: z.string().optional(),
  booking_type: z.string(),
  event_type: z.string().optional(),
  check_in_date: z.string().optional(),
  check_out_date: z.string().optional(),
  event_date: z.string().optional(),
  guest_count: z.number().optional(),
  room_or_hall_preference: z.string().optional(),
  budget_range: z.string().optional(),
  selected_add_ons: z.string().optional(),
  estimated_price: z.number().optional(),
  language_detected: z.string().optional(),
  status: z.string(),
  hotel_id: z.string().optional(),
  hotel_name: z.string().optional(),
  tour_link: z.string().optional(),
  availability: z.string().optional(),
  pricing: z.string().optional(),
});

export const revenueTrendSchema = z.object({
  month: z.string(),
  revenue: z.number(),
});

export const statusChangeSchema = z.object({
  customer_name: z.string(),
  previousStatus: z.string(),
  newStatus: z.string(),
  time: z.string(),
});

export const tourSchema = z.object({
  hotel_name: z.string().optional(),
  tour_link: z.string().optional(),
  availability: z.string().optional(),
  pricing: z.string().optional(),
  capacity: z.union([z.number(), z.string()]).optional(),
});

export const dashboardDataSchema = z.object({
  kpis: kpiSchema,
  bookings: z.array(bookingSchema),
  availableTours: z.array(tourSchema).optional(),
  revenueTrend: z.array(revenueTrendSchema),
  platformDistribution: z.array(z.any()).optional(),
  statusChanges: z.array(statusChangeSchema).optional(),
  conversionRate: z.number().optional(),
  dailyRevenue: z.array(z.object({
    day: z.string(),
    revenue: z.number(),
  })).optional(),
  guestMetrics: z.object({
    avgGuests: z.number(),
    maxGuests: z.number(),
    totalExpectedGuests: z.number()
  }).optional(),
});

export type DashboardData = z.infer<typeof dashboardDataSchema>;
export type Tour = z.infer<typeof tourSchema>;
export type Booking = z.infer<typeof bookingSchema>;
export type StatusChange = z.infer<typeof statusChangeSchema>;
