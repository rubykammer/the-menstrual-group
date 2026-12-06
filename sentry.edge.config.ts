import * as Sentry from "@sentry/nextjs";
import { sentryDataCollection } from "@/lib/sentry";

// Edge runtime (the proxy) error reporting. With no DSN set, Sentry stays off.
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  dataCollection: sentryDataCollection,
});
