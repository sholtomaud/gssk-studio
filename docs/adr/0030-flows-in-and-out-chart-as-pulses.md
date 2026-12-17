# ADR 0030 — Flows in and out are charted as pulses per period, on their own axis

**Status**: accepted

## Context

The owner, running the household budget, charted Rent and saw a straight ramp to 1.2 million
that flattened the bank account and savings to a line along zero. A heat sink only
accumulates, so its level is the total paid since the start. For a budget that total is
rarely the question: what matters is whether each fortnight's or month's income exceeds that
period's rent and bills, so that savings, the one running total that matters, keeps growing.
They asked for rent as a pulse of what is paid each week, fortnight or month, and for two
axes: one for legitimate totals such as savings, and one for the pulses at their own scale.

SPEC FR-RES-001 charted every series on one shared y-axis.

## Decision

1. **Two kinds of series** (`chartRole`, `src/viz/pulses.ts`). A heat sink, and a source that
   feeds at least one flow, are **pulses**: what moved in each period. Everything else
   (storages, consumers, constants, a source that feeds nothing, such as a price read by a
   gate, and a sensed flow's rate J) is a **level**, drawn as a line as before.
2. **Pulses are read from running totals.** A heat sink's level is its own running total, so
   its pulses come from the kernel's numbers directly. A source's are the sum of its outflows,
   which the run now totals for every flow (`FlowSeries.total`): the trapezoid of the rate at
   either end of every step, not just the kept samples, so a short lump between two samples is
   not lost. Each period's amount is the total's rise across it, interpolated between samples.
   Near a step-shaped bill the trapezoid can differ from the kernel's own integration by up to
   one step's worth, which is why a sink is read from its own level.
3. **Pulses have their own axis**, on the right, titled with the period ("Bars: per month");
   levels keep the left axis ("Lines: level or total"). The grid follows the left axis, or the
   right when only pulses are charted. Each period's bars sit side by side, one per series.
4. **The period is a menu**, "Pulses per", shown while pulses are charted. With a time unit set
   on the run it offers calendar periods from day to year, no shorter than one time unit and no
   longer than the run (a fortnight is 14 days, a month UCUM's mean Julian month). Without one
   it offers 1, 2, 5, 10 … time units. It starts on the shortest period that gives at most 60
   pulses. The choice lasts for the session.
5. Defaults are unchanged: storages are charted when a run arrives; sinks and sources are a
   click away. A pulse series' observations and ensemble band are not drawn (they describe a
   level); its baseline is drawn as outlined bars, and the tooltip gives the hovered period's
   amount. The table view and the CSV keep every sample's raw value (FR-RES-004).

## Consequences

- FR-RES-001 changes from one shared y-axis to two, and FR-RES-007 records the pulses.
- The kernel model is unchanged: this is how results are read, not what is run. A bill drawn
  as a constant flow is still paid continuously, so its pulses are flat; a bill drawn as a
  lump (a renewal: a source forced by a step table, ADR 0024) shows as a lump in its period.
- Every run reads every flow's rate after every step, not only at the kept samples: one copy of
  the flow vector per step, small beside the step itself.
- The owner also noted that an expense is not a sink to the whole economy but revenue for
  another system (the landlord, the utility, the tax office). That is a modelling question,
  about boundaries and outflows to other systems, and is left to its own issue.
