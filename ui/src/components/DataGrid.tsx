"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../cn";
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, SearchIcon } from "../icons";
import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { Input } from "./Input";
import { Pagination } from "./Pagination";
import { Popover } from "./Popover";

export type GridColumn<T> = {
  /** Key in the row object. Also the column id. */
  field: string;
  header: ReactNode;
  /** Custom cell, e.g. a Badge. Search and sort still use the raw value. */
  render?: (row: T) => ReactNode;
  /** Turns the raw value into text (e.g. money). Used for the cell, search and CSV. */
  format?: (value: unknown, row: T) => string;
  /** Value used for sorting and search, when it isn't row[field]. */
  getValue?: (row: T) => unknown;
  /** Right-aligns and uses tabular numbers. */
  numeric?: boolean;
  sortable?: boolean;
  /** Start hidden; people can show it from "Columns". */
  hidden?: boolean;
  width?: number | string;
};

export type SortState = { field: string; direction: "asc" | "desc" } | null;

export type DataGridProps<T> = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  rows: T[];
  columns: GridColumn<T>[];
  /** Defaults to row.id. */
  getRowId?: (row: T) => string;
  /** Adds a search box that filters rows across all visible columns. */
  search?: boolean | string;
  /** Checkbox column; read the result with onSelectionChange. */
  checkboxSelection?: boolean;
  selection?: string[];
  onSelectionChange?: (ids: string[]) => void;
  defaultSort?: SortState;
  /** Rows per page. 0 shows everything. */
  pageSize?: number;
  pageSizeOptions?: number[];
  /** Shows a "Columns" button to hide and show columns. */
  columnsButton?: boolean;
  /** Shows an "Export" button that downloads the filtered rows as CSV with this file name. */
  exportFileName?: string;
  /** Extra buttons in the toolbar (right side). */
  actions?: ReactNode;
  onRowClick?: (row: T) => void;
  density?: "compact" | "standard" | "comfortable";
  loading?: boolean;
  emptyText?: ReactNode;
  /** Scroll the body inside this height with a sticky header. */
  maxHeight?: number | string;
  /**
   * Only render the rows scrolled into view, for thousands of rows. Shows every row
   * (no pages) in a body that scrolls inside `maxHeight` (480px if not set).
   * Rows should all be the same height.
   */
  virtualize?: boolean;
  /** With `virtualize`: row height in pixels. Measured from the first row when not set. */
  rowHeight?: number;
  /** Accessible name. */
  label?: string;
};

const valueOf = <T,>(row: T, c: GridColumn<T>) => (c.getValue ? c.getValue(row) : (row as Record<string, unknown>)[c.field]);
const textOf = <T,>(row: T, c: GridColumn<T>) => {
  const v = valueOf(row, c);
  return c.format ? c.format(v, row) : v == null ? "" : String(v);
};
const compare = (a: unknown, b: unknown) => {
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
};

// useLayoutEffect warns during server rendering in React 18
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const OVERSCAN = 8;
const ROW_GUESS = { compact: 37, standard: 49, comfortable: 57 };

/**
 * Table with sorting, search, selection, pagination, column hiding and CSV export (MUI X's DataGrid).
 * Add `virtualize` for thousands of rows.
 */
