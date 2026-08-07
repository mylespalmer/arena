# Arena — find your way around

**Gallery home:** [http://127.0.0.1:5173/?gallery=1](http://127.0.0.1:5173/?gallery=1)

Use the gallery links to see the surface, then **⌘F** the root class (e.g. `.empty`, `.column`) in the repo to jump to markup + styles.

## Screens → gallery → ⌘F

| ID | State | Gallery | ⌘F for | Files |
|----|--------|---------|--------|-------|
| S0 | Empty | [s0](http://127.0.0.1:5173/?gallery=1#s0) | `.empty` · `.empty__mixes` · `.block--mix` | `EmptyHero.tsx` + `EmptyHero.css` |
| S1 | Board | [s1](http://127.0.0.1:5173/?gallery=1#s1) | `.stream-board` · `.column` · `.block` | `StreamBoard` / `StreamColumn` / `BlockView` (+ `.css`) |
| S2 | Add overlay | [s2](http://127.0.0.1:5173/?gallery=1#s2) | `.overlay` · `.overlay__help` | `AddPanel.tsx` + `Overlay.css` |
| S3 | Search | [s3](http://127.0.0.1:5173/?gallery=1#s3) | `.search-panel` · `.search-item` | `SearchPanel.tsx` + `SearchPanel.css` |
| S4 | Block detail | [s4](http://127.0.0.1:5173/?gallery=1#s4) | `.detail` · `.overlay--detail` | `BlockDetail.tsx` + `BlockDetail.css` |
| S5 | Loading | [s5](http://127.0.0.1:5173/?gallery=1#s5) | `.loader` · `.ring` · `.ring__stroke` | `Loader.tsx` / `Ring.tsx` (+ `.css`) |
| S6 | Toast / error | [s6](http://127.0.0.1:5173/?gallery=1#s6) | `.toast` · `.error-banner` | `Loader.tsx` + `Loader.css` (ErrorBanner in `App.tsx`) |

## Design language → gallery → ⌘F

| What | Gallery | ⌘F for | Files |
|------|---------|--------|-------|
| Tokens / colours | [tokens](http://127.0.0.1:5173/?gallery=1#tokens) | `--color-dark` | `styles/tokens.css` |
| Type voices | [type](http://127.0.0.1:5173/?gallery=1#type) | `.text-body` · `.text-label` · `.text-headline` | `styles/primitives.css` |
| Controls | [controls](http://127.0.0.1:5173/?gallery=1#controls) | `.quiet` · `.field` · `.header__add` | `styles/primitives.css` |
| Block types | [blocks](http://127.0.0.1:5173/?gallery=1#blocks) | `.block` · `.block__file` | `BlockView.tsx` + `BlockView.css` |
| Header chrome | (on [s1](http://127.0.0.1:5173/?gallery=1#s1)) | `.header` · `.header__add` | `Header.tsx` + `Header.css` |
| Column footer | (on [s1](http://127.0.0.1:5173/?gallery=1#s1)) | `.column__controls` | `StreamColumn.tsx` + `StreamColumn.css` |
| Gallery chrome | — | `.lab` · `.lab-frame` | `lab/Gallery.tsx` + `lab/gallery.css` |
| App shell | — | `.app` | `App.tsx` + `App.css` |

## Component tree

```
App                         →  .app
├── Header                  →  .header
├── StreamBoard             →  .stream-board
│   ├── EmptyHero           →  .empty                 (#s0)
│   └── StreamColumnView[]  →  .column                (#s1)
│       └── BlockView[]     →  .block                 (#blocks)
├── AddPanel                →  .overlay               (#s2)
├── SearchPanel             →  .search-panel          (#s3)
├── BlockDetail             →  .overlay--detail .detail (#s4)
├── Loader                  →  .loader                (#s5)
└── Toast / ErrorBanner     →  .toast / .error-banner (#s6)
```

Rule of thumb: gallery link to see it → ⌘F the class → edit the sibling `.css` (or `tokens.css` / `primitives.css` if it should apply everywhere).
