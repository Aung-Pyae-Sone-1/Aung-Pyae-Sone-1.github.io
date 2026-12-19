# Portfolio website

Live at https://aung-pyae-sone-1.github.io

My personal portfolio page, in plain HTML, CSS and JavaScript. There is nothing to install or build.

## Open it

Double-click `index.html`, or run a small local server in this folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

| File | What it does |
|---|---|
| `index.html` | All the text and the order of the sections |
| `style.css` | Light and dark colours (at the top), fonts, layout and button animations |
| `script.js` | Theme button, screenshot buttons, copy email, and the two small demos |
| `assets/` | Screenshots and the fonts (Funnel Display, Funnel Sans, and Tilt Neon for the picture names) |

## Change a project's colour

Each project in `index.html` has a number like `style="--h:160"`. It is a point on the colour wheel from 0 to 360, and it sets that project's colours in both light and dark mode.
