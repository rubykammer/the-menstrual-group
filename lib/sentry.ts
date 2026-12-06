import type { init } from "@sentry/nextjs";

type DataCollection = NonNullable<Parameters<typeof init>[0]>["dataCollection"];

/**
 * What Sentry may send with an error. This is a health site, so by default
 * nothing about the visitor or the request goes along: no user, cookies,
 * headers, bodies, query strings, database values, local variables or AI
 * prompts and replies. Stack traces, URL paths and error messages still do.
 */
export const sentryDataCollection: DataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
  urlQueryParams: false,
  databaseQueryData: false,
  stackFrameVariables: false,
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  graphQL: { document: false, variables: false },
  queues: false,
};
