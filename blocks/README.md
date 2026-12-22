# Building blocks

Block files (`.gssk-block.json`, ADR 0017) that the studio places with **Block** in the palette.
Each block sits in its own folder with the script that builds it. Check them on the pinned kernel:

```bash
node scripts/check-block.ts blocks/physio/*/*.gssk-block.json
```

These are the first blocks, kept here until a separate block library exists (ADR 0017). They hold
no real data: every test reproduces a closed form of the block's own equations.
