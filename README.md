# ✒️ Poetry & Quote Studio (Urdu 3D Post Studio)

[![Live Web App](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-gold?style=for-the-badge&logo=githubpages&logoColor=white)](https://kamran5h.github.io/Urdu-Poetry-Studio/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)
[![Output Quality](https://img.shields.io/badge/Export-4K%20UHD%20(3840px)-emerald?style=for-the-badge)](https://kamran5h.github.io/Urdu-Poetry-Studio/)
[![Test Suite](https://img.shields.io/badge/Tests-50%2F50%20Passing-brightgreen?style=for-the-badge)](test_studio.js)
[![Offline First](https://img.shields.io/badge/Architecture-100%25%20Offline%20First-purple?style=for-the-badge)](#privacy--offline-first)

> **A professional, high-art 4K typography & 3D poetry post designer.** Tailored for Urdu (*Nastaliq*, *Naskh*, *Kufi*) and English classical literature, poetry, quotes, and aphorisms with tactile materials, dynamic Wasli paper backings, and instant clipboard export.

---

## 🌟 Live Demo

Experience the full studio directly in your browser:
👉 **[https://kamran5h.github.io/Urdu-Poetry-Studio/](https://kamran5h.github.io/Urdu-Poetry-Studio/)**

---

## ✨ Flagship Highlights

### 📜 1. Classical Masterpieces & Inspirations Library
- **1-Click Heritage Curation**: Pre-loaded with iconic verses and couplets with fine-tuned font, material, and backdrop pairings:
  - **Urdu Giants**: Mirza Ghalib, Allama Muhammad Iqbal, Faiz Ahmed Faiz, Ahmed Faraz, Jaun Elia, Parveen Shakir, Mir Taqi Mir, and Habib Jalib.
  - **English & World Classics**: Mevlana Rumi, Robert Frost, John Keats, William Shakespeare, and Kahlil Gibran.
- Automatically selects fitting Wasli parchment, typography scale, and 3D material finishes.

### 🪶 2. Poetic Diacritics & Calligraphic Flourishes Toolbar
- Quick-insert authentic literary and Nastaliq glyphs directly into the verse editor:
  - `؏` *(Misra / Verse indicator)*
  - `ؔ` *(Takhallus / Poet pen-name signet)*
  - `؁` *(Sanah / Historical year marker)*
  - `﷽` *(Bismillah calligraphy)*
  - `۝` *(Ayah / Couplet separator)*
  - `—` *(Persian Em-Dash for poet attribution)*
  - `❦` `✦` `🪶` `❊` *(Floral and calligraphic ornaments)*

### 📷 3. Custom Photo Uploads & 100+ Atmospheric Backdrops
- **Your Own Imagery**: Upload any local photo from your device. The studio seamlessly processes it and creates a responsive template card in real-time.
- **104 Handcrafted Backdrops Across 12 Categories**:
  - **Natural & Organic**: Twilight rain on windowpane, Kashmir Autumn Chinar leaf trails, Mughal Makrana white marble arches, Himalayan Deodar pine mists, and Lilac Dawn lakes.
  - **Authentic Papers**: Handmade Khadi paper, Zar-Afshan gold-leaf speckled Wasli, tea-stained manuscripts, and vintage library folios.
  - **Dark Mood & Gradients**: Midnight sapphire, obsidian ink, twilight horizon, emerald velvet, and warm sepia.

### 📋 4. Direct 4K Clipboard Copy & Lossless Export
- **One-Click 4K Clipboard (`Ctrl+C`)**: Renders uncompressed 4K canvas output directly into your system clipboard via the native Web Clipboard API for instant pasting into Photoshop, Figma, WhatsApp Web, Twitter, or Discord.
- **Ultra-High Definition Canvas Engine**:
  - **1:1 Square Post**: `3840 × 3840 px` (Instagram, Facebook feed, Twitter)
  - **9:16 Vertical Story**: `2160 × 3840 px` (Instagram Story, TikTok, YouTube Shorts, WhatsApp Status)
- Lossless PNG and high-compression JPEG pipelines with automatic DPR scaling.

### 📐 5. Free 2D Movement, Tactile Resizing & Smart Snapping
- **Total Creative Placement**: Move individual verses, poet seals, or the entire post freely in both X and Y coordinates.
- **Group Dragging**: Intuitive bounding box allows repositioning the whole composition at once without breaking layout rhythm.
- **Corner Scale Handle**: Drag the corner resize node directly on the preview stage for fluid, visual typography scaling.
- **Smart Guides**: Magnetic snapping to exact horizontal and vertical center axes with visual crosshair guides.
- **Text Alignment**: One-click **Left**, **Center**, and **Right** alignment with contextual RTL/LTR font spacing.

### 💎 6. Multi-Pass 3D Text Shaders & Wasli Enclosures
- **Tactile Material Shaders**:
  - `24K Imperial Gold` (Specular highlights, soft ambient glow, gradient edge bevel)
  - `Platinum Silver` (Cool reflective metallic)
  - `Carrara Marble` (Polished mineral stone)
  - `Royal Emerald` (Deep jewel green with golden luminance)
  - `Sunset Amber` (Warm twilight radiance)
  - `Rose Gold` (Delicate blush metallic)
  - `Carved Teakwood` (Relief woodblock finish)
  - `Letterpress Engraved` (Subtle tactile paper depression)
  - `Flat Wasli Ink & White` (Crisp classical calligraphy)
- **Dynamic Adaptive Backing Cards**:
  - Automatically calculates bounding hulls and flows behind your poetry: *Parchment (Wasli)*, *Minimal Frosted Card*, *Gold Vellum*, *Glass Panel*, *Mughal Arch (Mehrab)*, and *Stone Tablets*.

### ↩️ 7. Full Undo / Redo History Stack
- Deep snapshot state tracking (`Ctrl+Z` to undo, `Ctrl+Y` / `Ctrl+Shift+Z` to redo).
- Experiment fearlessly with typography, layouts, colors, and materials.

---

## ⌨️ Keyboard Shortcuts Reference

| Shortcut | Action | Scope |
| :--- | :--- | :--- |
| <kbd>Ctrl</kbd> + <kbd>Enter</kbd> | **Export 4K PNG** | Global |
| <kbd>Ctrl</kbd> + <kbd>C</kbd> | **Copy 4K to Clipboard** *(when no text highlighted)* | Global |
| <kbd>Ctrl</kbd> + <kbd>Z</kbd> | **Undo** last modification | Stage |
| <kbd>Ctrl</kbd> + <kbd>Y</kbd> / <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd> | **Redo** last modification | Stage |
| <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> | **Micro-Nudge** selected element by `0.5%` | Stage |
| <kbd>Shift</kbd> + <kbd>Arrows</kbd> | **Fast-Nudge** selected element by `2.5%` | Stage |
| <kbd>+</kbd> / <kbd>-</kbd> | **Scale Font Size** up or down | Stage |
| <kbd>Esc</kbd> | **Select Entire Post** / Close Modal | Stage |
| <kbd>?</kbd> | **Toggle Shortcuts Cheat Sheet** | Global |

---

## 🗂️ Architectural Overview

```
Urdu-Poetry-Studio/
├── index.html                   # Semantic studio UI shell with high-contrast dark theme
├── launcher.py                  # Zero-dependency local HTTP development server
├── launch_studio.bat            # Windows 1-click launch batch script
├── test_studio.js               # 50-test headless CI verification test suite
├── assets/
│   ├── fonts/                   # Fully bundled SIL OFL fonts (Nastaliq, Naskh, Serif, Cursive)
│   └── templates/               # 104 high-resolution Wasli papers, landscapes, and marble backdrops
└── src/
    ├── css/
    │   ├── fonts.css            # Local font-face declarations (Zero external CDN calls)
    │   ├── 3d-materials.css     # CSS shaders, drop shadows, and metallic gradients
    │   └── studio.css           # Glassmorphic editor layout, toolbars, and HUD
    └── js/
        ├── fonts.js             # Font registry, fallback stacks, and RTL rules
        ├── templates.js         # Backdrop catalog, categories, and custom upload register
        ├── inspiration.js       # Curated Urdu & English classical poetry library
        ├── editor.js            # Core state engine, 2D drag coordinates, and history stack
        ├── exporter.js          # High-density 4K canvas renderer & clipboard pipeline
        └── app.js               # UI controller, event bindings, and toast notifications
```

---

## 🔒 Privacy & Offline-First

- **Zero External CDNs**: All 16+ font families are stored locally as standard WOFF2/TTF webfonts in `assets/fonts/`.
- **Zero Telemetry or Cloud Transmission**: Everything is rendered client-side on an HTML5 `<canvas>` element inside your browser sandbox.
- **Works 100% Offline**: Can run off a thumb drive or local filesystem without internet connectivity.

---

## 🚀 Running Locally

### Option 1: 1-Click Batch (Windows)
Double-click **`launch_studio.bat`**. It spins up a lightweight local server and opens your default browser.

### Option 2: Python HTTP Server
```bash
python launcher.py
```
Open [http://localhost:8000](http://localhost:8000) in Chrome, Edge, or Brave.

### Option 3: Node.js Testing & Verification
```bash
node test_studio.js
```
Runs the full 50-point automated integration suite verifying font configurations, backdrops, 2D coordinate calculations, undo/redo stacks, and 4K exporter rendering.

---

## 📜 License

Released under the **[MIT License](LICENSE)**. Created with craftsmanship by **[Muhammad Kamran Ashraf (Kamran5H)](https://github.com/Kamran5H)**.

---

<div align="center">

<a href="https://github.com/Kamran5H">
  <img src="https://raw.githubusercontent.com/Kamran5H/Kamran5H/main/assets/kamran-developer-badge.png" width="85" height="85" style="border-radius: 50%; border: 2px solid #00F2FE; box-shadow: 0 4px 14px rgba(0,0,0,0.18);" alt="Developer: Kamran Ashraf" />
</a>

<br/>

### 👨‍💻 **Developer:** [Kamran Ashraf](https://github.com/Kamran5H)
*AI Systems Architect • Computational Physical Chemist • Automation Pioneer*

[![Developer Profile](https://img.shields.io/badge/GitHub-Kamran5H-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/Kamran5H)
[![Developer Portfolio](https://img.shields.io/badge/Portfolio-Visit%20Website-00F2FE?style=flat-square&logo=vercel&logoColor=black)](https://kamran5h.github.io/Portfolio/)
[![Contact Email](https://img.shields.io/badge/Email-chkamran32b%40gmail.com-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:chkamran32b@gmail.com)

</div>

