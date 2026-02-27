import type { Row } from "../../types/row";
import { DndContext, closestCenter, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { RowItemSortable } from "./RowItem";

/**
 * המטרה: טבלה עם Drag&Drop לסידור ידני (Manual reorder).
 * זה עונה ישירות על הדרישה: Rows should support manual reordering.
 */
export function RowsTable(props: {
  rows: Row[];
  onChangeText: (id: string, text: string) => void;
  onClickSchedule: (id: string) => void;
  onDelete: (id: string) => void;
  onReorder: (rows: Row[]) => void;
  onDuplicate: (id: string) => void;
}) {
  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;
    if (active.id === over.id) return;

    const oldIndex = props.rows.findIndex((r) => r.id === active.id);
    const newIndex = props.rows.findIndex((r) => r.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    props.onReorder(arrayMove(props.rows, oldIndex, newIndex));
  }

  return (
    <div style={{ border: "1px solid #eee", borderRadius: 12, overflow: "hidden" }}>
      <div style={{ background: "#fafafa", padding: 10, display: "grid", gridTemplateColumns: "1fr 200px 220px", gap: 10, fontWeight: 800 }}>
        <div>Content</div>
        <div>Schedule</div>
        <div>Actions</div>
      </div>

      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={props.rows.map((r) => r.id)} strategy={verticalListSortingStrategy}>
          <div>
            {props.rows.map((r) => (
              <RowItemSortable
                key={r.id}
                row={r}
                onChangeText={(text) => props.onChangeText(r.id, text)}
                onClickSchedule={() => props.onClickSchedule(r.id)}
                onDelete={() => props.onDelete(r.id)}
                onDuplicate={() => props.onDuplicate(r.id)} 
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}