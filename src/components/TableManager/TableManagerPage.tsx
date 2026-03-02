import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import type { Row } from "../../types/row";
import type { DesignSettings } from "../../types/design";
import { useTableStore } from "../../state/tableStore";
import { isRowActive } from "../../logic/isRowActive";
import { getScheduleStatus } from "../../logic/scheduleValidation";
import { RowsTable } from "../Table/RowsTable";
import { Button } from "../../ui/Button";
import { Toast } from "../../ui/Toast";
import { ScheduleModal } from "../Schedule/ScheduleModal";
import { DesignPanel } from "../Design/DesignPanel";
import { PreviewModal } from "../Preview/PreviewModal";
import s from "./TableManagerPage.module.css";

type FilterTab = "all" | "active" | "upcoming" | "expired";

type UndoToast =
  | { kind: "delete"; row: Row; index: number }
  | { kind: "clearAll"; rows: Row[] }
  | { kind: "resetDesign"; design: DesignSettings };

function getRowFilter(row: Row, now: Date): FilterTab {
  if (!row.schedule) return "active";
  if (isRowActive(row, now)) return "active";
  const status = getScheduleStatus(row.schedule, now);
  return status === "expired" ? "expired" : "upcoming";
}

export function TableManagerPage() {
  const { state, dispatch } = useTableStore();

  const [designOpen, setDesignOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [scheduleRowId, setScheduleRowId] = useState<string | null>(null);
  const [newRowId, setNewRowId] = useState<string | null>(null);

  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(state.tableName);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const titleMenuRef = useRef<HTMLDivElement>(null);
  const [titleMenuOpen, setTitleMenuOpen] = useState(false);

  const [undoToast, setUndoToast] = useState<UndoToast | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");

  useEffect(() => {
    if (newRowId) setNewRowId(null);
  }, [newRowId]);

  useEffect(() => {
    if (editingTitle) {
      titleInputRef.current?.focus();
      titleInputRef.current?.select();
    }
  }, [editingTitle]);

  useEffect(() => {
    if (state.rows.length === 0 && !undoToast) {
      const id = uuidv4();
      dispatch({ type: "addRow", row: { id, text: "" } });
      setNewRowId(id);
    }
  }, [state.rows.length, dispatch, undoToast]);

  const scheduleRow = useMemo(() => state.rows.find((r) => r.id === scheduleRowId), [state.rows, scheduleRowId]);

  const now = useMemo(() => new Date(), []);
  const counts = useMemo(() => {
    const c = { all: state.rows.length, active: 0, upcoming: 0, expired: 0 };
    for (const row of state.rows) {
      const bucket = getRowFilter(row, now);
      c[bucket]++;
    }
    return c;
  }, [state.rows, now]);

  const filteredRows = useMemo(() => {
    if (activeFilter === "all") return state.rows;
    return state.rows.filter((r) => getRowFilter(r, now) === activeFilter);
  }, [state.rows, activeFilter, now]);

  const isFiltered = activeFilter !== "all";

  function handleSubmitAndAddNext(rowId: string) {
    const id = uuidv4();
    dispatch({ type: "addRow", row: { id, text: "" }, insertAfterId: rowId });
    setNewRowId(id);
  }

  function handleAddRow() {
    const id = uuidv4();
    dispatch({ type: "addRow", row: { id, text: "" } });
    setNewRowId(id);
  }

  function startTitleEdit() {
    setDraftTitle(state.tableName);
    setEditingTitle(true);
  }

  function saveTitleEdit() {
    const trimmed = draftTitle.trim();
    if (trimmed) dispatch({ type: "setTableName", name: trimmed });
    setEditingTitle(false);
  }

  function cancelTitleEdit() {
    setDraftTitle(state.tableName);
    setEditingTitle(false);
  }

  function handleDelete(id: string) {
    const idx = state.rows.findIndex((r) => r.id === id);
    const row = state.rows[idx];
    if (!row) return;
    dispatch({ type: "deleteRow", id });
    setUndoToast({ kind: "delete", row, index: idx });
  }

  function handleClearAllRows() {
    if (!window.confirm("Clear all rows? You can undo this action.")) return;
    setUndoToast({ kind: "clearAll", rows: [...state.rows] });
    dispatch({ type: "clearAllRows" });
    setTitleMenuOpen(false);
  }

  function handleResetDesign() {
    if (!window.confirm("Reset all design settings to defaults? You can undo this action.")) return;
    setUndoToast({ kind: "resetDesign", design: { ...state.design } });
    dispatch({ type: "resetDesign" });
    setTitleMenuOpen(false);
  }

  const handleUndo = useCallback(() => {
    if (!undoToast) return;
    switch (undoToast.kind) {
      case "delete": {
        const { row, index } = undoToast;
        const anchorId = state.rows[index - 1]?.id;
        if (anchorId) {
          dispatch({ type: "addRow", row, insertAfterId: anchorId });
        } else if (state.rows.length > 0) {
          dispatch({ type: "reorderRows", rows: [row, ...state.rows] });
        } else {
          dispatch({ type: "addRow", row });
        }
        break;
      }
      case "clearAll":
        dispatch({ type: "reorderRows", rows: undoToast.rows });
        break;
      case "resetDesign":
        dispatch({ type: "updateDesign", patch: undoToast.design });
        break;
    }
    setUndoToast(null);
  }, [undoToast, state.rows, dispatch]);

  const handleDismissToast = useCallback(() => setUndoToast(null), []);

  useEffect(() => {
    if (!titleMenuOpen) return;
    function handleClick(e: MouseEvent) {
      if (titleMenuRef.current && !titleMenuRef.current.contains(e.target as Node)) {
        setTitleMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [titleMenuOpen]);

  const TABS: { key: FilterTab; label: string }[] = [
    { key: "all", label: "All" },
    { key: "active", label: "Active" },
    { key: "upcoming", label: "Upcoming" },
    { key: "expired", label: "Expired" },
  ];

  const toastMessage = undoToast
    ? undoToast.kind === "delete"
      ? "Row deleted"
      : undoToast.kind === "clearAll"
        ? "All rows cleared"
        : "Design settings reset"
    : "";

  return (
    <div className={s.page}>
      <div className={s.stickyHeader}>
        <div className={s.header}>
          <div>
            <div className={s.titleRow}>
              {editingTitle ? (
                <input
                  ref={titleInputRef}
                  className={s.titleInput}
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveTitleEdit();
                    if (e.key === "Escape") cancelTitleEdit();
                  }}
                  onBlur={saveTitleEdit}
                />
              ) : (
                <h1 className={s.title} onClick={startTitleEdit} title="Click to rename">
                  {state.tableName}
                  <span className={s.pencilIcon} aria-hidden="true">&#x270E;</span>
                </h1>
              )}
              <div ref={titleMenuRef} className={s.titleMenuWrap}>
                <button
                  type="button"
                  className={s.titleMenuBtn}
                  onClick={() => setTitleMenuOpen((v) => !v)}
                  aria-label="Table actions"
                  aria-expanded={titleMenuOpen}
                >
                  &#x22EF;
                </button>
                {titleMenuOpen && (
                  <div className={s.titleMenuDropdown}>
                    <button type="button" className={s.titleMenuItem} onClick={() => { startTitleEdit(); setTitleMenuOpen(false); }}>
                      Rename table
                    </button>
                    <button type="button" className={s.titleMenuItem} onClick={handleClearAllRows}>
                      Clear all rows
                    </button>
                    <button type="button" className={s.titleMenuItem} onClick={handleResetDesign}>
                      Reset design settings
                    </button>
                  </div>
                )}
              </div>
            </div>
            <p className={s.subtitle}>Manage what appears on the public screen.</p>
          </div>

          <div className={s.headerActions}>
            <Button onClick={() => setDesignOpen((v) => !v)}>
              Design Settings
            </Button>
            <Button variant="accent" onClick={() => setPreviewOpen(true)}>
              Preview Screen
            </Button>
          </div>
        </div>

        <div className={s.filterBar}>
          {TABS.map((tab) => (
            <button
              key={tab.key}
              className={`${s.filterTab}${activeFilter === tab.key ? ` ${s.filterTabActive}` : ""}`}
              onClick={() => setActiveFilter(tab.key)}
            >
              {tab.label}
              <span className={s.filterCount}>{counts[tab.key]}</span>
            </button>
          ))}
        </div>
      </div>

      <main className={s.mainContent}>
      {isFiltered && (
        <p className={s.filterNote}>
          Showing filtered view — drag &amp; drop reordering is disabled
        </p>
      )}

      <RowsTable
        rows={filteredRows}
        onChangeText={(id, text) => dispatch({ type: "updateRowText", id, text })}
        onClickSchedule={(id) => setScheduleRowId(id)}
        onDelete={handleDelete}
        onReorder={(rows) => dispatch({ type: "reorderRows", rows })}
        newRowId={newRowId}
        onDuplicate={(id) => {
          const original = state.rows.find((r) => r.id === id);
          if (!original) return;
          dispatch({
            type: "duplicateRow",
            afterId: id,
            row: { ...original, id: uuidv4() },
          });
        }}
        onSubmitAndAddNext={handleSubmitAndAddNext}
        onAddRow={handleAddRow}
        disableDrag={isFiltered}
        isFiltered={isFiltered}
      />
      </main>

      <DesignPanel
        design={state.design}
        onChange={(patch) => dispatch({ type: "updateDesign", patch })}
        open={designOpen}
        onClose={() => setDesignOpen(false)}
      />

      <ScheduleModal
        key={scheduleRowId ?? "closed"}
        open={!!scheduleRowId}
        onClose={() => setScheduleRowId(null)}
        initial={scheduleRow?.schedule}
        rowText={scheduleRow?.text}
        onSave={(schedule) => {
          if (!scheduleRowId) return;
          dispatch({ type: "setRowSchedule", id: scheduleRowId, schedule });
        }}
      />

      <PreviewModal open={previewOpen} onClose={() => setPreviewOpen(false)} rows={state.rows} design={state.design} tableName={state.tableName} />

      {undoToast && (
        <Toast
          key={undoToast.kind === "delete" ? undoToast.row.id : undoToast.kind === "clearAll" ? "clearAll" : "resetDesign"}
          message={toastMessage}
          onUndo={handleUndo}
          onDismiss={handleDismissToast}
          duration={5000}
        />
      )}
    </div>
  );
}
