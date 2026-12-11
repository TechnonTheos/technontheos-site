# Word Lineages (linguistics.technontheos.com)

Interactive word-history tree with pronunciation audio. Static files, no build step.

- `index.html`: the page. `audio/`: MP3 clips, listed in `audio/manifest.json`.
- Served by the Cloudflare Worker `technontheos-linguistics` (config in `wrangler.jsonc`).
  Push to `main` and Cloudflare redeploys in about a minute.
