window.PPPShaping = (() => {
  const U = window.PPPUnits;

  function toPathItem(item) {
    if (!item) return null;
    if (item instanceof paper.Shape) {
      const p = item.toPath(true);
      p.data = { ...(item.data || {}) };
      p.name = item.name;
      item.remove();
      return p;
    }
    return item;
  }

  function cloneStyle(src, dst) {
    if (!src || !dst) return;
    dst.fillColor = src.fillColor ? src.fillColor.clone() : null;
    dst.strokeColor = src.strokeColor ? src.strokeColor.clone() : null;
    dst.strokeWidth = src.strokeWidth;
    dst.dashArray = src.dashArray ? [...src.dashArray] : null;
    dst.strokeCap = src.strokeCap;
    dst.strokeJoin = src.strokeJoin;
    dst.opacity = src.opacity;
    if (src.shadowColor) {
      dst.shadowColor = src.shadowColor.clone();
      dst.shadowBlur = src.shadowBlur;
      dst.shadowOffset = src.shadowOffset ? src.shadowOffset.clone() : null;
    }
  }

  function asPathItems(items) {
    return items.map((it) => {
      if (it instanceof paper.Shape) return toPathItem(it);
      return it;
    }).filter((it) => it instanceof paper.Path || it instanceof paper.CompoundPath);
  }

  // Boolean Shaping Operations (Weld, Trim, Intersect, Simplify, Front-Back, Back-Front, Boundary)
  function booleanOp(mode) {
    const sel = PPP.state.selectedItems;
    if (sel.length < 2) {
      return PPP.toast('Select at least 2 vector objects for Shaping');
    }

    const paths = asPathItems([...sel]);
    if (paths.length < 2) {
      return PPP.toast('Convert selected objects to curves first (Ctrl+Q)');
    }

    // Sort by z-order (index in layer: lower index = back, higher index = front)
    paths.sort((a, b) => a.index - b.index);
    const artLayer = PPP.getArtLayer();
    artLayer.activate();

    let result = null;
    try {
      if (mode === 'weld') {
        result = paths[0].clone({ insert: false });
        for (let i = 1; i < paths.length; i++) {
          const next = result.unite(paths[i], { insert: false });
          result.remove();
          result = next;
        }
        cloneStyle(paths[paths.length - 1], result);
        artLayer.addChild(result);
        paths.forEach((p) => p.remove());
        PPP.setSelection([result]);
      } else if (mode === 'intersect') {
        result = paths[0].clone({ insert: false });
        for (let i = 1; i < paths.length; i++) {
          const next = result.intersect(paths[i], { insert: false });
          result.remove();
          result = next;
        }
        cloneStyle(paths[paths.length - 1], result);
        artLayer.addChild(result);
        paths.forEach((p) => p.remove());
        PPP.setSelection([result]);
      } else if (mode === 'trim') {
        // Frontmost object(s) trim the backmost target object (or last selected trims earlier)
        const cutter = paths[paths.length - 1];
        const newSel = [];
        for (let i = 0; i < paths.length - 1; i++) {
          const target = paths[i];
          const trimmed = target.subtract(cutter, { insert: false });
          cloneStyle(target, trimmed);
          artLayer.addChild(trimmed);
          target.remove();
          newSel.push(trimmed);
        }
        newSel.push(cutter);
        PPP.setSelection(newSel);
      } else if (mode === 'frontMinusBack') {
        const front = paths[paths.length - 1];
        let res = front.clone({ insert: false });
        for (let i = 0; i < paths.length - 1; i++) {
          const next = res.subtract(paths[i], { insert: false });
          res.remove();
          res = next;
        }
        cloneStyle(front, res);
        artLayer.addChild(res);
        paths.forEach((p) => p.remove());
        PPP.setSelection([res]);
      } else if (mode === 'backMinusFront') {
        const back = paths[0];
        let res = back.clone({ insert: false });
        for (let i = 1; i < paths.length; i++) {
          const next = res.subtract(paths[i], { insert: false });
          res.remove();
          res = next;
        }
        cloneStyle(back, res);
        artLayer.addChild(res);
        paths.forEach((p) => p.remove());
        PPP.setSelection([res]);
      } else if (mode === 'simplify') {
        // Each back object is trimmed by all objects in front of it
        const out = [];
        for (let i = 0; i < paths.length; i++) {
          let cur = paths[i].clone({ insert: false });
          for (let j = i + 1; j < paths.length; j++) {
            const next = cur.subtract(paths[j], { insert: false });
            cur.remove();
            cur = next;
          }
          cloneStyle(paths[i], cur);
          artLayer.addChild(cur);
          out.push(cur);
        }
        paths.forEach((p) => p.remove());
        PPP.setSelection(out);
      } else if (mode === 'boundary') {
        let res = paths[0].clone({ insert: false });
        for (let i = 1; i < paths.length; i++) {
          const next = res.unite(paths[i], { insert: false });
          res.remove();
          res = next;
        }
        res.fillColor = null;
        res.strokeColor = '#000000';
        res.strokeWidth = U.toPx(1.5, 'pt');
        res.name = 'Boundary';
        artLayer.addChild(res);
        PPP.setSelection([res]);
      }
      PPP.pushHistory();
      PPP.emit('objectsChanged');
      PPP.toast(`Shaping: ${mode}`);
    } catch (err) {
      PPP.toast('Shaping error: ' + err.message);
    }
  }

  // Group / Ungroup (Ctrl+G / Ctrl+U)
  function groupSelected() {
    const sel = PPP.state.selectedItems;
    if (sel.length < 2) return PPP.toast('Select 2+ objects to group');
    const sorted = [...sel].sort((a, b) => a.index - b.index);
    const grp = new paper.Group({ insert: false });
    sorted[0].parent.insertChild(sorted[sorted.length - 1].index + 1, grp);
    sorted.forEach((it) => grp.addChild(it));
    grp.name = 'Group';
    PPP.setSelection([grp]);
    PPP.pushHistory();
    PPP.emit('objectsChanged');
    PPP.toast('Grouped');
  }

  function ungroupSelected() {
    const sel = PPP.state.selectedItems;
    const newSel = [];
    let did = false;
    sel.forEach((it) => {
      if (it instanceof paper.Group && !it.data?.isPowerClip) {
        const parent = it.parent;
        const idx = it.index;
        const mat = it.matrix && !it.matrix.isIdentity() ? it.matrix.clone() : null;
        const children = [...it.children];
        children.forEach((c, i) => {
          parent.insertChild(idx + i, c);
          if (mat) c.transform(mat);
          newSel.push(c);
        });
        it.remove();
        did = true;
      } else {
        newSel.push(it);
      }
    });
    if (did) {
      PPP.setSelection(newSel);
      PPP.pushHistory();
      PPP.emit('objectsChanged');
      PPP.toast('Ungrouped');
    }
  }

  // Combine (Ctrl+L) & Break Apart (Ctrl+K)
  function combineSelected() {
    const sel = PPP.state.selectedItems;
    if (sel.length < 2) return PPP.toast('Select 2+ paths to Combine');
    const paths = asPathItems([...sel]);
    if (paths.length < 2) return;
    const cp = new paper.CompoundPath({ insert: true });
    const styleSrc = paths[paths.length - 1];
    paths.forEach((p) => {
      if (p instanceof paper.CompoundPath) {
        [...p.children].forEach((c) => cp.addChild(c));
        p.remove();
      } else {
        cp.addChild(p);
      }
    });
    cloneStyle(styleSrc, cp);
    cp.name = 'Combined Curve';
    PPP.setSelection([cp]);
    PPP.pushHistory();
    PPP.emit('objectsChanged');
    PPP.toast('Combined (Ctrl+L)');
  }

  function breakApartSelected() {
    const sel = PPP.state.selectedItems;
    if (!sel.length) return;
    const out = [];
    let changed = false;
    sel.forEach((it) => {
      if (it instanceof paper.CompoundPath) {
        const parent = it.parent;
        const idx = it.index;
        const children = [...it.children];
        children.forEach((c, i) => {
          cloneStyle(it, c);
          parent.insertChild(idx + i, c);
          out.push(c);
        });
        it.remove();
        changed = true;
      } else if (it instanceof paper.Group) {
        const parent = it.parent;
        const idx = it.index;
        const children = [...it.children];
        children.forEach((c, i) => {
          parent.insertChild(idx + i, c);
          out.push(c);
        });
        it.remove();
        changed = true;
      } else {
        out.push(it);
      }
    });
    if (changed) {
      PPP.setSelection(out);
      PPP.pushHistory();
      PPP.emit('objectsChanged');
      PPP.toast('Broken Apart (Ctrl+K)');
    }
  }

  // Convert to Curves (Ctrl+Q) — works on Shapes AND real Text via opentype.js!
  async function convertToCurves() {
    const sel = [...PPP.state.selectedItems];
    if (!sel.length) return PPP.toast('Select an object to convert to curves');
    const out = [];
    let converted = 0;

    for (const it of sel) {
      if (it instanceof paper.Shape) {
        const p = toPathItem(it);
        p.name = (it.name || 'Shape') + ' (Curve)';
        out.push(p);
        converted++;
      } else if (it instanceof paper.PointText) {
        const textCurves = await convertPointTextToCurves(it);
        if (textCurves) {
          out.push(textCurves);
          converted++;
        } else {
          out.push(it);
        }
      } else {
        out.push(it);
      }
    }

    if (converted > 0) {
      PPP.setSelection(out);
      PPP.pushHistory();
      PPP.emit('objectsChanged');
      PPP.toast('Converted to Curves (Ctrl+Q)');
    } else {
      PPP.toast('Selected object is already a curve');
    }
  }

  async function convertPointTextToCurves(textItem) {
    const fontFamily = textItem.fontFamily || 'Arial';
    const fontWeight = textItem.fontWeight || 'normal';
    const fontItalic = !!textItem.data?.fontItalic;
    const font = await PPP.loadOpentypeFont(fontFamily, fontWeight, fontItalic);
    if (!font) {
      PPP.toast('Could not load font glyphs for curves');
      return null;
    }
    if (font._pppIsFallback && fontFamily.toLowerCase() !== 'arial') {
      PPP.toast(`"${fontFamily}" glyphs unavailable offline — using fallback font`);
    }
    const content = textItem.content || '';
    const lines = PPP.getPointTextLines ? PPP.getPointTextLines(textItem) : content.split('\n');
    const fontSize = textItem.fontSize || 24;
    const lineHeight = textItem.leading || fontSize * 1.25;
    const letterSpacing = textItem.data?.letterSpacing || 0;
    const savedRot = textItem.rotation || 0;
    if (savedRot) textItem.rotate(-savedRot);
    const origBounds = textItem.bounds.clone();

    const group = new paper.Group({ insert: false });
    textItem.parent.insertChild(textItem.index, group);

    const just = textItem.justification || 'left';
    const measureLineOt = (line) => {
      if (!line) return 0;
      const base = font.getAdvanceWidth(line, fontSize);
      return base + Math.max(0, line.length - 1) * letterSpacing;
    };
    const lineWidths = lines.map((l) => (l.trim() ? measureLineOt(l) : 0));
    const maxW = Math.max(origBounds.width || 0, ...lineWidths);

    lines.forEach((line, rowIdx) => {
      if (!line.trim()) return;
      let lineX = 0;
      if (just === 'center') lineX = (maxW - lineWidths[rowIdx]) / 2;
      else if (just === 'right') lineX = maxW - lineWidths[rowIdx];

      let otPath;
      if (Math.abs(letterSpacing) > 0.01) {
        otPath = new window.opentype.Path();
        let cx = lineX;
        for (let i = 0; i < line.length; i++) {
          const glyph = font.charToGlyph(line[i]);
          const gp = glyph.getPath(cx, rowIdx * lineHeight, fontSize);
          gp.commands.forEach((cmd) => otPath.commands.push(cmd));
          const scale = fontSize / font.unitsPerEm;
          cx += (glyph.advanceWidth || 0) * scale + letterSpacing;
        }
      } else {
        otPath = font.getPath(line, lineX, rowIdx * lineHeight, fontSize);
      }

      const d = otPath.toPathData(3);
      if (!d) return;
      const p = paper.CompoundPath ? new paper.CompoundPath(d) : new paper.Path(d);
      p.fillColor = textItem.fillColor ? textItem.fillColor.clone() : '#000000';
      p.strokeColor = textItem.strokeColor ? textItem.strokeColor.clone() : null;
      p.strokeWidth = textItem.strokeWidth || 0;
      group.addChild(p);
    });

    if (!group.children.length) {
      if (savedRot) textItem.rotate(savedRot);
      group.remove();
      return null;
    }

    // Align converted curves with original unrotated PointText bounds, then apply styles & rotation
    group.bounds.topLeft = origBounds.topLeft.clone();
    group.opacity = textItem.opacity ?? 1;
    if (textItem.blendMode) group.blendMode = textItem.blendMode;
    if (textItem.shadowColor) {
      group.shadowColor = textItem.shadowColor.clone();
      group.shadowBlur = textItem.shadowBlur || 0;
      group.shadowOffset = textItem.shadowOffset ? textItem.shadowOffset.clone() : new paper.Point(0, 0);
    }
    if (savedRot) group.rotate(savedRot, group.bounds.center);
    group.name = `"${content.slice(0, 14)}" (Curves)`;
    textItem.remove();
    return group.children.length === 1 ? (() => {
      const single = group.children[0];
      group.parent.insertChild(group.index, single);
      single.name = group.name;
      single.opacity = group.opacity;
      if (group.blendMode) single.blendMode = group.blendMode;
      if (group.shadowColor) {
        single.shadowColor = group.shadowColor.clone();
        single.shadowBlur = group.shadowBlur || 0;
        single.shadowOffset = group.shadowOffset ? group.shadowOffset.clone() : new paper.Point(0, 0);
      }
      group.remove();
      return single;
    })() : group;
  }

  // Convert Outline to Object (Ctrl+Shift+Q)
  function convertOutlineToObject() {
    const sel = [...PPP.state.selectedItems];
    if (!sel.length) return;
    const out = [];
    let count = 0;
    sel.forEach((it) => {
      const p = it instanceof paper.Shape ? toPathItem(it) : it;
      if (!(p instanceof paper.Path) || !p.strokeColor || !p.strokeWidth) {
        out.push(p);
        return;
      }
      const w = p.strokeWidth / 2;
      const outer = offsetPath(p, w);
      const inner = p.closed ? offsetPath(p, -w) : null;
      let outlineObj = outer;
      if (outer && inner && p.closed) {
        outlineObj = outer.subtract(inner, { insert: false });
        outer.remove();
        inner.remove();
      }
      if (outlineObj) {
        outlineObj.fillColor = p.strokeColor.clone();
        outlineObj.strokeColor = null;
        outlineObj.strokeWidth = 0;
        outlineObj.name = (p.name || 'Path') + ' Outline';
        PPP.getArtLayer().addChild(outlineObj);
        p.strokeColor = null;
        p.strokeWidth = 0;
        out.push(p, outlineObj);
        count++;
      } else {
        out.push(p);
      }
    });
    if (count > 0) {
      PPP.setSelection(out);
      PPP.pushHistory();
      PPP.emit('objectsChanged');
      PPP.toast('Outline converted to object');
    } else {
      PPP.toast('Select a path with an outline');
    }
  }

  // Clean adaptive polygon normal offsetter for Contour & Outline-to-Object
  function offsetPath(path, dist) {
    if (!path || !(path instanceof paper.Path)) return null;
    const work = path.clone({ insert: false });
    work.flatten(1.5);
    const pts = work.segments.map((s) => s.point);
    work.remove();
    if (pts.length < 2) return null;

    // Ensure consistent winding (clockwise positive area in screen coords)
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % pts.length];
      area += (p1.x * p2.y - p2.x * p1.y);
    }
    const sign = area >= 0 ? -1 : 1;
    const d = dist * sign;

    const n = pts.length;
    const outPts = [];
    for (let i = 0; i < n; i++) {
      const prev = pts[(i - 1 + n) % n];
      const cur = pts[i];
      const next = pts[(i + 1) % n];
      const v1 = cur.subtract(prev);
      const v2 = next.subtract(cur);
      if (v1.length < 1e-4 && v2.length < 1e-4) continue;
      const n1 = v1.length > 1e-4 ? new paper.Point(-v1.y, v1.x).normalize() : new paper.Point(-v2.y, v2.x).normalize();
      const n2 = v2.length > 1e-4 ? new paper.Point(-v2.y, v2.x).normalize() : n1;
      let bis = n1.add(n2);
      if (bis.length < 1e-4) bis = n1;
      else bis = bis.normalize();
      const dot = Math.max(0.35, bis.dot(n1));
      const miterLen = Math.min(Math.abs(d) * 2.5, Math.abs(d) / dot) * Math.sign(d);
      outPts.push(cur.add(bis.multiply(miterLen)));
    }
    const res = new paper.Path({ segments: outPts, closed: path.closed, insert: false });
    res.simplify(0.4);
    return res;
  }

  // Contour Effect (Inside / Outside / Center)
  function applyContour({ direction = 'outside', steps = 3, offsetMm = 4, fillHex = '#74c0fc', strokeHex = '#1971c2' }) {
    const sel = PPP.state.selectedItems;
    if (!sel.length) return PPP.toast('Select an object for Contour');
    const stepPx = U.toPx(offsetMm, 'mm');
    const dirSign = direction === 'inside' ? -1 : 1;
    const artLayer = PPP.getArtLayer();
    const out = [];

    sel.forEach((item) => {
      const base = item instanceof paper.Shape ? toPathItem(item) : item;
      if (!(base instanceof paper.Path)) return;
      const group = new paper.Group({ name: 'Contour Group', insert: true });
      const baseIdx = base.index;

      const generated = [];
      for (let s = steps; s >= 1; s--) {
        const cPath = offsetPath(base, dirSign * stepPx * s);
        if (!cPath) continue;
        const t = s / steps;
        const baseFill = base.fillColor ? base.fillColor : new paper.Color('#ffffff');
        const targetFill = new paper.Color(fillHex);
        cPath.fillColor = mixColors(baseFill, targetFill, t);
        cPath.strokeColor = strokeHex || null;
        cPath.strokeWidth = base.strokeWidth || 1;
        generated.push(cPath);
      }

      if (direction === 'inside') {
        group.addChild(base);
        generated.reverse().forEach((g) => group.addChild(g));
      } else {
        generated.forEach((g) => group.addChild(g));
        group.addChild(base);
      }
      artLayer.insertChild(baseIdx, group);
      out.push(group);
    });

    if (out.length) {
      PPP.setSelection(out);
      PPP.pushHistory();
      PPP.emit('objectsChanged');
      PPP.toast(`Contour (${steps} steps) applied`);
    }
  }

  function mixColors(c1, c2, t) {
    const a = new paper.Color(c1);
    const b = new paper.Color(c2);
    return new paper.Color(
      a.red + (b.red - a.red) * t,
      a.green + (b.green - a.green) * t,
      a.blue + (b.blue - a.blue) * t,
      (a.alpha ?? 1) + ((b.alpha ?? 1) - (a.alpha ?? 1)) * t
    );
  }

  // Drop Shadow Effect
  function applyDropShadow({ dx = 8, dy = 8, blur = 12, opacity = 0.45, color = '#000000' }) {
    const sel = PPP.state.selectedItems;
    if (!sel.length) return PPP.toast('Select object(s) to apply Drop Shadow');
    const col = new paper.Color(color);
    col.alpha = opacity;
    sel.forEach((it) => {
      it.shadowColor = col;
      it.shadowBlur = blur;
      it.shadowOffset = new paper.Point(dx, dy);
    });
    PPP.pushHistory();
    PPP.emit('selectionChanged');
    PPP.toast('Drop Shadow applied');
  }

  function clearEffects() {
    const sel = PPP.state.selectedItems;
    if (!sel.length) return;
    sel.forEach((it) => {
      it.shadowColor = null;
      it.shadowBlur = 0;
      it.shadowOffset = new paper.Point(0, 0);
      it.opacity = 1;
    });
    PPP.pushHistory();
    PPP.emit('selectionChanged');
    PPP.toast('Effects cleared');
  }

  // Blend between 2 selected objects
  function applyBlend(steps = 8) {
    const sel = PPP.state.selectedItems;
    if (sel.length !== 2) return PPP.toast('Select exactly 2 objects to Blend');
    const a = sel[0];
    const b = sel[1];
    const group = new paper.Group({ name: `Blend (${steps})`, insert: true });
    const c1 = a.fillColor ? new paper.Color(a.fillColor) : new paper.Color('#339af0');
    const c2 = b.fillColor ? new paper.Color(b.fillColor) : new paper.Color('#ff6b6b');

    for (let i = 1; i <= steps; i++) {
      const t = i / (steps + 1);
      const stepItem = a.clone({ insert: false });
      stepItem.position = a.position.add(b.position.subtract(a.position).multiply(t));
      const sx = (b.bounds.width / Math.max(1, a.bounds.width));
      const sy = (b.bounds.height / Math.max(1, a.bounds.height));
      stepItem.scale(1 + (sx - 1) * t, 1 + (sy - 1) * t);
      stepItem.rotation = (b.rotation - a.rotation) * t;
      stepItem.fillColor = mixColors(c1, c2, t);
      group.addChild(stepItem);
    }
    group.sendToBack();
    b.bringToFront();
    a.bringToFront();
    PPP.setSelection([a, group, b]);
    PPP.pushHistory();
    PPP.emit('objectsChanged');
    PPP.toast(`Blended ${steps} steps`);
  }

  // PowerClip (Place inside Frame / Extract)
  function powerClipPlaceInside() {
    const sel = PPP.state.selectedItems;
    if (sel.length < 2) return PPP.toast('Select content + target frame (last/frontmost)');
    const sorted = [...sel].sort((a, b) => a.index - b.index);
    const frame = sorted[sorted.length - 1];
    const contents = sorted.slice(0, -1);

    const clipGroup = new paper.Group({ insert: false });
    frame.parent.insertChild(frame.index, clipGroup);
    const mask = frame.clone({ insert: false });
    mask.fillColor = null;
    mask.strokeColor = null;

    clipGroup.addChild(mask);
    contents.forEach((c) => clipGroup.addChild(c));
    clipGroup.clipped = true;

    // Preserve visible frame outline/fill behind or over
    const borderFrame = frame.clone({ insert: false });
    borderFrame.fillColor = null;
    frame.remove();

    const wrapper = new paper.Group({
      children: [clipGroup, borderFrame],
      name: 'PowerClip Frame'
    });
    wrapper.data = { isPowerClip: true };
    PPP.setSelection([wrapper]);
    PPP.pushHistory();
    PPP.emit('objectsChanged');
    PPP.toast('Placed inside PowerClip Frame');
  }

  function powerClipExtract() {
    const sel = PPP.state.selectedItems;
    const out = [];
    let did = false;
    sel.forEach((it) => {
      if (it.data?.isPowerClip && it instanceof paper.Group) {
        const clipGrp = it.children[0];
        const border = it.children[1];
        const art = PPP.getArtLayer();
        if (clipGrp && clipGrp.children) {
          const items = [...clipGrp.children].slice(1); // skip mask
          items.forEach((c) => { art.addChild(c); out.push(c); });
        }
        if (border) {
          border.name = 'PowerClip Frame';
          art.addChild(border);
          out.push(border);
        }
        it.remove();
        did = true;
      }
    });
    if (did) {
      PPP.setSelection(out);
      PPP.pushHistory();
      PPP.emit('objectsChanged');
      PPP.toast('PowerClip contents extracted');
    } else {
      PPP.toast('Select a PowerClip object to extract');
    }
  }

  // Fit Text to Path
  function fitTextToPath() {
    const sel = PPP.state.selectedItems;
    if (sel.length !== 2) return PPP.toast('Select 1 Text object + 1 Path');
    const txt = sel.find((i) => i instanceof paper.PointText);
    const path = sel.find((i) => i instanceof paper.Path || i instanceof paper.Shape);
    if (!txt || !path) return PPP.toast('Select 1 Text object and 1 Path');

    const p = path instanceof paper.Shape ? toPathItem(path) : path;
    const str = txt.content || '';
    const grp = new paper.Group({ name: `Text on Path: "${str.slice(0, 12)}"`, insert: true });
    grp.data = { isTextOnPath: true };

    const fontSize = txt.fontSize || 24;
    const step = Math.min(fontSize * 0.68, (p.length * 0.92) / Math.max(1, str.length));
    let offset = 12;

    for (const ch of str) {
      if (offset > p.length) break;
      const pt = p.getPointAt(offset);
      const tan = p.getTangentAt(offset);
      if (pt && tan) {
        const glyph = new paper.PointText({
          point: pt,
          content: ch,
          fontFamily: txt.fontFamily,
          fontSize: txt.fontSize,
          fontWeight: txt.fontWeight,
          fillColor: txt.fillColor ? txt.fillColor.clone() : '#000000'
        });
        glyph.rotate(tan.angle, pt);
        grp.addChild(glyph);
      }
      offset += step;
    }

    txt.remove();
    PPP.setSelection([grp, p]);
    PPP.pushHistory();
    PPP.emit('objectsChanged');
    PPP.toast('Text fitted to path');
  }

  // Align & Distribute (Shortcuts + Align Inspector)
  function align(mode, toPage = false) {
    const sel = PPP.state.selectedItems;
    if (!sel.length) return;
    const pg = PPP.currentPage();
    let refBounds;
    if (toPage || sel.length === 1) {
      refBounds = new paper.Rectangle(0, 0, pg.widthPx, pg.heightPx);
    } else {
      refBounds = PPP.getSelectionBounds();
    }

    sel.forEach((it) => {
      const b = it.bounds;
      if (mode === 'left') it.position.x += refBounds.left - b.left;
      else if (mode === 'right') it.position.x += refBounds.right - b.right;
      else if (mode === 'centerX') it.position.x += refBounds.center.x - b.center.x;
      else if (mode === 'top') it.position.y += refBounds.top - b.top;
      else if (mode === 'bottom') it.position.y += refBounds.bottom - b.bottom;
      else if (mode === 'centerY') it.position.y += refBounds.center.y - b.center.y;
      else if (mode === 'centerPage') {
        it.position = new paper.Point(pg.widthPx / 2, pg.heightPx / 2);
      }
    });
    PPP.renderOverlay();
    PPP.pushHistory();
    PPP.emit('selectionChanged');
  }

  function distribute(axis) {
    const sel = [...PPP.state.selectedItems];
    if (sel.length < 3) return PPP.toast('Select 3+ objects to distribute');
    if (axis === 'horizontal') {
      sel.sort((a, b) => a.bounds.center.x - b.bounds.center.x);
      const minX = sel[0].bounds.center.x;
      const maxX = sel[sel.length - 1].bounds.center.x;
      const step = (maxX - minX) / (sel.length - 1);
      sel.forEach((it, i) => { it.position.x = minX + step * i; });
    } else {
      sel.sort((a, b) => a.bounds.center.y - b.bounds.center.y);
      const minY = sel[0].bounds.center.y;
      const maxY = sel[sel.length - 1].bounds.center.y;
      const step = (maxY - minY) / (sel.length - 1);
      sel.forEach((it, i) => { it.position.y = minY + step * i; });
    }
    PPP.renderOverlay();
    PPP.pushHistory();
    PPP.emit('selectionChanged');
  }

  // Z-Order
  function order(mode) {
    const sel = PPP.state.selectedItems;
    if (!sel.length) return;
    sel.forEach((it) => {
      if (mode === 'front') it.bringToFront();
      else if (mode === 'back') it.sendToBack();
      else if (mode === 'forward') {
        const next = it.nextSibling;
        if (next) it.insertAbove(next);
      } else if (mode === 'backward') {
        const prev = it.previousSibling;
        if (prev) it.insertBelow(prev);
      }
    });
    PPP.pushHistory();
    PPP.emit('objectsChanged');
  }

  // Mirror H / V
  function mirror(axis) {
    const sel = PPP.state.selectedItems;
    if (!sel.length) return;
    const b = PPP.getSelectionBounds();
    const center = b ? b.center : null;
    sel.forEach((it) => {
      it.scale(axis === 'h' ? -1 : 1, axis === 'v' ? -1 : 1, center || it.position);
    });
    PPP.renderOverlay();
    PPP.pushHistory();
    PPP.emit('selectionChanged');
  }

  // Copy / Cut / Paste / Duplicate (with Smart Step-and-Repeat)
  function copySelected() {
    const sel = PPP.state.selectedItems;
    if (!sel.length) return;
    PPP.state.clipboardJSON = sel.map((it) => it.exportJSON({ asString: true }));
    PPP.toast(`Copied ${sel.length} object(s)`);
  }

  function cutSelected() {
    if (!PPP.state.selectedItems.length) return;
    copySelected();
    deleteSelected();
  }

  function pasteClipboard() {
    const clip = PPP.state.clipboardJSON;
    if (!clip || !clip.length) return;
    const artLayer = PPP.getArtLayer();
    artLayer.activate();
    const pasted = [];
    clip.forEach((json) => {
      const it = artLayer.importJSON(json);
      if (it) {
        it.position = it.position.add([12, 12]);
        pasted.push(it);
      }
    });
    PPP.setSelection(pasted);
    PPP.pushHistory();
    PPP.emit('objectsChanged');
  }

  function duplicateSelected() {
    const sel = PPP.state.selectedItems;
    if (!sel.length) return;
    const artLayer = PPP.getArtLayer();
    artLayer.activate();
    const delta = PPP.state.smartDupDelta || new paper.Point(15, 15);
    const dupes = sel.map((it) => {
      const c = it.clone({ insert: true });
      c.position = c.position.add(delta);
      return c;
    });
    PPP.state.smartDupLastOrigin = dupes[0].position.clone();
    PPP.setSelection(dupes);
    PPP.pushHistory();
    PPP.emit('objectsChanged');
  }

  function deleteSelected() {
    const sel = PPP.state.selectedItems;
    if (!sel.length) return;
    const count = sel.length;
    sel.forEach((it) => it.remove());
    PPP.clearSelection();
    PPP.pushHistory();
    PPP.emit('objectsChanged');
    PPP.toast(`Deleted ${count} object(s) — Ctrl+Z to undo`);
  }

  return {
    toPathItem,
    booleanOp,
    groupSelected,
    ungroupSelected,
    combineSelected,
    breakApartSelected,
    convertToCurves,
    convertOutlineToObject,
    applyContour,
    applyDropShadow,
    clearEffects,
    applyBlend,
    powerClipPlaceInside,
    powerClipExtract,
    fitTextToPath,
    align,
    distribute,
    order,
    mirror,
    copySelected,
    cutSelected,
    pasteClipboard,
    duplicateSelected,
    deleteSelected
  };
})();
