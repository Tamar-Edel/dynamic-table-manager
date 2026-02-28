import { useEffect, useRef, useState } from "react";
import type { Row } from "../../types/row";
import { Button } from "../../ui/Button";
import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";
import { getRowStatusInfo } from "../../logic/scheduleSummary";
import s from "./RowItem.module.css";

export function RowItemSortable(props: {
  row: Row;
  onChangeText: (text: string) => void;
  onClickSchedule: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  initialEditing?: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: props.row.id });
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(props.initialEditing ?? false);
  const [draftText, setDraftText] = useState(props.row.text);

  const statusInfo = getRowStatusInfo(props.row.schedule);

  useEffect(() => {
    if (!menuOpen) return;
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  function startEditing() {
    setDraftText(props.row.text);
    setIsEditing(true);
  }

  function saveEdit() {
    props.onChangeText(draftText);
    setIsEditing(false);
  }

  function cancelEdit() {
    setDraftText(props.row.text);
    setIsEditing(false);
  }

  const badgeText =
    statusInfo.status === "expired"
      ? "Expired"
      : statusInfo.status === "always"
        ? "Always visible"
        : `${statusInfo.label} \u00b7 ${statusInfo.summary}`;

  return (
    <div
      ref={setNodeRef}
      className={`${s.card}${isDragging ? ` ${s.dragging}` : ""}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <div className={s.cardTop}>
        <div
          {...attributes}
          {...listeners}
          className={s.dragHandle}
          title="Drag to reorder"
          aria-label="Drag to reorder"
        />
        {isEditing ? (
          <>
            <input
              ref={inputRef}
              className={s.textInput}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") saveEdit();
                if (e.key === "Escape") cancelEdit();
              }}
              placeholder="Type row content\u2026"
            />
            <div className={s.editActions}>
              <button className={`${s.iconButton} ${s.iconSave}`} onClick={saveEdit} aria-label="Save changes">
                <span className={s.tooltip}>Save changes</span>
                &#x2713;
              </button>
              <button className={`${s.iconButton} ${s.iconCancel}`} onClick={cancelEdit} aria-label="Discard changes">
                <span className={s.tooltip}>Discard changes</span>
                &#x2715;
              </button>
            </div>
          </>
        ) : (
          <span className={s.textDisplay}>
            {props.row.text || <span className={s.textPlaceholder}>Empty — click Edit to add content</span>}
          </span>
        )}
      </div>

      <div className={s.cardBottom}>
        <span className={`${s.badge} ${s[`badge_${statusInfo.status}`]}`}>
          {badgeText}
        </span>

        <div className={s.cardActions}>
          <Button onClick={props.onClickSchedule}>
            Schedule&hellip;
          </Button>

          <div ref={menuRef} className={s.menuWrapper}>
            <button
              className={s.menuTrigger}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Row actions"
            >
              &#x22EF;
            </button>
            {menuOpen && (
              <div className={s.menuDropdown}>
                <button
                  className={s.menuItem}
                  onClick={() => {
                    startEditing();
                    setMenuOpen(false);
                  }}
                >
                  Edit
                </button>
                <button
                  className={s.menuItem}
                  onClick={() => {
                    props.onDuplicate();
                    setMenuOpen(false);
                  }}
                >
                  Duplicate
                </button>
                <button
                  className={`${s.menuItem} ${s.menuItemDanger}`}
                  onClick={() => {
                    if (window.confirm("Delete this row? This action cannot be undone.")) {
                      props.onDelete();
                    }
                    setMenuOpen(false);
                  }}
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
