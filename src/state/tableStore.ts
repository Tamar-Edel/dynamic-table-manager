import { useMemo, useReducer } from "react";
import { tableReducer, type TableState } from "./tableReducer";

/**
 * המטרה: Hook שמייצר state התחלתי + dispatch.
 * בצורה מסודרת קל לשמור על קוד נקי ולהרחיב.
 */
export function useTableStore() {
  const initialState: TableState = useMemo(
    () => ({
      tableName: "Shufersal – Promotions Board",
      rows: [],
      design: {
        fontSizePx: 20,
        rowHeightPx: 52,
        textColor: "#111111",
        backgroundColor: "#ffffff",
        rowsPerPage: 5,
        secondsPerPage: 6,
        emptyStateBehavior: "placeholder",
      },
    }),
    []
  );

  const [state, dispatch] = useReducer(tableReducer, initialState);
  return { state, dispatch };
}