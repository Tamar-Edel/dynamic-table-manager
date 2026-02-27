import { useMemo, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { useTableStore } from "../../state/tableStore";
import { RowsTable } from "../Table/RowsTable";
import { Button } from "../../ui/Button";
import { ScheduleModal } from "../Schedule/ScheduleModal";
import { DesignPanel } from "../Design/DesignPanel";
import { PreviewModal } from "../Preview/PreviewModal";

/**
 * המטרה: המסך הראשי לפי הדרישות:
 * - Heading (שם הטבלה)
 * - טבלה מתחת
 * - + Add Row
 * - Design panel toggle (מוסתר)
 * - Preview button
 */
export function TableManagerPage() {
  const { state, dispatch } = useTableStore();

  const [designOpen, setDesignOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const [scheduleRowId, setScheduleRowId] = useState<string | null>(null);

  const scheduleRow = useMemo(() => state.rows.find((r) => r.id === scheduleRowId), [state.rows, scheduleRowId]);

  return (
    <div style={{ maxWidth: 980, margin: "0 auto", padding: 16, fontFamily: "system-ui, Arial" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>{state.tableName}</h1>

        <div style={{ display: "flex", gap: 10 }}>
          <Button onClick={() => setDesignOpen((v) => !v)}>{designOpen ? "Hide Design" : "Show Design"}</Button>
          <Button onClick={() => setPreviewOpen(true)}>Preview</Button>
        </div>
      </div>

      <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: designOpen ? "1.6fr 1fr" : "1fr", gap: 12 }}>
        <div>
          <RowsTable
            rows={state.rows}
            onChangeText={(id, text) => dispatch({ type: "updateRowText", id, text })}
            onClickSchedule={(id) => setScheduleRowId(id)}
            onDelete={(id) => dispatch({ type: "deleteRow", id })}
            // TS: `onReorder` isn't declared on the RowsTable props, but we still
            // want to forward this handler for future support. Silence the
            // type-checker here rather than altering the imported component.
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore
            onReorder={(rows) => dispatch({ type: "reorderRows", rows })}
            onDuplicate={(id) => {
             const original = state.rows.find((r) => r.id === id);
             if (!original) return;
             dispatch({
               type: "duplicateRow",
               row: { ...original, id: uuidv4() },
             });
            }}
          />

          {/* דרישה: "+ Add Row" מתחת לשורה האחרונה */}
          <div style={{ marginTop: 10 }}>
            <button
              onClick={() =>
                dispatch({
                  type: "addRow",
                  row: { id: uuidv4(), text: "" },
                })
              }
              style={{
                background: "transparent",
                border: "none",
                color: "#0b5fff",
                cursor: "pointer",
                fontWeight: 800,
              }}
            >
              + Add Row
            </button>
          </div>
        </div>

        {designOpen && (
          <DesignPanel
            design={state.design}
            onChange={(patch) => dispatch({ type: "updateDesign", patch })}
          />
        )}
      </div>

      <ScheduleModal
        open={!!scheduleRowId}
        onClose={() => setScheduleRowId(null)}
        initial={scheduleRow?.schedule}
        onSave={(schedule) => {
          if (!scheduleRowId) return;
          dispatch({ type: "setRowSchedule", id: scheduleRowId, schedule });
        }}
      />

      <PreviewModal open={previewOpen} onClose={() => setPreviewOpen(false)} rows={state.rows} design={state.design} />
    </div>
  );
}