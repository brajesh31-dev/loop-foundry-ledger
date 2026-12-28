# Verification and deployment

Run npm test from the root with Node 20+. Eight native tests cover all 1,815 legal batch/quarter-share combinations via independent complete groups and remainder lookup; 1,210 overallocated combinations rejected; 50,625 four-stream share combinations with exact independent per-stream and aggregate receipts; known fixture and carry arithmetic; all nine fixed-preset comparisons; strict batch input, zero tray and immutability; malformed data and share rejection; and exact canonical URL, restrictive CSP and content-derived asset references. No external package or data source is needed for the model.

Run node --check on the model, browser adapter and both test files. Developer source is naturally formatted, not minified. HTML references style.css, foundry.svg and app.mjs with a version query containing their first twelve SHA-256 hex characters; the application imports model and fetches catalogue with matching content queries. The custom 404 stylesheet likewise has its exact version. Native tests verify actual current file hashes. For edits compute leaf hashes for CSS, artwork, model and catalogue, update application references, then recalculate application hash and HTML references. These are cache identifiers, not a cryptographic authentication mechanism.

The actual-browser fixture uses an approved existing Chrome-family executable and pinned test-only playwright@1.62.1. In a permitted environment install without lifecycle scripts or browser installers, set CHROMIUM_PATH to the existing binary and run npm run test:browser. A missing executable fails the gate rather than downloading a browser. The fixture serves the public site folder on loopback at /loop-foundry-ledger/ with an ephemeral port.

Eight journeys span 1280, 768, 390 and 320 CSS-pixel widths in standard and reduced motion. They check exact default totals, all four per-stream receipts and twelve actual SVG segment widths, comparison deltas, legal companion native options, pending old receipt, explicit keyboard Apply and full-recover example, bounded edited batch, different-input comparison and alternate reference, invalid input hiding stale result, reset, sparse and valid empty tray (all twelve zero-width segments), alternate scenario, no document overflow, no outside runtime requests and no uncaught page errors. A separate malformed local catalogue response verifies retry/recovery and actual fixture HTTP 404. Local model, static and HTTP checks are distinct from hosted browser verification; the recorded hosted execution is below.

Pinned Pages runs model and actual browser checks before uploading only site; a separate deployment job receives necessary Pages/token permissions. Separate CodeQL scans JavaScript/TypeScript and Actions, with action references pinned to complete SHA hashes. No backend, runtime package, credential, data upload, external account, separate license, release or registry operation is included.

Troubleshoot by serving over HTTP, not file URLs. If catalogue load fails, inspect the local file and Retry. A disallowed share means the declared companion share must be lowered first. If a receipt is pending, Apply. Invalid numeric strings are intentionally not coercible. Reset restores the current fixture, and the reference is always its fixed original preset. Held includes rounding carry; do not add it a second time. Comparison displays absolute counts, not rates or physical yield. Do not enter real records or make actual physical, waste, environmental or operational decisions from this exercise.


## Recorded hosted baseline and live interaction

The first hosted [Pages run 52395334290](https://github.com/brajesh31-dev/loop-foundry-ledger/actions/runs/52395334290) passed the native model tests but failed at an option-state assertion in the actual browser fixture. The Playwright disabled-state helper follows the enclosing label to its associated enabled select, rather than the native option. At the [corrected source baseline edcb020](https://github.com/brajesh31-dev/loop-foundry-ledger/commit/edcb020d0bbeb44eb22cd8c3856b4e57eb4a25f4), the one-file test correction inspects the option's actual disabled property, :disabled selector match and reflected attribute, verifies both unavailable and available options, and adds native keyboard End and ArrowDown assertions to demonstrate that 100% cannot be selected when the companion share prevents it. No runtime asset, model, workflow or allocation assertion changed.

[Pages run 52396080092](https://github.com/brajesh31-dev/loop-foundry-ledger/actions/runs/52396080092) passed its native tests and hosted browser matrix with local fixture retry and HTTP 404; [CodeQL run 52396080096](https://github.com/brajesh31-dev/loop-foundry-ledger/actions/runs/52396080096) passed. Local source HTTP verification matched ten static paths, index alias, exact local custom 404 and seven versioned references. These are local/hosted fixture checks, not direct public asset observations. Comprehensive independent public HTTP byte auditing and public custom-404 byte verification remain deferred due to a host access boundary, not publicly verified.

The following actual public native browser interactions were separately confirmed. The four primary counts are input, recover, reject and held.

| Action | Observed result |
|---|---|
| Open default Odd-count | 100 = 43 + 28 + 29, conserved; carry3 |
| Fixed Evenly grouped reference | Reference 100/48/24/28; current−reference deltas 0/−5/+4/+1 |
| Keyboard End on Rings recover | 75% selected, 100% disabled; pending receipt still 100/43/28/29 |
| Lower Rings reject to 0%, select recover 100%, Apply | 100 = 62 + 19 + 19, conserved |
| Set Rings batch to 121, Apply | “Rings: Batch must be 0–120 tokens.”; old receipt hidden |
| Reset current tray | 100 = 43 + 28 + 29 restored; Rings 37 tokens, recover 50% |
| Select Sparse tray | 10 = 1 + 3 + 6, conserved; different-total-input comparison caveat shown |

These interactions verify the bounded integer/count model and native input behavior over fictional tokens only. Neither the count conservation nor comparison establishes actual recycling yields, physical treatment, material handling, engineering or operational fitness. No real waste, mission values, participant content, source imagery, event participation/award, affiliation, software distribution license, release or registry is asserted.

At the recorded security check, the CodeQL, malware, Dependabot and secret-scanning open alert lists were zero. The repository was observed with only main, zero open pull requests and issues, website, sixteen topics, Discussions and automatic deletion of merged branches. These are point-in-time checks, not permanent configuration or comprehensive security guarantees. This evidence-only documentation update preserves all runtime, original artwork, catalogue, corrected tests, workflows and content-version references byte-for-byte.
