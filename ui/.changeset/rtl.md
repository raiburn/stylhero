---
"@stylhero/ui": minor
---

Right-to-left support: with `dir="rtl"` on the page or a wrapper, the components mirror. The CSS uses logical properties throughout (`margin-inline-start`, `inset-inline-end`, `text-align: start`…); sliding motion (Switch thumb, Drawer, indeterminate Progress, Slide) reverses; "next"/"back" arrows flip (Pagination, Breadcrumbs, calendar, TransferList, TreeView, Link); and ArrowLeft/ArrowRight follow the reading direction in Tabs, the calendar and TreeView. Charts keep left-to-right axes. Drawer `side` and Toast `position` now mean the reading-direction side, so they mirror in RTL (unchanged in LTR). New `sh-flip-rtl` class for your own direction icons; `ChevronLeftIcon` and `ChevronRightIcon` take SVG props.
