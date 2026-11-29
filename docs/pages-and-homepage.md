# Pages & homepage

Run `supabase/migrations/2026-11-site-presentation.sql` in the Supabase SQL Editor before using the new admin screen. This only adds two settings columns and their public read permissions; it does not delete content. Then deploy the code.

Open **Admin → Page Visibility** (`/admin/presentation`) to show or hide pages.

- Uncheck pages you are not ready to show and save. Courses starts hidden. Home, Contact, Privacy and admin remain available.
- Hidden sections disappear from navigation, search results and the sitemap. Their public routes, including child pages, show Not Found. This is a publishing control, not database privacy: unpublish confidential content separately.
- Refresh after changing page visibility. The homepage also refreshes featured selections on mount and when the browser window regains focus.
- In **Admin → Clients & Case Studies** or **Client Campaigns**, click **Feature** on an item. This saves immediately and confirms success. Use **Homepage cover** beside it to upload, paste or reuse an image, then click **Save cover**. Existing selections and covers are retained. Projects remain managed through Admin → Projects or Portfolio Studio.
- Only clients marked public on Design and published campaigns belonging to those clients can appear. If Design is hidden, its homepage features are hidden too. Draft, removed and unavailable sources are skipped without deleting the saved selection.
- The optional cover is specific to the homepage card. Without one, the existing share image is used. Removing a feature does not delete its campaign, case study or cover file.

Use **1920 × 1080 (16:9)** for consistent project/case-study covers. Existing **1900 × 900 (19:9)** images also work: the entire image fits inside the 16:9 frame, with a small amount of space above and below. Cover images no longer zoom or crop on hover.

No content or settings were changed in the live database as part of implementation.
