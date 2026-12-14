# ADR 0028 — Public data arrives as a downloaded SDMX-CSV file, read by its periods

**Status**: accepted (issue #32, third part)

## Context

Issue #32 asks for at least one public source format, from a downloaded file, and lists the ABS
first: the Household Expenditure Survey, the Monthly Household Spending Indicator, and CPI by
expenditure class. The ABS Data Explorer downloads, and the ABS Data API returns, SDMX data.
Its CSV form (SDMX-CSV) is one row per observation, with a TIME_PERIOD such as `2024-Q3`, not
the studio's "time first, one series per column" CSV (FR-OBS-001). Eurostat and the OECD
publish the same format, so one reader covers several of the issue's candidate sources.

## Decision

- **Read SDMX-CSV, not SDMX-ML or SDMX-JSON.** The CSV is what a person gets from the Data
  Explorer's download button. It needs only the existing CSV parser, and it carries everything
  an observation series needs. The XML and JSON forms can follow if someone needs them.
- **Detect, don't ask.** The same Import CSV button is used. A file whose headings include
  TIME_PERIOD and OBS_VALUE is read as SDMX-CSV; any other file is read as before.
- **Series = dimensions.** Columns naming the dataset (DATAFLOW, STRUCTURE, STRUCTURE_ID, ACTION)
  and a list of common attributes (UNIT_MEASURE, UNIT_MULT, OBS_STATUS…) don't split series.
  Every other column is a dimension, and each distinct combination is one series. Without the
  data structure definition, an attribute not on the list would split series wrongly. That
  costs an extra series, not a wrong value. Reading the DSD would mean a network call or a
  second file.
- **Labels.** With `labels=both` a cell reads `Q: Quarterly`. It splits at the first colon
  followed by a space, because a code can contain a colon (`ABS:CPI(2.0.0)`). Series are named
  by the labels of the dimensions that vary, so "Electricity" can match the symbol it measures.
- **Time.** The earliest period lands on t_start. Later ones are converted to the run's time
  unit: month-based periods (years, halves, quarters, months) by calendar months, so a quarter
  is exactly 3 months or 0.25 years; day-based periods by days. Without a time unit the times
  count the data's own periods, and the toast says which unit was used.
- **Units.** UNIT_MULT is multiplied out, so ABS's "$ billions" arrive as dollars. A currency
  code becomes the series' unit and is checked against its target (issue #62), and so does a
  percentage. Index numbers and counts carry no unit.
- **No network.** Nothing is fetched. A live adapter (consented per call, listed in the CSP's
  `connect-src`, with privacy e2e tests) stays a later, opt-in step. The fixture is synthetic,
  shaped like the ABS Monthly Household Spending Indicator (NFR-PRIV-002).

## Consequences

- One reader covers the ABS, Eurostat, OECD and IMF downloads.
- A file holding many series (all states and all categories) imports them all. People can
  filter in the Data Explorer before downloading, or remove series after import.
- The household-bills example that calibrates end to end is the last part of #32.
