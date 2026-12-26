# DraftForge project guidelines

Open the project root in WebStorm and run index.html in a browser. Keep the four classic scripts in their current dependency order. Opening the HTML as a local file must remain supported.

- Keep shared calculations pure in core.js and put all champion tags and synthetic match generation in data.js. Do not import browser APIs into either module.
- Keep the demo seed stable and update the corresponding tests intentionally when the dataset changes. Preserve the documented units and team perspective.
- Keep all dependencies local. Do not add network calls, external art, external fonts or a build step. Use original SVG geometry for charts and symbols.
- Escape imported labels and notes at the HTML boundary. Never insert raw scrim JSON into the DOM. Check data before replacing the current session.
- Preserve keyboard access, responsive layout and the print sheet. Never write captures into the normal saved state.
- Run node --test and inspect the four screenshot URLs in README.md. Check a complete 3–2 Fearless series after draft changes and verify that a print preview fits one sheet.
- Keep editorial content in English. Describe tool usage and the limitations of heuristic tags accurately.
