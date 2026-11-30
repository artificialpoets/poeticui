import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";

import { TabNav } from "../../navigation/tab-nav";
import { Tabs, type TabItem } from "../../navigation/tabs";

function Icon(props: { className?: string; "aria-hidden"?: unknown }) {
  return <svg data-testid="tab-icon" {...(props as object)} />;
}

const TABS: TabItem[] = [
  {
    id: "overview",
    label: "Overview",
    icon: Icon,
    content: <p>Overview panel</p>,
  },
  {
    id: "history",
    label: "History",
    badge: <span data-testid="count">3</span>,
    content: <p>History panel</p>,
  },
  { id: "settings", label: "Settings", disabled: true, content: null },
];

describe("Tabs variant=underline", () => {
  test("draws the Figma underline strip, not the pill card", () => {
    render(<Tabs tabs={TABS} variant="underline" aria-label="Site sections" />);
    const list = screen.getByRole("tablist", { name: "Site sections" });
    expect(list.className).toContain("gap-8");
    expect(list.className).not.toContain("rounded-lg");

    const selected = screen.getByRole("tab", { name: "Overview" });
    expect(selected.className).toContain("border-b-2");
    expect(selected.className).toContain("border-primary");
    expect(selected.className).toContain("text-primary-text");
    expect(selected.className).toContain("py-4");
    expect(selected.className).not.toContain("bg-foreground");

    const other = screen.getByRole("tab", { name: /History/ });
    expect(other.className).toContain("border-transparent");
    expect(other.className).toContain("text-muted-foreground");
  });

  test("size=sm is the compact strip", () => {
    render(<Tabs tabs={TABS} variant="underline" size="sm" />);
    expect(screen.getByRole("tablist").className).toContain("gap-6");
    expect(screen.getByRole("tab", { name: "Overview" }).className).toContain(
      "py-2",
    );
    expect(screen.getByTestId("tab-icon").getAttribute("class")).toContain(
      "size-4",
    );
  });

  test("renders the icon (hidden from assistive tech) and the badge", () => {
    render(<Tabs tabs={TABS} variant="underline" />);
    const icon = screen.getByTestId("tab-icon");
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(icon.getAttribute("class")).toContain("text-primary");
    expect(icon.getAttribute("class")).toContain("size-5");
    expect(screen.getByRole("tab", { name: "History 3" })).toContainElement(
      screen.getByTestId("count"),
    );
  });

  test("keeps arrow-key navigation: selection follows focus", () => {
    const onValueChange = jest.fn();
    render(
      <Tabs tabs={TABS} variant="underline" onValueChange={onValueChange} />,
    );
    const overview = screen.getByRole("tab", { name: "Overview" });
    overview.focus();
    fireEvent.keyDown(overview, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenCalledWith("history");
    expect(screen.getByText("History panel")).toBeInTheDocument();
    // Settings is disabled, so ArrowRight wraps back to Overview.
    fireEvent.keyDown(screen.getByRole("tab", { name: /History/ }), {
      key: "ArrowRight",
    });
    expect(onValueChange).toHaveBeenLastCalledWith("overview");
  });

  test("a disabled underline tab is dimmed and cannot be chosen", () => {
    const onValueChange = jest.fn();
    render(
      <Tabs tabs={TABS} variant="underline" onValueChange={onValueChange} />,
    );
    const disabled = screen.getByRole("tab", { name: "Settings" });
    expect(disabled.tagName).toBe("SPAN");
    expect(disabled.className).toContain("opacity-50");
    expect(disabled.className).toContain("hover:border-transparent");
    expect(disabled.className).not.toContain("hover:border-border");
    fireEvent.click(disabled);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  test("marks the selected tab with system colours in forced colors", () => {
    render(<Tabs tabs={TABS} variant="underline" />);
    const selected = screen.getByRole("tab", { name: "Overview" });
    const other = screen.getByRole("tab", { name: /History/ });
    expect(selected.className).toContain("forced-colors:border-[Highlight]");
    expect(other.className).not.toContain("forced-colors:border-[Highlight]");
    expect(selected.className).toContain(
      "forced-colors:focus-visible:outline-[Highlight]",
    );
  });

  test("the pill variant stays the default", () => {
    render(<Tabs tabs={TABS} />);
    expect(screen.getByRole("tablist").className).toContain("rounded-lg");
    expect(screen.getByRole("tab", { name: "Overview" }).className).toContain(
      "bg-foreground",
    );
  });
});

describe("TabNav", () => {
  const ITEMS = [
    { href: "/billing", label: "Overview", current: true, icon: Icon },
    { href: "/billing/invoices", label: "Invoices" },
    {
      href: "/billing/payment",
      label: "Payment",
      badge: <span data-testid="badge">!</span>,
    },
  ];

  test("is a navigation landmark of links, not a tablist", () => {
    render(<TabNav aria-label="Billing sections" items={ITEMS} />);
    expect(
      screen.getByRole("navigation", { name: "Billing sections" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(3);
  });

  test("marks only the current link with aria-current=page and the underline", () => {
    render(<TabNav aria-label="Billing sections" items={ITEMS} />);
    const current = screen.getByRole("link", { name: "Overview" });
    const other = screen.getByRole("link", { name: "Invoices" });
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveAttribute("href", "/billing");
    expect(current.className).toContain("border-primary");
    expect(current.className).toContain("text-primary-text");
    expect(other).not.toHaveAttribute("aria-current");
    expect(other.className).toContain("border-transparent");
  });

  test("every link stays a Tab stop (no roving tabindex)", () => {
    render(<TabNav aria-label="Billing sections" items={ITEMS} />);
    for (const link of screen.getAllByRole("link")) {
      expect(link).not.toHaveAttribute("tabindex");
    }
  });

  test("renders icons, badges and the trailing slot", () => {
    render(
      <TabNav
        aria-label="Billing sections"
        size="sm"
        items={ITEMS}
        trailing={<span>Your role: Owner</span>}
      />,
    );
    expect(screen.getByTestId("tab-icon")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(screen.getByTestId("tab-icon").getAttribute("class")).toContain(
      "size-4",
    );
    expect(screen.getByRole("link", { name: "Payment !" })).toContainElement(
      screen.getByTestId("badge"),
    );
    const row = screen.getByRole("link", { name: "Invoices" }).parentElement!;
    expect(row.className).toContain("gap-6");
    expect(row.className).toContain("overflow-x-auto");
    // The trailing slot sits outside the scrolling row, so it stays in view.
    expect(row).not.toContainElement(screen.getByText("Your role: Owner"));
    expect(screen.getByRole("navigation")).toContainElement(
      screen.getByText("Your role: Owner"),
    );
  });

  test("className can hide the strip (twMerge lets hidden beat flex)", () => {
    render(
      <TabNav
        aria-label="Billing sections"
        items={ITEMS}
        className="hidden sm:flex"
      />,
    );
    const nav = screen.getByRole("navigation", { hidden: true });
    expect(nav.className.split(" ")).toContain("hidden");
    expect(nav.className.split(" ")).not.toContain("flex");
  });

  test("merges a className onto the strip", () => {
    render(
      <TabNav aria-label="Billing sections" items={ITEMS} className="mb-6" />,
    );
    expect(screen.getByRole("navigation").className).toContain("mb-6");
  });
});
