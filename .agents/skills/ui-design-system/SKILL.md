---
name: ui-design-system
description: Create or update React UI components in Italia Economy Atlas using its shadcn primitives, semantic theme tokens, component boundaries, and accessibility conventions.
---

# UI Design System

Use this skill when creating or changing UI components, styles, or shadcn-based compositions in this repository. Do not use it for data-source research or transformations that do not affect UI.

## Workflow

1. Read `docs/ui/design-system.md` and inspect the relevant existing components before deciding what to add.
2. Keep scope to the requested UI. Do not redesign the dashboard or add blocks/pages unless the task asks for them.
3. Reuse or compose existing primitives first. If a missing shadcn primitive is needed, use the configured shadcn CLI or MCP to find and add that item, then inspect generated files and dependencies.
4. Put primitives in `src/components/ui/`, shared compositions in `src/components/`, and feature-specific UI in `src/features/<feature>/`.
5. Use semantic CSS variables and the Tailwind token mappings in `src/styles.css`; avoid hard-coding theme palette values into components.
6. Preserve accessible semantics, keyboard behavior, labels, accessible names for icon-only controls, and visible focus states.
7. Keep component code independent of the current shadcn preset so theme or foundation changes do not force feature-level rewrites.
8. For code changes, follow the repository's validation instructions in `AGENTS.md` and report any validation not run.

## Source of truth

`docs/ui/design-system.md` owns the current tokens, component boundaries, and project-specific conventions. Update that document only when the user requests or approves a change to those conventions.
