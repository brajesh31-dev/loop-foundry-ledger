# Loop Foundry Ledger

![Original abstract token counters on a graphite and rust allocation folio](site/foundry.svg)

**An independent toy whole-token conservation ledger.** Choose one of three invented trays, edit four small integer batches, assign discrete nominal shares to two abstract bins and keep every remaining token explicitly in a third bin. Inspect the actual calculated partition, exact floor remainder, per-stream receipt and count comparison against a fixed reference scenario.

Recover, reject and held are names for bookkeeping bins in this invented exercise. They are not material classifications, physical recycling yields, treatment methods, equipment controls, actual inventory, mission data or sustainability outcomes. No real-world engineering or operational decision is represented.

## Start the local tray

Node 20+ runs the native model tests without a third-party package. Serve the static site with an ordinary HTTP server.

```sh
npm test
python3 -m http.server 8080 --directory site
```

Open http://localhost:8080/. Direct file URLs are unsupported because the local catalogue is fetched over HTTP. Runtime, model, catalogue, style and artwork references carry deterministic content-derived version queries. No runtime library, outside service, file upload, storage or account is required.

## Work with four token streams

The names Rings, Tiles, Beads and Discs describe simple abstract counting shapes, not actual materials or objects. Each stream has a batch N between zero and 120 inclusive. Recover share r and reject share j are counts of quarters, each selected from 0%, 25%, 50%, 75% and 100%; their sum must not exceed 100%. The held nominal share is the remaining quarters.

The model computes:

- Recover = floor(N × r / 4).
- Reject = floor(N × j / 4).
- Held = N − Recover − Reject.
- Planned held floor = floor(N × (4−r−j)/4).
- Rounding carry = Held − Planned held floor.

The three actual bins always sum to the exact original batch. The planned held floor is a diagnostic, not an additional bin. Carry is part of held, not extra material or a rounding loss.

### Default Odd-count tray

| Stream | Original | Recover share | Reject share | Recover | Reject | Held | Carry |
|---|---:|---:|---:|---:|---:|---:|---:|
| Rings | 37 | 50% | 25% | 18 | 9 | 10 | 1 |
| Tiles | 28 | 75% | 25% | 21 | 7 | 0 | 0 |
| Beads | 19 | 25% | 25% | 4 | 4 | 11 | 2 |
| Discs | 16 | 0% | 50% | 0 | 8 | 8 | 0 |
| Total | 100 | — | — | 43 | 28 | 29 | 3 |

The conserved receipt says 100 = 43 + 28 + 29. The planned held floor total is 26; three additional carry tokens are part of the 29 held.

1. Change Rings reject share from 25% to 0%, then Rings recover share to 100%. The companion option above 100% combined is disabled; the app does not silently change either share. Before Apply the old receipt is explicitly marked pending. After Apply, the Rings partition becomes 37/0/0 and overall total stays 100, with 62 recover, 19 reject, 19 held and two carry.
2. Reset the current tray. Edit Rings batch to 41. Apply yields 104 = 45 + 29 + 30, with carry three; the comparison flags the changed total input.
3. Try an invalid numeric string like 1e2 or an out-of-bound integer. Apply rejects it and removes stale partition and comparison graphics. Reset restores the current named specimen.
4. Choose Sparse tray. It contains only ten tokens, including two empty streams. The partition is 1 recover, 3 reject, 6 held, with two rounding carry. Set both nonempty batches to zero to see an honest valid empty tray: all counts zero and no fabricated allocation.
5. Switch the reference preset without altering current working controls. Comparison recalculates from the original fixed reference against the last applied current receipt, not pending edits.

The SVG partition uses the same scale for each stream (three SVG units per token, fixed 120-token maximum). Actual segment lengths show computed values. The accessible per-stream table repeats every count independently of color or graphic interpretation.

## Compare the fixed presets

