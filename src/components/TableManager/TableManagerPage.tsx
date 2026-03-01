import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import type { Row } from "../../types/row";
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

function getRowFilter(row: Row, now: Date): FilterTab {
  if (!row.schedule) return "active";
  if (isRowActive(row, now)) return "active";
  const status = getScheduleStatus(row.schedule, now);
  return status === "expired" ? "expired" : "upcoming";
}

export function TableManagerPage() {
  const { state, dispatch, resetToDefaults } = useTableStore();

  const [designOpen, setDesignOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [scheduleRowId, setScheduleRowId] = useState<string | null>(null);
  const [newRowId, setNewRowId] = useState<string | null>(null);

  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(state.tableName);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const [deletedEntry, setDeletedEntry] = useState<{ row: Row; index: number } | null>(null);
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
    if (state.rows.length === 0 && !deletedEntry) {
      const id = uuidv4();
      dispatch({ type: "addRow", row: { id, text: "" } });
      setNewRowId(id);
    }
  }, [state.rows.length, dispatch, deletedEntry]);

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
    setDeletedEntry({ row, index: idx });
  }

  const handleUndoDelete = useCallback(() => {
    if (!deletedEntry) return;
    const { row, index } = deletedEntry;
    const anchorId = state.rows[index - 1]?.id;
    if (anchorId) {
      dispatch({ type: "addRow", row, insertAfterId: anchorId });
    } else if (state.rows.length > 0) {
      dispatch({ type: "reorderRows", rows: [row, ...state.rows] });
    } else {
      dispatch({ type: "addRow", row });
    }
    setDeletedEntry(null);
  }, [deletedEntry, state.rows, dispatch]);

  const handleDismissToast = useCallback(() => setDeletedEntry(null), []);

  const TABS: { key: FilterTab; label: string }[] = [
    { key: "all", label: "All" },
    { key: "active", label: "Active" },
    { key: "upcoming", label: "Upcoming" },
    { key: "expired", label: "Expired" },
  ];

  return (
    <div className={s.page}>
      <div className={s.header}>
        <div>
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

      {deletedEntry && (
        <Toast
          key={deletedEntry.row.id}
          message="Row deleted"
          onUndo={handleUndoDelete}
          onDismiss={handleDismissToast}
        />
      )}
    </div>
  );
}
