// Type definitions for the public display screen design configuration.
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
