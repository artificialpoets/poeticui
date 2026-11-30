import React from "react";

import { Link } from "../core/link";
import { cx } from "../lib";
import {
  type TabIcon,
  UNDERLINE_RULE_CLASS,
  underlineIconVariants,
  underlineScrollerVariants,
  underlineTabVariants,
  type UnderlineTabSize,
} from "./underline-tab-styles";

export type TabNavItem = {
  href: string;
  label: React.ReactNode;
  /** The page this link opens is the one on screen. */
  current?: boolean;
  /** Icon component (e.g. a lucide icon), drawn before the label. */
  icon?: TabIcon;
  /** Drawn after the label — a count or a `Badge`. */
  badge?: React.ReactNode;
};

export interface TabNavProps extends Omit<
  React.ComponentPropsWithoutRef<"nav">,
  "children"
> {
  /** Names the navigation landmark, e.g. "Billing sections". */
  "aria-label": string;
  items: ReadonlyArray<TabNavItem>;
  /** `md` (default) is the Figma `Tabs / Underline`; `sm` is the compact strip. */
  size?: UnderlineTabSize;
  /** Content at the right end of the strip, e.g. the viewer's role. */
  trailing?: React.ReactNode;
}

/**
 * TabNav — underlined links between the pages of one section.
 *
 * Looks like `Tabs variant="underline"`, but each tab is a link to its own
 * route, so it is a `<nav>` landmark with `aria-current="page"` on the current
 * link, not a `tablist`. Every link is its own Tab stop and Enter follows it,
 * as for any navigation (WAI-ARIA advises against tab roles for page
 * navigation). For tabs that switch a panel on the same page, use
 * `<Tabs variant="underline">`, which keeps arrow-key navigation.
 *
 * The links scroll sideways when they do not fit; `trailing` stays in view.
 *
 * @example
 * <TabNav
 *   aria-label="FinOps views"
 *   items={[
 *     { href: "/finops", label: "Overview", current: true },
 *     { href: "/finops/spend", label: "Spend" },
 *   ]}
 * />
 */
export function TabNav({
  items,
  size = "md",
  trailing,
  className,
  ...props
}: TabNavProps) {
  return (
    <nav
      {...props}
      className={cx("flex items-end", UNDERLINE_RULE_CLASS, className)}
    >
      <div className={cx(underlineScrollerVariants({ size }), "flex-1")}>
        {items.map((item) => {
          const selected = Boolean(item.current);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={selected ? "page" : undefined}
              className={underlineTabVariants({ size, selected })}
            >
              {Icon ? (
                <Icon
                  aria-hidden
                  className={underlineIconVariants({ size, selected })}
                />
              ) : null}
              {item.label}
              {item.badge}
            </Link>
          );
        })}
      </div>
      {trailing ? (
        <div className="shrink-0 self-center pl-4">{trailing}</div>
      ) : null}
    </nav>
  );
}
