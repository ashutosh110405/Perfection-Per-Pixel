# Perfection Per Pixel

**Perfection Per Pixel** (`v1.5.0`) is a desktop vector graphics, illustration, and multi-page layout studio built with **Electron**, **Paper.js**, and **opentype.js**. Designed with a frameless **Liquid Glass** interface supporting both Dark and Light themes, it combines precision vector geometry, node editing, boolean shaping, rich typography (including Designer & Hindi/Marathi Devanagari fonts), Figma-style gradient fills, and print-ready export in a standalone Windows portable executable.

---

## Key Features

### 1. Vector Drawing & Precision Shapes
- **Pick, Freehand Pick & Marquee Select:** Left-drag or **Right-Click + Drag** anywhere on the canvas to marquee-select layers, text, and vector items; resize from 8 handles, or click a selected object a second time for **Rotate & Skew mode** with a draggable pivot crosshair.
- **Figma-Style Nudge & Touchpad Navigation:** Move selected objects or nodes with `Arrow Keys` (`1 px`) or `Shift + Arrow Keys` (`10 px`), pan smoothly with laptop touchpad 2-finger scroll or `Space + Drag`, and pinch-to-zoom on touchpads.
- **Curve & Brush Tools:** Freehand (`F5`), 2-Point Line, Bezier (`Shift+F5`), Pen, Polyline, and velocity-sensitive Artistic Media brush.
- **Geometric & Smart Shapes:** Rectangle (`F6` with corner radius), 3-Point Rectangle, Ellipse (`F7`), 3-Point Ellipse, Polygon (`Y`), Star, Spiral, and Common Shapes (Heart, Arrow, Cross, Speech Callout, Starburst Badge, Diamond). Single-click drops a default shape or drag to size.

### 2. Figma-Style Vector & Node Editing (`F10`)
- **Double-Tap Enter / Exit:** Double-click any path, shape, or curve to switch straight into **Vector Edit Mode** (`F10`), then press `Esc`, `Enter`, or click **Done** in the floating bar to return to normal object selection.
- **Node & Bezier Editing:** Drag anchor nodes and Bezier handles, double-click (or use the toolbar `+` / Shape actions) on a segment to insert a node, double-click or press `Delete` on selected nodes to remove them, convert segments to Line or Curve, and switch node types (`Cusp`, `Smooth`, `Symmetric`).
- **Sculpting & Cutting:** Smudge Brush, Roughen Brush, Vector Crop, Knife (`C`) to slice shapes along a cut line, and Vector Eraser (`X`).

### 3. Boolean Shaping, Layers & Alignment
- **Shaping Operations:** Weld (Unite), Trim, Intersect, Simplify, Front Minus Back, Back Minus Front, and Create Boundary.
- **Grouping & Compound Paths:** Group / Ungroup (`Ctrl+G` / `Ctrl+U`), Combine (`Ctrl+L`), Break Apart (`Ctrl+Shift+K`), PowerClip (Place Inside Frame / Extract Contents), and Convert Outline to Object (`Ctrl+Shift+Q`).
- **Live Objects & Layers Panel:** Displays live vector/image preview thumbnails of the exact artwork on canvas alongside visibility, lock, rename, and layer ordering controls.
- **Align, Distribute & Manual Move (`px`):** Align edges/centers, Center to Page (`P`), Distribute horizontal/vertical spacing, Mirror H/V, and nudge by exact manual pixel (`X` / `Y`) step offsets just like Figma.

### 4. Typography, Live Hover Preview & Real Font Curves
- **380+ Fonts (Designer, Hindi / Marathi & Classics):** Categorized Font Browser across **Designer** (76 curated studio/editorial/display fonts), **Hindi / Marathi** (51 Devanagari typefaces with live `नमस्ते` script previews), **Sans-Serif, Serif, Slab Serif, Display, Script, Monospace, Imported**, and all installed local Windows fonts.
- **Instant Live Hover Preview:** Hover over any font in the Font Browser to preview it immediately on your selected canvas text without committing or saving; moving the cursor away or closing without clicking reverts cleanly, while clicking applies the font immediately in-document.
- **Direct Font Import (`.ttf` / `.otf` / `.woff` / `.woff2`):** Import font files directly via `+ Import` in the Font Browser, **Text > Import Font Files…**, or by dropping font files straight onto the canvas (persisted across restarts).
- **Accurate Convert Text to Curves (`Ctrl+Q`):** Converts local, imported, and catalog web fonts into editable Bezier vector paths via `opentype.js`, preserving bold weights, rotated bounds, multi-line alignment, opacity, drop shadows, and blend modes.
- **Fit Text to Path:** Curves text smoothly along any vector path.

