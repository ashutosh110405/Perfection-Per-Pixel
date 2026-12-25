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
})();
