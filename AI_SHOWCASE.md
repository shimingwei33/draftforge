# DraftForge AI workflow

## Authorship

Codex wrote all application files, original SVG geometry, project metadata, tests and documentation in one workspace. The model and effort label supplied in the project brief is **Codex GPT-6.3 Astra high**. No additional coding agents were used.

The workflow began with the product brief and an empty project directory. Codex separated data generation, draft rules and profiler math from browser rendering so the same logic could run under Node. A seeded dataset and deterministic preview states made visual checks repeatable.

## Review and verification

The first browser pass exposed bars extending past card boundaries. Allowing the SVGs to shrink inside their flex rows fixed the overlap. During the second pass, a five-game simulation exposed a pool constraint. With 40 prior picks locked, a pool of 50 leaves only ten names. Ten additional Game 5 reserves keep the full ban and pick sequence available.

The Node suite exposed an incorrect expected count in the depth test and a tied poke and split classification. The count now follows the actual draft slots, and poke takes precedence over an equal split count when engage is lower. Chromium checks covered a complete series, JSON import and export, saved notes, isolated preview states, mobile widths and one-page printing.

## JetBrains status

The installed Junie CLI reported **26.9.7 (3110.7)** via `junie --version`. The project includes a WebStorm web module under `.idea/` and maintenance guidance in `.junie/guidelines.md`. JetBrains trial activation is pending Devpost registration codes according to the project brief.

Junie did not write or review this implementation. The version check and configuration files document preparation. Before submission, perform and document an actual development or review task with an activated JetBrains tool, retain the relevant project files in the public repository and describe only the work performed.
