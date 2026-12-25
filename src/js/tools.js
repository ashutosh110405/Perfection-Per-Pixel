window.PPPTools = (() => {
  const U = window.PPPUnits;

  let activeToolId = 'pick';
  let prevToolId = 'pick';
  let toolState = {};
  let selectedNodes = [];
  let sampledColor = null;

  const TOOL_HINTS = {
    pick: 'Pick Tool (Space): Click to select, drag handles to resize (Shift = Keep Ratio, Alt = From Center), 2nd click to Rotate/Skew, Middle-drag to Pan.',
    freehandPick: 'Freehand Pick: Draw a lasso around objects to select them.',
    shape: 'Shape Tool (F10): Drag nodes or Bezier handles. Double-click segment to add node, double-click node to delete.',
    smudge: 'Smudge Brush: Drag across path edges to push and sculpt curves.',
    roughen: 'Roughen Brush: Drag across path edges to add organic jagged detail.',
    crop: 'Crop Tool: Drag a rectangle and press Enter (or double-click inside) to crop artwork.',
    knife: 'Knife Tool (C): Drag across a vector shape to slice it into separate pieces.',
    eraser: 'Eraser Tool (X): Drag across vector shapes to erase areas.',
    zoom: 'Zoom Tool (Z): Click or drag box to zoom in. Alt+Click or Right-Click to zoom out.',
    pan: 'Pan Tool (H): Drag to pan around the workspace.',
    freehand: 'Freehand Tool (F5): Drag to draw smooth vector curves.',
    twoPointLine: '2-Point Line: Drag from start to end (hold Ctrl for 15° snap).',
    bezier: 'Bezier Tool (Shift+F5): Click for corners, click-drag for curves. Double-click or Enter to finish.',
    pen: 'Pen Tool: Click/drag to place Bezier points with live curve preview. Double-click or Enter to finish.',
    polyline: 'Polyline Tool: Click points for multi-segment line. Double-click or Enter to finish.',
    artisticMedia: 'Artistic Media: Drag to paint calligraphic variable-width vector strokes.',
    rectangle: 'Rectangle Tool (F6): Drag to draw (Ctrl = Square, Shift = From Center).',
    threePointRect: '3-Point Rectangle: Drag baseline, release, move & click for height.',
    ellipse: 'Ellipse Tool (F7): Drag to draw (Ctrl = Circle, Shift = From Center).',
    threePointEllipse: '3-Point Ellipse: Drag major axis, release, move & click for minor axis.',
    polygon: 'Polygon Tool (Y): Drag to draw polygon (adjust sides in Property Bar).',
    star: 'Star Tool: Drag to draw geometric star (adjust points & sharpness in Property Bar).',
    spiral: 'Spiral Tool: Drag to draw logarithmic/symmetrical spiral.',
    commonShape: 'Common Shapes: Drag to draw Arrows, Hearts, Badges, Speech Bubbles, Crosses.',
    text: 'Text Tool (F8): Click to type Artistic Text. Ctrl+Enter or click outside to commit. Ctrl+Q converts to curves.',
    dimension: 'Parallel Dimension: Drag between two points to place a live measurement callout.',
    dropShadow: 'Drop Shadow Tool: Drag from an object to place and adjust its shadow offset.',
    contour: 'Contour Tool: Drag inward or outward on a selected shape to generate contour steps.',
    blend: 'Blend Tool: Drag from one object to another to create a multi-step vector blend.',
    transparency: 'Transparency Tool: Drag across an object to adjust opacity.',
    eyedropper: 'Eyedropper: Click an object to sample color. Shift+Click to apply sampled color.',
    interactiveFill: 'Interactive Fill (G): Drag across an object to create and position a Fountain Fill gradient.',
    smartFill: 'Smart Fill: Click inside any overlapping enclosed area to create a new filled shape.'
  };

  function getEventModifiers(event) {
    const domEv = event?.event;
    return {
      shift: domEv ? !!domEv.shiftKey : !!event?.modifiers?.shift,
      ctrl: domEv ? !!(domEv.ctrlKey || domEv.metaKey) : !!event?.modifiers?.control,
      alt: domEv ? !!domEv.altKey : !!event?.modifiers?.alt
    };
  }

  function getSelectedNodes() {
    return selectedNodes;
  }

  function setTool(id) {
    commitInlineTextIfOpen();
    if (id !== activeToolId) {
      if (activeToolId !== 'pick') prevToolId = activeToolId;
      activeToolId = id;
    }
    PPP.state.activeTool = id;
    toolState = {};
    selectedNodes = [];

    if (id === 'shape' && PPP.state.selectedItems.length) {
      // Auto-convert Shape items (Rectangle, Ellipse) so nodes appear immediately!
      const converted = PPP.state.selectedItems.map((it) => (it instanceof paper.Shape ? PPPShaping.toPathItem(it) : it));
      PPP.state.selectedItems = converted;
      if (converted.length === 1 && converted[0] instanceof paper.PointText) {
        PPP.toast('Tip: Press Ctrl+Q to convert Text into editable curves/nodes');
      }
    }

    PPP.renderOverlay();
    PPP.emit('toolChanged', id);
    const hintEl = document.getElementById('st-hint');
    if (hintEl) hintEl.textContent = TOOL_HINTS[id] || '';
    updateCursor();
  }

  function togglePickTool() {
    if (activeToolId === 'pick') setTool(prevToolId || 'pick');
    else setTool('pick');
  }

  function updateCursor() {
    const c = document.getElementById('ppp-canvas');
    if (!c) return;
    const map = {
      pick: 'default',
      freehandPick: 'crosshair',
      shape: 'default',
      pan: 'grab',
      zoom: 'zoom-in',
      text: 'text',
      eyedropper: 'crosshair',
      smartFill: 'cell'
    };
    c.style.cursor = map[activeToolId] || 'crosshair';
  }

  function applyDefaultStyle(item) {
    const d = PPP.state.toolDefaults;
    const wPx = U.toPx(d.strokeWidthPt || 1, 'pt');
    item.fillColor = d.fillColor || null;
    item.strokeColor = d.strokeColor || null;
    item.strokeWidth = d.strokeColor ? wPx : 0;
    return item;
  }

  function defaultStrokeOnly(item) {
    const d = PPP.state.toolDefaults;
    item.fillColor = null;
    item.strokeColor = d.strokeColor || '#000000';
    item.strokeWidth = U.toPx(Math.max(0.75, d.strokeWidthPt || 1), 'pt');
    return item;
  }

  // Hit-testing helper for overlay handles
  function hitTestHandle(pt) {
    const thresh = 9 / (paper.view.zoom || 1);
    for (let i = PPP.state.activeHandles.length - 1; i >= 0; i--) {
      const h = PPP.state.activeHandles[i];
      if (h.point && h.point.getDistance(pt) <= thresh) return h;
    }
    return null;
  }

  // Hit-testing helper for artLayer items
  function hitTestArt(pt) {
    const art = PPP.getArtLayer();
    const tol = 5 / (paper.view.zoom || 1);
    const res = art.hitTest(pt, {
      fill: true,
      stroke: true,
      bounds: false,
      tolerance: tol
    });
    if (!res || !res.item) return null;
    let top = res.item;
    while (top.parent && top.parent !== art) {
      top = top.parent;
    }
    if (top.locked) return null;
    return top;
  }

  function hitTestGuide(pt) {
    if (!PPP.state.showGuides) return null;
    const tol = 6 / (paper.view.zoom || 1);
    const pg = PPP.currentPage();
    if (!pg) return null;
    for (let i = 0; i < pg.guides.length; i++) {
      const g = pg.guides[i];
      if (g.axis === 'h' && Math.abs(pt.y - g.pos) <= tol) return { index: i, guide: g };
      if (g.axis === 'v' && Math.abs(pt.x - g.pos) <= tol) return { index: i, guide: g };
    }
    return null;
  }

  function initCanvasEvents() {
    const canvas = document.getElementById('ppp-canvas');
    const paperTool = new paper.Tool();

    let isPanning = false;
    let panLastViewPt = null;
    let guideDrag = null;
    let rightDrag = null;
    let suppressNextContextMenu = false;
    let spaceHeld = false;
    let spacePanned = false;

    window.addEventListener('keydown', (e) => {
      if (e.key === ' ' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        if (!spaceHeld) {
          spaceHeld = true;
          spacePanned = false;
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.key === ' ') {
        const didPan = spacePanned;
        spaceHeld = false;
        spacePanned = false;
        if (isPanning) {
          isPanning = false;
          panLastViewPt = null;
          updateCursor();
        }
        if (!didPan && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
          togglePickTool();
        }
      }
    });

    // Figma / Canva Touchpad Navigation:
    // - Two-finger swipe (wheel deltaX/deltaY) = smooth 2D Pan
    // - Two-finger Pinch-to-Zoom (ctrlKey) or Ctrl+Wheel = smooth Zoom around cursor
    // - Shift + Wheel = Horizontal Pan
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const viewPt = new paper.Point(e.clientX - rect.left, e.clientY - rect.top);
      if (e.ctrlKey || e.metaKey) {
        const clampedDelta = Math.max(-80, Math.min(80, e.deltaY));
        const factor = Math.exp(-clampedDelta * 0.0085);
        PPP.setZoom(paper.view.zoom * factor, viewPt);
      } else if (e.shiftKey && Math.abs(e.deltaX) < 1) {
        PPP.panBy(new paper.Point(-e.deltaY, 0));
      } else {
        PPP.panBy(new paper.Point(-e.deltaX, -e.deltaY));
      }
    }, { passive: false });

    // Middle-mouse pan OR Space+Left-Drag pan OR Pan tool OR Right-Click+Drag selection marquee
    canvas.addEventListener('mousedown', (e) => {
      if (document.activeElement?.tagName === 'BUTTON') {
        document.activeElement.blur();
      }
      const rect = canvas.getBoundingClientRect();
      const viewPt = new paper.Point(e.clientX - rect.left, e.clientY - rect.top);

      if (e.button === 1 || (e.button === 0 && (activeToolId === 'pan' || spaceHeld))) {
        isPanning = true;
        if (spaceHeld) spacePanned = true;
        panLastViewPt = new paper.Point(e.clientX, e.clientY);
        canvas.style.cursor = 'grabbing';
        e.preventDefault();
      } else if (e.button === 2 && activeToolId === 'zoom') {
        PPP.setZoom(paper.view.zoom / 1.35, viewPt);
      } else if (e.button === 2) {
        rightDrag = {
          startClient: new paper.Point(e.clientX, e.clientY),
          startProj: paper.view.viewToProject(viewPt),
          moved: false
        };
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (isPanning && panLastViewPt) {
        const cur = new paper.Point(e.clientX, e.clientY);
        PPP.panBy(cur.subtract(panLastViewPt));
        panLastViewPt = cur;
      } else if (rightDrag) {
        const curClient = new paper.Point(e.clientX, e.clientY);
        if (!rightDrag.moved && curClient.getDistance(rightDrag.startClient) > 4) {
          rightDrag.moved = true;
        }
        if (rightDrag.moved) {
          const rect = canvas.getBoundingClientRect();
          const curProj = paper.view.viewToProject(new paper.Point(e.clientX - rect.left, e.clientY - rect.top));
          PPP.state.marqueeRect = new paper.Rectangle(rightDrag.startProj, curProj);
          PPP.scheduleOverlay();
        }
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (isPanning) {
        isPanning = false;
        panLastViewPt = null;
        updateCursor();
      }
      if (e.button === 2 && rightDrag) {
        const rd = rightDrag;
        rightDrag = null;
        if (rd.moved) {
          suppressNextContextMenu = true;
          const rect = PPP.state.marqueeRect;
          PPP.state.marqueeRect = null;
          if (rect) {
            if (activeToolId === 'shape' && PPP.state.selectedItems.length === 1) {
              const paths = getEditablePaths(PPP.state.selectedItems[0]);
              selectedNodes = [];
              paths.forEach((p) => {
                p.segments.forEach((s) => {
                  if (rect.contains(s.point)) selectedNodes.push(s);
                });
              });
              PPP.renderOverlay();
              PPP.emit('nodesChanged');
            } else {
              const hits = PPP.getArtItems().filter((it) => !it.locked && it.visible && it.bounds.intersects(rect));
              PPP.setSelection(hits);
            }
          } else {
            PPP.renderOverlay();
          }
        } else {
          // Stationary right-click: select item under cursor if not already selected
          const hit = hitTestArt(rd.startProj);
          if (hit && !PPP.state.selectedItems.includes(hit)) {
            PPP.setSelection([hit]);
          }
        }
      }
    });

    // Context menu on stationary canvas right-click (suppressed after right-drag marquee)
    canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (suppressNextContextMenu) {
        suppressNextContextMenu = false;
        return;
      }
      if (activeToolId === 'zoom') return;
      if (window.PPPUI && window.PPPUI.showCanvasContextMenu) {
        window.PPPUI.showCanvasContextMenu(e.clientX, e.clientY);
      }
    });

    // Double-click handling (edit Text or switch Path -> Shape Tool or finish Crop)
    canvas.addEventListener('dblclick', (e) => {
      const rect = canvas.getBoundingClientRect();
      const projPt = paper.view.viewToProject(new paper.Point(e.clientX - rect.left, e.clientY - rect.top));

      if (activeToolId === 'crop' && toolState.cropRect) {
        executeCrop();
        return;
      }
      if (['bezier', 'pen', 'polyline'].includes(activeToolId) && toolState.path) {
        finishMultiPointPath(false);
        return;
      }

      if (activeToolId === 'shape' && PPP.state.selectedItems.length === 1) {
        const h = hitTestHandle(projPt);
        if (h && h.kind === 'node') {
          if (h.path.segments.length > 2) {
            h.seg.remove();
            selectedNodes = [];
            PPP.renderOverlay();
            PPP.pushHistory();
            PPP.emit('nodesChanged');
          } else {
            PPP.toast('A path needs at least 2 nodes');
          }
          return;
        }
        // Double-click anywhere on an edge of the selected item (Path / CompoundPath / Group) to add node
        const paths = getEditablePaths(PPP.state.selectedItems[0]);
        for (const p of paths) {
          const hit = p.hitTest(projPt, { stroke: true, tolerance: 12 / (paper.view.zoom || 1) });
          if (hit && hit.location) {
            const newSeg = hit.location.path.insert(hit.location.index + 1, hit.location.point);
            selectedNodes = [newSeg];
            PPP.renderOverlay();
            PPP.pushHistory();
            PPP.emit('nodesChanged');
            PPP.toast('Node added');
            return;
          }
        }
      }

      // Double-click on PointText resize handle or container border -> fit container tightly to text (Figma style)
      if (activeToolId === 'pick' && PPP.state.selectedItems.length === 1 && PPP.state.selectedItems[0] instanceof paper.PointText) {
        const txt = PPP.state.selectedItems[0];
        const h = hitTestHandle(projPt);
        if (h && h.kind === 'resize') {
          const edge = (h.id === 'n' || h.id === 's') ? 'v' : 'both';
          PPP.hugTextBox?.(txt, edge);
          PPP.pushHistory();
          PPP.emit('selectionChanged');
          PPP.toast('Text container fitted to text');
          return;
        }
        const tb = txt.bounds;
        const tol = 9 / (paper.view.zoom || 1);
        const nearBorder = tb && (
          Math.abs(projPt.x - tb.left) <= tol ||
          Math.abs(projPt.x - tb.right) <= tol ||
          Math.abs(projPt.y - tb.top) <= tol ||
          Math.abs(projPt.y - tb.bottom) <= tol
        ) && tb.expand(tol).contains(projPt);
        if (nearBorder) {
          PPP.hugTextBox?.(txt, 'both');
          PPP.pushHistory();
          PPP.emit('selectionChanged');
          PPP.toast('Text container fitted to text');
          return;
        }
      }

      const hitItem = hitTestArt(projPt);
      if (activeToolId === 'shape' && !hitItem) {
        // Double-click empty canvas exits Vector Node Edit back to Normal Move/Pick mode (Figma style)
        setTool('pick');
        return;
      }
      if (hitItem instanceof paper.PointText) {
        openInlineTextEditor(hitItem.point, hitItem);
      } else if (hitItem && (hitItem instanceof paper.Path || hitItem instanceof paper.CompoundPath || hitItem instanceof paper.Shape || (hitItem instanceof paper.Group && getEditablePaths(hitItem).length > 0))) {
        if (hitItem instanceof paper.Shape) {
          const p = PPPShaping.toPathItem(hitItem);
          PPP.setSelection([p]);
        } else {
          PPP.setSelection([hitItem]);
        }
        setTool('shape');
      }
    });

    paperTool.onMouseMove = (event) => {
      PPP.state.mouseDocPt = event.point;
      PPP.scheduleRulers();
      PPP.emit('coordsChanged', event.point);

      // Update live Bezier/Pen/Polyline preview rubber-band
      if (['bezier', 'pen', 'polyline'].includes(activeToolId) && toolState.path && toolState.previewLine) {
        const snapped = PPP.snapPoint(event.point);
        toolState.previewLine.segments[1].point = snapped;
        PPP.scheduleOverlay();
      }

      // Hover cursor feedback
      if (activeToolId === 'pick' && !isPanning) {
        const h = hitTestHandle(event.point);
        if (h) canvas.style.cursor = h.cursor;
        else if (hitTestGuide(event.point)) {
          const g = hitTestGuide(event.point).guide;
          canvas.style.cursor = g.axis === 'h' ? 'ns-resize' : 'ew-resize';
        } else canvas.style.cursor = spaceHeld ? 'grab' : 'default';
      }
    };

    paperTool.onMouseDown = (event) => {
      if (event.event.button !== 0 || isPanning) return;
      const pt = event.point;
      const { shift, ctrl, alt } = getEventModifiers(event);

      // Check guide drag first in pick mode
      if (activeToolId === 'pick') {
        const gHit = hitTestGuide(pt);
        if (gHit && !hitTestHandle(pt)) {
          guideDrag = gHit;
          return;
        }
      }

      if (activeToolId === 'pick') return onDownPick(pt, shift, ctrl);
      if (activeToolId === 'freehandPick') return onDownFreehandPick(pt);
      if (activeToolId === 'shape') return onDownShape(pt, shift, alt);
      if (activeToolId === 'smudge' || activeToolId === 'roughen') return onDownSculpt(pt);
      if (activeToolId === 'crop') return onDownCrop(pt);
      if (activeToolId === 'knife') return onDownKnife(pt);
      if (activeToolId === 'eraser') return onDownEraser(pt);
      if (activeToolId === 'zoom') return onDownZoom(pt, alt);
      if (activeToolId === 'freehand') return onDownFreehand(pt);
      if (activeToolId === 'twoPointLine') return onDownTwoPointLine(pt);
      if (activeToolId === 'bezier' || activeToolId === 'pen') return onDownBezier(pt);
      if (activeToolId === 'polyline') return onDownPolyline(pt);
      if (activeToolId === 'artisticMedia') return onDownArtisticMedia(pt);
      if (activeToolId === 'rectangle') return onDownRect(pt);
      if (activeToolId === 'threePointRect') return onDownThreePoint(pt, 'rect');
      if (activeToolId === 'ellipse') return onDownEllipse(pt);
      if (activeToolId === 'threePointEllipse') return onDownThreePoint(pt, 'ellipse');
      if (['polygon', 'star', 'spiral', 'commonShape'].includes(activeToolId)) return onDownShapeGenerator(pt);
      if (activeToolId === 'text') return onDownText(pt);
      if (activeToolId === 'dimension') return onDownDimension(pt);
      if (activeToolId === 'dropShadow') return onDownDropShadow(pt);
      if (activeToolId === 'contour') return onDownContour(pt);
      if (activeToolId === 'blend') return onDownBlend(pt);
      if (activeToolId === 'transparency') return onDownTransparency(pt);
      if (activeToolId === 'eyedropper') return onDownEyedropper(pt, shift);
      if (activeToolId === 'interactiveFill') return onDownInteractiveFill(pt);
      if (activeToolId === 'smartFill') return onDownSmartFill(pt);
    };

    paperTool.onMouseDrag = (event) => {
      if (isPanning) return;
      PPP.state.mouseDocPt = event.point;
      PPP.scheduleRulers();
      PPP.emit('coordsChanged', event.point);

      if (guideDrag) {
        const pg = PPP.currentPage();
        pg.guides[guideDrag.index].pos = guideDrag.guide.axis === 'h' ? event.point.y : event.point.x;
        PPP.renderGuides();
        return;
      }

      const pt = event.point;
      const { shift, ctrl, alt } = getEventModifiers(event);

      if (activeToolId === 'pick') return onDragPick(pt, event.delta, shift, ctrl, alt);
      if (activeToolId === 'freehandPick') return onDragFreehandPick(pt);
      if (activeToolId === 'shape') return onDragShape(pt, event.delta);
      if (activeToolId === 'smudge' || activeToolId === 'roughen') return onDragSculpt(pt, event.delta);
      if (activeToolId === 'crop') return onDragCrop(pt);
      if (activeToolId === 'knife') return onDragKnife(pt);
      if (activeToolId === 'eraser') return onDragEraser(pt);
      if (activeToolId === 'zoom') return onDragZoom(pt);
      if (activeToolId === 'freehand') return onDragFreehand(pt);
      if (activeToolId === 'twoPointLine') return onDragTwoPointLine(pt, ctrl);
      if (activeToolId === 'bezier' || activeToolId === 'pen') return onDragBezier(pt);
      if (activeToolId === 'artisticMedia') return onDragArtisticMedia(pt, event.delta);
      if (activeToolId === 'rectangle') return onDragRect(pt, shift, ctrl);
      if (activeToolId === 'threePointRect' || activeToolId === 'threePointEllipse') return onDragThreePoint(pt);
      if (activeToolId === 'ellipse') return onDragEllipse(pt, shift, ctrl);
      if (['polygon', 'star', 'spiral', 'commonShape'].includes(activeToolId)) return onDragShapeGenerator(pt, ctrl);
      if (activeToolId === 'dimension') return onDragDimension(pt);
      if (activeToolId === 'dropShadow') return onDragDropShadow(pt);
      if (activeToolId === 'contour') return onDragContour(pt);
      if (activeToolId === 'blend') return onDragBlend(pt);
      if (activeToolId === 'transparency') return onDragTransparency(pt);
      if (activeToolId === 'interactiveFill') return onDragInteractiveFill(pt);
    };

    paperTool.onMouseUp = (event) => {
      if (guideDrag) {
        guideDrag = null;
        return;
      }
      if (isPanning) return;
      const pt = event.point;
      const alt = event.modifiers.alt;

      if (activeToolId === 'pick') return onUpPick(pt);
      if (activeToolId === 'freehandPick') return onUpFreehandPick();
      if (activeToolId === 'shape') return onUpShape();
      if (activeToolId === 'smudge' || activeToolId === 'roughen') return onUpSculpt();
      if (activeToolId === 'crop') return onUpCrop();
      if (activeToolId === 'knife') return onUpKnife();
      if (activeToolId === 'eraser') return onUpEraser();
      if (activeToolId === 'zoom') return onUpZoom(pt, alt);
      if (activeToolId === 'freehand') return onUpFreehand();
      if (activeToolId === 'twoPointLine') return onUpTwoPointLine();
      if (activeToolId === 'bezier' || activeToolId === 'pen') return onUpBezier();
      if (activeToolId === 'artisticMedia') return onUpArtisticMedia();
      if (['rectangle', 'ellipse', 'polygon', 'star', 'spiral', 'commonShape'].includes(activeToolId)) {
        return onUpGenericShape();
      }
      if (activeToolId === 'threePointRect' || activeToolId === 'threePointEllipse') return onUpThreePoint(pt);
      if (activeToolId === 'dimension') return onUpDimension();
      if (activeToolId === 'dropShadow') return onUpDropShadow();
      if (activeToolId === 'contour') return onUpContour();
      if (activeToolId === 'blend') return onUpBlend(pt);
      if (activeToolId === 'transparency') return onUpTransparency();
      if (activeToolId === 'interactiveFill') return onUpInteractiveFill();
    };
  }

  function captureTransformSnapshot(it) {
    return {
      item: it,
      matrix: it.matrix.clone(),
      bounds: it.bounds.clone(),
      boxMode: it.data?.boxMode || 'autoWidth',
      boxWidth: it.data?.boxWidth ?? null,
      boxHeight: it.data?.boxHeight ?? null,
      gradOrigin: it.fillColor?.origin ? it.fillColor.origin.clone() : null,
      gradDestination: it.fillColor?.destination ? it.fillColor.destination.clone() : null,
      segments: it instanceof paper.Path
        ? it.segments.map((s) => ({
            point: s.point.clone(),
            handleIn: s.handleIn.clone(),
            handleOut: s.handleOut.clone()
          }))
        : null,
      children: (it.children && it.children.length)
        ? it.children.map((c) => captureTransformSnapshot(c))
        : null
    };
  }

  function restoreTransformSnapshot(snap) {
    const it = snap.item;
    it.matrix = snap.matrix.clone();
    if (snap.segments && it instanceof paper.Path) {
      it.segments.forEach((s, i) => {
        const src = snap.segments[i];
        if (!src) return;
        s.point = src.point.clone();
        s.handleIn = src.handleIn.clone();
        s.handleOut = src.handleOut.clone();
      });
    }
    if (snap.gradOrigin && it.fillColor?.origin) it.fillColor.origin = snap.gradOrigin.clone();
    if (snap.gradDestination && it.fillColor?.destination) it.fillColor.destination = snap.gradDestination.clone();
    if (snap.children) {
      snap.children.forEach(restoreTransformSnapshot);
    }
  }

  // ==================== PICK TOOL ====================
  function onDownPick(pt, shift, ctrl) {
    const h = hitTestHandle(pt);
    if (h) {
      const b = PPP.getSelectionBounds();
      toolState = {
        mode: h.kind,
        handle: h,
        startPt: pt.clone(),
        origBounds: b.clone(),
        pivot: (PPP.state.customPivot || b.center).clone(),
        startAngle: pt.subtract(PPP.state.customPivot || b.center).angle,
        snapshots: PPP.state.selectedItems.map((it) => captureTransformSnapshot(it))
      };
      return;
    }

    const hit = hitTestArt(pt);
    if (hit) {
      const alreadyOnly = PPP.state.selectedItems.length === 1 && PPP.state.selectedItems[0] === hit;
      if (shift) {
        PPP.toggleSelectItem(hit);
      } else if (!PPP.state.selectedItems.includes(hit)) {
        PPP.setSelection([hit]);
      }
      toolState = {
        mode: 'move',
        startPt: pt.clone(),
        startPositions: PPP.state.selectedItems.map((it) => it.position.clone()),
        moved: false,
        toggleRotateOnClick: alreadyOnly && !shift
      };
    } else {
      if (!shift) PPP.clearSelection();
      toolState = { mode: 'marquee', startPt: pt.clone() };
    }
  }

  function onDragPick(pt, _delta, shift, ctrl, alt = false) {
    if (toolState.mode === 'move') {
      const exclude = new Set(PPP.state.selectedItems);
      const rawOffset = pt.subtract(toolState.startPt);
      const firstOrigPos = toolState.startPositions[0];
      const snappedFirst = PPP.snapPoint(firstOrigPos.add(rawOffset), exclude);
      const offset = snappedFirst.subtract(firstOrigPos);

      PPP.state.selectedItems.forEach((it, idx) => {
        it.position = toolState.startPositions[idx].add(offset);
      });
      if (PPP.state.customPivot) {
        const b = PPP.getSelectionBounds();
        if (b) PPP.state.customPivot = b.center.clone();
      }
      if (!toolState.moved) PPP.emit('dragStart');
      toolState.moved = true;
      PPP.scheduleOverlay();
      PPP.emit('transforming');
    } else if (toolState.mode === 'marquee') {
      PPP.state.marqueeRect = new paper.Rectangle(toolState.startPt, pt);
      PPP.scheduleOverlay();
    } else if (toolState.mode === 'resize') {
      const b = toolState.origBounds;
      const id = toolState.handle.id;
      const anchorMap = {
        nw: b.bottomRight, n: b.bottomCenter, ne: b.bottomLeft, e: b.leftCenter,
        se: b.topLeft, s: b.topCenter, sw: b.topRight, w: b.rightCenter
      };
      const anchor = alt ? b.center : anchorMap[id];
      const handleBase = toolState.handle.point || toolState.startPt;
      const curVec = pt.subtract(anchor);
      const origVec = handleBase.subtract(anchor);
      let sx = Math.abs(origVec.x) > 1 ? curVec.x / origVec.x : 1;
      let sy = Math.abs(origVec.y) > 1 ? curVec.y / origVec.y : 1;
      const allTextReflow = toolState.snapshots.every((s) => s.item instanceof paper.PointText && !s.item.data?.stretchText);
      const anyLockedRatio = toolState.snapshots.some((s) => !!s.item.data?.lockRatio);
      const keepRatio = (shift || anyLockedRatio) && !allTextReflow;

      if (keepRatio) {
        if (id === 'n' || id === 's') {
          sy = Math.max(0.02, sy);
          sx = sy;
        } else if (id === 'e' || id === 'w') {
          sx = Math.max(0.02, sx);
          sy = sx;
        } else {
          const diagSq = origVec.x * origVec.x + origVec.y * origVec.y;
          const u = diagSq > 1 ? Math.max(0.02, (curVec.x * origVec.x + curVec.y * origVec.y) / diagSq) : 1;
          sx = u;
          sy = u;
        }
      } else {
        if (id === 'n' || id === 's') sx = 1;
        if (id === 'e' || id === 'w') sy = 1;
        sx = Math.max(0.02, sx);
        sy = Math.max(0.02, sy);
      }

      toolState.snapshots.forEach((snap) => {
        if (snap.item instanceof paper.PointText && !snap.item.data?.stretchText) {
          restoreTransformSnapshot(snap);
          const newW = Math.max(24, Math.round(snap.bounds.width * sx));
          const newH = Math.max(snap.item.fontSize || 16, Math.round(snap.bounds.height * sy));
          snap.item.data.boxWidth = newW;
          if (id === 'e' || id === 'w') {
            snap.item.data.boxMode = snap.boxMode === 'fixed' ? 'fixed' : 'autoHeight';
          } else {
            snap.item.data.boxMode = 'fixed';
            snap.item.data.boxHeight = newH;
          }
          PPP.refreshTextLayout?.(snap.item);
          const targetLeft = id.includes('w') ? (snap.bounds.right - newW) : snap.bounds.left;
          const targetTop = id.includes('n') ? (snap.bounds.bottom - newH) : snap.bounds.top;
          const curB = snap.item.bounds;
          snap.item.position = snap.item.position.add([targetLeft - curB.left, targetTop - curB.top]);
          PPP.refreshTextLayout?.(snap.item);
        } else {
          restoreTransformSnapshot(snap);
          snap.item.scale(sx, sy, anchor);
        }
      });
      if (!toolState.transformed) { toolState.transformed = true; PPP.emit('dragStart'); }
      PPP.scheduleOverlay();
      PPP.emit('transforming');
    } else if (toolState.mode === 'rotate') {
      const piv = toolState.pivot;
      let curAngle = pt.subtract(piv).angle - toolState.startAngle;
      if (ctrl) curAngle = Math.round(curAngle / 15) * 15;
      toolState.snapshots.forEach((snap) => {
        restoreTransformSnapshot(snap);
        snap.item.rotate(curAngle, piv);
      });
      if (!toolState.transformed) { toolState.transformed = true; PPP.emit('dragStart'); }
      PPP.scheduleOverlay();
      PPP.emit('transforming');
    } else if (toolState.mode === 'skew') {
      const piv = toolState.origBounds.center;
      const delta = pt.subtract(toolState.startPt);
      const id = toolState.handle.id;
      let shX = 0, shY = 0;
      if (id === 'skew-n' || id === 'skew-s') {
        shX = (delta.x / Math.max(20, toolState.origBounds.height)) * (id === 'skew-n' ? -1 : 1);
      } else {
        shY = (delta.y / Math.max(20, toolState.origBounds.width)) * (id === 'skew-w' ? -1 : 1);
      }
      toolState.snapshots.forEach((snap) => {
        restoreTransformSnapshot(snap);
        snap.item.shear(shX, shY, piv);
      });
      if (!toolState.transformed) { toolState.transformed = true; PPP.emit('dragStart'); }
      PPP.scheduleOverlay();
    } else if (toolState.mode === 'pivot') {
      PPP.state.customPivot = pt.clone();
      PPP.scheduleOverlay();
    }
  }

  function onUpPick() {
    PPP.state.snapIndicator = null;
    PPP.emit('dragEnd');
    if (toolState.mode === 'marquee' && PPP.state.marqueeRect) {
      const rect = PPP.state.marqueeRect;
      PPP.state.marqueeRect = null;
      if (rect.width > 3 || rect.height > 3) {
        const hits = PPP.getArtItems().filter((it) => it.bounds.intersects(rect) && !it.locked);
        PPP.setSelection(hits);
      } else {
        PPP.renderOverlay();
      }
    } else if (toolState.moved || (['resize', 'rotate', 'skew'].includes(toolState.mode) && toolState.transformed)) {
      if (toolState.moved && PPP.state.smartDupLastOrigin && PPP.state.selectedItems.length) {
        PPP.state.smartDupDelta = PPP.state.selectedItems[0].position.subtract(PPP.state.smartDupLastOrigin);
      }
      PPP.pushHistory();
      PPP.renderOverlay();
      PPP.emit('selectionChanged');
    } else if (toolState.mode === 'move' && !toolState.moved && toolState.toggleRotateOnClick) {
      PPP.state.transformMode = PPP.state.transformMode === 'scale' ? 'rotate' : 'scale';
      PPP.renderOverlay();
    }
    toolState = {};
  }

  // ==================== FREEHAND PICK ====================
  function onDownFreehandPick(pt) {
    PPP.getOverlayLayer().activate();
    const lasso = new paper.Path({
      segments: [pt],
      strokeColor: '#339af0',
      strokeWidth: 1.2 / paper.view.zoom,
      dashArray: [4 / paper.view.zoom, 3 / paper.view.zoom],
      fillColor: 'rgba(51, 154, 240, 0.08)'
    });
    PPP.getArtLayer().activate();
    toolState = { lasso };
  }

  function onDragFreehandPick(pt) {
    if (toolState.lasso) toolState.lasso.add(pt);
  }

  function onUpFreehandPick() {
    if (!toolState.lasso) return;
    toolState.lasso.closed = true;
    const hits = PPP.getArtItems().filter((it) => !it.locked && (toolState.lasso.contains(it.position) || toolState.lasso.intersects(it)));
    toolState.lasso.remove();
    toolState = {};
    PPP.setSelection(hits);
  }

  function getEditablePaths(item, out = []) {
    if (!item) return out;
    if (item instanceof paper.Shape) {
      item = PPPShaping.toPathItem(item);
    }
    if (item instanceof paper.Path) {
      out.push(item);
    } else if (item instanceof paper.CompoundPath || item instanceof paper.Group) {
      (item.children || []).forEach((c) => getEditablePaths(c, out));
    }
    return out;
  }

  // ==================== SHAPE / NODE EDITING TOOL (F10) ====================
  function onDownShape(pt, shift, alt = false) {
    if (PPP.state.selectedItems.length === 1) {
      const h = hitTestHandle(pt);
      if (h) {
        if (h.kind === 'node') {
          if (shift) {
            const idx = selectedNodes.indexOf(h.seg);
            if (idx >= 0) selectedNodes.splice(idx, 1);
            else selectedNodes.push(h.seg);
          } else if (!selectedNodes.includes(h.seg)) {
            selectedNodes = [h.seg];
          }
          toolState = { mode: 'dragNode', moved: false };
          PPP.renderOverlay();
          PPP.emit('nodesChanged');
          return;
        }
        if (h.kind === 'handleIn' || h.kind === 'handleOut') {
          toolState = { mode: 'dragHandle', handle: h, moved: false };
          return;
        }
      }

      // Alt + Click on edge adds a node directly!
      if (alt) {
        const paths = getEditablePaths(PPP.state.selectedItems[0]);
        for (const p of paths) {
          const edgeHit = p.hitTest(pt, { stroke: true, tolerance: 12 / (paper.view.zoom || 1) });
          if (edgeHit && edgeHit.location) {
            const newSeg = edgeHit.location.path.insert(edgeHit.location.index + 1, edgeHit.location.point);
            selectedNodes = [newSeg];
            PPP.renderOverlay();
            PPP.pushHistory();
            PPP.emit('nodesChanged');
            PPP.toast('Node added');
            return;
          }
        }
      }
    }

    const hit = hitTestArt(pt);
    if (hit) {
      if (hit instanceof paper.Shape) {
        const p = PPPShaping.toPathItem(hit);
        PPP.setSelection([p]);
      } else if (hit instanceof paper.PointText) {
        PPP.setSelection([hit]);
        PPP.toast('Press Ctrl+Q to convert Text to editable curves/nodes');
      } else {
        PPP.setSelection([hit]);
      }
      selectedNodes = [];
      PPP.renderOverlay();
      PPP.emit('nodesChanged');
    } else {
      toolState = { mode: 'nodeMarquee', startPt: pt.clone() };
    }
  }

  function onDragShape(pt, delta) {
    if (toolState.mode === 'dragNode') {
      selectedNodes.forEach((seg) => {
        seg.point = seg.point.add(delta);
      });
      toolState.moved = true;
      PPP.renderOverlay();
    } else if (toolState.mode === 'dragHandle') {
      const { handle } = toolState;
      const vec = pt.subtract(handle.seg.point);
      if (handle.kind === 'handleIn') {
        handle.seg.handleIn = vec;
        if (handle.seg.data?.nodeType === 'symmetric') handle.seg.handleOut = vec.multiply(-1);
        else if (handle.seg.data?.nodeType === 'smooth') handle.seg.handleOut = vec.normalize(-handle.seg.handleOut.length);
      } else {
        handle.seg.handleOut = vec;
        if (handle.seg.data?.nodeType === 'symmetric') handle.seg.handleIn = vec.multiply(-1);
        else if (handle.seg.data?.nodeType === 'smooth') handle.seg.handleIn = vec.normalize(-handle.seg.handleIn.length);
      }
      toolState.moved = true;
      PPP.renderOverlay();
    } else if (toolState.mode === 'nodeMarquee') {
      PPP.state.marqueeRect = new paper.Rectangle(toolState.startPt, pt);
      PPP.renderOverlay();
    }
  }

  function onUpShape() {
    if (toolState.mode === 'nodeMarquee' && PPP.state.marqueeRect) {
      const rect = PPP.state.marqueeRect;
      PPP.state.marqueeRect = null;
      const item = PPP.state.selectedItems[0];
      if (item) {
        const paths = getEditablePaths(item);
        selectedNodes = [];
        paths.forEach((p) => {
          p.segments.forEach((s) => {
            if (rect.contains(s.point)) selectedNodes.push(s);
          });
        });
      }
      PPP.renderOverlay();
      PPP.emit('nodesChanged');
    } else if (toolState.moved) {
      PPP.pushHistory();
    }
    toolState = {};
  }

  function nodeAction(act) {
    let item = PPP.state.selectedItems[0];
    if (!item) return PPP.toast('Select a vector shape first');
    if (item instanceof paper.Shape) {
      item = PPPShaping.toPathItem(item);
      PPP.setSelection([item]);
    }
    const paths = getEditablePaths(item);
    if (!paths.length) {
      return PPP.toast('Convert Text to Curves (Ctrl+Q) first to edit nodes');
    }

    if (act === 'addNode') {
      const targetSeg = selectedNodes[0] || paths[0]?.segments[0];
      if (targetSeg && targetSeg.curve) {
        const loc = targetSeg.curve.getLocationAtTime(0.5);
        const newSeg = targetSeg.path.insert(targetSeg.index + 1, loc.point);
        selectedNodes = [newSeg];
        PPP.toast('Node added (or double-click any edge)');
      }
    } else if (act === 'deleteNode') {
      if (!selectedNodes.length) return PPP.toast('Click a node first (or double-click a node to delete)');
      selectedNodes.forEach((s) => { if (s.path && s.path.segments.length > 2) s.remove(); });
      selectedNodes = [];
    } else if (act === 'toLine') {
      const targets = selectedNodes.length ? selectedNodes : paths[0].segments;
      targets.forEach((s) => {
        s.handleOut = new paper.Point(0, 0);
        if (s.next) s.next.handleIn = new paper.Point(0, 0);
      });
    } else if (act === 'toCurve') {
      const targets = selectedNodes.length ? selectedNodes : paths[0].segments;
      targets.forEach((s) => {
        if (s.next) {
          const v = s.next.point.subtract(s.point).divide(3);
          s.handleOut = v;
          s.next.handleIn = v.multiply(-1);
        }
      });
    } else if (act === 'cusp' || act === 'smooth' || act === 'symmetric') {
      const targets = selectedNodes.length ? selectedNodes : paths[0].segments;
      targets.forEach((s) => {
        s.data = { ...(s.data || {}), nodeType: act };
        if (act === 'smooth' || act === 'symmetric') s.smooth({ type: 'continuous' });
      });
    } else if (act === 'reverse') {
      paths.forEach((p) => p.reverse());
    } else if (act === 'close') {
      paths.forEach((p) => { p.closed = !p.closed; });
    }
    PPP.renderOverlay();
    PPP.pushHistory();
    PPP.emit('nodesChanged');
  }

  // ==================== SMUDGE & ROUGHEN ====================
  function onDownSculpt(pt) {
    if (!PPP.state.selectedItems.length) {
      const hit = hitTestArt(pt);
      if (hit) PPP.setSelection([hit instanceof paper.Shape ? PPPShaping.toPathItem(hit) : hit]);
    }
    toolState = { changed: false };
  }

  function onDragSculpt(pt, delta) {
    const radius = 28 / (paper.view.zoom || 1);
    PPP.state.selectedItems.forEach((it) => {
      const paths = it instanceof paper.CompoundPath ? it.children : it instanceof paper.Path ? [it] : [];
      paths.forEach((p) => {
        if (activeToolId === 'roughen') {
          const hit = p.hitTest(pt, { stroke: true, tolerance: radius });
          if (hit && hit.location) {
            const newSeg = p.insert(hit.location.index + 1, hit.location.point.add([
              (Math.random() - 0.5) * 14 / paper.view.zoom,
              (Math.random() - 0.5) * 14 / paper.view.zoom
            ]));
            if (newSeg) toolState.changed = true;
          }
        } else {
          p.segments.forEach((s) => {
            const d = s.point.getDistance(pt);
            if (d < radius) {
              const w = 1 - d / radius;
              s.point = s.point.add(delta.multiply(w));
              toolState.changed = true;
            }
          });
        }
      });
    });
    PPP.renderOverlay();
  }

  function onUpSculpt() {
    if (toolState.changed) PPP.pushHistory();
    toolState = {};
  }

  // ==================== CROP / KNIFE / ERASER ====================
  function onDownCrop(pt) {
    if (toolState.preview) toolState.preview.remove();
    toolState = { startPt: PPP.snapPoint(pt), cropRect: new paper.Rectangle(pt, pt) };
  }

  function onDragCrop(pt) {
    const s = PPP.snapPoint(pt);
    toolState.cropRect = new paper.Rectangle(toolState.startPt, s);
    if (toolState.preview) toolState.preview.remove();
    PPP.getOverlayLayer().activate();
    toolState.preview = new paper.Path.Rectangle({
      rectangle: toolState.cropRect,
      strokeColor: '#ff922b',
      strokeWidth: 1.5 / paper.view.zoom,
      dashArray: [5 / paper.view.zoom, 3 / paper.view.zoom],
      fillColor: 'rgba(255, 146, 43, 0.12)'
    });
    PPP.getArtLayer().activate();
  }

  function onUpCrop() {
    PPP.toast('Press Enter or Double-click to apply Crop');
  }

  function executeCrop() {
    if (!toolState.cropRect || toolState.cropRect.width < 2 || toolState.cropRect.height < 2) return;
    const cropShape = new paper.Path.Rectangle({ rectangle: toolState.cropRect, insert: false });
    const targets = PPP.state.selectedItems.length ? [...PPP.state.selectedItems] : [...PPP.getArtItems()];
    const art = PPP.getArtLayer();
    const out = [];
    targets.forEach((it) => {
      const p = it instanceof paper.Shape ? PPPShaping.toPathItem(it) : it;
      if (p instanceof paper.Path || p instanceof paper.CompoundPath) {
        const res = p.intersect(cropShape, { insert: false });
        res.fillColor = p.fillColor ? p.fillColor.clone() : null;
        res.strokeColor = p.strokeColor ? p.strokeColor.clone() : null;
        res.strokeWidth = p.strokeWidth;
        art.addChild(res);
        p.remove();
        if (!res.bounds.isEmpty()) out.push(res);
        else res.remove();
      }
    });
    cropShape.remove();
    if (toolState.preview) toolState.preview.remove();
    toolState = {};
    PPP.setSelection(out);
    PPP.pushHistory();
    PPP.emit('objectsChanged');
    PPP.toast('Cropped');
  }

  function onDownKnife(pt) {
    PPP.getOverlayLayer().activate();
    const line = new paper.Path.Line({
      from: pt,
      to: pt,
      strokeColor: '#ff6b6b',
      strokeWidth: 1.6 / paper.view.zoom,
      dashArray: [4 / paper.view.zoom, 3 / paper.view.zoom]
    });
    PPP.getArtLayer().activate();
    toolState = { startPt: pt, line };
  }

  function onDragKnife(pt) {
    if (toolState.line) toolState.line.segments[1].point = pt;
  }

  function onUpKnife() {
    if (!toolState.line) return;
    const cutLine = toolState.line;
    const len = cutLine.length;
    if (len < 4) { cutLine.remove(); toolState = {}; return; }

    // Create ultra-thin blade polygon perpendicular to cutLine to cleanly slice shapes
    const dir = cutLine.segments[1].point.subtract(cutLine.segments[0].point).normalize();
    const perp = new paper.Point(-dir.y, dir.x).multiply(0.15);
    const p1 = cutLine.segments[0].point;
    const p2 = cutLine.segments[1].point;
    const blade = new paper.Path({
      segments: [p1.add(perp), p2.add(perp), p2.subtract(perp), p1.subtract(perp)],
      closed: true,
      insert: false
    });

    const art = PPP.getArtLayer();
    const targets = PPP.state.selectedItems.length ? [...PPP.state.selectedItems] : [...PPP.getArtItems()];
    let sliced = 0;

    targets.forEach((it) => {
      const p = it instanceof paper.Shape ? PPPShaping.toPathItem(it) : it;
      if ((p instanceof paper.Path || p instanceof paper.CompoundPath) && p.intersects(cutLine)) {
        const res = p.subtract(blade, { insert: false });
        if (res instanceof paper.CompoundPath) {
          const kids = [...res.children];
          kids.forEach((k) => {
            k.fillColor = p.fillColor ? p.fillColor.clone() : null;
            k.strokeColor = p.strokeColor ? p.strokeColor.clone() : null;
            k.strokeWidth = p.strokeWidth;
            art.addChild(k);
          });
          res.remove();
          p.remove();
          sliced++;
        } else if (res) {
          res.fillColor = p.fillColor ? p.fillColor.clone() : null;
          res.strokeColor = p.strokeColor ? p.strokeColor.clone() : null;
          res.strokeWidth = p.strokeWidth;
          art.addChild(res);
          p.remove();
          sliced++;
        }
      }
    });

    blade.remove();
    cutLine.remove();
    toolState = {};
    if (sliced) {
      PPP.clearSelection();
      PPP.pushHistory();
      PPP.emit('objectsChanged');
      PPP.toast(`Sliced ${sliced} object(s)`);
    }
  }

  function onDownEraser(pt) {
    toolState = { pts: [pt], radius: 10 / (paper.view.zoom || 1) };
  }

  function onDragEraser(pt) {
    toolState.pts.push(pt);
    PPP.getOverlayLayer().activate();
    if (toolState.preview) toolState.preview.remove();
    toolState.preview = new paper.Path({
      segments: toolState.pts,
      strokeColor: 'rgba(255, 107, 107, 0.5)',
      strokeWidth: toolState.radius * 2,
      strokeCap: 'round',
      strokeJoin: 'round'
    });
    PPP.getArtLayer().activate();
  }

  function onUpEraser() {
    if (toolState.preview) toolState.preview.remove();
    const pts = toolState.pts || [];
    if (!pts.length) return;
    const r = toolState.radius;
    // Build eraser union circles along stroke
    let eraserShape = new paper.Path.Circle({ center: pts[0], radius: r, insert: false });
    const step = Math.max(2, Math.floor(pts.length / 28));
    for (let i = step; i < pts.length; i += step) {
      const c = new paper.Path.Circle({ center: pts[i], radius: r, insert: false });
      const u = eraserShape.unite(c, { insert: false });
      eraserShape.remove();
      c.remove();
      eraserShape = u;
    }
    const art = PPP.getArtLayer();
    const targets = PPP.state.selectedItems.length ? [...PPP.state.selectedItems] : [...PPP.getArtItems()];
    let erased = 0;
    targets.forEach((it) => {
      const p = it instanceof paper.Shape ? PPPShaping.toPathItem(it) : it;
      if ((p instanceof paper.Path || p instanceof paper.CompoundPath) && p.bounds.intersects(eraserShape.bounds)) {
        const res = p.subtract(eraserShape, { insert: false });
        res.fillColor = p.fillColor ? p.fillColor.clone() : null;
        res.strokeColor = p.strokeColor ? p.strokeColor.clone() : null;
        res.strokeWidth = p.strokeWidth;
        art.addChild(res);
        p.remove();
        erased++;
      }
    });
    eraserShape.remove();
    toolState = {};
    if (erased) {
      PPP.clearSelection();
      PPP.pushHistory();
      PPP.emit('objectsChanged');
    }
  }

  // ==================== ZOOM TOOL (Z) ====================
  function onDownZoom(pt) {
    toolState = { startPt: pt.clone(), dragged: false };
  }

  function onDragZoom(pt) {
    if (pt.getDistance(toolState.startPt) > 6 / paper.view.zoom) {
      toolState.dragged = true;
      PPP.state.marqueeRect = new paper.Rectangle(toolState.startPt, pt);
      PPP.renderOverlay();
    }
  }

  function onUpZoom(pt, alt) {
    if (toolState.dragged && PPP.state.marqueeRect) {
      const rect = PPP.state.marqueeRect;
      PPP.state.marqueeRect = null;
      const vw = paper.view.viewSize.width;
      const vh = paper.view.viewSize.height;
      const scale = Math.min(vw / rect.width, vh / rect.height, 16);
      paper.view.zoom = Math.max(0.08, scale);
      paper.view.center = rect.center;
      PPP.drawRulers();
      PPP.renderBackdrop();
      PPP.renderGuides();
      PPP.renderOverlay();
      PPP.emit('zoomChanged', paper.view.zoom);
    } else {
      const viewPt = paper.view.projectToView(pt);
      PPP.setZoom(paper.view.zoom * (alt ? 1 / 1.4 : 1.4), viewPt);
    }
    toolState = {};
  }

  // ==================== DRAWING CURVE TOOLS ====================
  function onDownFreehand(pt) {
    PPP.getArtLayer().activate();
    const path = new paper.Path({ segments: [pt] });
    defaultStrokeOnly(path);
    toolState = { path };
  }

  function onDragFreehand(pt) {
    if (toolState.path) toolState.path.add(pt);
  }

  function onUpFreehand() {
    if (!toolState.path) return;
    if (toolState.path.segments.length < 2) { toolState.path.remove(); toolState = {}; return; }
    toolState.path.simplify(2.5);
    toolState.path.name = 'Freehand Curve';
    PPP.setSelection([toolState.path]);
    PPP.pushHistory();
    PPP.emit('objectsChanged');
    toolState = {};
  }

  function onDownTwoPointLine(pt) {
    const s = PPP.snapPoint(pt);
    PPP.getArtLayer().activate();
    const line = new paper.Path.Line({ from: s, to: s });
    defaultStrokeOnly(line);
    line.name = '2-Point Line';
    toolState = { startPt: s, line };
  }

  function onDragTwoPointLine(pt, ctrl) {
    if (!toolState.line) return;
    let end = PPP.snapPoint(pt);
    if (ctrl) {
      const vec = end.subtract(toolState.startPt);
      const a = Math.round(vec.angle / 15) * 15;
      end = toolState.startPt.add(new paper.Point({ angle: a, length: vec.length }));
    }
    toolState.line.segments[1].point = end;
  }

  function onUpTwoPointLine() {
    if (!toolState.line) return;
    if (toolState.line.length < 2) {
      toolState.line.remove();
      toolState = {};
      return;
    }
    const created = toolState.line;
    toolState = {};
    setTool('pick');
    PPP.setSelection([created]);
    PPP.pushHistory();
    PPP.emit('objectsChanged');
  }

  function onDownBezier(pt) {
    const s = PPP.snapPoint(pt);
    PPP.getArtLayer().activate();
    if (!toolState.path) {
      const path = new paper.Path({ segments: [s] });
      defaultStrokeOnly(path);
      path.name = 'Bezier Curve';
      PPP.getOverlayLayer().activate();
      const previewLine = new paper.Path.Line({
        from: s,
        to: s,
        strokeColor: '#339af0',
        strokeWidth: 1 / paper.view.zoom,
        dashArray: [3 / paper.view.zoom, 3 / paper.view.zoom]
      });
      PPP.getArtLayer().activate();
      toolState = { path, previewLine, activeSeg: path.firstSegment };
    } else {
      // Check if clicking near first segment to close path
      const first = toolState.path.firstSegment.point;
      if (toolState.path.segments.length >= 2 && s.getDistance(first) < 8 / paper.view.zoom) {
        finishMultiPointPath(true);
        return;
      }
      const seg = toolState.path.add(s);
      toolState.activeSeg = seg;
      toolState.previewLine.segments[0].point = s;
      toolState.previewLine.segments[1].point = s;
    }
  }

  function onDragBezier(pt) {
    if (!toolState.activeSeg) return;
    const vec = pt.subtract(toolState.activeSeg.point);
    toolState.activeSeg.handleOut = vec;
    toolState.activeSeg.handleIn = vec.multiply(-1);
  }

  function onUpBezier() {
    // Keep path open for next click until closed or Enter/Double-click
  }

  function onDownPolyline(pt) {
    const s = PPP.snapPoint(pt);
    PPP.getArtLayer().activate();
    if (!toolState.path) {
      const path = new paper.Path({ segments: [s] });
      defaultStrokeOnly(path);
      path.name = 'Polyline';
      PPP.getOverlayLayer().activate();
      const previewLine = new paper.Path.Line({
        from: s, to: s, strokeColor: '#339af0', strokeWidth: 1 / paper.view.zoom
      });
      PPP.getArtLayer().activate();
      toolState = { path, previewLine };
    } else {
      const first = toolState.path.firstSegment.point;
      if (toolState.path.segments.length >= 2 && s.getDistance(first) < 8 / paper.view.zoom) {
        finishMultiPointPath(true);
        return;
      }
      toolState.path.add(s);
      toolState.previewLine.segments[0].point = s;
    }
  }

  function finishMultiPointPath(closed = false) {
    if (!toolState.path) return;
    if (toolState.previewLine) toolState.previewLine.remove();
    const p = toolState.path;
    p.closed = closed;
    if (closed) applyDefaultStyle(p);
    if (p.segments.length < 2) {
      p.remove();
    } else {
      PPP.setSelection([p]);
      PPP.pushHistory();
      PPP.emit('objectsChanged');
    }
    toolState = {};
  }

  function onDownArtisticMedia(pt) {
    toolState = { pts: [pt], widths: [4] };
    PPP.getOverlayLayer().activate();
    toolState.preview = new paper.Path({ segments: [pt], strokeColor: PPP.state.toolDefaults.fillColor || '#000', strokeWidth: 6 });
    PPP.getArtLayer().activate();
  }

  function onDragArtisticMedia(pt, delta) {
    if (!toolState.pts) return;
    const speed = delta.length;
    const w = Math.max(2, Math.min(18, 16 - speed * 0.45));
    toolState.pts.push(pt);
    toolState.widths.push(w);
    if (toolState.preview) toolState.preview.add(pt);
  }

  function onUpArtisticMedia() {
    if (toolState.preview) toolState.preview.remove();
    const pts = toolState.pts || [];
    const widths = toolState.widths || [];
    if (pts.length < 3) { toolState = {}; return; }

    const leftSide = [];
    const rightSide = [];
    for (let i = 0; i < pts.length; i++) {
      const pPrev = pts[Math.max(0, i - 1)];
      const pNext = pts[Math.min(pts.length - 1, i + 1)];
      const tan = pNext.subtract(pPrev);
      if (tan.length < 0.01) continue;
      const norm = new paper.Point(-tan.y, tan.x).normalize(widths[i]);
      leftSide.push(pts[i].add(norm));
      rightSide.unshift(pts[i].subtract(norm));
    }
    PPP.getArtLayer().activate();
    const brush = new paper.Path({
      segments: [...leftSide, ...rightSide],
      closed: true
    });
    brush.smooth({ type: 'catmull-rom', factor: 0.5 });
    brush.fillColor = PPP.state.toolDefaults.fillColor || '#000000';
    brush.strokeColor = null;
    brush.name = 'Artistic Brush';
    PPP.setSelection([brush]);
    PPP.pushHistory();
    PPP.emit('objectsChanged');
    toolState = {};
  }

  // ==================== BASIC SHAPES ====================
  function onDownRect(pt) {
    const s = PPP.snapPoint(pt);
    PPP.getArtLayer().activate();
    const rect = new paper.Shape.Rectangle({ point: s, size: [1, 1], radius: PPP.state.toolDefaults.cornerRadius || 0 });
    applyDefaultStyle(rect);
    rect.name = 'Rectangle';
    toolState = { startPt: s, item: rect };
  }

  function onDragRect(pt, shift, ctrl) {
    if (!toolState.item) return;
    const cur = PPP.snapPoint(pt);
    let dx = cur.x - toolState.startPt.x;
    let dy = cur.y - toolState.startPt.y;
    if (ctrl) {
      const m = Math.max(Math.abs(dx), Math.abs(dy));
      dx = m * Math.sign(dx || 1);
      dy = m * Math.sign(dy || 1);
    }
    const rect = shift
      ? new paper.Rectangle(toolState.startPt.subtract([dx, dy]), toolState.startPt.add([dx, dy]))
      : new paper.Rectangle(toolState.startPt, toolState.startPt.add([dx, dy]));
    toolState.item.size = rect.size;
    toolState.item.position = rect.center;
  }

  function onDownEllipse(pt) {
    const s = PPP.snapPoint(pt);
    PPP.getArtLayer().activate();
    const ell = new paper.Shape.Ellipse({ point: s, size: [1, 1] });
    applyDefaultStyle(ell);
    ell.name = 'Ellipse';
    toolState = { startPt: s, item: ell };
  }

  function onDragEllipse(pt, shift, ctrl) {
    onDragRect(pt, shift, ctrl);
  }

  function onDownThreePoint(pt, kind) {
    if (!toolState.step) {
      const s = PPP.snapPoint(pt);
      PPP.getOverlayLayer().activate();
      const baseLine = new paper.Path.Line({ from: s, to: s, strokeColor: '#339af0', strokeWidth: 1.5 / paper.view.zoom });
      PPP.getArtLayer().activate();
      toolState = { step: 1, kind, p1: s, p2: s, baseLine };
    } else if (toolState.step === 2) {
      // Finalize 3-point shape
      if (toolState.baseLine) toolState.baseLine.remove();
      const created = toolState.item;
      toolState = {};
      if (created) {
        setTool('pick');
        PPP.setSelection([created]);
        PPP.pushHistory();
        PPP.emit('objectsChanged');
      }
    }
  }

  function onDragThreePoint(pt) {
    if (toolState.step === 1 && toolState.baseLine) {
      toolState.p2 = PPP.snapPoint(pt);
      toolState.baseLine.segments[1].point = toolState.p2;
    }
  }

  function onUpThreePoint(pt) {
    if (toolState.step === 1) {
      if (toolState.p1.getDistance(toolState.p2) < 4) {
        if (toolState.baseLine) toolState.baseLine.remove();
        toolState = {};
        return;
      }
      toolState.step = 2;
      const vec = toolState.p2.subtract(toolState.p1);
      const w = vec.length;
      const angle = vec.angle;
      PPP.getArtLayer().activate();
      const shape = toolState.kind === 'rect'
        ? new paper.Shape.Rectangle({ center: toolState.p1.add(vec.divide(2)), size: [w, 10] })
        : new paper.Shape.Ellipse({ center: toolState.p1.add(vec.divide(2)), size: [w, 10] });
      applyDefaultStyle(shape);
      shape.rotation = angle;
      shape.name = toolState.kind === 'rect' ? '3-Point Rectangle' : '3-Point Ellipse';
      toolState.item = shape;
      // Listen once for mousemove in step 2
      const moveFn = (ev) => {
        if (toolState.step !== 2 || !toolState.item) {
          paper.view.off('mousemove', moveFn);
          return;
        }
        const cur = ev.point;
        const mid = toolState.p1.add(toolState.p2).divide(2);
        const h = Math.max(4, cur.getDistance(mid) * 2);
        toolState.item.size = new paper.Size(w, h);
        toolState.item.position = mid;
      };
      paper.view.on('mousemove', moveFn);
    }
  }

  function onDownShapeGenerator(pt) {
    const s = PPP.snapPoint(pt);
    toolState = { startPt: s, item: null };
  }

  function onDragShapeGenerator(pt, ctrl) {
    if (toolState.item) toolState.item.remove();
    const cur = PPP.snapPoint(pt);
    let r = cur.getDistance(toolState.startPt);
    if (r < 2) return;
    PPP.getArtLayer().activate();
    const d = PPP.state.toolDefaults;
    let item = null;

    if (activeToolId === 'polygon') {
      item = new paper.Path.RegularPolygon({
        center: toolState.startPt,
        sides: Math.max(3, d.polySides || 5),
        radius: r
      });
      item.name = `Polygon (${d.polySides || 5})`;
    } else if (activeToolId === 'star') {
      item = new paper.Path.Star({
        center: toolState.startPt,
        points: Math.max(3, d.starPoints || 5),
        radius1: r,
        radius2: r * (d.starSharpness || 0.45)
      });
      item.name = `Star (${d.starPoints || 5})`;
    } else if (activeToolId === 'spiral') {
      const revs = Math.max(1, d.spiralRevs || 4);
      const pts = [];
      const totalSteps = revs * 24;
      for (let i = 0; i <= totalSteps; i++) {
        const t = i / totalSteps;
        const ang = t * revs * Math.PI * 2;
        const rad = r * t;
        pts.push(toolState.startPt.add([Math.cos(ang) * rad, Math.sin(ang) * rad]));
      }
      item = new paper.Path({ segments: pts });
      item.smooth();
      defaultStrokeOnly(item);
      item.name = 'Spiral';
      toolState.item = item;
      return;
    } else if (activeToolId === 'commonShape') {
      item = buildCommonShape(d.commonShape || 'heart', toolState.startPt, cur, ctrl);
    }

    if (item) {
      applyDefaultStyle(item);
      toolState.item = item;
    }
  }

  function buildCommonShape(kind, p1, p2, ctrl) {
    let dx = p2.x - p1.x;
    let dy = p2.y - p1.y;
    if (ctrl) {
      const m = Math.max(Math.abs(dx), Math.abs(dy));
      dx = m * Math.sign(dx || 1);
      dy = m * Math.sign(dy || 1);
    }
    const rect = new paper.Rectangle(p1, p1.add([dx, dy]));
    const w = Math.max(10, rect.width);
    const h = Math.max(10, rect.height);
    const x = rect.left;
    const y = rect.top;

    let path;
    if (kind === 'arrow') {
      path = new paper.Path({
        segments: [
          [x, y + h * 0.3], [x + w * 0.6, y + h * 0.3], [x + w * 0.6, y],
          [x + w, y + h * 0.5],
          [x + w * 0.6, y + h], [x + w * 0.6, y + h * 0.7], [x, y + h * 0.7]
        ],
        closed: true
      });
      path.name = 'Arrow';
    } else if (kind === 'heart') {
      path = new paper.Path(
        `M ${x + w * 0.5} ${y + h * 0.92} ` +
        `C ${x + w * 0.1} ${y + h * 0.65}, ${x} ${y + h * 0.35}, ${x + w * 0.25} ${y + h * 0.12} ` +
        `C ${x + w * 0.4} ${y}, ${x + w * 0.5} ${y + h * 0.18}, ${x + w * 0.5} ${y + h * 0.25} ` +
        `C ${x + w * 0.5} ${y + h * 0.18}, ${x + w * 0.6} ${y}, ${x + w * 0.75} ${y + h * 0.12} ` +
        `C ${x + w} ${y + h * 0.35}, ${x + w * 0.9} ${y + h * 0.65}, ${x + w * 0.5} ${y + h * 0.92} Z`
      );
      path.name = 'Heart';
    } else if (kind === 'cross') {
      path = new paper.Path({
        segments: [
          [x + w * 0.33, y], [x + w * 0.67, y], [x + w * 0.67, y + h * 0.33],
          [x + w, y + h * 0.33], [x + w, y + h * 0.67], [x + w * 0.67, y + h * 0.67],
          [x + w * 0.67, y + h], [x + w * 0.33, y + h], [x + w * 0.33, y + h * 0.67],
          [x, y + h * 0.67], [x, y + h * 0.33], [x + w * 0.33, y + h * 0.33]
        ],
        closed: true
      });
      path.name = 'Cross';
    } else if (kind === 'speech') {
      path = new paper.Path({
        segments: [
          [x, y], [x + w, y], [x + w, y + h * 0.72],
          [x + w * 0.45, y + h * 0.72], [x + w * 0.22, y + h], [x + w * 0.28, y + h * 0.72],
          [x, y + h * 0.72]
        ],
        closed: true
      });
      path.name = 'Speech Callout';
    } else if (kind === 'badge') {
      path = new paper.Path.Star({
        center: rect.center,
        points: 16,
        radius1: Math.min(w, h) / 2,
        radius2: Math.min(w, h) * 0.41
      });
      path.name = 'Starburst Badge';
    } else {
      path = new paper.Path({
        segments: [[x + w * 0.5, y], [x + w, y + h * 0.5], [x + w * 0.5, y + h], [x, y + h * 0.5]],
        closed: true
      });
      path.name = 'Diamond';
    }
    return path;
  }

  function onUpGenericShape() {
    const wasTiny = !toolState.item || (toolState.item.bounds.width < 4 && toolState.item.bounds.height < 4);
    if (wasTiny && toolState.startPt) {
      // Friendly single-click shape creation!
      if (toolState.item) toolState.item.remove();
      const s = toolState.startPt;
      const d = PPP.state.toolDefaults;
      PPP.getArtLayer().activate();
      let created = null;
      if (activeToolId === 'rectangle') {
        created = new paper.Shape.Rectangle({ center: s, size: [120, 84], radius: d.cornerRadius || 0 });
        created.name = 'Rectangle';
      } else if (activeToolId === 'ellipse') {
        created = new paper.Shape.Ellipse({ center: s, size: [105, 105] });
        created.name = 'Ellipse';
      } else if (activeToolId === 'polygon') {
        created = new paper.Path.RegularPolygon({ center: s, sides: Math.max(3, d.polySides || 5), radius: 56 });
        created.name = `Polygon (${d.polySides || 5})`;
      } else if (activeToolId === 'star') {
        created = new paper.Path.Star({ center: s, points: Math.max(3, d.starPoints || 5), radius1: 60, radius2: 60 * (d.starSharpness || 0.45) });
        created.name = `Star (${d.starPoints || 5})`;
      } else if (activeToolId === 'commonShape') {
        created = buildCommonShape(d.commonShape || 'heart', s.subtract([50, 50]), s.add([50, 50]), true);
      }
      if (created) {
        applyDefaultStyle(created);
        toolState = {};
        setTool('pick');
        PPP.setSelection([created]);
        PPP.pushHistory();
        PPP.emit('objectsChanged');
        return;
      }
    } else if (toolState.item) {
      const created = toolState.item;
      toolState = {};
      setTool('pick');
      PPP.setSelection([created]);
      PPP.pushHistory();
      PPP.emit('objectsChanged');
      return;
    }
    toolState = {};
  }

  // ==================== TEXT TOOL (F8) ====================
  let editingTargetText = null;

  function onDownText(pt) {
    const hit = hitTestArt(pt);
    if (hit instanceof paper.PointText) {
      openInlineTextEditor(hit.point, hit);
    } else {
      openInlineTextEditor(pt, null);
    }
  }

  function openInlineTextEditor(docPt, existingItem) {
    const ed = document.getElementById('inline-text-editor');
    if (!ed) return;
    editingTargetText = existingItem || null;
    const viewPt = paper.view.projectToView(docPt);
    const d = PPP.state.toolDefaults;
    const fontFamily = existingItem ? existingItem.fontFamily : d.fontFamily;
    const fontSize = existingItem ? existingItem.fontSize : d.fontSize;
    const bold = existingItem ? existingItem.fontWeight === 'bold' : d.fontBold;
    const italic = existingItem ? !!existingItem.data?.fontItalic : !!d.fontItalic;
    const align = existingItem ? (existingItem.justification || 'left') : (d.textAlign || 'left');
    const letterSp = existingItem ? (existingItem.data?.letterSpacing || 0) : (d.letterSpacing || 0);
    const leading = existingItem ? (existingItem.leading || fontSize * 1.25) : (fontSize * (d.lineHeightRatio || 1.25));
    if (window.PPPFonts?.ensureFontLoaded) window.PPPFonts.ensureFontLoaded(fontFamily);

    const z = paper.view.zoom || 1;
    ed.style.display = 'block';
    ed.style.left = `${viewPt.x}px`;
    ed.style.top = `${viewPt.y - fontSize * z * 0.8}px`;
    ed.style.fontFamily = fontFamily;
    ed.style.fontSize = `${Math.max(10, fontSize * z)}px`;
    ed.style.fontWeight = bold ? 'bold' : 'normal';
    ed.style.fontStyle = italic ? 'italic' : 'normal';
    ed.style.textAlign = align;
    ed.style.letterSpacing = `${letterSp * z}px`;
    ed.style.lineHeight = `${(leading / Math.max(1, fontSize)).toFixed(3)}`;
    if (existingItem?.data?.boxWidth > 0 && (existingItem.data?.boxMode || 'autoWidth') !== 'autoWidth') {
      ed.style.whiteSpace = 'pre-wrap';
      ed.style.width = `${Math.max(60, existingItem.data.boxWidth * z)}px`;
    } else {
      ed.style.whiteSpace = 'pre';
    }
    ed.value = existingItem ? existingItem.content : '';
    ed.dataset.docX = docPt.x;
    ed.dataset.docY = docPt.y;
    if (existingItem) existingItem.visible = false;

    const autoSize = () => {
      if (existingItem?.data?.boxWidth > 0 && (existingItem.data?.boxMode || 'autoWidth') !== 'autoWidth') {
        ed.style.height = 'auto';
        ed.style.height = `${Math.max(28, ed.scrollHeight + 8)}px`;
        return;
      }
      ed.style.width = 'auto';
      ed.style.height = 'auto';
      ed.style.width = `${Math.max(90, ed.scrollWidth + 14)}px`;
      ed.style.height = `${Math.max(28, ed.scrollHeight + 8)}px`;
    };
    ed.oninput = autoSize;
    autoSize();
    setTimeout(() => ed.focus(), 10);

    ed.onkeydown = (e) => {
      if (e.key === 'Escape' || (e.key === 'Enter' && e.ctrlKey)) {
        e.preventDefault();
        commitInlineTextIfOpen();
      }
    };
    ed.onblur = () => {
      commitInlineTextIfOpen();
    };
  }

  function commitInlineTextIfOpen() {
    const ed = document.getElementById('inline-text-editor');
    if (!ed || ed.style.display === 'none') return;
    const val = ed.value;
    const x = parseFloat(ed.dataset.docX || '0');
    const y = parseFloat(ed.dataset.docY || '0');
    ed.style.display = 'none';
    ed.onblur = null;

    if (editingTargetText) {
      editingTargetText.visible = true;
      if (val.trim()) {
        editingTargetText.content = val;
        editingTargetText.name = `Text: ${val.slice(0, 16)}`;
        PPP.setSelection([editingTargetText]);
        PPP.pushHistory();
      } else {
        editingTargetText.remove();
        PPP.clearSelection();
        PPP.pushHistory();
      }
      editingTargetText = null;
      PPP.emit('objectsChanged');
      return;
    }

    if (val.trim()) {
      const d = PPP.state.toolDefaults;
      PPP.getArtLayer().activate();
      const txt = new paper.PointText({
        point: [x, y],
        content: val,
        fontFamily: d.fontFamily || 'Arial',
        fontSize: d.fontSize || 36,
        fontWeight: d.fontBold ? 'bold' : 'normal',
        justification: d.textAlign || 'left',
        leading: (d.fontSize || 36) * (d.lineHeightRatio || 1.25),
        fillColor: d.fillColor || '#000000',
        data: {
          fontItalic: !!d.fontItalic,
          letterSpacing: d.letterSpacing || 0,
          textCase: d.textCase || 'none',
          boxMode: 'autoWidth',
          boxWidth: null,
          boxHeight: null,
          stretchText: false
        }
      });
      txt.name = `Text: ${val.slice(0, 16)}`;
      setTool('pick');
      PPP.setSelection([txt]);
      PPP.pushHistory();
      PPP.emit('objectsChanged');
    } else {
      setTool('pick');
    }
  }

  // ==================== PARALLEL DIMENSION TOOL ====================
  function onDownDimension(pt) {
    const s = PPP.snapPoint(pt);
    toolState = { startPt: s, group: null };
  }

  function onDragDimension(pt) {
    if (toolState.group) toolState.group.remove();
    const end = PPP.snapPoint(pt);
    const dist = toolState.startPt.getDistance(end);
    if (dist < 4) return;
    PPP.getArtLayer().activate();
    const grp = new paper.Group({ name: 'Dimension' });
    const dir = end.subtract(toolState.startPt).normalize();
    const perp = new paper.Point(-dir.y, dir.x).multiply(14);
    const a = toolState.startPt.add(perp);
    const b = end.add(perp);

    grp.addChild(new paper.Path.Line({ from: toolState.startPt, to: a, strokeColor: '#495057', strokeWidth: 1 }));
    grp.addChild(new paper.Path.Line({ from: end, to: b, strokeColor: '#495057', strokeWidth: 1 }));
    grp.addChild(new paper.Path.Line({ from: a, to: b, strokeColor: '#111111', strokeWidth: 1.2 }));

    const labelStr = `${U.formatVal(dist, PPP.state.unit)} ${PPP.state.unit}`;
    const mid = a.add(b).divide(2);
    const txt = new paper.PointText({
      point: mid.subtract(new paper.Point(0, 4)),
      content: labelStr,
      justification: 'center',
      fontSize: 12,
      fontFamily: 'Segoe UI',
      fillColor: '#111111'
    });
    grp.addChild(txt);
    toolState.group = grp;
  }

  function onUpDimension() {
    const created = toolState.group;
    toolState = {};
    if (created) {
      setTool('pick');
      PPP.setSelection([created]);
      PPP.pushHistory();
      PPP.emit('objectsChanged');
    }
  }

  // ==================== INTERACTIVE EFFECTS (DROP SHADOW / CONTOUR / BLEND / TRANSPARENCY) ====================
  function onDownDropShadow(pt) {
    const hit = hitTestArt(pt);
    if (hit) PPP.setSelection([hit]);
    if (!PPP.state.selectedItems.length) return;
    toolState = { startPt: pt.clone() };
  }

  function onDragDropShadow(pt) {
    if (!toolState.startPt || !PPP.state.selectedItems.length) return;
    const delta = pt.subtract(toolState.startPt);
    PPP.state.selectedItems.forEach((it) => {
      it.shadowColor = new paper.Color(0, 0, 0, 0.45);
      it.shadowBlur = 12;
      it.shadowOffset = delta;
    });
  }

  function onUpDropShadow() {
    if (toolState.startPt) PPP.pushHistory();
    toolState = {};
  }

  function onDownContour(pt) {
    const hit = hitTestArt(pt);
    if (hit) PPP.setSelection([hit]);
    if (!PPP.state.selectedItems.length) return;
    PPP.getOverlayLayer().activate();
    const guideLine = new paper.Path.Line({
      from: pt,
      to: pt,
      strokeColor: '#40c057',
      strokeWidth: 1.5 / paper.view.zoom,
      dashArray: [4 / paper.view.zoom, 3 / paper.view.zoom]
    });
    PPP.getArtLayer().activate();
    toolState = { startPt: pt.clone(), guideLine };
  }

  function onDragContour(pt) {
    if (toolState.guideLine) toolState.guideLine.segments[1].point = pt;
  }

  function onUpContour() {
    if (toolState.guideLine) toolState.guideLine.remove();
    if (!toolState.startPt || !PPP.state.selectedItems.length) { toolState = {}; return; }
    const item = PPP.state.selectedItems[0];
    const distStart = toolState.startPt.getDistance(item.bounds.center);
    const distEnd = PPP.state.mouseDocPt.getDistance(item.bounds.center);
    const direction = distEnd < distStart ? 'inside' : 'outside';
    const dragMm = Math.max(1.5, Math.min(18, U.fromPx(toolState.startPt.getDistance(PPP.state.mouseDocPt), 'mm') / 3));
    PPPShaping.applyContour({ direction, steps: 3, offsetMm: Number(dragMm.toFixed(1)) });
    toolState = {};
  }

  function onDownBlend(pt) {
    const hit = hitTestArt(pt);
    if (!hit) return;
    PPP.getOverlayLayer().activate();
    const line = new paper.Path.Line({ from: hit.position, to: pt, strokeColor: '#40c057', strokeWidth: 2 / paper.view.zoom });
    PPP.getArtLayer().activate();
    toolState = { first: hit, line };
  }

  function onDragBlend(pt) {
    if (toolState.line) toolState.line.segments[1].point = pt;
  }

  function onUpBlend(pt) {
    if (toolState.line) toolState.line.remove();
    if (!toolState.first) return;
    const second = hitTestArt(pt);
    if (second && second !== toolState.first) {
      PPP.setSelection([toolState.first, second]);
      PPPShaping.applyBlend(8);
    }
    toolState = {};
  }

  function onDownTransparency(pt) {
    const hit = hitTestArt(pt);
    if (hit) PPP.setSelection([hit]);
    toolState = { startPt: pt.clone() };
  }

  function onDragTransparency(pt) {
    if (!PPP.state.selectedItems.length || !toolState.startPt) return;
    const d = Math.min(1, Math.max(0.08, 1 - pt.getDistance(toolState.startPt) / 200));
    PPP.state.selectedItems.forEach((it) => { it.opacity = d; });
    PPP.emit('selectionChanged');
  }

  function onUpTransparency() {
    if (toolState.startPt) PPP.pushHistory();
    toolState = {};
  }

  // ==================== EYEDROPPER / INTERACTIVE FILL / SMART FILL ====================
  function onDownEyedropper(pt, shift) {
    const hit = hitTestArt(pt);
    if (!hit) return;
    if (shift && sampledColor) {
      PPP.setSelection([hit]);
      PPP.applyFillColor(sampledColor);
      PPP.toast(`Applied sampled color ${sampledColor}`);
      return;
    }
    if (hit.fillColor) {
      sampledColor = hit.fillColor.toCSS(true);
      PPP.state.toolDefaults.fillColor = sampledColor;
      if (PPP.state.selectedItems.length) PPP.applyFillColor(sampledColor);
      PPP.emit('defaultsChanged');
      PPP.toast(`Sampled color: ${sampledColor} (Shift+Click to fill target)`);
    }
  }

  function onDownInteractiveFill(pt) {
    const h = hitTestHandle(pt);
    if (h && (h.kind === 'gradStart' || h.kind === 'gradEnd')) {
      toolState = { mode: h.kind, item: h.item };
      return;
    }
    const hit = hitTestArt(pt);
    const target = hit || PPP.state.selectedItems[0];
    if (!target) return;
    PPP.setSelection([target]);
    const c1 = target.fillColor && !target.fillColor.gradient ? target.fillColor.toCSS(true) : '#339af0';
    const c2 = '#ff6b6b';
    target.fillColor = {
      gradient: { stops: [c1, c2] },
      origin: pt,
      destination: pt.add([1, 0])
    };
    toolState = { mode: 'gradEnd', item: target };
    PPP.renderOverlay();
  }

  function onDragInteractiveFill(pt) {
    if (!toolState.item || !toolState.item.fillColor?.gradient) return;
    if (toolState.mode === 'gradStart') toolState.item.fillColor.origin = pt;
    else toolState.item.fillColor.destination = pt;
    PPP.renderOverlay();
  }

  function onUpInteractiveFill() {
    if (toolState.item) PPP.pushHistory();
    toolState = {};
  }

  function onDownSmartFill(pt) {
    // Find all closed vector paths containing clicked point and intersect them to fill the enclosed sub-region!
    const art = PPP.getArtLayer();
    const containing = PPP.getArtItems()
      .map((it) => (it instanceof paper.Shape ? PPPShaping.toPathItem(it) : it))
      .filter((it) => (it instanceof paper.Path || it instanceof paper.CompoundPath) && it.contains(pt));

    if (!containing.length) {
      return PPP.toast('Click inside an enclosed shape or overlapping region');
    }

    let region = containing[0].clone({ insert: false });
    for (let i = 1; i < containing.length; i++) {
      const next = region.intersect(containing[i], { insert: false });
      region.remove();
      region = next;
    }

    // Subtract any overlapping shapes that do NOT contain pt (holes / adjacent cuts)
    const others = PPP.getArtItems()
      .filter((it) => (it instanceof paper.Path || it instanceof paper.CompoundPath) && !it.contains(pt) && it.bounds.intersects(region.bounds));
    for (const o of others) {
      const next = region.subtract(o, { insert: false });
      region.remove();
      region = next;
    }

    if (region && !region.bounds.isEmpty()) {
      art.activate();
      art.addChild(region);
      region.fillColor = PPP.state.toolDefaults.fillColor || '#40C057';
      region.strokeColor = PPP.state.toolDefaults.strokeColor || '#000000';
      region.strokeWidth = U.toPx(PPP.state.toolDefaults.strokeWidthPt || 0.75, 'pt');
      region.name = 'Smart Fill';
      PPP.setSelection([region]);
      PPP.pushHistory();
      PPP.emit('objectsChanged');
      PPP.toast('Smart Fill created');
    } else if (region) {
      region.remove();
    }
  }

  let nudgeHistoryTimer = null;
  function nudgeSelection(dx, dy) {
    if (activeToolId === 'shape' && selectedNodes.length > 0) {
      selectedNodes.forEach((seg) => {
        seg.point = seg.point.add([dx, dy]);
      });
      PPP.scheduleOverlay();
      clearTimeout(nudgeHistoryTimer);
      nudgeHistoryTimer = setTimeout(() => PPP.pushHistory(), 320);
      return true;
    }
    const sel = PPP.state.selectedItems;
    if (!sel.length) return false;
    sel.forEach((it) => {
      it.position = it.position.add([dx, dy]);
    });
    if (PPP.state.customPivot) {
      const b = PPP.getSelectionBounds();
      if (b) PPP.state.customPivot = b.center.clone();
    }
    PPP.scheduleOverlay();
    PPP.emit('transforming');
    clearTimeout(nudgeHistoryTimer);
    nudgeHistoryTimer = setTimeout(() => {
      PPP.pushHistory();
      PPP.emit('selectionChanged');
    }, 320);
    return true;
  }

  return {
    initCanvasEvents,
    setTool,
    togglePickTool,
    nudgeSelection,
    getActiveTool: () => activeToolId,
    getSelectedNodes,
    nodeAction,
    executeCrop,
    finishMultiPointPath,
    commitInlineTextIfOpen,
    openInlineTextEditor
  };
})();
