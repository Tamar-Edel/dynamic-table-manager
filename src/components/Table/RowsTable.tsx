import type { Row } from "../../types/row";
import { DndContext, closestCenter, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { RowItemSortable } from "./RowItem";
import s from "./RowsTable.module.css";

export function RowsTable(props: {
  rows: Row[];
  onChangeText: (id: string, text: string) => void;
  onClickSchedule: (id: string) => void;
  onDelete: (id: string) => void;
  onReorder: (rows: Row[]) => void;
  onDuplicate: (id: string) => void;
  newRowId?: string | null;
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
    <div className={s.list}>
      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={props.rows.map((r) => r.id)} strategy={verticalListSortingStrategy}>
          {props.rows.map((r) => (
            <RowItemSortable
              key={r.id}
              row={r}
              onChangeText={(text) => props.onChangeText(r.id, text)}
              onClickSchedule={() => props.onClickSchedule(r.id)}
              onDelete={() => props.onDelete(r.id)}
              onDuplicate={() => props.onDuplicate(r.id)}
              initialEditing={r.id === props.newRowId}
            />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
}
