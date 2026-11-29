# Client review rooms, handover and case-study timelines

## Enable

Apply `supabase/migrations/2026-11-client-review-rooms.sql` in Supabase SQL Editor before deploying. This is additive; it does not migrate or delete existing files. Existing tables from the main setup are required.

## Admin workflow

1. Client Projects: create a project and add summary, milestones and updates. Upload final files, PDF brand guidelines or ZIP deliverables, and categorize them. Add restricted Google Drive links through Add a link.
2. Client Review Rooms: choose the client project, enter a design title and version label, and upload a JPG, PNG or WebP. Copy the client project link to share the whole room, or copy one review link to share a single design.
3. Clients click the design to leave pinned comments and enter their name to approve that exact version. Use New version for revisions; previous versions and comments stay available. Approved image, version and approval details cannot be overwritten.
4. Revoke room disables the portal, its private file downloads and all linked reviews. Individual reviews can also be revoked. Restore access deliberately re-enables the same link.
5. Project and Client case-study edit pages contain a separate Case-study timeline editor; campaigns have it in their list cards. Add, reorder or remove stages and Save timeline independently. Empty timelines are hidden. Stage images are public portfolio assets.

## Privacy and operational limits

- Links are bearer access: anyone receiving or forwarding one can open it. A typed approval name is a recorded acknowledgment, not verified identity or an electronic signature service.
- New review and handover uploads use private Supabase bucket `client-private`, not public R2. Limit: 20 MB per file. This consumes Supabase storage; restricted Drive links work for larger deliverables. Public R2 credentials are not sufficient for private files.
- Existing public uploads remain public. Replace confidential legacy files and remove the old public object separately after checking references.
- Signed draft previews expire in five minutes; handover download links in one minute. Revocation stops new links; an already issued signed URL remains usable until expiry, and downloaded copies cannot be revoked.
- Private pages/API responses are no-store and noindex with no-referrer. Direct private-page loads omit ads and analytics. Invoices continue to follow the existing exact client-email matching behavior and their existing independent invoice links.
- JSON backup includes these existing tables. Back up the new private storage bucket separately, alongside public media.

## Validation

`node scripts/test-client-review.cjs` checks input validation, invalid and revoked links, parent-room access and signing only after authorization. Database triggers enforce approved-version immutability and serialize comments with approvals; exercise these against a staging database after applying the migration.
