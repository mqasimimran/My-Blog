# Image delivery without Vercel transformations

Next Image uses `unoptimized: true`. SiteImage also serves the saved URL directly. Neither creates /_next/image requests. Existing files and database URLs are unchanged.

New normal admin uploads are compressed in the browser to WebP when beneficial and capped at 1920 px on their longest side. Oversized images retain the resized result even when the original compression happened to be smaller. SVG, GIF and explicit original-file uploads remain unchanged. New R2 objects have unique paths and 30-day immutable cache headers; new Supabase uploads receive a 30-day cache lifetime.

R2 images retry once through /api/media-image when the browser cannot reach the media domain. The endpoint only accepts raster images inside blog-images or resume-images beneath R2_PUBLIC_URL. It rejects redirects, credentials, query strings and other hosts. It copies bytes without transforming them. Successful responses are cached for one day at the CDN. This fallback still uses Vercel function/data-transfer resources, but no image transformations. Normal delivery goes straight to R2.

Deploy these changes to affect the live website. Existing browser tabs and older deployments can still request Vercel transformations. This does not reset usage already counted. Older large originals may transfer more bytes without on-demand resizing; replace those with compressed uploads if needed.

Verification: node scripts/test-image-delivery.cjs, lint, production build, browser direct-media and forced-fallback checks.
