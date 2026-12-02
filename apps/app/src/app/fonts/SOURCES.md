# Bundled fonts

All faces are variable WOFF2 files committed to the repository; the app never
fetches from Google Fonts at build or runtime. Each family is licensed under the
SIL Open Font License 1.1 (see the matching `OFL-*.txt`).

| File | Family | Axes | Upstream | Version | License |
| --- | --- | --- | --- | --- | --- |
| `be-vietnam-pro-variable.woff2` | Be Vietnam Pro | `wght` 100–900 | [bettergui/BeVietnamPro](https://github.com/bettergui/BeVietnamPro) `fonts/variable/BeVietnamPro[wght].ttf` @ `804e62d81abb` | 1.002 | OFL 1.1 |
| `playfair-display-variable.woff2` | Playfair Display | `wght` 400–900 | [google/fonts](https://github.com/google/fonts) `ofl/playfairdisplay/PlayfairDisplay[wght].ttf` @ `659809eda7ec` | 1.203 | OFL 1.1 |
| `literata-variable.woff2` | Literata | `opsz` 7–72, `wght` 200–900 | [google/fonts](https://github.com/google/fonts) `ofl/literata/Literata[opsz,wght].ttf` @ `659809eda7ec` | 3.103 | OFL 1.1 |
| `geist-mono-variable.woff2` | Geist Mono | `wght` 100–900 | [vercel/geist-font](https://github.com/vercel/geist-font) `fonts/GeistMono/variable/GeistMono[wght].ttf` @ `ef2597cfc42f` | 1.700 | OFL 1.1 |

Conversion: TTF → WOFF2 with `fontTools` + `brotli` (`TTFont(..., flavor="woff2")`).
Literata was additionally subset with `pyftsubset` to the Latin, Latin Extended
and Vietnamese Unicode ranges (keeping all OpenType layout features) to stay
under the size budget; all Vietnamese codepoints, including the combining tone
marks U+0300–U+0309 and U+0323, are retained. The other three files ship the
complete upstream variable font.

Coverage check (all present): `ế ở ữ ạ ầ ỹ đ Đ`. Playfair Display and Geist Mono
do not contain the Vietnamese đồng sign `₫` (U+20AB); Be Vietnam Pro and Literata
do.
