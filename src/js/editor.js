/**
 * URDU 3D POST STUDIO — EDITOR ENGINE
 * 3D Architectural Embedded Poetry System with Drag-and-Drop & Per-Element Styling
 */

class StudioEditor {
  constructor() {
    this.state = {
      templateId: TEMPLATES_REGISTRY[0].id,
      format: 'square', // 'square' (1:1) or 'story' (9:16)
      lang: 'ur', // 'ur' (right-to-left) or 'en' (left-to-right)
      fontFamily: FONT_DEFAULTS.ur,
      fontWeight: 'normal', // 'normal' or 'bold'
      fontSize: 28,
      textAlign: 'center', // 'center', 'right', 'left'
      lineHeight: 2.05,
      coupletGap: 10,
      material: TEMPLATES_REGISTRY[0].defaultMaterial || 'flat-white',
      backingStyle: 'pure', // 'pure', 'parchment', 'minimal-card', 'glass', 'vellum', 'niche', 'tablets'
      backingWidthPercent: 90,
      verticalOffset: 0,
      vignetteIntensity: TEMPLATES_REGISTRY[0].vignetteIntensity || 0,
      showSignature: false,
      signature: '',
      textScrimOpacity: 0,

      poetry: {
        rawText: '',
        lines: [],
        poet: ''
      },

      // Per-element customization & free-drag positions
      selectedElementId: 'all', // 'all', 'line-0', 'line-1', ..., 'poet', 'signature'
      elementStyles: {} // key: elementId -> { fontFamily, fontSize, fontWeight, material, textAlign, customPos: { xPercent, yPercent } }
    };

    this.zoomLevel = 1.0;
    this.undoStack = [];
    this.redoStack = [];
  }

  pushSnapshot() {
    try {
      const snap = JSON.stringify(this.state);
      if (this.undoStack.length > 0 && this.undoStack[this.undoStack.length - 1] === snap) return;
      this.undoStack.push(snap);
      if (this.undoStack.length > 40) this.undoStack.shift();
      this.redoStack = [];
    } catch (e) {}
  }

