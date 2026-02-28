// שכבת store מקומית: מאתחלת מצב ברירת מחדל ומחזירה state/dispatch לשימוש בעמוד.
import { useMemo, useReducer } from "react";
import { tableReducer, type TableState } from "./tableReducer";

// useTableStore הוא hook שמרכז את מצב הטבלה ואת כל פעולות העדכון.
export function useTableStore() {
  const initialState: TableState = useMemo(
    () => ({
      tableName: "My Display Table",
      rows: [],
      design: {
        fontFamily: "'Playfair Display', serif",
        fontSizePx: 24,
        rowHeightPx: 48,
        textColor: "#F5F5F5",
        backgroundColor: "#1A1A1A",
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
