import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Row } from "../../types/row";
import type { DesignSettings } from "../../types/design";
import { isRowActive } from "../../logic/isRowActive";
import { getPageCount, slicePage } from "../../logic/rotation";
import s from "./PreviewScreen.module.css";

export function PreviewScreen(props: {
  rows: Row[];
  design: DesignSettings;
  tableName: string;
  simulatedTime?: Date;
}) {
  const [pageIndex, setPageIndex] = useState(0);
  const [tick, setTick] = useState(0);
  const [fadeKey, setFadeKey] = useState(0);
  const prevPage = useRef(0);

  const now = useMemo(() => {
    void tick;
    return props.simulatedTime ?? new Date();
  }, [props.simulatedTime, tick]);

  const activeRows = useMemo(() => {
    return props.rows.filter((r) => isRowActive(r, now));
  }, [props.rows, now]);

  const rowsToDisplay = useMemo(() => {
    if (activeRows.length === 1 && activeRows[0].text.trim() === "") return [];
    return activeRows;
  }, [activeRows]);

  const pageCount = useMemo(() => getPageCount(rowsToDisplay.length, props.design.rowsPerPage), [rowsToDisplay.length, props.design.rowsPerPage]);

  useEffect(() => {
    if (props.simulatedTime) return;
    const t = window.setInterval(() => setTick((k) => k + 1), 5_000);
    return () => window.clearInterval(t);
  }, [props.simulatedTime]);

  useEffect(() => {
    if (rowsToDisplay.length === 0) return;
    const ms = Math.max(1, props.design.secondsPerPage) * 1000;
    const t = window.setInterval(() => {
      setPageIndex((p) => (p + 1) % pageCount);
    }, ms);
    return () => window.clearInterval(t);
  }, [rowsToDisplay.length, props.design.secondsPerPage, pageCount]);

  useEffect(() => {
    if (pageIndex !== prevPage.current) {
      setFadeKey((k) => k + 1);
      prevPage.current = pageIndex;
    }
  }, [pageIndex]);

  const previewVars = {
    "--preview-font": props.design.fontFamily,
    "--preview-font-size": `${props.design.fontSizePx}px`,
    "--preview-text-color": props.design.textColor,
    "--preview-row-height": `${props.design.rowHeightPx}px`,
  } as CSSProperties;

  if (rowsToDisplay.length === 0) {
    return (
      <div className={s.screen} style={previewVars}>
        <div className={s.stage}>
          <div className={s.tableTitle}>{props.tableName}</div>
          {props.design.emptyStateBehavior === "hideTable" ? (
            <div className={s.emptyHidden}>
              The table is currently hidden because no rows are active.
              <br />
              <span className={s.emptyHiddenSub}>
                On the public screen, nothing would be displayed.
              </span>
            </div>
          ) : (
            <div className={s.emptyPlaceholder}>
              <span className={s.emptyIcon}>&#x25C7;</span>
              <span className={s.emptyTitle}>No active rows at this time.</span>
              <span className={s.emptySub}>Adjust scheduling or preview a different date.</span>
            </div>
          )}
          <div className={s.activeCounter}>
            Showing 0 of {props.rows.length} row{props.rows.length !== 1 ? "s" : ""} active
          </div>
        </div>
      </div>
    );
  }

  const safePageIndex = pageIndex % pageCount;
  const pageRows = slicePage(rowsToDisplay, safePageIndex, props.design.rowsPerPage);

  return (
    <div className={s.screen} style={previewVars}>
      <div className={s.stage}>
        <div className={s.tableTitle}>{props.tableName}</div>
        <div className={s.pageContainer} key={fadeKey}>
          {pageRows.map((r) => (
            <div key={r.id} className={s.rowCard}>
              <span className={s.rowText}>
                {r.text || <span className={s.emptyRowText}>(Empty row)</span>}
              </span>
            </div>
          ))}
        </div>
        <div className={s.pageIndicator}>
          Page {safePageIndex + 1} / {pageCount} &middot; {props.design.secondsPerPage}s
        </div>
        <div className={s.activeCounter}>
          Showing {rowsToDisplay.length} of {props.rows.length} rows active
        </div>
      </div>
    </div>
  );
}
