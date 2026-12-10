---
name: component-proto
description: >-
  Build a clickable prototype from shared components, with a sequenced flow,
  an idle hint on the next control, and short motion on the components.
  Use this on your own for the KynderConnect prototype, KcProto, kc-parts, the
  Components page, mail record cards, and category filters. Also use it when
  the user wants a component-based prototype, a Figma-like click flow, idle
  guidance, a page jumper, or says the screens must not be images.
---

# Component prototype

A prototype is a few shared components, composed into screens, in one order. The live screen is markup. A frame export is a reference on disk. It is never the screen.

## One screen

They paste one Figma URL. That node is the screen. Build it. Do not tour the file, and do not study the component library beside it.

Figma, then stop:

1. `create_session` once.
2. `get_design_context` on that node once. That response is the layout, the type, the colors, and the asset URLs. Use its screenshot as the target.
3. Only if that response is flagged sparse: one parallel batch of the instances that are actually on that screen. Not the parent section. Not every variant in the set.
4. Download those assets. Write the code.

Do not also call `get_metadata` or `get_screenshot` for a node already sent to `get_design_context`. Do not open a component again after its code has come back. Do not fetch a sibling variant that is not on the screen.

Write each box at the width and height in that response. An icon keeps the SVG’s own width and height, inside the slot the component gives it. A row wider than the column scrolls. Do not line-clamp type unless the component itself clips it. Do not add padding that makes the column narrower than the frame.

**Stop rule.** After that read, the next action is code. Another Figma call is a failed turn unless a size or an asset URL is missing from what you already hold.

**Penalty.** A guessed width, height, clip, or icon is a failed turn. Delete it. Use the number from the read, and say both numbers. Do not ask for a screenshot of a node that is already in the file.

The miss this skill exists to stop: the mail record came back as 180 × 212, with a 32px icon and a 32px avatar at the top-right of the surface. A 148px card, a 20px icon, and a line-clamp was the guess. Fetching every filter variant after the screen was already read was the wasted calls.

## Do not restructure the file

Reorganizing a section so it is easier to read is the slow path. The components are already components. Moving them, rebuilding them, or grouping a whole section means a pile of writes and then another read. That costs more than the screen.

If the pasted node is a section, a page, or a frame with another screen stacked on it, stop. Ask for the one frame that is the screen, with nothing covering it. One link. Then the read above.

The only small file edit that is worth it: hide the overlay, or duplicate that phone as a frame named Home, so the next read is the screen alone. Do not regroup the library.

## Order

1. Name the sequence from the frames. One forward step per screen. Write it down before building.
2. List the pieces the frames already use: card, tile, sheet, field, button, icon. Build those once.
3. Export the icons that are already on the frames (the named kit nodes). Save them as local SVG. Keep their exported colors.
4. Build the shell once: device, page menu, idle hint.
5. Build the first screen and the overlay it opens. Wire the forward tap and the back tap.
6. Build the next screen from those same pieces. Do not restyle it.
7. Click the path in the browser: forward, back, reset, and one jump.

Do one screen, then the next. Do not open a separate library page first. The prototype is the preview.

## Component page

When they ask for a component page, add **Components** to this same page menu. Each specimen is the function the screens already render, with a short label. Do not draw a second version for the catalog. Home and the later screens import those functions.

## Shell

- Device they named. For this portfolio, iOS 17 Pro is an iPhone 15 Pro: outer 402 × 874, padding 11, radius 56, screen radius 46. Screen 393 × 852.
- If the screen draws its own status bar, do not cover it with a Dynamic Island.
- Product type and color come from the frames. Case chrome around the phone can use the page tokens.
- Page menu sits outside the phone, collapsed to one chip. Open list: **Reset**, then each screen. The current screen is marked. Collapsed items are `inert`.

## Flow

- One primary forward control per screen. That control is the idle target.
- Back controls (close, cancel, edit) are real buttons and are not the idle target.
- A control with no destination on the board stays on the screen. It does not navigate.
- Labels, names, and counts come from the frame. Do not invent them.

## Motion

Motion lives on the component that changes, and only when state changes.

| Change | Motion |
| --- | --- |
| New screen | Opacity, about 240ms |
| Sheet or overlay | `translateY` from the bottom, about 340ms |
| Press | Scale to 0.97 |
| Idle | A ring on the next control, after about 1.1s with no pointer move |

