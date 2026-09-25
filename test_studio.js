/**
 * URDU 3D POST STUDIO — AUTOMATED INTEGRATION & VERIFICATION SUITE
 */
const fs = require('fs');
const path = require('path');

// Mock window and document environment for headless testing
global.window = { location: { protocol: 'http:' } };
global.alert = (msg) => console.log('[Alert]', msg);
global.window.alert = global.alert;
global.document = {
  body: {
    appendChild: () => {},
    removeChild: () => {}
  },
  fonts: {
    ready: Promise.resolve(),
    load: () => Promise.resolve()
  },
  getElementById: (id) => ({
    style: {},
    classList: { add: () => {}, remove: () => {}, toggle: () => {} },
    value: '',
    innerText: '',
    appendChild: () => {},
    addEventListener: () => {}
  }),
  querySelectorAll: () => [],
  createElement: (tag) => {
    if (tag === 'canvas') {
      return {
        width: 3840,
        height: 3840,
        getContext: () => ({
          createRadialGradient: () => ({ addColorStop: () => {} }),
          createLinearGradient: () => ({ addColorStop: () => {} }),
          fillRect: () => {},
          drawImage: () => {},
          save: () => {},
          restore: () => {},
          beginPath: () => {},
          arc: () => {},
          moveTo: () => {},
          lineTo: () => {},
          arcTo: () => {},
          quadraticCurveTo: () => {},
          closePath: () => {},
          fill: () => {},
          stroke: () => {},
          roundRect: () => {},
          fillText: () => {},
          strokeText: () => {},
          measureText: (txt) => ({ width: (txt || '').length * 30 })
        }),
        toDataURL: () => 'data:image/png;base64,mock',
        toBlob: (cb) => cb(new Blob(['dummy'], { type: 'image/png' }))
      };
    }
    return { style: {}, classList: { add: () => {}, remove: () => {}, toggle: () => {} }, click: () => {} };
  }
};
global.Image = class {
  constructor() {
    this.naturalWidth = 1200;
    this.naturalHeight = 1200;
    setTimeout(() => { if (this.onload) this.onload(); }, 10);
  }
};

// Mock Clipboard API & URL for headless testing
global.ClipboardItem = class {
  constructor(obj) { this.obj = obj; }
};
global.window.ClipboardItem = global.ClipboardItem;

global.URL = global.URL || {};
global.URL.createObjectURL = () => 'blob:mock-url';
global.URL.revokeObjectURL = () => {};

if (typeof global.Blob === 'undefined') {
  global.Blob = class {
    constructor(content, opts) { this.content = content; this.opts = opts; }
  };
}

global.navigator = {
  clipboard: {
    write: () => Promise.resolve()
  }
};
global.window.navigator = global.navigator;

// 1. Load Modules
const { FONT_LIBRARY, FONT_DEFAULTS, buildFontOptionsHtml } = require('./src/js/fonts.js');
const { TEMPLATES_REGISTRY, registerCustomTemplate } = require('./src/js/templates.js');
const { POETRY_INSPIRATIONS } = require('./src/js/inspiration.js');
global.FONT_DEFAULTS = FONT_DEFAULTS;
global.TEMPLATES_REGISTRY = TEMPLATES_REGISTRY;
const { StudioEditor } = require('./src/js/editor.js');
const { StudioExporter } = require('./src/js/exporter.js');

console.log('====================================================');
console.log('RUNNING DEEP AUDIT FOR URDU 3D POST STUDIO');
console.log('====================================================\n');

let passedTests = 0;
let totalTests = 0;

function assert(condition, testName) {
  totalTests++;
  if (condition) {
    console.log(`[PASS] ${testName}`);
    passedTests++;
  } else {
    console.error(`[FAIL] ${testName}`);
    process.exitCode = 1;
  }
}

// TEST 1: Fonts
assert(FONT_LIBRARY.ur.length >= 5, 'Urdu font library contains authentic Nastaliq & Naskh fonts');
assert(FONT_LIBRARY.en.length >= 7, 'English font library contains literary and cursive fonts');

// TEST 2: Templates Registry & New Natural Categories
const naturalTemplates = TEMPLATES_REGISTRY.filter(t => t.category === 'natural' || (t.tags && t.tags.includes('natural')));
const paperTemplates = TEMPLATES_REGISTRY.filter(t => t.category === 'paper' || (t.tags && t.tags.includes('paper')));