### 5. Figma-Style Fills, Gradients, Outlines & Effects
- **Figma-Style Inline Fill & Gradient Editor:** Switch any Shape or Text (`PointText`) between **Solid**, **Linear**, **Radial**, and **None** right inside the **Props** inspector:
  - **Multi-Stop Gradient Bar:** Click the track to add color stops, drag stops smoothly to reposition (`0–100%`), edit each stop's color/hex/opacity live, flip stops (`⇄`), pick angles (`0°`, `45°`, `90°`, `135°`, or custom), or apply one-click curated gradient presets.
  - **Text Hollow Protection:** Setting Fill to `None` on text with no outline automatically applies a `1 pt` stroke so text stays visible as hollow outline text instead of disappearing.
- **Color Palette Rail:** Left-click any swatch to set Fill, right-click to set Outline, plus a custom color picker (`+`) and switchable palettes (`RGB`, `CMYK`, `Pastel`, `Gray`).
- **Fountain & Smart Fills:** Linear and Radial Fountain Gradients (`F11` / Interactive Fill `G`) with on-canvas draggable handles, plus **Smart Fill** to fill enclosed overlapping regions.
- **Outline Pen (`F12`):** Custom color, width (`pt`), dashed/dotted styles, line caps, and corner joins.
- **Effects Inspector:** Inside/Outside Contour (`Ctrl+F9`), Drop Shadow, Multi-Step Blend, and Transparency.

### 6. Workflow, Collaboration, Smooth UI & Export
- **Studio Demo Poster:** One-click sample poster (`Load Sample Poster`) showcasing editable Bezier waves, prism geometry, boolean cards, color swatch chips, and bilingual Designer + Devanagari typography.
- **Frameless Liquid Glass UI & Smooth Motion:** Unified frameless window with top-right Windows Minimize / Maximize / Close controls, smooth spring animations across modals, popovers, inspector panels, and eased view transitions (`Zoom to Page`, `Zoom to All`, `Zoom to Selection`), quick-search command palette (`Ctrl+K`), floating selection bar, Dark & Light themes, and multi-page workspace.
- **Rulers, Grid & Snap:** Live coordinate rulers (`mm`, `cm`, `in`, `pt`, `px`), drag-out guidelines from rulers, and toggleable snapping to Objects, Page, Guidelines, and Grid.
- **Editable `.ppp` Project Handoff:** Save your work as `.ppp` (`Ctrl+S` / `Ctrl+Shift+S`) and open it on any other PC in Perfection Per Pixel — all text remains editable `PointText`, all paths keep editable Bezier nodes, and all pages, layers, gradients, shadows, and guides remain intact. *(Note: Share any locally imported `.ttf`/`.otf` font files separately with teammates, or convert custom-font text to curves with `Ctrl+Q`.)*
- **Drag & Drop + Clipboard Paste:** Drop `.ppp`, `.cdr`, `.svg`, `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.bmp`, or font files (`.ttf`, `.otf`, `.woff`, `.woff2`) directly onto the canvas, or paste copied images (`Ctrl+V`).
- **All-Format Export (`Ctrl+E`):** Export your page or selection directly to **PNG, JPG, JPEG, WEBP, BMP, ICO (multi-size icon), SVG, PDF, EPS, or HTML** with configurable DPI (`96`–`600 DPI`), JPEG/WEBP quality slider, and optional transparency.

---

## Supported File Formats

| Action | Formats |
| :--- | :--- |
| **Open / Save Editable Project** | `.ppp` (Perfection Per Pixel Project), `.json`, `.cdr` |
| **Export Image & Icon** | `.png`, `.jpg`, `.jpeg`, `.webp`, `.bmp`, `.ico` (multi-size `256`–`16px` icon) — `96` / `150` / `300` / `600 DPI`, quality & transparency options |
| **Export Vector, Print & Web** | `.svg`, `.pdf` (vector print PDF), `.eps` (PostScript Level 2), `.html` (interactive standalone SVG) |
| **Import / Drag & Drop** | `.svg`, `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.bmp`, `.ttf`, `.otf`, `.woff`, `.woff2` (fonts) |

