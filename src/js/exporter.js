/**
 * URDU 3D POST STUDIO — 4K ULTRA-HD CANVAS EXPORT ENGINE
 * High-Density 3D Physical Relief Canvas Pipeline with Custom Element Coordinates & Styles
 */

class StudioExporter {
  constructor(editor) {
    this.editor = editor;
  }

  async renderCanvas(targetW, targetH) {
    const isSquare = this.editor.state.format === 'square';
    await document.fonts.ready;
    try { await document.fonts.load(this.fontString(100)); } catch (e) { /* falls back */ }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');

      // 1. Draw Background — flat gradient for minimal cards, photo for dioramas
      const activeTemplate = this.editor.getTemplate();
      if (activeTemplate.solid) {
        const stops = activeTemplate.canvasStops || [[0, '#000000'], [1, '#000000']];
        const bgGrad = ctx.createRadialGradient(
          targetW / 2, targetH / 2, 0,
          targetW / 2, targetH / 2, Math.max(targetW, targetH) * 0.75
        );
        stops.forEach(([offset, color]) => bgGrad.addColorStop(offset, color));
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, targetW, targetH);
      } else {
        const bgImg = new Image();
        if (window.location.protocol !== 'file:') {
          bgImg.crossOrigin = 'anonymous';
        }
        const imgSrc = this.editor.getCurrentImageSrc();

        await new Promise((resolve, reject) => {
          bgImg.onload = () => resolve();
          bgImg.onerror = () => reject(new Error('Failed to load scenery image.'));
          bgImg.src = imgSrc;
        });

        // Cover-crop — never stretch the photo
        const imgRatio = bgImg.naturalWidth / bgImg.naturalHeight;
        const outRatio = targetW / targetH;
        let sw = bgImg.naturalWidth, sh = bgImg.naturalHeight, sx = 0, sy = 0;
        if (imgRatio > outRatio) { sw = sh * outRatio; sx = (bgImg.naturalWidth - sw) / 2; }
        else { sh = sw / outRatio; sy = (bgImg.naturalHeight - sh) / 2; }
        ctx.drawImage(bgImg, sx, sy, sw, sh, 0, 0, targetW, targetH);
      }

