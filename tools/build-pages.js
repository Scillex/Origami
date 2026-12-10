// Génère une page par modèle (m/<id>.html), sitemap.xml et robots.txt.
// À relancer après chaque changement de models.js :  node tools/build-pages.js
// BASE = adresse publique du site (à changer quand le nom ou le domaine changera).
const BASE = "https://scillex.github.io/Origami/";
const REPO = "https://github.com/Scillex/Origami";
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const models = vm.runInNewContext(fs.readFileSync(path.join(root, "models.js"), "utf8") + ";models");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const known = v => v && v !== "Not specified" && v !== "Not rated";
const LANGS = { fr: "Français", de: "Deutsch", it: "Italiano", es: "Español", pt: "Português", ja: "日本語" };
const dir = path.join(root, "m");
fs.mkdirSync(dir, { recursive: true });
for (const f of fs.readdirSync(dir)) if (f.endsWith(".html")) fs.unlinkSync(path.join(dir, f));
for (const m of models) {
  const imgs = [m.img, ...(m.more || [])].filter(Boolean);
  const facts = [["Level", m.l], ["Instructions", m.a === "To check" ? "" : m.a], ["Book", m.bk], ["Time", m.h], ["Paper", m.p],
    ["Starting size", m.s], ["Sheets", m.c > 1 ? m.c : ""], ["Finished size", m.f], ["Category", m.cat]].filter(([, v]) => known(v));
  const desc = `${m.n} origami by ${m.d}.` + (known(m.l) ? ` Level: ${m.l}.` : "") + (m.bk ? ` Found in ${m.bk}.` : "") + " Photos and credits on the origami search engine.";
  const url = BASE + "m/" + m.id + ".html";
  const names = Object.entries(m.names || {}).filter(([, v]) => v.toLowerCase() !== m.n.toLowerCase());
  const report = `${REPO}/issues/new?title=${encodeURIComponent("Report: " + m.n + " (" + m.d + ")")}&body=${encodeURIComponent("Page: " + url + "\n\nWhat should be changed?\n")}`;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(m.n)} by ${esc(m.d)} · 折り紙 Origami</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article"><meta property="og:title" content="${esc(m.n)} by ${esc(m.d)}">
<meta property="og:description" content="${esc(desc)}">${m.img ? `\n<meta property="og:image" content="${BASE}${esc(m.th || m.img)}">` : ""}
<meta property="og:url" content="${url}"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="../fonts/fonts.css">
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="../pages.css">
<link rel="stylesheet" href="../themes.css">
<script src="../theme.js"></script>
</head>
<body>
<header>
  <a class="logo" href="../index.html" lang="ja" aria-label="折り紙, back to search"><ruby>折<rt>お</rt></ruby>り<ruby>紙<rt>がみ</rt></ruby></a>
  <nav><a href="../index.html#results">Search</a><a href="../beginners.html">Beginners</a><a href="../history.html">History</a></nav>
</header>
<div class="hero"><h1>${esc(m.n)}</h1><p>by ${esc(m.d)}${m.ph && m.ph !== m.d ? ` · folded and photographed by ${esc(m.ph)}` : ""}</p></div>
<div class="layout solo">
<main>
<section>
${facts.length ? `<dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
${m.t ? `<p><b>Folding tip.</b> ${esc(m.t)}</p>` : ""}
${imgs.length ? `<div class="gal">${imgs.map((s, i) => `<img src="../${esc(s)}" alt="${esc(m.n)} by ${esc(m.d)}, folded by ${esc(m.ph || m.d)} (photo ${i + 1})" loading="${i ? "lazy" : "eager"}">`).join("")}</div>` : ""}
${m.cp ? `<p><a href="../${esc(m.cp)}">Crease pattern</a> (by ${esc(m.d)}, shared with permission).</p>` : ""}
${m.u ? `<p><a href="${esc(m.u)}" target="_blank" rel="noopener">Where to learn it</a></p>` : ""}
${names.length ? `<p class="tags"><b>Also called:</b> ${names.map(([l, v]) => `<a lang="${l}" title="${LANGS[l] || l}">${esc(v)}</a>`).join(" ")}</p>` : ""}
<p><a href="../index.html#${esc("model-" + m.id)}">Open in the search engine</a> to see more origami like this one.</p>
</section>
</main>
</div>
<footer>Free and made for the community · Made by <a href="https://www.youtube.com/@miko-art" target="_blank" rel="noopener">MIKO</a> · <a href="../privacy.html">Privacy</a> · <a href="${report}" target="_blank" rel="noopener">Report a problem with this page</a></footer>
</body>
</html>
`;
  fs.writeFileSync(path.join(dir, m.id + ".html"), html);
}
const urls = ["", "beginners.html", "history.html", ...models.map(m => "m/" + m.id + ".html")];
fs.writeFileSync(path.join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${BASE}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(root, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`);
console.log(models.length + " pages, sitemap.xml, robots.txt");
