import { NextResponse } from "next/server";
import { isKeystaticEnabled } from "./lib/keystatic-enabled";

// Blocks the content editor outside development: /keystatic and its API answer 404 in production.
// The API route and the editor layout check the same flag again, in case this matcher ever changes.
export function proxy() {
  if (isKeystaticEnabled()) return NextResponse.next();
  return new NextResponse(null, { status: 404 });
}

export const config = {
  matcher: ["/keystatic", "/keystatic/:path*", "/api/keystatic/:path*"],
};
