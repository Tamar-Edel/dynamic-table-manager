import type { Row } from "../../types/row";
import { Button } from "../../ui/Button";
import { Hint } from "../../ui/Hint";
import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";
import { scheduleSummary } from "../../logic/scheduleSummary";

/**
 * המטרה: Row שמאפשר Drag&Drop.
 * ה-Drag נעשה רק דרך "ידית" (גריפ) כדי לא להפריע להקלדה באינפוט.
 */
export function RowItemSortable(props: {
  row: Row;
  onChangeText: (text: string) => void;
  onClickSchedule: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: props.row.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    background: isDragging ? "#fff7e6" : "white",
    borderBottom: "1px solid #f1f1f1",
    padding: 10,
    display: "grid",
    gridTemplateColumns: "1fr 200px 220px",
    gap: 10,
    alignItems: "center",
  };

  const hasSchedule = !!props.row.schedule;

  return (
    <div ref={setNodeRef} style={style}>
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        {/* ידית גרירה */}
        <div
          {...attributes}
          {...listeners}
          title="גררי כדי לשנות סדר"
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            border: "1px solid #ddd",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "grab",
            userSelect: "none",
            fontWeight: 900,
          }}
        >
          ⋮⋮
        </div>

        <div style={{ flex: 1 }}>
          <input
            value={props.row.text}
            onChange={(e) => props.onChangeText(e.target.value)}
            placeholder="הקלידי תוכן לשורה…"
            style={{
              width: "100%",
              padding: "8px 10px",
              borderRadius: 10,
              border: "1px solid #ddd",
            }}
          />
          <Hint>{scheduleSummary(props.row.schedule)}</Hint>
        </div>
      </div>

      <div style={{ whiteSpace: "nowrap" }}>
        <Button onClick={props.onClickSchedule}>{hasSchedule ? "Update Schedule" : "Schedule"}</Button>
      </div>

      <div style={{ whiteSpace: "nowrap", display: "flex", gap: 8 }}>
        <Button onClick={props.onDuplicate}>Duplicate</Button>
        <Button onClick={props.onDelete}>Delete</Button>
      </div>
    </div>
  );
}