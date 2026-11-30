---
"@artificialpoets/components": minor
---

Add underline tabs, the Figma `Tabs / Underline` component (AP-2222).

- `Tabs` takes `variant="underline"` (the default stays `"pill"`) and `size="md" | "sm"`. `md` is the Figma size: tabs `px-1 py-4`, 32px apart, 20px icons. `sm` is the compact strip that leads a page: `py-2`, 24px apart, 16px icons. The selected tab has the `primary` underline and `primary-text` label. Arrow keys, Home and End still move between tabs.
- `TabItem` takes an `icon` (a component, e.g. a lucide icon) and a `badge`, and its `label` may now be any React node. `Tabs` takes an `aria-label` for the tablist.
- New `TabNav`: the same look for links between pages. It is a `<nav>` landmark with `aria-current="page"` on the current link, not a tablist, so each link stays its own Tab stop. It takes `items` (`href`, `label`, `current`, `icon`, `badge`), `size` and a `trailing` slot for content at the right end.

The tabs scroll sideways when they do not fit; `TabNav`'s `trailing` slot stays in view outside the scrolling row. In forced colors the selected tab's underline takes the system `Highlight` colour.
