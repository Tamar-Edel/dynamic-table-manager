import type { DesignSettings } from "../../types/design";
import { SectionTitle } from "../../ui/SectionTitle";
import { Input } from "../../ui/Input";
import { Hint } from "../../ui/Hint";

/**
 * המטרה: Design Panel (מוסתר/מתקפל) שמגדיר תצוגה:
 * - Rotation: rowsPerPage + secondsPerPage
 * - Empty state behavior
 * - Font/Row height (בסיסי)
 */
export function DesignPanel(props: { design: DesignSettings; onChange: (patch: Partial<DesignSettings>) => void }) {
  return (
    <div style={{ border: "1px solid #eee", borderRadius: 16, padding: 12, background: "#fff" }}>
      <SectionTitle>Rotation</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div>
          <Hint>Rows per page</Hint>
          <Input
            type="number"
            min={1}
            value={props.design.rowsPerPage}
            onChange={(e) => props.onChange({ rowsPerPage: Math.max(1, Number(e.target.value || 1)) })}
          />
        </div>
        <div>
          <Hint>Seconds per page</Hint>
          <Input
            type="number"
            min={1}
            value={props.design.secondsPerPage}
            onChange={(e) => props.onChange({ secondsPerPage: Math.max(1, Number(e.target.value || 1)) })}
          />
        </div>
      </div>

      <SectionTitle>Empty state</SectionTitle>
      <div style={{ display: "flex", gap: 10 }}>
        <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <input
            type="radio"
            name="empty"
            checked={props.design.emptyStateBehavior === "placeholder"}
            onChange={() => props.onChange({ emptyStateBehavior: "placeholder" })}
          />
          Placeholder
        </label>

        <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <input
            type="radio"
            name="empty"
            checked={props.design.emptyStateBehavior === "hideTable"}
            onChange={() => props.onChange({ emptyStateBehavior: "hideTable" })}
          />
          Hide table
        </label>
      </div>

      <SectionTitle>Visual</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div>
          <Hint>Font size (px)</Hint>
          <Input
            type="number"
            min={12}
            value={props.design.fontSizePx}
            onChange={(e) => props.onChange({ fontSizePx: Math.max(12, Number(e.target.value || 12)) })}
          />
        </div>
        <div>
          <Hint>Row height (px)</Hint>
          <Input
            type="number"
            min={32}
            value={props.design.rowHeightPx}
            onChange={(e) => props.onChange({ rowHeightPx: Math.max(32, Number(e.target.value || 32)) })}
          />
        </div>
      </div>
    </div>
  );
}