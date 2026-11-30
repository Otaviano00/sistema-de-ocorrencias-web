export function paginationRange(page: number, total: number, pageSize: number) {
  if (total === 0) return {page: 1, start: 0, end: 0};
  const totalPages = Math.ceil(total / pageSize);
  const safePage = Math.min(Math.max(page, 1), totalPages);
  return {
    page: safePage,
    start: (safePage - 1) * pageSize + 1,
    end: Math.min(safePage * pageSize, total),
  };
}

export function paginate<T>(items: T[], page: number, pageSize: number): T[] {
  const range = paginationRange(page, items.length, pageSize);
  const offset = (range.page - 1) * pageSize;
  return items.slice(offset, offset + pageSize);
}
