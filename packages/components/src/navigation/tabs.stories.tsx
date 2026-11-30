import type { Meta, StoryObj } from "@storybook/react";
import { CreditCard, FileText, House, Settings } from "lucide-react";
import { useState } from "react";

import { TabNav } from "./tab-nav";
import { Tabs } from "./tabs";

const meta = {
  title: "Navigation/Tabs",
  component: Tabs,
  tags: ["autodocs"],
  args: { tabs: [] },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Uncontrolled — Tabs owns the active state. */
export const Default: Story = {
  args: {},
  render: () => (
    <Tabs
      defaultTabId="overview"
      tabs={[
        {
          id: "overview",
          label: "Overview",
          content: (
            <p className="text-sm text-muted-foreground">
              Summary metrics go here.
            </p>
          ),
        },
        {
          id: "audit",
          label: "Audit",
          content: (
            <p className="text-sm text-muted-foreground">
              Log of changes and events.
            </p>
          ),
        },
        {
          id: "settings",
          label: "Settings",
          content: (
            <p className="text-sm text-muted-foreground">
              Configuration knobs.
            </p>
          ),
          disabled: true,
        },
      ]}
    />
  ),
};

const PANEL = (text: string) => (
  <p className="text-sm text-muted-foreground">{text}</p>
);

/**
 * `variant="underline"` — the Figma `Tabs / Underline` strip. The tabs still
 * switch a panel on this page and keep arrow-key navigation.
 */
export const Underline: Story = {
  args: {},
  render: () => {
    const [value, setValue] = useState("overview");
    return (
      <Tabs
        variant="underline"
        aria-label="Billing"
        value={value}
        onValueChange={setValue}
        tabs={[
          {
            id: "overview",
            label: "Overview",
            icon: House,
            content: PANEL("Plan and usage."),
          },
          {
            id: "invoices",
            label: "Invoices",
            icon: FileText,
            content: PANEL("Past invoices."),
          },
          {
            id: "payment",
            label: "Payment",
            icon: CreditCard,
            badge: (
              <span className="rounded-full bg-muted px-1.5 text-xs text-muted-foreground">
                2
              </span>
            ),
            content: PANEL("Saved cards."),
          },
          {
            id: "settings",
            label: "Settings",
            icon: Settings,
            content: null,
            disabled: true,
          },
        ]}
      />
    );
  },
};

/** `size="sm"` — the compact strip that leads a page. */
export const UnderlineSmall: Story = {
  args: {},
  render: () => (
    <Tabs
      variant="underline"
      size="sm"
      aria-label="Domain sections"
      tabs={[
        { id: "dns", label: "DNS", content: PANEL("DNS records.") },
        { id: "inboxes", label: "Inboxes (4)", content: PANEL("Inboxes.") },
        { id: "warmup", label: "Warm-up", content: PANEL("Warm-up.") },
      ]}
    />
  ),
};

/**
 * `TabNav` — the same look for links between pages: a `<nav>` with
 * `aria-current="page"`, each link its own Tab stop.
 */
export const LinkNavigation: Story = {
  args: {},
  render: () => (
    <div className="space-y-8">
      <TabNav
        aria-label="Billing sections"
        items={[
          { href: "#overview", label: "Overview", icon: House, current: true },
          { href: "#invoices", label: "Invoices", icon: FileText },
          { href: "#payment", label: "Payment", icon: CreditCard },
        ]}
      />
      <TabNav
        aria-label="Team sections"
        size="sm"
        items={[
          { href: "#people", label: "People", current: true },
          { href: "#roles", label: "Roles" },
          { href: "#invitations", label: "Invitations" },
          { href: "#access-log", label: "Access log" },
        ]}
        trailing={
          <span className="text-xs text-muted-foreground">
            Your role:{" "}
            <span className="font-medium text-foreground">Owner</span>
          </span>
        }
      />
    </div>
  ),
};
