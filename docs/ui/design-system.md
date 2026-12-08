# UI Design System

## Purpose

This document records the current UI foundation and the rules for extending it. It is the project reference for contributors and AI agents creating or changing UI.

## Current foundation

- The application uses React 19, Vite, TypeScript, Tailwind CSS v4, and shadcn/ui.
- `components.json` currently selects the `base-rhea` style, the `mist` base color, and Phosphor icons. Treat these as the current starting preset, not as permanent design-system constraints.
- `src/styles.css` is the source of truth for theme CSS variables and Tailwind token mappings. It currently defines light and dark themes, typography (`Raleway Variable` and `Oxanium Variable`), semantic surface/foreground colors, chart colors, sidebar colors, and radii.
- `src/components/ui/` contains the locally-owned shadcn primitives. Dashboard and Projects compose the primitives required by their features. The configured `@shadcn` registry listed 61 UI items during initialization; its `form` item returned no files from the CLI and was not generated. The current shadcn [form guidance](https://ui.shadcn.com/docs/forms/react-hook-form) uses `Field` with a selected form library; `field.tsx` is present.
- These files are project source code and may be adapted when required; do not assume future upstream preset changes will update them automatically. Recheck the registry before adding more items because its catalog can change.
- `src/lib/utils.ts` exports `cn` for composing class names.

## Component ownership and structure

The current UI structure is intentionally small:

```text
src/
  components/      shared domain-neutral compositions (ChartFloatingToolbar, ZoomableChartPanel, TerritoryPickerList)
  components/ui/   locally owned shadcn primitives
  features/        product screens and feature-specific compositions
    dashboard/
    projects/
    workspace/
  styles.css       global styles, semantic tokens, theme values, and Tailwind mappings
  lib/utils.ts     shared class-name helper
  hooks/           shared React hooks
```

- `src/components/ui/` is the low-level primitive layer. It contains locally owned shadcn components and may be adapted as product needs require.
- `src/components/` is the home for genuinely shared compositions that combine primitives and have no feature or domain ownership. Currently it hosts `ChartFloatingToolbar.tsx`, `ZoomableChartPanel.tsx`, and `TerritoryPickerList.tsx`, shared across the multi-indicator Projects screens.
- `src/features/<feature>/` owns product layouts, domain concepts, and business logic for that feature. Keep these components with the feature even when they use shared primitives.
- Keep page layouts and blocks out of `src/components/ui/`. Add them only for a concrete product feature and place them with that feature.
- Before creating a component, inspect existing components and compose them where that preserves behavior and appearance.
- Validate reusable patterns in the product first. Consider future Design System extraction only after a pattern has proven useful across product features; no separate package or generalized API is maintained now.

## Styles, tokens, and preset flexibility

`src/styles.css` is the single source of truth for global CSS, light and dark semantic CSS variables, Atlas-specific font choices, and Tailwind v4 `@theme` mappings. `components.json` records shadcn CLI settings and aliases; Vite resolves `@/` to `src/`. Keep these responsibilities centralized rather than adding a second token file or project-specific semantic vocabulary.

The Dashboard's data visualizations use ECharts. The installed shadcn `ChartContainer` primitive wraps Recharts and is independent of those feature charts; do not treat it as the Dashboard chart implementation or add another chart layer without a concrete feature need.

## Styling and preset flexibility

- Prefer semantic theme tokens such as `bg-background`, `text-foreground`, `bg-card`, `text-muted-foreground`, `border-border`, and `ring-ring` over literal palette values.
- Keep shared color, typography, radius, and surface decisions in `src/styles.css`; avoid scattering design-token values across feature components.
- Prefer the project's existing spacing, typography, border, radius, and interaction patterns. If a required value is missing, document the specific gap before considering a token; do not introduce a broader token system.
- Keep component behavior and composition decoupled from `components.json` preset identity. A future preset change or custom foundation should primarily require reviewing theme tokens and primitive implementations, not rewriting feature layouts.
- Use Phosphor icons through the existing icon library configuration unless the task explicitly changes that choice.

## Accessibility and interaction

- Preserve semantic HTML and keyboard interaction. Prefer shadcn primitives built on accessible Base UI behavior when they cover the use case.
- Give icon-only controls an accessible name; associate form fields with labels and descriptions; retain visible focus indicators.
- Represent disabled, loading, error, empty, and selected states explicitly where applicable.
- Respect the existing light/dark theme behavior and test both modes when a UI change affects colors or contrast.

## Managing shadcn components and blocks

- Treat `src/components/ui/` as project source, not a live mirror of the shadcn registry. Adapt local primitives deliberately and review upstream changes before applying them.
- Use initialized primitives as needed by each feature; avoid generating page/block code into the primitive layer. Add future registry items only when a feature needs them.
- Review generated imports and dependencies before accepting them. Keep dependencies that the new component actually uses and avoid duplicate libraries for behavior already provided by the project.
- Keep the shadcn CLI/MCP as discovery and installation tools. Review generated code against this document; registry availability alone does not establish design-system compliance.
- Integrate a block only for a named feature or screen, and place its composition in the corresponding feature or shared-components directory rather than treating it as a primitive.

## Agent workflow

For UI-generation tasks, use the `ui-design-system` skill at `.agents/skills/ui-design-system/SKILL.md`. Keep this document as the source of truth for project-specific UI decisions; keep the skill focused on how to apply those decisions.
