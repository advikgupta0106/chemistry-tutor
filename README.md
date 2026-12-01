# Atomica

Exam-ready chemistry for CBSE Class 10 and 11, built with [Next.js](https://nextjs.org) (App Router), Tailwind CSS and a FastAPI backend in [`api/`](api/README.md).

## Run it

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). `NEXT_PUBLIC_API_URL` must point at the backend (put it in `.env.local`); AI marking, the reaction solver and the other AI features need it running.

## Look: Graph Paper Lab

Light and dark themes share one set of colour names, defined only in [`app/globals.css`](app/globals.css): CSS variables on `:root` and `[data-theme="dark"]`, mapped into Tailwind. Tailwind's own palette is removed, and components never use hex values.

- Highlighters (`hl-*`) are backgrounds only, always with `bench` text. Green means answered or science; lavender means marked for review and nothing else.
- Red only ever means wrong. `pen` is anything tappable, plus formulas.
- Chapters: Chemical reactions orange, Acids/bases/salts pink, Metals sky, Carbon yellow ([`lib/chapterColour.ts`](lib/chapterColour.ts)).
- The 22px graph grid is the page background only. Words never sit on it: cards cover it, and loose headings and text get a plain paper patch.
- Poppins for headings, Inter for body text, JetBrains Mono for formulas ([`components/FormulaText.tsx`](components/FormulaText.tsx)).
- Chemistry colours never change with the theme: reaction data, the beaker scenes in `components/reaction-animation/`, and the CPK atoms in [`lib/cpk.ts`](lib/cpk.ts). Beakers and the molecule viewer sit on the dark `bench` in both themes.

### Light, dark or system

The theme follows the phone (`prefers-color-scheme`) by default. Students are asked once, right after choosing their class, and can change it in Settings → Appearance (System / Light / Dark). The choice is saved in `localStorage` only. A small inline script in the page head ([`lib/themeScript.ts`](lib/themeScript.ts)) applies it before first paint, so there's no flash.

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
node scripts/check-contrast.mjs   # text/background pairs under 4.5:1, both themes
```