The idle ring is a class on that control (`is-next`), drawn with `box-shadow`. It is not a separate box positioned over a picture. Pointer movement clears it and starts the wait again. `prefers-reduced-motion` removes the slide, the fade, the press, and the pulse.

Do not animate width, height, padding, or margin.

## Icons

Export the node whose name is the kit icon (Solar, Fluent, Font Awesome, Ant, Ionicons, or the record-icon instance). Write the SVG into the prototype’s icon folder. Do not redraw a stand-in. Do not recolor a glyph that was exported with a fill. A missing glyph stays a quiet tile with its label, not a new drawing.

Do not recolor an icon with a CSS filter (`brightness`, `invert`). A filter turns a stroked glyph into a blob. If a tab needs a light version of a dark glyph, save that version as its own SVG from the same paths.

## Layout

Read the frame, then read the rendered screen. A title that ends mid-word is a layout bug.

- A floating image gets its own slot. Do not lay it on top of a label. A portrait in the corner means the title starts on the next row, or the title keeps padding equal to the portrait.
- One selector, one role. `.card > img` must not catch both the category icon and the portrait.
- A row that does not fit scrolls. Fade the edge. Do not hard-clip a chip so a circle or a word is sliced with no hint that more is there.
- The bottom bar sits on the screen edge. Do not pad the screen under it. That padding shows up as a white strip inside the phone.
- Device chrome is drawn once (time, signal, battery). Do not stand in for it with blank rectangles.
- Scope every rule under the prototype root (`.kc-proto`). A class such as `.kc-sheet` also exists on the case page. Unscoped rules restyle that page.

## Approaches

**Worked**

- Shared pieces first, then screens. The second screen is the first screen’s field, button, and sheet.
- Idle hint as a class on the real button, so it stays on the control when the layout moves.
- Page menu outside the phone, so the product stays clear.
- Local SVG files. No `figma.com/api/mcp/asset` URLs in the page.

**Did not work**

- Shipping the frame as a PNG with invisible hotspots. It matches pixels and is not a prototype.
- Measuring hotspots as percentages of a screenshot. They drift. Put the action on the control.
- A library page before they ask, or a second drawing of a piece the screen already uses. Extract when they ask, and put Components in the page menu.
- One shared text property for every variant. Each screen keeps its own label.
- Unscoped prototype CSS. `.kc-sheet { background: #fff }` loaded on the case page and painted the persona cards white, so cream type disappeared.
- `.card > img { position: absolute }` applied to the category icon and the portrait. The title ran under the face and read as “Morning snack”.
- `filter: brightness(10)` on the home glyph. The house became a white blob on the pink tab.
- Extra padding under the tab bar. The phone showed a white band below the icons.
- Guessing a card height, a clip, or an icon when the component was already in the file. The mail record is 180 × 212. A shorter card with line-clamp cut the type.

## Example

KynderConnect, recording a meal. Frames in the Illumine section. Pieces: record card, action tile, sheet, line field, soft field, send bar, icon.

| Screen | Forward | Idle target | Back |
| --- | --- | --- | --- |
| Home | Opens the sheet | Add | — |
| Create a record | Meal tile opens the form | Meal | Close returns home |
| Meal | Attachments opens photos | Attachments + | — |
| Photos | Upload fills the meal | Upload | Cancel returns to the form |
| Filled meal | Preview | Preview | — |
| Preview | Send returns home | Send | Edit returns to the filled form |

Home and the sheet were built first. Meal, photos, and preview reused the field, the bar, and the sheet. The pulse moved with the forward control. Reset returned to Home.

## Check

- The forward path completes and returns to the start.
- Reset clears overlays and returns to the first screen.
- The page menu opens every screen it lists.
- The idle ring sits on the forward control, and reduced motion leaves it still.
- Every icon is a local file. The screen is selectable text and buttons, not a picture.
- Card titles are complete. Nothing sits on top of them.
- The bottom bar meets the screen edge. Status marks are icons, not blocks.
- Prototype selectors do not match nodes outside the prototype.

## Do not

- Leave the prototype as a screenshot.
- Leave a label running under a portrait, or clip a word and call it the design.
- Recolor an icon with a CSS filter.
- Invent a second palette, a metric, or a screen that is not in the frames or the ask.
- Add an npm package for the motion.
- Rebuild a screen the pieces already cover.
