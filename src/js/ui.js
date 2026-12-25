window.PPPUI = (() => {
  const U = window.PPPUnits;

  const ICONS = {
    pick: `<svg viewBox="0 0 24 24"><path d="M5 3l14 9-6 1.5L10 19z"/></svg>`,
    freehandPick: `<svg viewBox="0 0 24 24"><path d="M4 14c0-5 4-9 9-9s7 3 7 7-3 7-7 7"/><path d="M12 12l7 4-3 1-1.5 3z"/></svg>`,
    shape: `<svg viewBox="0 0 24 24"><path d="M5 17C5 9 11 5 19 5"/><rect x="3" y="15" width="4" height="4"/><rect x="17" y="3" width="4" height="4"/><circle cx="11" cy="7" r="2"/></svg>`,
    smudge: `<svg viewBox="0 0 24 24"><path d="M4 17c4-2 6-8 10-8 2 0 4 2 6 0"/></svg>`,
    roughen: `<svg viewBox="0 0 24 24"><path d="M3 14l3-4 3 5 3-6 3 5 3-4 3 4"/></svg>`,
    crop: `<svg viewBox="0 0 24 24"><path d="M6 2v14h14M2 6h14v14"/></svg>`,
    knife: `<svg viewBox="0 0 24 24"><path d="M19 3L6 16l4 4L21 9zM3 21l3-5"/></svg>`,
    eraser: `<svg viewBox="0 0 24 24"><path d="M18 14l-7-7-7 7 4 4h6zM4 20h16"/></svg>`,
    zoom: `<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/></svg>`,
    pan: `<svg viewBox="0 0 24 24"><path d="M18 11V6a2 2 0 0 0-4 0v4M14 10V4a2 2 0 0 0-4 0v6M10 10V6a2 2 0 0 0-4 0v8l-1.5-1.5a2 2 0 0 0-2.8 2.8L7 21h9a4 4 0 0 0 4-4v-6a2 2 0 0 0-2 0z"/></svg>`,
    freehand: `<svg viewBox="0 0 24 24"><path d="M3 17c3-6 6 2 9-4s5-5 9-6"/></svg>`,
    twoPointLine: `<svg viewBox="0 0 24 24"><line x1="4" y1="20" x2="20" y2="4"/><circle cx="4" cy="20" r="1.5"/><circle cx="20" cy="4" r="1.5"/></svg>`,
    bezier: `<svg viewBox="0 0 24 24"><path d="M4 18C4 8 20 16 20 6"/><line x1="4" y1="18" x2="10" y2="6"/><rect x="2" y="16" width="4" height="4"/><rect x="18" y="4" width="4" height="4"/></svg>`,
    pen: `<svg viewBox="0 0 24 24"><path d="M12 19l7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18z"/><circle cx="11" cy="11" r="1.5"/></svg>`,
    polyline: `<svg viewBox="0 0 24 24"><polyline points="4 18 9 7 15 15 20 5"/></svg>`,
    artisticMedia: `<svg viewBox="0 0 24 24"><path d="M4 19c3-1 5-4 7-8s6-6 9-6c-2 4-5 7-9 10s-5 4-7 4z"/></svg>`,
    rectangle: `<svg viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="12" rx="1"/></svg>`,
    threePointRect: `<svg viewBox="0 0 24 24"><polygon points="6,15 16,5 21,10 11,20"/></svg>`,
    ellipse: `<svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="9" ry="6"/></svg>`,
    threePointEllipse: `<svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="9" ry="5" transform="rotate(-30 12 12)"/></svg>`,
    polygon: `<svg viewBox="0 0 24 24"><polygon points="12,3 21,9.5 17.5,20 6.5,20 3,9.5"/></svg>`,
    star: `<svg viewBox="0 0 24 24"><polygon points="12,2 15,9 22,9.5 16.5,14 18.5,21 12,17 5.5,21 7.5,14 2,9.5 9,9"/></svg>`,
    spiral: `<svg viewBox="0 0 24 24"><path d="M12 12a1 1 0 0 1 2 0 2 2 0 0 1-4 0 4 4 0 0 1 8 0 6 6 0 0 1-12 0 8 8 0 0 1 16 0"/></svg>`,
    commonShape: `<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>`,
    text: `<svg viewBox="0 0 24 24"><path d="M5 6V4h14v2M12 4v16M9 20h6"/></svg>`,
    dimension: `<svg viewBox="0 0 24 24"><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="6" x2="4" y2="18"/><line x1="20" y1="6" x2="20" y2="18"/><text x="9" y="9" font-size="6" fill="currentColor" stroke="none">mm</text></svg>`,
    dropShadow: `<svg viewBox="0 0 24 24"><rect x="7" y="7" width="12" height="12" opacity="0.35" fill="currentColor"/><rect x="4" y="4" width="12" height="12" fill="var(--bg-panel)"/></svg>`,
    contour: `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18"/><rect x="6" y="6" width="12" height="12"/><rect x="9" y="9" width="6" height="6"/></svg>`,
    blend: `<svg viewBox="0 0 24 24"><circle cx="7" cy="17" r="4"/><circle cx="12" cy="12" r="4"/><rect x="14" y="3" width="7" height="7"/></svg>`,
    transparency: `<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16"/><path d="M4 12h16M12 4v16" opacity="0.5"/></svg>`,
    eyedropper: `<svg viewBox="0 0 24 24"><path d="M19 3l2 2-5 5-2-2zM14 8l-9 9v3h3l9-9"/></svg>`,
    interactiveFill: `<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16"/><line x1="5" y1="19" x2="19" y2="5"/><circle cx="5" cy="19" r="2" fill="currentColor"/><circle cx="19" cy="5" r="2"/></svg>`,
    smartFill: `<svg viewBox="0 0 24 24"><path d="M19 11l-8-8-7 7 8 8zM20 16s2 2.5 2 4a2 2 0 0 1-4 0c0-1.5 2-4 2-4z"/></svg>`,
    outlinePen: `<svg viewBox="0 0 24 24"><path d="M12 3l7 10-4 8H9L5 13z"/><circle cx="12" cy="13" r="1.5"/></svg>`
  };

  const TOOL_SLOTS = [
    {
      active: 'pick',
      items: [
        { id: 'pick', label: 'Move / Pick Tool', sc: 'V' },
        { id: 'freehandPick', label: 'Freehand Pick', sc: '' }
      ]
    },
    {
      active: 'shape',
      items: [
        { id: 'shape', label: 'Shape Tool', sc: 'F10' },
        { id: 'smudge', label: 'Smudge Brush', sc: '' },
        { id: 'roughen', label: 'Roughen Brush', sc: '' }
      ]
    },
    {
      active: 'crop',
      items: [
        { id: 'crop', label: 'Crop Tool', sc: '' },
        { id: 'knife', label: 'Knife Tool', sc: 'C' },
        { id: 'eraser', label: 'Eraser Tool', sc: 'X' }
      ]
    },
    {
      active: 'zoom',
      items: [
        { id: 'zoom', label: 'Zoom Tool', sc: 'Z' },
        { id: 'pan', label: 'Pan Tool', sc: 'H' }
      ]
    },
    {
      active: 'freehand',
      items: [
        { id: 'freehand', label: 'Freehand Tool', sc: 'F5' },
        { id: 'twoPointLine', label: '2-Point Line', sc: '' },
        { id: 'bezier', label: 'Bezier Tool', sc: 'Shift+F5' },
        { id: 'pen', label: 'Pen Tool', sc: '' },
        { id: 'polyline', label: 'Polyline Tool', sc: '' },
        { id: 'artisticMedia', label: 'Artistic Media', sc: '' }
      ]
    },
    {
      active: 'rectangle',
      items: [
        { id: 'rectangle', label: 'Rectangle Tool', sc: 'F6' },
        { id: 'threePointRect', label: '3-Point Rectangle', sc: '' }
      ]
    },
    {
      active: 'ellipse',
      items: [
        { id: 'ellipse', label: 'Ellipse Tool', sc: 'F7' },
        { id: 'threePointEllipse', label: '3-Point Ellipse', sc: '' }
      ]
    },
    {
      active: 'polygon',
      items: [
        { id: 'polygon', label: 'Polygon Tool', sc: 'Y' },
        { id: 'star', label: 'Star Tool', sc: '' },
        { id: 'spiral', label: 'Spiral Tool', sc: '' },
        { id: 'commonShape', label: 'Common Shapes', sc: '' }
      ]
    },
    {
      active: 'text',
      items: [{ id: 'text', label: 'Text Tool', sc: 'F8' }]
    },
    {
      active: 'dimension',
      items: [{ id: 'dimension', label: 'Parallel Dimension', sc: '' }]
    },
    {
      active: 'dropShadow',
      items: [
        { id: 'dropShadow', label: 'Drop Shadow', sc: '' },
        { id: 'contour', label: 'Contour', sc: 'Ctrl+F9' },
        { id: 'blend', label: 'Blend Tool', sc: '' },
        { id: 'transparency', label: 'Transparency', sc: '' }
      ]
    },
    {
      active: 'eyedropper',
      items: [{ id: 'eyedropper', label: 'Color Eyedropper', sc: '' }]
    },
    {
      active: 'interactiveFill',
      items: [
        { id: 'interactiveFill', label: 'Interactive Fill', sc: 'G' },
        { id: 'smartFill', label: 'Smart Fill', sc: '' }
      ]
    },
    {
      active: 'outlinePen',
      actionOnly: true,
      items: [{ id: 'outlinePen', label: 'Outline Pen Dialog', sc: 'F12' }]
    }
  ];

  let paletteKey = 'RGB';
  let alignToPage = false;
  let manualNudgePx = 10;
  let welcomeDismissed = false;
  let isDragging = false;

  function init() {
    bindWindowChrome();
    bindSearchCommandBar();
    buildMenus();
    buildStandardToolbar();
    buildToolbox();
    buildPalette();
    buildDockers();
    buildRulerDragGuidelines();
    bindWelcomeCard();
    bindDragAndDrop();
    bindModals();
    bindShortcuts();
    refreshAll();
    updateToolTipBanner(PPPTools.getActiveTool());

    if (window.pppAPI?.onConfirmClose) {
      window.pppAPI.onConfirmClose(async () => {
        const proceed = await guardUnsavedChanges('quit');
        if (proceed) window.pppAPI.forceClose();
      });
    }

    PPP.on('toolChanged', (id) => {
      syncToolboxActive();
      renderPropertyBar();
      renderPropertiesDocker();
      updateToolTipBanner(id);
    });
    PPP.on('selectionChanged', () => {
      renderPropertyBar();
      renderPropertiesDocker();
      renderObjectsDocker();
      renderAlignDocker();
      updateStatusBar();
      updateSelectionQuickBar();
    });
    PPP.on('historyChanged', () => {
      renderPropertyBar();
      renderPropertiesDocker();
      renderObjectsDocker();
      renderAlignDocker();
      updateStatusBar();
      updateSelectionQuickBar();
    });
    PPP.on('transforming', () => {
      syncTransformInputsInPlace();
      updateStatusBar();
      updateSelectionQuickBar();
    });
    PPP.on('dragStart', () => {
      isDragging = true;
      document.getElementById('selection-quickbar')?.classList.remove('visible');
    });
    PPP.on('dragEnd', () => {
      isDragging = false;
      updateSelectionQuickBar();
    });
    PPP.on('objectsChanged', () => {
      renderObjectsDocker();
      updateWelcomeVisibility();
    });
    PPP.on('pagesChanged', () => {
      renderPageTabs();
      updateWelcomeVisibility();
    });
    PPP.on('docChanged', () => { renderPropertyBar(); renderPropertiesDocker(); renderPageTabs(); updateWelcomeVisibility(); });
    PPP.on('fontsLoaded', () => { renderPropertyBar(); renderPropertiesDocker(); });
    PPP.on('defaultsChanged', () => updateStatusBar());
    PPP.on('nodesChanged', () => renderPropertyBar());
    PPP.on('panChanged', () => updateSelectionQuickBar());
    PPP.on('zoomChanged', (z) => {
      const el = document.getElementById('st-zoom');
      if (el) el.textContent = `${Math.round(z * 100)}%`;
      updateSelectionQuickBar();
    });
    PPP.on('coordsChanged', (pt) => {
      const el = document.getElementById('st-coords');
      if (el) el.textContent = `X: ${U.formatVal(pt.x, PPP.state.unit)} ${PPP.state.unit}   Y: ${U.formatVal(pt.y, PPP.state.unit)} ${PPP.state.unit}`;
    });
    PPP.on('viewOptionsChanged', () => {
      buildStandardToolbar();
      syncViewSegmented();
    });

    if (window.pppAPI?.onOpenFilePayload) {
      window.pppAPI.onOpenFilePayload(async (payload) => {
        if (!payload) return;
        if (payload.error) {
          await showAlert('Cannot Open File', payload.error);
          return;
        }
        try {
          await handleOpenedPayload(payload, { mode: 'open' });
        } catch (err) {
          await showAlert('Cannot Open File', `Could not load "${payload.name || 'file'}": ${err.message}`);
        }
      });
    }

    if (window.pppAPI?.consumePendingFile) {
      window.pppAPI.consumePendingFile().then(async (payload) => {
        if (!payload) return;
        if (payload.error) {
          await showAlert('Cannot Open File', payload.error);
          return;
        }
        try {
          await handleOpenedPayload(payload, { mode: 'open' });
        } catch (err) {
          await showAlert('Cannot Open File', `Could not load "${payload.name || 'file'}": ${err.message}`);
        }
      }).catch(() => {});
    }
  }

  function bindWindowChrome() {
    document.getElementById('win-close')?.addEventListener('click', () => window.pppAPI?.closeWindow?.());
    document.getElementById('win-min')?.addEventListener('click', () => window.pppAPI?.minimizeWindow?.());
    document.getElementById('win-max')?.addEventListener('click', () => window.pppAPI?.toggleMaximizeWindow?.());

    document.getElementById('mac-header')?.addEventListener('dblclick', (e) => {
      if (e.target.closest('button, input, .menu-item, #win-controls, .segmented-pill')) return;
      window.pppAPI?.toggleMaximizeWindow?.();
    });

    document.getElementById('btn-toggle-sidebar')?.addEventListener('click', () => {
      document.getElementById('mac-sidebar')?.classList.toggle('collapsed');
      setTimeout(() => PPP.resizeCanvas(), 260);
    });

    document.querySelectorAll('#view-segmented [data-viewmode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        PPP.applyViewMode(btn.dataset.viewmode);
        syncViewSegmented();
      });
    });

    if (window.pppAPI?.isWindowMaximized) {
      window.pppAPI.isWindowMaximized().then((isMax) => {
        document.body.classList.toggle('window-maximized', !!isMax);
      });
    }
    if (window.pppAPI?.onMaximizedChanged) {
      window.pppAPI.onMaximizedChanged((isMax) => {
        document.body.classList.toggle('window-maximized', !!isMax);
        syncHeaderResponsive();
        setTimeout(() => { syncHeaderResponsive(); PPP.resizeCanvas(); }, 260);
      });
    }

    const hdrEl = document.getElementById('mac-header');
    if (hdrEl && typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => syncHeaderResponsive());
      ro.observe(hdrEl);
    }
    window.addEventListener('resize', syncHeaderResponsive);
    syncHeaderResponsive();
  }

  let isSyncingHeader = false;

  function syncHeaderResponsive() {
    if (isSyncingHeader) return;
    const hdr = document.getElementById('mac-header');
    if (!hdr) return;
    isSyncingHeader = true;
    try {
      const prevHeight = hdr.offsetHeight;
      const stages = [
        'hdr-no-brand-text',
        'hdr-compact-tb',
        'hdr-no-doc-pill',
        'hdr-no-center',
        'hdr-compact-search',
        'hdr-compact-menus',
        'hdr-wrap'
      ];
      stages.forEach((cls) => hdr.classList.remove(cls));

      const fits = () => {
        if (hdr.scrollWidth > hdr.clientWidth + 1) return false;
        const leftEl = hdr.querySelector('.header-left');
        const menuEl = document.getElementById('menubar');
        const centerEl = hdr.querySelector('.header-center');
        const rightEl = hdr.querySelector('.header-right');
        if (leftEl && leftEl.scrollWidth > leftEl.clientWidth + 1) return false;
        const left = leftEl?.getBoundingClientRect();
        const menu = menuEl?.getBoundingClientRect();
        const right = rightEl?.getBoundingClientRect();
        const leftRight = Math.max(left?.right || 0, menu?.right || 0);
        if (left && left.height > 36) return false;
        if (right && leftRight > right.left - 6) return false;
        if (centerEl && getComputedStyle(centerEl).display !== 'none') {
          const cr = centerEl.getBoundingClientRect();
          if (leftRight > cr.left - 6) return false;
          if (right && cr.right > right.left - 6) return false;
        }
        return true;
      };

      for (const cls of stages) {
        if (fits()) break;
        hdr.classList.add(cls);
      }

      if (hdr.offsetHeight !== prevHeight) {
        PPP.resizeCanvas();
      }
    } finally {
      isSyncingHeader = false;
    }
  }

  function syncViewSegmented() {
    const mode = PPP.state.viewMode === 'wireframe' ? 'wireframe' : 'enhanced';
    document.querySelectorAll('#view-segmented [data-viewmode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.viewmode === mode);
    });
  }

  function bindSearchCommandBar() {
    const input = document.getElementById('mac-search-input');
    const resultsEl = document.getElementById('mac-search-results');
    if (!input || !resultsEl) return;

    const COMMAND_INDEX = [
      { label: 'Pick Tool', cat: 'Tool', run: () => PPPTools.setTool('pick') },
      { label: 'Shape / Node Editing Tool (F10)', cat: 'Tool', run: () => PPPTools.setTool('shape') },
      { label: 'Freehand Tool (F5)', cat: 'Tool', run: () => PPPTools.setTool('freehand') },
      { label: 'Bezier Curve Tool (Shift+F5)', cat: 'Tool', run: () => PPPTools.setTool('bezier') },
      { label: 'Pen Tool', cat: 'Tool', run: () => PPPTools.setTool('pen') },
      { label: 'Rectangle Tool (F6)', cat: 'Tool', run: () => PPPTools.setTool('rectangle') },
      { label: 'Ellipse / Circle Tool (F7)', cat: 'Tool', run: () => PPPTools.setTool('ellipse') },
      { label: 'Polygon Tool (Y)', cat: 'Tool', run: () => PPPTools.setTool('polygon') },
      { label: 'Star Tool', cat: 'Tool', run: () => PPPTools.setTool('star') },
      { label: 'Common Shapes (Heart, Arrow, Badge)', cat: 'Tool', run: () => PPPTools.setTool('commonShape') },
      { label: 'Text Tool (F8)', cat: 'Tool', run: () => PPPTools.setTool('text') },
      { label: 'Import Font Files (.ttf / .otf / .woff)', cat: 'Text', run: () => runCommand('importFonts') },
      { label: 'Interactive Fill / Gradient (G)', cat: 'Tool', run: () => PPPTools.setTool('interactiveFill') },
      { label: 'Smart Fill Bucket', cat: 'Tool', run: () => PPPTools.setTool('smartFill') },
      { label: 'Knife Tool (C)', cat: 'Tool', run: () => PPPTools.setTool('knife') },
      { label: 'Crop Tool', cat: 'Tool', run: () => PPPTools.setTool('crop') },
      { label: 'Eraser Tool (X)', cat: 'Tool', run: () => PPPTools.setTool('eraser') },
      { label: 'New Document (Ctrl+N)', cat: 'File', run: () => runCommand('new') },
      { label: 'Open File / SVG / Image (Ctrl+O)', cat: 'File', run: () => runCommand('open') },
      { label: 'Save Document (Ctrl+S)', cat: 'File', run: () => runCommand('save') },
      { label: 'Import Artwork (Ctrl+I)', cat: 'File', run: () => runCommand('import') },
      { label: 'Export PNG / JPG / SVG / PDF (Ctrl+E)', cat: 'File', run: () => runCommand('export') },
      { label: 'Publish to PDF', cat: 'File', run: () => runCommand('exportPDF') },
      { label: 'Weld Shapes', cat: 'Shaping', run: () => runCommand('weld') },
      { label: 'Trim Shapes', cat: 'Shaping', run: () => runCommand('trim') },
      { label: 'Intersect Shapes', cat: 'Shaping', run: () => runCommand('intersect') },
      { label: 'Simplify Shapes', cat: 'Shaping', run: () => runCommand('simplify') },
      { label: 'Convert to Curves (Ctrl+Q)', cat: 'Object', run: () => runCommand('convertToCurves') },
      { label: 'Group Objects (Ctrl+G)', cat: 'Object', run: () => runCommand('group') },
      { label: 'Ungroup Objects (Ctrl+U)', cat: 'Object', run: () => runCommand('ungroup') },
      { label: 'Break Apart (Ctrl+Shift+K)', cat: 'Object', run: () => runCommand('breakApart') },
      { label: 'Center to Page (P)', cat: 'Align', run: () => runCommand('centerPage') },
      { label: 'Outline Pen Properties (F12)', cat: 'Style', run: () => runCommand('openOutline') },
      { label: 'Fountain Fill Editor (F11)', cat: 'Style', run: () => runCommand('openFountain') },
      { label: 'Contour Effect (Ctrl+F9)', cat: 'Effects', run: () => runCommand('toolContour') },
      { label: 'Drop Shadow', cat: 'Effects', run: () => runCommand('toolDropShadow') },
      { label: 'Blend Objects', cat: 'Effects', run: () => runCommand('toolBlend') },
      { label: 'Zoom to Page (Shift+F4)', cat: 'View', run: () => runCommand('zoomPage') },
      { label: 'Toggle macOS Dark / Light Theme', cat: 'Appearance', run: () => runCommand('toggleTheme') },
      { label: 'Load Sample Vector Poster', cat: 'Help', run: () => runCommand('loadSample') }
    ];

    let activeIdx = 0;
    let currentList = [];

    const renderList = (q) => {
      const term = (q || '').trim().toLowerCase();
      currentList = term
        ? COMMAND_INDEX.filter((c) => c.label.toLowerCase().includes(term) || c.cat.toLowerCase().includes(term)).slice(0, 10)
        : COMMAND_INDEX.slice(0, 8);
      activeIdx = 0;
      if (!currentList.length) {
        resultsEl.innerHTML = `<div style="padding:8px 10px;color:var(--text-muted);font-size:11.5px;">No matching tools or commands</div>`;
      } else {
        resultsEl.innerHTML = currentList.map((c, idx) => `
          <div class="search-res-item ${idx === 0 ? 'active' : ''}" data-sidx="${idx}">
            <span>${c.label}</span>
            <span class="search-res-cat">${c.cat}</span>
          </div>
        `).join('');
        resultsEl.querySelectorAll('[data-sidx]').forEach((el) => {
          el.addEventListener('mousedown', (e) => {
            e.preventDefault();
            const item = currentList[parseInt(el.dataset.sidx, 10)];
            resultsEl.classList.remove('open');
            input.value = '';
            input.blur();
            if (item) item.run();
          });
        });
      }
      resultsEl.classList.add('open');
    };

    input.addEventListener('focus', () => renderList(input.value));
    input.addEventListener('input', () => renderList(input.value));
    input.addEventListener('blur', () => setTimeout(() => resultsEl.classList.remove('open'), 130));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        resultsEl.classList.remove('open');
        input.blur();
      } else if (e.key === 'ArrowDown' && currentList.length) {
        e.preventDefault();
        activeIdx = (activeIdx + 1) % currentList.length;
        resultsEl.querySelectorAll('.search-res-item').forEach((el, i) => el.classList.toggle('active', i === activeIdx));
      } else if (e.key === 'ArrowUp' && currentList.length) {
        e.preventDefault();
        activeIdx = (activeIdx - 1 + currentList.length) % currentList.length;
        resultsEl.querySelectorAll('.search-res-item').forEach((el, i) => el.classList.toggle('active', i === activeIdx));
      } else if (e.key === 'Enter' && currentList[activeIdx]) {
        e.preventDefault();
        const chosen = currentList[activeIdx];
        resultsEl.classList.remove('open');
        input.value = '';
        input.blur();
        chosen.run();
      }
    });
  }

  function syncTransformInputsInPlace() {
    const sel = PPP.state.selectedItems;
    if (!sel.length) return;
    const b = PPP.getSelectionBounds();
    if (!b) return;
    const u = PPP.state.unit;
    const setV = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
    setV('pb-x', U.formatVal(b.x, u));
    setV('pb-y', U.formatVal(b.y, u));
    setV('pb-w', U.formatVal(b.width, u));
    setV('pb-h', U.formatVal(b.height, u));
    if (sel.length === 1) setV('pb-rot', Math.round(sel[0].rotation || 0));
    setV('al-x', Math.round(b.x));
    setV('al-y', Math.round(b.y));
    setV('al-w', Math.round(b.width));
    setV('al-h', Math.round(b.height));
    if (sel.length === 1) setV('al-rot', Math.round(sel[0].rotation || 0));
  }

  function bindWelcomeCard() {
    const card = document.getElementById('welcome-card');
    if (!card) return;
    document.getElementById('wc-close')?.addEventListener('click', () => {
      welcomeDismissed = true;
      card.classList.add('hidden');
    });
    card.querySelectorAll('[data-wc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.wc;
        welcomeDismissed = true;
        card.classList.add('hidden');
        if (act === 'sample') runCommand('loadSample');
        else if (act === 'rect') PPPTools.setTool('rectangle');
        else if (act === 'text') PPPTools.setTool('text');
        else if (act === 'open') runCommand('open');
      });
    });
    updateWelcomeVisibility();
  }

  function updateWelcomeVisibility() {
    const card = document.getElementById('welcome-card');
    if (!card) return;
    const hasItems = PPP.getArtItems().length > 0;
    card.classList.toggle('hidden', welcomeDismissed || hasItems);
  }

  function updateToolTipBanner(toolId) {
    const banner = document.getElementById('tool-tip-banner');
    if (!banner) return;
    const tips = {
      shape: 'Vector Edit Mode: Drag nodes/handles • Double-click edge to add node • Press Esc, Enter, or Done to return to normal',
      bezier: 'Bezier Tool: Click for sharp corners • Drag for smooth curves • Double-click or Enter to finish',
      pen: 'Pen Tool: Click/drag to place curve points • Click start point to close • Enter to finish',
      polyline: 'Polyline: Click points to draw segments • Double-click or Enter to finish',
      crop: 'Crop Tool: Drag a rectangle over what you want to keep, then press Enter or Double-click',
      knife: 'Knife Tool: Drag a straight cut line across any shape to slice it in two',
      text: 'Text Tool: Click anywhere and type • Ctrl+Enter or click outside to finish',
      interactiveFill: 'Interactive Fill: Drag across any object to create & adjust a Fountain gradient',
      smartFill: 'Smart Fill: Click inside any overlapping enclosed shape area to fill it',
      blend: 'Blend Tool: Drag from one object to another to morph between them'
    };
    if (tips[toolId]) {
      banner.textContent = tips[toolId];
      banner.classList.add('visible');
    } else {
      banner.classList.remove('visible');
    }
  }

  function updateSelectionQuickBar() {
    const qb = document.getElementById('selection-quickbar');
    if (!qb) return;
    const sel = PPP.state.selectedItems;
    if (!sel.length || isDragging || PPPTools.getActiveTool() === 'shape') {
      qb.classList.remove('visible');
      return;
    }
    const b = PPP.getSelectionBounds();
    const container = document.getElementById('canvas-container');
    if (!b || !container) { qb.classList.remove('visible'); return; }

    const topCenter = paper.view.projectToView(b.topCenter);
    const botCenter = paper.view.projectToView(b.bottomCenter);
    const first = sel[0];
    const fillHex = first.fillColor && !first.fillColor.gradient ? toHex(first.fillColor.toCSS(true)) : '#40c057';
    const strokeHex = first.strokeColor ? toHex(first.strokeColor.toCSS(true)) : '#000000';

    let html = `
      <input id="qb-fill" type="color" class="qb-swatch" value="${fillHex}" title="Quick Fill Color" />
      <input id="qb-stroke" type="color" class="qb-swatch" value="${strokeHex}" title="Quick Outline Color" style="border-width:2px;" />
      <span class="tb-sep"></span>
      <button class="qb-btn" data-qb="duplicate" title="Duplicate (Ctrl+D)">⧉ Dup</button>
      <button class="qb-btn" data-qb="toFront" title="Bring to Front">▲</button>
      <button class="qb-btn" data-qb="toBack" title="Send to Back">▼</button>
    `;
    if (sel.length >= 2) {
      html += `
        <button class="qb-btn" data-qb="weld" title="Weld Shapes Together">Weld</button>
        <button class="qb-btn" data-qb="group" title="Group (Ctrl+G)">Group</button>
      `;
    } else if (first instanceof paper.Shape || first instanceof paper.PointText) {
      html += `<button class="qb-btn" data-qb="convertToCurves" title="Convert to Editable Curves (Ctrl+Q)">Curves</button>`;
    }
    html += `<button class="qb-btn danger" data-qb="delete" title="Delete (Del)">✕</button>`;

    qb.innerHTML = html;
    qb.classList.add('visible');

    const qbW = qb.offsetWidth || 240;
    const qbH = qb.offsetHeight || 32;
    let left = Math.max(8, Math.min(container.clientWidth - qbW - 8, topCenter.x - qbW / 2));
    let top = topCenter.y - qbH - 14;
    if (top < 8) top = Math.min(container.clientHeight - qbH - 8, botCenter.y + 14);
    qb.style.left = `${left}px`;
    qb.style.top = `${top}px`;

    document.getElementById('qb-fill')?.addEventListener('input', (e) => PPP.applyFillColor(e.target.value));
    document.getElementById('qb-stroke')?.addEventListener('input', (e) => PPP.applyStrokeColor(e.target.value));
    qb.querySelectorAll('[data-qb]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        runCommand(btn.dataset.qb);
      });
    });
  }

  function refreshAll() {
    renderPropertyBar();
    renderPageTabs();
    renderObjectsDocker();
    renderPropertiesDocker();
    renderAlignDocker();
    renderEffectsDocker();
    updateStatusBar();
  }

  // ==================== MENUS ====================
  function buildMenus() {
    const items = document.querySelectorAll('#menubar .menu-item');
    items.forEach((mi) => {
      mi.addEventListener('click', (e) => {
        e.stopPropagation();
        const wasOpen = mi.classList.contains('open');
        closeAllPopups();
        if (!wasOpen) mi.classList.add('open');
      });
    });

    document.querySelectorAll('.menu-action').forEach((act) => {
      act.addEventListener('click', (e) => {
        e.stopPropagation();
        closeAllPopups();
        runCommand(act.dataset.cmd);
      });
    });

    document.addEventListener('click', () => closeAllPopups());
  }

  let activeFontPickerCleanup = null;

  function closeAllPopups() {
    document.querySelectorAll('#menubar .menu-item.open').forEach((m) => m.classList.remove('open'));
    document.getElementById('flyout-menu')?.classList.remove('open');
    document.getElementById('canvas-context-menu')?.classList.remove('open');
    const fp = document.getElementById('font-picker-popover');
    if (fp?.classList.contains('open')) {
      fp.classList.remove('open');
      if (typeof activeFontPickerCleanup === 'function') {
        const cleanup = activeFontPickerCleanup;
        activeFontPickerCleanup = null;
        cleanup();
      }
    }
    document.querySelectorAll('.tb-popover.open').forEach((p) => p.classList.remove('open'));
  }

  // ==================== HEADER QUICK ACTIONS ====================
  function buildStandardToolbar() {
    const tb = document.getElementById('standard-toolbar');
    if (!tb) return;
    const s = PPP.state;
    const svg = {
      undo: `<svg viewBox="0 0 24 24"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>`,
      redo: `<svg viewBox="0 0 24 24"><path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"/></svg>`,
      import: `<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
      export: `<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
      save: `<svg viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>`,
      theme: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`
    };

    tb.innerHTML = `
      <button class="tb-btn" data-cmd="undo" title="Undo (Ctrl+Z)">${svg.undo}</button>
      <button class="tb-btn" data-cmd="redo" title="Redo (Ctrl+Shift+Z)">${svg.redo}</button>
      <span class="tb-sep"></span>
      <button class="tb-btn" data-cmd="save" title="Save (Ctrl+S)">${svg.save}</button>
      <button class="tb-btn" data-cmd="import" title="Import SVG or Image (Ctrl+I)">${svg.import}</button>
      <button class="tb-btn" data-cmd="export" title="Export PNG/JPG/SVG/PDF (Ctrl+E)">${svg.export}<span>Export</span></button>
      <span class="tb-sep"></span>
      <button id="btn-pop-view" class="tb-btn" title="Rulers, Grid &amp; Guides">View ▾</button>
      <button id="btn-pop-snap" class="tb-btn ${(s.snapGrid || s.snapGuides || s.snapObjects || s.snapPage) ? 'active' : ''}" title="Snap Settings">Snap ▾</button>
      <button class="tb-btn" data-cmd="zoomPage" title="Zoom to Page (Shift+F4)">Fit</button>
      <button class="tb-btn" data-cmd="toggleTheme" title="Toggle macOS Dark / Light Mode">${svg.theme}</button>
      <div id="pop-view" class="tb-popover">
        <div class="tb-pop-item" data-cmd="toggleRulers"><span>Show Rulers</span><span>${s.showRulers ? '✓' : ''}</span></div>
        <div class="tb-pop-item" data-cmd="toggleGrid"><span>Show Grid</span><span>${s.showGrid ? '✓' : ''}</span></div>
        <div class="tb-pop-item" data-cmd="toggleGuides"><span>Show Guidelines</span><span>${s.showGuides ? '✓' : ''}</span></div>
        <div class="menu-sep"></div>
        <div class="tb-pop-item" data-cmd="loadSample"><span>Load Sample Poster</span><span>✨</span></div>
      </div>
      <div id="pop-snap" class="tb-popover">
        <div class="tb-pop-item" data-cmd="snapObjects"><span>Snap to Objects</span><span>${s.snapObjects ? '✓' : ''}</span></div>
        <div class="tb-pop-item" data-cmd="snapPage"><span>Snap to Page</span><span>${s.snapPage ? '✓' : ''}</span></div>
        <div class="tb-pop-item" data-cmd="snapGuides"><span>Snap to Guidelines</span><span>${s.snapGuides ? '✓' : ''}</span></div>
        <div class="tb-pop-item" data-cmd="snapGrid"><span>Snap to Grid</span><span>${s.snapGrid ? '✓' : ''}</span></div>
      </div>
    `;

    tb.querySelectorAll('[data-cmd]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        closeAllPopups();
        runCommand(b.dataset.cmd);
      });
    });

    syncHeaderResponsive();

    const wirePopover = (btnId, popId) => {
      const btn = document.getElementById(btnId);
      const pop = document.getElementById(popId);
      if (!btn || !pop) return;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const wasOpen = pop.classList.contains('open');
        closeAllPopups();
        if (!wasOpen) {
          const r = btn.getBoundingClientRect();
          pop.style.left = `${Math.min(r.left, window.innerWidth - 210)}px`;
          pop.style.top = `${r.bottom + 6}px`;
          pop.classList.add('open');
        }
      });
    };
    wirePopover('btn-pop-view', 'pop-view');
    wirePopover('btn-pop-snap', 'pop-snap');
  }

  // ==================== FULL-HEIGHT MACOS SIDEBAR TOOLBOX ====================
  const SIDEBAR_GROUPS = [
    { title: 'Selection & Edit', slots: [0, 1, 2, 3] },
    { title: 'Draw & Curves', slots: [4] },
    { title: 'Shapes & Type', slots: [5, 6, 7, 8, 9] },
    { title: 'Fills & Effects', slots: [12, 11, 10, 13] }
  ];

  function buildToolbox() {
    const box = document.getElementById('toolbox');
    box.innerHTML = '';

    SIDEBAR_GROUPS.forEach((grp) => {
      const grpEl = document.createElement('div');
      grpEl.className = 'sb-group';
      grpEl.innerHTML = `<div class="sb-group-title">${grp.title}</div>`;

      grp.slots.forEach((idx) => {
        const slot = TOOL_SLOTS[idx];
        if (!slot) return;
        const activeItem = slot.items.find((i) => i.id === slot.active) || slot.items[0];
        const row = document.createElement('button');
        row.className = 'sb-tool-row';
        row.dataset.slotIndex = idx;
        row.title = `${activeItem.label}${activeItem.sc ? ` (${activeItem.sc})` : ''}`;
        row.innerHTML = `
          ${ICONS[slot.active] || ICONS.pick}
          <span class="sb-tool-label">${activeItem.label.replace(' Tool', '')}</span>
          ${activeItem.sc ? `<span class="sb-tool-sc">${activeItem.sc}</span>` : ''}
        `;

        row.addEventListener('click', (e) => {
          e.stopPropagation();
          if (slot.actionOnly) {
            openOutlineModal();
            return;
          }
          PPPTools.setTool(slot.active);
        });

        if (slot.items.length > 1) {
          const moreBtn = document.createElement('span');
          moreBtn.className = 'sb-more-btn';
          moreBtn.textContent = '▾';
          moreBtn.title = 'Switch sub-tool';
          moreBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openFlyout(slot, row);
          });
          row.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            openFlyout(slot, row);
          });
          row.appendChild(moreBtn);
        }

        grpEl.appendChild(row);
      });

      box.appendChild(grpEl);
    });

    syncToolboxActive();
  }

  function openFlyout(slot, anchorBtn) {
    const fm = document.getElementById('flyout-menu');
    const r = anchorBtn.getBoundingClientRect();
    fm.style.left = `${r.right + 8}px`;
    fm.style.top = `${Math.min(r.top, window.innerHeight - 240)}px`;
    fm.innerHTML = slot.items.map((it) => `
      <div class="flyout-item ${PPPTools.getActiveTool() === it.id ? 'active' : ''}" data-tool="${it.id}">
        ${ICONS[it.id] || ''}
        <span>${it.label}</span>
        <span class="sc">${it.sc || ''}</span>
      </div>
    `).join('');
    fm.classList.add('open');

    fm.querySelectorAll('.flyout-item').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        slot.active = el.dataset.tool;
        buildToolbox();
        PPPTools.setTool(el.dataset.tool);
        fm.classList.remove('open');
      });
    });
  }

  function syncToolboxActive() {
    const cur = PPPTools.getActiveTool();
    TOOL_SLOTS.forEach((slot) => {
      if (slot.items.some((i) => i.id === cur)) slot.active = cur;
    });
    document.querySelectorAll('#toolbox .sb-tool-row').forEach((row) => {
      const idx = parseInt(row.dataset.slotIndex, 10);
      const slot = TOOL_SLOTS[idx];
      const activeItem = slot.items.find((i) => i.id === slot.active) || slot.items[0];
      const lbl = row.querySelector('.sb-tool-label');
      if (lbl) lbl.textContent = activeItem.label.replace(' Tool', '');
      const scEl = row.querySelector('.sb-tool-sc');
      if (scEl) scEl.textContent = activeItem.sc || '';
      const firstSvg = row.querySelector('svg');
      if (firstSvg) {
        const tmp = document.createElement('div');
        tmp.innerHTML = ICONS[slot.active] || ICONS.pick;
        if (tmp.firstChild) firstSvg.replaceWith(tmp.firstChild);
      }
      row.title = `${activeItem.label}${activeItem.sc ? ` (${activeItem.sc})` : ''}`;
      row.classList.toggle('active', !slot.actionOnly && slot.active === cur);
    });
  }

  // ==================== DYNAMIC PROPERTY BAR ====================
  function renderPropertyBar() {
    const bar = document.getElementById('property-bar');
    if (!bar) return;
    const tool = PPPTools.getActiveTool();
    const sel = PPP.state.selectedItems;
    const unit = PPP.state.unit;
    const d = PPP.state.toolDefaults;

    // 1. Shape Tool (F10) Vector Node Editing Controls
    if (tool === 'shape') {
      const nodes = PPPTools.getSelectedNodes();
      bar.innerHTML = `
        <button id="pb-shape-done" class="tb-btn active" title="Convert back to normal Move mode (Esc / Enter)">✓ Done</button>
        <span class="tb-sep"></span>
        <div class="prop-group"><span class="prop-label">Vector Edit — ${nodes.length} node(s)</span></div>
        <span class="tb-sep"></span>
        <button class="tb-btn" data-node="addNode">+ Add Node</button>
        <button class="tb-btn" data-node="deleteNode">- Delete Node</button>
        <span class="tb-sep"></span>
        <button class="tb-btn" data-node="toLine">To Line</button>
        <button class="tb-btn" data-node="toCurve">To Curve</button>
        <span class="tb-sep"></span>
        <button class="tb-btn" data-node="cusp">Cusp</button>
        <button class="tb-btn" data-node="smooth">Smooth</button>
        <button class="tb-btn" data-node="symmetric">Symmetric</button>
        <span class="tb-sep"></span>
        <button class="tb-btn" data-node="close">Open / Close Path</button>
        <button class="tb-btn" data-node="reverse">Reverse</button>
      `;
      document.getElementById('pb-shape-done')?.addEventListener('click', () => PPPTools.setTool('pick'));
      bar.querySelectorAll('[data-node]').forEach((b) => {
        b.addEventListener('click', () => PPPTools.nodeAction(b.dataset.node));
      });
      return;
    }

    // 2. Drawing Tools Context Controls (when active tool is a shape generator or text)
    if (['polygon', 'star', 'spiral', 'commonShape'].includes(tool) && !sel.length) {
      let html = '';
      if (tool === 'polygon') {
        html = `<div class="prop-group"><span class="prop-label">Polygon Sides:</span><input id="pb-sides" type="number" min="3" max="40" class="prop-input prop-num-sm" value="${d.polySides}"/></div>`;
      } else if (tool === 'star') {
        html = `
          <div class="prop-group"><span class="prop-label">Points:</span><input id="pb-star-pts" type="number" min="3" max="40" class="prop-input prop-num-sm" value="${d.starPoints}"/></div>
          <div class="prop-group"><span class="prop-label">Sharpness:</span><input id="pb-star-sharp" type="number" step="0.05" min="0.1" max="0.9" class="prop-input prop-num-sm" value="${d.starSharpness}"/></div>
        `;
      } else if (tool === 'spiral') {
        html = `<div class="prop-group"><span class="prop-label">Revolutions:</span><input id="pb-spiral" type="number" min="1" max="20" class="prop-input prop-num-sm" value="${d.spiralRevs}"/></div>`;
      } else if (tool === 'commonShape') {
        html = `
          <div class="prop-group"><span class="prop-label">Shape:</span>
            <select id="pb-common" class="prop-select">
              <option value="heart" ${d.commonShape === 'heart' ? 'selected' : ''}>Heart</option>
              <option value="arrow" ${d.commonShape === 'arrow' ? 'selected' : ''}>Block Arrow</option>
              <option value="cross" ${d.commonShape === 'cross' ? 'selected' : ''}>Cross</option>
              <option value="speech" ${d.commonShape === 'speech' ? 'selected' : ''}>Speech Callout</option>
              <option value="badge" ${d.commonShape === 'badge' ? 'selected' : ''}>Starburst Badge</option>
              <option value="diamond" ${d.commonShape === 'diamond' ? 'selected' : ''}>Diamond</option>
            </select>
          </div>`;
      }
      bar.innerHTML = html;
      document.getElementById('pb-sides')?.addEventListener('change', (e) => { d.polySides = parseInt(e.target.value, 10) || 5; });
      document.getElementById('pb-star-pts')?.addEventListener('change', (e) => { d.starPoints = parseInt(e.target.value, 10) || 5; });
      document.getElementById('pb-star-sharp')?.addEventListener('change', (e) => { d.starSharpness = parseFloat(e.target.value) || 0.45; });
      document.getElementById('pb-spiral')?.addEventListener('change', (e) => { d.spiralRevs = parseInt(e.target.value, 10) || 4; });
      document.getElementById('pb-common')?.addEventListener('change', (e) => { d.commonShape = e.target.value; });
      return;
    }

    if (tool === 'crop') {
      bar.innerHTML = `
        <div class="prop-group"><span class="prop-label">Crop Tool: Drag area then click Apply</span></div>
        <button id="pb-apply-crop" class="tb-btn active">✓ Apply Crop (Enter)</button>
      `;
      document.getElementById('pb-apply-crop')?.addEventListener('click', () => PPPTools.executeCrop());
      return;
    }

    // 3. No selection -> Page Properties Bar
    if (!sel.length) {
      const pg = PPP.currentPage();
      if (!pg) return;
      if (tool === 'text') {
        const curAlign = d.textAlign || 'left';
        bar.innerHTML = `
          <div class="prop-group"><span class="prop-label">Font:</span>
            <button id="pb-font-btn" class="fp-trigger-btn" title="Browse 380+ Designer, Hindi/Marathi &amp; System Fonts">
              <span class="fp-trigger-name" style="font-family:'${escapeAttr(d.fontFamily)}'">${escapeHtml(d.fontFamily)}</span>
              <span class="fp-trigger-caret">▾</span>
            </button>
          </div>
          <div class="prop-group"><span class="prop-label">Size:</span><input id="pb-fsize" type="number" min="6" max="400" class="prop-input prop-num-sm" value="${d.fontSize}"/></div>
          <button id="pb-fbold" class="tb-btn ${d.fontBold ? 'active' : ''}" title="Bold"><b>B</b></button>
          <button id="pb-fitalic" class="tb-btn ${d.fontItalic ? 'active' : ''}" title="Italic"><i>I</i></button>
          <span class="tb-sep"></span>
          <button class="tb-btn ${curAlign === 'left' ? 'active' : ''}" data-def-align="left" title="Align Left">⫷</button>
          <button class="tb-btn ${curAlign === 'center' ? 'active' : ''}" data-def-align="center" title="Align Center">☰</button>
          <button class="tb-btn ${curAlign === 'right' ? 'active' : ''}" data-def-align="right" title="Align Right">⫸</button>
          <button id="pb-impfont" class="tb-btn" title="Import .ttf / .otf / .woff font files">+ Font</button>
        `;
        bindDefaultFontPicker(document.getElementById('pb-font-btn'));
        document.getElementById('pb-fsize')?.addEventListener('change', (e) => { d.fontSize = parseFloat(e.target.value) || 24; });
        document.getElementById('pb-fbold')?.addEventListener('click', () => { d.fontBold = !d.fontBold; renderPropertyBar(); renderPropertiesDocker(); });
        document.getElementById('pb-fitalic')?.addEventListener('click', () => { d.fontItalic = !d.fontItalic; renderPropertyBar(); renderPropertiesDocker(); });
        bar.querySelectorAll('[data-def-align]').forEach((b) => {
          b.addEventListener('click', () => { d.textAlign = b.dataset.defAlign; renderPropertyBar(); renderPropertiesDocker(); });
        });
        document.getElementById('pb-impfont')?.addEventListener('click', () => importFontsFlow());
        return;
      }

      bar.innerHTML = `
        <div class="prop-group"><span class="prop-label">Page:</span>
          <select id="pb-preset" class="prop-select">
            <option value="">Custom</option>
            ${Object.entries(U.PAGE_PRESETS).map(([k, p]) => `<option value="${k}">${p.label}</option>`).join('')}
          </select>
        </div>
        <div class="prop-group"><span class="prop-label">W:</span><input id="pb-pw" type="number" step="0.1" class="prop-input prop-num" value="${U.formatVal(pg.widthPx, unit)}"/></div>
        <div class="prop-group"><span class="prop-label">H:</span><input id="pb-ph" type="number" step="0.1" class="prop-input prop-num" value="${U.formatVal(pg.heightPx, unit)}"/></div>
        <button class="tb-btn" data-cmd="switchOrientation" title="Portrait / Landscape">⇄ Orient</button>
        <span class="tb-sep"></span>
        <div class="prop-group"><span class="prop-label">Units:</span>
          <select id="pb-unit" class="prop-select">
            ${['mm', 'cm', 'in', 'pt', 'px'].map((u) => `<option value="${u}" ${u === unit ? 'selected' : ''}>${u}</option>`).join('')}
          </select>
        </div>
      `;
      document.getElementById('pb-preset')?.addEventListener('change', (e) => {
        const p = U.PAGE_PRESETS[e.target.value];
        if (p) PPP.setPageSize(U.toPx(p.w, p.unit), U.toPx(p.h, p.unit), p.unit);
      });
      const applyDim = () => {
        const w = parseFloat(document.getElementById('pb-pw').value);
        const h = parseFloat(document.getElementById('pb-ph').value);
        if (w > 0 && h > 0) PPP.setPageSize(U.toPx(w, PPP.state.unit), U.toPx(h, PPP.state.unit), PPP.state.unit);
      };
      document.getElementById('pb-pw')?.addEventListener('change', applyDim);
      document.getElementById('pb-ph')?.addEventListener('change', applyDim);
      document.getElementById('pb-unit')?.addEventListener('change', (e) => {
        PPP.state.unit = e.target.value;
        document.getElementById('ruler-corner').textContent = PPP.state.unit;
        PPP.drawRulers();
        renderPropertyBar();
        renderPageTabs();
      });
      bar.querySelector('[data-cmd="switchOrientation"]')?.addEventListener('click', () => runCommand('switchOrientation'));
      return;
    }

    // 4. Selection Properties + Shaping Bar
    const b = PPP.getSelectionBounds();
    const first = sel[0];
    const isSingle = sel.length === 1;
    const isText = isSingle && first instanceof paper.PointText;
    const isLockedRatio = sel.some((it) => !!it.data?.lockRatio);
    const isRect = isSingle && first instanceof paper.Shape && first.type === 'rectangle';

    let html = `
      <div class="prop-group"><span class="prop-label">X:</span><input id="pb-x" type="number" step="0.5" class="prop-input prop-num" value="${U.formatVal(b.x, unit)}"/></div>
      <div class="prop-group"><span class="prop-label">Y:</span><input id="pb-y" type="number" step="0.5" class="prop-input prop-num" value="${U.formatVal(b.y, unit)}"/></div>
      <div class="prop-group"><span class="prop-label">W:</span><input id="pb-w" type="number" step="0.5" class="prop-input prop-num" value="${U.formatVal(b.width, unit)}"/></div>
      <button id="pb-lock-ratio" class="tb-btn ${isLockedRatio ? 'active' : ''}" title="Keep Aspect Ratio (or hold Shift + Drag)">${isLockedRatio ? '🔒' : '🔓'}</button>
      <div class="prop-group"><span class="prop-label">H:</span><input id="pb-h" type="number" step="0.5" class="prop-input prop-num" value="${U.formatVal(b.height, unit)}"/></div>
      <div class="prop-group"><span class="prop-label">∠:</span><input id="pb-rot" type="number" step="1" class="prop-input prop-num-sm" value="${isSingle ? Math.round(first.rotation || 0) : 0}"/>°</div>
      <button class="tb-btn" data-act="mirrorH" title="Mirror Horizontally">⇆</button>
      <button class="tb-btn" data-act="mirrorV" title="Mirror Vertically">⇅</button>
      <span class="tb-sep"></span>
      <button class="tb-btn" data-cmd="toFront" title="To Front (Shift+PgUp)">Front</button>
      <button class="tb-btn" data-cmd="toBack" title="To Back (Shift+PgDn)">Back</button>
    `;

    if (isRect) {
      const rVal = first.radius ? first.radius.width : 0;
      html += `<span class="tb-sep"></span><div class="prop-group"><span class="prop-label">Corner R:</span><input id="pb-rad" type="number" min="0" step="1" class="prop-input prop-num-sm" value="${Math.round(rVal)}"/></div>`;
    }

    if (isText) {
      const curAlign = first.justification || 'left';
      const isItal = !!first.data?.fontItalic;
      html += `
        <span class="tb-sep"></span>
        <button id="pb-tfont-btn" class="fp-trigger-btn" title="Choose Font Family (Designer / Hindi-Marathi / Imported)">
          <span class="fp-trigger-name" style="font-family:'${escapeAttr(first.fontFamily || 'Arial')}'">${escapeHtml(first.fontFamily || 'Arial')}</span>
          <span class="fp-trigger-caret">▾</span>
        </button>
        <input id="pb-tsize" type="number" min="6" max="400" class="prop-input prop-num-sm" value="${Math.round(first.fontSize || 24)}"/>
        <button id="pb-tbold" class="tb-btn ${first.fontWeight === 'bold' ? 'active' : ''}" title="Bold"><b>B</b></button>
        <button id="pb-titalic" class="tb-btn ${isItal ? 'active' : ''}" title="Italic"><i>I</i></button>
        <button class="tb-btn ${curAlign === 'left' ? 'active' : ''}" data-pb-talign="left" title="Align Text Left">⫷</button>
        <button class="tb-btn ${curAlign === 'center' ? 'active' : ''}" data-pb-talign="center" title="Align Text Center">☰</button>
        <button class="tb-btn ${curAlign === 'right' ? 'active' : ''}" data-pb-talign="right" title="Align Text Right">⫸</button>
        <button id="pb-thug" class="tb-btn" title="Fit Text Container to Text">Fit Box</button>
      `;
    }

    if (sel.length >= 2) {
      html += `
        <span class="tb-sep"></span>
        <button class="tb-btn" data-shape="weld" title="Weld (Unite)">Weld</button>
        <button class="tb-btn" data-shape="trim" title="Trim">Trim</button>
        <button class="tb-btn" data-shape="intersect" title="Intersect">Intersect</button>
        <button class="tb-btn" data-shape="simplify" title="Simplify">Simplify</button>
        <button class="tb-btn" data-shape="frontMinusBack" title="Front Minus Back">F-B</button>
        <button class="tb-btn" data-shape="backMinusFront" title="Back Minus Front">B-F</button>
        <button class="tb-btn" data-shape="boundary" title="Create Boundary">Boundary</button>
        <span class="tb-sep"></span>
        <button class="tb-btn" data-cmd="group" title="Group (Ctrl+G)">Group</button>
      `;
    } else if (isSingle && first instanceof paper.Group) {
      html += `<span class="tb-sep"></span><button class="tb-btn" data-cmd="ungroup" title="Ungroup (Ctrl+U)">Ungroup</button>`;
    }

    html += `
      <span class="tb-sep"></span>
      <button class="tb-btn" data-cmd="convertToCurves" title="Convert to Curves (Ctrl+Q)">To Curves</button>
      <button class="tb-btn" data-cmd="centerPage" title="Center to Page (P)">Center (P)</button>
    `;

    bar.innerHTML = html;

    // Bind geometry inputs with validation
    const applyPosSize = (changedId) => {
      const rawX = parseFloat(document.getElementById('pb-x').value);
      const rawY = parseFloat(document.getElementById('pb-y').value);
      const rawW = parseFloat(document.getElementById('pb-w').value);
      const rawH = parseFloat(document.getElementById('pb-h').value);
      if ([rawX, rawY, rawW, rawH].some((n) => Number.isNaN(n))) {
        PPP.toast('Please enter valid numeric dimensions');
        return renderPropertyBar();
      }
      if (rawW <= 0 || rawH <= 0) {
        PPP.toast('Width and Height must be greater than 0');
        return renderPropertyBar();
      }
      const nx = U.toPx(rawX, unit);
      const ny = U.toPx(rawY, unit);
      let nw = Math.min(50000, Math.max(1, U.toPx(rawW, unit)));
      let nh = Math.min(50000, Math.max(1, U.toPx(rawH, unit)));
      const curB = PPP.getSelectionBounds();
      let sx = nw / Math.max(0.5, curB.width);
      let sy = nh / Math.max(0.5, curB.height);
      if (isLockedRatio && !(isText && !first.data?.stretchText)) {
        if (changedId === 'pb-w') {
          sy = sx;
          nh = curB.height * sy;
          document.getElementById('pb-h').value = U.formatVal(nh, unit);
        } else if (changedId === 'pb-h') {
          sx = sy;
          nw = curB.width * sx;
          document.getElementById('pb-w').value = U.formatVal(nw, unit);
        }
      }
      sel.forEach((it) => {
        if (it instanceof paper.PointText && !it.data?.stretchText) {
          if (Math.abs(nw - curB.width) > 0.5 || Math.abs(nh - curB.height) > 0.5) {
            it.data.boxWidth = Math.max(24, Math.round(nw));
            it.data.boxHeight = Math.max(it.fontSize || 16, Math.round(nh));
            it.data.boxMode = 'fixed';
            PPP.refreshTextLayout?.(it);
          }
          const newB = it.bounds;
          it.position = it.position.add([nx - newB.x, ny - newB.y]);
          PPP.refreshTextLayout?.(it);
        } else {
          if (Math.abs(sx - 1) > 0.001 || Math.abs(sy - 1) > 0.001) it.scale(sx, sy, curB.topLeft);
          it.position = it.position.add([nx - curB.x, ny - curB.y]);
        }
      });
      PPP.renderOverlay();
      PPP.pushHistory();
      updateSelectionQuickBar();
    };
    ['pb-x', 'pb-y', 'pb-w', 'pb-h'].forEach((id) => document.getElementById(id)?.addEventListener('change', () => applyPosSize(id)));
    document.getElementById('pb-lock-ratio')?.addEventListener('click', () => {
      const next = !isLockedRatio;
      sel.forEach((it) => { it.data.lockRatio = next; });
      PPP.pushHistory();
      renderPropertyBar();
      renderPropertiesDocker();
      renderAlignDocker();
      PPP.toast(next ? 'Aspect Ratio Locked (uniform resize)' : 'Aspect Ratio Unlocked (hold Shift+Drag to lock)');
    });

    document.getElementById('pb-rot')?.addEventListener('change', (e) => {
      const targetAngle = parseFloat(e.target.value) || 0;
      if (isSingle) {
        first.rotate(targetAngle - (first.rotation || 0));
      } else {
        const c = PPP.getSelectionBounds().center;
        sel.forEach((it) => it.rotate(targetAngle, c));
      }
      PPP.renderOverlay();
      PPP.pushHistory();
    });

    document.getElementById('pb-rad')?.addEventListener('change', (e) => {
      const r = Math.max(0, parseFloat(e.target.value) || 0);
      first.radius = new paper.Size(r, r);
      PPP.pushHistory();
    });

    bindTextFontPicker(
      document.getElementById('pb-tfont-btn'),
      sel.filter((it) => it instanceof paper.PointText)
    );
    document.getElementById('pb-tsize')?.addEventListener('change', (e) => {
      first.fontSize = Math.max(4, parseFloat(e.target.value) || 24);
      PPP.renderOverlay();
      PPP.pushHistory();
    });
    document.getElementById('pb-tbold')?.addEventListener('click', () => {
      first.fontWeight = first.fontWeight === 'bold' ? 'normal' : 'bold';
      renderPropertyBar();
      renderPropertiesDocker();
      PPP.renderOverlay();
      PPP.pushHistory();
    });
    document.getElementById('pb-titalic')?.addEventListener('click', () => {
      first.data.fontItalic = !first.data.fontItalic;
      PPP.refreshTextLayout?.(first);
      renderPropertyBar();
      renderPropertiesDocker();
      if (window.paper?.view) window.paper.view.update();
      PPP.renderOverlay();
      PPP.pushHistory();
    });
    bar.querySelectorAll('[data-pb-talign]').forEach((b) => {
      b.addEventListener('click', () => {
        PPP.setTextJustification(first, b.dataset.pbTalign);
        renderPropertyBar();
        renderPropertiesDocker();
        PPP.renderOverlay();
        PPP.pushHistory();
      });
    });
    document.getElementById('pb-thug')?.addEventListener('click', () => {
      PPP.hugTextBox(first, 'both');
      PPP.pushHistory();
      PPP.emit('selectionChanged');
    });

    bar.querySelectorAll('[data-shape]').forEach((b) => b.addEventListener('click', () => PPPShaping.booleanOp(b.dataset.shape)));
    bar.querySelectorAll('[data-cmd]').forEach((b) => b.addEventListener('click', () => runCommand(b.dataset.cmd)));
    bar.querySelector('[data-act="mirrorH"]')?.addEventListener('click', () => PPPShaping.mirror('h'));
    bar.querySelector('[data-act="mirrorV"]')?.addEventListener('click', () => PPPShaping.mirror('v'));
  }

  function escapeHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function escapeAttr(s) {
    return String(s || '').replace(/['"\\]/g, '');
  }

  let activeFontCategory = 'All';

  async function importFontsFlow(filePaths = null) {
    if (!window.pppAPI?.importFonts) {
      return showAlert('Import Fonts Unavailable', 'Font import is only available in the desktop app.');
    }
    const res = (Array.isArray(filePaths) && filePaths.length)
      ? await window.pppAPI.importFontPaths(filePaths)
      : await window.pppAPI.importFonts();
    if (!res) return false;
    const imported = res.imported || [];
    if (!imported.length) {
      if (res.skipped?.length) PPP.toast(`Skipped unsupported files: ${res.skipped.join(', ')}`);
      return false;
    }

    for (const item of imported) {
      if (window.PPPFonts?.registerFontFaceFromBase64) {
        await window.PPPFonts.registerFontFaceFromBase64(item.family, item.dataBase64, item.ext);
      }
    }
    if (window.pppAPI?.listFonts) {
      PPP.state.systemFonts = await window.pppAPI.listFonts();
    }

    const primaryFamily = imported[0].family;
    PPP.state.toolDefaults.fontFamily = primaryFamily;
    const sel = PPP.state.selectedItems;
    if (sel.length === 1 && sel[0] instanceof paper.PointText) {
      sel[0].fontFamily = primaryFamily;
      if (window.paper?.view) window.paper.view.update();
      PPP.renderOverlay();
      PPP.pushHistory();
    }
    activeFontCategory = 'Imported';
    PPP.emit('fontsLoaded', PPP.state.systemFonts);
    renderPropertyBar();
    renderPropertiesDocker();
    PPP.toast(`Imported ${imported.length} font(s): ${imported.map((i) => i.family).slice(0, 3).join(', ')}`);
    return true;
  }

  function updateTriggerLabel(btn, fam) {
    const lbl = btn?.querySelector('.fp-trigger-name');
    if (!lbl) return;
    lbl.textContent = fam || 'Arial';
    lbl.style.fontFamily = `'${escapeAttr(fam || 'Arial')}',sans-serif`;
  }

  function bindDefaultFontPicker(btn) {
    btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const d = PPP.state.toolDefaults;
      const orig = d.fontFamily || 'Arial';
      const ed = document.getElementById('inline-text-editor');
      openFontPicker(
        e.currentTarget,
        orig,
        async (fam) => {
          d.fontFamily = fam;
          if (ed && ed.style.display !== 'none') ed.style.fontFamily = fam;
          renderPropertyBar();
          renderPropertiesDocker();
          if (window.PPPFonts?.ensureFontLoaded) {
            await window.PPPFonts.ensureFontLoaded(fam);
            if (ed && ed.style.display !== 'none' && d.fontFamily === fam) ed.style.fontFamily = fam;
            if (window.paper?.view) window.paper.view.update();
          }
        },
        (fam, isRevert) => {
          const next = isRevert ? orig : fam;
          d.fontFamily = next;
          if (ed && ed.style.display !== 'none') ed.style.fontFamily = next;
          updateTriggerLabel(btn, next);
        }
      );
    });
  }

  function bindTextFontPicker(btn, textItems) {
    if (!btn || !textItems.length) return;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const prevFonts = textItems.map((it) => ({ it, fontFamily: it.fontFamily || 'Arial' }));
      const orig = prevFonts[0].fontFamily;
      openFontPicker(
        e.currentTarget,
        orig,
        async (fam) => {
          textItems.forEach((it) => { it.fontFamily = fam; });
          PPP.state.toolDefaults.fontFamily = fam;
          if (window.paper?.view) window.paper.view.update();
          PPP.renderOverlay();
          PPP.pushHistory();
          renderPropertyBar();
          renderPropertiesDocker();
          if (window.PPPFonts?.ensureFontLoaded) {
            await window.PPPFonts.ensureFontLoaded(fam);
            if (window.paper?.view) window.paper.view.update();
            PPP.renderOverlay();
          }
          PPP.loadOpentypeFont?.(fam, textItems[0]?.fontWeight || 'normal').catch(() => {});
        },
        (fam, isRevert) => {
          if (isRevert) {
            prevFonts.forEach(({ it, fontFamily }) => { it.fontFamily = fontFamily; });
            updateTriggerLabel(btn, orig);
          } else {
            textItems.forEach((it) => { it.fontFamily = fam; });
            updateTriggerLabel(btn, fam);
          }
          if (window.paper?.view) window.paper.view.update();
          PPP.renderOverlay();
        }
      );
    });
  }

  function openFontPicker(anchorBtn, currentFamily, onSelectFont, onPreviewFont = null) {
    const pop = document.getElementById('font-picker-popover');
    if (!pop) return;
    closeAllPopups();

    const searchInput = document.getElementById('fp-search');
    const catsEl = document.getElementById('fp-cats');
    const listEl = document.getElementById('fp-list');
    const importBtn = document.getElementById('fp-import-btn');

    let committed = false;
    let hoveredFam = null;
    let previewSeq = 0;

    const revertPreview = () => {
      if (committed) return;
      hoveredFam = null;
      previewSeq++;
      onPreviewFont?.(currentFamily, true);
    };
    activeFontPickerCleanup = revertPreview;

    pop.onclick = (e) => e.stopPropagation();

    const r = anchorBtn.getBoundingClientRect();
    const popW = 360;
    const left = Math.max(10, Math.min(window.innerWidth - popW - 10, r.left));
    const spaceBelow = window.innerHeight - r.bottom - 14;
    pop.style.left = `${left}px`;
    if (spaceBelow >= 280) {
      pop.style.top = `${r.bottom + 6}px`;
      pop.style.bottom = 'auto';
    } else {
      pop.style.top = 'auto';
      pop.style.bottom = `${Math.max(10, window.innerHeight - r.top + 6)}px`;
    }

    const renderBody = () => {
      const catalog = window.PPPFonts
        ? window.PPPFonts.getMergedCatalog(PPP.state.systemFonts)
        : (PPP.state.systemFonts || []).map((f) => ({ family: f.family, category: 'Sans-Serif', tag: 'System', web: false }));
      const cats = window.PPPFonts?.CATEGORIES || ['All', 'Sans-Serif'];

      catsEl.innerHTML = cats.map((c) => {
        const count = c === 'All'
          ? catalog.length
          : c === 'Imported'
            ? catalog.filter((f) => f.imported).length
            : catalog.filter((f) => f.category === c).length;
        return `<button class="fp-cat-pill ${activeFontCategory === c ? 'active' : ''}" data-fcat="${c}">${c} (${count})</button>`;
      }).join('');

      catsEl.querySelectorAll('[data-fcat]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          activeFontCategory = btn.dataset.fcat;
          revertPreview();
          renderBody();
        });
      });

      const q = (searchInput.value || '').trim().toLowerCase();
      let filtered = catalog.filter((f) => {
        if (activeFontCategory === 'Imported' && !f.imported) return false;
        if (activeFontCategory !== 'All' && activeFontCategory !== 'Imported' && f.category !== activeFontCategory) return false;
        if (q && !f.family.toLowerCase().includes(q) && !(f.tag || '').toLowerCase().includes(q) && !f.category.toLowerCase().includes(q)) return false;
        return true;
      });

      if (!filtered.length) {
        listEl.innerHTML = `
          <div style="padding:18px 12px;text-align:center;color:var(--text-muted);font-size:11.5px;">
            ${activeFontCategory === 'Imported'
              ? 'No custom fonts imported yet.<br/>Click <b>+ Import</b> or drop .ttf/.otf/.woff files.'
              : 'No matching fonts found.'}
          </div>`;
        return;
      }

      if (window.PPPFonts?.preloadBatch) {
        window.PPPFonts.preloadBatch(filtered.slice(0, 28).map((f) => f.family));
      }

      const showGroups = activeFontCategory === 'All' && !q;
      let html = '';
      let lastGroup = '';
      const visibleList = filtered.slice(0, 450);
      visibleList.forEach((f) => {
        const grp = f.imported ? 'Imported' : f.category;
        if (showGroups && grp !== lastGroup) {
          lastGroup = grp;
          html += `<div class="fp-group-hdr">${escapeHtml(grp)}</div>`;
        }
        const isSel = (currentFamily || '').toLowerCase() === f.family.toLowerCase();
        const sampleHTML = f.devanagari
          ? `<span class="fp-item-sample" style="font-family:'${escapeAttr(f.family)}',sans-serif;">नमस्ते</span>`
          : '';
        html += `
          <div class="fp-item ${isSel ? 'active' : ''}" data-ffam="${escapeHtml(f.family)}">
            <span class="fp-item-name" style="font-family:'${escapeAttr(f.family)}',sans-serif;">${escapeHtml(f.family)}</span>
            <span class="fp-item-right">${sampleHTML}<span class="fp-item-tag">${escapeHtml(f.tag || f.category)}</span></span>
          </div>`;
      });
      listEl.innerHTML = html;

      listEl.querySelectorAll('[data-ffam]').forEach((row) => {
        row.addEventListener('mouseenter', async () => {
          const fam = row.dataset.ffam;
          hoveredFam = fam;
          const seq = ++previewSeq;
          onPreviewFont?.(fam, false);
          if (window.PPPFonts?.isWebFont?.(fam) && window.PPPFonts?.ensureFontLoaded) {
            await window.PPPFonts.ensureFontLoaded(fam);
            if (!committed && hoveredFam === fam && seq === previewSeq && pop.classList.contains('open')) {
              onPreviewFont?.(fam, false);
            }
          }
        });

        row.addEventListener('click', async (e) => {
          e.stopPropagation();
          const fam = row.dataset.ffam;
          committed = true;
          activeFontPickerCleanup = null;
          hoveredFam = null;
          previewSeq++;
          pop.classList.remove('open');
          await onSelectFont(fam);
        });
      });

      listEl.onmouseleave = () => {
        revertPreview();
      };

      let scrollTimer = null;
      listEl.onscroll = () => {
        if (scrollTimer) clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => {
          if (!window.PPPFonts?.preloadBatch) return;
          const rect = listEl.getBoundingClientRect();
          const fams = [];
          listEl.querySelectorAll('[data-ffam]').forEach((el) => {
            const r = el.getBoundingClientRect();
            if (r.bottom >= rect.top - 40 && r.top <= rect.bottom + 80) fams.push(el.dataset.ffam);
          });
          if (fams.length) window.PPPFonts.preloadBatch(fams);
        }, 120);
      };
    };

    searchInput.value = '';
    searchInput.oninput = () => {
      revertPreview();
      renderBody();
    };
    searchInput.onkeydown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeAllPopups();
      }
    };
    importBtn.onclick = async (e) => {
      e.stopPropagation();
      const did = await importFontsFlow();
      if (did) {
        committed = true;
        activeFontPickerCleanup = null;
        pop.classList.remove('open');
      }
    };

    renderBody();
    pop.classList.add('open');
    setTimeout(() => searchInput.focus(), 20);
  }

  // ==================== COLOR PALETTE STRIP ====================
  function buildPalette() {
    const container = document.getElementById('palette-swatches');
    const pal = window.PPPPalettes[paletteKey] || window.PPPPalettes.RGB;
    document.getElementById('palette-mode-btn').textContent = pal.label;

    let html = `
      <div class="pal-swatch" id="pal-custom-picker" style="background:conic-gradient(red,yellow,lime,aqua,blue,magenta,red);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:12px;text-shadow:0 1px 2px #000;" title="Custom Color Picker (Fill)">+</div>
      <div class="pal-swatch pal-none" data-color="" title="No Color (Left-click = No Fill, Right-click = No Outline)"></div>
    `;
    pal.colors.forEach((hex) => {
      html += `<div class="pal-swatch" data-color="${hex}" style="background:${hex}" title="${hex}\nLeft-click: Fill\nRight-click: Outline"></div>`;
    });
    container.innerHTML = html;

    const customBtn = document.getElementById('pal-custom-picker');
    if (customBtn) {
      const hiddenInput = document.createElement('input');
      hiddenInput.type = 'color';
      hiddenInput.style.cssText = 'position:fixed;opacity:0;pointer-events:none;width:1px;height:1px;';
      customBtn.appendChild(hiddenInput);
      hiddenInput.addEventListener('input', (e) => PPP.applyFillColor(e.target.value));
      customBtn.addEventListener('click', () => hiddenInput.click());
    }

    container.querySelectorAll('.pal-swatch[data-color]').forEach((sw) => {
      sw.addEventListener('click', () => {
        const col = sw.dataset.color || null;
        PPP.applyFillColor(col);
      });
      sw.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        const col = sw.dataset.color || null;
        PPP.applyStrokeColor(col);
      });
    });

    document.getElementById('palette-mode-btn').onclick = () => {
      const keys = Object.keys(window.PPPPalettes);
      const next = keys[(keys.indexOf(paletteKey) + 1) % keys.length];
      paletteKey = next;
      buildPalette();
    };
  }

  // ==================== DOCKERS ====================
  function buildDockers() {
    const tabs = document.querySelectorAll('.docker-tab-btn');
    tabs.forEach((t) => {
      t.addEventListener('click', () => openDocker(t.dataset.docker));
    });
    document.getElementById('btn-collapse-docker').addEventListener('click', () => {
      document.getElementById('docker-content').classList.add('collapsed');
      setTimeout(() => PPP.resizeCanvas(), 260);
    });
  }

  function openDocker(name) {
    document.getElementById('docker-content').classList.remove('collapsed');
    document.querySelectorAll('.docker-tab-btn').forEach((t) => t.classList.toggle('active', t.dataset.docker === name));
    document.querySelectorAll('.docker-pane').forEach((p) => p.classList.toggle('active', p.id === `pane-${name}`));
    const titles = { objects: 'Objects', properties: 'Object Properties', align: 'Align and Distribute', effects: 'Effects' };
    document.getElementById('docker-title').textContent = titles[name] || name;
  }

  function renderItemPreviewSVG(item) {
    try {
      const b = item.bounds;
      if (!b || b.width <= 0 || b.height <= 0) {
        return `<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3" fill="#adb5bd"/></svg>`;
      }
      const prevVis = item.visible;
      item.visible = true;
      const node = item.exportSVG({ asString: false });
      item.visible = prevVis;
      if (!node) return '';

      // If item uses a Paper gradient fill, inject an inline SVG gradient def for accurate preview
      let defsHTML = '';
      if (item.fillColor && item.fillColor.gradient && item.fillColor.gradient.stops) {
        const gId = `pvgrad_${item.id}`;
        const stops = item.fillColor.gradient.stops.map((st, i, arr) => {
          const off = st.offset != null ? st.offset * 100 : (i / Math.max(1, arr.length - 1)) * 100;
          const col = st.color ? st.color.toCSS(true) : '#339af0';
          return `<stop offset="${off}%" stop-color="${col}"/>`;
        }).join('');
        defsHTML = item.fillColor.gradient.radial
          ? `<defs><radialGradient id="${gId}">${stops}</radialGradient></defs>`
          : `<defs><linearGradient id="${gId}" x1="0%" y1="0%" x2="100%" y2="100%">${stops}</linearGradient></defs>`;
        node.setAttribute('fill', `url(#${gId})`);
      }

      const maxDim = Math.max(b.width, b.height, 4);
      const pad = maxDim * 0.14;
      const side = maxDim + pad * 2;
      const vx = b.center.x - side / 2;
      const vy = b.center.y - side / 2;
      const serialized = new XMLSerializer().serializeToString(node);
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${side.toFixed(1)} ${side.toFixed(1)}" preserveAspectRatio="xMidYMid meet">${defsHTML}${serialized}</svg>`;
    } catch (_) {
      const col = item.fillColor && !item.fillColor.gradient ? item.fillColor.toCSS(true) : '#6c757d';
      return `<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3" fill="${col}"/></svg>`;
    }
  }

  function findArtItemById(id, list = PPP.getArtItems()) {
    for (const it of list) {
      if (it.id === id) return it;
      if (it.children && it.children.length) {
        const nested = findArtItemById(id, it.children);
        if (nested) return nested;
      }
    }
    return null;
  }

  function renderLayerRowHTML(it, isChild = false) {
    const isSel = PPP.state.selectedItems.includes(it);
    const label = it.name || it.className || 'Object';
    const b = it.bounds;
    const sizeText = b ? `${Math.round(b.width)} × ${Math.round(b.height)} px` : '';
    const thumb = renderItemPreviewSVG(it);
    let html = `
      <div class="obj-row ${isChild ? 'child' : ''} ${isSel ? 'selected' : ''}" data-oid="${it.id}" title="Click to select • Double-click name to rename">
        <div class="obj-thumb">${thumb}</div>
        <div class="obj-meta">
          <span class="obj-name" data-rename="${it.id}">${label}</span>
          <span class="obj-sub">${sizeText}</span>
        </div>
        <button class="obj-icon-btn" data-vis="${it.id}" title="Toggle Visibility">${it.visible ? '👁' : '🚫'}</button>
        <button class="obj-icon-btn" data-lock="${it.id}" title="Toggle Lock">${it.locked ? '🔒' : '🔓'}</button>
      </div>
    `;
    if (it instanceof paper.Group && !it.data?.isPowerClip && it.children?.length) {
      const kids = [...it.children].reverse();
      kids.forEach((c) => { html += renderLayerRowHTML(c, true); });
    }
    return html;
  }

  function renderObjectsDocker() {
    const pane = document.getElementById('pane-objects');
    if (!pane) return;
    const items = [...PPP.getArtItems()].reverse(); // top-most first

    pane.innerHTML = `
      <div class="dk-card">
        <div class="dk-title"><span>Layers &amp; Objects (${items.length})</span></div>
        <div class="obj-tree">
          ${items.map((it) => renderLayerRowHTML(it, false)).join('') || '<div style="color:var(--text-muted);font-size:11px;padding:8px;">No objects on this page</div>'}
        </div>
      </div>
      <div class="dk-row">
        <button class="dk-btn" style="flex:1" id="dk-obj-up">▲ Forward</button>
        <button class="dk-btn" style="flex:1" id="dk-obj-down">▼ Backward</button>
        <button class="dk-btn" id="dk-obj-del" title="Delete Selected (Del)">🗑</button>
      </div>
    `;

    pane.querySelectorAll('.obj-row').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        const id = parseInt(row.dataset.oid, 10);
        const found = findArtItemById(id);
        if (found && !found.locked) {
          if (e.shiftKey) PPP.toggleSelectItem(found);
          else PPP.setSelection([found]);
        }
      });
    });

    pane.querySelectorAll('[data-rename]').forEach((el) => {
      el.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        const found = findArtItemById(parseInt(el.dataset.rename, 10));
        if (!found) return;
        const nextName = prompt('Rename layer/object:', found.name || found.className || 'Object');
        if (nextName && nextName.trim()) {
          found.name = nextName.trim();
          renderObjectsDocker();
          PPP.pushHistory();
        }
      });
    });

    pane.querySelectorAll('[data-vis]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const found = findArtItemById(parseInt(b.dataset.vis, 10));
        if (found) { found.visible = !found.visible; renderObjectsDocker(); PPP.pushHistory(); }
      });
    });

    pane.querySelectorAll('[data-lock]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const found = findArtItemById(parseInt(b.dataset.lock, 10));
        if (found) { found.locked = !found.locked; if (found.locked) PPP.clearSelection(); renderObjectsDocker(); }
      });
    });

    document.getElementById('dk-obj-up')?.addEventListener('click', () => PPPShaping.order('forward'));
    document.getElementById('dk-obj-down')?.addEventListener('click', () => PPPShaping.order('backward'));
    document.getElementById('dk-obj-del')?.addEventListener('click', () => PPPShaping.deleteSelected());
  }

  let activeGradStopIdx = 0;

  const GRADIENT_PRESETS = [
    { name: 'Cyber Cyan', stops: [{ color: '#22D3EE', offset: 0, opacity: 1 }, { color: '#818CF8', offset: 1, opacity: 1 }], angle: 45 },
    { name: 'Sunset Coral', stops: [{ color: '#FB7185', offset: 0, opacity: 1 }, { color: '#FBBF24', offset: 1, opacity: 1 }], angle: 45 },
    { name: 'Neon Indigo', stops: [{ color: '#38BDF8', offset: 0, opacity: 1 }, { color: '#A78BFA', offset: 0.5, opacity: 1 }, { color: '#F472B6', offset: 1, opacity: 1 }], angle: 0 },
    { name: 'Emerald Mint', stops: [{ color: '#34D399', offset: 0, opacity: 1 }, { color: '#06B6D4', offset: 1, opacity: 1 }], angle: 135 },
    { name: 'Royal Gold', stops: [{ color: '#FDE047', offset: 0, opacity: 1 }, { color: '#F97316', offset: 1, opacity: 1 }], angle: 90 },
    { name: 'Midnight Velvet', stops: [{ color: '#0F172A', offset: 0, opacity: 1 }, { color: '#4F46E5', offset: 1, opacity: 1 }], angle: 135 }
  ];

  function extractFillState(item) {
    const fc = item?.fillColor;
    if (!fc) {
      return {
        mode: 'none',
        solidHex: '#38BDF8',
        solidOpacity: 100,
        gradType: 'linear',
        angleDeg: 0,
        stops: [{ color: '#38BDF8', offset: 0, opacity: 1 }, { color: '#818CF8', offset: 1, opacity: 1 }]
      };
    }
    if (fc.gradient) {
      const g = fc.gradient;
      const gradType = g.radial ? 'radial' : 'linear';
      const dx = (fc.destination?.x ?? 1) - (fc.origin?.x ?? 0);
      const dy = (fc.destination?.y ?? 0) - (fc.origin?.y ?? 0);
      const angleDeg = Math.round(((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360);
      const stops = (g.stops || []).map((st, idx, arr) => ({
        color: st.color ? toHex(st.color.toCSS(true)) : '#38BDF8',
        offset: st.offset != null && !Number.isNaN(st.offset)
          ? Math.max(0, Math.min(1, st.offset))
          : (idx / Math.max(1, arr.length - 1)),
        opacity: st.color?.alpha ?? 1
      }));
      if (stops.length < 2) {
        stops.push({ color: '#818CF8', offset: 1, opacity: 1 });
      }
      return {
        mode: gradType,
        solidHex: stops[0]?.color || '#38BDF8',
        solidOpacity: 100,
        gradType,
        angleDeg,
        stops
      };
    }
    const solidHex = toHex(fc.toCSS(true));
    const solidOpacity = Math.round((fc.alpha ?? 1) * 100);
    return {
      mode: 'solid',
      solidHex,
      solidOpacity,
      gradType: 'linear',
      angleDeg: 0,
      stops: [
        { color: solidHex, offset: 0, opacity: solidOpacity / 100 },
        { color: '#818CF8', offset: 1, opacity: 1 }
      ]
    };
  }

  function hexToRgbaCSS(hex, alpha = 1) {
    const clean = toHex(hex).replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16) || 0;
    const g = parseInt(clean.slice(2, 4), 16) || 0;
    const b = parseInt(clean.slice(4, 6), 16) || 0;
    const a = Math.max(0, Math.min(1, alpha));
    return a >= 0.999 ? `#${clean}` : `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`;
  }

  function buildTrackGradientCSS(stops) {
    const sorted = stops.slice().sort((a, b) => a.offset - b.offset);
    const parts = sorted.map((st) => `${hexToRgbaCSS(st.color, st.opacity)} ${Math.round(st.offset * 100)}%`);
    return `linear-gradient(90deg, ${parts.join(', ')})`;
  }

  function bindPropertiesFillEvents(pane, fillState) {
    pane.querySelectorAll('[data-fg-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = btn.dataset.fgMode;
        if (m === 'none') {
          PPP.applyFillColor(null);
        } else if (m === 'solid') {
          PPP.applyFillColor(hexToRgbaCSS(fillState.solidHex, fillState.solidOpacity / 100));
        } else {
          PPP.applyGradientFill({ type: m, stops: fillState.stops, angleDeg: fillState.angleDeg });
        }
      });
    });

    document.getElementById('dk-fill-restore')?.addEventListener('click', () => {
      PPP.applyFillColor(PPP.state.toolDefaults.fillColor || '#38BDF8');
    });

    const applySolidLive = (commit) => {
      const colEl = document.getElementById('dk-fill-col');
      const hexEl = document.getElementById('dk-fill-hex');
      const opEl = document.getElementById('dk-fill-op');
      const hex = toHex(colEl?.value || '#38BDF8');
      const op = Math.max(0, Math.min(100, parseFloat(opEl?.value ?? 100) || 0));
      if (hexEl && document.activeElement !== hexEl) hexEl.value = hex.toUpperCase();
      PPP.applyFillColor(hexToRgbaCSS(hex, op / 100), { commit });
      updateStatusBar();
    };

    document.getElementById('dk-fill-col')?.addEventListener('input', () => applySolidLive(false));
    document.getElementById('dk-fill-col')?.addEventListener('change', () => applySolidLive(true));
    document.getElementById('dk-fill-op')?.addEventListener('input', () => applySolidLive(false));
    document.getElementById('dk-fill-op')?.addEventListener('change', () => applySolidLive(true));
    document.getElementById('dk-fill-hex')?.addEventListener('change', (e) => {
      let v = (e.target.value || '').trim();
      if (!v.startsWith('#')) v = `#${v}`;
      if (/^#[0-9a-fA-F]{6}$/.test(v)) {
        const colEl = document.getElementById('dk-fill-col');
        if (colEl) colEl.value = v;
        applySolidLive(true);
      } else {
        e.target.value = fillState.solidHex.toUpperCase();
      }
    });

    if (fillState.mode !== 'linear' && fillState.mode !== 'radial') return;

    const refreshTrackVisuals = () => {
      const track = document.getElementById('fg-track');
      if (track) track.style.background = buildTrackGradientCSS(fillState.stops);
      const activeHandle = track?.querySelector(`[data-gstop="${activeGradStopIdx}"]`);
      const st = fillState.stops[activeGradStopIdx];
      if (activeHandle && st) {
        activeHandle.style.left = `${Math.round(st.offset * 100)}%`;
        activeHandle.style.background = st.color;
      }
    };

    const applyGradLive = (commit = false) => {
      PPP.applyGradientFill({
        type: fillState.mode,
        stops: fillState.stops,
        angleDeg: fillState.angleDeg
      }, { commit });
      updateStatusBar();
    };

    const track = document.getElementById('fg-track');
    track?.querySelectorAll('[data-gstop]').forEach((el) => {
      el.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        const idx = parseInt(el.dataset.gstop, 10);
        activeGradStopIdx = idx;
        track.querySelectorAll('.fg-stop').forEach((s) => s.classList.toggle('active', s === el));

        const st = fillState.stops[idx];
        const colIn = document.getElementById('fg-stop-col');
        const hexIn = document.getElementById('fg-stop-hex');
        const posIn = document.getElementById('fg-stop-pos');
        const opIn = document.getElementById('fg-stop-op');
        if (colIn) colIn.value = st.color;
        if (hexIn) hexIn.value = st.color.toUpperCase();
        if (posIn) posIn.value = Math.round(st.offset * 100);
        if (opIn) opIn.value = Math.round(st.opacity * 100);

        let moved = false;
        const onMove = (me) => {
          moved = true;
          const tr = track.getBoundingClientRect();
          const off = Math.max(0, Math.min(1, (me.clientX - tr.left) / Math.max(1, tr.width)));
          st.offset = off;
          if (posIn) posIn.value = Math.round(off * 100);
          refreshTrackVisuals();
          applyGradLive(false);
        };
        const onUp = () => {
          window.removeEventListener('mousemove', onMove);
          window.removeEventListener('mouseup', onUp);
          if (moved) applyGradLive(true);
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
      });
    });

    track?.addEventListener('click', (e) => {
      if (e.target.closest('.fg-stop')) return;
      const tr = track.getBoundingClientRect();
      const off = Math.max(0, Math.min(1, (e.clientX - tr.left) / Math.max(1, tr.width)));
      const curCol = fillState.stops[activeGradStopIdx]?.color || '#FFFFFF';
      fillState.stops.push({ color: curCol, offset: off, opacity: 1 });
      fillState.stops.sort((a, b) => a.offset - b.offset);
      activeGradStopIdx = fillState.stops.findIndex((s) => s.offset === off);
      applyGradLive(true);
    });

    const stopCol = document.getElementById('fg-stop-col');
    const stopHex = document.getElementById('fg-stop-hex');
    const stopPos = document.getElementById('fg-stop-pos');
    const stopOp = document.getElementById('fg-stop-op');

    stopCol?.addEventListener('input', (e) => {
      const st = fillState.stops[activeGradStopIdx];
      if (!st) return;
      st.color = toHex(e.target.value);
      if (stopHex) stopHex.value = st.color.toUpperCase();
      refreshTrackVisuals();
      applyGradLive(false);
    });
    stopCol?.addEventListener('change', () => applyGradLive(true));

    stopHex?.addEventListener('change', (e) => {
      const st = fillState.stops[activeGradStopIdx];
      if (!st) return;
      let v = (e.target.value || '').trim();
      if (!v.startsWith('#')) v = `#${v}`;
      if (/^#[0-9a-fA-F]{6}$/.test(v)) {
        st.color = v.toLowerCase();
        if (stopCol) stopCol.value = st.color;
        refreshTrackVisuals();
        applyGradLive(true);
      } else {
        e.target.value = st.color.toUpperCase();
      }
    });

    stopPos?.addEventListener('input', (e) => {
      const st = fillState.stops[activeGradStopIdx];
      if (!st) return;
      const pct = Math.max(0, Math.min(100, parseFloat(e.target.value) || 0));
      st.offset = pct / 100;
      refreshTrackVisuals();
      applyGradLive(false);
    });
    stopPos?.addEventListener('change', () => applyGradLive(true));

    stopOp?.addEventListener('input', (e) => {
      const st = fillState.stops[activeGradStopIdx];
      if (!st) return;
      const pct = Math.max(0, Math.min(100, parseFloat(e.target.value) || 0));
      st.opacity = pct / 100;
      refreshTrackVisuals();
      applyGradLive(false);
    });
    stopOp?.addEventListener('change', () => applyGradLive(true));

    document.getElementById('fg-stop-del')?.addEventListener('click', () => {
      if (fillState.stops.length <= 2) return;
      fillState.stops.splice(activeGradStopIdx, 1);
      activeGradStopIdx = Math.max(0, activeGradStopIdx - 1);
      applyGradLive(true);
    });

    document.getElementById('fg-angle')?.addEventListener('input', (e) => {
      fillState.angleDeg = parseFloat(e.target.value) || 0;
      applyGradLive(false);
    });
    document.getElementById('fg-angle')?.addEventListener('change', () => applyGradLive(true));

    pane.querySelectorAll('[data-fg-ang]').forEach((b) => {
      b.addEventListener('click', () => {
        fillState.angleDeg = parseFloat(b.dataset.fgAng) || 0;
        applyGradLive(true);
      });
    });

    document.getElementById('fg-flip')?.addEventListener('click', () => {
      fillState.stops = fillState.stops
        .slice()
        .reverse()
        .map((st) => ({ ...st, offset: 1 - st.offset }))
        .sort((a, b) => a.offset - b.offset);
      applyGradLive(true);
    });

    pane.querySelectorAll('[data-fg-preset]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const p = GRADIENT_PRESETS[parseInt(chip.dataset.fgPreset, 10)];
        if (!p) return;
        fillState.stops = p.stops.map((s) => ({ ...s }));
        fillState.angleDeg = p.angle;
        activeGradStopIdx = 0;
        applyGradLive(true);
      });
    });
  }

  function renderPropertiesDocker() {
    const pane = document.getElementById('pane-properties');
    if (!pane) return;
    const sel = PPP.state.selectedItems;
    if (!sel.length) {
      const d = PPP.state.toolDefaults;
      pane.innerHTML = `
        <div class="dk-card">
          <div class="dk-title"><span>Typography (Text Tool)</span></div>
          <div class="dk-row">
            <button id="dk-def-font-btn" class="fp-trigger-btn" style="flex:1;max-width:none;" title="Browse Fonts">
              <span class="fp-trigger-name" style="font-family:'${escapeAttr(d.fontFamily || 'Arial')}'">${escapeHtml(d.fontFamily || 'Arial')}</span>
              <span class="fp-trigger-caret">▾</span>
            </button>
          </div>
          <div class="dk-row">
            <label>Size</label>
            <input id="dk-def-tx-size" type="number" min="6" max="400" class="prop-input" value="${Math.round(d.fontSize || 36)}" />
            <button id="dk-def-tx-bold" class="dk-btn ${d.fontBold ? 'primary' : ''}"><b>B</b></button>
            <button id="dk-def-imp-font" class="dk-btn" title="Import .ttf / .otf / .woff">+ Font</button>
          </div>
        </div>
        <div class="dk-card">
          <div class="dk-title"><span>Default Style (Next Shape)</span></div>
          <div class="dk-row"><label>Fill</label><input id="dk-def-fill" type="color" value="${d.fillColor || '#40C057'}" style="height:26px;" /></div>
          <div class="dk-row"><label>Outline</label><input id="dk-def-str" type="color" value="${d.strokeColor || '#000000'}" style="height:26px;" /></div>
          <div class="dk-row"><label>Line (pt)</label><input id="dk-def-w" type="number" step="0.5" min="0" class="prop-input" value="${d.strokeWidthPt || 1}" /></div>
        </div>
        <div class="dk-card">
          <div class="dk-title"><span>Quick Tips</span></div>
          <div style="color:var(--text-dim);font-size:11px;line-height:1.45;">
            • Click or drag any shape on the left toolbox.<br/>
            • Select an object to edit Fill, Outline, Corner Radius, Shadow & Opacity here.<br/>
            • Hold <b>Space + Drag</b> to pan around.
          </div>
        </div>
      `;
      bindDefaultFontPicker(document.getElementById('dk-def-font-btn'));
      document.getElementById('dk-def-tx-size')?.addEventListener('change', (e) => {
        d.fontSize = Math.max(4, parseFloat(e.target.value) || 36);
        renderPropertyBar();
      });
      document.getElementById('dk-def-tx-bold')?.addEventListener('click', () => {
        d.fontBold = !d.fontBold;
        renderPropertyBar();
        renderPropertiesDocker();
      });
      document.getElementById('dk-def-imp-font')?.addEventListener('click', () => importFontsFlow());
      document.getElementById('dk-def-fill')?.addEventListener('input', (e) => { d.fillColor = e.target.value; PPP.emit('defaultsChanged'); });
      document.getElementById('dk-def-str')?.addEventListener('input', (e) => { d.strokeColor = e.target.value; PPP.emit('defaultsChanged'); });
      document.getElementById('dk-def-w')?.addEventListener('change', (e) => { d.strokeWidthPt = parseFloat(e.target.value) || 0; PPP.emit('defaultsChanged'); });
      return;
    }
    const item = sel[0];
    const strokeHex = item.strokeColor ? toHex(item.strokeColor.toCSS(true)) : '#000000';
    const strokePt = Number(U.fromPx(item.strokeWidth || 0, 'pt').toFixed(2));
    const opacityPct = Math.round((item.opacity ?? 1) * 100);
    const hasShadow = !!item.shadowColor;

    const fillState = extractFillState(item);
    activeGradStopIdx = Math.max(0, Math.min(fillState.stops.length - 1, activeGradStopIdx));

    const isRasterItem = item instanceof paper.Raster;
    const imgLockRatio = isRasterItem ? !!item.data?.lockRatio : false;
    const natW = isRasterItem ? Math.round(item.data?.naturalWidth || item.width || item.bounds.width) : 0;
    const natH = isRasterItem ? Math.round(item.data?.naturalHeight || item.height || item.bounds.height) : 0;
    const imageHTML = isRasterItem ? `
      <div class="dk-card">
        <div class="dk-title">
          <span>Photo / Image</span>
          <span style="font-size:10px;color:var(--text-muted);">${natW} × ${natH} px</span>
        </div>
        <div class="dk-row">
          <label style="min-width:auto;display:flex;align-items:center;gap:6px;cursor:pointer;" title="Keep original proportions when dragging any corner or edge handle (or hold Shift+Drag)">
            <input id="dk-img-lock" type="checkbox" ${imgLockRatio ? 'checked' : ''} style="flex:0;" />
            <span>Keep Aspect Ratio (Shift + Drag)</span>
          </label>
        </div>
        <div class="dk-row">
          <button id="dk-img-reset-ratio" class="dk-btn" style="flex:1" title="Restore original aspect ratio without distortion">Reset Ratio</button>
          <button id="dk-img-fit" class="dk-btn" style="flex:1" title="Fit proportionally inside current page">Fit to Page</button>
        </div>
      </div>
    ` : '';

    const isTextItem = item instanceof paper.PointText;
    const textAlign = isTextItem ? (item.justification || 'left') : 'left';
    const textItalic = isTextItem ? !!item.data?.fontItalic : false;
    const textLeading = isTextItem ? Math.round(item.leading || (item.fontSize || 24) * 1.25) : 30;
    const textLS = isTextItem ? Number((item.data?.letterSpacing || 0).toFixed(1)) : 0;
    const textCase = isTextItem ? (item.data?.textCase || 'none') : 'none';
    const boxMode = isTextItem ? (item.data?.boxMode || 'autoWidth') : 'autoWidth';
    const stretchText = isTextItem ? !!item.data?.stretchText : false;
    const isStretched = isTextItem && (Math.abs((item.matrix?.scaling?.x ?? 1) - 1) > 0.02 || Math.abs((item.matrix?.scaling?.y ?? 1) - 1) > 0.02);

    const typogHTML = isTextItem ? `
      <div class="dk-card">
        <div class="dk-title">
          <span>Typography</span>
          <div class="fg-mode-pills">
            <button class="fg-mode-btn ${textAlign === 'left' ? 'active' : ''}" data-tx-align="left" title="Align Left">L</button>
            <button class="fg-mode-btn ${textAlign === 'center' ? 'active' : ''}" data-tx-align="center" title="Align Center">C</button>
            <button class="fg-mode-btn ${textAlign === 'right' ? 'active' : ''}" data-tx-align="right" title="Align Right">R</button>
          </div>
        </div>
        <div class="dk-row">
          <button id="dk-font-btn" class="fp-trigger-btn" style="flex:1;max-width:none;">
            <span class="fp-trigger-name" style="font-family:'${escapeAttr(item.fontFamily || 'Arial')}'">${escapeHtml(item.fontFamily || 'Arial')}</span>
            <span class="fp-trigger-caret">▾</span>
          </button>
        </div>
        <div class="dk-row">
          <label style="min-width:28px;">Size</label>
          <input id="dk-tx-size" type="number" min="6" max="400" class="prop-input" style="width:54px;" value="${Math.round(item.fontSize || 24)}" />
          <button id="dk-tx-bold" class="dk-btn ${item.fontWeight === 'bold' ? 'primary' : ''}" title="Bold"><b>B</b></button>
          <button id="dk-tx-italic" class="dk-btn ${textItalic ? 'primary' : ''}" title="Italic"><i>I</i></button>
          <button id="dk-imp-font" class="dk-btn" title="Import .ttf / .otf / .woff">+ Font</button>
        </div>
        <div class="dk-row" style="gap:6px;">
          <label style="min-width:26px;" title="Line Height (px)">Line</label>
          <input id="dk-tx-lh" type="number" min="6" max="600" step="1" class="prop-input" style="width:54px;" value="${textLeading}" title="Line Height (px)" />
          <label style="min-width:34px;" title="Letter Spacing (px)">Track</label>
          <input id="dk-tx-ls" type="number" min="-10" max="80" step="0.5" class="prop-input" style="width:52px;" value="${textLS}" title="Letter Spacing (px)" />
        </div>
        <div class="dk-row" style="justify-content:space-between;">
          <span style="font-size:10.5px;color:var(--text-dim);">Case</span>
          <div class="fg-mode-pills">
            <button class="fg-mode-btn ${textCase === 'none' ? 'active' : ''}" data-tx-case="none" title="As Typed">Aa</button>
            <button class="fg-mode-btn ${textCase === 'upper' ? 'active' : ''}" data-tx-case="upper" title="UPPERCASE">AA</button>
            <button class="fg-mode-btn ${textCase === 'lower' ? 'active' : ''}" data-tx-case="lower" title="lowercase">aa</button>
            <button class="fg-mode-btn ${textCase === 'title' ? 'active' : ''}" data-tx-case="title" title="Title Case">Tt</button>
          </div>
        </div>
        <div class="dk-row" style="justify-content:space-between;">
          <span style="font-size:10.5px;color:var(--text-dim);">Box</span>
          <div class="fg-mode-pills">
            <button class="fg-mode-btn ${boxMode === 'autoWidth' ? 'active' : ''}" data-tx-box="autoWidth" title="Auto Width (Hug Text)">↔</button>
            <button class="fg-mode-btn ${boxMode === 'autoHeight' ? 'active' : ''}" data-tx-box="autoHeight" title="Auto Height (Wrap Width)">↕</button>
            <button class="fg-mode-btn ${boxMode === 'fixed' ? 'active' : ''}" data-tx-box="fixed" title="Fixed Container Size">⬚</button>
          </div>
          <button id="dk-tx-hug" class="dk-btn" style="padding:3px 7px;" title="Double-click container border/handle or click here to fit box tightly around text">Fit Box</button>
        </div>
        <div class="dk-row" style="justify-content:space-between;">
          <label style="min-width:auto;display:flex;align-items:center;gap:5px;cursor:pointer;" title="Off = Figma style (box reflows without stretching glyphs). On = Stretch glyphs when dragging handles.">
            <input id="dk-tx-stretch" type="checkbox" ${stretchText ? 'checked' : ''} style="flex:0;" />
            <span>Allow Stretch on Resize</span>
          </label>
          ${isStretched ? `<button id="dk-tx-reset-scale" class="dk-btn" style="padding:2px 6px;font-size:10px;" title="Reset stretched glyphs back to 1:1">1:1</button>` : ''}
        </div>
      </div>
    ` : '';

    const fillBodyHTML = (() => {
      if (fillState.mode === 'none') {
        return `
          <div class="dk-row" style="justify-content:space-between;">
            <span style="font-size:11px;color:var(--text-dim);">No Fill (Transparent)</span>
            <button id="dk-fill-restore" class="dk-btn primary">+ Solid Fill</button>
          </div>
        `;
      }
      if (fillState.mode === 'solid') {
        return `
          <div class="dk-row">
            <input id="dk-fill-col" type="color" value="${fillState.solidHex}" style="width:32px;height:26px;flex:0 0 32px;padding:0;border:none;background:none;cursor:pointer;" />
            <input id="dk-fill-hex" class="prop-input fg-hex-in" value="${fillState.solidHex.toUpperCase()}" maxlength="7" />
            <input id="dk-fill-op" type="number" min="0" max="100" class="prop-input" style="width:50px;" value="${fillState.solidOpacity}" title="Fill Opacity %" />
            <span style="font-size:10.5px;color:var(--text-dim);">%</span>
          </div>
        `;
      }
      const curStop = fillState.stops[activeGradStopIdx] || fillState.stops[0];
      const trackCSS = buildTrackGradientCSS(fillState.stops);
      return `
        <div class="fg-track-wrap">
          <div id="fg-track" class="fg-track" style="background:${trackCSS}" title="Click track to add stop • Drag stops to reposition">
            ${fillState.stops.map((st, idx) => `
              <div class="fg-stop ${idx === activeGradStopIdx ? 'active' : ''}" data-gstop="${idx}" style="left:${Math.round(st.offset * 100)}%;background:${st.color};"></div>
            `).join('')}
          </div>
        </div>
        <div class="dk-row">
          <input id="fg-stop-col" type="color" value="${curStop.color}" style="width:30px;height:25px;flex:0 0 30px;padding:0;border:none;background:none;cursor:pointer;" title="Stop Color" />
          <input id="fg-stop-hex" class="prop-input fg-hex-in" value="${curStop.color.toUpperCase()}" maxlength="7" title="Hex Color" />
          <input id="fg-stop-pos" type="number" min="0" max="100" class="prop-input" style="width:46px;" value="${Math.round(curStop.offset * 100)}" title="Stop Position %" />
          <input id="fg-stop-op" type="number" min="0" max="100" class="prop-input" style="width:44px;" value="${Math.round(curStop.opacity * 100)}" title="Stop Opacity %" />
          <button id="fg-stop-del" class="obj-icon-btn" title="Remove Stop" ${fillState.stops.length <= 2 ? 'disabled style="opacity:0.35;pointer-events:none;"' : ''}>✕</button>
        </div>
        <div class="dk-row" style="gap:4px;">
          ${fillState.mode === 'linear' ? `
            ${[0, 45, 90, 135].map((a) => `<button class="dk-btn" style="padding:3px 6px;font-size:10px;" data-fg-ang="${a}">${a}°</button>`).join('')}
            <input id="fg-angle" type="number" step="5" class="prop-input" style="width:48px;" value="${fillState.angleDeg}" title="Gradient Angle (°)" />
          ` : `<span style="font-size:10.5px;color:var(--text-dim);flex:1;">Radial from center</span>`}
          <button id="fg-flip" class="dk-btn" style="padding:3px 7px;" title="Reverse Stops">⇄</button>
        </div>
        <div class="fg-presets" title="Gradient Presets">
          ${GRADIENT_PRESETS.map((p, i) => `
            <div class="fg-preset-chip" data-fg-preset="${i}" style="background:${buildTrackGradientCSS(p.stops)}" title="${p.name}"></div>
          `).join('')}
        </div>
      `;
    })();

    pane.innerHTML = `
      ${imageHTML}
      ${typogHTML}
      <div class="dk-card">
        <div class="dk-title">
          <span>Fill</span>
          <div class="fg-mode-pills">
            <button class="fg-mode-btn ${fillState.mode === 'solid' ? 'active' : ''}" data-fg-mode="solid">Solid</button>
            <button class="fg-mode-btn ${fillState.mode === 'linear' ? 'active' : ''}" data-fg-mode="linear">Linear</button>
            <button class="fg-mode-btn ${fillState.mode === 'radial' ? 'active' : ''}" data-fg-mode="radial">Radial</button>
            <button class="fg-mode-btn ${fillState.mode === 'none' ? 'active' : ''}" data-fg-mode="none">None</button>
          </div>
        </div>
        ${fillBodyHTML}
      </div>
      <div class="dk-card">
        <div class="dk-title"><span>Outline</span></div>
        <div class="dk-row"><label>Color</label><input id="dk-str-col" type="color" value="${strokeHex}" style="height:26px;" /><button id="dk-str-none" class="dk-btn">None</button></div>
        <div class="dk-row"><label>Width (pt)</label><input id="dk-str-w" type="range" min="0" max="24" step="0.5" value="${Math.min(24, strokePt)}" /><span id="dk-str-w-lbl" style="font-size:11px;width:36px;text-align:right;">${strokePt}pt</span></div>
        <div class="dk-row"><button id="dk-open-ol" class="dk-btn" style="flex:1">Outline Pen (F12)...</button></div>
      </div>
      <div class="dk-card">
        <div class="dk-title"><span>Appearance</span></div>
        <div class="dk-row"><label>Opacity</label><input id="dk-op" type="range" min="0" max="100" value="${opacityPct}" /><span id="dk-op-lbl" style="font-size:11px;width:36px;text-align:right;">${opacityPct}%</span></div>
        <div class="dk-row"><button id="dk-quick-shadow" class="dk-btn ${hasShadow ? 'primary' : ''}" style="flex:1">${hasShadow ? '✓ Drop Shadow On (Click to Clear)' : '+ Add Soft Drop Shadow'}</button></div>
      </div>
    `;

    bindTextFontPicker(
      document.getElementById('dk-font-btn'),
      sel.filter((it) => it instanceof paper.PointText)
    );
    document.getElementById('dk-tx-size')?.addEventListener('change', (e) => {
      const nextSize = Math.max(4, parseFloat(e.target.value) || 24);
      const prevSize = item.fontSize || 24;
      const ratio = (item.leading || prevSize * 1.25) / Math.max(1, prevSize);
      item.fontSize = nextSize;
      item.leading = Math.round(nextSize * ratio);
      if (window.paper?.view) window.paper.view.update();
      PPP.renderOverlay();
      PPP.pushHistory();
      renderPropertyBar();
      renderPropertiesDocker();
    });
    document.getElementById('dk-tx-bold')?.addEventListener('click', () => {
      item.fontWeight = item.fontWeight === 'bold' ? 'normal' : 'bold';
      if (window.paper?.view) window.paper.view.update();
      PPP.renderOverlay();
      PPP.pushHistory();
      renderPropertyBar();
      renderPropertiesDocker();
    });
    document.getElementById('dk-tx-italic')?.addEventListener('click', () => {
      item.data.fontItalic = !item.data.fontItalic;
      PPP.refreshTextLayout?.(item);
      if (window.paper?.view) window.paper.view.update();
      PPP.renderOverlay();
      PPP.pushHistory();
      renderPropertyBar();
      renderPropertiesDocker();
    });
    document.getElementById('dk-tx-lh')?.addEventListener('input', (e) => {
      const v = Math.max(6, parseFloat(e.target.value) || 24);
      item.leading = v;
      PPP.refreshTextLayout?.(item);
      if (window.paper?.view) window.paper.view.update();
      PPP.renderOverlay();
    });
    document.getElementById('dk-tx-lh')?.addEventListener('change', () => PPP.pushHistory());
    document.getElementById('dk-tx-ls')?.addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      item.data.letterSpacing = Number.isNaN(v) ? 0 : Math.max(-15, Math.min(100, v));
      PPP.refreshTextLayout?.(item);
      if (window.paper?.view) window.paper.view.update();
      PPP.renderOverlay();
    });
    document.getElementById('dk-tx-ls')?.addEventListener('change', () => PPP.pushHistory());
    pane.querySelectorAll('[data-tx-align]').forEach((b) => {
      b.addEventListener('click', () => {
        PPP.setTextJustification(item, b.dataset.txAlign);
        if (window.paper?.view) window.paper.view.update();
        PPP.renderOverlay();
        PPP.pushHistory();
        renderPropertyBar();
        renderPropertiesDocker();
      });
    });
    pane.querySelectorAll('[data-tx-case]').forEach((b) => {
      b.addEventListener('click', () => {
        item.data.textCase = b.dataset.txCase;
        PPP.refreshTextLayout?.(item);
        if (window.paper?.view) window.paper.view.update();
        PPP.renderOverlay();
        PPP.pushHistory();
        renderPropertiesDocker();
      });
    });
    pane.querySelectorAll('[data-tx-box]').forEach((b) => {
      b.addEventListener('click', () => {
        const mode = b.dataset.txBox;
        PPP.refreshTextLayout?.(item);
        const prevLeft = item.bounds.left;
        const prevTop = item.bounds.top;
        item.data.boxMode = mode;
        if (mode === 'autoWidth') {
          item.data.boxWidth = null;
          item.data.boxHeight = null;
        } else if (mode === 'autoHeight') {
          if (!item.data.boxWidth || item.data.boxWidth <= 0) {
            item.data.boxWidth = Math.max(40, Math.round(item.bounds.width));
          }
          item.data.boxHeight = null;
        } else if (mode === 'fixed') {
          if (!item.data.boxWidth || item.data.boxWidth <= 0) {
            item.data.boxWidth = Math.max(40, Math.round(item.bounds.width));
          }
          if (!item.data.boxHeight || item.data.boxHeight <= 0) {
            item.data.boxHeight = Math.max(24, Math.round(item.bounds.height));
          }
        }
        PPP.refreshTextLayout?.(item);
        const curB = item.bounds;
        item.point = item.point.add([prevLeft - curB.left, prevTop - curB.top]);
        PPP.refreshTextLayout?.(item);
        if (window.paper?.view) window.paper.view.update();
        PPP.renderOverlay();
        PPP.pushHistory();
        renderPropertiesDocker();
      });
    });
    document.getElementById('dk-tx-hug')?.addEventListener('click', () => {
      PPP.hugTextBox(item, 'both');
      PPP.pushHistory();
      PPP.emit('selectionChanged');
    });
    document.getElementById('dk-tx-stretch')?.addEventListener('change', (e) => {
      item.data.stretchText = e.target.checked;
      PPP.pushHistory();
      PPP.toast(item.data.stretchText ? 'Stretch mode ON: dragging handles stretches text' : 'Figma mode ON: dragging handles reflows text box');
    });
    document.getElementById('dk-tx-reset-scale')?.addEventListener('click', () => {
      const prevTopLeft = item.bounds.topLeft.clone();
      const rot = item.rotation || 0;
      item.matrix.reset();
      item.position = prevTopLeft.add([item.bounds.width / 2, item.bounds.height / 2]);
      if (rot) item.rotate(rot);
      if (window.paper?.view) window.paper.view.update();
      PPP.renderOverlay();
      PPP.pushHistory();
      renderPropertiesDocker();
    });
    document.getElementById('dk-imp-font')?.addEventListener('click', () => importFontsFlow());

    bindPropertiesFillEvents(pane, fillState);
    document.getElementById('dk-img-lock')?.addEventListener('change', (e) => {
      sel.forEach((it) => { it.data.lockRatio = e.target.checked; });
      PPP.pushHistory();
      renderPropertyBar();
      renderAlignDocker();
    });
    document.getElementById('dk-img-reset-ratio')?.addEventListener('click', () => {
      if (!(item instanceof paper.Raster)) return;
      const nw = item.data?.naturalWidth || item.width || 1;
      const nh = item.data?.naturalHeight || item.height || 1;
      const targetRatio = nw / Math.max(1, nh);
      const curW = item.bounds.width;
      const targetH = curW / targetRatio;
      const sy = targetH / Math.max(1, item.bounds.height);
      const rot = item.rotation || 0;
      const c = item.bounds.center.clone();
      if (rot) item.rotate(-rot, c);
      item.scale(1, sy, c);
      if (rot) item.rotate(rot, c);
      item.data.lockRatio = true;
      PPP.renderOverlay();
      PPP.pushHistory();
      PPP.emit('selectionChanged');
      PPP.toast('Restored original photo aspect ratio');
    });
    document.getElementById('dk-img-fit')?.addEventListener('click', () => {
      if (!(item instanceof paper.Raster)) return;
      const pg = PPP.currentPage();
      if (!pg) return;
      const maxW = pg.widthPx * 0.9;
      const maxH = pg.heightPx * 0.9;
      const scale = Math.min(maxW / Math.max(1, item.bounds.width), maxH / Math.max(1, item.bounds.height));
      item.scale(scale, item.bounds.center);
      item.position = new paper.Point(pg.widthPx / 2, pg.heightPx / 2);
      PPP.renderOverlay();
      PPP.pushHistory();
      PPP.emit('selectionChanged');
    });
    document.getElementById('dk-str-col')?.addEventListener('input', (e) => PPP.applyStrokeColor(e.target.value));
    document.getElementById('dk-str-none')?.addEventListener('click', () => PPP.applyStrokeColor(null));
    document.getElementById('dk-str-w')?.addEventListener('input', (e) => {
      const pt = parseFloat(e.target.value) || 0;
      const w = U.toPx(pt, 'pt');
      sel.forEach((it) => { it.strokeWidth = w; if (w > 0 && !it.strokeColor) it.strokeColor = '#000000'; });
      document.getElementById('dk-str-w-lbl').textContent = `${pt}pt`;
      updateStatusBar();
    });
    document.getElementById('dk-str-w')?.addEventListener('change', () => PPP.pushHistory());
    document.getElementById('dk-open-ol')?.addEventListener('click', () => openOutlineModal());
    document.getElementById('dk-op')?.addEventListener('input', (e) => {
      const pct = parseInt(e.target.value, 10);
      sel.forEach((it) => { it.opacity = pct / 100; });
      document.getElementById('dk-op-lbl').textContent = `${pct}%`;
    });
    document.getElementById('dk-op')?.addEventListener('change', () => PPP.pushHistory());
    document.getElementById('dk-quick-shadow')?.addEventListener('click', () => {
      if (hasShadow) PPPShaping.clearEffects();
      else PPPShaping.applyDropShadow({ dx: 6, dy: 8, blur: 14, opacity: 0.38, color: '#000000' });
    });
  }

  function renderAlignDocker() {
    const pane = document.getElementById('pane-align');
    if (!pane) return;
    const sel = PPP.state.selectedItems;
    const b = sel.length ? PPP.getSelectionBounds() : null;
    const xPx = b ? Math.round(b.x) : 0;
    const yPx = b ? Math.round(b.y) : 0;
    const wPx = b ? Math.round(b.width) : 0;
    const hPx = b ? Math.round(b.height) : 0;
    const rotDeg = sel.length === 1 ? Math.round(sel[0].rotation || 0) : 0;

    pane.innerHTML = `
      <div class="dk-card">
        <div class="dk-title"><span>Align Objects</span></div>
        <div class="dk-row"><label style="min-width:auto;"><input id="dk-align-page" type="checkbox" ${alignToPage ? 'checked' : ''}/> Align to Page Edge / Center</label></div>
        <div class="align-grid">
          <button class="dk-btn" data-al="left">Left</button>
          <button class="dk-btn" data-al="centerX">Center H</button>
          <button class="dk-btn" data-al="right">Right</button>
          <button class="dk-btn" data-al="top">Top</button>
          <button class="dk-btn" data-al="centerY">Middle V</button>
          <button class="dk-btn" data-al="bottom">Bottom</button>
        </div>
        <button class="dk-btn primary" data-al="centerPage">Center to Page (P)</button>
        <div class="dk-row">
          <button class="dk-btn" style="flex:1" id="dk-dist-h">Distribute H</button>
          <button class="dk-btn" style="flex:1" id="dk-dist-v">Distribute V</button>
        </div>
      </div>

      <div class="dk-card">
        <div class="dk-title">
          <span>Position &amp; Size (px)</span>
          ${sel.length ? `<label style="font-size:10px;text-transform:none;letter-spacing:0;display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input id="al-lock-ratio" type="checkbox" ${sel.some((it) => !!it.data?.lockRatio) ? 'checked' : ''} style="margin:0;" />Keep Ratio</label>` : ''}
        </div>
        ${sel.length ? `
          <div class="figma-pos-grid">
            <label class="figma-field"><span>X</span><input id="al-x" type="number" step="1" value="${xPx}" /></label>
            <label class="figma-field"><span>Y</span><input id="al-y" type="number" step="1" value="${yPx}" /></label>
            <label class="figma-field"><span>W</span><input id="al-w" type="number" min="1" step="1" value="${wPx}" /></label>
            <label class="figma-field"><span>H</span><input id="al-h" type="number" min="1" step="1" value="${hPx}" /></label>
            <label class="figma-field"><span>∠</span><input id="al-rot" type="number" step="1" value="${rotDeg}" /></label>
          </div>
        ` : `<div style="color:var(--text-muted);font-size:11px;">Select object(s) to position in px</div>`}
      </div>

      <div class="dk-card">
        <div class="dk-title"><span>Manual Move by px</span></div>
        <div class="dk-row">
          <label>Step (px)</label>
          <input id="al-nudge-step" type="number" min="0.5" step="1" class="prop-input" value="${manualNudgePx}" />
        </div>
        <div class="dk-row" style="gap:4px;">
          ${[1, 5, 10, 25, 50].map((v) => `<button class="dk-btn" style="flex:1;padding:4px 0;" data-step-preset="${v}">${v}</button>`).join('')}
        </div>
        <div class="nudge-cross">
          <span></span>
          <button class="nudge-btn" id="al-nudge-up" title="Move Up">↑</button>
          <span></span>
          <button class="nudge-btn" id="al-nudge-left" title="Move Left">←</button>
          <button class="nudge-btn" id="al-nudge-down" title="Move Down">↓</button>
          <button class="nudge-btn" id="al-nudge-right" title="Move Right">→</button>
        </div>
        <div class="figma-pos-grid" style="margin-top:2px;">
          <label class="figma-field"><span>ΔX</span><input id="al-dx" type="number" step="1" value="0" /></label>
          <label class="figma-field"><span>ΔY</span><input id="al-dy" type="number" step="1" value="0" /></label>
        </div>
        <button id="al-apply-offset" class="dk-btn primary">Move by ΔX / ΔY (px)</button>
      </div>
    `;

    document.getElementById('dk-align-page')?.addEventListener('change', (e) => { alignToPage = e.target.checked; });
    pane.querySelectorAll('[data-al]').forEach((b) => {
      b.addEventListener('click', () => PPPShaping.align(b.dataset.al, alignToPage));
    });
    document.getElementById('dk-dist-h')?.addEventListener('click', () => PPPShaping.distribute('horizontal'));
    document.getElementById('dk-dist-v')?.addEventListener('click', () => PPPShaping.distribute('vertical'));

    // Exact X/Y/W/H in px
    const alLocked = sel.some((it) => !!it.data?.lockRatio);
    document.getElementById('al-lock-ratio')?.addEventListener('change', (e) => {
      sel.forEach((it) => { it.data.lockRatio = e.target.checked; });
      PPP.pushHistory();
      renderPropertyBar();
      renderPropertiesDocker();
    });
    const applyPxGeom = (changedId) => {
      if (!sel.length) return;
      const nx = parseFloat(document.getElementById('al-x').value);
      const ny = parseFloat(document.getElementById('al-y').value);
      let nw = parseFloat(document.getElementById('al-w').value);
      let nh = parseFloat(document.getElementById('al-h').value);
      if ([nx, ny, nw, nh].some((n) => Number.isNaN(n)) || nw <= 0 || nh <= 0) {
        PPP.toast('Enter valid positive px dimensions');
        return renderAlignDocker();
      }
      const curB = PPP.getSelectionBounds();
      let sx = Math.max(1, nw) / Math.max(0.5, curB.width);
      let sy = Math.max(1, nh) / Math.max(0.5, curB.height);
      if (alLocked && !(sel.length === 1 && sel[0] instanceof paper.PointText && !sel[0].data?.stretchText)) {
        if (changedId === 'al-w') {
          sy = sx;
          nh = Math.round(curB.height * sy);
          document.getElementById('al-h').value = nh;
        } else if (changedId === 'al-h') {
          sx = sy;
          nw = Math.round(curB.width * sx);
          document.getElementById('al-w').value = nw;
        }
      }
      sel.forEach((it) => {
        if (it instanceof paper.PointText && !it.data?.stretchText) {
          if (Math.abs(nw - curB.width) > 0.5 || Math.abs(nh - curB.height) > 0.5) {
            it.data.boxWidth = Math.max(24, Math.round(nw));
            it.data.boxHeight = Math.max(it.fontSize || 16, Math.round(nh));
            it.data.boxMode = 'fixed';
            PPP.refreshTextLayout?.(it);
          }
          const newB = it.bounds;
          it.position = it.position.add([nx - newB.x, ny - newB.y]);
          PPP.refreshTextLayout?.(it);
        } else {
          if (Math.abs(sx - 1) > 0.001 || Math.abs(sy - 1) > 0.001) it.scale(sx, sy, curB.topLeft);
          it.position = it.position.add([nx - curB.x, ny - curB.y]);
        }
      });
      PPP.renderOverlay();
      PPP.pushHistory();
      PPP.emit('selectionChanged');
    };
    ['al-x', 'al-y', 'al-w', 'al-h'].forEach((id) => document.getElementById(id)?.addEventListener('change', () => applyPxGeom(id)));
    document.getElementById('al-rot')?.addEventListener('change', (e) => {
      const ang = parseFloat(e.target.value) || 0;
      if (sel.length === 1) sel[0].rotate(ang - (sel[0].rotation || 0));
      else {
        const c = PPP.getSelectionBounds().center;
        sel.forEach((it) => it.rotate(ang, c));
      }
      PPP.renderOverlay();
      PPP.pushHistory();
      PPP.emit('selectionChanged');
    });

    // Manual px Nudge controls
    const stepInput = document.getElementById('al-nudge-step');
    stepInput?.addEventListener('change', () => {
      const v = parseFloat(stepInput.value);
      manualNudgePx = (!Number.isNaN(v) && v > 0) ? v : 1;
      stepInput.value = manualNudgePx;
    });
    pane.querySelectorAll('[data-step-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        manualNudgePx = parseFloat(b.dataset.stepPreset);
        if (stepInput) stepInput.value = manualNudgePx;
      });
    });

    const doNudge = (dx, dy) => {
      if (!PPP.state.selectedItems.length && !(PPPTools.getActiveTool() === 'shape' && PPPTools.getSelectedNodes().length)) {
        return PPP.toast('Select an object or node first');
      }
      PPPTools.nudgeSelection(dx, dy);
    };
    document.getElementById('al-nudge-up')?.addEventListener('click', () => doNudge(0, -manualNudgePx));
    document.getElementById('al-nudge-down')?.addEventListener('click', () => doNudge(0, manualNudgePx));
    document.getElementById('al-nudge-left')?.addEventListener('click', () => doNudge(-manualNudgePx, 0));
    document.getElementById('al-nudge-right')?.addEventListener('click', () => doNudge(manualNudgePx, 0));

    document.getElementById('al-apply-offset')?.addEventListener('click', () => {
      const dx = parseFloat(document.getElementById('al-dx').value) || 0;
      const dy = parseFloat(document.getElementById('al-dy').value) || 0;
      if (dx === 0 && dy === 0) return;
      doNudge(dx, dy);
    });
  }

  function renderEffectsDocker() {
    const pane = document.getElementById('pane-effects');
    if (!pane) return;

    pane.innerHTML = `
      <div class="dk-card">
        <div class="dk-title"><span>Contour (Ctrl+F9)</span></div>
        <div class="dk-row"><label>Direction</label>
          <select id="ef-ct-dir" class="prop-select">
            <option value="outside">Outside</option>
            <option value="inside">Inside</option>
          </select>
        </div>
        <div class="dk-row"><label>Steps</label><input id="ef-ct-steps" type="number" min="1" max="20" class="prop-input" value="3"/></div>
        <div class="dk-row"><label>Offset (mm)</label><input id="ef-ct-off" type="number" min="0.5" step="0.5" class="prop-input" value="4"/></div>
        <div class="dk-row"><label>End Color</label><input id="ef-ct-col" type="color" value="#74c0fc" style="height:24px;"/></div>
        <button id="ef-ct-apply" class="dk-btn primary">Apply Contour</button>
      </div>
      <div class="dk-card">
        <div class="dk-title"><span>Drop Shadow</span></div>
        <div class="dk-row"><label>Offset X/Y</label><input id="ef-ds-x" type="number" class="prop-input" value="8"/><input id="ef-ds-y" type="number" class="prop-input" value="8"/></div>
        <div class="dk-row"><label>Blur</label><input id="ef-ds-blur" type="number" min="0" class="prop-input" value="12"/></div>
        <div class="dk-row"><label>Opacity</label><input id="ef-ds-op" type="number" min="0" max="1" step="0.05" class="prop-input" value="0.45"/></div>
        <div class="dk-row"><label>Color</label><input id="ef-ds-col" type="color" value="#000000" style="height:24px;"/></div>
        <div class="dk-row">
          <button id="ef-ds-apply" class="dk-btn primary" style="flex:1">Apply Shadow</button>
          <button id="ef-clear" class="dk-btn">Clear</button>
        </div>
      </div>
      <div class="dk-card">
        <div class="dk-title"><span>Blend (2 Objects)</span></div>
        <div class="dk-row"><label>Steps</label><input id="ef-bl-steps" type="number" min="1" max="40" class="prop-input" value="8"/></div>
        <button id="ef-bl-apply" class="dk-btn primary">Blend Objects</button>
      </div>
    `;

    document.getElementById('ef-ct-apply')?.addEventListener('click', () => {
      const steps = parseInt(document.getElementById('ef-ct-steps').value, 10);
      const off = parseFloat(document.getElementById('ef-ct-off').value);
      if (!PPP.state.selectedItems.length) return showAlert('No Selection', 'Please select at least one vector object before applying Contour.');
      if (Number.isNaN(steps) || steps < 1 || steps > 30) return showAlert('Invalid Steps', 'Contour steps must be between 1 and 30.');
      if (Number.isNaN(off) || off <= 0 || off > 200) return showAlert('Invalid Offset', 'Contour offset must be between 0.1 and 200 mm.');
      PPPShaping.applyContour({
        direction: document.getElementById('ef-ct-dir').value,
        steps,
        offsetMm: off,
        fillHex: document.getElementById('ef-ct-col').value
      });
    });

    document.getElementById('ef-ds-apply')?.addEventListener('click', () => {
      if (!PPP.state.selectedItems.length) return showAlert('No Selection', 'Please select an object to apply Drop Shadow.');
      const blur = parseFloat(document.getElementById('ef-ds-blur').value);
      const opacity = parseFloat(document.getElementById('ef-ds-op').value);
      if (Number.isNaN(blur) || blur < 0 || blur > 150) return showAlert('Invalid Blur', 'Blur must be between 0 and 150.');
      if (Number.isNaN(opacity) || opacity < 0 || opacity > 1) return showAlert('Invalid Opacity', 'Opacity must be between 0 and 1.');
      PPPShaping.applyDropShadow({
        dx: parseFloat(document.getElementById('ef-ds-x').value) || 0,
        dy: parseFloat(document.getElementById('ef-ds-y').value) || 0,
        blur,
        opacity,
        color: document.getElementById('ef-ds-col').value
      });
    });

    document.getElementById('ef-clear')?.addEventListener('click', () => confirmClearEffects());
    document.getElementById('ef-bl-apply')?.addEventListener('click', () => {
      if (PPP.state.selectedItems.length !== 2) return showAlert('Blend Requires 2 Objects', 'Select exactly 2 objects on the canvas to blend them together.');
      const steps = parseInt(document.getElementById('ef-bl-steps').value, 10);
      if (Number.isNaN(steps) || steps < 1 || steps > 50) return showAlert('Invalid Steps', 'Blend steps must be between 1 and 50.');
      PPPShaping.applyBlend(steps);
    });
  }

  // ==================== PAGE TABS & RULER DRAG GUIDELINES ====================
  function renderPageTabs() {
    const list = document.getElementById('page-tabs-list');
    if (!list) return;
    list.innerHTML = PPP.state.pages.map((pg, idx) => `
      <div class="page-tab ${idx === PPP.state.activePageIndex ? 'active' : ''}" data-pg="${idx}">
        <span>${pg.name}</span>
        ${PPP.state.pages.length > 1 ? `<span class="close-pg" data-delpg="${idx}" title="Delete Page">×</span>` : ''}
      </div>
    `).join('');

    list.querySelectorAll('.page-tab').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.dataset.delpg !== undefined) {
          e.stopPropagation();
          confirmDeletePage(parseInt(e.target.dataset.delpg, 10));
          return;
        }
        PPP.switchPage(parseInt(el.dataset.pg, 10));
      });
    });

    document.getElementById('btn-add-page').onclick = () => PPP.addPage(false);

    const cur = PPP.currentPage();
    if (cur) {
      const u = PPP.state.unit;
      document.getElementById('page-size-badge').textContent = `${U.formatVal(cur.widthPx, u)} × ${U.formatVal(cur.heightPx, u)} ${u}`;
    }
  }

  function buildRulerDragGuidelines() {
    const rh = document.getElementById('ruler-h');
    const rv = document.getElementById('ruler-v');
    const canvas = document.getElementById('ppp-canvas');
    let dragAxis = null;

    rh.addEventListener('mousedown', () => { dragAxis = 'h'; });
    rv.addEventListener('mousedown', () => { dragAxis = 'v'; });

    window.addEventListener('mouseup', (e) => {
      if (!dragAxis) return;
      const r = canvas.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        const proj = paper.view.viewToProject(new paper.Point(e.clientX - r.left, e.clientY - r.top));
        PPP.addGuide(dragAxis, dragAxis === 'h' ? proj.y : proj.x);
        PPP.toast(`Added ${dragAxis === 'h' ? 'horizontal' : 'vertical'} guideline`);
      }
      dragAxis = null;
    });

    document.getElementById('ruler-corner').addEventListener('click', () => {
      const order = ['mm', 'cm', 'in', 'pt', 'px'];
      const next = order[(order.indexOf(PPP.state.unit) + 1) % order.length];
      PPP.state.unit = next;
      document.getElementById('ruler-corner').textContent = next;
      PPP.drawRulers();
      renderPropertyBar();
      renderPageTabs();
    });
  }

  // ==================== STATUS BAR ====================
  function updateStatusBar() {
    const sel = PPP.state.selectedItems;
    const stSel = document.getElementById('st-sel');
    const fillChip = document.getElementById('st-fill-chip');
    const strokeChip = document.getElementById('st-stroke-chip');
    const strokeW = document.getElementById('st-stroke-width');

    let fillVal = PPP.state.toolDefaults.fillColor;
    let strokeVal = PPP.state.toolDefaults.strokeColor;
    let wPt = PPP.state.toolDefaults.strokeWidthPt;

    if (sel.length === 1) {
      const it = sel[0];
      const u = PPP.state.unit;
      stSel.textContent = `${it.name || it.className} (${U.formatVal(it.bounds.width, u)} × ${U.formatVal(it.bounds.height, u)} ${u})`;
      fillVal = it.fillColor ? (it.fillColor.gradient ? 'linear-gradient(90deg,#339af0,#ff6b6b)' : it.fillColor.toCSS(true)) : null;
      strokeVal = it.strokeColor ? it.strokeColor.toCSS(true) : null;
      wPt = Number(U.fromPx(it.strokeWidth || 0, 'pt').toFixed(2));
    } else if (sel.length > 1) {
      stSel.textContent = `${sel.length} objects selected`;
    } else {
      stSel.textContent = 'No selection';
    }

    fillChip.style.background = fillVal || 'transparent';
    strokeChip.style.background = strokeVal || 'transparent';
    strokeW.textContent = strokeVal ? `${wPt} pt` : 'None';
  }

  // ==================== CONTEXT MENU ====================
  function showCanvasContextMenu(x, y) {
    const menu = document.getElementById('canvas-context-menu');
    const hasSel = PPP.state.selectedItems.length > 0;
    menu.style.left = `${Math.min(x, window.innerWidth - 210)}px`;
    menu.style.top = `${Math.min(y, window.innerHeight - 300)}px`;
    menu.innerHTML = `
      <div class="menu-action ${!hasSel ? 'disabled' : ''}" data-cmd="cut"><span>Cut</span><span class="menu-shortcut">Ctrl+X</span></div>
      <div class="menu-action ${!hasSel ? 'disabled' : ''}" data-cmd="copy"><span>Copy</span><span class="menu-shortcut">Ctrl+C</span></div>
      <div class="menu-action" data-cmd="paste"><span>Paste</span><span class="menu-shortcut">Ctrl+V</span></div>
      <div class="menu-action ${!hasSel ? 'disabled' : ''}" data-cmd="duplicate"><span>Duplicate</span><span class="menu-shortcut">Ctrl+D</span></div>
      <div class="menu-action ${!hasSel ? 'disabled' : ''}" data-cmd="delete"><span>Delete</span><span class="menu-shortcut">Del</span></div>
      <div class="menu-sep"></div>
      <div class="menu-action ${!hasSel ? 'disabled' : ''}" data-cmd="toFront"><span>Order: To Front</span><span class="menu-shortcut">Shift+PgUp</span></div>
      <div class="menu-action ${!hasSel ? 'disabled' : ''}" data-cmd="toBack"><span>Order: To Back</span><span class="menu-shortcut">Shift+PgDn</span></div>
      <div class="menu-sep"></div>
      <div class="menu-action ${!hasSel ? 'disabled' : ''}" data-cmd="convertToCurves"><span>Convert to Curves</span><span class="menu-shortcut">Ctrl+Q</span></div>
      <div class="menu-action ${!hasSel ? 'disabled' : ''}" data-cmd="group"><span>Group</span><span class="menu-shortcut">Ctrl+G</span></div>
      <div class="menu-action ${!hasSel ? 'disabled' : ''}" data-cmd="ungroup"><span>Ungroup</span><span class="menu-shortcut">Ctrl+U</span></div>
      <div class="menu-action ${!hasSel ? 'disabled' : ''}" data-cmd="powerClipIn"><span>PowerClip Inside</span><span class="menu-shortcut"></span></div>
      <div class="menu-action ${!hasSel ? 'disabled' : ''}" data-cmd="openOutline"><span>Outline Pen...</span><span class="menu-shortcut">F12</span></div>
    `;
    menu.classList.add('open');
    menu.querySelectorAll('.menu-action').forEach((el) => {
      el.addEventListener('click', () => {
        menu.classList.remove('open');
        runCommand(el.dataset.cmd);
      });
    });
  }

  // ==================== MODALS ====================
  function bindModals() {
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.dataset.close)?.classList.remove('open');
      });
    });

    document.getElementById('st-stroke-chip-wrap')?.addEventListener('click', openOutlineModal);

    // New Doc Preset change
    const presetSel = document.getElementById('doc-in-preset');
    presetSel?.addEventListener('change', () => {
      const p = U.PAGE_PRESETS[presetSel.value];
      if (!p) return;
      document.getElementById('doc-in-w').value = p.w;
      document.getElementById('doc-in-h').value = p.h;
      document.getElementById('doc-in-unit').value = p.unit;
      document.getElementById('doc-in-orient').value = p.w > p.h ? 'landscape' : 'portrait';
    });

    document.getElementById('btn-doc-confirm')?.addEventListener('click', () => {
      const errEl = document.getElementById('doc-in-error');
      const setErr = (msg) => {
        if (!errEl) return;
        errEl.textContent = msg || '';
        errEl.classList.toggle('show', !!msg);
      };
      const name = (document.getElementById('doc-in-name').value || '').trim();
      let w = parseFloat(document.getElementById('doc-in-w').value);
      let h = parseFloat(document.getElementById('doc-in-h').value);
      const unit = document.getElementById('doc-in-unit').value;
      const orient = document.getElementById('doc-in-orient').value;

      if (!name) return setErr('Document name cannot be empty.');
      if (Number.isNaN(w) || Number.isNaN(h) || w <= 0 || h <= 0) {
        return setErr('Width and Height must be positive numbers greater than 0.');
      }
      const wPx = U.toPx(w, unit);
      const hPx = U.toPx(h, unit);
      if (wPx > 50000 || hPx > 50000 || wPx < 10 || hPx < 10) {
        return setErr('Page size must be between 10 px and 50,000 px.');
      }
      setErr('');
      if ((orient === 'landscape' && w < h) || (orient === 'portrait' && w > h)) {
        [w, h] = [h, w];
      }
      const mode = document.getElementById('modal-doc').dataset.mode;
      if (mode === 'pageSetup') {
        PPP.setPageSize(U.toPx(w, unit), U.toPx(h, unit), unit);
        PPP.state.dirty = true;
        PPP.updateWindowTitle();
      } else {
        PPP.createNewDocument({ name, widthPx: U.toPx(w, unit), heightPx: U.toPx(h, unit), unit });
      }
      document.getElementById('modal-doc').classList.remove('open');
    });

    document.getElementById('btn-ol-apply')?.addEventListener('click', () => {
      const errEl = document.getElementById('ol-error');
      const w = parseFloat(document.getElementById('ol-width').value);
      const none = document.getElementById('ol-none').checked;
      if (!none && (Number.isNaN(w) || w < 0 || w > 200)) {
        errEl.textContent = 'Outline width must be between 0 and 200 pt.';
        errEl.classList.add('show');
        return;
      }
      errEl.classList.remove('show');
      PPP.applyOutlineProps({
        color: document.getElementById('ol-color').value,
        none,
        widthPt: Number.isNaN(w) ? 0 : w,
        style: document.getElementById('ol-style').value,
        cap: document.getElementById('ol-cap').value,
        join: document.getElementById('ol-join').value
      });
      document.getElementById('modal-outline').classList.remove('open');
    });

    document.getElementById('btn-ff-apply')?.addEventListener('click', () => {
      const sel = PPP.state.selectedItems;
      if (!sel.length) return showAlert('No Selection', 'Please select at least one object before applying Fountain Fill.');
      const type = document.getElementById('ff-type').value;
      const c1 = document.getElementById('ff-c1').value;
      const useMid = document.getElementById('ff-use-mid').checked;
      const c2 = document.getElementById('ff-c2').value;
      const c3 = document.getElementById('ff-c3').value;
      const angleDeg = parseFloat(document.getElementById('ff-angle').value) || 0;
      const stops = useMid
        ? [{ color: c1, offset: 0, opacity: 1 }, { color: c2, offset: 0.5, opacity: 1 }, { color: c3, offset: 1, opacity: 1 }]
        : [{ color: c1, offset: 0, opacity: 1 }, { color: c3, offset: 1, opacity: 1 }];

      PPP.applyGradientFill({ type, stops, angleDeg });
      document.getElementById('modal-fountain').classList.remove('open');
    });

    const syncExportModalFields = () => {
      const fmt = document.getElementById('exp-format')?.value || 'png';
      const isVector = fmt === 'svg' || fmt === 'pdf' || fmt === 'cdr' || fmt === 'eps' || fmt === 'html';
      const hasQuality = fmt === 'jpg' || fmt === 'jpeg' || fmt === 'webp';
      const hasTrans = fmt === 'png' || fmt === 'webp' || fmt === 'ico';
      const dpiRow = document.getElementById('exp-dpi-row');
      const qualRow = document.getElementById('exp-quality-row');
      const transRow = document.getElementById('exp-trans-row');
      if (dpiRow) dpiRow.style.display = (isVector || fmt === 'ico') ? 'none' : 'flex';
      if (qualRow) qualRow.style.display = hasQuality ? 'flex' : 'none';
      if (transRow) transRow.style.display = hasTrans ? 'flex' : 'none';
    };
    document.getElementById('exp-format')?.addEventListener('change', syncExportModalFields);
    document.getElementById('exp-quality')?.addEventListener('input', (e) => {
      const lbl = document.getElementById('exp-quality-lbl');
      if (lbl) lbl.textContent = `${e.target.value}%`;
    });
    syncExportModalFields();

    document.getElementById('btn-exp-go')?.addEventListener('click', async () => {
      const errEl = document.getElementById('exp-error');
      const format = document.getElementById('exp-format').value;
      const scope = document.getElementById('exp-scope').value;
      const dpi = parseInt(document.getElementById('exp-dpi').value, 10) || 300;
      const quality = (parseInt(document.getElementById('exp-quality')?.value, 10) || 92) / 100;
      const trans = document.getElementById('exp-trans').checked;
      if (scope === 'selection' && !PPP.state.selectedItems.length) {
        errEl.textContent = 'No objects are currently selected. Select objects first or choose "Current Page".';
        errEl.classList.add('show');
        return;
      }
      errEl.classList.remove('show');
      document.getElementById('modal-export').classList.remove('open');
      await performExport(format, scope, dpi, trans, quality);
    });
  }

  function openOutlineModal() {
    document.getElementById('ol-error')?.classList.remove('show');
    const sel = PPP.state.selectedItems[0];
    const d = PPP.state.toolDefaults;
    const col = sel?.strokeColor ? toHex(sel.strokeColor.toCSS(true)) : (d.strokeColor || '#000000');
    const none = sel ? !sel.strokeColor : !d.strokeColor;
    const wPt = sel ? Number(U.fromPx(sel.strokeWidth || 0, 'pt').toFixed(2)) : d.strokeWidthPt;
    document.getElementById('ol-color').value = col;
    document.getElementById('ol-none').checked = none;
    document.getElementById('ol-width').value = wPt;
    document.getElementById('modal-outline').classList.add('open');
  }

  function openFountainModal() {
    const sel = PPP.state.selectedItems[0];
    if (sel?.fillColor?.gradient) {
      const st = extractFillState(sel);
      document.getElementById('ff-type').value = st.gradType;
      document.getElementById('ff-angle').value = st.angleDeg;
      document.getElementById('ff-c1').value = st.stops[0]?.color || '#0A84FF';
      if (st.stops.length >= 3) {
        document.getElementById('ff-use-mid').checked = true;
        document.getElementById('ff-c2').value = st.stops[Math.floor(st.stops.length / 2)].color;
      } else {
        document.getElementById('ff-use-mid').checked = false;
      }
      document.getElementById('ff-c3').value = st.stops[st.stops.length - 1]?.color || '#FF453A';
    }
    document.getElementById('modal-fountain').classList.add('open');
  }

  async function performExport(format, scope = 'page', dpi = 300, transparent = true, quality = 0.92, targetPathOverride = null) {
    const baseName = PPP.state.docName.replace(/\.[^.]+$/, '');
    if (!window.pppAPI?.exportFile) {
      await showAlert('Export Unavailable', 'Export API is not available.');
      return false;
    }
    try {
      const fmt = String(format || 'png').toLowerCase();
      let payload;
      if (fmt === 'svg') {
        const { svgString } = PPP.buildExportSVG(scope);
        payload = { format: 'svg', data: svgString, suggestedName: `${baseName}.svg`, targetPathOverride };
      } else if (fmt === 'pdf' || fmt === 'cdr') {
        const { svgString, bounds } = PPP.buildExportSVG(scope);
        payload = {
          format: fmt,
          data: svgString,
          suggestedName: `${baseName}.${fmt}`,
          widthIn: bounds.width / 96,
          heightIn: bounds.height / 96,
          targetPathOverride
        };
      } else if (fmt === 'eps') {
        const epsData = PPP.buildExportEPS(scope);
        payload = { format: 'eps', data: epsData, suggestedName: `${baseName}.eps`, targetPathOverride };
      } else if (fmt === 'html') {
        const htmlData = PPP.buildExportHTML(scope);
        payload = { format: 'html', data: htmlData, suggestedName: `${baseName}.html`, targetPathOverride };
      } else {
        const dataUrl = await PPP.renderRasterDataURL(fmt, scope, dpi, transparent, quality);
        payload = { format: fmt, data: dataUrl, suggestedName: `${baseName}.${fmt}`, targetPathOverride };
      }
      const res = await window.pppAPI.exportFile(payload);
      if (!res) return false;
      if (res.error) throw new Error(res.error);
      const actionLabel = fmt === 'pdf'
        ? 'Published PDF'
        : fmt === 'cdr'
          ? 'Exported CorelDRAW Vector (.cdr)'
          : `Exported ${fmt.toUpperCase()}`;
      PPP.toast(`${actionLabel}: ${res.filePath}`);
      return true;
    } catch (err) {
      await showAlert('Export Failed', `Could not export ${String(format).toUpperCase()}: ${err.message}`);
      return false;
    }
  }

  // ==================== CONFIRMATIONS, GUARDS & DRAG-DROP ====================
  function showConfirm({ title = 'Confirm', message = '', buttons = [], checkboxLabel = '' }) {
    return new Promise((resolve) => {
      const modal = document.getElementById('modal-confirm');
      const titleEl = document.getElementById('cf-title');
      const msgEl = document.getElementById('cf-message');
      const optWrap = document.getElementById('cf-opt-wrap');
      const optCheck = document.getElementById('cf-opt-check');
      const optLabel = document.getElementById('cf-opt-label');
      const footer = document.getElementById('cf-footer');
      const xBtn = document.getElementById('cf-x');

      titleEl.textContent = title;
      msgEl.textContent = message;
      optCheck.checked = false;
      if (checkboxLabel) {
        optLabel.textContent = checkboxLabel;
        optWrap.style.display = 'flex';
      } else {
        optWrap.style.display = 'none';
      }

      footer.innerHTML = buttons.map((b) => `
        <button class="dk-btn ${b.variant || ''}" data-cf-act="${b.id}">${b.label}</button>
      `).join('');

      const finish = (action) => {
        modal.classList.remove('open');
        resolve({ action, checked: optCheck.checked });
      };

      xBtn.onclick = () => finish('cancel');
      footer.querySelectorAll('[data-cf-act]').forEach((btn) => {
        btn.addEventListener('click', () => finish(btn.dataset.cfAct));
      });
      modal.classList.add('open');
    });
  }

  async function showAlert(title, message) {
    await showConfirm({
      title,
      message,
      buttons: [{ id: 'ok', label: 'OK', variant: 'primary' }]
    });
  }

  async function saveProjectFlow(saveAs = false) {
    if (!window.pppAPI?.saveProject) return false;
    const content = PPP.serializeProject();
    const res = await window.pppAPI.saveProject({
      content,
      filePath: saveAs ? null : PPP.state.filePath,
      suggestedName: PPP.state.docName
    });
    if (!res) return false;
    if (res.error) {
      await showAlert('Save Error', `Could not save file: ${res.error}`);
      return false;
    }
    if (res.exportAsFormat && res.targetPath) {
      const ok = await performExport(res.exportAsFormat, 'page', 300, true, 0.94, res.targetPath);
      if (ok && res.exportAsFormat === 'cdr') {
        PPP.state.filePath = res.targetPath;
        PPP.state.docName = res.name;
        PPP.state.dirty = false;
        PPP.updateWindowTitle();
      }
      return ok;
    }
    PPP.state.filePath = res.filePath;
    PPP.state.docName = res.name;
    PPP.state.dirty = false;
    PPP.updateWindowTitle();
    PPP.toast(`Saved ${res.name}`);
    return true;
  }

  async function guardUnsavedChanges(intent = 'continue') {
    if (!PPP.state.dirty) return true;
    const isQuit = intent === 'quit';
    const { action } = await showConfirm({
      title: isQuit ? 'Save Changes Before Closing?' : 'Unsaved Changes',
      message: `Document "${PPP.state.docName}" has unsaved changes. Do you want to save them before ${isQuit ? 'quitting' : 'continuing'}?`,
      buttons: [
        { id: 'cancel', label: 'Cancel' },
        { id: 'discard', label: 'Discard Changes', variant: 'danger' },
        { id: 'save', label: isQuit ? 'Save & Quit' : 'Save First', variant: 'primary' }
      ]
    });
    if (action === 'cancel') return false;
    if (action === 'discard') {
      PPP.state.dirty = false;
      PPP.updateWindowTitle();
      return true;
    }
    if (action === 'save') {
      return await saveProjectFlow(false);
    }
    return false;
  }

  async function confirmDeleteSelected() {
    if (!PPP.state.selectedItems.length) return PPP.toast('No object selected to delete');
    PPPShaping.deleteSelected();
  }

  async function confirmDeletePage(idx) {
    if (PPP.state.pages.length <= 1) {
      return showAlert('Cannot Delete Page', 'A document must contain at least one page.');
    }
    const pg = PPP.state.pages[idx];
    if (!pg) return;
    const { action } = await showConfirm({
      title: 'Delete Page?',
      message: `Delete "${pg.name}"? All artwork and guidelines on this page will be removed.`,
      buttons: [
        { id: 'cancel', label: 'Cancel' },
        { id: 'delete', label: 'Delete Page', variant: 'danger' }
      ]
    });
    if (action === 'delete') {
      PPP.deletePage(idx);
      PPP.state.dirty = true;
      PPP.updateWindowTitle();
    }
  }

  async function confirmClearGuides() {
    const pg = PPP.currentPage();
    if (!pg || !pg.guides.length) return PPP.toast('No guidelines on this page');
    const { action } = await showConfirm({
      title: 'Clear All Guidelines?',
      message: `Remove all ${pg.guides.length} guideline(s) from "${pg.name}"?`,
      buttons: [
        { id: 'cancel', label: 'Cancel' },
        { id: 'clear', label: 'Clear All', variant: 'danger' }
      ]
    });
    if (action === 'clear') PPP.clearGuides();
  }

  async function confirmClearEffects() {
    if (!PPP.state.selectedItems.length) return showAlert('No Selection', 'Select an object to clear its effects.');
    const { action } = await showConfirm({
      title: 'Clear Effects?',
      message: 'Remove Drop Shadow and Transparency effects from the selected object(s)?',
      buttons: [
        { id: 'cancel', label: 'Cancel' },
        { id: 'clear', label: 'Clear Effects', variant: 'danger' }
      ]
    });
    if (action === 'clear') PPPShaping.clearEffects();
  }

  function bindDragAndDrop() {
    const overlay = document.getElementById('drop-overlay');
    const canvas = document.getElementById('ppp-canvas');
    let dragDepth = 0;

    window.addEventListener('dragenter', (e) => {
      if (!e.dataTransfer?.types?.includes('Files')) return;
      e.preventDefault();
      dragDepth++;
      overlay?.classList.add('active');
    });

    window.addEventListener('dragover', (e) => {
      if (!e.dataTransfer?.types?.includes('Files')) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    });

    window.addEventListener('dragleave', (e) => {
      if (!e.dataTransfer?.types?.includes('Files')) return;
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) overlay?.classList.remove('active');
    });

    window.addEventListener('drop', async (e) => {
      if (!e.dataTransfer?.files?.length) return;
      e.preventDefault();
      dragDepth = 0;
      overlay?.classList.remove('active');

      // Compute drop position in document space if dropped over canvas
      let dropPt = null;
      const r = canvas.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        dropPt = paper.view.viewToProject(new paper.Point(e.clientX - r.left, e.clientY - r.top));
      }

      const files = Array.from(e.dataTransfer.files);
      const fontPathsToImport = [];
      const unsupported = [];
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const ext = (f.name.split('.').pop() || '').toLowerCase();
        const offsetPt = dropPt ? dropPt.add([i * 18, i * 18]) : null;
        try {
          if (['ttf', 'otf', 'woff', 'woff2'].includes(ext)) {
            const realPath = window.pppAPI?.getPathForFile ? window.pppAPI.getPathForFile(f) : null;
            if (realPath) fontPathsToImport.push(realPath);
            else unsupported.push(f.name);
          } else if (['ppp', 'cdr', 'cdrproj', 'pdf', 'json'].includes(ext)) {
            const ok = await guardUnsavedChanges('open');
            if (!ok) continue;
            const realPath = window.pppAPI?.getPathForFile ? window.pppAPI.getPathForFile(f) : null;
            let payload = null;
            if (window.pppAPI?.inspectVectorBuffer) {
              const ab = await f.arrayBuffer();
              payload = await window.pppAPI.inspectVectorBuffer(new Uint8Array(ab), f.name, realPath);
            } else if (ext === 'pdf') {
              const ab = await f.arrayBuffer();
              await PPP.openOrImportPDFBytes(new Uint8Array(ab), { mode: 'open', filePath: realPath, name: f.name });
              continue;
            } else {
              payload = { kind: 'project', filePath: realPath, name: f.name, content: await f.text() };
            }
            if (payload?.error) {
              await showAlert('Could Not Open File', payload.error);
              continue;
            }
            await handleOpenedPayload(payload, { mode: 'open', dropPt: offsetPt });
          } else if (ext === 'svg') {
            const text = await f.text();
            PPP.importSVGContent(text, offsetPt, f.name);
          } else if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp'].includes(ext)) {
            const dataUrl = await readFileAsDataURL(f);
            PPP.importImageDataUrl(dataUrl, f.name, offsetPt);
          } else {
            unsupported.push(f.name);
          }
        } catch (err) {
          await showAlert('Import Failed', `Could not load "${f.name}": ${err.message}`);
        }
      }
      if (fontPathsToImport.length) {
        await importFontsFlow(fontPathsToImport);
      }
      if (unsupported.length) {
        await showAlert(
          'Unsupported File Type',
          `Skipped unsupported file(s): ${unsupported.join(', ')}.\n\nSupported formats: .ppp, .cdr, .pdf, .svg, .png, .jpg, .jpeg, .webp, .gif, .bmp, .ttf, .otf, .woff, .woff2`
        );
      }
    });

    // Direct Ctrl+V Image Paste from system clipboard (e.g. screenshots)
    window.addEventListener('paste', async (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type && item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            e.preventDefault();
            const dataUrl = await readFileAsDataURL(blob);
            PPP.importImageDataUrl(dataUrl, 'Pasted Image');
            return;
          }
        }
      }
    });
  }

  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Failed to read file bytes'));
      reader.readAsDataURL(file);
    });
  }

  function base64ToUint8Array(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  async function handleOpenedPayload(res, { mode = 'open', dropPt = null } = {}) {
    if (!res) return;
    if (res.kind === 'project') {
      if (mode === 'open') {
        PPP.loadProjectJSON(res.content, res.filePath, res.name);
      } else {
        const parsed = JSON.parse(res.content);
        const pgData = parsed?.pages?.[0];
        if (!pgData?.artJSON) throw new Error('Project contains no importable artwork.');
        const tmp = new paper.Group({ insert: false });
        tmp.importJSON(pgData.artJSON);
        const art = PPP.getArtLayer();
        art.activate();
        const kids = tmp.children ? [...tmp.children] : [];
        kids.forEach((c) => art.addChild(c));
        tmp.remove();
        if (kids.length) {
          PPP.setSelection(kids);
          PPP.pushHistory();
          PPP.emit('objectsChanged');
        }
        PPP.toast(`Imported ${res.name}`);
      }
    } else if (res.kind === 'pdf') {
      const bytes = base64ToUint8Array(res.dataBase64);
      await PPP.openOrImportPDFBytes(bytes, { mode, filePath: res.filePath, name: res.name, dropPt });
    } else if (res.kind === 'svg') {
      if (mode === 'open') {
        PPP.createNewDocument({ name: res.name || 'Imported.ppp' });
        PPP.state.dirty = false;
        PPP.updateWindowTitle();
      }
      PPP.importSVGContent(res.content, mode === 'open' ? null : dropPt, res.name);
    } else if (res.kind === 'image') {
      PPP.importImageDataUrl(res.dataUrl, res.name, dropPt);
    } else if (res.kind === 'cdr-extracted') {
      if (mode === 'open') {
        PPP.createNewDocument({ name: res.name || 'Imported.ppp' });
      }
      const imgs = res.images || [];
      if (imgs.length) {
        const primary = imgs.filter((im) => !im.isPreview);
        const list = primary.length ? primary : [imgs[0]];
        list.forEach((im, idx) => {
          PPP.importImageDataUrl(im.dataUrl, im.name || res.name, dropPt ? dropPt.add([idx * 16, idx * 16]) : null);
        });
        PPP.toast(`Imported embedded image(s) from ${res.name}`);
      }
    } else {
      throw new Error(`Unsupported file type: ${res.kind || 'unknown'}`);
    }
  }

  // ==================== COMMANDS & SHORTCUTS ====================
  async function runCommand(cmd) {
    switch (cmd) {
      case 'new': {
        const ok = await guardUnsavedChanges('new');
        if (!ok) break;
        document.getElementById('doc-in-error')?.classList.remove('show');
        document.getElementById('modal-doc-title').textContent = 'Create a New Document';
        document.getElementById('modal-doc').dataset.mode = 'new';
        document.getElementById('modal-doc').classList.add('open');
        break;
      }
      case 'docSettings':
        document.getElementById('doc-in-error')?.classList.remove('show');
        document.getElementById('modal-doc-title').textContent = 'Page Setup';
        document.getElementById('modal-doc').dataset.mode = 'pageSetup';
        document.getElementById('modal-doc').classList.add('open');
        break;
      case 'open': {
        const ok = await guardUnsavedChanges('open');
        if (!ok) break;
        const res = await window.pppAPI.openProject();
        if (!res) break;
        if (res.error) return showAlert('Open Error', res.error);
        try {
          await handleOpenedPayload(res, { mode: 'open' });
        } catch (err) {
          await showAlert('Invalid File', `Could not parse "${res.name}": ${err.message}`);
        }
        break;
      }
      case 'save':
        await saveProjectFlow(false);
        break;
      case 'saveAs':
        await saveProjectFlow(true);
        break;
      case 'import': {
        const res = await window.pppAPI.importFile();
        if (!res) break;
        const list = Array.isArray(res) ? res : [res];
        for (const item of list) {
          if (item.error) { await showAlert('Import Error', `${item.name}: ${item.error}`); continue; }
          try {
            await handleOpenedPayload(item, { mode: 'import' });
          } catch (err) {
            await showAlert('Import Error', `${item.name}: ${err.message}`);
          }
        }
        break;
      }
      case 'export':
        document.getElementById('exp-error')?.classList.remove('show');
        document.getElementById('modal-export').classList.add('open');
        break;
      case 'exportPDF':
        await performExport('pdf', 'page');
        break;
      case 'undo': PPP.undo(); break;
      case 'redo': PPP.redo(); break;
      case 'cut': PPPShaping.cutSelected(); break;
      case 'copy': PPPShaping.copySelected(); break;
      case 'paste': PPPShaping.pasteClipboard(); break;
      case 'duplicate': PPPShaping.duplicateSelected(); break;
      case 'delete': await confirmDeleteSelected(); break;
      case 'selectAll': PPP.setSelection(PPP.getArtItems()); break;
      case 'deselectAll': PPP.clearSelection(); break;
      case 'viewEnhanced': PPP.applyViewMode('enhanced'); break;
      case 'viewNormal': PPP.applyViewMode('normal'); break;
      case 'viewWireframe': PPP.applyViewMode('wireframe'); break;
      case 'zoomPage': PPP.zoomToPage(); break;
      case 'zoomAll': PPP.zoomToAllObjects(); break;
      case 'zoomSelection': PPP.zoomToSelection(); break;
      case 'zoom100': PPP.setZoom(1); break;
      case 'fullscreenPreview':
        if (!document.fullscreenElement) document.documentElement.requestFullscreen();
        else document.exitFullscreen();
        break;
      case 'toggleRulers': PPP.state.showRulers = !PPP.state.showRulers; PPP.drawRulers(); buildStandardToolbar(); break;
      case 'toggleGrid': PPP.state.showGrid = !PPP.state.showGrid; PPP.renderBackdrop(); buildStandardToolbar(); break;
      case 'toggleGuides': PPP.state.showGuides = !PPP.state.showGuides; PPP.renderGuides(); buildStandardToolbar(); break;
      case 'clearGuides': await confirmClearGuides(); break;
      case 'snapGrid': PPP.state.snapGrid = !PPP.state.snapGrid; buildStandardToolbar(); break;
      case 'snapGuides': PPP.state.snapGuides = !PPP.state.snapGuides; buildStandardToolbar(); break;
      case 'snapObjects': PPP.state.snapObjects = !PPP.state.snapObjects; buildStandardToolbar(); break;
      case 'snapPage': PPP.state.snapPage = !PPP.state.snapPage; buildStandardToolbar(); break;
      case 'addPage': PPP.addPage(false); break;
      case 'dupPage': PPP.addPage(true); break;
      case 'renamePage': {
        const cur = PPP.currentPage();
        const name = prompt('Rename page:', cur.name);
        if (name && name.trim()) { cur.name = name.trim(); renderPageTabs(); }
        break;
      }
      case 'deletePage': await confirmDeletePage(PPP.state.activePageIndex); break;
      case 'switchOrientation': PPP.switchPageOrientation(); break;
      case 'group': PPPShaping.groupSelected(); break;
      case 'ungroup': PPPShaping.ungroupSelected(); break;
      case 'toFront': PPPShaping.order('front'); break;
      case 'toBack': PPPShaping.order('back'); break;
      case 'forwardOne': PPPShaping.order('forward'); break;
      case 'backOne': PPPShaping.order('backward'); break;
      case 'centerPage': PPPShaping.align('centerPage', true); break;
      case 'openAlignDocker': openDocker('align'); break;
      case 'weld': PPPShaping.booleanOp('weld'); break;
      case 'trim': PPPShaping.booleanOp('trim'); break;
      case 'intersect': PPPShaping.booleanOp('intersect'); break;
      case 'simplify': PPPShaping.booleanOp('simplify'); break;
      case 'frontMinusBack': PPPShaping.booleanOp('frontMinusBack'); break;
      case 'backMinusFront': PPPShaping.booleanOp('backMinusFront'); break;
      case 'boundary': PPPShaping.booleanOp('boundary'); break;
      case 'powerClipIn': PPPShaping.powerClipPlaceInside(); break;
      case 'powerClipOut': PPPShaping.powerClipExtract(); break;
      case 'combine': PPPShaping.combineSelected(); break;
      case 'breakApart': PPPShaping.breakApartSelected(); break;
      case 'convertToCurves': await PPPShaping.convertToCurves(); break;
      case 'outlineToObject': PPPShaping.convertOutlineToObject(); break;
      case 'toggleLock':
        PPP.state.selectedItems.forEach((it) => { it.locked = !it.locked; });
        PPP.clearSelection();
        renderObjectsDocker();
        break;
      case 'toolContour': openDocker('effects'); PPPTools.setTool('contour'); break;
      case 'toolDropShadow': openDocker('effects'); PPPTools.setTool('dropShadow'); break;
      case 'toolBlend': openDocker('effects'); PPPTools.setTool('blend'); break;
      case 'clearEffects': await confirmClearEffects(); break;
      case 'openFountain': openFountainModal(); break;
      case 'openOutline': openOutlineModal(); break;
      case 'fitTextToPath': PPPShaping.fitTextToPath(); break;
      case 'straightenText':
        PPP.state.selectedItems.forEach((it) => { if (it instanceof paper.PointText) it.rotation = 0; });
        PPP.renderOverlay();
        break;
      case 'importFonts':
        await importFontsFlow();
        break;
      case 'dockerObjects': openDocker('objects'); break;
      case 'dockerProperties': openDocker('properties'); break;
      case 'dockerAlign': openDocker('align'); break;
      case 'dockerEffects': openDocker('effects'); break;
      case 'toggleTheme': document.body.classList.toggle('theme-light'); PPP.drawRulers(); break;
      case 'loadSample': {
        if (PPP.state.dirty && !(await guardUnsavedChanges('loadSample'))) break;
        loadSamplePoster();
        break;
      }
      case 'showShortcuts': showShortcutsModal(); break;
      case 'showAbout': showAboutModal(); break;
    }
  }

  function bindShortcuts() {
    window.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (document.activeElement?.tagName === 'BUTTON' && (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key))) {
        document.activeElement.blur();
      }
      const k = e.key.toLowerCase();
      const ctrl = e.ctrlKey || e.metaKey;
      const shift = e.shiftKey;

      if (ctrl && !shift && k === 'n') { e.preventDefault(); runCommand('new'); }
      else if (ctrl && !shift && k === 'o') { e.preventDefault(); runCommand('open'); }
      else if (ctrl && !shift && k === 's') { e.preventDefault(); runCommand('save'); }
      else if (ctrl && shift && k === 's') { e.preventDefault(); runCommand('saveAs'); }
      else if (ctrl && !shift && k === 'i') { e.preventDefault(); runCommand('import'); }
      else if (ctrl && !shift && k === 'e') { e.preventDefault(); runCommand('export'); }
      else if (ctrl && !shift && k === 'z') { e.preventDefault(); PPP.undo(); }
      else if ((ctrl && shift && k === 'z') || (ctrl && k === 'y')) { e.preventDefault(); PPP.redo(); }
      else if (ctrl && k === 'x') { e.preventDefault(); PPPShaping.cutSelected(); }
      else if (ctrl && k === 'c') { e.preventDefault(); PPPShaping.copySelected(); }
      else if (ctrl && k === 'v') { e.preventDefault(); PPPShaping.pasteClipboard(); }
      else if (ctrl && k === 'd') { e.preventDefault(); PPPShaping.duplicateSelected(); }
      else if (ctrl && k === 'a') { e.preventDefault(); runCommand('selectAll'); }
      else if (ctrl && k === 'g') { e.preventDefault(); PPPShaping.groupSelected(); }
      else if (ctrl && k === 'u') { e.preventDefault(); PPPShaping.ungroupSelected(); }
      else if (ctrl && k === 'l') { e.preventDefault(); PPPShaping.combineSelected(); }
      else if (ctrl && shift && k === 'k') { e.preventDefault(); PPPShaping.breakApartSelected(); }
      else if (ctrl && !shift && k === 'k') {
        e.preventDefault();
        document.getElementById('mac-search-input')?.focus();
      }
      else if (ctrl && !shift && k === 'q') { e.preventDefault(); runCommand('convertToCurves'); }
      else if (ctrl && shift && k === 'q') { e.preventDefault(); PPPShaping.convertOutlineToObject(); }
      else if (ctrl && shift && k === 'a') { e.preventDefault(); openDocker('align'); }
      else if (ctrl && e.key === 'F9') { e.preventDefault(); openDocker('effects'); }
      else if (e.altKey && e.key === 'Enter') { e.preventDefault(); openDocker('properties'); }
      else if (shift && e.key === 'PageUp') { e.preventDefault(); PPPShaping.order('front'); }
      else if (shift && e.key === 'PageDown') { e.preventDefault(); PPPShaping.order('back'); }
      else if (ctrl && e.key === 'PageUp') { e.preventDefault(); PPPShaping.order('forward'); }
      else if (ctrl && e.key === 'PageDown') { e.preventDefault(); PPPShaping.order('backward'); }
      else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        if (PPPTools.getActiveTool() === 'shape' && PPPTools.getSelectedNodes().length > 0) {
          PPPTools.nodeAction('deleteNode');
        } else {
          confirmDeleteSelected();
        }
      }
      else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        const step = shift ? 10 : 1;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        if (PPPTools.nudgeSelection(dx, dy)) {
          e.preventDefault();
        }
      }
      else if (ctrl && (e.key === '=' || e.key === '+')) { e.preventDefault(); PPP.setZoom(paper.view.zoom * 1.2); }
      else if (ctrl && e.key === '-') { e.preventDefault(); PPP.setZoom(paper.view.zoom / 1.2); }
      else if (ctrl && e.key === '0') { e.preventDefault(); PPP.zoomToPage(); }
      else if (e.key === 'Escape') {
        if (PPPTools.getActiveTool() === 'shape') {
          PPPTools.setTool('pick');
        } else {
          PPPTools.finishMultiPointPath(false);
          PPP.clearSelection();
        }
      } else if (e.key === 'Enter') {
        if (PPPTools.getActiveTool() === 'shape') PPPTools.setTool('pick');
        else if (PPPTools.getActiveTool() === 'crop') PPPTools.executeCrop();
        else PPPTools.finishMultiPointPath(false);
      } else if (e.key === ' ' && !ctrl) { e.preventDefault(); }
      else if (e.key === 'F4' && shift) { e.preventDefault(); PPP.zoomToPage(); }
      else if (e.key === 'F4') { e.preventDefault(); PPP.zoomToAllObjects(); }
      else if (e.key === 'F2' && shift) { e.preventDefault(); PPP.zoomToSelection(); }
      else if (e.key === 'F5' && shift) { e.preventDefault(); PPPTools.setTool('bezier'); }
      else if (e.key === 'F5') { e.preventDefault(); PPPTools.setTool('freehand'); }
      else if (e.key === 'F6') { e.preventDefault(); PPPTools.setTool('rectangle'); }
      else if (e.key === 'F7') { e.preventDefault(); PPPTools.setTool('ellipse'); }
      else if (e.key === 'F8') { e.preventDefault(); PPPTools.setTool('text'); }
      else if (e.key === 'F9') { e.preventDefault(); runCommand('fullscreenPreview'); }
      else if (e.key === 'F10') { e.preventDefault(); PPPTools.setTool('shape'); }
      else if (e.key === 'F11') { e.preventDefault(); openFountainModal(); }
      else if (e.key === 'F12') { e.preventDefault(); openOutlineModal(); }
      else if (!ctrl && !e.altKey && k === 'v') { PPPTools.setTool('pick'); }
      else if (!ctrl && !e.altKey && k === 'p') { PPPShaping.align('centerPage', true); }
      else if (!ctrl && !e.altKey && k === 'z') { PPPTools.setTool('zoom'); }
      else if (!ctrl && !e.altKey && k === 'h') { PPPTools.setTool('pan'); }
      else if (!ctrl && !e.altKey && k === 'y') { PPPTools.setTool('polygon'); }
      else if (!ctrl && !e.altKey && k === 'g') { PPPTools.setTool('interactiveFill'); }
      else if (!ctrl && !e.altKey && k === 'c') { PPPTools.setTool('knife'); }
      else if (!ctrl && !e.altKey && k === 'x') { PPPTools.setTool('eraser'); }
    });
  }

  async function loadSamplePoster() {
    const pg = PPP.currentPage();
    const cx = pg.widthPx / 2;
    const cy = pg.heightPx / 2;
    const w = Math.min(pg.widthPx * 0.84, 660);
    const h = Math.min(pg.heightPx * 0.84, 920);
    const s = Math.min(w / 620, h / 880);
    const art = PPP.getArtLayer();
    art.activate();

    // Pre-warm designer & Devanagari fonts for the demo poster
    if (window.PPPFonts?.ensureFontLoaded) {
      Promise.all([
        window.PPPFonts.ensureFontLoaded('Syne'),
        window.PPPFonts.ensureFontLoaded('Space Grotesk'),
        window.PPPFonts.ensureFontLoaded('Plus Jakarta Sans'),
        window.PPPFonts.ensureFontLoaded('Noto Sans Devanagari')
      ]).then(() => {
        if (window.paper?.view) window.paper.view.update();
      });
    }

    // 1. Midnight Indigo Poster Backdrop
    const bg = new paper.Path.Rectangle({
      center: [cx, cy],
      size: [w, h],
      radius: 28 * s,
      fillColor: {
        gradient: { stops: ['#080D1E', '#131C3B', '#211442'] },
        origin: [cx - w * 0.45, cy - h * 0.48],
        destination: [cx + w * 0.45, cy + h * 0.48]
      },
      strokeColor: '#38BDF8',
      strokeWidth: 2.5,
      shadowColor: new paper.Color(0, 0, 0, 0.45),
      shadowBlur: 24,
      shadowOffset: new paper.Point(0, 12),
      name: 'Poster Backdrop'
    });

    // 2. Ambient Glow Orbs
    const glowTop = new paper.Path.Circle({
      center: [cx + w * 0.28, cy - h * 0.28],
      radius: 170 * s,
      fillColor: {
        gradient: { stops: ['rgba(251, 113, 133, 0.34)', 'rgba(251, 113, 133, 0)'], radial: true },
        origin: [cx + w * 0.28, cy - h * 0.28],
        destination: [cx + w * 0.28 + 170 * s, cy - h * 0.28]
      },
      name: 'Coral Glow Orb'
    });

    const glowBot = new paper.Path.Circle({
      center: [cx - w * 0.28, cy + h * 0.24],
      radius: 185 * s,
      fillColor: {
        gradient: { stops: ['rgba(34, 211, 238, 0.30)', 'rgba(34, 211, 238, 0)'], radial: true },
        origin: [cx - w * 0.28, cy + h * 0.24],
        destination: [cx - w * 0.28 + 185 * s, cy + h * 0.24]
      },
      name: 'Cyan Glow Orb'
    });

    // 3. Sweeping Editable Bezier Ribbon (demonstrates F10 Node Editing)
    const ribbon = new paper.Path({
      segments: [
        [cx - w * 0.42, cy - 38 * s],
        [cx - w * 0.14, cy - 118 * s],
        [cx + w * 0.16, cy + 42 * s],
        [cx + w * 0.42, cy - 48 * s]
      ],
      strokeColor: {
        gradient: { stops: ['#22D3EE', '#818CF8', '#FB7185'] },
        origin: [cx - w * 0.42, cy - 40 * s],
        destination: [cx + w * 0.42, cy - 40 * s]
      },
      strokeWidth: 14 * s,
      strokeCap: 'round',
      opacity: 0.88,
      name: 'Bezier Wave Ribbon'
    });
    ribbon.smooth({ type: 'continuous' });

    // 4. Precision Orbital Halo & Geometric Emblem Centerpiece
    const emblemY = cy - 125 * s;
    const haloOuter = new paper.Path.Circle({
      center: [cx, emblemY],
      radius: 146 * s,
      strokeColor: 'rgba(56, 189, 248, 0.45)',
      strokeWidth: 1.5,
      dashArray: [8 * s, 7 * s],
      name: 'Orbital Halo'
    });

    const emblemBase = new paper.Path.Circle({
      center: [cx, emblemY],
      radius: 112 * s,
      fillColor: {
        gradient: { stops: ['#172554', '#0F172A'], radial: true },
        origin: [cx, emblemY],
        destination: [cx + 112 * s, emblemY]
      },
      strokeColor: '#38BDF8',
      strokeWidth: 3,
      shadowColor: new paper.Color(0.05, 0.52, 0.98, 0.38),
      shadowBlur: 26,
      shadowOffset: new paper.Point(0, 10),
      name: 'Emblem Medallion'
    });

    const prismStar = new paper.Path.Star({
      center: [cx, emblemY],
      points: 8,
      radius1: 78 * s,
      radius2: 36 * s,
      fillColor: {
        gradient: { stops: ['#FBBF24', '#FB7185'] },
        origin: [cx - 65 * s, emblemY - 65 * s],
        destination: [cx + 65 * s, emblemY + 65 * s]
      },
      strokeColor: '#FFFFFF',
      strokeWidth: 2,
      name: 'Prism Starburst'
    });

    const coreDiamond = new paper.Path.RegularPolygon({
      center: [cx, emblemY],
      sides: 4,
      radius: 26 * s,
      fillColor: '#FFFFFF',
      strokeColor: '#0F172A',
      strokeWidth: 2,
      name: 'Center Diamond'
    });

    // 5. Top Studio Badge Pill
    const badgeY = cy - 332 * s;
    const badgePill = new paper.Path.Rectangle({
      center: [cx, badgeY],
      size: [244 * s, 30 * s],
      radius: 15 * s,
      fillColor: 'rgba(56, 189, 248, 0.14)',
      strokeColor: '#38BDF8',
      strokeWidth: 1.2,
      name: 'Edition Pill'
    });

    const badgeText = new paper.PointText({
      point: [cx, badgeY + 4.5 * s],
      content: 'VECTOR STUDIO  •  EDITION 1.5',
      justification: 'center',
      fontFamily: 'Space Grotesk',
      fontSize: 12 * s,
      fontWeight: 'bold',
      fillColor: '#7DD3FC',
      name: 'Edition Label'
    });

    // 6. Designer & Bilingual Typography Showcase
    const title1 = new paper.PointText({
      point: [cx, cy + 72 * s],
      content: 'PERFECTION',
      justification: 'center',
      fontFamily: 'Syne',
      fontSize: 44 * s,
      fontWeight: 'bold',
      fillColor: '#FFFFFF',
      name: 'Hero Title'
    });

    const title2 = new paper.PointText({
      point: [cx, cy + 124 * s],
      content: 'PER PIXEL',
      justification: 'center',
      fontFamily: 'Syne',
      fontSize: 44 * s,
      fontWeight: 'bold',
      fillColor: {
        gradient: { stops: ['#38BDF8', '#A78BFA', '#FB7185'] },
        origin: [cx - 180 * s, cy + 124 * s],
        destination: [cx + 180 * s, cy + 124 * s]
      },
      name: 'Hero Accent Title'
    });

    const hindiLine = new paper.PointText({
      point: [cx, cy + 168 * s],
      content: 'सृजन  •  कला  •  डिज़ाइन',
      justification: 'center',
      fontFamily: 'Noto Sans Devanagari',
      fontSize: 21 * s,
      fontWeight: 'bold',
      fillColor: '#FCD34D',
      name: 'Devanagari Showcase'
    });

    const sub = new paper.PointText({
      point: [cx, cy + 206 * s],
      content: 'Bezier Node Editing (F10)  •  Boolean Shaping  •  Convert to Curves (Ctrl+Q)',
      justification: 'center',
      fontFamily: 'Plus Jakarta Sans',
      fontSize: 12 * s,
      fillColor: '#CBD5E1',
      name: 'Studio Subtitle'
    });

    // 7. Curated Color Swatch Strip
    const swatchColors = ['#38BDF8', '#818CF8', '#FB7185', '#FBBF24', '#34D399'];
    const swatchY = cy + 256 * s;
    const swatchItems = swatchColors.map((hex, i) => {
      const sx = cx + (i - 2) * 44 * s;
      return new paper.Path.Rectangle({
        center: [sx, swatchY],
        size: [30 * s, 18 * s],
        radius: 6 * s,
        fillColor: hex,
        strokeColor: 'rgba(255,255,255,0.4)',
        strokeWidth: 1,
        name: `Swatch ${hex}`
      });
    });

    // 8. Bottom Feature Vector Cards (Overlapping Boolean Circles + Editable Curve)
    const cardY = cy + 332 * s;
    const leftCard = new paper.Path.Rectangle({
      center: [cx - 132 * s, cardY],
      size: [240 * s, 82 * s],
      radius: 14 * s,
      fillColor: 'rgba(255, 255, 255, 0.06)',
      strokeColor: 'rgba(148, 163, 184, 0.3)',
      strokeWidth: 1,
      name: 'Card: Boolean Shapes'
    });
    const boolA = new paper.Path.Circle({
      center: [cx - 210 * s, cardY],
      radius: 18 * s,
      fillColor: 'rgba(56, 189, 248, 0.85)',
      strokeColor: '#FFFFFF',
      strokeWidth: 1.5,
      name: 'Boolean Circle A'
    });
    const boolB = new paper.Path.Circle({
      center: [cx - 188 * s, cardY],
      radius: 18 * s,
      fillColor: 'rgba(251, 113, 133, 0.85)',
      strokeColor: '#FFFFFF',
      strokeWidth: 1.5,
      name: 'Boolean Circle B'
    });
    const leftLabel = new paper.PointText({
      point: [cx - 156 * s, cardY - 4 * s],
      content: 'Weld & Trim',
      fontFamily: 'Plus Jakarta Sans',
      fontSize: 13 * s,
      fontWeight: 'bold',
      fillColor: '#F8FAFC',
      name: 'Card Label: Weld'
    });
    const leftSub = new paper.PointText({
      point: [cx - 156 * s, cardY + 14 * s],
      content: 'Select circles to combine',
      fontFamily: 'Plus Jakarta Sans',
      fontSize: 10.5 * s,
      fillColor: '#94A3B8',
      name: 'Card Hint: Weld'
    });

    const rightCard = new paper.Path.Rectangle({
      center: [cx + 132 * s, cardY],
      size: [240 * s, 82 * s],
      radius: 14 * s,
      fillColor: 'rgba(255, 255, 255, 0.06)',
      strokeColor: 'rgba(148, 163, 184, 0.3)',
      strokeWidth: 1,
      name: 'Card: Typography'
    });
    const curveGlyph = new paper.Path.Star({
      center: [cx + 50 * s, cardY],
      points: 5,
      radius1: 19 * s,
      radius2: 9 * s,
      fillColor: '#FBBF24',
      strokeColor: '#FFFFFF',
      strokeWidth: 1.5,
      name: 'Accent Star Badge'
    });
    const rightLabel = new paper.PointText({
      point: [cx + 80 * s, cardY - 4 * s],
      content: 'Live Hover Fonts',
      fontFamily: 'Plus Jakarta Sans',
      fontSize: 13 * s,
      fontWeight: 'bold',
      fillColor: '#F8FAFC',
      name: 'Card Label: Fonts'
    });
    const rightSub = new paper.PointText({
      point: [cx + 80 * s, cardY + 14 * s],
      content: 'Hover any font or Ctrl+Q',
      fontFamily: 'Plus Jakarta Sans',
      fontSize: 10.5 * s,
      fillColor: '#94A3B8',
      name: 'Card Hint: Fonts'
    });

    PPP.setSelection([title1]);
    PPP.pushHistory();
    PPP.emit('objectsChanged');
    PPP.toast('Loaded Studio Demo Poster');
  }

  function showShortcutsModal() {
    document.getElementById('modal-info-title').textContent = 'Perfection Per Pixel — Shortcuts';
    document.getElementById('modal-info-body').innerHTML = `
      <table style="width:100%;border-collapse:collapse;font-size:12px;">
        <tr><td><b>V / Space</b></td><td>Move / Pick Tool (hold Space+Drag to Pan)</td></tr>
        <tr><td><b>Arrow Keys / Shift+Arrow</b></td><td>Nudge Selected Element or Nodes (1px / 10px)</td></tr>
        <tr><td><b>Touchpad 2-Finger / Pinch</b></td><td>Pan Canvas in 2D / Pinch-to-Zoom</td></tr>
        <tr><td><b>F10</b></td><td>Shape / Node Editing Tool</td></tr>
        <tr><td><b>F5 / Shift+F5</b></td><td>Freehand / Bezier Tool</td></tr>
        <tr><td><b>F6 / F7 / Y</b></td><td>Rectangle / Ellipse / Polygon Tool</td></tr>
        <tr><td><b>F8</b></td><td>Text Tool (Ctrl+Enter to commit)</td></tr>
        <tr><td><b>G / F11 / F12</b></td><td>Interactive Fill / Fountain Fill / Outline Pen</td></tr>
        <tr><td><b>C / X / Z / H</b></td><td>Knife / Eraser / Zoom / Pan</td></tr>
        <tr><td><b>P</b></td><td>Center Selected Object(s) to Page</td></tr>
        <tr><td><b>F4 / Shift+F4</b></td><td>Zoom to All Objects / Zoom to Page</td></tr>
        <tr><td><b>Ctrl+Q</b></td><td>Convert Shape or Text to Editable Curves</td></tr>
        <tr><td><b>Ctrl+K</b></td><td>Search Tools &amp; Commands</td></tr>
        <tr><td><b>Ctrl+L / Ctrl+Shift+K</b></td><td>Combine / Break Apart</td></tr>
        <tr><td><b>Ctrl+G / Ctrl+U</b></td><td>Group / Ungroup</td></tr>
        <tr><td><b>Ctrl+D</b></td><td>Smart Step-and-Repeat Duplicate</td></tr>
        <tr><td><b>Shift+PgUp / PgDn</b></td><td>To Front / To Back of Page</td></tr>
        <tr><td><b>Left / Right Click Swatch</b></td><td>Set Fill Color / Set Outline Color</td></tr>
      </table>
    `;
    document.getElementById('modal-info').classList.add('open');
  }

  function showAboutModal() {
    document.getElementById('modal-info-title').textContent = 'About Perfection Per Pixel';
    document.getElementById('modal-info-body').innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;">
        <img src="../assets/ppp-icon.svg" style="width:52px;height:52px;border-radius:12px;"/>
        <div>
          <div style="font-size:15px;font-weight:700;">Perfection Per Pixel v1.5.0</div>
          <div style="color:var(--text-dim);margin-top:4px;">Precision desktop vector illustration &amp; layout studio featuring Bezier node editing, boolean shaping, text-to-curves, contour, drop shadow, blend, PowerClip, multi-page layouts, and SVG/PNG/JPG/PDF export.</div>
        </div>
      </div>
    `;
    document.getElementById('modal-info').classList.add('open');
  }

  function toHex(cssColor) {
    if (!cssColor) return '#000000';
    if (cssColor.startsWith('#') && cssColor.length === 7) return cssColor;
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.fillStyle = cssColor;
    return ctx.fillStyle.startsWith('#') ? ctx.fillStyle : '#000000';
  }

  return {
    init,
    runCommand,
    showCanvasContextMenu,
    openDocker
  };
})();

window.addEventListener('DOMContentLoaded', () => {
  PPP.init();
  PPPTools.initCanvasEvents();
  PPPUI.init();
});
