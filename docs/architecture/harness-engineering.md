# Harness Engineering

Atlas uses harness engineering to make agent-assisted changes safer, more
deterministic, and easier to review.

The goal is not to write one large instruction file. The goal is to make the
repository itself guide an agent toward the right context, constrain common
mistakes, and provide fast verification feedback.

## Purpose

Harness engineering gives humans and agents a shared operating model:

1. identify the area that owns the requested behavior
2. read the nearest guidance instead of scanning everything
3. use repo maps for known domain areas
4. make scoped changes inside the owning boundaries
5. run focused or full verification before finishing

This keeps guidance close to the code it governs and avoids turning the root
instructions into a large prompt.

## Components

### Repository Routers

- `AGENTS.md` routes work at the repository level, including the web app and
  the data generator.
- `tools/data` owns the build-time data generator described by its source and
  scripts.

These files should stay short. They should answer where to look next, not
repeat every rule in the repository.

### Focused Guidance

Focused agent guidance lives beside the area it governs:

- `agent-skills/`

These files describe local architecture, source placement, testing, UI, and
boundary rules. They should be loaded selectively for the current task.

### Repo Map Tooling

`tools/agent/repo-map` maps domain contexts to their docs, code surfaces,
guidance files, and verification commands.

Examples:

```bash
./tools/agent/repo-map map
./tools/agent/repo-map places
./tools/agent/repo-map journeys
./tools/agent/repo-map bible-reference
./tools/agent/repo-map provenance
./tools/agent/repo-map search
```

Use repo maps before broad repository search when starting work on a known
domain area.

### Verification Harness

`scripts/verify` provides a single root entrypoint for checks:

```bash
./scripts/verify          # all: data, web
./scripts/verify data     # generator typecheck, tests, artifact validation
./scripts/verify web      # web typecheck, lint, unit tests
./scripts/verify app
./scripts/verify e2e
./scripts/verify generate
./scripts/verify export
```

The purpose is to make the expected verification path obvious from the root
instead of requiring each agent to rediscover package-specific commands.

### Evidence Capture

`docs/agents/evidence.md` defines what proof a change needs, where the artifacts
live, and how they reach the pull request:

- required evidence is gated by what the diff touches, not by change size
- artifacts live outside the repository, indexed by a `MANIFEST.md`
- the same manifest reports the change in chat and publishes it with
  `gh pr comment --attach`

Evidence is prose guidance for now. It is deliberately not part of
`scripts/verify`: verification answers whether the code passes its checks,
evidence answers whether the change does what was asked.

### Executable Architecture Checks

Atlas's web app and data package already have focused prose guidance for source
placement, co-located files, generator structure, and testing.

Executable architecture checks should be added gradually, only when a rule is
stable and can pass the current codebase without noisy failures. Candidate
checks include:

- `src/shared` should not import app-specific modules from `src/app`, `src/domains`, or `src/features`.
- The data generator should not import app or Next.js code; it stays a Bun
  script over the versioned sources.
- Generated artifacts should be reproducible: regenerating from the same
  sources yields the same manifest version and bytes.

## Workflow

For humans using agents on Atlas:

1. Start from the root `AGENTS.md`.
2. Determine the owning area: web app, shared web package, data
   pipeline, docs, or tooling.
3. Read the nearest `AGENTS.md`.
4. For known domain areas, run `./tools/agent/repo-map <topic>`.
5. Read only the focused guidance and docs relevant to the task.
6. Make the smallest scoped change that preserves existing boundaries.
7. Run the focused verification command, or `./scripts/verify` for cross-area
   work.
8. Capture the evidence its change class requires, and publish it to the pull
   request comment from the same `MANIFEST.md`.

## Maintenance Rules

- Keep root instructions short and routing-focused.
- Prefer local guidance beside the code it governs.
- Prefer executable checks over prose-only architecture rules when the rule is
  stable.
- Add repo-map topics for domain contexts with stable docs and code surfaces.
- Add architecture checks only when they can pass the current codebase.
- Avoid adding guidance that repeats existing docs without changing agent
  behavior.

## Current Maturity

Atlas currently has the first practical harness layer:

- `AGENTS.md` routing across the repository
- focused guidance in `agent-skills/`
- repo-map topics for the atlas domain areas
- verification commands spanning the data generator and the web app
- change-class evidence capture, published to PR comments with `gh`

The next maturity step is to expand executable checks gradually as existing
architecture rules become stable enough to enforce without noisy failures.
