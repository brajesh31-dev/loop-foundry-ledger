# Exact bounded integer conservation

The model processes exactly four ordered synthetic token streams: Rings, Tiles, Beads, Discs. Each stream has a whole-token input N in [0,120]. Two declared shares are encoded as integer quarters r,j∈{0,1,2,3,4}, with r+j≤4. The nominal remaining share is h=4−r−j. All shares refer independently to the same original batch, not sequential allocations. The source fixture is static JSON and edits are temporary local values.

## Floor and remainder

Let R=floor(Nr/4) and J=floor(Nj/4). Let H=N−R−J. This makes the partition exactly conservative by construction. All outcomes are nonnegative integers because the nominal shares sum to at most one, and flooring does not exceed their exact shares. A zero batch has R=J=H=0 regardless of valid shares.

The nominal held floor F=floor(Nh/4) is a diagnostic. The carry C=H−F equals N−R−J−F. Since r+j+h=4, the exact three shares add to N. Their floors sum to at most N. The carry is nonnegative and at most two because it equals the sum of three fractional parts, each less than one, and that sum is an integer. The model assigns every carry token to Held. It does not add or remove tokens, and planned held or carry are not extra bins. The displayed identity F+C=H is checked separately from R+J+H=N.

For a batch of 37 and shares 50% recover, 25% reject, r=2,j=1,h=1. R=floor(74/4)=18, J=floor(37/4)=9, F=floor(37/4)=9. Actual H=37−18−9=10, carry 1. For 19 with r=j=1, R=J=4, h=2, F=9, H=11 and carry2. If N=1 and r=j=2, both floors are zero, nominal held floor zero and one whole token is held. This is not a physical loss or physical recovery yield; it is a deliberate discrete accounting convention.

## Validation and editable state

Inputs accept a whole number written as one to three decimal digits constrained to 0–120. No signs, exponent notation, decimal input, whitespace, expressions or strings representing real records. The native numeric-input hint is convenience, not substitute for model validation. Shares are finite integer quarter choices; companion options that would violate the combined bound are disabled. The user can lower one share before increasing the other. The model independently rejects every overallocated pair, even if a caller bypasses UI options. Fixture stream identities and order are verified.

Editing a batch or share marks the existing applied receipt pending. Apply validates all four fields and recomputes only on success. Invalid input shows a specific message and clears the stale visible result, SVG segments, table and comparison. Reset rebuilds controls from the current fixed scenario. The reference is a separately selected original preset and is never modified by current edits. Changing the reference while inputs are pending compares the last applied current result; if there is no valid result, the comparison stays hidden.

## Sum and compare

Per-stream and global totals use exact integer addition. Total conservation verifies recover + reject + held = input at all four streams and the aggregate. The aggregate also verifies plannedHeld + carry = held. Input, recover, reject, held, plannedHeld and carry are all explicitly listed. No hidden loss, normalizing percentages, utility optimization, rates, capacity planning or process inference is involved.

For reference comparison use current applied totals minus fixed reference totals, individually for every field. Because both ledgers conserve, recover difference + reject difference + held difference = input difference. If total inputs differ, the app explicitly labels the differences absolute counts, not comparable rates. Planned held and carry differences remain bookkeeping components of held difference. They are not extra independent outcomes.

## Original known receipts

| Scenario | Input | Recover | Reject | Held | Planned held floor | Carry |
|---|---:|---:|---:|---:|---:|---:|
| Odd-count | 100 | 43 | 28 | 29 | 26 | 3 |
| Evenly grouped | 100 | 48 | 24 | 28 | 24 | 4 |
| Sparse | 10 | 1 | 3 | 6 | 4 | 2 |

The Odd-count streams have batches 37/28/19/16 with quarter recover shares 2/3/1/0 and reject 1/1/1/2. Evenly grouped has four batches of 25 and r=2,j=1 throughout. Sparse has 0/7/3/0 batches, recover 4/1/0/2 and reject 0/2/0/2. These are author-chosen examples, not observations.

The same-scale SVG uses a 120-token denominator per bar, exactly three drawing units for every token. The three rectangles follow cumulatively from the same row results and their widths equal actual integer bin counts times three. Zero outcomes have a zero-width rectangle; a valid all-zero tray has no visible segment lengths and an explicit empty message. Actual SVG receipt is supplemented by a native per-stream table and separately selected comparison table.

## Independent verification

An independent oracle divides a batch into complete groups of four and a remainder. Each complete group contributes q tokens to a q-quarter allocation; the remaining contribution is an explicit 5×4 lookup table. This independently reproduces floor without calling the implementation's partition function. Test all 121 batches times fifteen legal quarter pairs =1,815 cases, and all 121 times ten illegal pairs =1,210 rejections. All 15^4=50,625 four-stream share combinations for four fixed representative batch values are checked per stream and aggregate. Additional tests cover all nine reference pairs, exact known receipts, empty tray, strict input, clone immutability, malformed catalogue, reference conservation and content-derived asset references.

The fixture does not model physical resource conservation, actual waste composition, real recycling processes, engineering limits, costs, energy, safety, lifecycle impacts or any operational recommendation. It is a distinct classroom count partition exercise without an externally meaningful optimum.