export function DataGrid<T>({
  rows, columns, getRowId = (r) => String((r as { id: unknown }).id), search, checkboxSelection, selection, onSelectionChange,
  defaultSort = null, pageSize: pageSizeProp = 10, pageSizeOptions = [10, 25, 50], columnsButton, exportFileName, actions,
  onRowClick, density = "standard", loading, emptyText = "No rows", maxHeight, virtualize, rowHeight, label, className, ...props
}: DataGridProps<T>) {
  const [sort, setSort] = useState<SortState>(defaultSort);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSizeState, setPageSize] = useState(pageSizeProp);
  const pageSize = virtualize ? 0 : pageSizeState;
  const [hidden, setHidden] = useState(() => columns.filter((c) => c.hidden).map((c) => c.field));
  const [selInternal, setSelInternal] = useState<string[]>([]);
  const selected = selection ?? selInternal;
  const selectedSet = useMemo(() => new Set(selected), [selected]);

  // virtualization: which rows are scrolled into view
  const scrollRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ top: 0, height: 0 });
  const [measured, setMeasured] = useState<number | null>(null);
  const rowH = rowHeight ?? measured ?? ROW_GUESS[density];
  useEffect(() => {
    const el = scrollRef.current;
    if (!virtualize || !el) return;
    const update = () => setView((v) => (v.top === el.scrollTop && v.height === el.clientHeight ? v : { top: el.scrollTop, height: el.clientHeight }));
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    ro?.observe(el);
    return () => { el.removeEventListener("scroll", update); ro?.disconnect(); };
  }, [virtualize]);
  useIsoLayoutEffect(() => {
    if (!virtualize || rowHeight) return;
    const tr = scrollRef.current?.querySelector<HTMLElement>("tbody tr[aria-rowindex]");
    const h = tr?.getBoundingClientRect().height;
    if (h && Math.abs(h - (measured ?? 0)) > 0.5) setMeasured(h);
  });
  const setSelected = (ids: string[]) => {
    if (selection === undefined) setSelInternal(ids);
    onSelectionChange?.(ids);
  };

  const cols = columns.filter((c) => !hidden.includes(c.field));
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = q ? rows.filter((r) => cols.some((c) => textOf(r, c).toLowerCase().includes(q))) : rows.slice();
    if (sort) {
      const c = columns.find((x) => x.field === sort.field);
      if (c) out = out.sort((a, b) => compare(valueOf(a, c), valueOf(b, c)) * (sort.direction === "asc" ? 1 : -1));
    }
    return out;
  }, [rows, query, sort, columns, hidden]); // eslint-disable-line react-hooks/exhaustive-deps

  const pages = pageSize > 0 ? Math.max(1, Math.ceil(filtered.length / pageSize)) : 1;
  const current = Math.min(page, pages);
  const pageStart = pageSize > 0 ? (current - 1) * pageSize : 0;
  const pageRows = pageSize > 0 ? filtered.slice(pageStart, current * pageSize) : filtered;
  // with virtualize, only the rows in view (plus a few either side) are rendered
  const first = virtualize ? Math.max(0, Math.floor(view.top / rowH) - OVERSCAN) : 0;
  const last = virtualize ? Math.min(filtered.length, Math.ceil((view.top + (view.height || 480)) / rowH) + OVERSCAN) : pageRows.length;
  const shown = virtualize ? filtered.slice(first, last) : pageRows;
  const shownIds = useMemo(() => pageRows.map(getRowId), [pageRows]); // eslint-disable-line react-hooks/exhaustive-deps
  const allOnPage = shownIds.length > 0 && shownIds.every((id) => selectedSet.has(id));
  const pageIdSet = new Set(shownIds);
  const someOnPage = !allOnPage && shownIds.some((id) => selectedSet.has(id));
  const colSpan = cols.length + (checkboxSelection ? 1 : 0);
  const spacer = (rowsTall: number, key: string) =>
    rowsTall > 0 && <tr key={key} className="sh-grid-table__spacer" aria-hidden="true"><td colSpan={colSpan} style={{ height: rowsTall * rowH }} /></tr>;

  const cycleSort = (field: string) =>
    setSort((s) => (s?.field !== field ? { field, direction: "asc" } : s.direction === "asc" ? { field, direction: "desc" } : null));

  const exportCsv = () => {
    const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
    const head = cols.map((c) => esc(typeof c.header === "string" ? c.header : c.field)).join(",");
    const body = filtered.map((r) => cols.map((c) => esc(textOf(r, c))).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["﻿" + head + "\n" + body], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: exportFileName!.endsWith(".csv") ? exportFileName : `${exportFileName}.csv` });
    a.click();
    URL.revokeObjectURL(url);
  };

  const toolbar = search || columnsButton || exportFileName || actions || (checkboxSelection && selected.length > 0);

  return (
    <div className={cn("sh-grid-table", `sh-grid-table--${density}`, className)} {...props}>
      {toolbar && (
        <div className="sh-grid-table__toolbar">
          {search && (
            <Input
              className="sh-grid-table__search"
              aria-label="Search rows"
              placeholder={typeof search === "string" ? search : "Search"}
              start={<SearchIcon />}
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); if (scrollRef.current) scrollRef.current.scrollTop = 0; }}
            />
          )}
          {checkboxSelection && selected.length > 0 && (
            <span className="sh-grid-table__selected" role="status">{selected.length} selected</span>
          )}
          <div className="sh-grid-table__actions">
            {columnsButton && (
              <Popover trigger={<Button variant="secondary" size="sm">Columns</Button>} title="Show columns" placement="bottom-end">
                {columns.map((c) => (
                  <Checkbox
                    key={c.field}
                    label={c.header}
                    checked={!hidden.includes(c.field)}
                    disabled={!hidden.includes(c.field) && cols.length === 1}
                    onChange={() => setHidden((h) => (h.includes(c.field) ? h.filter((x) => x !== c.field) : [...h, c.field]))}
                  />
                ))}
              </Popover>
            )}
            {exportFileName && <Button variant="secondary" size="sm" onClick={exportCsv}>Export CSV</Button>}
            {actions}
          </div>
        </div>
      )}
      <div ref={scrollRef} className="sh-table-wrap" style={maxHeight || virtualize ? { maxHeight: maxHeight ?? 480, overflowY: "auto" } : undefined}>
        <table className="sh-table" aria-label={label} aria-busy={loading || undefined} aria-rowcount={filtered.length + 1}>
          <thead>
            <tr aria-rowindex={1}>
              {checkboxSelection && (
                <th className="sh-grid-table__check">
                  <Checkbox
                    label={<span className="sh-visually-hidden">{pageSize > 0 ? "Select all rows on this page" : "Select all rows"}</span>}
                    checked={allOnPage}
                    indeterminate={!allOnPage && someOnPage}
                    disabled={!shownIds.length}
                    onChange={() => setSelected(allOnPage ? selected.filter((id) => !pageIdSet.has(id)) : [...new Set([...selected, ...shownIds])])}
                  />
                </th>
              )}
              {cols.map((c) => {
                const sortable = c.sortable !== false;
                const dir = sort?.field === c.field ? sort.direction : null;
                return (
                  <th
                    key={c.field}
                    className={cn(c.numeric && "sh-num")}
                    style={{ width: c.width }}
                    aria-sort={dir === "asc" ? "ascending" : dir === "desc" ? "descending" : sortable ? "none" : undefined}
                  >
                    {sortable ? (
                      <button type="button" className={cn("sh-grid-table__sort", dir && "sh-grid-table__sort--on")} onClick={() => cycleSort(c.field)}>
                        {c.header}
                        {dir === "asc" ? <ArrowUpIcon /> : dir === "desc" ? <ArrowDownIcon /> : <ArrowUpDownIcon />}
                      </button>
                    ) : c.header}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading && !rows.length ? (
              Array.from({ length: 3 }, (_, i) => (
                <tr key={i}>
                  <td colSpan={colSpan}><span className="sh-skeleton sh-skeleton--text" /></td>
                </tr>
              ))
            ) : shown.length === 0 ? (
              <tr><td className="sh-grid-table__empty" colSpan={colSpan}>{query ? `No rows match "${query}"` : emptyText}</td></tr>
            ) : (
              <>
              {spacer(first, "before")}
              {shown.map((r, i) => {
                const id = getRowId(r);
                const isSel = selectedSet.has(id);
                return (
                  <tr
                    key={id}
                    aria-rowindex={pageStart + first + i + 2}
                    aria-selected={checkboxSelection ? isSel : undefined}
                    className={cn(isSel && "sh-grid-table__row--selected", onRowClick && "sh-grid-table__row--click")}
                    onClick={onRowClick ? (e) => { if (!(e.target as HTMLElement).closest("input,button,a")) onRowClick(r); } : undefined}
                  >
                    {checkboxSelection && (
                      <td className="sh-grid-table__check">
                        <Checkbox
                          label={<span className="sh-visually-hidden">Select row</span>}
                          checked={isSel}
                          onChange={() => setSelected(isSel ? selected.filter((x) => x !== id) : [...selected, id])}
                        />
                      </td>
                    )}
                    {cols.map((c) => (
                      <td key={c.field} className={cn(c.numeric && "sh-num")}>{c.render ? c.render(r) : textOf(r, c)}</td>
                    ))}
                  </tr>
                );
              })}
              {virtualize && spacer(filtered.length - last, "after")}
              </>
            )}
          </tbody>
        </table>
      </div>
      {pageSize > 0 && filtered.length > Math.min(pageSize, ...pageSizeOptions) && (
        <div className="sh-grid-table__footer">
          <label className="sh-grid-table__page-size">
            Rows per page
            <select className="sh-input" value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}>
              {[...new Set([pageSizeProp, ...pageSizeOptions])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <span className="sh-grid-table__range">
            {(current - 1) * pageSize + 1}–{Math.min(current * pageSize, filtered.length)} of {filtered.length}
          </span>
          {pages > 1 && <Pagination page={current} count={pages} onPageChange={setPage} siblings={0} />}
        </div>
      )}
    </div>
  );
}