      // 2. Draw Vignette
      if (!activeTemplate.solid) {
        const grad = ctx.createRadialGradient(
          targetW / 2, targetH / 2, targetW * 0.1,
          targetW / 2, targetH / 2, targetW * 0.75
        );
        grad.addColorStop(0, 'rgba(0, 0, 0, 0.08)');
        grad.addColorStop(1, `rgba(0, 0, 0, ${this.editor.state.vignetteIntensity + 0.15})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, targetW, targetH);
      }

      // 2b. Adaptive Legibility Scrim
      this.drawTextScrim(ctx, targetW, targetH);

      // 3. Coordinate System & Scale
      const previewW = isSquare ? 600 : 380;
      const previewH = isSquare ? 600 : 676;
      const scale = targetW / previewW;

      const lines = this.editor.state.poetry.lines.length > 0
        ? this.editor.state.poetry.lines
        : [this.editor.placeholderLine()];

      const userFontSize = this.editor.state.fontSize;

      // Auto-fit font size for 4K
      let maxLen = 0;
      lines.forEach(l => { if (l.length > maxLen) maxLen = l.length; });
      const maxW = targetW * 0.82;
      const target4KBase = userFontSize * scale;
      const autoFit4K = Math.floor(maxW / (maxLen * this.editor.charWidthFactor()));
      const baseFontSize = Math.max(75, Math.min(target4KBase, autoFit4K));

      const lineHeightPx = baseFontSize * this.editor.state.lineHeight;
      const lineGapPx = this.editor.state.coupletGap * scale;
      const totalLinesH = lines.length * lineHeightPx + (lines.length - 1) * lineGapPx;

      const userOffset = (this.editor.state.verticalOffset || 0) * scale;
      const centerY = (targetH / 2) + userOffset;
      const startY = centerY - (totalLinesH / 2) - 40;

      // 4. Optional Backing Plate / Box Card — Uses dynamic poetry bounds matching live preview
      const backing = this.editor.state.backingStyle;
      if (backing && backing !== 'pure') {
        const bounds = this.editor.getPoetryBounds(isSquare);
        const plateWidthPct = Math.min(96, Math.max(50, this.editor.state.backingWidthPercent || 90));
        const plateHeightPct = Math.max(18, bounds.height + 7);

        const plateW = (targetW * plateWidthPct) / 100;
        const plateH = (targetH * plateHeightPct) / 100;
        const plateX = (targetW - plateW) / 2;
        const plateY = (targetH * bounds.centerY) / 100 - (plateH / 2);

        if (backing === 'glass') {
          ctx.save();
          const glassGrad = ctx.createLinearGradient(plateX, plateY, plateX, plateY + plateH);
          glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.09)');
          glassGrad.addColorStop(0.5, 'rgba(15, 23, 42, 0.45)');
          glassGrad.addColorStop(1, 'rgba(0, 0, 0, 0.70)');
          ctx.fillStyle = glassGrad;
          ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
          ctx.shadowBlur = 40;
          ctx.shadowOffsetY = 20;
          this.roundRect(ctx, plateX, plateY, plateW, plateH, 24 * (scale / 6.4));
          ctx.fill();

          ctx.strokeStyle = 'rgba(212, 175, 55, 0.5)';
          ctx.lineWidth = 4;
          ctx.stroke();

          const studR = 12;
          const studOff = 28;
          const studs = [
            [plateX + studOff, plateY + studOff],
            [plateX + plateW - studOff, plateY + studOff],
            [plateX + studOff, plateY + plateH - studOff],
            [plateX + plateW - studOff, plateY + plateH - studOff]
          ];
          studs.forEach(([sx, sy]) => {
            ctx.beginPath();
            ctx.arc(sx, sy, studR, 0, Math.PI * 2);
            ctx.fillStyle = '#D4AF37';
            ctx.fill();
            ctx.strokeStyle = '#FFF8D6';
            ctx.lineWidth = 2;
            ctx.stroke();
          });
          ctx.restore();
        } else if (backing === 'parchment') {
          ctx.save();
          const parchGrad = ctx.createLinearGradient(plateX, plateY, plateX + plateW, plateY + plateH);
          parchGrad.addColorStop(0, 'rgba(246, 238, 222, 0.93)');
          parchGrad.addColorStop(0.5, 'rgba(237, 224, 198, 0.95)');
          parchGrad.addColorStop(1, 'rgba(222, 203, 170, 0.96)');
          ctx.fillStyle = parchGrad;
          ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
          ctx.shadowBlur = 45;
          ctx.shadowOffsetY = 22;
          this.roundRect(ctx, plateX, plateY, plateW, plateH, 16 * (scale / 6.4));
          ctx.fill();

          ctx.strokeStyle = 'rgba(184, 150, 95, 0.6)';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.restore();
        } else if (backing === 'minimal-card') {
          ctx.save();
          ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
          ctx.shadowColor = 'rgba(0, 0, 0, 0.90)';
          ctx.shadowBlur = 50;
          ctx.shadowOffsetY = 25;
          this.roundRect(ctx, plateX, plateY, plateW, plateH, 20 * (scale / 6.4));
          ctx.fill();

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.restore();
        } else if (backing === 'vellum') {
          ctx.save();
          const vellumGrad = ctx.createRadialGradient(
            plateX + plateW / 2, plateY + plateH / 2, 40,
            plateX + plateW / 2, plateY + plateH / 2, plateW * 0.65
          );
          vellumGrad.addColorStop(0, 'rgba(42, 33, 24, 0.75)');
          vellumGrad.addColorStop(1, 'rgba(22, 16, 10, 0.88)');
          ctx.fillStyle = vellumGrad;
          ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
          ctx.shadowBlur = 45;
          ctx.shadowOffsetY = 20;
          this.roundRect(ctx, plateX, plateY, plateW, plateH, 22 * (scale / 6.4));
          ctx.fill();

          ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
          ctx.lineWidth = 3.5;
          ctx.stroke();
          ctx.restore();
        } else if (backing === 'niche') {
          ctx.save();
          const nicheGrad = ctx.createRadialGradient(
            plateX + plateW / 2, plateY + plateH / 2, 80,
            plateX + plateW / 2, plateY + plateH / 2, plateW * 0.65
          );
          nicheGrad.addColorStop(0, 'rgba(70, 12, 20, 0.55)');
          nicheGrad.addColorStop(0.65, 'rgba(35, 5, 10, 0.75)');
          nicheGrad.addColorStop(1, 'rgba(12, 2, 4, 0.90)');
          ctx.fillStyle = nicheGrad;
          ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
          ctx.shadowBlur = 50;
          ctx.shadowOffsetY = 25;
          this.roundRect(ctx, plateX, plateY, plateW, plateH, 48 * (scale / 6.4));
          ctx.fill();

          ctx.strokeStyle = 'rgba(212, 175, 55, 0.6)';
          ctx.lineWidth = 5;
          ctx.stroke();
          ctx.restore();
        } else if (backing === 'tablets') {
          ctx.save();
          const slateGrad = ctx.createLinearGradient(0, plateY, 0, plateY + plateH);
          slateGrad.addColorStop(0, 'rgba(58, 54, 50, 0.82)');
          slateGrad.addColorStop(0.55, 'rgba(34, 31, 28, 0.90)');
          slateGrad.addColorStop(1, 'rgba(20, 18, 16, 0.94)');
          ctx.fillStyle = slateGrad;
          ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
          ctx.shadowBlur = 50;
          ctx.shadowOffsetY = 25;
          this.roundRect(ctx, plateX, plateY, plateW, plateH, 14 * (scale / 6.4));
          ctx.fill();
          ctx.strokeStyle = 'rgba(166, 124, 58, 0.7)';
          ctx.lineWidth = 6;
          ctx.stroke();
          ctx.restore();
        }
      }

      // 5. Render Each Verses Line with Per-Element Style & Exact Coordinates
      lines.forEach((line, idx) => {
        const elemId = `line-${idx}`;
        const style = this.editor.getElementStyle(elemId);
        const pos = this.editor.getElementPosition(elemId, idx, lines.length, isSquare);

        const lineX = (targetW * pos.xPercent) / 100;
        const lineY = (targetH * pos.yPercent) / 100;

        const activePreviewFontSize = this.editor.calculateOptimalFontSize(line, style.fontSize, previewW);
        const itemFontSize = Math.round(activePreviewFontSize * scale);
        this.renderVerseLine(ctx, line, lineX, lineY, itemFontSize, style.material, style.fontFamily, style.fontWeight, scale);
      });

      // 6. Poet Seal Cartouche
      const poet = this.editor.state.poetry.poet;
      if (poet && poet.trim()) {
        const elemId = 'poet';
        const style = this.editor.getElementStyle(elemId);
        const pos = this.editor.getElementPosition(elemId, lines.length, lines.length, isSquare);
        const sealX = (targetW * pos.xPercent) / 100;
        const sealY = (targetH * pos.yPercent) / 100;

        ctx.save();
        ctx.font = `bold ${Math.round(baseFontSize * 0.42)}px "${style.fontFamily}", ${this.editor.fallbackFonts()}`;
        ctx.direction = this.editor.textDir();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const sealText = `— ${poet}`;
        const sealW = ctx.measureText(sealText).width + 80;
        const sealH = Math.round(baseFontSize * 0.7);
        const sealRectX = sealX - sealW / 2;
        const sealRectY = sealY - sealH / 2;

        ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 10;
        ctx.fillStyle = 'rgba(26, 18, 10, 0.88)';
        this.roundRect(ctx, sealRectX, sealRectY, sealW, sealH, sealH / 2);
        ctx.fill();

        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = '#FFF8D6';
        ctx.shadowColor = 'rgba(212, 175, 55, 0.5)';
        ctx.shadowBlur = 10;
        ctx.fillText(sealText, sealX, sealY);
        ctx.restore();
      }

      // 7. Curator Signature Plinth
      if (this.editor.state.showSignature && this.editor.state.signature) {
        const elemId = 'signature';
        const style = this.editor.getElementStyle(elemId);
        const pos = this.editor.getElementPosition(elemId, lines.length + 1, lines.length, isSquare);
        const sigX = (targetW * pos.xPercent) / 100;
        const sigY = (targetH * pos.yPercent) / 100;
        this.drawSignaturePlinth(ctx, this.editor.state.signature, sigX, sigY, baseFontSize, style, scale);
      }

    return canvas;
  }

  async exportImage(format = 'png') {
    const isSquare = this.editor.state.format === 'square';
    const targetW = isSquare ? 3840 : 2160;
    const targetH = 3840;

    this.showExportModal(`Rendering 4K image (${targetW} × ${targetH} px)...`);

    try {
      const canvas = await this.renderCanvas(targetW, targetH);
      this.finalizeExport(canvas, format);
    } catch (err) {
      console.error('Export Error:', err);
      this.hideExportModal();
      alert(`Export Failed: ${err.message}`);
    }
  }

  async copyImageToClipboard() {
    const isSquare = this.editor.state.format === 'square';
    const targetW = isSquare ? 3840 : 2160;
    const targetH = 3840;

    this.showExportModal(`Rendering 4K image for clipboard (${targetW} × ${targetH} px)...`);

    try {
      const canvas = await this.renderCanvas(targetW, targetH);
      canvas.toBlob(async (blob) => {
        try {
          const nav = (typeof navigator !== 'undefined' ? navigator : (typeof window !== 'undefined' ? window.navigator : null));
          const ItemClass = (typeof window !== 'undefined' && window.ClipboardItem) || (typeof ClipboardItem !== 'undefined' ? ClipboardItem : null);
          if (nav && nav.clipboard && nav.clipboard.write && ItemClass) {
            await nav.clipboard.write([new ItemClass({ 'image/png': blob })]);
            this.hideExportModal();
            if (window.studioApp) window.studioApp.showToast('📋 Copied 4K Image to Clipboard!');
          } else {
            throw new Error('ClipboardItem API unavailable');
          }
        } catch (clipErr) {
          console.warn('Clipboard write fallback to download:', clipErr);
          this.finalizeExport(canvas, 'png');
          if (window.studioApp) window.studioApp.showToast('Downloaded 4K PNG (Clipboard unavailable)');
        }
      }, 'image/png', 1.0);
    } catch (err) {
      console.error('Clipboard Error:', err);
      this.hideExportModal();
      alert(`Clipboard Copy Failed: ${err.message}`);
    }
  }

  drawTextScrim(ctx, targetW, targetH) {
    const opacity = this.editor.state.textScrimOpacity || 0;
    if (opacity <= 0) return;

    const cx = targetW / 2;
    const cy = targetH / 2;
    const rx = targetW * 0.42;
    const ry = targetH * 0.33;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const peak = Math.min(1, 0.85 * opacity / 0.32);
    const mid = Math.min(1, 0.5 * opacity / 0.32);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    grad.addColorStop(0, `rgba(0, 0, 0, ${peak.toFixed(3)})`);
    grad.addColorStop(0.45, `rgba(0, 0, 0, ${mid.toFixed(3)})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawSignaturePlinth(ctx, text, x, y, poetryFontSize, style, scale) {
    const font = (style && style.fontFamily) || this.editor.state.fontFamily;
    const weight = (style && style.fontWeight === 'bold') ? 'bold ' : '';
    const sigFontSize = Math.round(poetryFontSize * 0.40);
    ctx.save();
    ctx.font = `${weight}${sigFontSize}px "${font}", ${this.editor.fallbackFonts()}`;
    ctx.direction = this.editor.textDir();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const light = this.editor.isLightBackground();
    ctx.fillStyle = light ? '#3A2F22' : '#FDE68A';
    ctx.shadowColor = light ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.95)';
    ctx.shadowBlur = light ? 6 : 18;
    ctx.shadowOffsetY = light ? 2 : 8;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  finalizeExport(canvas, format) {
    const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
    const ext = format === 'jpg' ? 'jpg' : 'png';
    const templateId = this.editor.getTemplate().id;
    const fileName = `Post_${templateId}_4K.${ext}`;

    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      this.hideExportModal();
      if (window.studioApp) window.studioApp.showToast(`Downloaded (${ext.toUpperCase()})`);
    }, mimeType, 0.98);
  }

