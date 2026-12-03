# Analysis Plan v4 Addendum: Experiment Numbering Update

**Date:** 2026-12-03  
**Applies to:** `ANALYSIS_PLAN_V4.md` (locked Dec 1, left unmodified)

On 2026-12-03, the five SHADE experiments were renumbered across the code, paper, website, and dataset to follow presentation order grouped by hypothesis. This is a pure relabelling: no stimulus, trial list, seed, catch trial, scoring rule, saved JSON field, or model result changed.

## Experiment Number Mapping for Survey v4

| Survey Part | Old Experiment Label | New Experiment Label | Hypothesis | Renamed Model Results File |
|---|---|---|---|---|
| Part 1 (Size matching, 35 trials) | Exp 5 | **Exp 2** (Corridors and 6-stage ladder) | H1 | `results/exp2_corridors_and_ladder.json` |
| Part 2 (3D footprints and craters, 28 trials) | Exp 4 (4b) | **Exp 3** (3b: Light from above, 40 reliefs) | H2 | `results/exp3_rotation_and_footprints.json` and `results/survey_v4_model_benchmarks_p2_24.json` |

## Saved Response Compatibility

All saved JSON payload field names and version strings (`cycles-size-task-v4`, `cycles-size-task-v4.1`, `exp4-relief-part2-v4`, `exp4-relief-part2-v4.1`) remain unchanged so responses collected before and after this date stay directly comparable. Existing Netlify Forms submissions are untouched.
