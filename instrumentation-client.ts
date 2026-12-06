import * as Sentry from "@sentry/nextjs";
import { sentryDataCollection } from "@/lib/sentry";

// Browser error reporting. With no DSN set, Sentry stays off.
// No Session Replay: pages here can show health details we shouldn't record.
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  dataCollection: sentryDataCollection,
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
