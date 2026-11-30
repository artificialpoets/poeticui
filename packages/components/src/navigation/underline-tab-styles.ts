import { cva, type VariantProps } from "class-variance-authority";
import type React from "react";

/**
 * Underline tab styles shared by `Tabs variant="underline"` (buttons that
 * switch a panel) and `TabNav` (links between pages). Internal — not exported
 * from the package.
 *
 * `md` is the Figma `Tabs / Underline` component: tabs `px-1 py-4`, 32px
 * apart, 20px icons. `sm` is the compact strip that leads a page or sits under
 * a page header: `py-2`, 24px apart, 16px icons.
 *
 * The 1px rule under the strip is an inset shadow, not a border, so the
 * selected tab's 2px underline covers it without a negative margin. A
 * negative margin would be clipped by `overflow-x-auto`.
 */
/** The 1px rule under the strip; forced colors drop box shadows, so a border there. */
export const UNDERLINE_RULE_CLASS =
  "shadow-[inset_0_-1px_0_0_var(--color-border)] forced-colors:border-b forced-colors:border-[CanvasText]";

/** The scrolling row of tabs. */
export const underlineScrollerVariants = cva(
  "flex min-w-0 items-end overflow-x-auto overflow-y-hidden",
  {
    variants: {
      size: {
        sm: "gap-6",
        md: "gap-8",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export function underlineListClass(size: UnderlineTabSize) {
  return `${UNDERLINE_RULE_CLASS} ${underlineScrollerVariants({ size })}`;
}

export const underlineTabVariants = cva(
  [
    "group inline-flex shrink-0 items-center gap-2 border-b-2 px-1 text-sm/5 font-medium whitespace-nowrap transition-colors",
    // Inset, so the scrolling strip does not clip the focus outline.
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
    // Forced colors would paint every transparent underline, and the colour
    // alone marks the selected tab: take the system colours instead.
    "forced-colors:forced-color-adjust-none forced-colors:text-[CanvasText] forced-colors:focus-visible:outline-[Highlight]",
  ],
  {
    variants: {
      size: {
        sm: "py-2",
        md: "py-4",
      },
      selected: {
        true: "border-primary text-primary-text forced-colors:border-[Highlight]",
        false:
          "border-transparent text-muted-foreground hover:border-border hover:text-foreground forced-colors:hover:border-[CanvasText]",
      },
    },
    defaultVariants: { size: "md", selected: false },
  },
);

export const underlineIconVariants = cva(
  "shrink-0 transition-colors forced-colors:text-inherit",
  {
    variants: {
      size: {
        sm: "size-4",
        md: "size-5",
      },
      selected: {
        true: "text-primary",
        false: "text-muted-foreground group-hover:text-foreground",
      },
    },
    defaultVariants: { size: "md", selected: false },
  },
);

export type UnderlineTabSize = NonNullable<
  VariantProps<typeof underlineTabVariants>["size"]
>;

/** An icon component (e.g. from lucide-react) drawn before a tab's label. */
export type TabIcon = React.ComponentType<{
  className?: string;
  "aria-hidden"?: React.AriaAttributes["aria-hidden"];
}>;
