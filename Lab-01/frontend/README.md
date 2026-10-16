# lab-frontend

Angular app for the AI-labs visualizers. This project was generated with
Angular CLI 19 (`ng new`) and already has `@angular/cdk` installed and the
8-puzzle lab wired in — it's a working starting point, not a template to
copy from.

## Run it

```bash
npm install
npm start          # ng serve, http://localhost:4200
```

It expects the backend running at `http://localhost:8000` (from the
earlier `lab-scaffold.zip` — `uvicorn main:app --reload` inside
`backend/`). Then visit `http://localhost:4200` here; it redirects
straight to `/labs/8-puzzle`.

## Structure

```
src/app/
  layout/
    lab-layout.component.ts   # shared header/shell every lab page uses
  shared/styles/
    _lab-theme.css            # shared design tokens, imported once in src/styles.css
  labs/
    puzzle-8/                 # this lab's page, board, service, models
  app.routes.ts                # one route per lab
  app.config.ts                # router + HttpClient providers
```

## Adding your next lab

1. `src/app/labs/<lab-name>/` — new page component (+ sub-components,
   service, models as needed), following `labs/puzzle-8/` as the pattern.
2. Wrap its template in `<app-lab-layout title="..." subtitle="...">`.
3. Add one entry to `app.routes.ts`.
4. Need the shared look to change? Edit `shared/styles/_lab-theme.css`
   once — every lab, including this one, picks it up automatically.

See the Angular development guide for how the pieces (components,
templates, services, routing) work if any of this is unfamiliar.