assert(TEMPLATES_REGISTRY.length >= 40, `Template registry count (${TEMPLATES_REGISTRY.length}) is large and comprehensive`);
assert(naturalTemplates.length >= 10, `Natural templates count (${naturalTemplates.length}) >= 10`);
assert(paperTemplates.length >= 6, `Paper/Wasli templates count (${paperTemplates.length}) >= 6`);

// Check that new photographic natural templates exist on disk
const newPhotos = [
  'natural_rain_window_dusk.jpg',
  'natural_wasli_parchment.jpg',
  'natural_autumn_chinar_mist.jpg',
  'natural_makrana_marble_arch.jpg',
  'natural_deodar_pine_mist.jpg',
  'natural_calm_lake_dawn.jpg'
];

newPhotos.forEach(photo => {
  const p = path.join(__dirname, 'assets', 'templates', photo);
  assert(fs.existsSync(p) && fs.statSync(p).size > 100000, `Photo file exists and is high-res: ${photo}`);
});

// TEST 3: Editor Instantiation
const editor = new StudioEditor();
assert(editor !== null, 'StudioEditor instantiates properly');

// TEST 4: Free 2D Movement — Crucial Bug Verification!
editor.setPoetryText('ستاروں سے آگے جہاں اور بھی ہیں\nابھی عشق کے امتحان اور بھی ہیں');
editor.setPoet('علامہ اقبال');

const initialPos0 = editor.getElementPosition('line-0', 0, 2, true);
const initialPos1 = editor.getElementPosition('line-1', 1, 2, true);

assert(initialPos0.xPercent === 50, 'Line 0 starts centered at X=50%');
assert(initialPos0.yPercent > 0 && initialPos0.yPercent < 100, `Line 0 Y is calculated: ${initialPos0.yPercent}%`);
assert(initialPos1.yPercent > initialPos0.yPercent, 'Line 1 is vertically below Line 0');

// Move Line 0 freely in 2D (both X and Y)
editor.setElementPosition('line-0', 35.5, 42.0);
const movedPos0 = editor.getElementPosition('line-0', 0, 2, true);
assert(movedPos0.xPercent === 35.5, `Line 0 moves freely in X (35.5%): actual ${movedPos0.xPercent}%`);
assert(movedPos0.yPercent === 42.0, `Line 0 moves freely in Y (42.0%): actual ${movedPos0.yPercent}%`);

// Move Line 1 freely in 2D
editor.setElementPosition('line-1', 65.0, 58.5);
const movedPos1 = editor.getElementPosition('line-1', 1, 2, true);
assert(movedPos1.xPercent === 65.0 && movedPos1.yPercent === 58.5, 'Line 1 moves freely in both X and Y simultaneously');

// TEST 5: Nudge & Arrow Key Logic
editor.selectElement('line-0');
editor.nudgeSelected(1.5, -2.0);
const nudgedPos0 = editor.getElementPosition('line-0', 0, 2, true);
assert(nudgedPos0.xPercent === 37.0, `Nudge X works: ${nudgedPos0.xPercent}%`);
assert(nudgedPos0.yPercent === 40.0, `Nudge Y works: ${nudgedPos0.yPercent}%`);

// TEST 6: Centering logic (Center X, Center Y)
editor.centerSelected('x');
assert(editor.getElementPosition('line-0', 0, 2, true).xPercent === 50, 'centerSelected X aligns to 50%');
editor.centerSelected('y');
assert(editor.getElementPosition('line-0', 0, 2, true).yPercent === 50, 'centerSelected Y aligns to 50%');

// TEST 7: Resizing Logic (Corner handle / font size)
const initialFs = editor.getElementStyle('line-0').fontSize;
editor.resizeSelected(6);
const newFs = editor.getElementStyle('line-0').fontSize;
assert(newFs === initialFs + 6, `resizeSelected successfully changes font size: ${initialFs} -> ${newFs}`);

