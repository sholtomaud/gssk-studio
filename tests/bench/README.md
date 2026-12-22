# Assistant benchmark (issue #61)

A fixed, versioned set of modelling tasks that the assistant is scored against, so a change to
the system prompt, the tools or the LLM is measured before it ships.

- `tasks.ts`: the tasks (`BENCH_VERSION`). Each task has a request, a synthetic starting model
  (NFR-PRIV-002), acceptance criteria, a reference model, and recorded replies for replay. Change
  a task only with a new version, so that two reports compare like with like.
- `kernel-tools.ts`: runs, calibration and fits on the pinned kernel, the way the studio's
  worker does them.
- `src/assistant/bench.ts`: criteria, the structural distance to the reference, scores and the
  comparison report (DOM-free, unit-tested in `tests/unit/bench.test.ts`).

The criteria are a small fixed set (no errors from the checks, symbols, flows, every storage
loses, every transaction paid, a fit's NSE). App code checks each one, never the LLM
(NFR-HON-002). They will move to the acceptance criteria of #58 once it lands.

## Scores per task

- criteria passed
- structural distance: symbols and flows missing or extra against the reference, matched by
  type and label
- card steps and tool calls
- tool errors and refusals
- tokens in and out, and cost when `BENCH_PRICE` is set
- wall time

## Replay mode (CI)

`tests/kernel/bench.test.ts` runs every task from its recording on the real kernel, as part of
`npm test`, so it runs on every PR. It fails when a change to the tools stops a recording from
solving its task. Set `BENCH_REPORT=report.json` to keep the run's report.

```bash
node scripts/bench.ts --out before.json --label before
```

## Live mode

A real provider. The key comes from the environment and is never written to a report or file:

```bash
BENCH_PROVIDER=anthropic BENCH_MODEL=claude-opus-5-5 ANTHROPIC_API_KEY=… \
  node scripts/bench.ts --live --out after.json --label after --against before.json
```

`--against` writes the Markdown comparison next to the report (`after.md`). To compare two
reports you already have, run `node scripts/bench.ts --compare a.json b.json [--md out.md]`.
`BENCH_PROVIDER=local` uses a llamafile, llama-server or Ollama on `127.0.0.1:8080`, with no key.
