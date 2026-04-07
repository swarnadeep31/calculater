# Interactive Wall Calendar (Next.js)

This project implements a polished, responsive wall-calendar inspired UI built with Next.js + React.

## What it includes

- Wall calendar visual aesthetic with a dedicated hero-image area.
- Interactive month grid with start date, end date, and in-between range states.
- Integrated notes section for:
  - Monthly memo notes.
  - Range-specific notes.
- Local persistence using `localStorage`.
- Responsive behavior:
  - Desktop: split visual + calendar/notes panel.
  - Mobile: stacked layout optimized for touch usage.

## Run locally

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Implementation notes

- Main component: `app/page.tsx`
- Global styling baseline: `app/globals.css`
- Notes persistence key: `wall-calendar-notes-v1`
