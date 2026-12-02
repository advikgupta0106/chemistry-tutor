# Chem Tutor — Project Spec for Claude Code

This file is the source of truth for design and structure. Match the attached
reference mockup for layout. When in doubt, look at the mockup, not defaults.
Colours, fonts and theming follow Graph Paper Lab (below), not the mockup.

## Stack
- Next.js 15 (App Router) + Tailwind CSS
- 3D molecules: 3Dmol.js (load via CDN, wrap in a client component)
- Backend: FastAPI (separate repo/folder `api/`) — all chemistry logic lives there
- Content: static JSON files in `/content` (see content-schema.json)
- Target: mobile-first (students on phones), then desktop dashboard layout

## Design: Graph Paper Lab
The look is "Graph Paper Lab", with a light and a dark theme. The README's
"Look: Graph Paper Lab" section is the reference; in short:
- All colours are CSS variables in `app/globals.css` (`:root` for light,
  `[data-theme="dark"]` for dark), mapped into Tailwind with its default
  palette removed. Never put a hex value in a component. The only exceptions
  are chemistry colours: reaction data, the beaker scenes in
  `components/reaction-animation/`, and the CPK atoms in `lib/cpk.ts`.
- Highlighters (`hl-*`) are backgrounds only, with `bench` text. Green means
  answered/science, lavender means marked for review only, red only means
  wrong, `pen` is anything tappable plus formulas.
- 22px graph grid on the page background only (`.graph-page`); words never
  sit on it.
- Poppins headings, Inter body, JetBrains Mono formulas (`FormulaText`).
- Theme follows the phone by default; Settings > Appearance; applied before
  first paint by `lib/themeScript.ts`. Saved in localStorage only.
- Run `node scripts/check-contrast.mjs` after any colour change: every
  text/background pair must reach 4.5:1 in both themes.
- Chemistry formulas: render subscripts properly (CH₃COOH), never plain
  "CH3COOH" in user-facing text.

## Screens (build in this order, one per session)
1. `/`            Dashboard — greeting, 4 stat cards (Topics Learned, Practice
                  Score, Reactions Solved, Study Streak), Recently Studied with
                  progress bars, circular overall-progress ring, Continue
                  Learning banner. Desktop: left sidebar nav. Mobile: bottom
                  tab bar (Home, Explore, Notebook, Progress, Profile).
2. `/explore`     Topic list — search bar, filter chips (All / Class 11 /
                  Class 12 / JEE / NEET), topic rows with tinted icon +
                  chapter count + chevron.
3. `/solve`       Reaction Solver — tabs (Solve / Balance / Predict), input,
                  primary Solve button, result card with Answer, Explanation,
                  Reaction Type, Confidence (green "High").
4. `/molecule/[id]` Molecule Viewer — 3D canvas (3Dmol.js), 3D/2D toggle,
                  name + formula, properties panel (molar mass, type,
                  hybridization, bond angle), Ball & Stick / Space Fill /
                  Wireframe toggle, molecule thumbnail strip, About card.
5. `/mechanism/[id]` Mechanism steps — numbered step list (active step
                  highlighted), step explanation with structure images, Key Point
                  callout card at bottom.
6. `/practice`    Quiz — one question per screen, instant explanation after
                  answering, wrong-answer review at end, updates streak/score.

## Rules
- Mobile-first. Every screen must look right at 380px width before desktop.
- No layout shift while 3D viewer loads — reserve the canvas space.
- All content comes from `/content/*.json` — never hardcode topic text in
  components.
- All solver calls go to the FastAPI backend — no chemistry logic in the
  frontend.
- Formulas always with proper sub/superscripts. Students type plain text
  (e.g. "CH3COOH + NaOH") — the app must accept that as-is and render
  subscripts itself (see `lib/formatFormula.ts`); never require the user to
  type special characters.
- Keyboard focus visible; respect prefers-reduced-motion.
- Copy style: plain, short, active voice ("Solve", "Continue", "Practice
  Quiz"); sentence case everywhere except brand name.
