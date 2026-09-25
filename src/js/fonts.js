/**
 * POST STUDIO — CURATED FONT LIBRARY
 * Retains only the most exquisite, authentic calligraphy and literary fonts.
 * Unwanted, plain UI and clunky system fonts have been removed.
 * Every font is bundled locally in assets/fonts and works 100% offline.
 */

const FONT_LIBRARY = {
  ur: [
    { family: 'Noto Nastaliq Urdu', label: 'Noto Nastaliq — نفیس نستعلیق' },
    { family: 'Gulzar', label: 'Gulzar — شاہی دبیز نستعلیق' },
    { family: 'Amiri', label: 'Amiri — روایتی شاہکار نسخ' },
    { family: 'Lateef', label: 'Lateef — کلاسیکی رواں نسخ' },
    { family: 'Noto Kufi Arabic', label: 'Noto Kufi — خطِ کوفی جدید' }
  ],
  en: [
    { family: 'Playfair Display', label: 'Playfair Display — Luxury Serif' },
    { family: 'Cormorant Garamond', label: 'Cormorant Garamond — Literary Serif' },
    { family: 'Cinzel', label: 'Cinzel — Classical Inscriptional' },
    { family: 'Great Vibes', label: 'Great Vibes — Royal Calligraphy' },
    { family: 'Dancing Script', label: 'Dancing Script — Flowing Cursive' },
    { family: 'Caveat', label: 'Caveat — Signature Handwriting' },
    { family: 'Montserrat', label: 'Montserrat — Sleek Modern Sans' }
  ]
};

const FONT_DEFAULTS = { ur: 'Noto Nastaliq Urdu', en: 'Playfair Display' };

// Warm up every bundled font so switching fonts and exporting never waits on disk.
function loadWebFonts() {
  [...FONT_LIBRARY.ur, ...FONT_LIBRARY.en].forEach(f => {
    ['400', '700'].forEach(w => document.fonts.load(`${w} 40px "${f.family}"`).catch(() => {}));
  });
}

function isUrduFont(family) {
  return FONT_LIBRARY.ur.some(f => f.family === family);
}

function buildFontOptionsHtml(primaryLang = 'ur') {
  const urOpt = FONT_LIBRARY.ur.map(f => `<option value="${f.family}" style="font-family:'${f.family}'">${f.label}</option>`).join('');
  const enOpt = FONT_LIBRARY.en.map(f => `<option value="${f.family}" style="font-family:'${f.family}'">${f.label}</option>`).join('');

  if (primaryLang === 'en') {
    return `
      <optgroup label="English Literary &amp; Calligraphy Type">
        ${enOpt}
      </optgroup>
      <optgroup label="اردو خطاطی و فونٹس (Urdu Calligraphy)">
        ${urOpt}
      </optgroup>
    `;
  }

  return `
    <optgroup label="اردو خطاطی و فونٹس (Urdu Calligraphy)">
      ${urOpt}
    </optgroup>
    <optgroup label="English Literary &amp; Calligraphy Type">
      ${enOpt}
    </optgroup>
  `;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { FONT_LIBRARY, FONT_DEFAULTS, loadWebFonts, isUrduFont, buildFontOptionsHtml };
}
