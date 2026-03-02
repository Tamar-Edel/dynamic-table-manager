import { useEffect, useRef, useState } from "react";
import type { Row } from "../../types/row";
import { Button } from "../../ui/Button";
import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";
import { isRowActive } from "../../logic/isRowActive";
import { getRowStatusInfo } from "../../logic/scheduleSummary";
import s from "./RowItem.module.css";

export function RowItemSortable(props: {
  row: Row;
  onChangeText: (text: string) => void;
  onClickSchedule: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onSubmitAndAddNext: () => void;
  initialEditing?: boolean;
  disableDrag?: boolean;
  isLastRow?: boolean;
  menuOpensUp?: boolean;
  refCallback?: (el: HTMLDivElement | null) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: props.row.id,
    disabled: props.disableDrag,
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(props.initialEditing ?? false);
  const [draftText, setDraftText] = useState(props.row.text);
  const savingRef = useRef(false);

  const now = new Date();
  const statusInfo = getRowStatusInfo(props.row.schedule, now);
  const hasSchedule = !!props.row.schedule;
  const active = isRowActive(props.row, now);
  const isInactive = hasSchedule && !active;

  const displayStatus = statusInfo.status;
  const displayLabel = statusInfo.label;

  const dotClass =
    displayStatus === "always" ? "alwaysVisible" : displayStatus;
  const statusTooltip =
    displayStatus === "active"
      ? "This row is currently visible on the display."
      : displayStatus === "upcoming"
        ? "This row is scheduled to appear in the future."
        : displayStatus === "expired"
          ? "This row's schedule has ended."
          : "No schedule set — always shown.";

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
    if (savingRef.current) return;
    savingRef.current = true;
    props.onChangeText(draftText);
    setIsEditing(false);
    savingRef.current = false;
  }

  function cancelEdit() {
    setDraftText(props.row.text);
    setIsEditing(false);
  }

  const mergeRef = (node: HTMLDivElement | null) => {
    setNodeRef(node);
    props.refCallback?.(node);
  };

  return (
    <div
      ref={mergeRef}
      className={`${s.card}${isDragging ? ` ${s.dragging}` : ""}${menuOpen ? ` ${s.menuOpen}` : ""}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <div className={s.cardTop}>
        {!props.disableDrag && (
          <div
            {...attributes}
            {...listeners}
            className={s.dragHandle}
            title="Drag to reorder"
            aria-label="Drag to reorder"
          />
        )}

        <div className={`${s.statusDot} ${s[dotClass]}`} title={statusTooltip} aria-hidden />

        <div className={s.cardContent}>
          <div className={`${s.rowTextContent}${isInactive ? ` ${s.inactive}` : ""}`}>
            {isEditing ? (
              <input
                ref={inputRef}
                className={s.textInput}
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (props.isLastRow) {
                      if (savingRef.current) return;
                      savingRef.current = true;
                      props.onChangeText(draftText);
                      setIsEditing(false);
                      savingRef.current = false;
                      props.onSubmitAndAddNext();
                    } else {
                      saveEdit();
                    }
                  }
                  if (e.key === "Escape") cancelEdit();
                }}
                onBlur={saveEdit}
                placeholder="Type row content\u2026"
              />
            ) : (
              <span className={s.textDisplay}>
                {props.row.text || <span className={s.textPlaceholder}>Empty</span>}
              </span>
            )}
          </div>

          <div className={s.summaryLine}>
            <span className={`${s.badge} ${s[`badge_${displayStatus}`]}`}>
              {displayLabel}
            </span>
            {props.row.schedule && (
              <span className={s.scheduleSummary}>{statusInfo.summary}</span>
            )}
          </div>
        </div>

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
              <div className={`${s.menuDropdown}${props.menuOpensUp ? ` ${s.menuDropdownUp}` : ""}`}>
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
                    if (window.confirm("Delete this row?")) {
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
