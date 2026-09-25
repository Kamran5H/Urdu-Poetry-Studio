/**
 * POETRY & QUOTE STUDIO — APPLICATION CONTROLLER
 * Full Drag-and-Drop Positioning & Multi-Font Styling Support
 */

const UI_TEXT = {
  ur: {
    textPlaceholder: 'یہاں اپنا شعر، غزل یا قول لکھیں...',
    poetPlaceholder: 'شاعر یا مصنف کا نام (اختیاری)',
    fontLabel: 'Font Family'
  },
  en: {
    textPlaceholder: 'Type or paste your poem or quote here...',
    poetPlaceholder: 'Poet or author name (optional)',
    fontLabel: 'Font Family'
  }
};

class StudioApp {
  constructor() {
    this.editor = new StudioEditor();
    this.exporter = new StudioExporter(this.editor);
    this.currentCategory = 'all';

    // Drag-and-drop & resize state
    this.isDragging = false;
    this.isResizing = false;
    this.dragElemId = null;
    this.dragElem = null;
    this.dragPointerId = null;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.dragStartXPct = 50;
    this.dragStartYPct = 50;
    this.dragLastXPercent = 50;
    this.dragLastYPercent = 50;
    this.dragLastDxPct = 0;
    this.dragLastDyPct = 0;
    this.hasDragged = false;
    this.resizeElemId = null;
    this.resizeStartFontSize = 28;
    this.resizeStartX = 0;
    this.resizeStartY = 0;
  }

  init() {
    loadWebFonts();
    this.restoreSession();
    this.applyLanguageUI();
    this.syncAllControls();
    this.populateInspirationsDropdown();
    this.wireEvents();
    this.wireCanvasDragEvents();
    this.editor.render();

    // Auto-save debounced
    const origRender = this.editor.render.bind(this.editor);
    this.editor.render = () => {
      origRender();
      this.updateElementDropdownOptions();
      this.syncSelectedElementUI();
      this.scheduleSave();
    };

    document.fonts.ready.then(() => this.editor.render());
  }

  // ==========================================================================
  // SESSION
  // ==========================================================================

  restoreSession() {
    try {
      const saved = JSON.parse(localStorage.getItem('pqs-state') || 'null');
      if (!saved || typeof saved !== 'object') return;
      const st = this.editor.state;
      Object.keys(st).forEach(k => {
        if (k === 'poetry' && saved.poetry) Object.assign(st.poetry, saved.poetry);
        else if (k === 'elementStyles' && saved.elementStyles) Object.assign(st.elementStyles, saved.elementStyles);
        else if (k in saved) st[k] = saved[k];
      });

      if (!TEMPLATES_REGISTRY.some(t => t.id === st.templateId)) st.templateId = TEMPLATES_REGISTRY[0].id;
      if (!FONT_LIBRARY[st.lang] || !FONT_LIBRARY[st.lang].some(f => f.family === st.fontFamily)) {
        st.lang = FONT_LIBRARY[st.lang] ? st.lang : 'ur';
        st.fontFamily = FONT_DEFAULTS[st.lang];
      }
    } catch (e) {}
  }

