import { useEffect, useMemo, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { useTableStore } from "../../state/tableStore";
import { RowsTable } from "../Table/RowsTable";
import { Button } from "../../ui/Button";
import { ScheduleModal } from "../Schedule/ScheduleModal";
import { DesignPanel } from "../Design/DesignPanel";
import { PreviewModal } from "../Preview/PreviewModal";
import s from "./TableManagerPage.module.css";

export function TableManagerPage() {
  const { state, dispatch } = useTableStore();

  const [designOpen, setDesignOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const [scheduleRowId, setScheduleRowId] = useState<string | null>(null);
  const [newRowId, setNewRowId] = useState<string | null>(null);

  useEffect(() => {
    if (newRowId) setNewRowId(null);
  }, [newRowId]);

  const scheduleRow = useMemo(() => state.rows.find((r) => r.id === scheduleRowId), [state.rows, scheduleRowId]);

  return (
    <div className={s.page}>
      <div className={s.header}>
        <div>
          <h1 className={s.title}>{state.tableName}</h1>
          <p className={s.subtitle}>Manage what appears on the public screen.</p>
        </div>

        <div className={s.headerActions}>
          <Button onClick={() => setDesignOpen((v) => !v)}>
            {designOpen ? "Hide Design" : "Design Settings"}
          </Button>
          <Button variant="accent" onClick={() => setPreviewOpen(true)}>
            Preview Screen
          </Button>
        </div>
      </div>

      <div className={designOpen ? s.contentWithDesign : s.content}>
        <div>
          <RowsTable
            rows={state.rows}
            onChangeText={(id, text) => dispatch({ type: "updateRowText", id, text })}
            onClickSchedule={(id) => setScheduleRowId(id)}
            onDelete={(id) => dispatch({ type: "deleteRow", id })}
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
          />

          <button
            className={s.addRowBtn}
            onClick={() => {
              const id = uuidv4();
              dispatch({ type: "addRow", row: { id, text: "" } });
              setNewRowId(id);
            }}
          >
            + Add New Row
          </button>
        </div>

        {designOpen && (
          <DesignPanel
            design={state.design}
            onChange={(patch) => dispatch({ type: "updateDesign", patch })}
          />
        )}
      </div>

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
    </div>
  );
}
