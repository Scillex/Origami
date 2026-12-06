# 折り紙 OSE · Origami Search Engine

A free search engine for origami models, made for the community by [MIKO](https://www.youtube.com/@miko-art).
Search by name (even with typos, and in several languages), by creator, level, paper or category, then follow the links to learn the model from its creator, a book or an official video.

Live site: https://scillex.github.io/Origami/

## Principles
- **Respect for designers.** Every model credits its creator. The site shows no crease pattern or diagram without the creator's permission, and links to the official source instead.
- **Free and without accounts.** Searching is free, with no sign-up and no tracking. Fonts are hosted on the site itself.
- **Removal on request.** A designer can ask for a change or removal through "Report a problem" on any page, or through the contact in the About dialog.

## How it works
It is a static site (HTML, CSS and JavaScript), with no server.
- `models.js` holds the list of models. The comments at the top explain every field.
- `index.html` is the search engine; `beginners.html` and `history.html` are guide pages.
- `m/<id>.html` are one static page per model, generated for search engines.

To add or change a model, edit `models.js`, then run:

```
node tools/build-pages.js
```

This rewrites `m/`, `sitemap.xml` and `robots.txt`. Open `index.html` in a browser, or serve the folder with any static server.

## Licence
The code is under the [MIT licence](LICENSE). The licence covers the code only: photos are © MIKO, and models and crease patterns belong to their designers.

## Photos and credits
Photos marked "folded and photographed by MIKO" are by MIKO. The designs belong to their creators.

## Contributing
Found a mistake or a missing model? Open an [issue](https://github.com/Scillex/Origami/issues/new). Accounts and community contributions are planned for later.