  fontString(fontSize, fontFamily, fontWeight) {
    const family = fontFamily || this.editor.state.fontFamily;
    const weight = (fontWeight === 'bold' || (!fontWeight && this.editor.state.fontWeight === 'bold')) ? 'bold ' : '';
    return `${weight}${fontSize}px "${family}", ${this.editor.fallbackFonts()}`;
  }

  renderVerseLine(ctx, text, x, y, fontSize, material, fontFamily, fontWeight, scale, textAlign = 'center') {
    const mat = material || this.editor.state.material;
    const font = fontFamily || this.editor.state.fontFamily;
    const weight = fontWeight || this.editor.state.fontWeight;

    if (mat === 'emerald-gold') {
      this.renderEmeraldGold3D(ctx, text, x, y, fontSize, font, weight, scale, textAlign);
    } else if (mat === 'flat-white' || mat === 'flat-ink') {
      this.renderFlatText(ctx, text, x, y, fontSize, mat, font, weight, scale, textAlign);
    } else if (mat === 'engrave-dark' || mat === 'engrave-light') {
      this.renderEngraved2D(ctx, text, x, y, fontSize, mat, font, weight, scale, textAlign);
    } else {
      this.render3DText(ctx, text, x, y, fontSize, mat, font, weight, scale, textAlign);
    }
  }

