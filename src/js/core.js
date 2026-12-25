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
})();
