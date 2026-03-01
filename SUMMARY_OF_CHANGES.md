# Summary of Changes

## Round 2: Bug Fixes + Remaining Features

### BUG FIX 1 — Hover Actions: `pointer-events: none` When Hidden

- **File:** `src/components/Table/RowItem.module.css`
- **Changes:** Updated `.cardActions` to use `pointer-events: none` when hidden and `pointer-events: auto` on `.card:hover`, `.card:focus-within`, and `.card.menuOpen`. Added `position: relative` and `z-index: 2` so the actions container does not overlap adjacent rows. Added `.menuOpen` hook class.
- **File:** `src/components/Table/RowItem.tsx`
- **Changes:** Applied `menuOpen` class to the card root when the dropdown menu is open so actions stay visible and clickable.

### BUG FIX 2 — Remove Duplicate "+ Add Row" Button

- **File:** `src/components/TableManager/TableManagerPage.tsx`
- **Changes:** Removed the large dashed "+ Add New Row" button at the bottom of the page. The only add-row action at the bottom is now the small "+ Add Row" link in `RowsTable`.
- **File:** `src/components/TableManager/TableManagerPage.module.css`
- **Changes:** Removed `.addRowBtn` styles (replaced with a short comment).

### BUG FIX 3 — "Always visible" Showing Twice

- **File:** `src/components/Table/RowItem.tsx`
- **Changes:** The schedule summary line (gray text below the row) is rendered only when `row.schedule` exists. Wrapped it in `{props.row.schedule && (...)}` and use `scheduleSummary` class for that span.
- **File:** `src/components/Table/RowItem.module.css`
- **Changes:** Added `.scheduleSummary` for the summary text. Rows without a schedule now show only the "Always visible" badge and no summary line.

### FEATURE 1 — Preview: Time Travel / Date Simulation

- **File created:** `src/components/Preview/TimeTravelBar.module.css`
- **Contents:** Styles for the time-travel toolbar (date/time inputs, "Now" button) and the amber simulating banner, including webkit calendar picker and scrollbar.
- **File:** `src/components/Preview/PreviewModal.tsx`
- **Changes:** Added `isSimulating` state; `simDate` and `simTime` are initialized in a `useEffect` when the modal opens. `simulatedTime` is computed only when `isSimulating && simDate` (otherwise `undefined`). "Now" button calls `handleResetToNow()` (resets date/time and sets `isSimulating` to false). Date/time inputs set `isSimulating(true)` on change. Toolbar and banner use `TimeTravelBar.module.css`. PreviewScreen already supported `simulatedTime` and skips the 5s tick when it is provided; no change needed there.

### FEATURE 2 — Design Panel: Slide-Over Drawer

- **File:** `src/components/Design/DesignPanel.module.css`
- **Changes:** Replaced with the spec’s drawer styles: backdrop with `fadeIn`, drawer with `slideIn` from the right, `.drawerHeader`, `.drawerTitle`, `.closeButton`, `.drawerBody` with scrollbar styling, `.section`, `.sectionLabel`, `.formRow`, `.formLabel`, `.formControl`, `.divider`. Kept existing form classes (`.grid`, `.select`, `.colorInput`, `.radioGroup`, `.radioLabel`, `.resetBtn`, `.fieldWarning`) so the form layout still works.
- **File:** `src/components/Design/DesignPanel.tsx`
- **Changes:** Render via `createPortal(..., document.body)` so the panel is mounted at `document.body` and not affected by parent overflow/stacking. Title set to "Display Design". Close button uses `.closeButton` and "×". Removed `visible` state and transition classes; drawer and backdrop animate on mount via CSS.
- **File:** `src/components/TableManager/TableManagerPage.tsx`
- **Changes:** No layout change; main content was already full width. Design panel is fixed over the page, so no split layout was removed.

### FEATURE 3 — Row Inline Edit: Auto-Save, No Save/Cancel Buttons

