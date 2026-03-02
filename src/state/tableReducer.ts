// Manages table state centrally via a reducer and pure actions.
import type { Row } from "../types/row";
import type { Schedule } from "../types/schedule";
import type { DesignSettings } from "../types/design";
import { DEFAULT_DESIGN } from "../types/design";

export type TableState = {
  tableName: string;
  rows: Row[];
  design: DesignSettings;
};

export type Action =
  | { type: "setTableName"; name: string }
  | { type: "addRow"; row: Row; insertAfterId?: string }
  | { type: "updateRowText"; id: string; text: string }
  | { type: "deleteRow"; id: string }
  | { type: "duplicateRow"; afterId: string; row: Row }
  | { type: "setRowSchedule"; id: string; schedule?: Schedule }
  | { type: "reorderRows"; rows: Row[] }
  | { type: "updateDesign"; patch: Partial<DesignSettings> }
  | { type: "clearAllRows" }
  | { type: "resetDesign" };

// tableReducer takes current state and an action and returns new state without mutating (immutability).
export function tableReducer(state: TableState, action: Action): TableState {
  switch (action.type) {
    case "setTableName":
      return { ...state, tableName: action.name };

    case "addRow": {
      if (action.insertAfterId) {
        const idx = state.rows.findIndex((r) => r.id === action.insertAfterId);
        const rows = [...state.rows];
        rows.splice(idx + 1, 0, action.row);
        return { ...state, rows };
      }
      return { ...state, rows: [...state.rows, action.row] };
    }

    case "updateRowText":
      return {
        ...state,
        rows: state.rows.map((r) => (r.id === action.id ? { ...r, text: action.text } : r)),
      };

    case "deleteRow":
      return { ...state, rows: state.rows.filter((r) => r.id !== action.id) };

    case "duplicateRow": {
      const idx = state.rows.findIndex((r) => r.id === action.afterId);
      const rows = [...state.rows];
      rows.splice(idx + 1, 0, action.row);
      return { ...state, rows };
    }

    case "setRowSchedule":
      return {
        ...state,
        rows: state.rows.map((r) => (r.id === action.id ? { ...r, schedule: action.schedule } : r)),
      };

    case "reorderRows":
      return { ...state, rows: action.rows };

    case "updateDesign":
      return { ...state, design: { ...state.design, ...action.patch } };

    case "clearAllRows":
      return { ...state, rows: [] };

    case "resetDesign":
      return { ...state, design: { ...DEFAULT_DESIGN } };

    default:
      return state;
  }
}
