# ADR 0056 — Write leaves the room to the paper, in the studio's look

**Status**: accepted (M11, issue #179). Revises decision 1 of ADR 0055: the pane's own bar is gone.

## Context

With all of latex-emulator in Write, five bars stood above the paper, about 250 px. On a laptop its
panels covered the LaTeX, and its navy colours made it look like another product. The owner asked
for a Write that is easy to read and write in, for the emulator to take its style from the app
around it, and for the page on a second screen.

## Decision

1. **One Figures menu in the studio's toolbar**, shown with Write, holds what only the studio can do:
   the template, the diagram, run-bound figures and tables, the runs they come from, and the project
   folder. Its button says how many are stale, so the list need not always show. The pane has no bar.
   It says something only while the paper opens, or when it can't.
2. **Write has a panel layout of its own**, kept apart in this browser, with every panel closed at
   first. Results and the Inspector open from the Panels menu as elsewhere. A failed run is said in a
   message when Results is closed.
3. **The studio passes its look to the app**: light or dark, its design tokens and its font, when the
   pane opens and whenever the theme changes (`src/app/paper-theme.ts`, the app's `setTheme`, its ADR
   0104). The emulator knows nothing of the studio's colours, and the studio styles nothing in it.
4. **The page's own window is the emulator's.** The studio has no code for it.

## Consequences

- About 165 px stand above the page and 132 px above the LaTeX, instead of about 250.
- Inserting a figure takes one more click. Typing `\includegraphics{` still offers them all.
- A new token in the studio's design reaches the app only once it is named in `paper-theme.ts`.
