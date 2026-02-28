import type { DesignSettings } from "../../types/design";
import { SectionTitle } from "../../ui/SectionTitle";
import { Input } from "../../ui/Input";
import { InfoTip } from "../../ui/InfoTip";
import s from "./DesignPanel.module.css";

export function DesignPanel(props: { design: DesignSettings; onChange: (patch: Partial<DesignSettings>) => void }) {
  return (
    <div className={s.panel}>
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
          <InfoTip label="Font size (px)" tip="How large the text appears on screen." />
          <Input
            type="number"
            min={12}
            value={props.design.fontSizePx}
            onChange={(e) => props.onChange({ fontSizePx: Math.max(12, Number(e.target.value || 12)) })}
          />
        </div>
        <div>
          <InfoTip label="Row height (px)" tip="The height of each row on the display." />
          <Input
            type="number"
            min={32}
            value={props.design.rowHeightPx}
            onChange={(e) => props.onChange({ rowHeightPx: Math.max(32, Number(e.target.value || 32)) })}
          />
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
          <InfoTip label="Rows per page" tip="How many rows are visible at once." />
          <Input
            type="number"
            min={1}
            value={props.design.rowsPerPage}
            onChange={(e) => props.onChange({ rowsPerPage: Math.max(1, Number(e.target.value || 1)) })}
          />
        </div>
        <div>
          <InfoTip label="Seconds per page" tip="How long each page stays before advancing." />
          <Input
            type="number"
            min={1}
            value={props.design.secondsPerPage}
            onChange={(e) => props.onChange({ secondsPerPage: Math.max(1, Number(e.target.value || 1)) })}
          />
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
    </div>
  );
}
