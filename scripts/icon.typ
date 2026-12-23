// PNG version of the browser tab icon, for older Safari versions and phone Home Screens.
// Rebuild when the logo changes: typst compile --root . --ppi 72 scripts/icon.typ public/icon.png
#set page(width: 180pt, height: 180pt, margin: 0pt, fill: none)
#image("../public/favicon.svg", width: 180pt, height: 180pt)
