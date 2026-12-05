# UI Design System

## Purpose

This document records the current UI foundation and the rules for extending it. It is the project reference for contributors and AI agents creating or changing UI. The dashboard is not being redesigned as part of this foundation work.

## Current foundation

- The application uses React 19, Vite, TypeScript, Tailwind CSS v4, and shadcn/ui.
- `components.json` currently selects the `base-rhea` style, the `mist` base color, and Phosphor icons. Treat these as the current starting preset, not as permanent design-system constraints.
- `src/styles.css` is the source of truth for theme CSS variables and Tailwind token mappings. It currently defines light and dark themes, typography (`Raleway Variable` and `Oxanium Variable`), semantic surface/foreground colors, chart colors, sidebar colors, and radii.
- `src/components/ui/` contains locally-owned shadcn primitives. They are project source code and may be adapted when required; do not assume future upstream preset changes will update them automatically.
- `src/lib/utils.ts` exports `cn` for composing class names.

## Component placement

- Put reusable shadcn primitives in `src/components/ui/`.
- Put shared compositions that are not feature-specific in `src/components/`.
- Put dashboard or other feature compositions in the relevant `src/features/<feature>/` directory.
- Keep page-level layouts and blocks out of `src/components/ui/`. Add blocks only when a concrete feature needs them.
- Before creating a component, inspect the existing components and reuse or compose them where that keeps behavior and appearance consistent.

## Styling and preset flexibility

- Prefer semantic theme tokens such as `bg-background`, `text-foreground`, `bg-card`, `text-muted-foreground`, `border-border`, and `ring-ring` over literal palette values.
- Keep shared color, typography, radius, and surface decisions in `src/styles.css`; avoid scattering design-token values across feature components.
- Prefer the project's existing spacing, typography, border, radius, and interaction patterns. Add a new token only when it represents a reusable design decision.
- Keep component behavior and composition decoupled from `components.json` preset identity. A future preset change or custom foundation should primarily require reviewing theme tokens and primitive implementations, not rewriting feature layouts.
- Use Phosphor icons through the existing icon library configuration unless the task explicitly changes that choice.

## Accessibility and interaction

- Preserve semantic HTML and keyboard interaction. Prefer shadcn primitives built on accessible Base UI behavior when they cover the use case.
- Give icon-only controls an accessible name; associate form fields with labels and descriptions; retain visible focus indicators.
- Represent disabled, loading, error, empty, and selected states explicitly where applicable.
- Respect the existing light/dark theme behavior and test both modes when a UI change affects colors or contrast.

## Adding shadcn components and blocks

- Add a primitive when a requested feature needs it; avoid generating unrelated page or block code into the primitive layer.
- Review generated imports and dependencies before accepting them. Keep dependencies that the new component actually uses and avoid duplicate libraries for behavior already provided by the project.
- Keep the shadcn CLI/MCP as discovery and installation tools. Review generated code against this document; registry availability alone does not establish design-system compliance.
- Integrate a block only for a named feature or screen, and place its composition in the corresponding feature or shared-components directory rather than treating it as a primitive.

## Agent workflow

For UI-generation tasks, use the `ui-design-system` skill at `.agents/skills/ui-design-system/SKILL.md`. Keep this document as the source of truth for project-specific UI decisions; keep the skill focused on how to apply those decisions.
