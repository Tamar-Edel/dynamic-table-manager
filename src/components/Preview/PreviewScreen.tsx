import { useEffect, useMemo, useState } from "react";
import type { Row } from "../../types/row";
import type { DesignSettings } from "../../types/design";
import { isRowActive } from "../../logic/isRowActive";
import { getPageCount, slicePage } from "../../logic/rotation";

/**
 * “טלוויזיה” שמציגה רק active rows ומדפדפת אוטומטית לפי הגדרות rotation
 * המטרה: "מסך ציבורי" שמציג רק שורות פעילות + Rotation.
 * זה החלק שהם הכי אוהבים לראות עובד.
 */
export function PreviewScreen(props: { rows: Row[]; design: DesignSettings }) {
  const [pageIndex, setPageIndex] = useState(0);

  const activeRows = useMemo(() => {
    const now = new Date();
    return props.rows.filter((r) => isRowActive(r, now));
  }, [props.rows]);

  const pageCount = useMemo(() => getPageCount(activeRows.length, props.design.rowsPerPage), [activeRows.length, props.design.rowsPerPage]);

  useEffect(() => {
    setPageIndex(0);
  }, [activeRows.length, props.design.rowsPerPage]);

  useEffect(() => {
    if (activeRows.length === 0) return;
    const ms = Math.max(1, props.design.secondsPerPage) * 1000;
    const t = window.setInterval(() => {
      setPageIndex((p) => (p + 1) % pageCount);
    }, ms);
    return () => window.clearInterval(t);
  }, [activeRows.length, props.design.secondsPerPage, pageCount]);

  if (activeRows.length === 0) {
    if (props.design.emptyStateBehavior === "hideTable") return null;
    return (
      <div style={{ padding: 20, borderRadius: 16, border: "2px dashed #ddd" }}>
        אין כרגע שורות פעילות להצגה.
      </div>
    );
  }

  const pageRows = slicePage(activeRows, pageIndex, props.design.rowsPerPage);

  return (
    <div style={{ border: "1px solid #eee", borderRadius: 16, overflow: "hidden" }}>
      {pageRows.map((r) => (
        <div
          key={r.id}
          style={{
            height: props.design.rowHeightPx,
            display: "flex",
            alignItems: "center",
            padding: "0 14px",
            borderBottom: "1px solid #f1f1f1",
            fontSize: props.design.fontSizePx,
          }}
        >
          {r.text || <span style={{ opacity: 0.6 }}>(Empty)</span>}
        </div>
      ))}
      <div style={{ padding: 10, fontSize: 12, opacity: 0.7 }}>
        Page {pageIndex + 1} / {pageCount}
      </div>
    </div>
  );
}