  scheduleSave() {
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => {
      try { localStorage.setItem('pqs-state', JSON.stringify(this.editor.state)); } catch (e) {}
    }, 400);
  }

  syncAllControls() {
    const st = this.editor.state;
    const val = (id, v, label) => {
      const el = document.getElementById(id);
      if (el) el.value = v;
      const lb = document.getElementById(`${id}-val`);
      if (lb && label !== undefined) lb.innerText = label;
    };
    val('inp-raw-poetry', st.poetry.rawText);
    val('inp-poetry-poet', st.poetry.poet);
    val('input-signature', st.signature);
    document.getElementById('toggle-signature').checked = st.showSignature;
    val('slider-fontsize', st.fontSize, `${st.fontSize}px`);
    val('slider-nudge', st.verticalOffset, `${st.verticalOffset}px`);
    val('slider-lineheight', st.lineHeight, `${st.lineHeight}`);
    val('slider-gap', st.coupletGap, `${st.coupletGap}px`);
    document.getElementById('btn-weight-normal').classList.toggle('active-mode-btn', st.fontWeight !== 'bold');
    document.getElementById('btn-weight-bold').classList.toggle('active-mode-btn', st.fontWeight === 'bold');
    document.querySelectorAll('.format-btn[data-format]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.format === st.format);
    });
    this.syncStyleUI();
    this.updateElementDropdownOptions();
    this.syncSelectedElementUI();
  }

  // ==========================================================================
  // LANGUAGE
  // ==========================================================================

  setLanguage(lang) {
    this.editor.setLanguage(lang);
    this.applyLanguageUI();
  }

  applyLanguageUI() {
    const lang = this.editor.state.lang;
    this.renderTemplateGallery();
    const t = UI_TEXT[lang];
    const dir = this.editor.textDir();

    document.querySelectorAll('.format-btn[data-lang]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    ['inp-raw-poetry', 'inp-poetry-poet', 'input-signature'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.dir = dir;
      el.style.textAlign = dir === 'rtl' ? 'right' : 'left';
      el.classList.toggle('urdu-input', lang === 'ur');
    });
    document.getElementById('inp-raw-poetry').placeholder = t.textPlaceholder;
    document.getElementById('inp-poetry-poet').placeholder = t.poetPlaceholder;
    document.getElementById('font-select-label').innerText = t.fontLabel;

    const select = document.getElementById('select-font-family');
    select.innerHTML = buildFontOptionsHtml(lang);
    select.value = this.editor.state.fontFamily;
    this.populateInspirationsDropdown();
  }

  // ==========================================================================
  // BACKGROUNDS
  // ==========================================================================

  renderTemplateGallery() {
    const grid = document.getElementById('template-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const filtered = this.currentCategory === 'all'
      ? TEMPLATES_REGISTRY
      : TEMPLATES_REGISTRY.filter(t => t.category === this.currentCategory || (t.tags && t.tags.includes(this.currentCategory)));

    const countBadge = document.getElementById('template-count-badge');
    if (countBadge) countBadge.innerText = `${filtered.length}`;

    filtered.forEach(t => {
      const card = document.createElement('div');
      card.className = `template-card ${t.id === this.editor.state.templateId ? 'active' : ''}`;
      card.dataset.id = t.id;
      card.onclick = () => this.selectTemplate(t.id);

      const thumbHtml = t.solid
        ? `<div class="template-thumb template-thumb-solid" data-sample="${this.editor.state.lang === 'en' ? 'Aa' : 'اؔ'}" style="background:${t.thumbColor || t.bgColor}; color:${this.editor.isLightBackground(t) ? 'rgba(28,25,23,0.55)' : 'rgba(255,255,255,0.55)'};"></div>`
        : `<img class="template-thumb" src="${this.editor.state.format === 'story' ? t.storyImg : t.squareImg}" alt="${t.name}" loading="lazy" />`;

      card.innerHTML = `
        ${thumbHtml}
        <div class="template-meta">
          <div class="template-name">${t.name}</div>
          <div class="template-style-tag">${t.style}</div>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  selectTemplate(templateId) {
    this.editor.setTemplate(templateId);
    document.querySelectorAll('.template-card').forEach(card => {
      card.classList.toggle('active', card.dataset.id === templateId);
    });
    this.syncStyleUI();
  }

  setCategory(category, chipElement) {
    this.currentCategory = category;
    document.querySelectorAll('.category-filter-chips .chip-btn').forEach(c => c.classList.remove('active'));
    if (chipElement) chipElement.classList.add('active');
    this.renderTemplateGallery();
  }

  switchFormat(format) {
    this.editor.setFormat(format);
    document.querySelectorAll('.format-btn[data-format]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.format === format);
    });
    const fs = document.getElementById('slider-fontsize');
    if (fs) fs.value = this.editor.state.fontSize;
    const fsVal = document.getElementById('slider-fontsize-val');
    if (fsVal) fsVal.innerText = `${this.editor.state.fontSize}px`;
    this.renderTemplateGallery();
  }

  // ==========================================================================
  // STYLE
  // ==========================================================================

  setBackingStyle(style) {
    this.editor.setBackingStyle(style);
    this.updateBackingUI();
  }

  updateBackingUI() {
    const cur = this.editor.state.backingStyle;
    ['pure', 'parchment', 'minimal-card', 'glass', 'vellum', 'niche', 'tablets'].forEach(m => {
      const btn = document.getElementById(`btn-plate-${m}`);
      if (btn) btn.classList.toggle('active-mode-btn', m === cur);
    });
    const bwInput = document.getElementById('slider-backing-width');
    const bwVal = document.getElementById('slider-backing-width-val');
    if (bwInput) bwInput.value = this.editor.state.backingWidthPercent || 90;
    if (bwVal) bwVal.innerText = `${this.editor.state.backingWidthPercent || 90}%`;
  }

  switchMaterial(materialKey) {
    this.editor.setMaterial(materialKey);
    this.updateMaterialUI();
  }

  updateMaterialUI() {
    const curId = this.editor.state.selectedElementId;
    const activeMat = (curId && curId !== 'all')
      ? this.editor.getElementStyle(curId).material
      : this.editor.state.material;

    document.querySelectorAll('.material-swatch-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.material === activeMat);
    });
  }

  syncStyleUI() {
    const set = (id, val) => {
      const input = document.getElementById(id);
      const label = document.getElementById(`${id}-val`);
      if (input) input.value = val;
      if (label) label.innerText = val;
    };
    set('slider-scrim', this.editor.state.textScrimOpacity);
    set('slider-vignette', this.editor.state.vignetteIntensity);
    this.updateMaterialUI();
    this.updateBackingUI();
  }

  syncLegibilityUI() {
    this.syncStyleUI();
  }

  switchDeckTab(tabKey, btnElement) {
    document.querySelectorAll('.deck-tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.control-panel-tab').forEach(p => p.classList.remove('active'));
    (btnElement || document.getElementById(`tab-btn-${tabKey}`)).classList.add('active');
    const panel = document.getElementById(`deck-tab-${tabKey}`);
    if (panel) panel.classList.add('active');
  }

  setZoom(delta) {
    this.editor.zoomLevel = delta === 'fit'
      ? 1.0
      : Math.max(0.4, Math.min(2.0, this.editor.zoomLevel + delta));
    document.getElementById('preview-stage').style.transform = `scale(${this.editor.zoomLevel})`;
    document.getElementById('zoom-percentage').innerText = `${Math.round(this.editor.zoomLevel * 100)}%`;
  }

  // ==========================================================================
  // ELEMENT INSPECTION & PER-LINE STYLES
  // ==========================================================================

  getElementReadableName(id) {
    if (!id || id === 'all') return 'Entire Post';
    if (id.startsWith('line-')) {
      const idx = parseInt(id.replace('line-', ''), 10);
      return `Line ${idx + 1}`;
    }
    if (id === 'poet') return 'Poet Seal';
    if (id === 'signature') return 'Signature';
    return id;
  }

  updateElementDropdownOptions() {
    const select = document.getElementById('select-active-element');
    if (!select) return;

    const cur = this.editor.state.selectedElementId || 'all';
    let html = `<option value="all">Entire Post (All Lines)</option>`;

    const lines = this.editor.state.poetry.lines;
    lines.forEach((l, idx) => {
      const shortText = l.length > 20 ? l.substring(0, 18) + '...' : l;
      html += `<option value="line-${idx}">Line ${idx + 1}: ${this.editor.escape(shortText)}</option>`;
    });

    if (this.editor.state.poetry.poet && this.editor.state.poetry.poet.trim()) {
      html += `<option value="poet">Poet Name (— ${this.editor.escape(this.editor.state.poetry.poet)})</option>`;
    }

    if (this.editor.state.showSignature && this.editor.state.signature) {
      html += `<option value="signature">Signature (${this.editor.escape(this.editor.state.signature)})</option>`;
    }

    select.innerHTML = html;
    select.value = cur;
  }

  syncSelectedElementUI() {
    const curId = this.editor.state.selectedElementId || 'all';
    const isSingle = curId !== 'all';
    const name = this.getElementReadableName(curId);
    const style = this.editor.getElementStyle(curId);

    // Sync Dropdown
    const select = document.getElementById('select-active-element');
    if (select && select.value !== curId) select.value = curId;

    // Sync Badges
    ['text', 'font', 'style'].forEach(tab => {
      const el = document.getElementById(`badge-target-name-${tab}`);
      if (el) el.innerText = name;
    });

    const sizeTarget = document.getElementById('label-size-target');
    if (sizeTarget) sizeTarget.innerText = isSingle ? name : 'All lines';

    // Sync Font dropdown
    const fontSelect = document.getElementById('select-font-family');
    if (fontSelect) fontSelect.value = style.fontFamily;

    // Sync Weight
    const btnNormal = document.getElementById('btn-weight-normal');
    const btnBold = document.getElementById('btn-weight-bold');
    if (btnNormal && btnBold) {
      btnNormal.classList.toggle('active-mode-btn', style.fontWeight !== 'bold');
      btnBold.classList.toggle('active-mode-btn', style.fontWeight === 'bold');
    }

    // Sync Font Size
    const fsInput = document.getElementById('slider-fontsize');
    const fsVal = document.getElementById('slider-fontsize-val');
    if (fsInput) fsInput.value = style.fontSize;
    if (fsVal) fsVal.innerText = `${style.fontSize}px`;

    // Sync Material
    this.updateMaterialUI();
  }

  onElementDropdownChange(val) {
    this.editor.selectElement(val);
  }

  applySelectedStyleToAll() {
    this.editor.applySelectedStyleToAll();
    this.showToast('Applied style to all lines');
  }

  centerSelectedHorizontal() {
    this.editor.centerSelected('x');
    this.showToast('Centered horizontally');
  }

  centerSelectedVertical() {
    this.editor.centerSelected('y');
    this.showToast('Centered vertically');
  }

  resetSelectedPosition() {
    this.editor.resetElementPosition(this.editor.state.selectedElementId);
    this.showToast('Position reset to center stack');
  }

  resetAllPositions() {
    this.editor.resetElementPosition('all');
    this.showToast('All positions reset to default layout');
  }

  undo() {
    this.editor.undo();
  }

  redo() {
    this.editor.redo();
  }

  setTextAlign(align) {
    this.editor.setTextAlign(align);
    document.querySelectorAll('.align-btn').forEach(btn => {
      btn.classList.toggle('active-mode-btn', btn.dataset.align === align);
    });
    this.showToast(`Alignment: ${align}`);
  }

  insertGlyph(glyph) {
    const textarea = document.getElementById('inp-raw-poetry');
    if (!textarea) return;
    const start = textarea.selectionStart || 0;
    const end = textarea.selectionEnd || 0;
    const val = textarea.value;
    textarea.value = val.substring(0, start) + glyph + val.substring(end);
    textarea.selectionStart = textarea.selectionEnd = start + glyph.length;
    textarea.focus();
    this.editor.setPoetryText(textarea.value);
    this.showToast(`Inserted glyph: ${glyph}`);
  }

  populateInspirationsDropdown() {
    const select = document.getElementById('select-inspiration');
    if (!select) return;

    const list = typeof POETRY_INSPIRATIONS !== 'undefined' ? POETRY_INSPIRATIONS : [];
    const urList = list.filter(i => i.lang === 'ur');
    const enList = list.filter(i => i.lang === 'en');

    let html = `<option value="">📜 Masterpieces &amp; Ash'aar...</option>`;
    if (this.editor.state.lang === 'en') {
      html += `<optgroup label="English Poetry &amp; Quotations">`;
      enList.forEach(i => { html += `<option value="${i.id}">${i.title}</option>`; });
      html += `</optgroup><optgroup label="اردو شاہکار شاعری و اشعار">`;
      urList.forEach(i => { html += `<option value="${i.id}">${i.title}</option>`; });
      html += `</optgroup>`;
    } else {
      html += `<optgroup label="اردو شاہکار شاعری و اشعار">`;
      urList.forEach(i => { html += `<option value="${i.id}">${i.title}</option>`; });
      html += `</optgroup><optgroup label="English Poetry &amp; Quotations">`;
      enList.forEach(i => { html += `<option value="${i.id}">${i.title}</option>`; });
      html += `</optgroup>`;
    }

    select.innerHTML = html;
  }

  loadInspiration(inspId) {
    if (!inspId) return;
    const list = typeof POETRY_INSPIRATIONS !== 'undefined' ? POETRY_INSPIRATIONS : [];
    const item = list.find(i => i.id === inspId);
    if (!item) return;

    this.editor.pushSnapshot();
    if (item.lang && item.lang !== this.editor.state.lang) {
      this.setLanguage(item.lang);
    }
    this.editor.setPoetryText(item.text);
    this.editor.setPoet(item.author || '');
    if (item.templateId) this.selectTemplate(item.templateId);
    if (item.font) this.editor.setFontFamily(item.font);
    if (item.material) this.editor.setMaterial(item.material);
    if (item.backingStyle) this.editor.setBackingStyle(item.backingStyle);

    this.syncAllControls();
    const sel = document.getElementById('select-inspiration');
    if (sel) sel.value = '';
    this.showToast(`Loaded: ${item.title}`);
  }

  handleCustomBgUpload(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      const customTemplate = {
        id: `custom_bg_${Date.now()}`,
        name: file.name.replace(/\.[^/.]+$/, '').substring(0, 18),
        category: 'custom',
        tags: ['custom', 'natural'],
        style: 'User Uploaded Photo',
        desc: 'Personal photo uploaded by user',
        squareImg: dataUrl,
        storyImg: dataUrl,
        thumb: dataUrl,
        defaultMaterial: 'gold-24k',
        vignetteIntensity: 0.25,
        embedType: 'plain'
      };

      if (typeof registerCustomTemplate === 'function') {
        registerCustomTemplate(customTemplate);
      } else if (typeof TEMPLATES_REGISTRY !== 'undefined') {
        TEMPLATES_REGISTRY.unshift(customTemplate);
      }

      const customChip = document.getElementById('chip-custom');
      if (customChip) customChip.style.display = 'inline-block';

      this.currentCategory = 'all';
      document.querySelectorAll('.chip-btn').forEach(btn => btn.classList.remove('active'));
      const allChip = document.querySelector('.chip-btn');
      if (allChip) allChip.classList.add('active');

      this.renderTemplateGallery();
      this.selectTemplate(customTemplate.id);
      this.showToast(`Custom photo loaded: ${customTemplate.name}`);
    };
    reader.readAsDataURL(file);
  }

  toggleShortcutsModal(show) {
    const modal = document.getElementById('shortcuts-modal');
    if (modal) modal.classList.toggle('active', !!show);
  }

  // ==========================================================================
  // DRAG AND DROP ON CANVAS VIEWPORT
  // ==========================================================================

  wireCanvasDragEvents() {
    const stage = document.getElementById('preview-stage');
    if (!stage) return;

    stage.addEventListener('pointerdown', (e) => {
      // 1. Check if user clicked a resize corner handle
      const resizeHandle = e.target.closest('.canvas-resize-handle');
      if (resizeHandle) {
        e.preventDefault();
        e.stopPropagation();
        const elemId = resizeHandle.dataset.resizeId;
        this.isResizing = true;
        this.resizeElemId = elemId;
        this.resizeStartX = e.clientX;
        this.resizeStartY = e.clientY;
        const style = this.editor.getElementStyle(elemId);
        this.resizeStartFontSize = style.fontSize || this.editor.state.fontSize || 28;
        this.dragPointerId = e.pointerId;
        try { resizeHandle.setPointerCapture(e.pointerId); } catch (err) {}
        return;
      }

      // 2. Check if user clicked the group bounding box
      const groupBox = e.target.closest('.stage-group-bounding-box');
      if (groupBox) {
        e.preventDefault();
        this.isDragging = true;
        this.dragElemId = 'all';
        this.dragElem = groupBox;
        this.dragPointerId = e.pointerId;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.dragLastDxPct = 0;
        this.dragLastDyPct = 0;
        this.hasDragged = false;
        groupBox.classList.add('is-dragging');
        try { groupBox.setPointerCapture(e.pointerId); } catch (err) {}
        return;
      }

      // 3. Check if user clicked an individual draggable line/item
      const dragTarget = e.target.closest('.canvas-draggable-item');
      if (dragTarget) {
        e.preventDefault();
        const elemId = dragTarget.dataset.elementId;
        this.editor.selectElement(elemId);

        const isSquare = this.editor.state.format === 'square';
        const lines = this.editor.state.poetry.lines.length > 0 ? this.editor.state.poetry.lines : [this.editor.placeholderLine()];
        let lineIdx = 0;
        if (elemId.startsWith('line-')) lineIdx = parseInt(elemId.replace('line-', ''), 10);
        else if (elemId === 'poet') lineIdx = lines.length;
        else if (elemId === 'signature') lineIdx = lines.length + 1;

        const curPos = this.editor.getElementPosition(elemId, lineIdx, lines.length, isSquare);

        this.isDragging = true;
        this.dragElemId = elemId;
        this.dragElem = dragTarget;
        this.dragPointerId = e.pointerId;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.dragStartXPct = curPos.xPercent;
        this.dragStartYPct = curPos.yPercent;
        this.dragLastXPercent = curPos.xPercent;
        this.dragLastYPercent = curPos.yPercent;
        this.hasDragged = false;

        dragTarget.classList.add('is-dragging');
        try { dragTarget.setPointerCapture(e.pointerId); } catch (err) {}
      } else {
        // Clicked empty stage space -> select entire post (all)
        this.editor.selectElement('all');
      }
    });

    stage.addEventListener('pointermove', (e) => {
      // Handle corner resizing
      if (this.isResizing && this.resizeElemId) {
        const delta = (e.clientX - this.resizeStartX) + (e.clientY - this.resizeStartY);
        const newSize = Math.max(14, Math.min(72, Math.round(this.resizeStartFontSize + delta * 0.28)));
        if (this.resizeElemId === 'all') {
          this.editor.setFontSize(newSize);
        } else {
          this.editor.setElementStyle(this.resizeElemId, { fontSize: newSize });
        }
        const fsInput = document.getElementById('slider-fontsize');
        const fsVal = document.getElementById('slider-fontsize-val');
        if (fsInput) fsInput.value = newSize;
        if (fsVal) fsVal.innerText = `${newSize}px`;
        return;
      }

      if (!this.isDragging || !this.dragElem) return;

      const rect = stage.getBoundingClientRect();
      const dxPct = ((e.clientX - this.dragStartX) / rect.width) * 100;
      const dyPct = ((e.clientY - this.dragStartY) / rect.height) * 100;

      if (Math.abs(dxPct) > 0.3 || Math.abs(dyPct) > 0.3) {
        this.hasDragged = true;
      }

      // Group dragging for Entire Post
      if (this.dragElemId === 'all') {
        this.dragLastDxPct = dxPct;
        this.dragLastDyPct = dyPct;
        this.dragElem.style.transform = `translate(calc(-50% + ${e.clientX - this.dragStartX}px), calc(-50% + ${e.clientY - this.dragStartY}px))`;
        return;
      }

      // Free 2D Dragging for Single Item
      let xPercent = this.dragStartXPct + dxPct;
      let yPercent = this.dragStartYPct + dyPct;

      // Keep within comfortable bounds
      xPercent = Math.max(3, Math.min(97, xPercent));
      yPercent = Math.max(3, Math.min(97, yPercent));

      // Smart Snapping to Center
      const snapGuideV = document.getElementById('snap-guide-v');
      const snapGuideH = document.getElementById('snap-guide-h');

      if (Math.abs(xPercent - 50) < 1.8) {
        xPercent = 50;
        if (snapGuideV) snapGuideV.classList.add('active');
      } else {
        if (snapGuideV) snapGuideV.classList.remove('active');
      }

      if (Math.abs(yPercent - 50) < 1.8) {
        yPercent = 50;
        if (snapGuideH) snapGuideH.classList.add('active');
      } else {
        if (snapGuideH) snapGuideH.classList.remove('active');
      }

      this.dragElem.style.left = `${xPercent}%`;
      this.dragElem.style.top = `${yPercent}%`;
      this.dragLastXPercent = xPercent;
      this.dragLastYPercent = yPercent;

      // Update coordinate badge live
      const hud = this.dragElem.querySelector('.canvas-coord-hud');
      if (hud) {
        const style = this.editor.getElementStyle(this.dragElemId);
        hud.innerHTML = `<span>X: ${Math.round(xPercent)}%</span> • <span>Y: ${Math.round(yPercent)}%</span> • <span>${style.fontSize || this.editor.state.fontSize}px</span>`;
      }
    });

    const endDrag = (e) => {
      if (this.isResizing) {
        this.isResizing = false;
        this.resizeElemId = null;
        this.dragPointerId = null;
        return;
      }

      if (!this.isDragging) return;

      if (this.dragElem) {
        this.dragElem.classList.remove('is-dragging');
        if (this.dragPointerId !== null) {
          try { this.dragElem.releasePointerCapture(this.dragPointerId); } catch (err) {}
        }
      }

      const snapGuideV = document.getElementById('snap-guide-v');
      const snapGuideH = document.getElementById('snap-guide-h');
      if (snapGuideV) snapGuideV.classList.remove('active');
      if (snapGuideH) snapGuideH.classList.remove('active');

      if (this.hasDragged) {
        if (this.dragElemId === 'all' && (this.dragLastDxPct || this.dragLastDyPct)) {
          this.editor.shiftAllElements(this.dragLastDxPct, this.dragLastDyPct);
        } else if (this.dragElemId && this.dragLastXPercent !== undefined) {
          this.editor.setElementPosition(this.dragElemId, this.dragLastXPercent, this.dragLastYPercent);
        }
      }

      this.isDragging = false;
      this.dragElemId = null;
      this.dragElem = null;
      this.dragPointerId = null;
      this.hasDragged = false;
      this.dragLastDxPct = 0;
      this.dragLastDyPct = 0;
    };

    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
  }

  // ==========================================================================
  // EVENTS
  // ==========================================================================

  wireEvents() {
    document.getElementById('inp-raw-poetry').addEventListener('input', (e) => {
      this.editor.setPoetryText(e.target.value);
    });
    document.getElementById('inp-poetry-poet').addEventListener('input', (e) => {
      this.editor.setPoet(e.target.value);
    });

    const nudgeVal = document.getElementById('slider-nudge-val');
    document.getElementById('slider-nudge').addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      this.editor.setVerticalOffset(val);
      nudgeVal.innerText = `${val}px`;
    });

    const bindSlider = (id, prop, unit = '') => {
      const input = document.getElementById(id);
      const valLabel = document.getElementById(`${id}-val`);
      input.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        if (prop === 'fontSize') {
          this.editor.setFontSize(val);
        } else {
          this.editor.state[prop] = val;
          this.editor.render();
        }
        if (valLabel) valLabel.innerText = `${val}${unit}`;
      });
    };
    bindSlider('slider-fontsize', 'fontSize', 'px');
    bindSlider('slider-lineheight', 'lineHeight');
    bindSlider('slider-gap', 'coupletGap', 'px');
    bindSlider('slider-vignette', 'vignetteIntensity');
    bindSlider('slider-scrim', 'textScrimOpacity');

    const backingWidthSlider = document.getElementById('slider-backing-width');
    const backingWidthVal = document.getElementById('slider-backing-width-val');
    if (backingWidthSlider) {
      backingWidthSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        this.editor.setBackingWidth(val);
        if (backingWidthVal) backingWidthVal.innerText = `${val}%`;
      });
    }

    // Global Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      const modal = document.getElementById('shortcuts-modal');
      const isModalActive = modal && modal.classList.contains('active');

      if (e.key === 'Escape') {
        if (isModalActive) {
          e.preventDefault();
          this.toggleShortcutsModal(false);
          return;
        }
        this.editor.selectElement('all');
        return;
      }

      // Check if user is typing in a text field
      const tag = (e.target.tagName || '').toLowerCase();
      const isInput = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;

      // Global hotkeys (even or outside input)
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        this.exporter.exportImage('png');
        return;
      }

      if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'C')) {
        // Only trigger canvas copy if no text is currently highlighted
        const sel = window.getSelection() ? window.getSelection().toString() : '';
        if (!sel) {
          e.preventDefault();
          this.exporter.copyImageToClipboard();
          return;
        }
      }

      // Outside inputs: Undo / Redo
      if (!isInput && (e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) {
        e.preventDefault();
        if (e.shiftKey) {
          this.redo();
        } else {
          this.undo();
        }
        return;
      }

      if (!isInput && (e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y')) {
        e.preventDefault();
        this.redo();
        return;
      }

      if (!isInput && (e.key === '?' || (e.key === '/' && e.shiftKey))) {
        e.preventDefault();
        this.toggleShortcutsModal(!isModalActive);
        return;
      }

      if (isInput) {
        return;
      }

      const step = e.shiftKey ? 2.5 : 0.5;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.editor.nudgeSelected(-step, 0);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.editor.nudgeSelected(step, 0);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.editor.nudgeSelected(0, -step);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.editor.nudgeSelected(0, step);
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        this.editor.resizeSelected(1);
        this.syncSelectedElementUI();
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        this.editor.resizeSelected(-1);
        this.syncSelectedElementUI();
      }
    });

    const btnAuto = document.getElementById('btn-auto-legibility');
    btnAuto.addEventListener('click', async () => {
      btnAuto.disabled = true;
      const ok = await this.editor.autoEnhanceLegibility();
      btnAuto.disabled = false;
      this.syncStyleUI();
      this.showToast(ok ? 'Text colour tuned for this background' : 'Could not read this background');
    });

    document.getElementById('select-font-family').addEventListener('change', (e) => {
      this.editor.setFontFamily(e.target.value);
      document.fonts.load(`40px "${e.target.value}"`).then(() => this.editor.render());
    });

    const btnNormal = document.getElementById('btn-weight-normal');
    const btnBold = document.getElementById('btn-weight-bold');
    btnNormal.addEventListener('click', () => {
      this.editor.setFontWeight('normal');
      btnNormal.classList.add('active-mode-btn');
      btnBold.classList.remove('active-mode-btn');
    });
    btnBold.addEventListener('click', () => {
      this.editor.setFontWeight('bold');
      btnBold.classList.add('active-mode-btn');
      btnNormal.classList.remove('active-mode-btn');
    });

    document.getElementById('toggle-signature').addEventListener('change', (e) => {
      this.editor.state.showSignature = e.target.checked;
      this.editor.render();
    });
    document.getElementById('input-signature').addEventListener('input', (e) => {
      this.editor.state.signature = e.target.value;
      this.editor.render();
    });

    const btnCopy = document.getElementById('btn-copy-clipboard');
    if (btnCopy) {
      btnCopy.addEventListener('click', () => this.exporter.copyImageToClipboard());
    }

    document.getElementById('btn-export-jpg').addEventListener('click', () => this.exporter.exportImage('jpg'));
    document.getElementById('btn-export-png').addEventListener('click', () => this.exporter.exportImage('png'));
  }

  showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'studio-toast';
    toast.innerText = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 2400);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.studioApp = new StudioApp();
  window.studioApp.init();
});
