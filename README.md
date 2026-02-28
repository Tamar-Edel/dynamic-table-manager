# Dynamic Table Manager

A content management tool that lets non-technical users manage rows displayed as a dynamic table on a public screen (e.g., a lobby display or school schedule board).

Built as a working prototype for the PlayShield candidate assessment.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Tech Stack

- **React 19** + **TypeScript** — component-based UI with type safety
- **Vite** — fast dev server and build tool
- **CSS Modules** + **CSS Custom Properties** — scoped styling with centralized design tokens
- **@dnd-kit** — accessible drag-and-drop for row reordering
- **uuid** — unique row IDs

## Key UX Decisions

### Card-based row layout instead of a dense table

Replaced the traditional table grid with card-style rows. Each card has a clear content area at the top and status/actions at the bottom. This reduces visual clutter and makes each row easy to scan, especially for non-technical users who may find data tables intimidating.

### Schedule status visible at a glance

Every row surfaces its schedule state directly as a colored badge: green for "Active now", blue for "Upcoming", gray for "Expired", and neutral for "Always visible". Users never need to open a modal just to know whether a row is currently showing on screen.

### Reduced visible actions to minimize cognitive load

Per-row actions (Edit, Duplicate, Delete) are tucked behind a three-dot menu. Only the "Schedule…" button is always visible, since scheduling is the primary per-row workflow. This keeps the interface calm and focused.

### Readable typography and accessible contrast

Body text is set at 13.5px with section headers at 15px and the page title at 18px. Primary buttons and inputs are 34px tall; smaller icon controls (menu triggers, drag handles) range from 24–28px. Color contrast ratios meet WCAG 4.5:1 guidelines. The interface is designed to be usable by non-technical administrators on desktop screens.

### Scheduling modal follows a natural decision order

The modal sections are ordered by decision sequence: schedule type, date range, time, repeat rule. Each section includes helper text explaining what it controls. Validation messages use plain language ("End date must be on or after start date") rather than technical jargon.

### Design panel hidden by default, shown alongside content

The design panel appears as a side panel when toggled — not overlapping the table. This lets the user see both their content and the design controls simultaneously.

### Preview simulates the real public display

The preview modal shows exactly what the public screen would display: only active rows, paginated with rotation, and a clear page indicator showing "Page 1 of 2 · Changes every 8 seconds".

## Assumptions

1. **Non-technical administrators** — The target users are people like school coordinators or store managers. Every interaction should be self-explanatory without technical knowledge.

2. **Clarity over flexibility** — Users need a simple, focused tool rather than a powerful one. We prioritize clear status visibility and straightforward scheduling over advanced features.

3. **Simplicity over power** — A calm, uncluttered interface is more important than exposing every possible option at once.

4. **Single-session usage** — Data is held in memory (React state) and resets on page refresh. In production, this would connect to a backend API, but persistence is outside prototype scope.

5. **Modern browser, desktop-first** — The app uses modern CSS and HTML5 inputs. No legacy browser support is needed for a prototype.

## What We Prioritized

- **Status visibility** — Every row immediately shows whether it's active, upcoming, expired, or always visible
- **Ease of scheduling** — The scheduling flow is structured as a guided, section-by-section form
- **Clean preview simulation** — The preview faithfully reproduces the public screen experience

## What We Skipped

- **Advanced filtering** — Not needed for a single-table management view
- **Bulk operations** — Rows are managed individually to keep the UX simple
- **Role management** — Authentication and authorization are outside prototype scope
- **Data persistence** — In-memory state is sufficient to demonstrate the UX

## Project Structure

```
src/
  styles/         Design tokens (CSS custom properties)
  ui/             Reusable UI primitives (Button, Input, Modal, Hint, SectionTitle)
  components/
    Table/        Row display and drag-and-drop reordering
    Schedule/     Scheduling modal (dates, times, repeat)
    Design/       Display settings panel (rotation, colors, typography)
    Preview/      Live public-screen simulation
    TableManager/ Main page that orchestrates all components
  logic/          Pure functions (schedule evaluation, rotation, time utilities)
  state/          Centralized state (useReducer + custom hook)
  types/          TypeScript type definitions (Row, Schedule, DesignSettings)
```
