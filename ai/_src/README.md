# unSAME labs page (/ai)

The page served at https://unsame.fun/ai/ is `ai/index.html`. It is built from the files in this folder;
this folder itself is not published (GitHub Pages skips folders that start with an underscore).

- `template.html`: markup
- `style.css`: styles
- `kitchen.js`, `page.js`: scripts
- `copy.json`: every line of text, in English and Chinese

After changing any of them, rebuild:

    node ai/_src/build.mjs

The page has a `noindex` tag and is not linked from the rest of the site or listed in `sitemap.xml`.
Images, videos and fonts it uses are in `ai/img` and `ai/fonts`.
