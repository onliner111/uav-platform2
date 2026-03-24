# Strict Prototype Mode

## Purpose

- This document defines the mandatory execution constraints for prototype-driven UI work.
- From this point forward, Axure is the only acceptance standard for front-end page structure, visual layout, and interaction flow.
- A page is not considered complete because it "looks similar"; it is complete only when it is judged consistent with the prototype.

## Scope

- Applies to all front-end pages under the current UAV platform project.
- Applies first to the shared shell and then to each prototype page one by one.
- Applies to layout, spacing, typography, colors, border radius, shadows, icons, images, table structure, form structure, modal placement, and navigation flow.
- Applies both to prototype-carried temporary pages and to all future native Vue rewrites.

## Source Of Truth

- Primary source: the locally served Axure prototype at `http://127.0.0.1:32767`.
- Supporting sources:
  - Prototype page HTML
  - Prototype page CSS
  - Prototype page images and SVG assets
  - The page list in `docs/prototype/page-map.md`
- If the implemented UI conflicts with the prototype, the prototype wins.

## Mandatory Constraints

- Do not redesign information architecture.
- Do not merge multiple prototype pages into one summary page.
- Do not add cards, metrics, helper text, badges, status labels, or shortcuts that do not exist in the prototype.
- Do not rewrite prototype wording unless the original text is technically unusable.
- Do not change navigation depth, menu grouping, or page order unless the prototype itself requires it.
- Do not replace prototype visuals with self-designed equivalents when the prototype asset can be extracted and used.
- Do not move on to the next page until the current page has passed the page acceptance checklist in this document.
- Do not treat an iframe-carried prototype page as the final implementation for a page that has entered native rewrite scope.
- Do not allow each page to choose its own unrelated scaling behavior; native pages must follow a consistent viewport strategy so text and control size remain visually stable across the system.
- Do not ship a native rewrite unless its visible structure has been checked against the exact prototype page it replaces.

## Allowed Changes

- Wiring real data into a page is allowed only when it does not change prototype structure.
- Small technical adaptations are allowed when required by Vue, routing, or responsive rendering, but the visible result must still match the prototype.
- Missing states such as loading, empty, or error states may be added only when the prototype does not define them, and they must be visually minimal and documented.
- Accessibility adjustments are allowed when they do not visibly alter the prototype.

## Forbidden Behaviors

- No visual improvisation.
- No "better looking" redesigns.
- No replacing dense prototype pages with simplified dashboards.
- No adding delivery-status text such as implementation notes, stage labels, or engineering markers into the page UI.
- No changing a page because it feels more modern, cleaner, or easier to build.
- No using business-logic placeholders as an excuse to simplify the page layout.
- No changing button size, text size, or form density from page to page just because the underlying prototype canvases differ.

## Page Execution Order

- Shared shell: framework layout, sidebar, header, content container
- 首页
- 登录
- 飞行任务 domain pages
- 资源中心 domain pages
- 告警处置 domain pages
- 算法中心 pages
- 工单设置 pages
- 系统管理 pages

## Per-Page Workflow

1. Identify the exact prototype page to implement.
2. Extract and inspect the prototype HTML, CSS, and available assets for that page.
3. Record the visible target:
   - canvas size
   - key coordinates
   - typography
   - colors
   - containers
   - menus
   - tables/forms/modals
4. Implement only that page and the minimum shared support required for it.
5. If the page is being rewritten natively, explicitly record whether each visible section is:
   - directly matched to prototype
   - matched with real data
   - minimally deviated for technical reasons
6. Compare the implementation against the prototype and list all visible mismatches.
7. Fix mismatches before calling the page complete.
8. Only after the page passes the acceptance checklist may work begin on the next page.

## Native Rewrite Rules

- Native Vue implementation is the preferred end state for runtime business pages.
- During native rewrites, the prototype remains the visual source of truth and the native page becomes the implementation target.
- A native page must preserve:
  - page identity
  - container hierarchy
  - navigation position
  - field order
  - table structure
  - action button position
  - modal/drawer entry point
- Prototype-carried pages may be used temporarily as a transition aid, but once a page enters native rewrite scope:
  - the native page becomes the active implementation target
  - prototype-carried rendering for that page should be treated as temporary only
  - all deviations must be reviewed before the prototype-carried version is removed

## Scaling And Viewport Rules

- Native pages must use a shared viewport and scaling strategy across the system.
- The visible size of buttons, typography, form fields, and table density should remain consistent between pages under the same browser window conditions.
- Responsive behavior should favor:
  - preserving the prototype composition
  - reducing extra browser scrollbars
  - avoiding per-page scale drift
- If a page requires a viewport exception, record it in `docs/status/decision-log.md` before treating the page as accepted.

## Page Acceptance Checklist

A page may be treated as complete only when all of the following are true:

- Page route and navigation entry match the prototype page identity.
- Layout hierarchy matches the prototype.
- Main container width, height, and offsets match the prototype within normal browser rendering tolerance.
- Typography is aligned: font family, size, weight, line height, and alignment.
- Colors, borders, shadows, and corner radius are aligned.
- Prototype images, SVGs, and icons are used where available.
- Table columns, form fields, labels, tabs, and action buttons match the prototype structure and order.
- Modal or drawer placement matches the prototype when present.
- No non-prototype text remains in the UI.
- No prototype page is collapsed into a different page concept.
- For native pages, runtime data wiring does not alter prototype structure.
- For native pages, button sizing, text sizing, and input density remain consistent with the system-wide viewport rules.
- The current page is manually reviewed against the prototype before moving forward.

## Deviation Policy

- If the prototype is unclear, incomplete, or technically contradictory, do not invent a broad redesign.
- Use the smallest possible deviation.
- Record the deviation in `docs/status/decision-log.md`.
- Mark the affected page as not fully prototype-closed until the deviation is reviewed.

## Shared Shell Rule

- The shared shell is treated as a prototype page of its own.
- Sidebar, header, logo area, icons, menu expand/collapse behavior, and content frame must all be aligned before business pages are considered visually done.
- A business page cannot be marked complete if the shell around it is still visibly inconsistent with the prototype.

## Completion Rule

- "Function works" is not sufficient.
- "Structure is close" is not sufficient.
- "Same style direction" is not sufficient.
- "Native page exists" is not sufficient.
- The completion standard is prototype consistency first, implementation convenience second.

## Working Agreement

- Strict Prototype Mode remains active until it is explicitly replaced by a new written mode.
- Any later work that conflicts with this file should be treated as incorrect unless the file is updated first.
