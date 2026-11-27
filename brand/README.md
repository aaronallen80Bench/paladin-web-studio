# Paladin Web Studio brand kit

| File | Use |
|---|---|
| `logo-mark.svg`, `logo-mark-512.png` | The shield "P" mark (transparent). Favicons, small spaces. |
| `logo-mark-reverse.svg` | White shield with a blue P, for blue or dark backgrounds. |
| `logo-wordmark.svg`, `logo-wordmark.png` | Mark + "Paladin / WEB STUDIO" for light backgrounds (PNG is 1428x480, transparent, tightly cropped). |
| `logo-wordmark-white.svg`, `logo-wordmark-white.png` | Same, white text, for dark backgrounds. |
| `facebook-profile-720.png` | Facebook profile picture (720x720). Mark centered so it reads inside the circle crop. |
| `facebook-cover-1640x624.png` | Facebook cover. Logo and tagline sit in the center safe area; the illustrations at the edges may be cropped on phones. |
| `og-image.png` | 1200x630 link-preview image (the site uses a compressed copy at `site/img/og-image.jpg`). |
| `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | App/home-screen icons (copies are in `site/`). |
| `src/` | The HTML files used to render the PNGs (re-render with `tools/shot.mjs`). |

Colors: navy `#14213d`, blue `#1f4fb8`, light blue `#e6edfb`, gold `#f2b632`, warm paper `#fbf8f2`.
Fonts: Fraunces (headings, wordmark) and Inter (body, "WEB STUDIO"), both free Google Fonts.

The wordmark SVGs are self-contained: tiny subset copies of Fraunces and Inter (both SIL Open Font
License) are embedded, so they render the same everywhere, including inside an <img> tag. Some print
or design tools ignore embedded web fonts; if a print shop asks for outlined text, convert the text
to outlines in Inkscape or Figma (Text > Object to Path), or send the PNG.
Rebuild the SVGs with tools/make_wordmark.py.
