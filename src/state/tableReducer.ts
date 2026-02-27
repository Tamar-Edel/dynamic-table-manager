import type { Row } from "../types/row";
import type { Schedule } from "../types/schedule";
import type { DesignSettings } from "../types/design";

/**
 * המטרה: להגדיר State אחד ברור לכל המסך.
 * separation:
 * - rows (תוכן)
 * - design (תצוגה)
 */
export type TableState = {
  tableName: string;
  rows: Row[];
  design: DesignSettings;
};

export type Action =
  | { type: "setTableName"; name: string }
  | { type: "addRow"; row: Row }
  | { type: "updateRowText"; id: string; text: string }
  | { type: "deleteRow"; id: string }
  | { type: "duplicateRow"; row: Row } // row כבר מגיע מוכן עם id חדש
  | { type: "setRowSchedule"; id: string; schedule?: Schedule }
  | { type: "reorderRows"; rows: Row[] }
  | { type: "updateDesign"; patch: Partial<DesignSettings> };

export function tableReducer(state: TableState, action: Action): TableState {
  switch (action.type) {
    case "setTableName":
      return { ...state, tableName: action.name };

    case "addRow":
      return { ...state, rows: [...state.rows, action.row] };

    case "updateRowText":
      return {
        ...state,
        rows: state.rows.map((r) => (r.id === action.id ? { ...r, text: action.text } : r)),
      };

    case "deleteRow":
      return { ...state, rows: state.rows.filter((r) => r.id !== action.id) };

    case "duplicateRow":
      return { ...state, rows: [...state.rows, action.row] };

    case "setRowSchedule":
      return {
        ...state,
        rows: state.rows.map((r) => (r.id === action.id ? { ...r, schedule: action.schedule } : r)),
      };

    case "reorderRows":
      return { ...state, rows: action.rows };

    case "updateDesign":
      return { ...state, design: { ...state.design, ...action.patch } };

    default:
      return state;
  }
}