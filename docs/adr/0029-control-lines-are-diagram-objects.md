# ADR 0029 — A control line is an object: drawn, selected, reshaped and deleted

**Status**: accepted

## Context

The owner, looking at the toilet cistern example, asked what the faint arrow from the cistern
back to the mains inflow was, why they could not adjust it, and why they could not draw one that
works the same.

That arrow is the float valve. The inflow is a subtract flow, J = k·(Q_mains − Q_cistern), with
the cistern as its `control_node`. The canvas drew the control line from that field on every
render, with a fixed bend, as part of the flow's own group: clicking it selected the flow, and
nothing could store a shape for it. The only way to make one was the inspector's Control field,
because dropping a symbol onto a flow (ADR 0018, decision 4) always turned the flow into an
interaction process, multiplying the inputs and adding a used-energy pathway: not a float valve.

## Decision

1. **A control line is a selection of its own**, `{ kind: 'control', on, id, node }`: the flow's
   or the process's id and the node it reads. It is drawn in its own group with a wide hit area,
   over the flow it feeds, so a click selects it rather than the flow. The inspector says which
   level is read and the equation it feeds, and offers Select the flow, Reset shape and Delete.
2. **Its shape is diagram data**: a selected line shows one handle, its quadratic bend point,
   kept as an offset from the gate (`visual.control_bends[node]` on a flow) or the chevron
   (`controls[i].bend` on a process), so it moves with them. The kernel never sees it. Files and
   rebuilding the model from code keep it while the flow still reads that control.
3. **Drawing one wires the node in.** Dropping a symbol onto a gated flow (logic interaction,
   ratio, subtract or limit) adds it to the flow's controls. An interaction takes up to eight;
   the others read one, and a second is refused with a hint. Dropping onto any other flow still
   makes it an interaction process (ADR 0018), so that ADR's decision 4 now applies to ungated
   flows only. To draw a float valve, choose Subtract for the inflow, then drag the tank onto it.
4. **Deleting one unwires the node.** A flow left without the control its logic needs
   (interaction, ratio, subtract) becomes linear, the same rule as deleting the node itself.
   On a process, the control is removed from the process and its pathways are re-synced.

## Consequences

- A float valve, a price signal or any other feedback can be drawn, moved and removed by hand,
  and the diagram stays the model (ADR 0003): every line is one control the kernel reads.
- A plain flow's gate now draws each of its `control_nodes`, not only the first.
- Tidy (FR-EDIT-018) does not yet reset control-line bends; a hand-drawn bend stays where it
  was relative to its gate. Resetting them with the flow bends is follow-up work.