  renderFlatText(ctx, text, x, y, fontSize, material, fontFamily, fontWeight, scale, textAlign = 'center') {
    ctx.save();
    ctx.font = this.fontString(fontSize, fontFamily, fontWeight);
    ctx.direction = this.editor.textDir();
    ctx.textAlign = textAlign || 'center';
    ctx.textBaseline = 'middle';

    const isInk = material === 'flat-ink';
    ctx.shadowColor = isInk ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = Math.round(10 * (scale / 6.4));
    ctx.shadowOffsetY = Math.round(4 * (scale / 6.4));
    ctx.fillStyle = isInk ? '#1C1917' : '#FFFFFF';
    ctx.fillText(text, x, y);

    ctx.restore();
  }

  renderEngraved2D(ctx, text, x, y, fontSize, material, fontFamily, fontWeight, scale, textAlign = 'center') {
    ctx.save();
    ctx.font = this.fontString(fontSize, fontFamily, fontWeight);
    ctx.direction = this.editor.textDir();
    ctx.textAlign = textAlign || 'center';
    ctx.textBaseline = 'middle';

    const isDark = material === 'engrave-dark';
    const off = Math.max(1, Math.round(1.5 * (scale / 6.4)));
    const blur = Math.round(2 * (scale / 6.4));

    ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.85)' : 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = blur;
    ctx.shadowOffsetY = isDark ? -off : off;
    ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.07)';
    ctx.fillText(text, x, y);

    ctx.shadowColor = isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.75)';
    ctx.shadowOffsetY = isDark ? off * 0.7 : -off * 0.7;
    ctx.shadowBlur = 0;
    ctx.fillText(text, x, y);

    ctx.restore();
  }

  renderEmeraldGold3D(ctx, text, x, y, fontSize, fontFamily, fontWeight, scale, textAlign = 'center') {
    ctx.save();
    ctx.font = this.fontString(fontSize, fontFamily, fontWeight);
    ctx.direction = this.editor.textDir();
    ctx.textAlign = textAlign || 'center';
    ctx.textBaseline = 'middle';

    ctx.shadowColor = 'rgba(0, 0, 0, 0.98)';
    ctx.shadowBlur = Math.round(28 * (scale / 6.4));
    ctx.shadowOffsetY = Math.round(18 * (scale / 6.4));
    ctx.fillStyle = '#000000';
    ctx.fillText(text, x, y + 10);

    const extrusionColors = ['#064E3B', '#065F46', '#047857', '#059669', '#10B981'];
    const stepOffset = Math.max(1, Math.round(2.2 * (scale / 6.4)));
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    for (let i = extrusionColors.length - 1; i >= 0; i--) {
      ctx.fillStyle = extrusionColors[i];
      ctx.fillText(text, x, y + (i + 1) * stepOffset);
    }

    const h = fontSize * 1.1;
    const coreGrad = ctx.createLinearGradient(x, y - h / 2, x, y + h / 2);
    coreGrad.addColorStop(0, '#FFFFFF');
    coreGrad.addColorStop(0.22, '#A7F3D0');
    coreGrad.addColorStop(0.55, '#34D399');
    coreGrad.addColorStop(1, '#059669');
    ctx.shadowColor = 'rgba(52, 211, 153, 0.75)';
    ctx.shadowBlur = 25;
    ctx.fillStyle = coreGrad;
    ctx.fillText(text, x, y);

    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = Math.max(1, Math.round(2 * (scale / 6.4)));
    ctx.strokeText(text, x, y - 2);

    ctx.restore();
  }

  render3DText(ctx, text, x, y, fontSize, material, fontFamily, fontWeight, scale, textAlign = 'center') {
    ctx.save();
    ctx.font = this.fontString(fontSize, fontFamily, fontWeight);
    ctx.direction = this.editor.textDir();
    ctx.textAlign = textAlign || 'center';
    ctx.textBaseline = 'middle';

    let extrudeColors = ['#6B4E0A', '#8C6813', '#B2881E', '#CCA32C', '#E2BD44'];
    let coreGradientColors = ['#FFFFFF', '#FFF4C2', '#F5D77F', '#D4AF37', '#A88628'];
    let highlightColor = '#FFFFFF';
    let glowColor = 'rgba(212, 175, 55, 0.6)';

    switch (material) {
      case 'gold-24k':
        extrudeColors = ['#6B4E0A', '#8C6813', '#B2881E', '#CCA32C', '#E2BD44'];
        coreGradientColors = ['#FFFFFF', '#FFF4C2', '#F5D77F', '#D4AF37', '#A88628'];
        highlightColor = '#FFFFFF';
        glowColor = 'rgba(212, 175, 55, 0.65)';
        break;
      case 'platinum-silver':
        extrudeColors = ['#1E1B4B', '#312E81', '#3730A3', '#4F46E5', '#818CF8'];
        coreGradientColors = ['#FFFFFF', '#EEF2FF', '#C7D2FE', '#818CF8'];
        highlightColor = '#FFFFFF';
        glowColor = 'rgba(129, 140, 248, 0.55)';
        break;
      case 'celestial-glow':
        extrudeColors = ['#713F12', '#854D0E', '#A16207', '#CA8A04', '#EAB308'];
        coreGradientColors = ['#FFFFFF', '#FEF9C3', '#FEF08A', '#FDE047', '#EAB308'];
        highlightColor = '#FFFFFF';
        glowColor = 'rgba(253, 224, 71, 0.75)';
        break;
      case 'sapphire-glow':
        extrudeColors = ['#172554', '#1E3A8A', '#1D4ED8', '#2563EB', '#3B82F6'];
        coreGradientColors = ['#FFFFFF', '#EFF6FF', '#BFDBFE', '#60A5FA', '#2563EB'];
        highlightColor = '#FFFFFF';
        glowColor = 'rgba(96, 165, 250, 0.7)';
        break;
      case 'sunset-amber':
        extrudeColors = ['#431407', '#7C2D12', '#9A3412', '#C2410C', '#EA580C'];
        coreGradientColors = ['#FFFFFF', '#FFF7ED', '#FED7AA', '#FB923C', '#EA580C'];
        highlightColor = '#FFFFFF';
        glowColor = 'rgba(251, 146, 60, 0.7)';
        break;
      case 'rose-velvet':
        extrudeColors = ['#4C0519', '#881337', '#9F1239', '#BE123C', '#E11D48'];
        coreGradientColors = ['#FFF1F2', '#FECDD3', '#FB7185', '#E11D48'];
        highlightColor = '#FFF1F2';
        glowColor = 'rgba(225, 29, 72, 0.55)';
        break;
      default:
        extrudeColors = ['#6B4E0A', '#8C6813', '#B2881E', '#CCA32C', '#E2BD44'];
        coreGradientColors = ['#FFFFFF', '#FFF4C2', '#F5D77F', '#D4AF37', '#A88628'];
        highlightColor = '#FFFFFF';
        glowColor = 'rgba(212, 175, 55, 0.65)';
        break;
    }

    ctx.shadowColor = 'rgba(0, 0, 0, 0.98)';
    ctx.shadowBlur = Math.round(28 * (scale / 6.4));
    ctx.shadowOffsetY = Math.round(18 * (scale / 6.4));
    ctx.fillStyle = '#000000';
    ctx.fillText(text, x, y + 10);

    const stepOffset = Math.max(1, Math.round(2.2 * (scale / 6.4)));
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    for (let i = extrudeColors.length - 1; i >= 0; i--) {
      ctx.fillStyle = extrudeColors[i];
      ctx.fillText(text, x, y + (i + 1) * stepOffset);
    }

    const h = fontSize * 1.1;
    const faceGrad = ctx.createLinearGradient(x, y - h / 2, x, y + h / 2);
    coreGradientColors.forEach((col, idx) => {
      faceGrad.addColorStop(idx / (coreGradientColors.length - 1), col);
    });

    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 24;
    ctx.fillStyle = faceGrad;
    ctx.fillText(text, x, y);

    ctx.shadowBlur = 0;
    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = Math.max(1, Math.round(1.8 * (scale / 6.4)));
    ctx.strokeText(text, x, y - 1);

    ctx.restore();
  }

  roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  showExportModal(text) {
    let overlay = document.getElementById('export-modal');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'export-modal';
      overlay.className = 'modal-overlay';
      overlay.innerHTML = `
        <div class="modal-card">
          <div class="modal-spinner"></div>
          <h3 style="color:#F7E5A9; margin-bottom:8px;">Exporting</h3>
          <p id="export-modal-msg" style="color:#94A3B8; font-size:0.9rem;">${text}</p>
        </div>
      `;
      document.body.appendChild(overlay);
    }
    document.getElementById('export-modal-msg').innerText = text;
    overlay.classList.add('active');
  }

  hideExportModal() {
    const overlay = document.getElementById('export-modal');
    if (overlay) overlay.classList.remove('active');
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { StudioExporter };
}
