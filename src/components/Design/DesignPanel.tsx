import { useState } from "react";
import { createPortal } from "react-dom";
import type { DesignSettings } from "../../types/design";
import { SectionTitle } from "../../ui/SectionTitle";
import { Input } from "../../ui/Input";
import { InfoTip } from "../../ui/InfoTip";
import s from "./DesignPanel.module.css";

export const DEFAULT_DESIGN: DesignSettings = {
  fontFamily: "'Playfair Display', serif",
  fontSizePx: 24,
  rowHeightPx: 48,
  textColor: "#F5F5F5",
  backgroundColor: "#1A1A1A",
  rowsPerPage: 5,
  secondsPerPage: 6,
  emptyStateBehavior: "placeholder",
};

const CLAMP = {
  fontSizePx: { min: 8, max: 72 },
  rowHeightPx: { min: 32, max: 200 },
  rowsPerPage: { min: 1, max: 50 },
  secondsPerPage: { min: 1, max: 300 },
} as const;

type ClampKey = keyof typeof CLAMP;

function clamp(val: number, key: ClampKey): number {
  return Math.min(CLAMP[key].max, Math.max(CLAMP[key].min, val));
}

export function DesignPanel(props: {
  design: DesignSettings;
  onChange: (patch: Partial<DesignSettings>) => void;
  open: boolean;
  onClose: () => void;
}) {
  const [warnings, setWarnings] = useState<Partial<Record<ClampKey, string>>>({});

  if (!props.open) return null;

  function handleNumericChange(key: ClampKey, raw: string) {
    const val = Number(raw || CLAMP[key].min);
    if (val < CLAMP[key].min || val > CLAMP[key].max) {
      setWarnings((w) => ({ ...w, [key]: `Must be ${CLAMP[key].min}–${CLAMP[key].max}` }));
    } else {
      setWarnings((w) => ({ ...w, [key]: undefined }));
    }
    props.onChange({ [key]: val });
  }

  function handleNumericBlur(key: ClampKey) {
    const clamped = clamp(props.design[key], key);
    if (clamped !== props.design[key]) {
      props.onChange({ [key]: clamped });
    }
    setWarnings((w) => ({ ...w, [key]: undefined }));
  }

  return createPortal(
    <>
      <div className={s.backdrop} onClick={props.onClose} />
      <div className={s.drawer} role="dialog" aria-label="Design settings">
        <div className={s.drawerHeader}>
          <h2 className={s.drawerTitle}>Display Design</h2>
          <button className={s.closeButton} onClick={props.onClose} aria-label="Close design panel" type="button">
            ×
          </button>
        </div>

        <div className={s.drawerBody}>
          <SectionTitle>Text Appearance</SectionTitle>
          <div className={s.grid}>
            <div>
              <InfoTip label="Font family" tip="The typeface used on the public display." />
              <select
                className={s.select}
                value={props.design.fontFamily}
                onChange={(e) => props.onChange({ fontFamily: e.target.value })}
              >
                <option value="'Playfair Display', serif">Playfair Display</option>
                <option value="system-ui, sans-serif">System (default)</option>
                <option value="Arial, sans-serif">Arial</option>
                <option value="Helvetica, sans-serif">Helvetica</option>
                <option value="Georgia, serif">Georgia</option>
                <option value="'Times New Roman', serif">Times New Roman</option>
                <option value="'Courier New', monospace">Courier New</option>
                <option value="Verdana, sans-serif">Verdana</option>
                <option value="Tahoma, sans-serif">Tahoma</option>
              </select>
            </div>
            <div>
              <InfoTip label="Font size (px)" tip={`${CLAMP.fontSizePx.min}–${CLAMP.fontSizePx.max}px`} />
              <Input
                type="number"
                min={CLAMP.fontSizePx.min}
                max={CLAMP.fontSizePx.max}
                value={props.design.fontSizePx}
                onChange={(e) => handleNumericChange("fontSizePx", e.target.value)}
                onBlur={() => handleNumericBlur("fontSizePx")}
              />
              {warnings.fontSizePx && <span className={s.fieldWarning}>{warnings.fontSizePx}</span>}
            </div>
            <div>
              <InfoTip label="Row height (px)" tip={`${CLAMP.rowHeightPx.min}–${CLAMP.rowHeightPx.max}px`} />
              <Input
                type="number"
                min={CLAMP.rowHeightPx.min}
                max={CLAMP.rowHeightPx.max}
                value={props.design.rowHeightPx}
                onChange={(e) => handleNumericChange("rowHeightPx", e.target.value)}
                onBlur={() => handleNumericBlur("rowHeightPx")}
              />
              {warnings.rowHeightPx && <span className={s.fieldWarning}>{warnings.rowHeightPx}</span>}
            </div>
            <div>
              <InfoTip label="Text color" tip="Color of the text on the display." />
              <input
                type="color"
                className={s.colorInput}
                value={props.design.textColor}
                onChange={(e) => props.onChange({ textColor: e.target.value })}
              />
            </div>
            <div>
              <InfoTip label="Background" tip="Background color of the display area." />
              <input
                type="color"
                className={s.colorInput}
                value={props.design.backgroundColor}
                onChange={(e) => props.onChange({ backgroundColor: e.target.value })}
              />
            </div>
          </div>

          <SectionTitle>Rotation Behavior</SectionTitle>
          <div className={s.grid}>
            <div>
              <InfoTip label="Rows per page" tip={`${CLAMP.rowsPerPage.min}–${CLAMP.rowsPerPage.max}`} />
              <Input
                type="number"
                min={CLAMP.rowsPerPage.min}
                max={CLAMP.rowsPerPage.max}
                value={props.design.rowsPerPage}
                onChange={(e) => handleNumericChange("rowsPerPage", e.target.value)}
                onBlur={() => handleNumericBlur("rowsPerPage")}
              />
              {warnings.rowsPerPage && <span className={s.fieldWarning}>{warnings.rowsPerPage}</span>}
            </div>
            <div>
              <InfoTip label="Seconds per page" tip={`${CLAMP.secondsPerPage.min}–${CLAMP.secondsPerPage.max}s`} />
              <Input
                type="number"
                min={CLAMP.secondsPerPage.min}
                max={CLAMP.secondsPerPage.max}
                value={props.design.secondsPerPage}
                onChange={(e) => handleNumericChange("secondsPerPage", e.target.value)}
                onBlur={() => handleNumericBlur("secondsPerPage")}
              />
              {warnings.secondsPerPage && <span className={s.fieldWarning}>{warnings.secondsPerPage}</span>}
            </div>
          </div>

          <SectionTitle>When No Active Rows</SectionTitle>
          <div className={s.radioGroup}>
            <label className={s.radioLabel}>
              <input
                type="radio"
                name="empty"
                checked={props.design.emptyStateBehavior === "placeholder"}
                onChange={() => props.onChange({ emptyStateBehavior: "placeholder" })}
              />
              Show placeholder message
            </label>

            <label className={s.radioLabel}>
              <input
                type="radio"
                name="empty"
                checked={props.design.emptyStateBehavior === "hideTable"}
                onChange={() => props.onChange({ emptyStateBehavior: "hideTable" })}
              />
              Hide the table entirely
            </label>
          </div>

          <button
            className={s.resetBtn}
            onClick={() => props.onChange(DEFAULT_DESIGN)}
          >
            Reset to defaults
          </button>
        </div>
      </div>
    </>,
    document.body
  );
}
