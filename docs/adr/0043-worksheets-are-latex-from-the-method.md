# ADR 0043 — A worksheet is LaTeX generated from the measurement method, and comes back through it

**Status**: accepted

## Context

Issue #99 (roadmap #108) asks for worksheets a household or class prints, fills in by hand
while measuring, and enters back into the studio as observations. The plan is that worksheets
print from the studio through latex-emulator as an embedded component (#94, #96), which has not
landed. The existing at-home sheet, `docs/verification/cistern-worksheet.tex`, is written by
hand and uses `\rule` for answer lines, which the emulator does not render yet.

## Decision

1. **The worksheet is generated** (`src/measure/worksheet.ts`) from the measurement method
   (ADR 0041): a header box (name, date, site), a safety box, the numbered protocol with a box to
   tick per step, the method's constants to measure first, the model's prediction at each
   planned time from a fresh run (with the run's model hash and kernel version), and a blank
   reading table whose columns and UCUM units are the method's.
2. **The printed table and the entry grid are the same columns** (`tableColumns`), so a filled
   sheet is typed back row for row. The clock column is in the run's time unit when one is set.
   Rows left blank are planned times that were not read, and are skipped.
3. **Entered readings go through the method's transform** (`observationFromReadings`), so they
   arrive as the model's quantity with their uncertainty and the method recorded, or as the next
   repeat of the experiment (ADR 0042). A CSV with the method's column names works too.
4. **Only commands latex-emulator renders today**: ruled `tabular` cells for boxes and answer
   lines, `booktabs`, starred sections and size changes, with column widths in cm inside
   article's 11pt A4 text width (the emulator does not read `\textwidth` in a column spec). A
   unit test lists the commands a worksheet may use. `\square` and `\rule` wait for the
   emulator.
5. **Every worksheet carries a safety box**: general points, including that no step involves
   mains electricity or wiring, and the method's own (USB or battery power for sensors). A
   protocol step that mentions mains power, wiring, a power point or a mains voltage is refused.
6. **Until the Write pane (#96)**, the worksheet downloads as `.tex`, which compiles in pdflatex
   and opens in latex-emulator unchanged. Printing from the studio, with the PDF matching the
   preview, comes with the embedded emulator.

## Consequences

- A new method gets a worksheet and an entry grid without new UI.
- The cistern keeps its own protocol (the verification worksheet's steps); other models get the
  method's general one.
- The worksheet cannot yet be printed inside the studio; that acceptance criterion of #99 is left
  to #96.