  undo() {
    if (!this.undoStack || this.undoStack.length === 0) return false;
    try {
      const current = JSON.stringify(this.state);
      this.redoStack.push(current);
      const prev = JSON.parse(this.undoStack.pop());
      this.state = prev;
      this.render();
      if (window.studioApp) {
        window.studioApp.syncAllControls();
        window.studioApp.showToast('↩️ Undone');
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  redo() {
    if (!this.redoStack || this.redoStack.length === 0) return false;
    try {
      const current = JSON.stringify(this.state);
      this.undoStack.push(current);
      const next = JSON.parse(this.redoStack.pop());
      this.state = next;
      this.render();
      if (window.studioApp) {
        window.studioApp.syncAllControls();
        window.studioApp.showToast('↪️ Redone');
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  getTemplate() {
    return TEMPLATES_REGISTRY.find(t => t.id === this.state.templateId) || TEMPLATES_REGISTRY[0];
  }

  getCurrentImageSrc() {
    const t = this.getTemplate();
    if (t.solid) return null;
    return this.state.format === 'story' ? t.storyImg : t.squareImg;
  }

  setTemplate(templateId) {
    this.state.templateId = templateId;
    const t = this.getTemplate();
    if (t.defaultMaterial) {
      this.state.material = t.defaultMaterial;
    }
    if (typeof t.vignetteIntensity === 'number') {
      this.state.vignetteIntensity = t.vignetteIntensity;
    }
    this.render();

    if (t.solid) {
      this.state.textScrimOpacity = 0;
      this.render();
      if (window.studioApp) window.studioApp.syncLegibilityUI();
      return;
    }

    this.autoEnhanceLegibility().then(ok => {
      if (ok && window.studioApp) window.studioApp.syncLegibilityUI();
    });
  }

  setFormat(format) {
    this.state.format = format;
    if (format === 'story') {
      this.state.fontSize = Math.min(this.state.fontSize, 23);
    } else {
      this.state.fontSize = Math.max(this.state.fontSize, 27);
    }
    this.render();
  }

  setMaterial(materialKey) {
    if (this.state.selectedElementId && this.state.selectedElementId !== 'all') {
      this.setElementStyle(this.state.selectedElementId, { material: materialKey });
    } else {
      this.state.material = materialKey;
      if (this.state.elementStyles) {
        Object.keys(this.state.elementStyles).forEach(k => {
          this.state.elementStyles[k].material = materialKey;
        });
      }
      this.render();
    }
  }

  setBackingStyle(styleKey) {
    this.state.backingStyle = styleKey;
    this.render();
  }

  setBackingWidth(widthPercent) {
    this.state.backingWidthPercent = Math.max(50, Math.min(98, parseInt(widthPercent, 10) || 90));
    this.render();
  }

  setVerticalOffset(val) {
    this.state.verticalOffset = parseInt(val, 10) || 0;
    this.render();
  }

  setPoetryText(text) {
    this.state.poetry.rawText = text;
    this.state.poetry.lines = text
      .split('\n')
      .map(l => l.trim())
      .filter(l => l.length > 0);
    this.render();
  }

  setPoet(poet) {
    this.state.poetry.poet = poet;
    this.render();
  }

  setFontWeight(weight) {
    const val = (weight === 'bold') ? 'bold' : 'normal';
    if (this.state.selectedElementId && this.state.selectedElementId !== 'all') {
      this.setElementStyle(this.state.selectedElementId, { fontWeight: val });
    } else {
      this.state.fontWeight = val;
      if (this.state.elementStyles) {
        Object.keys(this.state.elementStyles).forEach(k => {
          this.state.elementStyles[k].fontWeight = val;
        });
      }
      this.render();
    }
  }

  setFontFamily(family) {
    if (this.state.selectedElementId && this.state.selectedElementId !== 'all') {
      this.setElementStyle(this.state.selectedElementId, { fontFamily: family });
    } else {
      this.state.fontFamily = family;
      if (this.state.elementStyles) {
        Object.keys(this.state.elementStyles).forEach(k => {
          this.state.elementStyles[k].fontFamily = family;
        });
      }
      this.render();
    }
  }

  setFontSize(size) {
    const val = parseInt(size, 10);
    if (this.state.selectedElementId && this.state.selectedElementId !== 'all') {
      this.setElementStyle(this.state.selectedElementId, { fontSize: val });
    } else {
      this.state.fontSize = val;
      if (this.state.elementStyles) {
        Object.keys(this.state.elementStyles).forEach(k => {
          this.state.elementStyles[k].fontSize = val;
        });
      }
      this.render();
    }
  }

  // ==========================================================================
  // PER-ELEMENT STYLING & POSITIONING API
  // ==========================================================================

  getElementStyle(id) {
    const custom = (this.state.elementStyles && this.state.elementStyles[id]) || {};
    return {
      fontFamily: custom.fontFamily || this.state.fontFamily,
      fontSize: custom.fontSize !== undefined ? custom.fontSize : this.state.fontSize,
      fontWeight: custom.fontWeight || this.state.fontWeight,
      material: custom.material || this.state.material,
      textAlign: custom.textAlign || this.state.textAlign || 'center',
      customPos: custom.customPos || null
    };
  }

  setTextAlign(align) {
    this.pushSnapshot();
    const val = ['left', 'center', 'right'].includes(align) ? align : 'center';
    if (this.state.selectedElementId && this.state.selectedElementId !== 'all') {
      this.setElementStyle(this.state.selectedElementId, { textAlign: val });
    } else {
      this.state.textAlign = val;
      if (this.state.elementStyles) {
        Object.keys(this.state.elementStyles).forEach(k => {
          this.state.elementStyles[k].textAlign = val;
        });
      }
      this.render();
    }
  }

  setElementStyle(id, updates) {
    this.pushSnapshot();
    if (id === 'all') {
      if (updates.fontFamily) this.state.fontFamily = updates.fontFamily;
      if (updates.fontSize !== undefined) this.state.fontSize = updates.fontSize;
      if (updates.fontWeight) this.state.fontWeight = updates.fontWeight;
      if (updates.material) this.state.material = updates.material;
      if (updates.textAlign) this.state.textAlign = updates.textAlign;

      if (this.state.elementStyles) {
        Object.keys(this.state.elementStyles).forEach(k => {
          if (updates.fontFamily) this.state.elementStyles[k].fontFamily = updates.fontFamily;
          if (updates.fontSize !== undefined) this.state.elementStyles[k].fontSize = updates.fontSize;
          if (updates.fontWeight) this.state.elementStyles[k].fontWeight = updates.fontWeight;
          if (updates.material) this.state.elementStyles[k].material = updates.material;
          if (updates.textAlign) this.state.elementStyles[k].textAlign = updates.textAlign;
        });
      }
    } else {
      if (!this.state.elementStyles) this.state.elementStyles = {};
      if (!this.state.elementStyles[id]) this.state.elementStyles[id] = {};
      Object.assign(this.state.elementStyles[id], updates);
    }
    this.render();
  }

  setElementPosition(id, xPercent, yPercent, triggerRender = true) {
    if (id === 'all') {
      return;
    }
    if (!this.state.elementStyles) this.state.elementStyles = {};
    if (!this.state.elementStyles[id]) this.state.elementStyles[id] = {};
    this.state.elementStyles[id].customPos = {
      xPercent: Math.round(xPercent * 10) / 10,
      yPercent: Math.round(yPercent * 10) / 10
    };
    if (triggerRender) this.render();
  }

  shiftAllElements(dxPercent, dyPercent) {
    const isSquare = this.state.format === 'square';
    const lines = this.state.poetry.lines.length > 0 ? this.state.poetry.lines : [this.placeholderLine()];
    const totalLines = lines.length;

    // Shift every line
    lines.forEach((l, idx) => {
      const elemId = `line-${idx}`;
      const curPos = this.getElementPosition(elemId, idx, totalLines, isSquare);
      this.setElementPosition(elemId, curPos.xPercent + dxPercent, curPos.yPercent + dyPercent, false);
    });

    // Shift poet if present
    if (this.state.poetry.poet && this.state.poetry.poet.trim()) {
      const curPos = this.getElementPosition('poet', totalLines, totalLines, isSquare);
      this.setElementPosition('poet', curPos.xPercent + dxPercent, curPos.yPercent + dyPercent, false);
    }

    // Shift signature if present
    if (this.state.showSignature && this.state.signature.trim()) {
      const curPos = this.getElementPosition('signature', totalLines + 1, totalLines, isSquare);
      this.setElementPosition('signature', curPos.xPercent + dxPercent, curPos.yPercent + dyPercent, false);
    }

    this.render();
  }

  centerSelected(axis = 'both') {
    const isSquare = this.state.format === 'square';
    const curId = this.state.selectedElementId || 'all';

    if (curId === 'all') {
      const bounds = this.getPoetryBounds(isSquare);
      const dx = axis === 'y' ? 0 : (50 - bounds.centerX);
      const dy = axis === 'x' ? 0 : (50 - bounds.centerY);
      this.shiftAllElements(dx, dy);
    } else {
      const lines = this.state.poetry.lines.length > 0 ? this.state.poetry.lines : [this.placeholderLine()];
      let idx = 0;
      if (curId.startsWith('line-')) idx = parseInt(curId.replace('line-', ''), 10);
      else if (curId === 'poet') idx = lines.length;
      else if (curId === 'signature') idx = lines.length + 1;

      const curPos = this.getElementPosition(curId, idx, lines.length, isSquare);
      const newX = (axis === 'y') ? curPos.xPercent : 50;
      const newY = (axis === 'x') ? curPos.yPercent : 50;
      this.setElementPosition(curId, newX, newY);
    }
  }

  nudgeSelected(dxPercent, dyPercent) {
    const isSquare = this.state.format === 'square';
    const curId = this.state.selectedElementId || 'all';

    if (curId === 'all') {
      this.shiftAllElements(dxPercent, dyPercent);
    } else {
      const lines = this.state.poetry.lines.length > 0 ? this.state.poetry.lines : [this.placeholderLine()];
      let idx = 0;
      if (curId.startsWith('line-')) idx = parseInt(curId.replace('line-', ''), 10);
      else if (curId === 'poet') idx = lines.length;
      else if (curId === 'signature') idx = lines.length + 1;

      const curPos = this.getElementPosition(curId, idx, lines.length, isSquare);
      this.setElementPosition(curId, curPos.xPercent + dxPercent, curPos.yPercent + dyPercent);
    }
  }

  resizeSelected(deltaSize) {
    const curId = this.state.selectedElementId || 'all';
    if (curId === 'all') {
      const newSize = Math.max(14, Math.min(64, (this.state.fontSize || 28) + deltaSize));
      this.setFontSize(newSize);
    } else {
      const curStyle = this.getElementStyle(curId);
      const newSize = Math.max(14, Math.min(64, (curStyle.fontSize || this.state.fontSize || 28) + deltaSize));
      this.setElementStyle(curId, { fontSize: newSize });
    }
  }

  resetElementPosition(id) {
    if (id === 'all') {
      if (this.state.elementStyles) {
        Object.keys(this.state.elementStyles).forEach(k => {
          if (this.state.elementStyles[k]) delete this.state.elementStyles[k].customPos;
        });
      }
    } else if (this.state.elementStyles && this.state.elementStyles[id]) {
      delete this.state.elementStyles[id].customPos;
    }
    this.render();
  }

  applySelectedStyleToAll(sourceId) {
    const src = sourceId || this.state.selectedElementId;
    const style = this.getElementStyle(src);

    this.state.fontFamily = style.fontFamily;
    this.state.fontSize = style.fontSize;
    this.state.fontWeight = style.fontWeight;
    this.state.material = style.material;

    if (this.state.elementStyles) {
      Object.keys(this.state.elementStyles).forEach(k => {
        this.state.elementStyles[k].fontFamily = style.fontFamily;
        this.state.elementStyles[k].fontSize = style.fontSize;
        this.state.elementStyles[k].fontWeight = style.fontWeight;
        this.state.elementStyles[k].material = style.material;
      });
    }
    this.render();
  }

  selectElement(id) {
    this.state.selectedElementId = id || 'all';
    this.updateSelectionClasses();
    if (window.studioApp) {
      window.studioApp.syncSelectedElementUI();
    }
  }

  updateSelectionClasses() {
    const cur = this.state.selectedElementId;
    document.querySelectorAll('.canvas-draggable-item').forEach(el => {
      const match = cur === 'all' || el.dataset.elementId === cur;
      el.classList.toggle('canvas-item-selected', match && cur !== 'all');
    });
  }

  getElementPosition(id, lineIndex, totalLines, isSquare) {
    if (this.state.elementStyles && this.state.elementStyles[id] && this.state.elementStyles[id].customPos) {
      return this.state.elementStyles[id].customPos;
    }

    const previewH = isSquare ? 600 : 676;
    const fontSize = this.state.fontSize || 28;
    const lineHeight = this.state.lineHeight || 2.05;
    const coupletGap = this.state.coupletGap || 10;
    const lineHPercent = ((fontSize * lineHeight) / previewH) * 100;
    const gapPercent = (coupletGap / previewH) * 100;
    const totalLinesHPercent = totalLines * lineHPercent + Math.max(0, totalLines - 1) * gapPercent;
    const centerPercent = 50 + ((this.state.verticalOffset || 0) / previewH) * 100;
    const startYPercent = centerPercent - (totalLinesHPercent / 2) + (lineHPercent / 2);

    if (id.startsWith('line-')) {
      return {
        xPercent: 50,
        yPercent: startYPercent + lineIndex * (lineHPercent + gapPercent)
      };
    } else if (id === 'poet') {
      return {
        xPercent: 50,
        yPercent: startYPercent + (totalLines - 1) * (lineHPercent + gapPercent) + lineHPercent * 0.75 + 4.5
      };
    } else if (id === 'signature') {
      return {
        xPercent: 50,
        yPercent: isSquare ? 88.0 : 91.0
      };
    }
    return { xPercent: 50, yPercent: 50 };
  }

  getPoetryBounds(isSquare) {
    const lines = this.state.poetry.lines.length > 0 ? this.state.poetry.lines : [this.placeholderLine()];
    const totalLines = lines.length;
    const previewH = isSquare ? 600 : 676;

    let minY = 100, maxY = 0;
    let minX = 100, maxX = 0;

    lines.forEach((line, idx) => {
      const elemId = `line-${idx}`;
      const pos = this.getElementPosition(elemId, idx, totalLines, isSquare);
      const style = this.getElementStyle(elemId);
      const fs = style.fontSize || this.state.fontSize || 28;
      const lh = this.state.lineHeight || 2.05;
      const halfHPct = ((fs * lh * 0.5) / previewH) * 100;

      minY = Math.min(minY, pos.yPercent - halfHPct);
      maxY = Math.max(maxY, pos.yPercent + halfHPct);
      minX = Math.min(minX, pos.xPercent - 25);
      maxX = Math.max(maxX, pos.xPercent + 25);
    });

    if (this.state.poetry.poet && this.state.poetry.poet.trim()) {
      const pos = this.getElementPosition('poet', totalLines, totalLines, isSquare);
      minY = Math.min(minY, pos.yPercent - 2);
      maxY = Math.max(maxY, pos.yPercent + 4.5);
    }

    const centerY = Math.round(((minY + maxY) / 2) * 10) / 10;
    const centerX = 50;
    const height = Math.max(16, Math.round((maxY - minY) * 10) / 10);
    const width = this.state.backingWidthPercent || (isSquare ? 90 : 88);

    return { minY, maxY, centerX, centerY, height, width, minX, maxX };
  }

  // ==========================================================================
  // LANGUAGE (Urdu RTL / English LTR)
  // ==========================================================================

  setLanguage(lang) {
    this.state.lang = lang === 'en' ? 'en' : 'ur';
    this.state.fontFamily = FONT_DEFAULTS[this.state.lang];
    this.render();
  }

  textDir() {
    return this.state.lang === 'en' ? 'ltr' : 'rtl';
  }

  fallbackFonts() {
    return this.state.lang === 'en' ? 'Georgia, serif' : "'Noto Nastaliq Urdu', serif";
  }

  charWidthFactor() {
    return this.state.lang === 'en' ? 0.5 : 0.56;
  }

  placeholderLine() {
    return this.state.lang === 'en' ? 'Your quote or verse appears here' : 'یہاں اپنا شعر یا قول لکھیں';
  }

  // ==========================================================================
  // VISION-FRIENDLY LEGIBILITY ENGINE
  // ==========================================================================

  analyzeBackgroundBrightness() {
    const src = this.getCurrentImageSrc();
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const cw = 80, ch = 80;
          const canvas = document.createElement('canvas');
          canvas.width = cw;
          canvas.height = ch;
          const ctx = canvas.getContext('2d');
          const sx = img.naturalWidth * 0.08;
          const sy = img.naturalHeight * 0.17;
          const sw = img.naturalWidth * 0.84;
          const sh = img.naturalHeight * 0.66;
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
          const data = ctx.getImageData(0, 0, cw, ch).data;
          let r = 0, g = 0, b = 0, lum = 0, n = 0;
          for (let i = 0; i < data.length; i += 4) {
            r += data[i]; g += data[i + 1]; b += data[i + 2];
            lum += (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
            n++;
          }
          resolve({ luminance: lum / n, r: r / n, g: g / n, b: b / n });
        } catch (e) {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  isLightBackground(t = this.getTemplate()) {
    if (!t.solid) return false;
    const hex = (t.thumbColor || '#000000').replace('#', '');
    const [r, g, b] = [0, 2, 4].map(i => parseInt(hex.substr(i, 2), 16));
    return (0.299 * r + 0.587 * g + 0.114 * b) > 150;
  }

  async autoEnhanceLegibility() {
    if (this.getTemplate().solid) {
      this.state.textScrimOpacity = 0;
      this.setMaterial(this.isLightBackground() ? 'flat-ink' : 'flat-white');
      this.render();
      return true;
    }
    const stats = await this.analyzeBackgroundBrightness();
    if (!stats) return false;
    const { luminance, r, g, b } = stats;

    const scrim = Math.max(0.25, Math.min(0.60, 0.28 + (luminance - 50) / 255 * 0.55));
    this.state.textScrimOpacity = Math.round(scrim * 100) / 100;

    const warmth = (r + g) - (b * 2);
    const chosenMat = (warmth > 55 && luminance > 90) ? 'platinum-silver' : 'gold-24k';
    this.setMaterial(chosenMat);

    this.render();
    return true;
  }

  escape(str) {
    return String(str).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  calculateOptimalFontSize(lineText, baseSize, availableWidth) {
    if (!lineText) return baseSize;
    const targetW = availableWidth * 0.90;
    const computedSize = Math.floor(targetW / (lineText.length * this.charWidthFactor()));
    return Math.max(14, Math.min(baseSize, computedSize));
  }

  // ==========================================================================
  // MASTER RENDER LOOP
  // ==========================================================================

  render() {
    const stageWrapper = document.getElementById('preview-stage');
    const bgLayer = document.getElementById('stage-bg');
    const vignetteLayer = document.getElementById('stage-vignette');
    const scrimLayer = document.getElementById('stage-text-scrim');
    const contentLayer = document.getElementById('stage-content-layer');
    const poetryWrapper = document.getElementById('stage-poetry-wrapper');

    if (!stageWrapper || !bgLayer || !poetryWrapper) return;

    if (scrimLayer) scrimLayer.style.opacity = this.state.textScrimOpacity;

    // 1. Format dimensions class
    stageWrapper.className = `preview-stage-wrapper format-${this.state.format} lang-${this.state.lang}${this.isLightBackground() ? ' bg-light' : ''}`;

    // 2. Background image or solid gradient
    const t = this.getTemplate();
    if (t.solid) {
      bgLayer.style.backgroundImage = 'none';
      bgLayer.style.background = t.bgColor;
    } else {
      const imgSrc = this.getCurrentImageSrc();
      bgLayer.style.background = '';
      bgLayer.style.backgroundImage = `url('${imgSrc}')`;
    }

    // 3. Vignette
    vignetteLayer.style.background = t.solid
      ? 'none'
      : `radial-gradient(ellipse at center, rgba(0, 0, 0, 0.08) 0%, rgba(0, 0, 0, ${this.state.vignetteIntensity}) 100%)`;

    // 4. Backing Plate Class
    poetryWrapper.className = `stage-poetry-wrapper backing-${this.state.backingStyle}`;

    const isSquare = this.state.format === 'square';
    const containerWidth = isSquare ? 560 : 350;
    const lines = this.state.poetry.lines.length > 0 ? this.state.poetry.lines : [this.placeholderLine()];
    const totalLines = lines.length;

    // 5. Render Lines with Drag-and-Drop and Per-Element Styles
    let html = '';

    // If backing style is enabled (glass, niche, tablets, parchment, minimal-card, vellum), render dynamic plate
    if (this.state.backingStyle !== 'pure') {
      const bounds = this.getPoetryBounds(isSquare);
      const plateWidth = Math.min(96, Math.max(50, this.state.backingWidthPercent || 90));
      const plateHeight = Math.max(18, bounds.height + 7);

      html += `
        <div class="stage-plate-decor backing-${this.state.backingStyle}" style="
          position: absolute;
          left: 50%;
          top: ${bounds.centerY}%;
          transform: translate(-50%, -50%);
          width: ${plateWidth}%;
          height: ${plateHeight}%;
          pointer-events: none;
          z-index: 1;
        "></div>
      `;
    }

    lines.forEach((line, idx) => {
      const elemId = `line-${idx}`;
      const style = this.getElementStyle(elemId);
      const pos = this.getElementPosition(elemId, idx, totalLines, isSquare);
      const isSelected = this.state.selectedElementId === elemId;
      const matClass = style.material === 'emerald-gold' ? 'monument-emerald-gold' : `material-${style.material}`;
      const activeFontSize = this.calculateOptimalFontSize(line, style.fontSize, containerWidth);

      const resizeHandleHtml = isSelected
        ? `<span class="canvas-resize-handle handle-se" data-resize-id="${elemId}" title="Drag to resize text size"></span>
           <div class="canvas-coord-hud"><span>X: ${Math.round(pos.xPercent)}%</span> • <span>Y: ${Math.round(pos.yPercent)}%</span> • <span>${activeFontSize}px</span></div>`
        : '';

      html += `
        <div class="misra-line canvas-draggable-item urdu-nastaliq ${matClass} ${isSelected ? 'canvas-item-selected' : ''}"
          id="elem-${elemId}"
          data-element-id="${elemId}"
          title="Drag to reposition freely, click to customize font/style"
          style="
            position: absolute;
            left: ${pos.xPercent}%;
            top: ${pos.yPercent}%;
            transform: translate(-50%, -50%);
            font-family: '${style.fontFamily}', ${this.fallbackFonts()};
            font-weight: ${style.fontWeight};
            font-size: ${activeFontSize}px;
            line-height: ${this.state.lineHeight};
            text-align: ${style.textAlign || this.state.textAlign || 'center'};
            z-index: ${isSelected ? 50 : 10};
          ">
          ${this.escape(line)}
          ${resizeHandleHtml}
        </div>
      `;
    });

    // 6. Poet Seal
    if (this.state.poetry.poet && this.state.poetry.poet.trim()) {
      const elemId = 'poet';
      const style = this.getElementStyle(elemId);
      const pos = this.getElementPosition(elemId, totalLines, totalLines, isSquare);
      const isSelected = this.state.selectedElementId === elemId;

      const hudHtml = isSelected
        ? `<div class="canvas-coord-hud"><span>X: ${Math.round(pos.xPercent)}%</span> • <span>Y: ${Math.round(pos.yPercent)}%</span></div>`
        : '';

      html += `
        <div class="poet-seal-cartouche canvas-draggable-item ${isSelected ? 'canvas-item-selected' : ''}"
          id="elem-${elemId}"
          data-element-id="${elemId}"
          title="Drag to reposition poet seal"
          style="
            position: absolute;
            left: ${pos.xPercent}%;
            top: ${pos.yPercent}%;
            transform: translate(-50%, -50%);
            font-family: '${style.fontFamily}', ${this.fallbackFonts()};
            font-weight: ${style.fontWeight};
            z-index: ${isSelected ? 50 : 10};
          ">
          <span>— ${this.escape(this.state.poetry.poet)}</span>
          ${hudHtml}
        </div>
      `;
    }

    // 7. Signature Plinth
    if (this.state.showSignature && this.state.signature.trim()) {
      const elemId = 'signature';
      const style = this.getElementStyle(elemId);
      const pos = this.getElementPosition(elemId, totalLines + 1, totalLines, isSquare);
      const isSelected = this.state.selectedElementId === elemId;

      const hudHtml = isSelected
        ? `<div class="canvas-coord-hud"><span>X: ${Math.round(pos.xPercent)}%</span> • <span>Y: ${Math.round(pos.yPercent)}%</span></div>`
        : '';

      html += `
        <div class="podium-signature-bar canvas-draggable-item ${isSelected ? 'canvas-item-selected' : ''}"
          id="elem-${elemId}"
          data-element-id="${elemId}"
          title="Drag to reposition signature"
          style="
            position: absolute;
            left: ${pos.xPercent}%;
            top: ${pos.yPercent}%;
            transform: translate(-50%, -50%);
            font-family: '${style.fontFamily}', ${this.fallbackFonts()};
            font-weight: ${style.fontWeight};
            z-index: ${isSelected ? 50 : 10};
          ">
          ${this.escape(this.state.signature)}
          ${hudHtml}
        </div>
      `;
    }

    // 8. If "Entire Post" is selected, render group bounding box overlay
    if (this.state.selectedElementId === 'all') {
      const bounds = this.getPoetryBounds(isSquare);
      html += `
        <div class="stage-group-bounding-box"
          id="elem-group-box"
          data-element-id="all"
          title="Entire Post selected — Click and drag to move all lines together"
          style="
            left: 50%;
            top: ${bounds.centerY}%;
            width: ${Math.min(96, (this.state.backingWidthPercent || 90) + 4)}%;
            height: ${Math.max(22, bounds.height + 8)}%;
            transform: translate(-50%, -50%);
          ">
          <div class="group-hud-pill">
            <span>✦ Entire Post</span>
            <span style="opacity:0.65;">(Drag to move all • Arrows to nudge)</span>
          </div>
        </div>
      `;
    }

    poetryWrapper.innerHTML = html;

    if (window.studioApp) {
      window.studioApp.updateElementDropdownOptions();
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { StudioEditor };
}
