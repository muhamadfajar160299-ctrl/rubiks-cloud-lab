# rubiks-cloud-lab

Cloud benchmark lab for a Rubik's cube solver entry
(make.fun `rubiks-cube-solver-01-run-20261129`, $175).
Experiment variants + GitHub Actions bench runs. **Not the entry itself** —
the entry lives in its own repo; only a winning variant gets promoted there
by the parent agent, after local re-verification.

## Baseline (v3, verified by parent grade-local, process driver, --worktree)

- **Score 685,332** — moves 16/19/19/20/19/20/20/19/19/19 (avg 19.0),
  10/10 answered, wall ~41–42s of the 60s limit, deterministic,
  grader-style exit 0, repo 68,753 B, peak RSS 140.3 MB.
- House baseline 564,967. Target ~693,802 (i004 + i006 20→19) within
  ≤42s wall, or the same 685,332 with clearly less wall.
- Known headroom: i004/i006 have 19s on other symmetry axes (4.6M / 5.06M
  nodes), beyond the 2.5M Tier-2 cap; i007 has no 19.

## Layout

- `variants/<name>/main.ts` — one solver variant per directory.
  `baseline` is v3 as submitted for benchmarking.
- `practice-input/` — the 10 practice cubes (kit practice set, drand
  round 34353514). `practice-reference/` — manifest (pars) + reference
  cubes for the scorer.
- `program/scorer/checker/` — the kit's own checker (replay + points),
  used by `bench/verify.mjs`.
- `bench/verify.mjs` — scores an output dir with the kit checker.
- `.github/workflows/bench.yml` — runs one variant twice (determinism +
  wall), scores run 1, and prints logged node totals.

## Variants

| variant | change |
|---|---|
| `baseline` | v3 as-is (control) |
| `a` | Lever A: joint (twist,flip) table consulted in the phase-1 move loop only when the move is within 1 of the depth limit |
| `b` | Lever B: div/mod-free BFS in `bfsPrune` and the joint-table BFS |
| `c` | Lever C: incremental cubie state in phase 1 (apply/undo, no `replayState`) |
| `c2` | Allocation-free `replayState` via scratch buffers (no per-move allocation) |
| `d` | Lever D: splice-free `decodePermN` |
| `e` | Lever E (on the best engine combo): Tier-2 cap 2.5M → 5.5M, global node budget 40M → 50M |

## How to run

Dispatch `bench.yml` (workflow_dispatch) with input `variant=<name>`.
Each run is independent — dispatch several variants in parallel.
Judge by **score first, then wall, then nodes/sec**: Actions runners are
2-vCPU, the grader is 1 CPU, so cloud wall times are optimistic; the node
budget is the safety anchor. A variant is promoted only if it beats
685,332 at ≤42s-equivalent wall or matches it with clearly less wall.

## Rules that bind the entry (not the lab)

60s wall, 1 CPU, 512 MB on the grader; repo ≤ 1 MiB; Node 22; no network;
deterministic (work budgets only, never the clock); the program reads
nothing outside /bot, /input, /output, /tmp. The scored set is drand
round 34470012 — never overfit to the practice instances.
