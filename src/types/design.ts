// הגדרות טיפוסים לתצורת העיצוב של מסך התצוגה הציבורי.
export type EmptyStateBehavior = "placeholder" | "hideTable";

export type DesignSettings = {
  fontFamily: string;
  fontSizePx: number;
  rowHeightPx: number;
  textColor: string;
  backgroundColor: string;

  rowsPerPage: number;
  secondsPerPage: number;

  emptyStateBehavior: EmptyStateBehavior;
};
