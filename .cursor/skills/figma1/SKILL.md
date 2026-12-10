---
name: figma1
description: >-
  Implement Figma frames by reusing get_design_context code and refactoring it
  into the project. Vectors stay SVG. Do not eyeball, match closely, or build
  from screenshot cutouts. Use on every Figma-to-code task unless the user
  says otherwise.
---

# Figma code, then refactor

Go-to approach unless the user says otherwise.

Reuse Figma code and refactor it. Do not eyeball or match closely. Implement as SVGs if required.

## Do

1. Load `figma-design-to-code`, then `get_design_context` on the named node. That code is the source. The screenshot is only a check.
2. Refactor the returned markup into this repo (React + the page CSS). Keep the code’s sizes, colors, radii, gaps, shadows, and copy.
3. Download every asset URL from that response. Vectors stay the SVG files Figma returned. Use them as SVG. Do not redraw paths.
4. A raster stays the file Figma exported (a 3D render, a photo, a gradient fill). Do not trace it and do not cut it out of a screenshot.
5. Swap only what this project already overrides. Here, type is Inter Tight (`var(--display)`), not the font named in the Figma code.
6. When the frame is auto layout, implement that flex or grid. Keep its padding, gap, and alignment. Make it responsive off the frame width (`100cqw / frame width`) so type is real text at that size. Do not `transform: scale()` the whole frame. That is what goes soft.
7. High res: vectors stay SVG and scale with the layout. A raster is the file Figma exported, shown at the layout size. Do not scale a screenshot of the frame.

## Do not

- Screenshot the frame, knock out the background, and place the PNG.
- Invent a gradient, shadow, radius, or `clamp()` size to “get close.”
- Rebuild an icon in CSS when the response includes an SVG.
- Leave `figma.com/api/mcp/asset` URLs in the page. They expire.
- Scale the whole frame to fit the window.
