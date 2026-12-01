# Home hero — pre-launch review (2026-11-30)

Five independent reviewers (first-time UX, visual, accessibility WCAG 2.2, engineering, copy) reviewed the three explainer variants, then cross-reviewed each other's findings. This file records the outcome and what was done.

## Decision

- **Launch default: the round window** (丸窓 spotlight). All five voted for it in round 2 (ux and a11y switched from the card: on desktop the card covered about 28% of the pattern, against the rule that the pattern stays visible).
- The card and the product-page sheet are no longer used. `HeroStory.tsx` and the two obsolete QA scripts are disconnected but not deleted (project rule: no file deletion without the owner's OK).

## Fixed (in this branch)

| Finding (who) | Fix |
|---|---|
| Reduced motion froze the page: 2.0 s on load, ~1 s per click (eng) | Steps run 24 per frame, drawn once at the end. Measured: no long task from the engine (load 256 ms is page start-up in dev; a click 75 ms). |
| Motion could not be stopped, WCAG 2.2.2 (a11y) | Pause/play button under the area (44px, `aria-pressed`), and the engine rests ~3 s after the pattern settles until it changes. |
| "?" focus ring clipped by its round frame (a11y) | Ring drawn inside the button (`outline-offset: -4px`). The "?" is out of the Tab order until it appears. |
| Round window unusable on short screens / 200% zoom: 32px band, × off-screen, page locked (a11y) | The band always keeps max(240px, 40% of the screen); the window shrinks to fit above it. Checked at 640×450, 844×390, 320×568. |
| Focus could leave the dialog (a11y) | A click inside the circle does not take focus; focus landing outside returns to the text; the page scroll is held where it was. |
| Pattern changes announced as 25–40 words (a11y) | One visually hidden live region: "Now: {name}". The canvas name includes the current pattern. |
| Canvas squashed when only the height changed; resize restarted the 7 s spread (eng) | Restart on width, height or pixel-ratio change, 150 ms after resizing stops; a formed pattern stays formed. |
| Random picks vs the "n of 21 seen" counter (ux) | Unseen patterns come first. |
| Nothing said the area can be tapped (ux) | A one-line hint under the area: "Tap or click the pattern for another one." / 「タップ・クリックで文様が変わります。」 |
| Blur + mask on a scrolling box (Safari risk); blobs behind the phone band (eng, visual) | Desktop blur on its own non-scrolling layer (owner's blur-only choice kept). Phone/tablet band solid (96%). |
| "Another pattern" read as disabled; hover contrast borderline (visual, a11y, ux, eng) | Solid white, black text (~16:1). Captions 12px Fira Mono (owner's font kept). Japanese text on dark at weight 400. |
| Claims (copy) | Footer now says a drawn template guides where the particles gather. Saiwai-bishi corrected; the duplicate renamed Hanabishi / 花菱; Asanoha, Ichimatsu fixed; the three tea-master fabrics say "drawn here as …" (motif sources not confirmed); Same-komon's 900 holes hedged ("is said to"); "Tap or click"; American spelling in the hero. |
| Page jumped when the window opened (ux) | Smooth scroll first (instant with reduced motion), then open. |

## Not done (and why)

- Replacing Fira Mono, a card fallback, flashing × on dim clicks: rejected in round 2 (owner decisions or low value).
- Particle legibility on phones (visual): measure CPU on a real phone first (eng).
- Work section peeking above the fold on 768–900px-tall desktops (ux F5): a layout decision for the owner.
- Sources for the Same-komon figure and the tea-master fabrics: record in the owner's Notion database (出典 column).

## Needs a real device / the owner

- iPhone Safari and iPad: blur edge, scroll hold, toolbar resize.
- VoiceOver pass.
- Approve deleting `HeroStory.tsx`, `docs/qa/hero-patterns-mobile-check.js`, `docs/qa/hero-patterns-story-check.js` and the unused message keys (`heroPatterns.story.*`, `orArea`, `act`).
- Merge (= publish).

## Checks

`docs/qa/hero-patterns-window-check.js` (27 steps: pause, hint, focus ring, open/close, focus, scroll hold, taps, names, Esc) passes at 390×844 (EN, JP), 320×568, 844×390, 640×450, 820×1180, 1366×768, 1440×900.
