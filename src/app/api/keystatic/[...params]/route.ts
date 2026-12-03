import { makeRouteHandler } from "@keystatic/next/route-handler";
import config from "../../../../../keystatic.config";
import { isKeystaticEnabled } from "@/lib/keystatic-enabled";

// Keystatic's API (reads and writes files in local mode). Development only (also blocked by src/proxy.ts).
const handler = makeRouteHandler({ config });
const notFound = () => new Response(null, { status: 404 });

export const GET = isKeystaticEnabled() ? handler.GET : notFound;
export const POST = isKeystaticEnabled() ? handler.POST : notFound;
