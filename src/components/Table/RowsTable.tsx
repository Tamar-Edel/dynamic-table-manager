import { useEffect, useRef } from "react";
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
  onSubmitAndAddNext: (id: string) => void;
  onAddRow?: () => void;
  newRowId?: string | null;
  disableDrag?: boolean;
  isFiltered?: boolean;
}) {
  function handleDragEnd(event: DragEndEvent) {
    if (props.disableDrag) return;
    const { active, over } = event;
    if (!over) return;
    if (active.id === over.id) return;

    const oldIndex = props.rows.findIndex((r) => r.id === active.id);
    const newIndex = props.rows.findIndex((r) => r.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    props.onReorder(arrayMove(props.rows, oldIndex, newIndex));
  }

  const newRowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (props.newRowId) {
      newRowRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [props.newRowId]);

  if (props.rows.length === 0) {
    const isFiltered = props.isFiltered ?? false;
    return (
      <div className={s.emptyState}>
        <div className={s.emptyIcon}>&#x1F4CB;</div>
        <p className={s.emptyTitle}>
          No active rows at this time.
        </p>
        <p className={s.emptySubtext}>
          {isFiltered
            ? "Try selecting \"All\" to see every row."
            : "Adjust scheduling or preview a different date. Click \"+ Add Row\" to get started."}
        </p>
        {!isFiltered && props.onAddRow && (
          <button className={s.emptyAddButton} onClick={props.onAddRow} type="button">
            + Add Row
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={s.tableWrap}>
      <div className={s.scrollContainer}>
        <div className={s.list}>
          <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={props.rows.map((r) => r.id)} strategy={verticalListSortingStrategy}>
              {props.rows.map((r, index) => (
                <RowItemSortable
                  key={r.id}
                  row={r}
                  onChangeText={(text) => props.onChangeText(r.id, text)}
                  onClickSchedule={() => props.onClickSchedule(r.id)}
                  onDelete={() => props.onDelete(r.id)}
                  onDuplicate={() => props.onDuplicate(r.id)}
                  onSubmitAndAddNext={() => props.onSubmitAndAddNext(r.id)}
                  initialEditing={r.id === props.newRowId}
                  disableDrag={props.disableDrag}
                  isLastRow={index === props.rows.length - 1}
                  menuOpensUp={index === props.rows.length - 1 && props.rows.length >= 2}
                  refCallback={r.id === props.newRowId ? (el) => { newRowRef.current = el; } : undefined}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      </div>
      {props.onAddRow && (
        <div className={s.addRowFooter}>
          <button className={s.addRowLink} onClick={props.onAddRow} type="button">
            + Add Row
          </button>
        </div>
      )}
    </div>
  );
}
