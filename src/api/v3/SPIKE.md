# Are.na v3 spike — adapter gaps vs current v2 client

Spike code: `src/api/v3/` (not wired into UI). Production still uses `src/api/arena.ts` (v2).

Docs used: [developers/explore](https://www.are.na/developers/explore), [all.md](https://www.are.na/developers/all.md), [openapi.json](https://api.are.na/v3/openapi.json).

## What the spike covers

| Capability | v3 | Mapped to our UI model? |
|---|---|---|
| `GET /v3/ping` | yes | n/a |
| Rate-limit headers (`X-RateLimit-*`, tier) | yes (`getLastV3RateLimit`) | not yet used by UI |
| Channel metadata `GET /v3/channels/{id}` | yes | `adaptChannelSummary` |
| Contents page `GET …/contents` | yes (`meta.has_more_pages`) | `adaptBlock` |
| Channel connections (related) | yes | `channels[]` |
| Single block `GET /v3/blocks/{id}` | yes | `adaptBlock` |
| Block → channels | `/blocks/{id}/connections` | adapter ready; replace v2 `/channels` |
| Search | **401 without auth** | keep v2 `/search/channels` for guests |
| Eager full-channel crawl | intentionally **not** reimplemented | use load-more |

## Shape gaps (v2 → v3)

1. **Split channel** — v2 returned channel + `contents` together. v3 is meta + `/contents`. Good for load-more; breaks our “one fetch fills a column” assumption.
2. **Pagination envelope** — v3 `{ data, meta }`; v2 used top-level `contents` + `total_pages` on the channel.
3. **Images** — v3 `image.small/medium/large/square.src` (+ `src`). v2 `image.thumb/display/large/original.url`. Adapter remaps.
4. **Block class names** — v3 `Embed` ≈ our `Media`. Nested channel has `type: "Channel"` (often no `base_type`).
5. **Text body** — v3 `content: { html, markdown, plain }` (object). v2 `content` / `content_html` strings. Adapter flattens.
6. **User fields** — v3 `owner.name` / `user.name` vs v2 `username`. Adapter maps `name → username`.
7. **Follower count** — not on v3 channel payload; separate `/followers`. Our header “N followers” needs an extra call or drop for v3.
8. **Nested channel thumbs** — v3 list items do **not** embed child `contents`. Our CH→thumbs lazy fetch still required (already built).
9. **Search** — v3 `/v3/search` requires authentication. Guest add-panel search stays on v2 until PAT/OAuth.
10. **Rate limits** — guest **30/min** documented via headers. Our v2 bursts already burned Cloudflare; v3 makes the budget explicit — queue before cutover.
11. **No `/channels/:slug/thumb`** in v3 OpenAPI (v2 had a thumb convenience). Use `/contents?per=8` instead.
12. **Writes / me / groups / uploads / feed** — out of scope for viewer spike; available later with auth.

## Cutover recommendation

1. Keep v2 search until auth exists.
2. Swap channel hydrate → `v3FetchChannelPage` + per-column load more (uses `has_more_contents`).
3. Respect `getLastV3RateLimit()` in a global queue (roadmap item `api-queue`).
4. Optionally add bearer token later for private channels + `/v3/me` + v3 search.

## Smoke

```bash
npm run spike:v3
```
