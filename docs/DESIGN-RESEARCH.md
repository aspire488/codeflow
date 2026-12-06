# CodeFlow design research and direction

Research redone 2 November 2026. Each reference was opened in a real browser with Playwright (1280 × 800, no login) and the screenshot reviewed, except where the table says otherwise. Text-only fetches are not counted as visual inspection.

## References

| Reference | What happened | What it showed |
|---|---|---|
| Exercism, C track | Reviewed | A language track is treated as a place with its own identity, large count, and one clear join action. Underlined key numbers carry the page. |
| Brilliant home | Reviewed | The product's interactive problems are the imagery. Primary buttons have a physical bottom edge. |
| Duolingo home | Reviewed | Same tactile, edged buttons; strong single-colour identity; a single decision per screen. |
| Linear home | Reviewed | The real product UI is the showcase. Quiet text hierarchy without card borders; marker colour only on status. |
| Raycast home | Reviewed | One loud colour against dark, spent in one place. Everything else is restrained. |
| Watermelon UI dashboards | Reviewed | A catalog of dashboard templates: stat tiles, charts, sidebars. Useful as a list of what CodeFlow must not become. |
| Dribbble "learning dashboard" | Reviewed search page only | Most top shots are the same kit: pastel stat tiles, hours-spent charts, leaderboards, avatars. Rejected as a direction. |
| Pinterest search | Blocked | A login dialog covers a blurred grid. Nothing was usable. |
| Behance search | Blocked | HTTP 403. |
| Replit home | Blocked | Cloudflare 403. |

## Patterns adopted

- **The product is the picture** (Brilliant, Linear). The dashboard shows the next lesson's real code, not an illustration.
- **One loud colour with one meaning** (Raycast). Marigold means "this runs next".
- **Keys that press** (Brilliant, Duolingo). The primary button has a bottom edge and travels when pressed.
- **A track feels like a place** (Exercism). Each subject has a colour, a count and its own row.
- **Hierarchy from type and space, not boxes** (Linear). Fewer borders; panels only where something is really a separate surface.

## Patterns rejected

- Stat tiles, hours-learned charts, leaderboards, streak flames: CodeFlow records none of that data, and inventing it is forbidden.
- Hearts or penalties for wrong answers (Duolingo): exploring wrong answers is how a learner traces code.
- Pastel gradients, glass, avatars, mascots, floating 3D cards: decoration with no information.
- Scroll-jacking and parallax: they fight a reading product.
- Copying component code: CodeFlow stays vanilla JavaScript.

## Direction: Execution

CodeFlow's subject is a program running one line at a time, so the interface behaves like a debugger pointed at your learning.

**The one memorable thing is the marker**, a marigold triangle: the same glyph as a debugger's current-line arrow. It is the brand mark, it slides between nav items, it marks your next lesson and the line that runs next. Since v1.3 marigold appears **only** as this triangle: not on buttons, tips, eyebrows, progress bars or selection. `tests/v13-shell.test.cjs` enforces it.

**Light theme is paper and ink** (v1.3): a printed program listing. Warm paper surfaces and ink text; code panels stay dark like a terminal on the desk; the marker deepens to `#c78a00` to keep 3:1 on paper.

**The second idea is the memory map.** Course progress is a strip of cells, one per real topic, the way a memory diagram draws bytes. Filled cells are finished topics, the marker sits on the next one. It's derived entirely from saved progress and needs no invented statistics.

### Tokens (`styles.css`)

| Role | Dark | Light |
|---|---|---|
| Canvas `--bg` | `#0f1220` low-saturation ink | `#f3f0e8` paper |
| Panels `--surface`, `--surface-2` | `#151828`, `#1d2133` | `#faf8f3`, `#ece8de` |
| Text `--text`, `--text-muted`, `--text-faint` | `#eceef8`, `#a9aec8`, `#858ba6` | `#211d16`, `#554e42`, `#6b6456` |
| Focus and selection `--accent` (links are underlined text) | `#a5aeff` | `#3b45c4` |
| Primary key `--key` / `--key-ink` | `#eceef8` / `#0f1220` | `#211d16` / `#faf8f3` |
| Marker `--marker` (triangle only) | `#ffc233` | `#c78a00` |
| Right, wrong | `--success`, `--danger` and `-ink`, `-soft` | same names |
| Subjects | `--subj-c`, `--subj-html`, `--subj-css`, `--subj-js`, `--subj-dsa` | same names |
| Code surfaces | `--code-bg`, `--code-bar`, `--code-text`, `--code-faint`, `--code-active`, `--code-marker` | ink in both themes |

### Type

- **Bricolage Grotesque** for headings. Large, tight, with character. It carries the editorial voice.
- **Atkinson Hyperlegible Next** for reading. Designed for legibility, which suits a learning product.
- **JetBrains Mono** for code and for values learners compare (addresses, counts, indexes). Not for labels.

Scale: `--fs-12` to `--fs-32`. Weights 400 to 600, never heavier, no italics. Prose stays under about 70 characters a line.

### Layout and shape

- The document is the only page scroller. Sidebar and topbar are sticky. Avoid nested vertical scroll; horizontal scroll is fine inside code blocks and wide diagrams.
- Shape follows hierarchy: cells `--r-xs` (3px), controls `--r-sm` (8px), panels `--r-md` (14px). Don't give everything the same radius.
- Prefer space and type to borders. Use `--surface` panels only for genuinely separate surfaces. Avoid grids of identical cards.
- Left-aligned. Vary density by purpose: lessons are narrow and calm; the visualizer and lab are dense and wide.

### Motion

Motion answers an action or shows a change. There is one orchestrated moment: on the dashboard the marker runs down the real code once and stops. Otherwise: screen entrance (240ms), the sliding nav marker, buttons pressing, feedback appearing, progress filling, the active line and visualization state moving. No hover lift on every card, no staggered fade-ups by default, no looping decoration. `prefers-reduced-motion` turns it all off, globally, in `styles.css`.

### Words

Sentence case. No all-caps labels, no eyebrow above every heading, no "A · B · C" strings, no "→" on links, no marketing words. Say what a control does; an action keeps its name through the flow. Errors say what happened and what to do. Empty screens offer the next action. Never show a number the app didn't compute from saved data.
