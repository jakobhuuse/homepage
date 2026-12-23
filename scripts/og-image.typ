// Link-preview image (Open Graph), 1200×630. Colours match src/styles/global.css.
// Rebuild after changing it: typst compile --root . --ppi 72 scripts/og-image.typ public/og.png
#set page(width: 1200pt, height: 630pt, margin: (x: 96pt, y: 88pt), fill: rgb("#0d1117"))
#set text(font: "Avenir Next", fill: rgb("#ccd1d7"))

// The browser tab icon, cropped to the letter. Its dark square matches the page background.
#let scale = 2.9
#let logo = box(width: 32pt * scale, height: 44.8pt * scale, clip: true,
  place(top + left, dx: -16pt * scale, dy: -9.6pt * scale,
    image("../public/favicon.svg", width: 64pt * scale, height: 64pt * scale)))

#set par(spacing: 0pt)
#v(1fr)
#text(size: 44pt, weight: "medium")[Jakob Huuse]
#v(52pt)
// The logo is the "h" of huuse.dev, so it matches the height and colour of the other letters.
#logo#h(13pt)#text(size: 170pt, weight: "semibold", fill: rgb("#f0f6fc"))[uuse.dev]
#v(68pt)
#text(size: 40pt, fill: rgb("#a3a6ad"))[Machine learning projects & browser games]
#v(1fr)