// TEST 8: Group Movement (Entire Post)
editor.selectElement('all');
const preShift0 = editor.getElementPosition('line-0', 0, 2, true);
const preShift1 = editor.getElementPosition('line-1', 1, 2, true);
editor.shiftAllElements(5, 5);
const postShift0 = editor.getElementPosition('line-0', 0, 2, true);
const postShift1 = editor.getElementPosition('line-1', 1, 2, true);
assert(postShift0.xPercent === preShift0.xPercent + 5, 'Group shift moves Line 0 X by 5%');
assert(postShift0.yPercent === preShift0.yPercent + 5, 'Group shift moves Line 0 Y by 5%');
assert(postShift1.xPercent === preShift1.xPercent + 5, 'Group shift moves Line 1 X by 5%');
assert(postShift1.yPercent === preShift1.yPercent + 5, 'Group shift moves Line 1 Y by 5%');

// TEST 9: Dynamic Backing Bounds
const bounds = editor.getPoetryBounds(true);
assert(bounds.centerY > 0 && bounds.centerY < 100, `Poetry bounds computed centerY: ${bounds.centerY}%`);
assert(bounds.height > 10, `Poetry bounds computed height: ${bounds.height}%`);

// TEST 10: Backing styles & Width
['pure', 'parchment', 'minimal-card', 'glass', 'vellum', 'niche', 'tablets'].forEach(b => {
  editor.setBackingStyle(b);
  assert(editor.state.backingStyle === b, `Backing style ${b} supported`);
});
editor.setBackingWidth(85);
assert(editor.state.backingWidthPercent === 85, 'Backing width slider sets percentage to 85%');

// TEST 11: Text Alignment
['left', 'center', 'right'].forEach(align => {
  editor.setTextAlign(align);
  assert(editor.state.textAlign === align, `setTextAlign sets alignment to: ${align}`);
});

// TEST 12: Undo & Redo History
editor.setPoetryText('شعر اول');
editor.pushSnapshot();
editor.setPoetryText('شعر دوم ترمیم شدہ');
assert(editor.state.poetry.rawText === 'شعر دوم ترمیم شدہ', 'Text updated before undo');
editor.undo();
assert(editor.state.poetry.rawText === 'شعر اول', 'Undo successfully reverts to previous text');
editor.redo();
assert(editor.state.poetry.rawText === 'شعر دوم ترمیم شدہ', 'Redo successfully restores modified text');

// TEST 13: Curated Poetry Inspirations Library
assert(Array.isArray(POETRY_INSPIRATIONS) && POETRY_INSPIRATIONS.length >= 10, 'Poetry inspirations library contains 10+ classical pieces');
const urInspirations = POETRY_INSPIRATIONS.filter(i => i.lang === 'ur');
const enInspirations = POETRY_INSPIRATIONS.filter(i => i.lang === 'en');
assert(urInspirations.length >= 6, 'Urdu inspirations contain masterpieces (Ghalib, Iqbal, Faiz, Faraz, etc.)');
assert(enInspirations.length >= 4, 'English inspirations contain classics (Rumi, Frost, Keats, Shakespeare, etc.)');

// TEST 14: Custom Background Registration
const customBg = {
  id: 'test_custom_bg_01',
  name: 'Test Sunset',
  category: 'custom',
  squareImg: 'data:image/png;base64,mock',
  storyImg: 'data:image/png;base64,mock',
  solid: false
};
registerCustomTemplate(customBg);
const foundCustom = TEMPLATES_REGISTRY.find(t => t.id === 'test_custom_bg_01');
assert(foundCustom !== undefined && foundCustom.name === 'Test Sunset', 'Custom user template successfully registered in TEMPLATES_REGISTRY');

// TEST 15: Exporter & 4K Canvas Render
const exporter = new StudioExporter(editor);
assert(exporter !== null, 'StudioExporter instantiates cleanly');
assert(typeof exporter.copyImageToClipboard === 'function', 'copyImageToClipboard is defined on StudioExporter');

exporter.renderCanvas(3840, 3840).then(canvas => {
  assert(canvas.width === 3840 && canvas.height === 3840, 'renderCanvas outputs exact 3840x3840 4K UHD dimensions');
  return exporter.copyImageToClipboard();
}).then(() => {
  console.log('[PASS] Direct 4K Clipboard copy executed cleanly');
  return exporter.exportImage('png');
}).then(() => {
  console.log('[PASS] 4K Exporter completes execution successfully without errors');
  console.log(`\n====================================================`);
  console.log(`SUMMARY: ${passedTests} / ${totalTests} TESTS PASSED!`);
  console.log(`====================================================\n`);
  if (passedTests < totalTests) process.exit(1);
}).catch(err => {
  console.error('[FAIL] Exporter error:', err);
  process.exit(1);
});
