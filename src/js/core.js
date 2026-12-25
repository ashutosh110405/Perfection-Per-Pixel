window.PPP = (() => {
  const U = window.PPPUnits;

  const state = {
    docName: 'Untitled-1.ppp',
    filePath: null,
    dirty: false,
    unit: 'mm',
    viewMode: 'enhanced', // enhanced | normal | wireframe
    showRulers: true,
    showGrid: true,
    showGuides: true,
    snapGrid: false,
    snapGuides: true,
    snapObjects: true,
    snapPage: true,
    gridSpacingPx: U.toPx(10, 'mm'),

    activeTool: 'pick',
    toolDefaults: {
      fillColor: '#40C057',
      strokeColor: '#000000',
      strokeWidthPt: 1,
      strokeDash: 'solid',
      strokeCap: 'butt',
      strokeJoin: 'miter',
      cornerRadius: 0,
      polySides: 5,
      starPoints: 5,
      starSharpness: 0.45,
      spiralRevs: 4,
      commonShape: 'heart',
      fontFamily: 'Arial',
      fontSize: 36,
      fontBold: false,
      fontItalic: false,
      textAlign: 'left',
      letterSpacing: 0,
      lineHeightRatio: 1.25,
      textCase: 'none'
    },

    pages: [],
    activePageIndex: 0,

    selectedItems: [],
    transformMode: 'scale', // 'scale' | 'rotate'
    customPivot: null,
    activeHandles: [],
    marqueeRect: null,

    smartDupLastOrigin: null,
    smartDupDelta: new paper.Point(15, 15),

    history: [],
    historyIndex: -1,
    clipboardJSON: null,

    systemFonts: [],
    fontCache: new Map(),

    mouseDocPt: new paper.Point(0, 0),
    snapIndicator: null
  };

  let backdropLayer, artLayer, guideLayer, overlayLayer;
  let canvasEl, rulerHEl, rulerVEl;
  let listeners = {};
  let rafRulerId = null;
  let rafOverlayId = null;
  let lastRulerW = 0, lastRulerH = 0, lastVRulerW = 0, lastVRulerH = 0;

  function scheduleRulers() {
    if (rafRulerId) return;
    rafRulerId = requestAnimationFrame(() => {
      rafRulerId = null;
      drawRulers();
    });
  }

  function scheduleOverlay() {
    if (rafOverlayId) return;
    rafOverlayId = requestAnimationFrame(() => {
      rafOverlayId = null;
      renderOverlay();
    });
  }

  function on(evt, fn) {
    if (!listeners[evt]) listeners[evt] = [];
    listeners[evt].push(fn);
  }

  function emit(evt, data) {
    (listeners[evt] || []).forEach((fn) => fn(data));
  }

  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function init() {
    canvasEl = document.getElementById('ppp-canvas');
    rulerHEl = document.getElementById('ruler-h');
    rulerVEl = document.getElementById('ruler-v');

    paper.setup(canvasEl);
    initPointTextExtensions();

    backdropLayer = new paper.Layer({ name: '__backdrop' });
    artLayer = new paper.Layer({ name: 'Layer 1' });
    guideLayer = new paper.Layer({ name: '__guides' });
    overlayLayer = new paper.Layer({ name: '__overlay' });
    artLayer.activate();

    // Default A4 document
    createNewDocument({
      name: 'Untitled-1',
      widthPx: U.toPx(210, 'mm'),
      heightPx: U.toPx(297, 'mm'),
      unit: 'mm'
    });

    // Load system & imported fonts asynchronously
    if (window.pppAPI && window.pppAPI.listFonts) {
      window.pppAPI.listFonts().then(async (fonts) => {
        state.systemFonts = fonts || [];
        if (window.PPPFonts && window.pppAPI.readFontBase64) {
          for (const f of state.systemFonts) {
            if (f.imported && f.styles?.length) {
              const b64 = await window.pppAPI.readFontBase64(f.styles[0].path);
              if (b64) await window.PPPFonts.registerFontFaceFromBase64(f.family, b64, f.styles[0].ext);
            }
          }
        }
        emit('fontsLoaded', state.systemFonts);
      }).catch(() => {});
    }

    window.addEventListener('resize', () => {
      resizeCanvas();
    });
    resizeCanvas();
  }

  const textMeasureCanvas = document.createElement('canvas');
  const textMeasureCtx = textMeasureCanvas.getContext('2d');

  function applyTextCase(str, mode) {
    const s = String(str || '');
    if (mode === 'upper') return s.toUpperCase();
    if (mode === 'lower') return s.toLowerCase();
    if (mode === 'title') return s.replace(/\S+/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
    return s;
  }

  function getPointTextCSSFont(item) {
    const style = item._style;
    const size = style.getFontSize() || 24;
    const fam = String(style.getFontFamily() || 'Arial').replace(/["']/g, '');
    const weight = style.getFontWeight() || 'normal';
    const italic = item.data?.fontItalic ? 'italic ' : '';
    return `${italic}${weight} ${size}px "${fam}", sans-serif`;
  }

  function measureTextLineWidth(item, line) {
    textMeasureCtx.font = getPointTextCSSFont(item);
    if ('letterSpacing' in textMeasureCtx) {
      textMeasureCtx.letterSpacing = `${item.data?.letterSpacing || 0}px`;
    }
    return textMeasureCtx.measureText(line || '').width;
  }

  function getPointTextLines(item) {
    const raw = applyTextCase(item._content || '', item.data?.textCase || 'none');
    const paragraphs = raw.split(/\r?\n/);
    const boxW = item.data?.boxWidth;
    const mode = item.data?.boxMode || 'autoWidth';
    if (!boxW || boxW <= 0 || mode === 'autoWidth') {
      return paragraphs;
    }

    textMeasureCtx.font = getPointTextCSSFont(item);
    if ('letterSpacing' in textMeasureCtx) {
      textMeasureCtx.letterSpacing = `${item.data?.letterSpacing || 0}px`;
    }

    const wrapped = [];
    for (const para of paragraphs) {
      if (!para.length) {
        wrapped.push('');
        continue;
      }
      const tokens = para.split(/(\s+)/);
      let line = '';
      for (const tok of tokens) {
        if (!tok) continue;
        const candidate = line + tok;
        if (!line || textMeasureCtx.measureText(candidate).width <= boxW) {
          line = candidate;
        } else if (/^\s+$/.test(tok)) {
          wrapped.push(line.replace(/\s+$/, ''));
          line = '';
        } else {
          if (line.trim()) {
            wrapped.push(line.replace(/\s+$/, ''));
            line = '';
          }
          if (textMeasureCtx.measureText(tok).width <= boxW) {
            line = tok;
          } else {
            // Break long single word across characters
            let chunk = '';
            for (const ch of tok) {
              if (chunk && textMeasureCtx.measureText(chunk + ch).width > boxW) {
                wrapped.push(chunk);
                chunk = ch;
              } else {
                chunk += ch;
              }
            }
            line = chunk;
          }
        }
      }
      wrapped.push(line.replace(/\s+$/, ''));
    }
    return wrapped.length ? wrapped : [''];
  }

  function refreshTextLayout(item) {
    if (item && item._changed) item._changed(73);
  }

  function hugTextBox(item, edge = 'both') {
    if (!(item instanceof paper.PointText)) return;
    refreshTextLayout(item);
    const prevLeft = item.bounds.left;
    const prevTop = item.bounds.top;
    const lines = getPointTextLines(item);
    const maxW = Math.max(8, ...lines.map((l) => measureTextLineWidth(item, l)));

    if (edge === 'v') {
      item.data.boxHeight = null;
      item.data.boxMode = item.data.boxWidth > 0 ? 'autoHeight' : 'autoWidth';
    } else {
      const rawParas = String(item._content || '').split(/\r?\n/).length;
      const isWrapped = item.data.boxWidth > 0 && lines.length > rawParas;
      if (isWrapped && Math.abs((item.data.boxWidth || 0) - maxW) > 4) {
        item.data.boxWidth = Math.ceil(maxW);
        item.data.boxHeight = null;
        item.data.boxMode = 'autoHeight';
      } else {
        item.data.boxWidth = null;
        item.data.boxHeight = null;
        item.data.boxMode = 'autoWidth';
      }
    }

    refreshTextLayout(item);
    const curB = item.bounds;
    item.point = item.point.add([prevLeft - curB.left, prevTop - curB.top]);
    refreshTextLayout(item);
    if (window.paper?.view) window.paper.view.update();
    renderOverlay();
  }

  function setTextJustification(item, align) {
    if (!(item instanceof paper.PointText)) return;
    refreshTextLayout(item);
    const prevLeft = item.bounds.left;
    item.justification = align;
    refreshTextLayout(item);
    const curLeft = item.bounds.left;
    item.point = item.point.add([prevLeft - curLeft, 0]);
    refreshTextLayout(item);
  }

  function initPointTextExtensions() {
    if (paper.PointText.prototype.__pppPatched) return;
    paper.PointText.prototype.__pppPatched = true;

    paper.PointText.prototype._draw = function (ctx, param, viewMatrix) {
      if (!this._content) return;
      this._setStyles(ctx, param, viewMatrix);
      const lines = getPointTextLines(this);
      const style = this._style;
      const hasFill = style.hasFill();
      const hasStroke = style.hasStroke();
      const leading = style.getLeading();
      const shadowColor = ctx.shadowColor;
      const ls = this.data?.letterSpacing || 0;
      ctx.font = getPointTextCSSFont(this);
      ctx.textAlign = style.getJustification();
      if ('letterSpacing' in ctx) ctx.letterSpacing = `${ls}px`;
      for (let i = 0; i < lines.length; i++) {
        ctx.shadowColor = shadowColor;
        const line = lines[i];
        if (hasFill) {
          ctx.fillText(line, 0, 0);
          ctx.shadowColor = 'rgba(0,0,0,0)';
        }
        if (hasStroke) {
          ctx.strokeText(line, 0, 0);
        }
        ctx.translate(0, leading);
      }
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    };

    paper.PointText.prototype._getBounds = function (matrix, _options) {
      const style = this._style;
      const lines = getPointTextLines(this);
      const numLines = lines.length;
      const justification = style.getJustification();
      const leading = style.getLeading();
      const naturalW = numLines ? Math.max(0, ...lines.map((l) => measureTextLineWidth(this, l))) : 0;
      const mode = this.data?.boxMode || 'autoWidth';
      const w = (mode !== 'autoWidth' && this.data?.boxWidth > 0) ? this.data.boxWidth : naturalW;
      const h = (mode === 'fixed' && this.data?.boxHeight > 0)
        ? Math.max(this.data.boxHeight, numLines * leading)
        : (numLines * leading);
      let x = 0;
      if (justification !== 'left') {
        x -= w / (justification === 'center' ? 2 : 1);
      }
      const rect = new paper.Rectangle(x, numLines ? -0.75 * leading : 0, Math.max(6, w), Math.max(leading, h));
      return matrix ? matrix._transformBounds(rect, rect) : rect;
    };
  }

  function syncCanvasViewSize() {
    const container = document.getElementById('canvas-container');
    if (!container || !paper.view) return false;
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w > 0 && h > 0 && (paper.view.viewSize.width !== w || paper.view.viewSize.height !== h)) {
      paper.view.viewSize = new paper.Size(w, h);
      return true;
    }
    return false;
  }

  function resizeCanvas() {
    syncCanvasViewSize();
    drawRulers();
    renderBackdrop();
    renderOverlay();
  }

  function currentPage() {
    return state.pages[state.activePageIndex];
  }

  function createNewDocument({ name = 'Untitled-1', widthPx, heightPx, unit = 'mm' }) {
    state.docName = (name.endsWith('.ppp') || name.endsWith('.cdr')) ? name : `${name}.ppp`;
    state.filePath = null;
    state.dirty = false;
    state.unit = unit;
    state.gridSpacingPx = U.stepForUnit(unit) ? U.toPx(unit === 'mm' ? 10 : unit === 'in' ? 0.5 : unit === 'cm' ? 1 : 25, unit) : 37.8;

    state.pages = [{
      id: 'pg_' + Date.now(),
      name: 'Page 1',
      widthPx: widthPx || U.toPx(210, 'mm'),
      heightPx: heightPx || U.toPx(297, 'mm'),
      guides: [], // { axis: 'h'|'v', pos: number }
      artJSON: null
    }];
    state.activePageIndex = 0;

    artLayer.removeChildren();
    clearSelection();
    state.history = [];
    state.historyIndex = -1;

    zoomToPage({ instant: true });
    renderBackdrop();
    renderGuides();
    pushHistory();
    emit('docChanged');
    emit('pagesChanged');
    emit('selectionChanged');
    updateWindowTitle();
  }

  function updateWindowTitle() {
    const title = `${state.docName}${state.dirty ? ' *' : ''} — Perfection Per Pixel`;
    const pill = document.getElementById('doc-name-pill');
    if (pill) pill.textContent = state.docName + (state.dirty ? ' *' : '');
    if (window.pppAPI && window.pppAPI.setTitle) {
      window.pppAPI.setTitle(title);
    }
    if (window.pppAPI && window.pppAPI.setDirty) {
      window.pppAPI.setDirty(state.dirty);
    }
  }

  let zoomAnimRaf = null;

  function animateViewTo(targetZoom, targetCenter, instant = false) {
    if (!paper.view) return;
    if (zoomAnimRaf) { cancelAnimationFrame(zoomAnimRaf); zoomAnimRaf = null; }
    const startZoom = paper.view.zoom || 1;
    const startCenter = paper.view.center.clone();
    const endZoom = Math.max(0.05, Math.min(32, targetZoom));
    const endCenter = targetCenter.clone();
    if (instant || (Math.abs(startZoom - endZoom) < 0.002 && startCenter.getDistance(endCenter) < 0.5)) {
      paper.view.zoom = endZoom;
      paper.view.center = endCenter;
      rescaleChromeWidths();
      drawRulers();
      renderBackdrop();
      renderGuides();
      renderOverlay();
      emit('zoomChanged', paper.view.zoom);
      return;
    }
    const duration = 200;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      paper.view.zoom = startZoom + (endZoom - startZoom) * ease;
      paper.view.center = startCenter.add(endCenter.subtract(startCenter).multiply(ease));
      rescaleChromeWidths();
      scheduleRulers();
      scheduleOverlay();
      emit('zoomChanged', paper.view.zoom);
      if (p < 1) {
        zoomAnimRaf = requestAnimationFrame(step);
      } else {
        zoomAnimRaf = null;
        drawRulers();
        renderBackdrop();
        renderGuides();
        renderOverlay();
      }
    };
    zoomAnimRaf = requestAnimationFrame(step);
  }

  function zoomToPage(opts = {}) {
    const pg = currentPage();
    if (!pg || !paper.view) return;
    const vw = paper.view.viewSize.width;
    const vh = paper.view.viewSize.height;
    if (!vw || !vh) return;
    const pad = 64;
    const scale = Math.min((vw - pad) / pg.widthPx, (vh - pad) / pg.heightPx, 4);
    animateViewTo(Math.max(0.08, scale), new paper.Point(pg.widthPx / 2, pg.heightPx / 2), !!opts.instant);
  }

  function zoomToAllObjects(opts = {}) {
    const items = getArtItems();
    if (!items.length) return zoomToPage(opts);
    let bounds = items[0].bounds.clone();
    for (let i = 1; i < items.length; i++) bounds = bounds.unite(items[i].bounds);
    zoomToBounds(bounds, opts);
  }

  function zoomToSelection(opts = {}) {
    if (!state.selectedItems.length) return zoomToAllObjects(opts);
    const bounds = getSelectionBounds();
    if (bounds) zoomToBounds(bounds, opts);
  }

  function zoomToBounds(bounds, opts = {}) {
    if (!bounds || bounds.width < 1 || bounds.height < 1) return;
    const vw = paper.view.viewSize.width;
    const vh = paper.view.viewSize.height;
    const pad = 80;
    const scale = Math.min((vw - pad) / bounds.width, (vh - pad) / bounds.height, 8);
    animateViewTo(Math.max(0.08, scale), bounds.center, !!opts.instant);
  }

  function setZoom(z, anchorViewPt) {
    const clamped = Math.max(0.05, Math.min(32, z));
    if (anchorViewPt) {
      const before = paper.view.viewToProject(anchorViewPt);
      paper.view.zoom = clamped;
      const after = paper.view.viewToProject(anchorViewPt);
      paper.view.center = paper.view.center.add(before.subtract(after));
    } else {
      paper.view.zoom = clamped;
    }
    rescaleChromeWidths();
    scheduleRulers();
    scheduleOverlay();
    emit('zoomChanged', paper.view.zoom);
  }

  function panBy(viewDelta) {
    const z = paper.view.zoom;
    paper.view.center = paper.view.center.subtract(viewDelta.divide(z));
    scheduleRulers();
    emit('panChanged');
  }

  function rescaleChromeWidths() {
    const z = paper.view.zoom || 1;
    if (backdropLayer) {
      backdropLayer.children.forEach((c) => {
        if (c.strokeWidth) c.strokeWidth = 1 / z;
      });
    }
    if (guideLayer) {
      guideLayer.children.forEach((c) => {
        c.strokeWidth = 1 / z;
        c.dashArray = [5 / z, 4 / z];
      });
    }
  }

  function renderBackdrop() {
    const pg = currentPage();
    if (!pg || !backdropLayer) return;
    backdropLayer.activate();
    backdropLayer.removeChildren();

    const w = pg.widthPx;
    const h = pg.heightPx;
    const z = paper.view.zoom || 1;

    // Page drop shadow
    new paper.Path.Rectangle({
      point: [6 / z, 6 / z],
      size: [w, h],
      fillColor: 'rgba(0,0,0,0.32)',
      locked: true
    });

    // Crisp white printable page sheet
    new paper.Path.Rectangle({
      point: [0, 0],
      size: [w, h],
      fillColor: '#ffffff',
      strokeColor: '#555b66',
      strokeWidth: 1 / z,
      locked: true
    });

    // Grid overlay inside page
    if (state.showGrid) {
      const step = Math.max(4, state.gridSpacingPx);
      if (step * z >= 6) {
        const gridColor = 'rgba(80, 120, 180, 0.20)';
        for (let x = step; x < w; x += step) {
          new paper.Path.Line({
            from: [x, 0],
            to: [x, h],
            strokeColor: gridColor,
            strokeWidth: 1 / z,
            locked: true
          });
        }
        for (let y = step; y < h; y += step) {
          new paper.Path.Line({
            from: [0, y],
            to: [w, y],
            strokeColor: gridColor,
            strokeWidth: 1 / z,
            locked: true
          });
        }
      }
    }

    artLayer.activate();
  }

  function renderGuides() {
    const pg = currentPage();
    if (!pg || !guideLayer) return;
    guideLayer.activate();
    guideLayer.removeChildren();
    guideLayer.visible = state.showGuides;

    const z = paper.view.zoom || 1;
    const span = 50000;
    (pg.guides || []).forEach((g, idx) => {
      const line = g.axis === 'h'
        ? new paper.Path.Line({ from: [-span, g.pos], to: [span, g.pos] })
        : new paper.Path.Line({ from: [g.pos, -span], to: [g.pos, span] });
      line.strokeColor = '#00b4d8';
      line.strokeWidth = 1 / z;
      line.dashArray = [5 / z, 4 / z];
      line.data = { isGuide: true, guideIndex: idx, axis: g.axis, pos: g.pos };
    });

    artLayer.activate();
  }

  function addGuide(axis, pos) {
    const pg = currentPage();
    if (!pg) return;
    pg.guides.push({ axis, pos });
    state.showGuides = true;
    renderGuides();
    emit('viewOptionsChanged');
  }

  function clearGuides() {
    const pg = currentPage();
    if (!pg) return;
    pg.guides = [];
    renderGuides();
    toast('Guidelines cleared');
  }

  function drawRulers() {
    if (!rulerHEl || !rulerVEl || !paper.view) return;
    const show = state.showRulers;
    rulerHEl.style.display = show ? 'block' : 'none';
    rulerVEl.style.display = show ? 'block' : 'none';
    const corner = document.getElementById('ruler-corner');
    if (corner) corner.style.display = show ? 'flex' : 'none';
    const rg = document.getElementById('ruler-grid');
    if (rg) {
      rg.style.gridTemplateColumns = show ? '22px 1fr' : '0px 1fr';
      rg.style.gridTemplateRows = show ? '22px 1fr' : '0px 1fr';
    }
    if (syncCanvasViewSize()) {
      renderBackdrop();
      renderGuides();
      renderOverlay();
    }
    if (!show) return;

    const dpr = window.devicePixelRatio || 1;
    const style = getComputedStyle(document.body);
    const bg = style.getPropertyValue('--ruler-bg').trim() || '#232529';
    const fg = style.getPropertyValue('--ruler-text').trim() || '#8b929e';
    const tickCol = style.getPropertyValue('--ruler-tick').trim() || '#5a606c';

    // Horizontal Ruler
    const hw = rulerHEl.clientWidth;
    const hh = rulerHEl.clientHeight;
    if (lastRulerW !== hw * dpr || lastRulerH !== hh * dpr) {
      lastRulerW = hw * dpr;
      lastRulerH = hh * dpr;
      rulerHEl.width = lastRulerW;
      rulerHEl.height = lastRulerH;
    }
    const hctx = rulerHEl.getContext('2d');
    hctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    hctx.fillStyle = bg;
    hctx.fillRect(0, 0, hw, hh);
    hctx.strokeStyle = tickCol;
    hctx.fillStyle = fg;
    hctx.font = '9px Segoe UI, sans-serif';

    const leftDocX = paper.view.viewToProject(new paper.Point(0, 0)).x;
    const rightDocX = paper.view.viewToProject(new paper.Point(hw, 0)).x;
    const majorUnit = pickMajorTickUnit(state.unit, paper.view.zoom);
    const majorPx = U.toPx(majorUnit, state.unit);
    const startIdx = Math.floor(leftDocX / majorPx) - 1;
    const endIdx = Math.ceil(rightDocX / majorPx) + 1;

    hctx.beginPath();
    for (let i = startIdx; i <= endIdx; i++) {
      const docX = i * majorPx;
      const vx = paper.view.projectToView(new paper.Point(docX, 0)).x;
      hctx.moveTo(vx, 0);
      hctx.lineTo(vx, hh);
      const label = Number((i * majorUnit).toFixed(2)).toString();
      hctx.fillText(label, vx + 3, 10);

      // Minor ticks
      const subs = 5;
      for (let s = 1; s < subs; s++) {
        const subX = docX + (majorPx * s) / subs;
        const svx = paper.view.projectToView(new paper.Point(subX, 0)).x;
        hctx.moveTo(svx, hh - 6);
        hctx.lineTo(svx, hh);
      }
    }
    hctx.stroke();

    // Cursor marker on H ruler
    const curVx = paper.view.projectToView(state.mouseDocPt).x;
    hctx.strokeStyle = '#40c057';
    hctx.beginPath();
    hctx.moveTo(curVx, 0);
    hctx.lineTo(curVx, hh);
    hctx.stroke();

    // Vertical Ruler
    const vw = rulerVEl.clientWidth;
    const vh = rulerVEl.clientHeight;
    if (lastVRulerW !== vw * dpr || lastVRulerH !== vh * dpr) {
      lastVRulerW = vw * dpr;
      lastVRulerH = vh * dpr;
      rulerVEl.width = lastVRulerW;
      rulerVEl.height = lastVRulerH;
    }
    const vctx = rulerVEl.getContext('2d');
    vctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    vctx.fillStyle = bg;
    vctx.fillRect(0, 0, vw, vh);
    vctx.strokeStyle = tickCol;
    vctx.fillStyle = fg;
    vctx.font = '9px Segoe UI, sans-serif';

    const topDocY = paper.view.viewToProject(new paper.Point(0, 0)).y;
    const botDocY = paper.view.viewToProject(new paper.Point(0, vh)).y;
    const vStart = Math.floor(topDocY / majorPx) - 1;
    const vEnd = Math.ceil(botDocY / majorPx) + 1;

    vctx.beginPath();
    for (let i = vStart; i <= vEnd; i++) {
      const docY = i * majorPx;
      const vy = paper.view.projectToView(new paper.Point(0, docY)).y;
      vctx.moveTo(0, vy);
      vctx.lineTo(vw, vy);

      vctx.save();
      vctx.translate(10, vy + 3);
      vctx.rotate(-Math.PI / 2);
      vctx.fillText(Number((i * majorUnit).toFixed(2)).toString(), -14, 0);
      vctx.restore();

      const subs = 5;
      for (let s = 1; s < subs; s++) {
        const subY = docY + (majorPx * s) / subs;
        const svy = paper.view.projectToView(new paper.Point(0, subY)).y;
        vctx.moveTo(vw - 6, svy);
        vctx.lineTo(vw, svy);
      }
    }
    vctx.stroke();

    const curVy = paper.view.projectToView(state.mouseDocPt).y;
    vctx.strokeStyle = '#40c057';
    vctx.beginPath();
    vctx.moveTo(0, curVy);
    vctx.lineTo(vw, curVy);
    vctx.stroke();
  }

  function pickMajorTickUnit(unit, zoom) {
    const candidates = unit === 'in'
      ? [0.125, 0.25, 0.5, 1, 2, 5, 10, 20]
      : unit === 'mm' || unit === 'cm'
      ? [1, 2, 5, 10, 20, 50, 100, 200, 500]
      : [5, 10, 25, 50, 100, 250, 500, 1000];
    for (const c of candidates) {
      if (U.toPx(c, unit) * zoom >= 48) return c;
    }
    return candidates[candidates.length - 1];
  }

  // Snapping
  function snapPoint(pt, excludeSet) {
    const thresh = 7 / (paper.view.zoom || 1);
    let bestX = pt.x;
    let bestY = pt.y;
    let dxMin = thresh;
    let dyMin = thresh;
    let snappedX = null;
    let snappedY = null;

    if (state.snapGrid) {
      const step = state.gridSpacingPx;
      const gx = Math.round(pt.x / step) * step;
      const gy = Math.round(pt.y / step) * step;
      if (Math.abs(pt.x - gx) < dxMin) { dxMin = Math.abs(pt.x - gx); bestX = gx; snappedX = gx; }
      if (Math.abs(pt.y - gy) < dyMin) { dyMin = Math.abs(pt.y - gy); bestY = gy; snappedY = gy; }
    }

    const pg = currentPage();
    if (state.snapGuides && pg && state.showGuides) {
      for (const g of pg.guides) {
        if (g.axis === 'v' && Math.abs(pt.x - g.pos) < dxMin) {
          dxMin = Math.abs(pt.x - g.pos); bestX = g.pos; snappedX = g.pos;
        }
        if (g.axis === 'h' && Math.abs(pt.y - g.pos) < dyMin) {
          dyMin = Math.abs(pt.y - g.pos); bestY = g.pos; snappedY = g.pos;
        }
      }
    }

    if (state.snapPage && pg) {
      const xs = [0, pg.widthPx / 2, pg.widthPx];
      const ys = [0, pg.heightPx / 2, pg.heightPx];
      for (const x of xs) {
        if (Math.abs(pt.x - x) < dxMin) { dxMin = Math.abs(pt.x - x); bestX = x; snappedX = x; }
      }
      for (const y of ys) {
        if (Math.abs(pt.y - y) < dyMin) { dyMin = Math.abs(pt.y - y); bestY = y; snappedY = y; }
      }
    }

    if (state.snapObjects) {
      for (const item of getArtItems()) {
        if (excludeSet && excludeSet.has(item)) continue;
        const b = item.bounds;
        for (const x of [b.left, b.center.x, b.right]) {
          if (Math.abs(pt.x - x) < dxMin) { dxMin = Math.abs(pt.x - x); bestX = x; snappedX = x; }
        }
        for (const y of [b.top, b.center.y, b.bottom]) {
          if (Math.abs(pt.y - y) < dyMin) { dyMin = Math.abs(pt.y - y); bestY = y; snappedY = y; }
        }
      }
    }

    state.snapIndicator = (snappedX !== null || snappedY !== null) ? { x: snappedX, y: snappedY } : null;
    return new paper.Point(bestX, bestY);
  }

  function getArtItems() {
    return artLayer ? artLayer.children.filter((c) => !c.data?.__helper) : [];
  }

  function getArtLayer() {
    return artLayer;
  }

  function getGuideLayer() {
    return guideLayer;
  }

  function getOverlayLayer() {
    return overlayLayer;
  }

  // Wireframe vs Enhanced display helper
  function applyViewMode(mode) {
    state.viewMode = mode;
    const items = getArtItems();
    const walk = (item) => {
      if (item.children && !(item instanceof paper.CompoundPath)) {
        item.children.forEach(walk);
        return;
      }
      if (mode === 'wireframe') {
        if (!item.data.__savedStyle) {
          item.data.__savedStyle = {
            fillColor: item.fillColor ? item.fillColor.clone() : null,
            strokeColor: item.strokeColor ? item.strokeColor.clone() : null,
            strokeWidth: item.strokeWidth
          };
        }
        item.fillColor = null;
        item.strokeColor = '#1e2229';
        item.strokeWidth = 0.8 / (paper.view.zoom || 1);
      } else if (item.data.__savedStyle) {
        item.fillColor = item.data.__savedStyle.fillColor;
        item.strokeColor = item.data.__savedStyle.strokeColor;
        item.strokeWidth = item.data.__savedStyle.strokeWidth;
        delete item.data.__savedStyle;
      }
    };
    items.forEach(walk);
    emit('viewOptionsChanged');
    toast(`View Mode: ${mode.toUpperCase()}`);
  }

  // Selection helpers
  function clearSelection() {
    state.selectedItems = [];
    state.transformMode = 'scale';
    state.customPivot = null;
    renderOverlay();
    emit('selectionChanged');
  }

  function setSelection(items) {
    state.selectedItems = (items || []).filter((it) => it && it.layer === artLayer && !it.locked);
    if (!state.selectedItems.length) {
      state.transformMode = 'scale';
      state.customPivot = null;
    } else if (window.PPPFonts?.ensureFontLoaded) {
      state.selectedItems.forEach((it) => {
        if (it instanceof paper.PointText && it.fontFamily) {
          window.PPPFonts.ensureFontLoaded(it.fontFamily);
        }
      });
    } else {
      const b = getSelectionBounds();
      state.customPivot = b ? b.center.clone() : null;
    }
    renderOverlay();
    emit('selectionChanged');
  }

  function toggleSelectItem(item) {
    if (!item || item.locked || item.layer !== artLayer) return;
    const idx = state.selectedItems.indexOf(item);
    if (idx >= 0) {
      state.selectedItems.splice(idx, 1);
    } else {
      state.selectedItems.push(item);
    }
    const b = getSelectionBounds();
    state.customPivot = b ? b.center.clone() : null;
    renderOverlay();
    emit('selectionChanged');
  }

  function getSelectionBounds() {
    if (!state.selectedItems.length) return null;
    let b = state.selectedItems[0].bounds.clone();
    for (let i = 1; i < state.selectedItems.length; i++) {
      b = b.unite(state.selectedItems[i].bounds);
    }
    return b;
  }

  // Render Selection Box, 8 Resize Handles, Rotate/Skew Handles, Node Editing, Snap Lines
  function renderOverlay() {
    if (!overlayLayer) return;
    overlayLayer.activate();
    overlayLayer.removeChildren();
    state.activeHandles = [];

    const z = paper.view.zoom || 1;

    // Snap guides indicator
    if (state.snapIndicator) {
      const si = state.snapIndicator;
      const span = 20000;
      if (si.x !== null) {
        new paper.Path.Line({
          from: [si.x, -span],
          to: [si.x, span],
          strokeColor: '#00d2ff',
          strokeWidth: 1 / z,
          dashArray: [3 / z, 3 / z]
        });
      }
      if (si.y !== null) {
        new paper.Path.Line({
          from: [-span, si.y],
          to: [span, si.y],
          strokeColor: '#00d2ff',
          strokeWidth: 1 / z,
          dashArray: [3 / z, 3 / z]
        });
      }
    }

    // Marquee rectangle
    if (state.marqueeRect) {
      new paper.Path.Rectangle({
        rectangle: state.marqueeRect,
        strokeColor: '#339af0',
        strokeWidth: 1 / z,
        dashArray: [4 / z, 3 / z],
        fillColor: 'rgba(51, 154, 240, 0.10)'
      });
    }

    // Shape tool (F10) node editing overlay
    if (state.activeTool === 'shape' && state.selectedItems.length === 1) {
      renderShapeNodesOverlay(state.selectedItems[0], z);
      artLayer.activate();
      return;
    }

    // Interactive Fill tool (G) gradient handles overlay
    if (state.activeTool === 'interactiveFill' && state.selectedItems.length === 1) {
      renderGradientOverlay(state.selectedItems[0], z);
    }

    // Pick tool bounding box & handles
    if (state.selectedItems.length > 0 && state.activeTool !== 'shape') {
      const b = getSelectionBounds();
      if (b && (b.width > 0 || b.height > 0)) {
        new paper.Path.Rectangle({
          rectangle: b,
          strokeColor: '#339af0',
          strokeWidth: 1 / z,
          dashArray: [3 / z, 2 / z]
        });

        const hs = 7 / z;
        const half = hs / 2;

        if (state.transformMode === 'scale') {
          const pts = [
            { id: 'nw', p: b.topLeft, cursor: 'nwse-resize' },
            { id: 'n', p: b.topCenter, cursor: 'ns-resize' },
            { id: 'ne', p: b.topRight, cursor: 'nesw-resize' },
            { id: 'e', p: b.rightCenter, cursor: 'ew-resize' },
            { id: 'se', p: b.bottomRight, cursor: 'nwse-resize' },
            { id: 's', p: b.bottomCenter, cursor: 'ns-resize' },
            { id: 'sw', p: b.bottomLeft, cursor: 'nesw-resize' },
            { id: 'w', p: b.leftCenter, cursor: 'ew-resize' }
          ];
          pts.forEach((h) => {
            new paper.Path.Rectangle({
              point: [h.p.x - half, h.p.y - half],
              size: [hs, hs],
              fillColor: '#111111',
              strokeColor: '#ffffff',
              strokeWidth: 1.2 / z
            });
            state.activeHandles.push({ id: h.id, kind: 'resize', point: h.p, cursor: h.cursor });
          });
          // Center X handle for dragging
          const c = b.center;
          const cs = 4 / z;
          new paper.Path.Line({ from: [c.x - cs, c.y - cs], to: [c.x + cs, c.y + cs], strokeColor: '#339af0', strokeWidth: 1.4 / z });
          new paper.Path.Line({ from: [c.x + cs, c.y - cs], to: [c.x - cs, c.y + cs], strokeColor: '#339af0', strokeWidth: 1.4 / z });
        } else {
          // Rotate & Skew mode (2nd-click mode)
          const corners = [
            { id: 'rot-nw', p: b.topLeft, dx: -1, dy: -1 },
            { id: 'rot-ne', p: b.topRight, dx: 1, dy: -1 },
            { id: 'rot-se', p: b.bottomRight, dx: 1, dy: 1 },
            { id: 'rot-sw', p: b.bottomLeft, dx: -1, dy: 1 }
          ];
          corners.forEach((c) => {
            const hp = c.p.add([c.dx * 6 / z, c.dy * 6 / z]);
            new paper.Path.Circle({
              center: hp,
              radius: 4.5 / z,
              fillColor: '#40c057',
              strokeColor: '#ffffff',
              strokeWidth: 1.2 / z
            });
            state.activeHandles.push({ id: c.id, kind: 'rotate', point: hp, cursor: 'grab' });
          });

          const skews = [
            { id: 'skew-n', p: b.topCenter, cursor: 'ew-resize' },
            { id: 'skew-s', p: b.bottomCenter, cursor: 'ew-resize' },
            { id: 'skew-w', p: b.leftCenter, cursor: 'ns-resize' },
            { id: 'skew-e', p: b.rightCenter, cursor: 'ns-resize' }
          ];
          skews.forEach((s) => {
            new paper.Path.RegularPolygon({
              center: s.p,
              sides: 4,
              radius: 4.5 / z,
              fillColor: '#ffd43b',
              strokeColor: '#111',
              strokeWidth: 1 / z
            });
            state.activeHandles.push({ id: s.id, kind: 'skew', point: s.p, cursor: s.cursor });
          });

          // Pivot crosshair
          const piv = state.customPivot || b.center;
          new paper.Path.Circle({
            center: piv,
            radius: 5.5 / z,
            strokeColor: '#ff6b6b',
            strokeWidth: 1.4 / z,
            fillColor: 'rgba(255,107,107,0.18)'
          });
          new paper.Path.Circle({
            center: piv,
            radius: 1.5 / z,
            fillColor: '#ff6b6b'
          });
          state.activeHandles.push({ id: 'pivot', kind: 'pivot', point: piv, cursor: 'crosshair' });
        }
      }
    }

    artLayer.activate();
  }

  function collectEditablePaths(item, out = []) {
    if (!item) return out;
    if (item instanceof paper.Path) {
      out.push(item);
    } else if (item instanceof paper.CompoundPath || item instanceof paper.Group) {
      (item.children || []).forEach((c) => collectEditablePaths(c, out));
    }
    return out;
  }

  function renderShapeNodesOverlay(item, z) {
    if (item instanceof paper.Shape && window.PPPShaping) {
      item = PPPShaping.toPathItem(item);
      state.selectedItems = [item];
    }
    const paths = collectEditablePaths(item);

    if (!paths.length) {
      // Draw selection box for non-path items (e.g. unconverted text)
      new paper.Path.Rectangle({
        rectangle: item.bounds,
        strokeColor: '#339af0',
        strokeWidth: 1 / z,
        dashArray: [3 / z, 2 / z]
      });
      return;
    }

    const selNodes = window.PPPTools ? window.PPPTools.getSelectedNodes() : [];

    paths.forEach((path) => {
      // Path outline highlight (explicitly insert into overlayLayer, NOT path.parent!)
      const cloneOutline = path.clone({ insert: false });
      cloneOutline.fillColor = null;
      cloneOutline.strokeColor = '#339af0';
      cloneOutline.strokeWidth = 1.2 / z;
      cloneOutline.dashArray = null;
      overlayLayer.addChild(cloneOutline);

      path.segments.forEach((seg, idx) => {
        const isSel = selNodes.includes(seg);
        // Bezier handles
        if (seg.handleIn && seg.handleIn.length > 0.5) {
          const hp = seg.point.add(seg.handleIn);
          new paper.Path.Line({
            from: seg.point,
            to: hp,
            strokeColor: '#845ef7',
            strokeWidth: 1 / z
          });
          new paper.Path.Circle({
            center: hp,
            radius: 3.5 / z,
            fillColor: '#ffffff',
            strokeColor: '#845ef7',
            strokeWidth: 1.3 / z
          });
          state.activeHandles.push({ kind: 'handleIn', seg, path, point: hp, cursor: 'pointer' });
        }
        if (seg.handleOut && seg.handleOut.length > 0.5) {
          const hp = seg.point.add(seg.handleOut);
          new paper.Path.Line({
            from: seg.point,
            to: hp,
            strokeColor: '#845ef7',
            strokeWidth: 1 / z
          });
          new paper.Path.Circle({
            center: hp,
            radius: 3.5 / z,
            fillColor: '#ffffff',
            strokeColor: '#845ef7',
            strokeWidth: 1.3 / z
          });
          state.activeHandles.push({ kind: 'handleOut', seg, path, point: hp, cursor: 'pointer' });
        }

        // Node anchor point
        const sz = (isSel ? 7 : 5.5) / z;
        new paper.Path.Rectangle({
          point: [seg.point.x - sz / 2, seg.point.y - sz / 2],
          size: [sz, sz],
          fillColor: isSel ? '#40c057' : '#ffffff',
          strokeColor: isSel ? '#ffffff' : '#1971c2',
          strokeWidth: 1.4 / z
        });
        state.activeHandles.push({ kind: 'node', seg, path, idx, point: seg.point, cursor: 'move' });
      });
    });
  }

  function renderGradientOverlay(item, z) {
    const fc = item.fillColor;
    if (!fc || !fc.gradient) return;
    const o = fc.origin;
    const d = fc.destination;
    if (!o || !d) return;

    new paper.Path.Line({
      from: o,
      to: d,
      strokeColor: '#ffd43b',
      strokeWidth: 1.6 / z,
      dashArray: [4 / z, 3 / z]
    });
    const stops = fc.gradient.stops || [];
    const cStart = stops[0]?.color || '#ffffff';
    const cEnd = stops[stops.length - 1]?.color || '#000000';

    new paper.Path.Rectangle({
      center: o,
      size: [9 / z, 9 / z],
      fillColor: cStart,
      strokeColor: '#ffffff',
      strokeWidth: 1.5 / z
    });
    state.activeHandles.push({ kind: 'gradStart', item, point: o, cursor: 'move' });

    new paper.Path.Circle({
      center: d,
      radius: 5 / z,
      fillColor: cEnd,
      strokeColor: '#ffffff',
      strokeWidth: 1.5 / z
    });
    state.activeHandles.push({ kind: 'gradEnd', item, point: d, cursor: 'move' });
  }

  // History Undo / Redo
  function pushHistory() {
    const json = artLayer.exportJSON({ asString: true });
    if (state.historyIndex >= 0 && state.history[state.historyIndex] === json) return;
    state.history = state.history.slice(0, state.historyIndex + 1);
    state.history.push(json);
    if (state.history.length > 60) state.history.shift();
    state.historyIndex = state.history.length - 1;
    state.dirty = state.dirty || state.historyIndex > 0;
    updateWindowTitle();
    emit('historyChanged');
  }

  function undo() {
    if (state.historyIndex <= 0) return toast('Nothing to undo');
    state.historyIndex--;
    restoreArtJSON(state.history[state.historyIndex]);
    toast('Undo');
  }

  function redo() {
    if (state.historyIndex >= state.history.length - 1) return toast('Nothing to redo');
    state.historyIndex++;
    restoreArtJSON(state.history[state.historyIndex]);
    toast('Redo');
  }

  function restoreArtJSON(json) {
    clearSelection();
    artLayer.removeChildren();
    if (json) {
      artLayer.importJSON(json);
    }
    if (state.viewMode === 'wireframe') applyViewMode('wireframe');
    renderOverlay();
    emit('historyChanged');
    emit('selectionChanged');
    emit('objectsChanged');
  }

  // Multi-page management
  function syncActivePageJSON() {
    const pg = currentPage();
    if (pg) {
      pg.artJSON = artLayer.exportJSON({ asString: true });
    }
  }

  function switchPage(index) {
    if (index === state.activePageIndex || index < 0 || index >= state.pages.length) return;
    syncActivePageJSON();
    clearSelection();
    state.activePageIndex = index;
    const pg = currentPage();
    artLayer.removeChildren();
    if (pg.artJSON) artLayer.importJSON(pg.artJSON);
    state.history = [artLayer.exportJSON({ asString: true })];
    state.historyIndex = 0;
    zoomToPage({ instant: true });
    renderGuides();
    emit('pagesChanged');
    emit('objectsChanged');
    emit('selectionChanged');
  }

  function addPage(duplicate = false) {
    syncActivePageJSON();
    const cur = currentPage();
    const newPg = {
      id: 'pg_' + Date.now(),
      name: `Page ${state.pages.length + 1}`,
      widthPx: cur.widthPx,
      heightPx: cur.heightPx,
      guides: duplicate ? JSON.parse(JSON.stringify(cur.guides)) : [],
      artJSON: duplicate ? cur.artJSON : null
    };
    state.pages.push(newPg);
    switchPage(state.pages.length - 1);
    toast(duplicate ? 'Page duplicated' : 'New page inserted');
  }

  function deletePage(index) {
    if (state.pages.length <= 1) return toast('Cannot delete the last page');
    state.pages.splice(index, 1);
    if (state.activePageIndex >= state.pages.length) {
      state.activePageIndex = state.pages.length - 1;
    }
    const pg = currentPage();
    artLayer.removeChildren();
    if (pg.artJSON) artLayer.importJSON(pg.artJSON);
    if (window.PPPFonts?.ensureFontLoaded) {
      const warmFonts = (it) => {
        if (it instanceof paper.PointText && it.fontFamily) window.PPPFonts.ensureFontLoaded(it.fontFamily);
        if (it.children) it.children.forEach(warmFonts);
      };
      artLayer.children.forEach(warmFonts);
    }
    clearSelection();
    zoomToPage({ instant: true });
    renderGuides();
    emit('pagesChanged');
    emit('objectsChanged');
  }

  function setPageSize(widthPx, heightPx, unit) {
    const pg = currentPage();
    if (!pg) return;
    pg.widthPx = widthPx;
    pg.heightPx = heightPx;
    if (unit) state.unit = unit;
    state.gridSpacingPx = U.toPx(state.unit === 'mm' ? 10 : state.unit === 'in' ? 0.5 : state.unit === 'cm' ? 1 : 25, state.unit);
    zoomToPage({ instant: true });
    emit('docChanged');
    emit('pagesChanged');
  }

  function switchPageOrientation() {
    const pg = currentPage();
    if (!pg) return;
    const tmp = pg.widthPx;
    pg.widthPx = pg.heightPx;
    pg.heightPx = tmp;
    zoomToPage({ instant: true });
    emit('pagesChanged');
    toast('Page orientation switched');
  }

  // Apply Fill / Stroke to selected items or defaults
  function applyFillColor(colorStr, opts = {}) {
    state.toolDefaults.fillColor = colorStr;
    if (state.selectedItems.length) {
      let addedTextStroke = false;
      state.selectedItems.forEach((it) => {
        if (setItemFill(it, colorStr)) addedTextStroke = true;
      });
      if (addedTextStroke) {
        toast('Text fill cleared — added 1pt outline so text stays visible');
      }
      if (!opts.skipRender) {
        if (window.paper?.view) window.paper.view.update();
        renderOverlay();
      }
      if (opts.commit !== false) {
        pushHistory();
        emit('selectionChanged');
        emit('objectsChanged');
      }
    } else {
      emit('defaultsChanged');
    }
  }

  function setItemFill(item, colorStr) {
    if (item instanceof paper.Group && !item.data?.isPowerClip) {
      let added = false;
      item.children.forEach((c) => { if (setItemFill(c, colorStr)) added = true; });
      return added;
    }
    if (item.data?.isPowerClip && item.children.length) {
      item.children[0].fillColor = colorStr || null;
      return false;
    }
    item.fillColor = colorStr || null;
    if (!colorStr && item instanceof paper.PointText && (!item.strokeColor || !item.strokeWidth)) {
      item.strokeColor = state.toolDefaults.strokeColor || '#000000';
      item.strokeWidth = U.toPx(Math.max(0.75, state.toolDefaults.strokeWidthPt || 1), 'pt');
      return true;
    }
    return false;
  }

  function buildPaperGradientForItem(item, { type = 'linear', stops = [], angleDeg = 0 }) {
    const b = item.bounds;
    const rad = ((Number(angleDeg) || 0) * Math.PI) / 180;
    const isRadial = type === 'radial';
    const halfLen = isRadial
      ? Math.max(b.width, b.height, 10) / 2
      : Math.max(4, (Math.abs(Math.cos(rad)) * b.width + Math.abs(Math.sin(rad)) * b.height) / 2);
    const dx = Math.cos(rad) * halfLen;
    const dy = Math.sin(rad) * halfLen;
    const paperStops = (stops.length >= 2 ? stops : [{ color: '#38BDF8', offset: 0, opacity: 1 }, { color: '#818CF8', offset: 1, opacity: 1 }])
      .slice()
      .sort((a, b2) => a.offset - b2.offset)
      .map((st) => {
        const c = new paper.Color(st.color || '#000000');
        c.alpha = st.opacity != null ? Math.max(0, Math.min(1, st.opacity)) : 1;
        return [c, Math.max(0, Math.min(1, st.offset ?? 0))];
      });
    return {
      gradient: { stops: paperStops, radial: isRadial },
      origin: isRadial ? b.center.clone() : b.center.subtract([dx, dy]),
      destination: isRadial ? b.center.add([halfLen, 0]) : b.center.add([dx, dy])
    };
  }

  function applyGradientFill(spec, opts = {}) {
    if (!state.selectedItems.length) return;
    const applyTo = (it) => {
      if (it instanceof paper.Group && !it.data?.isPowerClip) {
        it.children.forEach(applyTo);
        return;
      }
      const target = (it.data?.isPowerClip && it.children.length) ? it.children[0] : it;
      target.fillColor = buildPaperGradientForItem(target, spec);
    };
    state.selectedItems.forEach(applyTo);
    if (window.paper?.view) window.paper.view.update();
    renderOverlay();
    if (opts.commit !== false) {
      pushHistory();
      emit('selectionChanged');
      emit('objectsChanged');
    }
  }

  function applyStrokeColor(colorStr) {
    state.toolDefaults.strokeColor = colorStr;
    if (state.selectedItems.length) {
      state.selectedItems.forEach((it) => setItemStrokeColor(it, colorStr));
      pushHistory();
      emit('selectionChanged');
      emit('objectsChanged');
    } else {
      emit('defaultsChanged');
    }
  }

  function setItemStrokeColor(item, colorStr) {
    if (item instanceof paper.Group) {
      item.children.forEach((c) => setItemStrokeColor(c, colorStr));
      return;
    }
    item.strokeColor = colorStr || null;
    if (colorStr && (!item.strokeWidth || item.strokeWidth === 0)) {
      item.strokeWidth = U.toPx(state.toolDefaults.strokeWidthPt || 1, 'pt');
    }
  }

  function applyOutlineProps({ color, none, widthPt, style, cap, join }) {
    state.toolDefaults.strokeColor = none ? null : color;
    state.toolDefaults.strokeWidthPt = widthPt;
    state.toolDefaults.strokeDash = style;
    state.toolDefaults.strokeCap = cap;
    state.toolDefaults.strokeJoin = join;

    const wPx = U.toPx(widthPt, 'pt');
    const dash = style === 'dashed' ? [wPx * 4 + 4, wPx * 2 + 3]
      : style === 'dotted' ? [wPx + 1, wPx * 2 + 2]
      : style === 'dashdot' ? [wPx * 4 + 4, wPx * 2 + 2, wPx + 1, wPx * 2 + 2]
      : null;

    if (state.selectedItems.length) {
      const applyTo = (it) => {
        if (it instanceof paper.Group) { it.children.forEach(applyTo); return; }
        it.strokeColor = none ? null : color;
        it.strokeWidth = none ? 0 : wPx;
        it.dashArray = dash;
        it.strokeCap = cap;
        it.strokeJoin = join;
      };
      state.selectedItems.forEach(applyTo);
      pushHistory();
      emit('selectionChanged');
    } else {
      emit('defaultsChanged');
    }
  }

  // Serialization & Export
  function serializeProject() {
    syncActivePageJSON();
    return JSON.stringify({
      format: 'PPP-STUDIO',
      version: 1,
      docName: state.docName,
      unit: state.unit,
      activePageIndex: state.activePageIndex,
      pages: state.pages
    }, null, 2);
  }

  function loadProjectJSON(jsonStr, filePath, fileName) {
    const data = JSON.parse(jsonStr);
    if (!data || !Array.isArray(data.pages) || !data.pages.length) {
      throw new Error('Invalid Perfection Per Pixel project file');
    }
    state.docName = fileName || data.docName || 'Untitled.ppp';
    state.filePath = filePath || null;
    state.unit = data.unit || 'mm';
    state.pages = data.pages;
    state.activePageIndex = Math.min(data.activePageIndex || 0, data.pages.length - 1);

    const pg = currentPage();
    artLayer.removeChildren();
    if (pg.artJSON) artLayer.importJSON(pg.artJSON);
    if (window.PPPFonts?.ensureFontLoaded) {
      const warmFonts = (it) => {
        if (it instanceof paper.PointText && it.fontFamily) window.PPPFonts.ensureFontLoaded(it.fontFamily);
        if (it.children) it.children.forEach(warmFonts);
      };
      artLayer.children.forEach(warmFonts);
    }
    clearSelection();
    state.history = [artLayer.exportJSON({ asString: true })];
    state.historyIndex = 0;
    state.dirty = false;

    zoomToPage({ instant: true });
    renderGuides();
    emit('docChanged');
    emit('pagesChanged');
    emit('objectsChanged');
    emit('selectionChanged');
    updateWindowTitle();
    toast(`Opened ${state.docName}`);
  }

  function buildExportSVG(scope = 'page') {
    const pg = currentPage();
    let bounds;
    if (scope === 'selection' && state.selectedItems.length) {
      bounds = getSelectionBounds().expand(4);
    } else {
      bounds = new paper.Rectangle(0, 0, pg.widthPx, pg.heightPx);
    }

    // Export only artLayer items cleanly
    const prevMode = state.viewMode;
    if (prevMode === 'wireframe') applyViewMode('enhanced');

    backdropLayer.visible = false;
    guideLayer.visible = false;
    overlayLayer.visible = false;

    const svgNode = paper.project.exportSVG({
      asString: false,
      bounds: bounds,
      precision: 3
    });

    backdropLayer.visible = true;
    guideLayer.visible = state.showGuides;
    overlayLayer.visible = true;
    if (prevMode === 'wireframe') applyViewMode('wireframe');

    svgNode.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svgNode.setAttribute('width', `${bounds.width}`);
    svgNode.setAttribute('height', `${bounds.height}`);
    svgNode.setAttribute('viewBox', `${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`);
    if (window.PPPFonts?.getExportFontStyleTag) {
      const items = (scope === 'selection' && state.selectedItems.length) ? state.selectedItems : getArtItems();
      const cssImport = window.PPPFonts.getExportFontStyleTag(items);
      if (cssImport) {
        const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
        styleEl.textContent = cssImport;
        svgNode.insertBefore(styleEl, svgNode.firstChild);
      }
    }
    return {
      svgString: new XMLSerializer().serializeToString(svgNode),
      bounds
    };
  }

  async function renderRasterDataURL(format = 'png', scope = 'page', dpi = 300, transparent = true, quality = 0.94) {
    const { svgString, bounds } = buildExportSVG(scope);
    const fmt = format.toLowerCase();
    const scale = fmt === 'ico' ? (256 / Math.max(1, Math.max(bounds.width, bounds.height))) : (dpi / 96);
    const outW = fmt === 'ico' ? 256 : Math.max(1, Math.round(bounds.width * scale));
    const outH = fmt === 'ico' ? 256 : Math.max(1, Math.round(bounds.height * scale));

    const off = document.createElement('canvas');
    off.width = outW;
    off.height = outH;
    const ctx = off.getContext('2d');
    const opaqueOnly = fmt === 'jpg' || fmt === 'jpeg' || fmt === 'bmp';
    if (opaqueOnly || !transparent) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outW, outH);
    }

    const img = new Image();
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });
    if (fmt === 'ico') {
      const fitScale = Math.min(240 / Math.max(1, bounds.width), 240 / Math.max(1, bounds.height));
      const dw = bounds.width * fitScale;
      const dh = bounds.height * fitScale;
      ctx.drawImage(img, (256 - dw) / 2, (256 - dh) / 2, dw, dh);
    } else {
      ctx.drawImage(img, 0, 0, outW, outH);
    }
    URL.revokeObjectURL(url);

    if (fmt === 'jpg' || fmt === 'jpeg') return off.toDataURL('image/jpeg', quality);
    if (fmt === 'webp') return off.toDataURL('image/webp', quality);
    return off.toDataURL('image/png');
  }

  function buildExportHTML(scope = 'page') {
    const { svgString } = buildExportSVG(scope);
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${state.docName} — Perfection Per Pixel</title>
  <style>
    body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #1e2026; }
    svg { max-width: 96vw; max-height: 96vh; background: #ffffff; box-shadow: 0 18px 50px rgba(0,0,0,0.45); }
  </style>
</head>
<body>
${svgString}
</body>
</html>`;
  }

  function buildExportEPS(scope = 'page') {
    const pg = currentPage();
    const bounds = (scope === 'selection' && state.selectedItems.length)
      ? getSelectionBounds().expand(4)
      : new paper.Rectangle(0, 0, pg.widthPx, pg.heightPx);
    const pxToPt = 72 / 96;
    const wPt = (bounds.width * pxToPt).toFixed(2);
    const hPt = (bounds.height * pxToPt).toFixed(2);
    const toX = (x) => ((x - bounds.x) * pxToPt).toFixed(2);
    const toY = (y) => ((bounds.height - (y - bounds.y)) * pxToPt).toFixed(2);

    const lines = [
      '%!PS-Adobe-3.0 EPSF-3.0',
      `%%Title: ${state.docName}`,
      '%%Creator: Perfection Per Pixel',
      `%%BoundingBox: 0 0 ${Math.ceil(parseFloat(wPt))} ${Math.ceil(parseFloat(hPt))}`,
      '%%EndComments',
      'gsave'
    ];

    const emitPathCmds = (path) => {
      if (!path.segments || !path.segments.length) return;
      const segs = path.segments;
      lines.push(`${toX(segs[0].point.x)} ${toY(segs[0].point.y)} moveto`);
      const count = path.closed ? segs.length : segs.length - 1;
      for (let i = 0; i < count; i++) {
        const cur = segs[i];
        const next = segs[(i + 1) % segs.length];
        const c1 = cur.point.add(cur.handleOut);
        const c2 = next.point.add(next.handleIn);
        if (cur.handleOut.length < 0.05 && next.handleIn.length < 0.05) {
          lines.push(`${toX(next.point.x)} ${toY(next.point.y)} lineto`);
        } else {
          lines.push(`${toX(c1.x)} ${toY(c1.y)} ${toX(c2.x)} ${toY(c2.y)} ${toX(next.point.x)} ${toY(next.point.y)} curveto`);
        }
      }
      if (path.closed) lines.push('closepath');
    };

    const walk = (item) => {
      if (!item || !item.visible) return;
      if (item instanceof paper.Shape) {
        const tmp = item.toPath(false);
        walk(tmp);
        tmp.remove();
        return;
      }
      if (item instanceof paper.Group) {
        item.children.forEach(walk);
        return;
      }
      if (item instanceof paper.PointText) {
        const col = item.fillColor ? new paper.Color(item.fillColor) : new paper.Color('#000000');
        lines.push(`${col.red.toFixed(3)} ${col.green.toFixed(3)} ${col.blue.toFixed(3)} setrgbcolor`);
        lines.push(`/${(item.fontFamily || 'Helvetica').replace(/\s+/g, '')} findfont ${(item.fontSize * pxToPt).toFixed(1)} scalefont setfont`);
        const escaped = (item.content || '').replace(/[()\\]/g, '\\$&').replace(/\n/g, ' ');
        lines.push(`${toX(item.point.x)} ${toY(item.point.y)} moveto (${escaped}) show`);
        return;
      }
      if (item instanceof paper.Path || item instanceof paper.CompoundPath) {
        lines.push('newpath');
        const subPaths = item instanceof paper.CompoundPath ? item.children : [item];
        subPaths.forEach(emitPathCmds);
        if (item.fillColor) {
          const fc = item.fillColor.gradient
            ? (item.fillColor.gradient.stops[0]?.color || new paper.Color('#339af0'))
            : new paper.Color(item.fillColor);
          lines.push(`gsave ${fc.red.toFixed(3)} ${fc.green.toFixed(3)} ${fc.blue.toFixed(3)} setrgbcolor fill grestore`);
        }
        if (item.strokeColor && item.strokeWidth > 0) {
          const sc = new paper.Color(item.strokeColor);
          lines.push(`${(item.strokeWidth * pxToPt).toFixed(2)} setlinewidth`);
          lines.push(`${sc.red.toFixed(3)} ${sc.green.toFixed(3)} ${sc.blue.toFixed(3)} setrgbcolor stroke`);
        } else {
          lines.push('newpath');
        }
      }
    };

    const items = (scope === 'selection' && state.selectedItems.length) ? state.selectedItems : getArtItems();
    items.forEach(walk);
    lines.push('grestore', 'showpage', '%%EOF');
    return lines.join('\n');
  }

  function importSVGContent(svgStr, dropPt = null, name = 'Imported SVG') {
    if (!svgStr || typeof svgStr !== 'string' || !svgStr.toLowerCase().includes('<svg')) {
      throw new Error('File does not contain valid SVG markup.');
    }
    artLayer.activate();
    const item = paper.project.importSVG(svgStr, {
      expandShapes: false,
      insert: true
    });
    if (!item) {
      throw new Error('Could not parse SVG geometry.');
    }
    const pg = currentPage();
    if (dropPt) {
      item.position = dropPt.clone();
    } else if (!item.bounds.intersects(new paper.Rectangle(0, 0, pg.widthPx, pg.heightPx))) {
      item.position = new paper.Point(pg.widthPx / 2, pg.heightPx / 2);
    }
    if (item.bounds.width > pg.widthPx * 1.5 || item.bounds.height > pg.heightPx * 1.5) {
      const s = Math.min((pg.widthPx * 0.85) / Math.max(1, item.bounds.width), (pg.heightPx * 0.85) / Math.max(1, item.bounds.height));
      if (s > 0.01 && s < 1) item.scale(s);
    }
    item.name = name || item.name || 'Imported SVG';
    setSelection([item]);
    pushHistory();
    emit('objectsChanged');
    toast(`Imported ${item.name}`);
  }

  function unwrapImportedPdfGroup(root, vpWidth, vpHeight, rasterEntries = null) {
    const out = [];
    const collect = (node, accMatrix, isRoot = false) => {
      if (!node || node.clipMask) return;
      const nodeMat = node.matrix ? accMatrix.appended(node.matrix) : accMatrix;
      if (node instanceof paper.Group && (isRoot || !node.clipped)) {
        const kids = [...node.children];
        kids.forEach((c) => collect(c, nodeMat, false));
        return;
      }
      // Replace temporary SVG raster proxy paths with exact matrix-aligned paper.Raster items
      const rMatch = typeof node.name === 'string' && node.name.match(/^__ppp_raster_(\d+)__$/);
      if (rMatch && rasterEntries && rasterEntries[Number(rMatch[1])]) {
        const entry = rasterEntries[Number(rMatch[1])];
        if (!entry.dataUrl || !entry.nw || !entry.nh) return;
        const pClone = node.clone({ insert: false });
        pClone.transform(accMatrix);
        const segs = pClone.segments;
        if (segs && segs.length >= 4) {
          const p0 = segs[0].point;
          const p1 = segs[1].point;
          const p3 = segs[2].point;
          const p2 = segs[3].point;
          const uVec = p1.subtract(p0).divide(entry.nw);
          const vVec = p2.subtract(p0).divide(entry.nh);
          const ctr = p0.add(p3).multiply(0.5);
          const raster = new paper.Raster({ source: entry.dataUrl, insert: false });
          raster.name = entry.name || 'Image';
          raster._pppTargetMatrix = new paper.Matrix(uVec.x, uVec.y, vVec.x, vVec.y, ctr.x, ctr.y);
          out.push(raster);
        }
        pClone.remove();
        return;
      }
      // Skip invisible SVG root viewport clip rectangle generated by importSVG
      if (node instanceof paper.Shape && !node.fillColor && !node.strokeColor) {
        const b = node.bounds;
        if (b && b.width >= vpWidth - 3 && b.height >= vpHeight - 3) return;
      }
      const clone = node.clone({ insert: false });
      if (clone instanceof paper.Path || clone instanceof paper.CompoundPath || clone instanceof paper.Shape) {
        clone.transform(accMatrix);
      } else if (clone instanceof paper.PointText) {
        clone.matrix = accMatrix.appended(clone.matrix);
        const sy = clone.matrix.scaling?.y ?? 1;
        if (sy < 0) {
          const prevC = clone.bounds.center.clone();
          clone.scale(1, -1, prevC);
        }
        if (!clone.name) clone.name = `Text: ${(clone.content || '').slice(0, 16)}`;
      } else if (clone instanceof paper.Raster) {
        clone.matrix = accMatrix.appended(clone.matrix);
      } else {
        clone.transform(accMatrix);
      }
      out.push(clone);
    };
    collect(root, new paper.Matrix(), true);
    return out;
  }

  async function renderPdfPageToRaster(page, targetW, targetH, name) {
    const renderScale = 300 / 72;
    const vp = page.getViewport({ scale: renderScale });
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(vp.width));
    c.height = Math.max(1, Math.round(vp.height));
    const ctx = c.getContext('2d');
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    const dataUrl = c.toDataURL('image/png');
    const raster = new paper.Raster({ source: dataUrl, insert: false });
    await new Promise((resolve) => {
      raster.onLoad = resolve;
      raster.onError = resolve;
      if (raster.loaded) resolve();
    });
    if (raster.width > 0 && raster.height > 0) {
      raster.scale(targetW / raster.width, targetH / raster.height);
    }
    raster.position = new paper.Point(targetW / 2, targetH / 2);
    raster.name = name || 'PDF Page';
    return raster;
  }

  async function extractAndProxySvgImages(docDom, namePrefix) {
    const imgs = Array.from(docDom.querySelectorAll('image'));
    const entries = [];
    await Promise.all(imgs.map(async (img, idx) => {
      const href = img.getAttribute('xlink:href') || img.getAttribute('href') || '';
      if (!href) return;
      const loaded = await new Promise((resolve) => {
        const im = new Image();
        im.onload = () => {
          try {
            const nw = im.naturalWidth || parseFloat(img.getAttribute('width')) || 1;
            const nh = im.naturalHeight || parseFloat(img.getAttribute('height')) || 1;
            const c = document.createElement('canvas');
            c.width = nw;
            c.height = nh;
            c.getContext('2d').drawImage(im, 0, 0, nw, nh);
            resolve({ dataUrl: c.toDataURL('image/png'), nw, nh });
          } catch (_) {
            resolve(null);
          }
        };
        im.onerror = () => resolve(null);
        im.src = href;
        setTimeout(() => resolve(null), 1500);
      });
      if (!loaded) return;
      const x = parseFloat(img.getAttribute('x') || '0') || 0;
      const y = parseFloat(img.getAttribute('y') || '0') || 0;
      const w = parseFloat(img.getAttribute('width') || String(loaded.nw)) || loaded.nw;
      const h = parseFloat(img.getAttribute('height') || String(loaded.nh)) || loaded.nh;
      const svgNs = docDom.documentElement.namespaceURI || 'http://www.w3.org/2000/svg';
      const proxy = docDom.createElementNS(svgNs, 'path');
      proxy.setAttribute('id', `__ppp_raster_${idx}__`);
      proxy.setAttribute('d', `M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z`);
      proxy.setAttribute('fill', '#000000');
      proxy.setAttribute('stroke', 'none');
      if (img.hasAttribute('transform')) proxy.setAttribute('transform', img.getAttribute('transform'));
      img.parentNode?.replaceChild(proxy, img);
      entries[idx] = { ...loaded, name: `${namePrefix} Image ${idx + 1}` };
    }));
    return entries;
  }

  async function extractPdfPageItems(page, namePrefix = 'Vector') {
    const scale = 96 / 72;
    const vp = page.getViewport({ scale });
    let items = [];
    try {
      const opList = await page.getOperatorList();
      const svgGfx = new window.pdfjsLib.SVGGraphics(page.commonObjs, page.objs);
      const svgEl = await svgGfx.getSVG(opList, vp);
      const rawSvg = new XMLSerializer().serializeToString(svgEl);
      const cleanSvg = rawSvg
        .replace(/<(\/?)svg:/g, '<$1')
        .replace(/\sxmlns:svg=/g, ' xmlns=');
      const docDom = new DOMParser().parseFromString(cleanSvg, 'image/svg+xml');
      const rasterEntries = await extractAndProxySvgImages(docDom, namePrefix);
      docDom.querySelectorAll('text').forEach((txEl) => {
        const tspans = Array.from(txEl.querySelectorAll('tspan'));
        if (!tspans.length) return;
        const firstT = tspans[0];
        if (!txEl.hasAttribute('x') && firstT.hasAttribute('x')) {
          const firstX = String(firstT.getAttribute('x')).trim().split(/[\s,]+/)[0];
          if (firstX) txEl.setAttribute('x', firstX);
        }
        if (!txEl.hasAttribute('y') && firstT.hasAttribute('y')) {
          const firstY = String(firstT.getAttribute('y')).trim().split(/[\s,]+/)[0];
          if (firstY) txEl.setAttribute('y', firstY);
        }
        ['font-family', 'font-size', 'font-weight', 'font-style', 'fill'].forEach((attr) => {
          if (!txEl.hasAttribute(attr) && firstT.hasAttribute(attr)) {
            txEl.setAttribute(attr, firstT.getAttribute(attr));
          }
        });
        // Strip per-glyph x arrays so Paper.js positions text cleanly at (x, y)
        tspans.forEach((ts) => {
          if (ts.hasAttribute('x')) ts.setAttribute('x', String(ts.getAttribute('x')).trim().split(/[\s,]+/)[0]);
        });
      });
      const normalizedSvg = new XMLSerializer().serializeToString(docDom.documentElement);
      const tmpGroup = paper.project.importSVG(normalizedSvg, { expandShapes: true, insert: false });
      if (tmpGroup) {
        items = unwrapImportedPdfGroup(tmpGroup, vp.width, vp.height, rasterEntries);
        tmpGroup.remove();
      }
      // Wait for proxy Rasters to decode, then apply their exact SVG transform matrix
      const proxyRasters = items.filter((it) => it instanceof paper.Raster && it._pppTargetMatrix);
      await Promise.all(proxyRasters.map((r) => new Promise((res) => {
        const applyMat = () => {
          if (r._pppTargetMatrix) {
            r.matrix = r._pppTargetMatrix;
            delete r._pppTargetMatrix;
          }
          res();
        };
        if (r.loaded) return applyMat();
        const tid = setTimeout(applyMat, 1500);
        r.onLoad = () => { clearTimeout(tid); applyMat(); };
        r.onError = () => { clearTimeout(tid); res(); };
      })));
    } catch (_) {
      items = [];
    }
    if (!items.length) {
      const raster = await renderPdfPageToRaster(page, vp.width, vp.height, `${namePrefix} Page`);
      items = [raster];
    }
    return { items, widthPx: vp.width, heightPx: vp.height };
  }

  async function openOrImportPDFBytes(bytes, { mode = 'open', filePath = null, name = 'Document.pdf', dropPt = null } = {}) {
    if (!window.pdfjsLib) {
      throw new Error('PDF/CDR vector decoder is not loaded.');
    }
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
    const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    // Disable OffscreenCanvas worker decoding so SVGGraphics receives readable pixel arrays for embedded images alongside vectors.
    const doc = await window.pdfjsLib.getDocument({ data, isOffscreenCanvasSupported: false }).promise;
    const pageCount = Math.max(1, doc.numPages || 1);

    if (mode === 'open') {
      const builtPages = [];
      for (let pIdx = 1; pIdx <= pageCount; pIdx++) {
        const page = await doc.getPage(pIdx);
        const { items, widthPx, heightPx } = await extractPdfPageItems(page, name);
        artLayer.removeChildren();
        artLayer.activate();
        items.forEach((it) => artLayer.addChild(it));
        builtPages.push({
          id: `pg_${Date.now()}_${pIdx}`,
          name: `Page ${pIdx}`,
          widthPx,
          heightPx,
          guides: [],
          artJSON: artLayer.exportJSON({ asString: true })
        });
      }
      const baseDoc = String(name || 'Document').replace(/\.(cdr|pdf|svg)$/i, '');
      state.docName = `${baseDoc}.ppp`;
      state.filePath = null;
      state.pages = builtPages;
      state.activePageIndex = 0;
      artLayer.removeChildren();
      if (builtPages[0]?.artJSON) artLayer.importJSON(builtPages[0].artJSON);
      clearSelection();
      state.history = [artLayer.exportJSON({ asString: true })];
      state.historyIndex = 0;
      state.dirty = false;
      zoomToPage({ instant: true });
      renderGuides();
      emit('docChanged');
      emit('pagesChanged');
      emit('objectsChanged');
      emit('selectionChanged');
      updateWindowTitle();
      toast(`Opened ${name} (${artLayer.children.length} editable objects)`);
      return;
    }

    // Import mode: place extracted vector items onto the current active page
    artLayer.activate();
    const pg = currentPage();
    const allImported = [];
    for (let pIdx = 1; pIdx <= pageCount; pIdx++) {
      const page = await doc.getPage(pIdx);
      const { items } = await extractPdfPageItems(page, name);
      if (!items.length) continue;
      const grp = new paper.Group({ children: items, insert: true, name: pageCount > 1 ? `${name} (P${pIdx})` : name });
      const targetCenter = dropPt
        ? dropPt.add([(pIdx - 1) * 24, (pIdx - 1) * 24])
        : new paper.Point(pg.widthPx / 2 + (pIdx - 1) * 24, pg.heightPx / 2 + (pIdx - 1) * 24);
      grp.position = targetCenter;
      if (grp.bounds.width > pg.widthPx * 1.1 || grp.bounds.height > pg.heightPx * 1.1) {
        const s = Math.min((pg.widthPx * 0.85) / Math.max(1, grp.bounds.width), (pg.heightPx * 0.85) / Math.max(1, grp.bounds.height));
        if (s > 0.01 && s < 1) grp.scale(s);
      }
      // If single page with multiple items, unwrap directly onto artLayer so every element is editable right away
      if (pageCount === 1 && items.length > 1) {
        const kids = [...grp.children];
        kids.forEach((c) => { artLayer.addChild(c); allImported.push(c); });
        grp.remove();
      } else {
        allImported.push(grp);
      }
    }
    if (allImported.length) {
      setSelection(allImported);
      pushHistory();
      emit('objectsChanged');
      toast(`Imported ${name} (${allImported.length} editable element${allImported.length > 1 ? 's' : ''})`);
    }
  }

  function importImageDataUrl(dataUrl, name = 'Image', dropPt = null) {
    if (!dataUrl || !dataUrl.startsWith('data:image/')) {
      throw new Error('Invalid image data.');
    }
    artLayer.activate();
    const pg = currentPage();
    const pos = dropPt ? dropPt.clone() : new paper.Point(pg.widthPx / 2, pg.heightPx / 2);
    const raster = new paper.Raster({
      source: dataUrl,
      position: pos
    });
    raster.name = name;
    raster.data.lockRatio = false;
    raster.onError = () => {
      raster.remove();
      toast(`Failed to load image: ${name}`);
    };
    raster.onLoad = () => {
      raster.data.naturalWidth = raster.width;
      raster.data.naturalHeight = raster.height;
      const maxW = pg.widthPx * 0.75;
      const maxH = pg.heightPx * 0.75;
      if (raster.width > maxW || raster.height > maxH) {
        const s = Math.min(maxW / raster.width, maxH / raster.height);
        raster.scale(s);
      }
      setSelection([raster]);
      pushHistory();
      emit('objectsChanged');
      toast(`Imported ${name}`);
    };
  }

  async function loadOpentypeFont(family, weight = 'normal', italic = false) {
    const cleanFamily = String(family || 'Arial').replace(/['"]/g, '').trim() || 'Arial';
    const key = cleanFamily.toLowerCase();
    const wantBold = String(weight || '').toLowerCase() === 'bold' || Number(weight) >= 600;
    const wantItalic = !!italic || /italic/i.test(String(weight || ''));
    const cacheKey = `${key}::${wantBold ? 'bold' : 'normal'}::${wantItalic ? 'italic' : 'roman'}`;
    if (state.fontCache.has(cacheKey)) return state.fontCache.get(cacheKey);

    const pickStyle = (styles) => {
      if (!styles?.length) return null;
      if (wantBold && wantItalic) {
        return styles.find((s) => /bold/i.test(s.style) && /italic|oblique/i.test(s.style))
          || styles.find((s) => /bold/i.test(s.style))
          || styles[0];
      }
      if (wantItalic) {
        return styles.find((s) => /italic|oblique/i.test(s.style) && !/bold/i.test(s.style))
          || styles.find((s) => /italic|oblique/i.test(s.style))
          || styles.find((s) => /regular|normal|book/i.test(s.style))
          || styles[0];
      }
      if (wantBold) {
        return styles.find((s) => /bold/i.test(s.style) && !/italic|oblique/i.test(s.style))
          || styles.find((s) => /bold/i.test(s.style))
          || styles.find((s) => /regular|normal|book/i.test(s.style))
          || styles[0];
      }
      return styles.find((s) => /regular|normal|book/i.test(s.style))
        || styles.find((s) => !/italic|oblique|bold/i.test(s.style))
        || styles[0];
    };

    // 1. Try exact match in local Windows or user-imported fonts
    const exactLocal = state.systemFonts.find((f) => f.family.toLowerCase() === key);
    const chosenStyle = pickStyle(exactLocal?.styles);
    if (chosenStyle && window.pppAPI?.readFont) {
      try {
        const buf = await window.pppAPI.readFont(chosenStyle.path);
        if (buf) {
          const font = window.opentype.parse(buf);
          font._pppIsFallback = false;
          state.fontCache.set(cacheKey, font);
          return font;
        }
      } catch (_) {}
    }

    // 2. Try fetching TTF from web font catalog cache/API (and TTC-backed Windows fonts equivalents)
    const ttcWebEquiv = {
      'nirmala ui': 'Noto Sans Devanagari',
      'cambria': 'Lora'
    };
    const webQueryFamily = window.PPPFonts?.isWebFont(cleanFamily) ? cleanFamily : (ttcWebEquiv[key] || null);
    if (window.pppAPI?.fetchWebFontTTF && webQueryFamily) {
      try {
        const buf = await window.pppAPI.fetchWebFontTTF(webQueryFamily, wantBold ? 'bold' : 'normal');
        if (buf) {
          const font = window.opentype.parse(buf);
          font._pppIsFallback = false;
          state.fontCache.set(cacheKey, font);
          return font;
        }
      } catch (_) {}
    }

    // 3. Fallback to closest local system font (do NOT poison cacheKey with fallback)
    const fallback = state.systemFonts.find((f) => f.family.toLowerCase() === 'arial')
      || state.systemFonts.find((f) => f.family.toLowerCase().includes('arial'))
      || state.systemFonts[0];
    const fbStyle = pickStyle(fallback?.styles);
    if (!fbStyle || !window.pppAPI?.readFont) return null;
    try {
      const buf = await window.pppAPI.readFont(fbStyle.path);
      if (!buf) return null;
      const font = window.opentype.parse(buf);
      font._pppIsFallback = true;
      return font;
    } catch (_) {
      return null;
    }
  }

  return {
    state,
    on,
    emit,
    toast,
    init,
    resizeCanvas,
    currentPage,
    createNewDocument,
    updateWindowTitle,
    zoomToPage,
    zoomToAllObjects,
    zoomToSelection,
    setZoom,
    panBy,
    renderBackdrop,
    renderGuides,
    addGuide,
    clearGuides,
    drawRulers,
    snapPoint,
    getArtItems,
    getArtLayer,
    getGuideLayer,
    getOverlayLayer,
    applyViewMode,
    clearSelection,
    setSelection,
    toggleSelectItem,
    getSelectionBounds,
    renderOverlay,
    scheduleOverlay,
    scheduleRulers,
    pushHistory,
    undo,
    redo,
    switchPage,
    addPage,
    deletePage,
    setPageSize,
    switchPageOrientation,
    applyFillColor,
    applyGradientFill,
    applyStrokeColor,
    applyOutlineProps,
    serializeProject,
    loadProjectJSON,
    buildExportSVG,
    buildExportEPS,
    buildExportHTML,
    renderRasterDataURL,
    importSVGContent,
    importImageDataUrl,
    openOrImportPDFBytes,
    loadOpentypeFont,
    getPointTextLines,
    hugTextBox,
    setTextJustification,
    refreshTextLayout,
    measureTextLineWidth
  };
})();
