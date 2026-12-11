"use client";

import { useSyncExternalStore } from "react";
import { contactEmail } from "@/lib/contact-email";
import { textLink } from "./layout-classes";

const noSubscribe = () => () => {};

/**
 * The email link, built in the browser (docs/decisions.md → Contact email built at runtime).
 * The server and the prerendered HTML get nothing; without JavaScript only the LinkedIn link shows.
 */
export function ContactEmail({ className }: { className?: string }) {
  const email = useSyncExternalStore(noSubscribe, contactEmail, () => null);
  if (!email) return null;
  return (
    <a href={`mailto:${email}`} className={className ?? textLink}>
      {email}
    </a>
  );
}
