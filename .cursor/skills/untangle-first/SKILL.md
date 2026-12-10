---
name: untangle-first
description: >-
  Stop whack-a-mole on coupled UI. Use when the same surface has been
  patched 2+ times in a session, when a fix regresses scroll/motion/dots/
  rail/stage together, or when Govinda says cross-impact, spaghetti,
  broaden vision, or stop reworking. Map the tangle, name the contract,
  one untangle pass — no more local bandaids.
---

# Untangle first

Govinda is a designer. When one knob moves three things, **surgical patches
make spaghetti worse**. Broaden first. Untangle once.

## The word for it

| Plain | Meaning |
| --- | --- |
| **Coupled** | Shared state/CSS/timers — change A moves B and C |
| **Regression** | A “fix” breaks something that already worked |
| **Whack-a-mole** | Patch → new break → patch → old break returns |
| **Cross-impact** | What he feels: “whatever you change, something else moves” |

Do not call a mole-hit “surgical” if you did not map the neighbors.

## When this skill wins (mandatory)

Trigger if **any** is true:

1. Same feature area patched **twice already** this session (scroll, dots, rail copy, stage fade, wheel lock, expand/collapse).
2. User says: still broken / messed up / back to square one / cross-impact / spaghetti / broaden / stop reworking.
3. You are about to tweak a timer, opacity, `transform`, or class that other code also drives.
4. Fixing symptom A would touch files that also own symptom B.

Then: **stop coding**. Run the map below. Do not land another one-line “cooldown” or CSS-only dodge.

## Broaden — map the spaghetti (chat, short)

Write a **Coupling map** before edits (5–12 lines max):

```
Surface: <name, e.g. manufacturing reel>
Owner files: <tsx> · <css>
Shared state: <activeName, refs, CSS vars, classes>
Moving parts:
  1. …
  2. …
Contract (must stay true after the pass):
  - …
Out of scope this pass: …
Verify: <how you will prove the whole contract>
```

### Manufacturing reel — known tangle (lesson)

These are **one system**, not separate bugs:

| Part | Drives / fights |
| --- | --- |
| Wheel on rail | `jump` → `activeName` — lock/cooldown/idle phases |
| Prev/Next | same `jump` |
| Rail copy | single live section from `active` |
| Stage scenes | same `active` + `FadeKeep` mount |
| Dots peek (`is-away` / `is-peek`) | derived from `active` |
| Dots expand (`:hover` / `is-field`) | height/margin transitions |
| Dot gravity | writes `--dot-x` / `--dot-scale` every frame |
| Active marker | `--dot-size-scale` + transform transitions |
| Pill position | `top: 50%` + `-50%` translate (center) |
| Stage bake maps | Left scrolls **only** its own overflow — **never** advances the rail. Rail wheel alone changes slides. |
| Dots peek collapse | Height show/hide on every slide = spine jitter — keep spine **always expanded** |
| Bake `InlineHtmlDoc` | Unmount after fade → remount from slide 4+ = hard flicker — **keep once seen** |
| Rail text opacity stack | Two copies crossfading = macOS AA flash — **one section + enter animation only** |

A change to **wheel lock** must be verified with: one-swipe = one slide (past slide 2), stage edge-chain off a bake map, Prev/Next, peek/active move, expand still centered, no rail text flicker.

## Untangle — one pass

1. **Pick the contract** — 3–6 bullets of desired behavior. Get alignment if unclear (Intent + Go).
2. **Prefer one owner** — one place for “advance slide”, one place for “dots layout mode” (compact vs expanded). Delete competing timers/flags when they overlap.
3. **Separate concerns that fight**
   - Gesture lock ≠ visual transition duration
   - Field/gravity transform ≠ active-marker CSS transition (don’t tween both)
   - Compact peek layout ≠ expand animation (don’t use the same `transition: none` for both jobs without a mode)
4. **Remove dead layers** — old fades, pin-y, delayed unmounts, unused CSS vars that still get written.
5. **Verify the contract** in the real browser (wheel burst + second swipe + Prev/Next + dots compact/expand). Not only the one symptom.

## Do not

- Land a third patch on the same surface without a coupling map in chat.
- “Surgical” = touch one line while ignoring shared `active` / timers / transform.
- Fix flicker by killing motion that the indicator still needs — name the tradeoff first.
- Re-introduce pin offsets, opacity crossfades on text, or idle-only locks without stating what they fight.

## Chat shape (required)

Before the untangle edit:

> **Coupled.** Mapping the tangle, then one pass.
> …coupling map…
> **Contract:** …
> **Verify:** …

After:

> **Pass done.** Contract check: … (pass/fail per bullet)

## Growing this skill

When a new tangle burns us, add one row under **known tangle** (or a new surface section). Keep it short.
