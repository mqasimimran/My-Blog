# Portfolio studio setup

Run `supabase/migrations/2026-11-portfolio-studio.sql` in Supabase SQL Editor once before deploying these changes. The script is repeatable and does not seed or replace your content. It adds the studio/media tables, reply-time field, and database-enforced schedules for projects/designs. Existing blog scheduling stays in its editor.

## Where to manage features

| Feature | Admin location | Public location |
| --- | --- | --- |
| Video edits | Portfolio Studio → video | /video-editing |
| Experiments | Portfolio Studio → experiment | /experiments |
| Digital desk | Portfolio Studio → desk; category Building / Learning / Reading | /desk |
| Before/after | Design editor's before-image field, or Studio → comparison | Chosen design/project/client/campaign page |
| Instagram grids | Studio → grid; 3/6/9/12 individual tile URLs in display order | Chosen page |
| Related content | Studio → related; select source page, then destination path | Chosen article/project/service/case study |
| Featured work | Studio → Curate & schedule | Home (up to 4 featured projects and 4 designs) |
| Availability & reply time | Site Settings | Homepage and existing availability placements |
| Service packages | Services → Packages | Service page |
| Service FAQ | Services → Edit; editable FAQ starter available | Service page |
| Interactive demo | Projects → Edit → play/demo URL | Click-to-load player on project page |
| Media library | Media Library | Reuse through the picker in designs and Studio |
| Health checks | Portfolio Health | Admin only |

## Publishing

Save as a draft by leaving Published unchecked. For a schedule, check Published and choose a future time. Time input uses the browser's local timezone; the database stores UTC. Public RLS hides future projects/designs/entries even through direct database requests. An open page may need refreshing after the publish time; server caches may take their normal refresh interval. Clearing the date publishes immediately only when Published is checked.

## Videos and images

YouTube watch/Shorts links and public Instagram post/reel links are accepted. Players load only after a click. Instagram must allow embedding; private posts, Stories, blocked embeds and login restrictions cannot be bypassed. A direct platform link remains visible. Use YouTube for reliable long-form playback.

Comparisons show full images without cropping. Use matching dimensions and alignment for a useful comparison. Upload the original and final image through the library, then select them in Studio and explain what changed. The existing design before-image field compares against gallery images.

Instagram grid tiles are uploaded artwork, not a live Instagram feed. Arrange URLs left-to-right, top-to-bottom. Visitors can inspect each tile.

## Media safety

The library indexes database references (including drafts) plus files registered after upload. It is not a full listing of every historical object in R2/Supabase. Only registered files are offered for deletion. Deletion rechecks references and refuses when any source table cannot be inspected. Links in external sites, backups or custom hardcoded pages are not reliably tracked. Do not delete files still used there. Avoid simultaneous content edits and deletion.

## Verification

- `node scripts/test-portfolio-studio.cjs` — URL validation, provider parsing and private-network protection.
- `npx tsc --noEmit` and targeted ESLint.
- After applying SQL: create one draft video; confirm public REST cannot read it. Set Published with tomorrow's time; confirm it stays hidden. Change to a past time; verify it appears. Repeat for a test project/design.
- Upload an image, attach it to a draft design, and confirm media deletion is blocked; unlink it before deleting a disposable test asset.
- Check packages, FAQ wording, actual response time and project details before publishing. No prices, availability promises or achievements were invented.
