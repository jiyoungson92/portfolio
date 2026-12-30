// Small inline icons shared by components (not a component of their own). They draw with currentColor,
// are sized by size.icon.md, and are always decorative: the control that holds one carries the label.
import type { ReactNode, SVGAttributes } from "react";
import { cx } from "./cx";

type IconProps = Omit<SVGAttributes<SVGSVGElement>, "children">;

function Icon({ className, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cx("inline-block flex-none size-size-icon-md", className)}
      {...rest}
    >
      {children}
    </svg>
  );
}

/** Close (×). */
export function CloseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M5 5l10 10M15 5L5 15" />
    </Icon>
  );
}

/** Menu (three lines). */
export function MenuIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 6h12M4 10h12M4 14h12" />
    </Icon>
  );
}

/** Send (paper plane arrow). */
export function SendIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 10h11M10 5l5 5-5 5" />
    </Icon>
  );
}

/** Arrow right: "go to this page", e.g. a whole card or row that links to a case. */
export function ArrowRightIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 10h12M11 5l5 5-5 5" />
    </Icon>
  );
}

/** Arrow down: "it goes below", e.g. a hero word whose question goes into the Ask field under the headline. */
export function ArrowDownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M10 4v12M5 11l5 5 5-5" />
    </Icon>
  );
}

/** Chat bubble. */
export function ChatIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 4.5h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H9l-4 3v-3H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z" />
    </Icon>
  );
}

/** Pause (two bars): the pause state of a media toggle. */
export function PauseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7 5v10M13 5v10" />
    </Icon>
  );
}

/** Play (a triangle pointing right): the play state of a media toggle. */
export function PlayIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7 5l8 5-8 5z" />
    </Icon>
  );
}
