// Helper functions for rotation/pagination of rows on the preview screen.
// Returns the number of pages needed to display all rows given rowsPerPage.
export function getPageCount(total: number, rowsPerPage: number): number {
  return Math.max(1, Math.ceil(total / Math.max(1, rowsPerPage)));
}

// Returns the slice of items for a given page from the full list.
export function slicePage<T>(items: T[], pageIndex: number, rowsPerPage: number): T[] {
  const safeRpp = Math.max(1, rowsPerPage);
  const start = pageIndex * safeRpp;
  return items.slice(start, start + safeRpp);
}
