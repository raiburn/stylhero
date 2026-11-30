---
"@stylhero/native": minor
---

Gaps found moving BuildMyRig's mobile app onto Stylhero:

- `Spinner` `showLabel`: shows the label next to the spinner (both read as one element), for "Loading your builds…" states.
- `Chip` `selectionRole`: `"checkbox"` for chips where several can be picked, `"radio"` for single-choice chips, announced with their checked state instead of as a selected button.
- `RadioGroup` `variant="card"`: tiles side by side that stack when the text size is large, with a 3:1 `lineStrong` border; `hideLabel` when a heading already names the group.
