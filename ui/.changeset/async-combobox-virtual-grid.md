---
"@stylhero/ui": minor
---

Combobox can search a server: pass `loadOptions(query, signal)` instead of `options`. It waits until typing pauses (`debounceMs`, 250 by default), aborts requests that are out of date and ignores their answers, can wait for `minQueryLength` characters, keeps the labels of picked options after the results change, and shows loading and error states that screen readers announce.

DataGrid can show thousands of rows with `virtualize`: every row is in one scrolling body (`maxHeight`, 480px by default) but only the rows in view are rendered. Sorting, search, select all and CSV export still cover every row. Rows now carry `aria-rowindex`, so screen readers say which row of the total they are on, with pages or virtualized. Selecting rows is faster on large grids.
