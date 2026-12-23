# Personal Blog

This is my personal blog available at https://blog.hedwig.sh

## Posts

Each post lives in `urara/<section>/<slug>/+page.svelte.md`. Front matter follows Urara conventions (`title`, `created`, `published`, `tags`, and `image` when a cover exists). Local images, video files, and posters sit next to that markdown file and are referenced with site paths such as `/ln/example-post/cover.jpg`.

Existing series keep their current URLs, including About, Async Rust, Linux Kernel, Brink Grant, lnprototest, and Whoop.

## Site domain

Canonical URLs, Open Graph tags, feeds, and the web manifest use `https://blog.hedwig.sh` by default. Override the host with `URARA_SITE_DOMAIN` (hostname only, for example `blog.hedwig.sh`). Values that include `http://`, `https://`, or a trailing slash are normalized so the protocol is never doubled.
