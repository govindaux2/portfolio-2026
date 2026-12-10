---
name: proto
description: >-
  Build clickable portfolio prototypes that match a Figma design as drawn, for
  recruiter review. Use when the user says proto, prototype, clickable
  prototype, phone shell, or asks to put Figma screens into a case. Extra pages
  may be added only in that same design language. shadcn and 21st.dev are
  allowed only when a component already matches the design.
---

# Proto

Recruiter prototypes show the design as it is. The live screen is shared components, so type and controls can be selected. Build that flow with `component-proto` (sequence, idle hint, motion on the component). Speed never beats the design language. A frame export is a reference. It is not the screen.

## No guessing

One pasted screen is one `get_design_context` read, then code. Do not tour the file, and do not restructure it to make it easier to read. If the link is a section or a covered frame, ask for the single screen frame. The call limit and the penalty are in `component-proto`.

## Order

1. Land the frame. Export it and keep that file as the reference next to the prototype. Do not ship the export as the screen.
2. Read the reference and decide the clicks. A control with no destination on the board stays on the screen.
3. Build the screen in the project’s markup and CSS, matching the reference: type, color, spacing, radius, icons, and photos. Every label, button, and field is a real element.
4. Icons come from the kit already on the Figma frames. This product uses Solar, Fluent, Font Awesome 6, Ant Design, and Ionicons, as those nodes are named. Export those nodes. Do not redraw a stand-in.
5. Add a small animation only where the design changes state: a screen change, a sheet, a press. Keep it short. Honor reduced motion.

## Shell

If the ask is a phone, use the device they named. iOS 17 Pro is an iPhone 15 Pro: 393 × 852 screen, 56px outer radius, Dynamic Island 126 × 37. The island does not replace art that is already in the frame.

## Adding a page that is not drawn

Allowed. It must use the type, color, spacing, radius, and components already in the frames. Sample those from the file. Do not invent a second palette.

shadcn or 21st.dev may supply structure only when the piece already looks like this product. Restyle it to the sampled tokens before it ships. A default shadcn theme is not this design.

## Do not

- Leave the prototype as a screenshot with invisible hotspots.
- Redraw an icon that is already in the Figma kit.
- Swap the product’s type, color, or icons for a library default.
- Smooth, “improve,” or simplify a screen that is already designed.
- Invent metrics, names, or screens that are not in the file or the ask.
- Leave `figma.com/api/mcp/asset` URLs in the page.
