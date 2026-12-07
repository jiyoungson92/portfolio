import { notFound } from "next/navigation";
import { isKeystaticEnabled } from "@/lib/keystatic-enabled";
import KeystaticApp from "./keystatic";

// Content editor at /keystatic. Development only (also blocked by src/proxy.ts).
export default function KeystaticLayout() {
  if (!isKeystaticEnabled()) notFound();
  return <KeystaticApp />;
}
