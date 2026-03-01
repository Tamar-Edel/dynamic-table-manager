import { useCallback, useEffect, useMemo, useReducer } from "react";
import { tableReducer, type TableState } from "./tableReducer";

const STORAGE_KEY = "dynamicTableManager_state";

export function useTableStore() {
  const defaultState: TableState = useMemo(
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

  const initialState: TableState = useMemo(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as TableState;
      }
    } catch {
      // Corrupted or unparseable data — fall back to defaults.
    }
    return defaultState;
  }, [defaultState]);

  const [state, dispatch] = useReducer(tableReducer, initialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota exceeded or unavailable — silently ignore.
    }
  }, [state]);

  const resetToDefaults = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    dispatch({ type: "setTableName", name: defaultState.tableName });
    dispatch({ type: "reorderRows", rows: [] });
    dispatch({ type: "updateDesign", patch: defaultState.design });
  }, [defaultState, dispatch]);

  return { state, dispatch, resetToDefaults };
}
