window.PPPUnits = (() => {
  const PX_PER_INCH = 96;
  const FACTOR_TO_PX = {
    px: 1,
    pt: PX_PER_INCH / 72,
    in: PX_PER_INCH,
    mm: PX_PER_INCH / 25.4,
    cm: PX_PER_INCH / 2.54
  };

  const PAGE_PRESETS = {
    A4: { w: 210, h: 297, unit: 'mm', label: 'A4' },
    A3: { w: 297, h: 420, unit: 'mm', label: 'A3' },
    A5: { w: 148, h: 210, unit: 'mm', label: 'A5' },
    Letter: { w: 8.5, h: 11, unit: 'in', label: 'Letter' },
    Legal: { w: 8.5, h: 14, unit: 'in', label: 'Legal' },
    Card: { w: 90, h: 50, unit: 'mm', label: 'Business Card' },
    Square: { w: 1080, h: 1080, unit: 'px', label: 'Square 1080' },
    HD: { w: 1920, h: 1080, unit: 'px', label: 'Full HD' }
  };

  function toPx(val, unit = 'mm') {
    return val * (FACTOR_TO_PX[unit] || 1);
  }

  function fromPx(px, unit = 'mm') {
    return px / (FACTOR_TO_PX[unit] || 1);
  }

  function formatVal(px, unit = 'mm', decimals) {
    const v = fromPx(px, unit);
    const d = decimals !== undefined ? decimals : (unit === 'px' ? 0 : unit === 'in' ? 3 : 2);
    return Number(v.toFixed(d));
  }

  function stepForUnit(unit) {
    if (unit === 'in') return 0.5;
    if (unit === 'cm') return 1;
    if (unit === 'mm') return 10;
    if (unit === 'pt') return 36;
    return 50;
  }

  return {
    PX_PER_INCH,
    PAGE_PRESETS,
    toPx,
    fromPx,
    formatVal,
    stepForUnit
  };
})();
