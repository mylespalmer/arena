# Arena — screen & component map

**Visual gallery (use this):** [http://127.0.0.1:5173/?gallery=1](http://127.0.0.1:5173/?gallery=1)

Also linked from the app header (“Gallery”) and empty state.

Single-route app. States layer as overlays on one board surface.

## Screens / states

| ID | State | Dominant content | Chrome |
|----|--------|------------------|--------|
| S0 | **Empty** | Hint + example slug links | Tiny “Add Channel” |
| S1 | **Board** | N full-height columns of blocks | Add Channel; hover: Dense/Focus, Save, Copy |
| S2 | **Add overlay** | Slug field + search field + saved mixes | Close |
| S3 | **Search overlay** | Paginated channel results + thumbs | Stop / prev / next |
| S4 | **Block detail** *(new)* | Selected block + channels it appears in | Close; Add channel chips |
| S5 | **Loading** | Spinning “Loading…” | Blocks interaction lightly |
| S6 | **Error / toast** | Short status line | Dismiss |

Modes on S1: `dense` (compact blocks) · `focus` (≈1 block / viewport).

## Component tree (current — feature components, not atoms)

```
App
├── Header
├── StreamBoard
│   ├── EmptyHero          → S0
│   └── StreamColumnView[] → S1
│       └── BlockView[]
├── AddPanel               → S2
├── SearchPanel            → S3
├── BlockDetail            → S4  (new)
├── Loader                 → S5
└── Toast / ErrorBanner    → S6
```

**Not a design system.** No shared atoms (Button, Text, Stack). Controls are mostly `.quiet` / `.field` CSS classes. That’s fine for minimal UI — don’t invent Atomic Design theatre unless it helps.

## Recommended iteration loop

1. Pick **one surface** (e.g. S1 column header, or S4 detail).
2. Restyle against **arena-boards** (screenshot / live legacy), not against modern dashboard taste.
3. Change tokens (size, color, spacing) before inventing new chrome.
4. Screenshot → compare → keep or revert.

## Visual north star

arena-boards: ~10px Helvetica, white ground, `#221351`, almost no chrome, columns fill width, captions on hover.

## API used today

- `GET /v2/channels/:slug` (+ pages)
- `GET /v2/channels/:slug/connections`
- `GET /v2/search/channels`

## API gap (esp. for S4)

- `GET /v2/blocks/:id` — full block
- `GET /v2/blocks/:id/channels` — where else this block lives *(wired in S4)*
- Also unused: search blocks/users, channel thumb, contents pagination on demand, auth / private channels, V3 API
