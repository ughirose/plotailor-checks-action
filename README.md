# Plotailor Headless Checks Action

Public distribution repository containing zero-dependency, single-file Node.js (ESM) bundles of the Plotailor headless manuscript & lore ledger check CLIs, plus a GitHub Composite Action (`action.yml`).

No private source code, manuscript data, or PAT is required to use this repository.

## Included Bundles (`dist/`)

- `dist/run-checks.mjs` — Headless manuscript & ledger consistency checker (`--profile core|style|all`, `--ledger <dir>`)
- `dist/export-characters-nishiki.mjs` — Export `characters.yaml` to Nishiki character JSON
- `dist/bootstrap-ledger.mjs` — Bootstrap `characters.yaml`, `timeline.yaml`, and `hooks.yaml` from manuscript files
- `dist/promote-memos.mjs` — Generate memo-to-ledger promotion proposals without modifying the existing ledger
- `dist/SHA256SUMS.txt` — SHA-256 checksums for all distributed `.mjs` bundles

## Usage (GitHub Actions Composite Action)

```yaml
- name: Run Plotailor checks
  uses: ughirose/plotailor-checks-action@v0
  with:
    command: run-checks
    input: path/to/chapter.txt
    profile: core
    ledger: path/to/lore
    output: plotailor-report.md
```

### Setup Only (Invoke Multiple CLIs Manually)

```yaml
- name: Setup Plotailor CLIs
  id: plotailor
  uses: ughirose/plotailor-checks-action@v0
  with:
    command: none

- name: Run multiple checks
  run: |
    node "${{ steps.plotailor.outputs.cli-dir }}/run-checks.mjs" --help
    node "${{ steps.plotailor.outputs.cli-dir }}/export-characters-nishiki.mjs" --help
```

## Checksum Verification

```bash
(cd dist && sha256sum -c SHA256SUMS.txt)
```

## License

Dual-licensed under `MIT OR Apache-2.0`.
