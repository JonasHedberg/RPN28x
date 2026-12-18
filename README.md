# RPN 28x – website

The website for RPN 28x, the 28C and 28S classic RPL calculators for iPhone, iPad and Mac.
Plain HTML and CSS in `docs/`, no build step, no cookies, no analytics and no third-party code.

```
docs/index.html     Product page
docs/help.html      Help Center (iPhone & iPad / Mac)
docs/support.html   Support through GitHub Issues
docs/privacy.html   Privacy policy (same text as in the app)
docs/404.html       Error page
docs/assets/        Styles, script, icons and screenshots
```

## Publishing

**Settings → Pages:** *Deploy from a branch*, `main`, `/docs`.
The site is then at https://jonashedberg.github.io/RPN28x/ (the address is case sensitive).

`404.html`, `sitemap.xml`, `robots.txt` and the `canonical` / `og:` tags assume that address.
Change them if the repo is renamed or a custom domain is used.

## When the app is on the App Store

1. Paste the link into `APP_STORE_URL` at the top of `docs/assets/js/site.js`.
   Until then every App Store button reads "Coming soon".
2. Add `<meta name="apple-itunes-app" content="app-id=…">` to the `<head>` of the four pages.

## Support links

The support links go to GitHub Issues in `JonasHedberg/RPN28x-iOS`. That repo must be public with
Issues turned on; otherwise change the address in `docs/*.html`.
