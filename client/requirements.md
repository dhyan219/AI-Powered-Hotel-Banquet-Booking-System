## Packages
axios | For making direct HTTP requests to the webhook URL
framer-motion | For beautiful layout animations and the custom real-time notification toasts
recharts | For the analytics dashboard charts
date-fns | For formatting dates in the table and charts

## Notes
- The application relies heavily on `import.meta.env.VITE_N8N_DASHBOARD_WEBHOOK`
- Assuming `@shared/schema` exports `dashboardDataSchema`, `DashboardData`, `Booking`, and `StatusChange`.
- Webhook is polled every 30 seconds for live data.
- React Query manages the data fetching and caching.
