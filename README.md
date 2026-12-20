# aliasvip.com

Static website for АЛИАС ВИП ЕООД (HTML, CSS and JavaScript only, with no build step).

## Structure

```
index.html        the whole one-page site (Bulgarian)
404.html          "page not found" page for GitHub Pages
css/style.css     styles
js/main.js        mobile menu, gallery filters, lightbox, contact form
images/           logos, favicons, photos (gallery/ = full size, gallery/thumbs/ = previews)
CNAME             custom domain for GitHub Pages (aliasvip.com)
robots.txt, sitemap.xml
```

## Publish on GitHub Pages

1. Copy everything in this folder to the root of the repository that serves aliasvip.com
   (replacing the old "coming soon" files: vendor/, css/coming-soon*, mp4/ and so on).
2. Commit and push. Pages serves `index.html` from the root; `CNAME` keeps the custom domain.

## Editing

- Phones and email appear in `index.html` (search for `359899005008`, `359888060168` / `alias.vipltd@gmail.com`)
  and the phone also in `js/main.js` (`PHONE_INTL`, used for Viber and WhatsApp).
- Gallery: each photo is a `<figure class="g-item" data-cat="...">` block between
  `<!-- GALLERY:START -->` and `<!-- GALLERY:END -->`. Categories: `dograma`, `ostaklyavane`,
  `shtori`, `roletki`, `konstrukcii`.
- The contact form has no server. It builds the message in the browser and opens:
  - WhatsApp: `https://wa.me/359899005008?text=...` (official link, message is pre-filled);
  - Viber: `viber://chat?number=%2B359899005008&draft=...`. Viber does not officially support
    pre-filled text for a normal number, so the message is also copied to the clipboard and the
    visitor is told to paste it if it does not appear.
