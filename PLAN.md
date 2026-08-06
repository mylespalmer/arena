# Arena consolidation plan

Single modern baseline: Vite + React + TypeScript in `arena/`.

## Sources
- **Features:** arena-boards (search, pagination, related, sortable) + relational (HTTPS, hash mixes, multi-type blocks)
- **Style:** relational tokens (#221351 purple, sticky chrome, hover captions, blur panels)
- **Ignore:** relational-react / reactional shells

## Build order
1. Scaffold ✓
2. Design tokens + global CSS
3. Are.na client + typed models
4. Stream context (load / remove / shuffle / hash sync)
5. Block renderers (Image, Text, Media, Link, Attachment)
6. Columns + multi-stream board
7. Add panel (slug) + search panel (pagination)
8. Related channels + drag-reorder columns + loader
9. Verify build + browser smoke test
