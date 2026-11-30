// Internal: reading direction, for keyboard handling that has to mirror in right-to-left text.
/** True when the element's text runs right to left (dir="rtl" on it or an ancestor). */
export const isRtl = (el: Element | null | undefined) => !!el && getComputedStyle(el).direction === "rtl";
