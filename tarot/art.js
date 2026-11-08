/* Brain-State Tarot — procedural op-art card renderer (inspired by Bridget Riley's vocabulary:
   Blaze zigzag rings, Fall / Current waves, Movement in Squares, Cataract colour waves, stripe rhythms, Hesitate dots).
   Pure SVG strings. Canvas 900 x 1500 = tarot 2.75 x 4.75 in at 300 dpi plus 1/8 in bleed. */
window.TAROT_ART = (function () {
  'use strict';
  var INK = '#0b0a0f', CHAMP = '#f5eed1', PINK = '#ff0073', ICE = '#00ffda', PURPLE = '#7129ff', BLUE = '#002dff';
  var COLORS = { pink: PINK, ice: ICE, purple: PURPLE, blue: BLUE, feral: PINK, froggy: ICE, foggy: PURPLE, fried: BLUE };
  var W = 900, H = 1500, AX = 100, AY = 100, AW = 700, AH = 1110;

  /* deterministic PRNG from a string seed */
  function rng(seed) {
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () { h += 0x6D2B79F5; var t = Math.imul(h ^ (h >>> 15), 1 | h); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function f1(n) { return Math.round(n * 10) / 10; }
  function bg(color) { return '<rect x="' + AX + '" y="' + AY + '" width="' + AW + '" height="' + AH + '" fill="' + color + '"/>'; }

  /* ---------- generators ---------- */
  function blaze(seed, o) {
    var r = rng(seed), rings = o.rings || 26, teeth = o.teeth || 36, depth = o.depth || 0.1;
    var cx = AX + AW / 2 + (o.dx || 0), cy = AY + AH / 2 + (o.dy || 0), rmax = Math.hypot(AW, AH) / 2 * 1.04;
    var twist = 0.05 + r() * 0.05, out = [bg(CHAMP)];
    for (var k = rings; k > 0; k--) {
      var rad = rmax * k / rings, ph = k * twist, pts = [];
      for (var i = 0; i < teeth * 2; i++) {
        var a = i * Math.PI / teeth + ph, rr = i % 2 ? rad * (1 - depth) : rad;
        pts.push(f1(cx + rr * Math.cos(a)) + ',' + f1(cy + rr * Math.sin(a)));
      }
      var col = k % 2 ? INK : CHAMP;
      if (o.accentRings && o.accentRings.indexOf(k) >= 0) col = o.accent;
      out.push('<polygon points="' + pts.join(' ') + '" fill="' + col + '" stroke="' + col + '" stroke-width="1"/>');
    }
    return out.join('');
  }

  function fall(seed, o) {
    var r = rng(seed), bands = o.bands || 44, vertical = o.vertical !== false;
    var L = vertical ? AH : AW, span = vertical ? AW : AH, sw = span / bands, amp = sw * (o.amp || 0.9);
    var f0 = 2 + r() * 1.2, tight = 0.25 + r() * 0.5, out = [bg(CHAMP)];
    for (var b = 0; b < bands + 2; b++) {
      var base = (b - 0.5) * sw, pts = [];
      for (var i = 0; i <= 220; i++) {
        var t = i / 220, freq = f0 * (1 + 3.2 * Math.exp(-Math.pow((t - tight) / 0.17, 2)));
        var phase = 2 * Math.PI * (f0 * t + 0.9 * freq * t * t), off = amp * Math.sin(phase + b * 0.08);
        pts.push(vertical ? f1(AX + base + off) + ',' + f1(AY + t * L) : f1(AX + t * L) + ',' + f1(AY + base + off));
      }
      var col = b % 2 ? INK : CHAMP;
      if (o.accentAt && o.accentAt.indexOf(b) >= 0) col = o.accent;
      out.push('<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + col + '" stroke-width="' + f1(sw * 0.55) + '"/>');
    }
    return out.join('');
  }

  function squares(seed, o) {
    var r = rng(seed), rows = o.rows || 18, axis = 0.45 + r() * 0.35, rh = AH / rows, full = AH / rows;
    var out = [bg(CHAMP)], cols = [], x = AX;
    while (x < AX + AW) {
      var t = (x - AX) / AW, d = Math.abs(t - axis), w = Math.max(6, full * (0.08 + 0.92 * Math.pow(Math.min(1, d / 0.42), 1.6)));
      cols.push([x, w]); x += w;
    }
    cols.forEach(function (c, ci) {
      for (var ri = 0; ri < rows; ri++) {
        var col = (ci + ri) % 2 ? INK : CHAMP;
        if (o.accentCols && o.accentCols.indexOf(ci) >= 0 && (ci + ri) % 2) col = o.accent;
        out.push('<rect x="' + f1(c[0]) + '" y="' + f1(AY + ri * rh) + '" width="' + f1(Math.min(c[1], AX + AW - c[0]) + 0.6) + '" height="' + f1(rh + 0.6) + '" fill="' + col + '"/>');
      }
    });
    return out.join('');
  }

  function stripes(seed, o) {
    var r = rng(seed), seq = o.seq, widths = o.widths || [34, 18, 26, 12, 30, 22], angle = o.angle || 0;
    var cx = AX + AW / 2, cy = AY + AH / 2, total = Math.hypot(AW, AH) * 1.1, out = [];
    out.push('<g transform="rotate(' + angle + ' ' + cx + ' ' + cy + ')">');
    var x = cx - total / 2, i = 0;
    while (x < cx + total / 2) {
      var w = widths[i % widths.length];
      out.push('<rect x="' + f1(x) + '" y="' + f1(cy - total / 2) + '" width="' + f1(w + 0.5) + '" height="' + f1(total) + '" fill="' + seq[i % seq.length] + '"/>');
      x += w; i++;
    }
    out.push('</g>');
    return out.join('');
  }

  function cataract(seed, o) {
    var r = rng(seed), seq = o.seq, bands = o.bands || 30, angle = o.angle == null ? -18 : o.angle;
    var cx = AX + AW / 2, cy = AY + AH / 2, L = Math.hypot(AW, AH) * 1.15, sw = L / bands, amp = sw * 0.75, k = 1.6 + r();
    var out = ['<g transform="rotate(' + angle + ' ' + cx + ' ' + cy + ')">', '<rect x="' + f1(cx - L / 2) + '" y="' + f1(cy - L / 2) + '" width="' + f1(L) + '" height="' + f1(L) + '" fill="' + seq[1] + '"/>'];
    for (var b = 0; b < bands + 2; b++) {
      var base = cy - L / 2 + (b - 0.5) * sw, pts = [];
      for (var i = 0; i <= 160; i++) { var t = i / 160, off = amp * Math.sin(2 * Math.PI * (k * t + 0.9 * t * t) + b * 0.12); pts.push(f1(cx - L / 2 + t * L) + ',' + f1(base + off)); }
      out.push('<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + seq[b % seq.length] + '" stroke-width="' + f1(sw * 0.62) + '"/>');
    }
    out.push('</g>');
    return out.join('');
  }

  function dots(seed, o) {
    var r = rng(seed), cols = o.cols || 12, rows = o.rows || 20, cw = AW / cols, rh = AH / rows, band = 0.3 + r() * 0.4, out = [bg(CHAMP)];
    for (var ri = 0; ri < rows; ri++) {
      var t = ri / rows, d = Math.abs(t - band), sq = 0.1 + 0.9 * Math.pow(Math.min(1, d / 0.3), 1.3);
      for (var ci = 0; ci < cols; ci++) {
        var col = INK;
        var hit = o.accentCells && o.accentCells.some(function (c) { return c[0] === ci && c[1] === ri; });
        if (hit) col = o.accent;
        out.push('<ellipse cx="' + f1(AX + (ci + 0.5) * cw) + '" cy="' + f1(AY + (ri + 0.5) * rh) + '" rx="' + f1(cw * (hit ? 0.42 : 0.34)) + '" ry="' + f1(hit ? rh * 0.42 : rh * 0.34 * sq) + '" fill="' + col + '"/>');
      }
    }
    return out.join('');
  }

  /* ---------- per-card art selection: pattern family + rank encoding ---------- */
  /* pips alternate between two families per suit so neighbouring ranks never look alike */
  var PIP_FAMILIES = { feral: ['cataract', 'fall'], froggy: ['squares', 'fall'], foggy: ['stripes', 'cataract'], fried: ['dots', 'squares'] };
  function patternFor(card) {
    if (card.arcana === 'minor' && card.rank <= 10 && PIP_FAMILIES[card.suit]) return PIP_FAMILIES[card.suit][(card.rank - 1) % 2];
    return card.pattern;
  }
  function artFor(card) {
    var accent = COLORS[card.accent] || PINK, r = rng(card.seed + ':p'), n = card.rank || 0, seed = card.seed;
    switch (patternFor(card)) {
      case 'blaze': {
        var rings = 20 + Math.floor(r() * 10), acc = [];
        if (card.arcana === 'minor') { for (var i = 0; i < Math.min(n, 10); i++) acc.push(rings - 2 - i * 2); }
        else acc = [Math.floor(rings / 2) + 1];
        return blaze(seed, { rings: rings, teeth: 26 + Math.floor(r() * 16), depth: 0.08 + r() * 0.06, accent: accent, accentRings: acc, dx: (r() - 0.5) * 120, dy: (r() - 0.5) * 200 });
      }
      case 'fall': {
        var bands = 30 + Math.floor(r() * 18), mid = Math.floor(bands / 2), at = [], gap = n > 6 ? 2 : 3;
        if (card.arcana === 'minor' && n <= 10) { for (var j = 0; j < n; j++) at.push(mid - Math.floor(n * gap / 2) + 1 + j * gap); }
        else if (card.arcana === 'minor') { for (var jj = 0; jj < 3; jj++) at.push(mid - 3 + jj * 3); }
        else at = [mid - 1, mid + 1];
        return fall(seed, { bands: bands, accent: accent, accentAt: at, vertical: card.arcana === 'minor' ? (n % 4 !== 0) : r() > 0.3, amp: 0.7 + r() * 0.5 });
      }
      case 'squares': {
        var rows = (card.arcana === 'minor' ? 14 + (n % 5) * 2 : 16 + Math.floor(r() * 8)), cols = [], start = 7 + Math.floor(r() * 4);
        for (var k = 0; k < (card.arcana === 'minor' ? Math.min(n, 10) : 3); k++) cols.push(start + k);
        return squares(seed, { rows: rows, accent: accent, accentCols: cols });
      }
      case 'stripes': {
        var count = card.arcana === 'minor' ? Math.min(n, 10) : 4, seq = [], widths = [], baseW = [30, 14, 22, 10, 36, 12, 18, 8];
        var cycle = Math.max(8, count * 3);
        for (var s = 0; s < cycle; s++) { seq.push(s % 2 ? CHAMP : INK); widths.push(baseW[s % baseW.length]); }
        var step = Math.max(2, Math.floor(cycle / Math.max(count, 1)));
        for (var a = 0; a < count; a++) { var idx = (1 + a * step) % cycle; seq[idx] = accent; widths[idx] = 16; }
        return stripes(seed, { seq: seq, widths: widths, angle: card.arcana === 'minor' ? [0, 90, 45, -45][Math.floor(n / 2) % 4] : (r() > 0.6 ? 90 : 0) });
      }
      case 'cataract': {
        var bands2 = 24 + Math.floor(r() * 10), seq2 = [], cnt = card.arcana === 'minor' ? Math.min(n, 10) : 5;
        var period = Math.max(3, Math.floor(bands2 / Math.max(cnt, 1)));
        for (var b = 0; b < bands2 + 2; b++) seq2.push(b % 2 ? CHAMP : INK);
        for (var c = 0; c < cnt; c++) seq2[(2 + c * period) % seq2.length] = accent;
        return cataract(seed, { seq: seq2, bands: bands2, angle: card.arcana === 'minor' ? [-30, 20, -10, 35, 0][n % 5] : -28 + r() * 40 });
      }
      case 'dots':
      default: {
        var cols2 = 10 + Math.floor(r() * 4), rows2 = 18 + Math.floor(r() * 4), cells = [], band = 0.3 + rng(seed)() * 0.4, row = Math.floor(band * rows2);
        var cnt2 = card.arcana === 'minor' ? Math.min(n, 10) : cols2, off = Math.floor((cols2 - cnt2) / 2);
        for (var q = 0; q < cnt2; q++) cells.push([off + q, row]);
        return dots(seed, { cols: cols2, rows: rows2, accent: accent, accentCells: cells });
      }
    }
  }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  /* Gugi runs about 0.66em per uppercase glyph; size the name to the 700px plate with 30px side padding */
  function nameSize(name) { return Math.max(30, Math.min(88, Math.floor(640 / (name.length * 0.66)))); }
  var DISPLAY_FONT = 'Gugi, "Arial Black", Impact, sans-serif';

  /* "Chaos, Mastered" (The World, brand names) is a sliced wordmark: Ethnocentric outlines converted to paths
     (static artwork, no font file shipped), each line split at 42% of cap height, the halves slid apart, diagonal slits through the stems. */
  var WORLD_MARK = {"vb":[-30,-30,858.6,217.88],"lines":[{"d":"M78.10 0L91.30 -17.40L44.50 -17.40C32.10 -17.40 24.80 -23.60 24.80 -34.10C24.80 -44.20 31.60 -49.50 44.50 -49.50L78.10 -49.50L91.30 -66.90L44.50 -66.90C20.90 -66.90 4.20 -53.30 4.20 -34.10C4.20 -14.60 21.40 0 44.50 0Z M121.30 -66.90L100.60 -66.90L100.60 0L121.30 0L121.30 -25.80L161.10 -25.80L161.10 0L181.70 0L181.70 -66.90L161.10 -66.90L161.10 -43.20L121.30 -43.20Z M302.50 0L260.60 -60.50C257.70 -64.70 253.60 -68 247.40 -68C241 -68 237 -64.50 234.10 -60.50L191.20 0L215.40 0L247.10 -44.70L266 -17.40L237.20 -17.40L224.80 0Z M347.70 -68C314.50 -68 298.90 -56.90 298.90 -33.50C298.90 -10 314.60 1.10 347.70 1.10C380.90 1.10 396.70 -10.10 396.70 -33.50C396.70 -56.90 380.90 -68 347.70 -68ZM347.70 -50.60C370.20 -50.60 376 -47.10 376 -33.50C376 -19.90 370.10 -16.30 347.70 -16.30C325.50 -16.30 319.50 -19.90 319.50 -33.50C319.50 -47 325.40 -50.60 347.70 -50.60Z M467.10 0C485.70 0 494.10 -6.70 494.10 -21.40C494.10 -34.10 485.30 -40.80 468.70 -40.80L432.20 -40.80C427.90 -40.80 425.90 -42.20 425.90 -45.20C425.90 -48.10 427.90 -49.50 432.20 -49.50L479 -49.50L492.30 -66.90L433.80 -66.90C414.90 -66.90 405.60 -60 405.60 -46.20C405.60 -33.50 415 -26.10 431.30 -26.10L467.50 -26.10C471.80 -26.10 473.80 -24.80 473.80 -21.70C473.80 -18.70 471.90 -17.40 467.70 -17.40L416.50 -17.40L403.20 0Z","yBase":66.9,"xTop":145.02,"xBot":151.57,"clipTop":[-30,-30,858.6,58.1],"clipBot":[-30,33.78,858.6,63.12],"box":[-30,-30,858.6,126.9],"slits":[[249.54,-30,5.02,126.9,14,252.05,33.45],[399.3,-30,5.02,126.9,14,401.81,33.45],[529.09,-30,5.02,126.9,14,531.6,33.45],[613.96,-30,5.02,126.9,14,616.46,33.45]]},{"d":"M124.60 0L107.60 -58.70C106 -64.40 101.50 -68 95.80 -68C91 -68 87.10 -65.60 84.60 -61L63.20 -21.30L41.90 -61C39.30 -65.60 35.50 -68 30.70 -68C24.90 -68 20.60 -64.60 18.90 -58.70L1.50 0L22.50 0L33.40 -38.80L50.40 -6.40C53.40 -0.80 56.60 1.10 62.80 1.10C68.90 1.10 72.10 -0.80 75.20 -6.40L92.60 -38.80L103.20 0Z M240.20 0L198.30 -60.50C195.40 -64.70 191.30 -68 185.10 -68C178.70 -68 174.70 -64.50 171.80 -60.50L128.90 0L153.10 0L184.80 -44.70L203.70 -17.40L174.90 -17.40L162.50 0Z M309.40 0C328 0 336.40 -6.70 336.40 -21.40C336.40 -34.10 327.60 -40.80 311 -40.80L274.50 -40.80C270.20 -40.80 268.20 -42.20 268.20 -45.20C268.20 -48.10 270.20 -49.50 274.50 -49.50L321.30 -49.50L334.60 -66.90L276.10 -66.90C257.20 -66.90 247.90 -60 247.90 -46.20C247.90 -33.50 257.30 -26.10 273.60 -26.10L309.80 -26.10C314.10 -26.10 316.10 -24.80 316.10 -21.70C316.10 -18.70 314.20 -17.40 310 -17.40L258.80 -17.40L245.50 0Z M386.20 0L386.20 -49.50L407.30 -49.50L420.90 -66.90L346.10 -66.90L332.50 -49.50L365.60 -49.50L365.60 0Z M450.40 -49.50L493.80 -49.50L507.20 -66.90L429.70 -66.90L429.70 0L494.10 0L507.30 -17.40L450.40 -17.40L450.40 -26.10L491.30 -26.10L503.30 -40.90L450.40 -40.90Z M607.10 -42.50C607.10 -57.80 594.40 -66.90 573.40 -66.90L530 -66.90L516.20 -49.50L575.40 -49.50C582.90 -49.50 586.40 -47.10 586.40 -41.70C586.40 -36.70 583.10 -34.50 575.50 -34.50L516.20 -34.50L516.20 0L536.80 0L536.80 -17.80L567.10 -17.80L583.90 0L611.20 0L591 -20.60C601.20 -24.50 607.10 -32.10 607.10 -42.50Z M641.40 -49.50L684.80 -49.50L698.20 -66.90L620.70 -66.90L620.70 0L685.10 0L698.30 -17.40L641.40 -17.40L641.40 -26.10L682.30 -26.10L694.30 -40.90L641.40 -40.90Z M752.20 0C775.30 0 792.50 -14.60 792.50 -34.10C792.50 -53.30 775.80 -66.90 752.20 -66.90L720.70 -66.90L707.40 -49.50L752.20 -49.50C764.30 -49.50 771.80 -43.60 771.80 -34.10C771.80 -23.30 765 -17.40 752.20 -17.40L728.10 -17.40L728.10 -41.30L707.40 -41.30L707.40 0Z","yBase":157.88,"xTop":-4.68,"xBot":1.87,"clipTop":[-30,60.98,858.6,58.1],"clipBot":[-30,124.77,858.6,63.12],"box":[-30,60.98,858.6,126.9],"slits":[[87.85,60.98,5.02,126.9,14,90.35,124.43],[239.58,60.98,5.02,126.9,14,242.09,124.43],[415.27,60.98,5.02,126.9,14,417.78,124.43],[559.02,60.98,5.02,126.9,14,561.53,124.43],[686.8,60.98,5.02,126.9,14,689.3,124.43]]}]};
  function worldMark(cid, x, y, w, h, fill) {
    var m = WORLD_MARK, defs = [], body = [];
    m.lines.forEach(function (L, i) {
      var id = cid + '-wm' + i;
      defs.push('<clipPath id="' + id + 't"><rect x="' + L.clipTop[0] + '" y="' + L.clipTop[1] + '" width="' + L.clipTop[2] + '" height="' + L.clipTop[3] + '"/></clipPath>');
      defs.push('<clipPath id="' + id + 'b"><rect x="' + L.clipBot[0] + '" y="' + L.clipBot[1] + '" width="' + L.clipBot[2] + '" height="' + L.clipBot[3] + '"/></clipPath>');
      defs.push('<mask id="' + id + 'm" maskUnits="userSpaceOnUse" x="' + L.box[0] + '" y="' + L.box[1] + '" width="' + L.box[2] + '" height="' + L.box[3] + '">' +
        '<rect x="' + L.box[0] + '" y="' + L.box[1] + '" width="' + L.box[2] + '" height="' + L.box[3] + '" fill="#fff"/><g fill="#000">' +
        L.slits.map(function (r) { return '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" transform="rotate(' + r[4] + ' ' + r[5] + ' ' + r[6] + ')"/>'; }).join('') + '</g></mask>');
      body.push('<g mask="url(#' + id + 'm)"><g clip-path="url(#' + id + 't)"><path transform="translate(' + L.xTop + ' ' + L.yBase + ')" d="' + L.d + '"/></g>' +
        '<g clip-path="url(#' + id + 'b)"><path transform="translate(' + L.xBot + ' ' + L.yBase + ')" d="' + L.d + '"/></g></g>');
    });
    return '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" viewBox="' + m.vb.join(' ') + '" preserveAspectRatio="xMidYMid meet" overflow="visible">' +
      '<defs>' + defs.join('') + '</defs><g fill="' + fill + '">' + body.join('') + '</g></svg>';
  }
  /* title plate geometry: The World in brand names gets a taller plate to hold the two-line mark */
  function plate(card, names) {
    var mark = card.id === 'major-21' && names !== 'trad';
    return mark ? { py: AY + AH + 40 - 90, ph: 260, mark: true } : { py: AY + AH + 40, ph: 170, mark: false };
  }

  /* Full card SVG. opts: { names: 'brand'|'trad', noText: bool, id: string } */
  function svg(card, opts) {
    opts = opts || {};
    var names = opts.names === 'trad' ? 'trad' : 'brand';
    var accent = COLORS[card.accent] || PINK, name = names === 'trad' ? card.trad : card.brand;
    var kicker = names === 'trad' ? card.kickerTrad : card.kickerBrand, cid = opts.id || ('c' + card.id);
    var s = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(name) + '">',
      '<defs><clipPath id="' + cid + '-clip"><rect x="' + AX + '" y="' + AY + '" width="' + AW + '" height="' + AH + '"/></clipPath></defs>',
      '<rect width="' + W + '" height="' + H + '" fill="' + CHAMP + '"/>',
      '<g clip-path="url(#' + cid + '-clip)">' + artFor(card) + '</g>',
      '<rect x="' + AX + '" y="' + AY + '" width="' + AW + '" height="' + AH + '" fill="none" stroke="' + INK + '" stroke-width="5"/>',
      '<rect x="' + AX + '" y="' + AY + '" width="150" height="96" fill="' + CHAMP + '" stroke="' + INK + '" stroke-width="5"/>',
      '<rect x="' + (AX + AW - 150) + '" y="' + AY + '" width="150" height="96" fill="' + accent + '" stroke="' + INK + '" stroke-width="5"/>'];
    var P = plate(card, names), px = AX, py = P.py, pw = AW, ph = P.ph;
    s.push('<rect x="' + (px + 12) + '" y="' + (py + 12) + '" width="' + pw + '" height="' + ph + '" fill="' + accent + '"/>');
    s.push('<rect x="' + px + '" y="' + py + '" width="' + pw + '" height="' + ph + '" fill="' + INK + '"/>');
    if (P.mark) s.push(worldMark(cid, px + 40, py + 72, pw - 80, ph - 102, CHAMP));
    if (!opts.noText) {
      s.push('<text x="' + (AX + 75) + '" y="' + (AY + 68) + '" text-anchor="middle" class="t-display" font-size="' + (card.numeral.length > 2 ? 52 : 64) + '" fill="' + INK + '">' + esc(card.numeral) + '</text>');
      s.push('<text x="' + (W / 2) + '" y="' + (py + 46) + '" text-anchor="middle" class="t-label" font-size="20" fill="' + ICE + '">' + esc(kicker.toUpperCase()) + '</text>');
      if (!P.mark) s.push('<text x="' + (W / 2) + '" y="' + (py + ph - 38) + '" text-anchor="middle" class="t-display" font-size="' + nameSize(name) + '" fill="' + CHAMP + '">' + esc(name.toUpperCase()) + '</text>');
      s.push('<text x="' + (px + pw - 18) + '" y="' + (py + ph - 12) + '" text-anchor="end" class="t-label" font-size="12" fill="' + '#8d8190' + '">INSPIRED SPITFIRE</text>');
    }
    s.push('</svg>');
    return s.join('');
  }

  function back(opts) {
    opts = opts || {};
    var cid = opts.id || 'cback';
    var s = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Card back">',
      '<defs><clipPath id="' + cid + '-clip"><rect x="' + AX + '" y="' + AY + '" width="' + AW + '" height="' + AH + '"/></clipPath></defs>',
      '<rect width="' + W + '" height="' + H + '" fill="' + CHAMP + '"/>',
      '<g clip-path="url(#' + cid + '-clip)">' + blaze('back', { rings: 30, teeth: 40, depth: 0.09 }) + '</g>',
      '<rect x="' + AX + '" y="' + AY + '" width="' + AW + '" height="' + AH + '" fill="none" stroke="' + INK + '" stroke-width="5"/>',
      '<rect x="' + (W / 2 - 170) + '" y="' + (H / 2 - 62) + '" width="340" height="124" fill="' + PINK + '"/>'];
    if (!opts.noText) {
      s.push('<text x="' + (W / 2) + '" y="' + (H / 2 + 32) + '" text-anchor="middle" class="t-display" font-size="84" fill="' + INK + '">IS</text>');
      s.push('<text x="' + (W / 2) + '" y="' + (H - 62) + '" text-anchor="middle" class="t-label" font-size="22" fill="' + INK + '">BRAIN-STATE TAROT</text>');
      s.push('<text x="' + (W / 2) + '" y="' + 70 + '" text-anchor="middle" class="t-label" font-size="22" fill="' + INK + '" transform="rotate(180 ' + (W / 2) + ' 62)">BRAIN-STATE TAROT</text>');
    }
    s.push('</svg>');
    return s.join('');
  }

  /* text layer drawn on a canvas (used for PNG export, where external fonts cannot load inside an <img> SVG) */
  function drawText(ctx, card, names, scale) {
    scale = scale || 1;
    var name = names === 'trad' ? card.trad : card.brand, kicker = (names === 'trad' ? card.kickerTrad : card.kickerBrand).toUpperCase();
    var P = plate(card, names), py = P.py, ph = P.ph, SANS = 'Archivo, system-ui, sans-serif';
    function cut(text, size, x, y, color) {   /* Gugi + stroke, same as the CSS .display rule */
      ctx.font = '400 ' + size + 'px ' + DISPLAY_FONT; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.028 * 2;
      ctx.strokeStyle = color; ctx.fillStyle = color; ctx.strokeText(text, x, y); ctx.fillText(text, x, y);
    }
    ctx.save(); ctx.scale(scale, scale); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    cut(card.numeral, card.numeral.length > 2 ? 52 : 64, AX + 75, AY + 68, INK);
    ctx.fillStyle = ICE; ctx.font = '800 20px ' + SANS; ctx.letterSpacing = '4px'; ctx.fillText(kicker, W / 2, py + 46);
    ctx.letterSpacing = '0px'; if (!P.mark) cut(name.toUpperCase(), nameSize(name), W / 2, py + ph - 38, CHAMP);   /* the mark is already in the SVG layer */
    ctx.textAlign = 'right'; ctx.fillStyle = '#8d8190'; ctx.font = '800 12px ' + SANS; ctx.letterSpacing = '2.5px'; ctx.fillText('INSPIRED SPITFIRE', AX + AW - 18, py + ph - 12);
    ctx.restore();
  }

  return { svg: svg, back: back, drawText: drawText, W: W, H: H, colors: COLORS };
})();
