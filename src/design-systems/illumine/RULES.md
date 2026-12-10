# Illumine design system

Illumine will be a phone app and an iPad app. The design system is shown as pages inside a theme. Phone and iPad frames stay hidden until a screen is being designed.

This system does not style the portfolio.

Nothing here is chosen yet. Mood boards and a FigJam board will arrive later. Until Govinda picks from those, do not invent a palette, a typeface, a component, or a theme.

The old blue, yellow, orange, and red boards are not our themes.

## Hierarchy

The bar is Home, Back, breadcrumbs, light or dark, and rules. Hue circles are off until a type combo is chosen.

Light and dark change the paper so type can be read both ways. They are not color options.

Inside that system, pages define it. They are not drawn inside a phone or an iPad.

1. Color — the decision, the contrast, the roles.
2. Type — one face, two real weights.
3. Components — the named list. Closed.
4. Define — size, states, and motion. Closed.

Phone and iPad frames stay in `frames.ts` for later screens. They are hidden until a screen is being designed.

## Principles

Three tests, in this order, for every choice:

- Differentiator — recognizable by quiet, in a category that leads with a bright hue.
- Scalability — one action slot. A later center color replaces that slot and nothing else.
- Accessibility — WCAG 2.2 contrast for text and for the control against its ground. Status is a word plus a color.

This system is not sampled from an existing mark.

## Steps

### 1. Plan

Open. Hue options are withdrawn. Color waits until a type combo is marked.

### 2. Type

Open. Not confirmed. Three combos, each on one ratio, body 18px, title two steps up.

- Close — Atkinson Hyperlegible for title and body. Major second 1.125. Title 23.
- Name — Newsreader title, Atkinson body. Perfect fourth 1.333. Title 32.
- Room — Bricolage Grotesque title, Atkinson body. Major third 1.25. Title 28.

Body line height is 1.5. Measure is 66 characters. Sources are on the type page.

### 3. Components

Closed until type is confirmed.

Govinda names the pieces. Write that list in `components.ts`. Do not build a piece that is not on the list.

### 4. Define

Closed until the list exists.

For each name: phone size, iPad size, the 44pt target, the states, and the motion. Motion is defined with the piece. A press, a move, and reduced motion are part of the definition, not a later coat of paint.

### Theme

Light and dark are how the type is read. They are not a palette. Do not put hue circles on the bar until a type combo is confirmed.

## Confirm and change

A step stays open until Govinda confirms it in chat. Then set that step to `confirmed` in `steps.ts` and write the date below.

To change a confirmed step, Govinda confirms the change first. If the change moves motion, update the piece and this file in the same edit.

### Log

- Plan — open. Hue sets withdrawn. Color waits on a type combo.
- Type — open. Close, Name, and Room. Draft.
- Components — waiting. No list.
- Define — waiting. No motion.
- Theme — light and dark only, so type can be read both ways.

## Files

- `steps.ts` — the five steps, in order, and whether each is open, waiting, or confirmed.
- `frames.ts` — iPhone 17, iPhone 17 Pro, iPad Mini, and iPad 13-inch, at point size.
- `tokens.css` — color and type, after they are picked. Empty of brand values until then.
- `components.ts` — the named list, at step 3. Definitions land beside it at step 4.
- The review page shows the decision, then the roles. Phone and iPad frames stay hidden.

## Audit before anything is shown as the app

1. It is inside `.illumine-ds`. The action slot is the only hue that moves.
2. The step it belongs to is the current open step, or an earlier confirmed one.
3. No color or type from the portfolio, and none from the old MIP boards.
4. No component that was not named in step 3.
5. Touch targets are at least 44 × 44, inside the safe area.
6. Motion, if any, is the motion defined with that piece, and it turns off when reduced motion is on.
7. A theme, if any, only restyles confirmed pieces.

If a line fails, fix the system file. Do not patch the screen locally.