- **File:** `src/components/Table/RowItem.tsx`
- **Changes:** Enter in edit mode now only calls `saveEdit()` (no longer calls `onSubmitAndAddNext()`). Kept `onBlur` → save and `Escape` → cancel. Input already focused when entering edit mode via existing `useEffect`. No Save/Cancel buttons were present; no button removal. No `.saveButton`/`.cancelButton`/`.editActions` in the CSS module, so no CSS removal.

### FEATURE 4 — Visual Status Indicators on Rows

- **File:** `src/components/Table/RowItem.module.css`
- **Changes:** Replaced old dot classes with `.statusDot.active` (green + pulse), `.statusDot.upcoming` (amber), `.statusDot.expired` (gray), `.statusDot.alwaysVisible` (green, no pulse). Added `.rowTextContent` and `.rowTextContent.inactive` (opacity 0.5). `.scheduleSummary` was added for Bug Fix 3.
- **File:** `src/components/Table/RowItem.tsx`
- **Changes:** Import `isRowActive`. Compute `now`, `hasSchedule`, `active`, `isInactive`; derive `dotClass` from `statusInfo.status` (`"always"` → `"alwaysVisible"`). Status dot uses `${s.statusDot} ${s[dotClass]}` and `title={statusLabel}`. Main text (display + input) wrapped in a div with `rowTextContent` and `inactive` when `isInactive`. Schedule summary still rendered only when `row.schedule` (Bug Fix 3).

### FEATURE 5 — Empty State for Row Table

- **File:** `src/components/Table/RowsTable.module.css`
- **Changes:** Updated empty state layout and added `.emptyTitle`, `.emptyAddButton` (dashed border, gold hover). Adjusted `.emptyState`, `.emptyIcon`, `.emptySubtext` to match spec.
- **File:** `src/components/Table/RowsTable.tsx`
- **Changes:** Added optional `isFiltered` prop. When `rows.length === 0`, render empty state with icon, title ("No rows match this filter" vs "No rows yet"), subtext, and a "+ Add Row" button only when `!isFiltered && onAddRow`. Made `onAddRow` optional; the add-row link below the list is rendered only when `onAddRow` is provided.
- **File:** `src/components/TableManager/TableManagerPage.tsx`
- **Changes:** Pass `isFiltered={isFiltered}` to `RowsTable`. Removed `emptyMessage` and `emptySubtext` (empty state copy is now derived from `isFiltered` inside RowsTable).

### FEATURE 6 — Numeric Validation in Design Panel

- **File:** `src/components/Design/DesignPanel.tsx`
- **Changes:** No code change. Existing `CLAMP` already has `fontSizePx` 8–72, `rowHeightPx` 32–200, `rowsPerPage` 1–50, `secondsPerPage` 1–300. All numeric inputs already have `min`/`max` and `onBlur={() => handleNumericBlur(key)}` to clamp on blur. Confirmed as sufficient for this prototype.

### Verification

- `tsc --noEmit`: **passed** (no TypeScript errors).
- `npm run test`: **passed** (all 8 tests in `scheduleValidation.test.ts`).

### Trade-offs / Decisions

- **Preview time travel:** `simDate`/`simTime` start as `""` and are set in `useEffect` when the modal opens, so the first paint might show empty inputs briefly; this avoids running date logic when the modal is closed.
- **Design panel:** Kept existing form structure (SectionTitle, grid, InfoTip, Input) and only switched to the new drawer layout and portal; did not refactor every field into `.formRow`/`.formLabel`/`.formControl` to limit scope.
- **RowItem status dot:** Status dot is a `div` with `aria-hidden` and `title={statusLabel}` for accessibility.
- **RowsTable empty state:** Copy is driven by `isFiltered` inside RowsTable instead of `emptyMessage`/`emptySubtext` from the parent, so a single empty state handles both filtered and unfiltered cases.