| Preset | Input | Recover | Reject | Held | Planned held floor | Carry |
|---|---:|---:|---:|---:|---:|---:|
| Odd-count | 100 | 43 | 28 | 29 | 26 | 3 |
| Evenly grouped | 100 | 48 | 24 | 28 | 24 | 4 |
| Sparse | 10 | 1 | 3 | 6 | 4 | 2 |

Default reference is Evenly grouped. The current Odd-count difference relative to reference is input 0, recover −5, reject +4, held +1. The three bin differences sum to the input difference. A changed total is explicitly noted. These are absolute whole-token counts, never efficiency, material yield percentages, improvements or operational comparisons.

## Verified hosted source preview

The [live conservation ledger](https://brajesh31-dev.github.io/loop-foundry-ledger/) was verified at exact [corrected source baseline edcb020](https://github.com/brajesh31-dev/loop-foundry-ledger/commit/edcb020d0bbeb44eb22cd8c3856b4e57eb4a25f4). [Pages run 52396080092](https://github.com/brajesh31-dev/loop-foundry-ledger/actions/runs/52396080092) and [CodeQL run 52396080096](https://github.com/brajesh31-dev/loop-foundry-ledger/actions/runs/52396080096) passed. An initial hosted browser assertion was corrected to inspect actual native option state instead of an enclosing select; the runtime remains unchanged. The actual public native browser interface was functional. Comprehensive independent public HTTP byte and public custom-404 byte auditing remain deferred due to a host access boundary, not verified publicly.

The live default Odd-count tray displayed 100 = 43 + 28 + 29, conserved, with carry3. The fixed Evenly grouped reference displayed 100 input, 48/24/28 and current-minus-reference deltas 0/−5/+4/+1. Keyboard End on Rings recover stopped at 75% while 100% was disabled; the pending receipt retained the original applied counts. Lowering reject to 0% made 100% recover available; Apply produced 100 = 62 + 19 + 19. Setting Rings batch to 121 rejected it with “Rings: Batch must be 0–120 tokens.” and hid the old receipt. Reset restored the initial 100/43/28/29 and Rings 37/50%; the Sparse tray showed 10 = 1 + 3 + 6 and the different-input comparison note.

The recorded security review showed zero open CodeQL, malware, Dependabot and secret-scanning alerts. These are point-in-time interface and security observations of a finite invented exercise, not real process, material yield or decision assurance. See [verification](docs/TESTING.md).

## Architecture and conceptual source

```text
fixed fictional tray + bounded native edits
                      |
       two discrete original-batch shares
                      |
       floor recover / floor reject
                      |
         exact held remainder
        /          |            \
  SVG partition   receipts     fixed-reference comparison
        |
     conservation + planned-held/carry proof
```

The finite integer model is independently tested against complete groups of four plus a remainder lookup, across every valid batch/share pair and all 50,625 four-stream share tuples for representative fixed batches. See [model](docs/MODEL.md) for arithmetic and [testing](docs/TESTING.md) for the actual browser fixture.

The official [NASA Space Apps 2025 challenge index](https://www.spaceappschallenge.org/2025/challenges/) lists SpaceTrash Hack: Revolutionizing Recycling on Mars. The broad concept of reuse and conservation inspired this independently authored counting example. The official indexed challenge title was verified; the direct text reader could not access the index. No actual challenge mission values, technical details, waste material, participant work, code or assets are used. No participation, submission, award, affiliation or scientific/engineering claim is made.

- [Exact conservation model and boundaries](docs/MODEL.md)
- [Original invented tray provenance](docs/PROVENANCE.md)
- [Accessible interaction and text alternative](docs/ACCESSIBILITY.md)
- [Testing and deployment](docs/TESTING.md)
- [Security and privacy](SECURITY.md)
- [Contribution guide](CONTRIBUTING.md)
- [Support](SUPPORT.md)
- [Rights notice](NOTICE.md)

No actual material handling, physical waste instruction, engineering, cost, energy, forecasts, real decisions, external services, data collection or accounts. Source preview only; no separate reuse license, package registry or release action.
