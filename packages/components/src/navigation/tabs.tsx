"use client";

import React, { useCallback, useMemo, useState } from "react";

import { handleTablistKeyDown } from "./tablist-keyboard";
import {
  type TabIcon,
  underlineIconVariants,
  underlineListVariants,
  underlineTabVariants,
  type UnderlineTabSize,
} from "./underline-tab-styles";
import { cx } from "../lib";

export type TabItem = {
  id: string;
  label: React.ReactNode;
  content: React.ReactNode;
  disabled?: boolean;
  /** Icon component (e.g. a lucide icon), drawn before the label. */
  icon?: TabIcon;
  /** Drawn after the label — a count or a `Badge`. */
  badge?: React.ReactNode;
};

export type TabsVariant = "pill" | "underline";

export interface TabsProps {
  tabs: TabItem[];
  /** Controlled active tab id. Pair with `onValueChange`. */
  value?: string;
  /** Uncontrolled initial tab id. Ignored when `value` is set. */
  defaultTabId?: string;
  /** Called when the active tab changes — both controlled and uncontrolled modes. */
  onValueChange?: (tabId: string) => void;
  /** `pill` (default): filled pills in a card. `underline`: the Figma `Tabs / Underline`. */
  variant?: TabsVariant;
  /** Underline only: `md` (default) is the Figma size, `sm` the compact strip. */
  size?: UnderlineTabSize;
  /** Names the tablist when no heading does. */
  "aria-label"?: string;
  className?: string;
  tabsClassName?: string;
  panelClassName?: string;
}

const TABLIST_CLASS =
  "inline-flex items-center gap-1 rounded-lg border border-border bg-card p-1";

const TAB_BASE_CLASS =
  "rounded-md px-3 py-1.5 text-sm/6 font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

// The fill alone marks the selected tab, and forced colors drop fills: there it
// takes the system selection colours instead. forced-color-adjust-none also
// keeps the focus ring in the brand colour, so there the focused selected tab
// colours the outline that outline-hidden leaves (2px, transparent) Highlight.
const TAB_SELECTED_CLASS =
  "bg-foreground text-background forced-colors:forced-color-adjust-none forced-colors:bg-[SelectedItem] forced-colors:text-[SelectedItemText] forced-colors:focus-visible:outline-[Highlight]";

const TAB_UNSELECTED_CLASS =
  "text-muted-foreground hover:bg-muted hover:text-foreground";

const PILL_ICON_CLASS = "size-4 shrink-0";

function tablistClass(variant: TabsVariant, size: UnderlineTabSize) {
  switch (variant) {
    case "pill":
      return TABLIST_CLASS;
    case "underline":
      return underlineListVariants({ size });
    default:
      return assertNever(variant);
  }
}

function tabClass(
  variant: TabsVariant,
  size: UnderlineTabSize,
  selected: boolean,
) {
  switch (variant) {
    case "pill":
      return cx(
        TAB_BASE_CLASS,
        "inline-flex items-center gap-2",
        selected ? TAB_SELECTED_CLASS : TAB_UNSELECTED_CLASS,
      );
    case "underline":
      return underlineTabVariants({ size, selected });
    default:
      return assertNever(variant);
  }
}

function disabledTabClass(variant: TabsVariant, size: UnderlineTabSize) {
  switch (variant) {
    case "pill":
      return cx(
        TAB_BASE_CLASS,
        "inline-flex items-center gap-2 cursor-not-allowed opacity-50",
      );
    case "underline":
      // No hover response: the tab cannot be chosen.
      return cx(
        underlineTabVariants({ size, selected: false }),
        "cursor-not-allowed opacity-50 hover:border-transparent hover:text-muted-foreground",
      );
    default:
      return assertNever(variant);
  }
}

function iconClass(
  variant: TabsVariant,
  size: UnderlineTabSize,
  selected: boolean,
) {
  return variant === "underline"
    ? underlineIconVariants({ size, selected })
    : PILL_ICON_CLASS;
}

function assertNever(value: never): never {
  throw new Error(
    `[@artificialpoets/components/Tabs] Unhandled variant: ${String(value)}`,
  );
}

/**
 * Tabs — accessible, router-agnostic tabs primitive.
 *
 * Pure controlled / uncontrolled state. No Next.js dependency; renders tabs
 * as buttons (not `<a>` links). Pair with your own router adapter if you need
 * URL-persisted active tab — see `apps/dashboard/components/tabs/query-tabs.tsx`
 * for a Next.js query-param wrapper.
 *
 * - Controlled: pass `value` + `onValueChange`.
 * - Uncontrolled: pass `defaultTabId` (defaults to the first non-disabled tab).
 *
 * Keyboard: Tab reaches the selected tab; ArrowLeft/ArrowRight (wrapping),
 * Home and End move between enabled tabs, and selection follows focus.
 *
 * `variant="underline"` draws the Figma `Tabs / Underline` strip. Its tabs
 * still switch a panel on this page; for underlined links between pages use
 * `TabNav`.
 */
export function Tabs({
  tabs,
  value,
  defaultTabId,
  onValueChange,
  variant = "pill",
  size = "md",
  "aria-label": ariaLabel,
  className,
  tabsClassName,
  panelClassName,
}: TabsProps) {
  const enabledTabs = useMemo(() => tabs.filter((t) => !t.disabled), [tabs]);

  const initialId = useMemo(() => {
    if (defaultTabId && enabledTabs.some((t) => t.id === defaultTabId))
      return defaultTabId;
    return enabledTabs[0]?.id ?? tabs[0]?.id;
  }, [defaultTabId, enabledTabs, tabs]);

  const [internalValue, setInternalValue] = useState<string | undefined>(
    initialId,
  );

  const isControlled = value !== undefined;
  const activeCandidate = isControlled ? value : internalValue;
  const activeId = tabs.some((t) => t.id === activeCandidate)
    ? activeCandidate
    : initialId;

  const handleChange = useCallback(
    (tabId: string) => {
      if (!isControlled) setInternalValue(tabId);
      onValueChange?.(tabId);
    },
    [isControlled, onValueChange],
  );

  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0];

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-orientation="horizontal"
        aria-label={ariaLabel}
        className={cx(tablistClass(variant, size), tabsClassName)}
        onKeyDown={handleTablistKeyDown}
      >
        {tabs.map((tab) => {
          const selected = tab.id === activeId;
          const Icon = tab.icon;
          const inner = (
            <>
              {Icon ? (
                <Icon
                  aria-hidden
                  className={iconClass(variant, size, selected)}
                />
              ) : null}
              {tab.label}
              {tab.badge}
            </>
          );

          if (tab.disabled) {
            return (
              <span
                key={tab.id}
                role="tab"
                aria-selected={false}
                aria-disabled="true"
                id={`tab-${tab.id}`}
                className={disabledTabClass(variant, size)}
              >
                {inner}
              </span>
            );
          }

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              // Only the selected tab's panel is rendered, so only it has a panel to point at.
              aria-controls={selected ? `panel-${tab.id}` : undefined}
              id={`tab-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => handleChange(tab.id)}
              className={tabClass(variant, size, selected)}
            >
              {inner}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-${activeTab?.id}`}
        aria-labelledby={`tab-${activeTab?.id}`}
        // Reachable by Tab even when the panel holds nothing focusable.
        tabIndex={0}
        className={cx("mt-6", panelClassName)}
      >
        {activeTab?.content}
      </div>
    </div>
  );
}