---

## Essential Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `V` / `Space` (tap) / `Space + Drag` | Move Tool / Toggle Pick Tool / Pan Canvas |
| `Arrow Keys` / `Shift + Arrow` | Nudge Selected Element or Nodes (`1 px` / `10 px`) |
| `Two-Finger Swipe` / `Pinch` | Smooth 2D Pan / Pinch-to-Zoom on Laptop Touchpad |
| `Ctrl + +` / `Ctrl + -` / `Ctrl + 0` | Zoom In / Zoom Out / Fit Page |
| `Ctrl + S` / `Ctrl + Shift + S` | Save / Save As `.ppp` Project |
| `Ctrl + E` | Export Artwork (PNG / JPG / WEBP / SVG / PDF / EPS / ICO / HTML) |
| `Ctrl + K` | Open Command & Tool Quick Search |
| `Double-Click Vector` / `F10` | Enter Shape & Node Editing Mode (`Esc`/`Enter` to exit) |
| `F5` / `Shift + F5` | Freehand / Bezier Tool |
| `F6` / `F7` / `Y` | Rectangle / Ellipse / Polygon Tool |
| `F8` | Text Tool (`Ctrl + Enter` to commit) |
| `G` / `F11` / `F12` | Interactive Fill / Fountain Fill / Outline Pen |
| `C` / `X` / `Z` / `H` | Knife / Eraser / Zoom / Pan |
| `P` | Center Selected Object(s) to Page |
| `F4` / `Shift + F4` | Zoom to All Objects / Zoom to Page |
| `Ctrl + Q` | Convert Shape or Text to Curves |
| `Ctrl + L` / `Ctrl + Shift + K` | Combine / Break Apart |
| `Ctrl + G` / `Ctrl + U` | Group / Ungroup |
| `Ctrl + D` | Smart Step-and-Repeat Duplicate |
| `Ctrl + Z` / `Ctrl + Shift + Z` | Undo / Redo |

---

## System Requirements (Windows)

### Minimum PC Specifications
- **Operating System:** Windows 10 (64-bit, Version 1903 or later) or Windows 11 (64-bit)
- **Processor (CPU):** Dual-core 64-bit x86-64 processor @ 2.0 GHz (Intel Core i3 6th Gen / AMD Ryzen 3 or equivalent)
- **Memory (RAM):** 4 GB RAM
- **Graphics (GPU):** DirectX 11 / OpenGL-compatible integrated graphics with hardware acceleration support
- **Storage:** 300 MB free disk space for the portable `.exe` and temporary runtime cache
- **Display:** 1280 × 720 resolution (1024 × 680 minimum window size)

### Recommended PC Specifications
- **Operating System:** Windows 11 (64-bit)
- **Processor (CPU):** Quad-core 64-bit processor @ 2.8 GHz or faster (Intel Core i5/i7 / AMD Ryzen 5/7)
- **Memory (RAM):** 8 GB RAM or more (for complex multi-page documents, high-node vector paths, and 300 DPI exports)
- **Graphics (GPU):** Dedicated or modern integrated GPU supporting smooth Chromium Canvas2D & CSS `backdrop-filter` compositing
- **Storage:** 500 MB+ SSD free space
- **Display:** 1920 × 1080 (Full HD) or HiDPI display

---

## Running & Building from Source

### Run the Standalone Portable `.exe`
Copy and double-click `dist\Perfection-Per-Pixel-1.5.0-Portable.exe` on any 64-bit Windows PC (no Node.js or installation required).

### Run in Development Mode
The main Electron entry file is [`electron/main.js`](electron/main.js) (`"main"` in `package.json`), loading [`src/index.html`](src/index.html):
```bash
npm install
npm start
```

### Build the Windows Portable `.exe`
```bash
npm run build:exe
```
The compiled executable is generated in `dist\Perfection-Per-Pixel-1.5.0-Portable.exe`.

---

## Credits

Created and maintained by **Ashutosh** — [github.com/ashutosh110405](https://github.com/ashutosh110405)

Built with [Electron](https://www.electronjs.org/), [Paper.js](http://paperjs.org/), and [opentype.js](https://opentype.js.org/).
