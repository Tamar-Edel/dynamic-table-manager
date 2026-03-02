# Dynamic Table Manager

A content-management prototype that lets non-technical users control what appears on a public display — and how it looks — with a clear split between content and design.

**Tech:** React 19, TypeScript, Vite, CSS Modules. State: single store (useReducer) + localStorage persistence.

---

## Overview

Operators (e.g. school coordinators, lobby staff) manage rows on a public screen — what appears, when, and how it looks — without code. Rows can be class slots, announcements, or any list; each can be restricted to date/time windows and recurrence. Display settings (font, colors, rotation) are controlled separately.

The product separates two concerns. **Content management** is about what rows exist, what they say, and when they are visible: add, edit, delete, duplicate, reorder, and schedule each row. **Display design** is about how the table appears on the public screen: font, colors, row height, rotation (rows per page and seconds per page), and what to show when no rows are active (placeholder message or hide the table). This split keeps the user's mental model clear: "I manage the list and schedules; I separately control how it looks on the display."

---

## Core Features

- **Row management** — Add, edit, delete, duplicate, and reorder rows via drag-and-drop. Inline text editing (Edit from row menu or when creating a new row).
- **Scheduling** — Per-row schedule: date range, optional time range (or all day), and recurrence (daily, weekly, monthly). Rows without a schedule are always visible.
- **Status indicators** — Each row shows Active, Upcoming, Expired, or Always visible, with an optional short schedule summary so users see at a glance what is on screen.
- **Design panel** — Font family and size, text and background color, row height; rotation (rows per page, seconds per page); behavior when no rows are active (placeholder vs hide table). Panel is a slide-over drawer, hidden by default.
- **Live preview** — Full-screen preview of the public display: only active rows, pagination and rotation, design settings applied. Time simulation lets users pick a date (and optional time) to see what would show at that moment; "Now" resets to real time.

---

## UX Highlights

- **Scheduling is per-row** — Each row has its own "Schedule…" button and modal. Visibility is a row-level concern; the modal keeps the flow focused (type → dates → time → repeat) without cluttering the list.
- **Design panel hidden by default** — Most of the time users work on content and schedules. Design is secondary, so the panel stays closed until "Design Settings" is clicked. When open, it sits beside the table so both can be viewed together.
- **Status visibility** — The colored badge and optional summary on every row answer "is this on screen now?" without opening the modal. That supports quick triage and reduces errors (e.g. fixing an expired row).
- **Complexity hidden** — Edit, Duplicate, and Delete live under a ⋮ menu; only "Schedule…" is always visible. The scheduling modal is a step-by-step form with validation and plain-language errors. Filter tabs (All / Active / Upcoming / Expired) focus the view; when filtered, drag-and-drop is disabled and a short note explains that reordering applies to the full list.
- **Preview time simulation** — Users can answer "what will the display show at 3pm next Tuesday?" by setting date and optional time in the preview toolbar. A banner explains when simulation is active; "Reset to current time" returns to live content.

---

## Architecture Overview (Short)

State is centralized in a single store (useReducer): table name, rows (with optional schedules), and design settings. All updates go through dispatched actions. Scheduling and "is this row active at time T?" are implemented as pure functions in a dedicated logic layer; the same rules drive row badges and the preview. Content state (rows, text, schedules) and display configuration (design settings) are separate. Data is persisted to localStorage and survives refresh.

---

## Assumptions

- **Single table** — One table per display; no multi-table or routing.
- **Non-technical primary user** — School coordinators, lobby staff, etc. Clarity and low cognitive load over power-user features.
- **Single user** — No multi-user collaboration or conflict handling.
- **Same timezone** — Dashboard and public display share the same timezone; no timezone UI.
- **Local persistence** — Data is stored in the browser (localStorage).
- **No authentication** — No login or roles.
- **Desktop-first, modern browser** — No legacy or mobile-specific optimization.

---

## Running the Project

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

**Build for production:**

```bash
npm run build
```

---

## Future Improvements

- **Backend API** — Replace localStorage with load/save via an API for durable, shareable data.
- **Multi-table support** — Multiple tables (e.g. per display or location) with a way to switch and manage them.
- **Authentication and roles** — Control who can edit vs view; optional audit of changes.
- **Clearer reorder UX when filtered** — Explain or support reordering when viewing Active/Upcoming/Expired without confusing the user.
- **Richer recurrence** — e.g. "every two weeks" or "first Monday of month."
- **Performance** — If row count grows, virtualize the list so scrolling and drag-and-drop stay smooth.
