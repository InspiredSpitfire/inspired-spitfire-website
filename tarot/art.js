/* Brain-State Tarot — procedural op-art card renderer (inspired by Bridget Riley's vocabulary:
   Blaze zigzag rings, Fall / Current waves, Movement in Squares, Cataract colour waves, stripe rhythms, Hesitate dots).
   Pure SVG strings. Canvas 900 x 1500 = tarot 2.75 x 4.75 in at 300 dpi plus 1/8 in bleed. */
window.TAROT_ART = (function () {
  'use strict';
  /* Palette from inspired-spitfire-brand-kit (2026-12-21). Names kept from the old palette: PINK is the small hot-pink accent, ICE is Aqua Splash. */
  var INK = '#08070a', CHAMP = '#efefea', PINK = '#ff0073', ICE = '#85ced1', VOLT = '#f0ee3c', STEEL = '#a9b0b6', ORANGE = '#d97757';
  var COLORS = { pink: VOLT, ice: ICE, purple: STEEL, blue: ORANGE, feral: VOLT, froggy: ICE, foggy: STEEL, fried: ORANGE };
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

  /* Sliced wordmarks: Ethnocentric outlines as paths (static artwork, no font file shipped). Each line is split at 42% of cap height,
     the halves slid apart, diagonal slits cut through the stems. The glyph table and line layouts come from CoreText, kerning kept.
     Every card title has one, in both naming systems. */
  var MARK_SOLO = 1;
  var MARK_FONT = {"cap":66.9,"glyphs":{"g36":"M112.40 0L70.50 -60.50C67.60 -64.70 63.50 -68 57.30 -68C50.90 -68 46.90 -64.50 44 -60.50L1.10 0L25.30 0L57 -44.70L75.90 -17.40L47.10 -17.40L34.70 0Z","g38":"M78.10 0L91.30 -17.40L44.50 -17.40C32.10 -17.40 24.80 -23.60 24.80 -34.10C24.80 -44.20 31.60 -49.50 44.50 -49.50L78.10 -49.50L91.30 -66.90L44.50 -66.90C20.90 -66.90 4.20 -53.30 4.20 -34.10C4.20 -14.60 21.40 0 44.50 0Z","g40":"M27 -49.50L70.40 -49.50L83.80 -66.90L6.30 -66.90L6.30 0L70.70 0L83.90 -17.40L27 -17.40L27 -26.10L67.90 -26.10L79.90 -40.90L27 -40.90Z","g50":"M53 -68C19.80 -68 4.20 -56.90 4.20 -33.50C4.20 -10 19.90 1.10 53 1.10C86.20 1.10 102 -10.10 102 -33.50C102 -56.90 86.20 -68 53 -68ZM53 -50.60C75.50 -50.60 81.30 -47.10 81.30 -33.50C81.30 -19.90 75.40 -16.30 53 -16.30C30.80 -16.30 24.80 -19.90 24.80 -33.50C24.80 -47 30.70 -50.60 53 -50.60Z","g41":"M27 -49.50L68 -49.50L81.30 -66.90L6.30 -66.90L6.30 0L27 0L27 -24L64.60 -24L77.50 -40.50L27 -40.50Z","g47":"M65.50 0L78.80 -17.40L27 -17.40L27 -66.90L6.30 -66.90L6.30 0Z","g42":"M90.40 0L90.40 -40.80L48.70 -40.80L35.90 -26.30L69.70 -26.30L69.70 -17.40L44.50 -17.40C32.70 -17.40 24.80 -23.70 24.80 -33.20C24.80 -42.60 33.30 -49.50 44.50 -49.50L78.90 -49.50L92.30 -66.90L44.50 -66.90C20.90 -66.90 4.20 -53.30 4.20 -34.10C4.20 -14.60 21.40 0 44.50 0Z","g53":"M97 -42.50C97 -57.80 84.30 -66.90 63.30 -66.90L19.90 -66.90L6.10 -49.50L65.30 -49.50C72.80 -49.50 76.30 -47.10 76.30 -41.70C76.30 -36.70 73 -34.50 65.40 -34.50L6.10 -34.50L6.10 0L26.70 0L26.70 -17.80L57 -17.80L73.80 0L101.10 0L80.90 -20.60C91.10 -24.50 97 -32.10 97 -42.50Z","g44":"M27.30 0L27.30 -66.90L6.60 -66.90L6.60 0Z","g55":"M54.20 0L54.20 -49.50L75.30 -49.50L88.90 -66.90L14.10 -66.90L0.50 -49.50L33.60 -49.50L33.60 0Z","g43":"M27 -66.90L6.30 -66.90L6.30 0L27 0L27 -25.80L66.80 -25.80L66.80 0L87.40 0L87.40 -66.90L66.80 -66.90L66.80 -43.20L27 -43.20Z","g48":"M124.60 0L107.60 -58.70C106 -64.40 101.50 -68 95.80 -68C91 -68 87.10 -65.60 84.60 -61L63.20 -21.30L41.90 -61C39.30 -65.60 35.50 -68 30.70 -68C24.90 -68 20.60 -64.60 18.90 -58.70L1.50 0L22.50 0L33.40 -38.80L50.40 -6.40C53.40 -0.80 56.60 1.10 62.80 1.10C68.90 1.10 72.10 -0.80 75.20 -6.40L92.60 -38.80L103.20 0Z","g56":"M72.50 -29.20C72.50 -19.70 66.60 -16.30 49.50 -16.30C32.20 -16.30 26.10 -19.70 26.10 -29.20L26.10 -66.90L5.40 -66.90L5.40 -29.20C5.40 -8.20 19.10 1.10 49.50 1.10C79.60 1.10 93.10 -8.30 93.10 -29.20L93.10 -66.90L72.50 -66.90Z","g39":"M51.10 0C74.20 0 91.40 -14.60 91.40 -34.10C91.40 -53.30 74.70 -66.90 51.10 -66.90L19.60 -66.90L6.30 -49.50L51.10 -49.50C63.20 -49.50 70.70 -43.60 70.70 -34.10C70.70 -23.30 63.90 -17.40 51.10 -17.40L27 -17.40L27 -41.30L6.30 -41.30L6.30 0Z","g60":"M62.30 0L62.30 -22.20L102 -66.90L76.70 -66.90L52.30 -39.40L27.30 -66.90L0.80 -66.90L41.60 -22.20L41.60 0Z","g37":"M65 0C83.30 0 92.30 -6.30 92.30 -19.20C92.30 -25.60 89.30 -31 84.20 -34.10C88.40 -37.20 90.90 -42.30 90.90 -48.50C90.90 -60.10 81.30 -66.90 64.60 -66.90L20.50 -66.90L6.30 -49.50L65.80 -49.50C69.40 -49.50 71.30 -48 71.30 -45.30C71.30 -42.40 69.40 -40.90 65.70 -40.90L6.30 -40.90L6.30 0ZM65.70 -26.20C69.60 -26.20 71.60 -24.70 71.60 -21.70C71.60 -18.90 69.70 -17.40 65.80 -17.40L27 -17.40L27 -26.20Z","g49":"M6 0L25.90 0L25.90 -38.90L65.80 -2.50C68.60 0.10 71 1.20 74.10 1.20C81.10 1.20 85.40 -3.70 85.40 -11.40L85.40 -66.90L65.60 -66.90L65.60 -27.90L25.50 -64.50C22.80 -67 20.40 -68 17.30 -68C10.30 -68 6 -63.20 6 -55.40Z","g54":"M66.30 0C84.90 0 93.30 -6.70 93.30 -21.40C93.30 -34.10 84.50 -40.80 67.90 -40.80L31.40 -40.80C27.10 -40.80 25.10 -42.20 25.10 -45.20C25.10 -48.10 27.10 -49.50 31.40 -49.50L78.20 -49.50L91.50 -66.90L33 -66.90C14.10 -66.90 4.80 -60 4.80 -46.20C4.80 -33.50 14.20 -26.10 30.50 -26.10L66.70 -26.10C71 -26.10 73 -24.80 73 -21.70C73 -18.70 71.10 -17.40 66.90 -17.40L15.70 -17.40L2.40 0Z","g46":"M27 -66.90L6.30 -66.90L6.30 0L27 0L27 -28.90L60.90 0L90.60 0L48.20 -35.20L88.30 -66.90L60.30 -66.90L27 -39.60Z","g51":"M62.60 -17.30C82.20 -17.30 94.50 -26.90 94.50 -41.90C94.50 -57.10 82 -66.90 62.60 -66.90L20 -66.90L6.10 -49.50L64.90 -49.50C70.40 -49.50 73.90 -46.60 73.90 -42C73.90 -37.30 70.50 -34.40 64.90 -34.40L6.10 -34.40L6.10 0L26.70 0L26.70 -17.30Z","g58":"M1.30 -66.90L18.20 -8.20C19.90 -2.30 24.20 1.10 30 1.10C34.90 1.10 38.70 -1.30 41.20 -5.90L62.80 -46.60L84.10 -5.90C86.60 -1.30 90.40 1.10 95.20 1.10C101 1.10 105.30 -2.30 107.10 -8.20L124.50 -66.90L104.10 -66.90L92.90 -26.90L75.40 -60.50C72.40 -66.10 69.20 -68 63.20 -68C57 -68 53.80 -66.10 50.70 -60.50L33 -27L22 -66.90Z","g57":"M112.30 -66.90L88.10 -66.90L56.60 -21.40L25.70 -66.90L1.10 -66.90L43 -6.40C46.60 -1.20 50.80 1.10 56.10 1.10C61.40 1.10 65.90 -1.40 69.40 -6.40Z","g45":"M47.20 -66.90L47.20 -28.80C47.20 -20.50 41.60 -17.40 26.20 -17.40L14.60 -17.40L1.10 0L26.20 0C54 0 67.90 -10.10 67.90 -30.40L67.90 -66.90Z","g52":"M101.70 0L66.80 -28.70L40.50 -28.70L54.50 -17.30L44.10 -17.30C30.60 -17.30 24.80 -22.20 24.80 -33.50C24.80 -47 30.70 -50.60 53 -50.60C75.60 -50.60 81.30 -47.10 81.30 -33.50C81.30 -28.20 79.90 -24.50 77 -22.30L98.60 -22.30C100.50 -24.80 102 -29.70 102 -33.50C102 -56.90 86.20 -68 53 -68C19.80 -68 4.20 -56.90 4.20 -33.50C4.20 -13.10 19.90 0 44.50 0Z","g59":"M74.50 -66.90L53.60 -46.40L31.80 -66.90L3 -66.90L38.10 -33.80L1.70 0L28.60 0L51 -21.70L74 0L102.80 0L66.50 -34.20L101.10 -66.90Z","g22":"M59.80 0C77.80 0 86.90 -6.30 86.90 -18.80C86.90 -25.50 84.30 -30.40 79 -33.90C83.50 -37.30 85.60 -41.90 85.60 -48.10C85.60 -60.50 77 -66.90 60.20 -66.90L17.70 -66.90L4.20 -49.50L60.50 -49.50C64.30 -49.50 65.90 -48.20 65.90 -45.30C65.90 -42.40 64.30 -40.90 61.10 -40.90L31.30 -40.90L19.90 -26.20L61.30 -26.20C64.60 -26.20 66.30 -24.80 66.30 -21.90C66.30 -18.90 64.40 -17.40 60.60 -17.40L14 -17.40L0.90 0Z","g17":"M15.40 -18.20C8.80 -18.20 4.20 -14.30 4.20 -8.50C4.20 -2.70 8.70 1.10 15.40 1.10C22.10 1.10 26.50 -2.70 26.50 -8.50C26.50 -14.30 22.10 -18.20 15.40 -18.20Z"},"lines":{"ACE OF":{"g":[["g36",0],["g38",104.6],["g40",198.9],["g50",325.9],["g41",434]],"w":517.9},"ALGORITHM":{"g":[["g36",0],["g47",115.3],["g42",192],["g50",289.9],["g53",398],["g44",502.3],["g55",538.1],["g43",629.5],["g48",725.3]],"w":853.1},"ARCHITECT":{"g":[["g36",0],["g53",115.3],["g38",217.8],["g43",312.1],["g44",407.9],["g55",443.7],["g40",535.1],["g38",620.5],["g55",708.3]],"w":799.7},"AUDACITY":{"g":[["g36",0],["g56",106.1],["g39",206.7],["g36",293],["g38",397.6],["g44",491.9],["g55",527.7],["g60",619.1]],"w":723.9},"BUILDER":{"g":[["g37",0],["g56",98.3],["g44",198.9],["g47",234.7],["g39",316],["g40",413.5],["g53",500.2]],"w":604.5},"BURNOUT":{"g":[["g37",0],["g56",98.3],["g53",198.9],["g49",303.2],["g50",396.5],["g56",504.6],["g55",605.2]],"w":696.6},"CHAOS":{"g":[["g38",0],["g43",94.3],["g36",190.1],["g50",294.7],["g54",400.8]],"w":499.2},"CHARIOT":{"g":[["g38",0],["g43",94.3],["g36",190.1],["g53",305.4],["g44",409.7],["g50",445.5],["g55",550.6]],"w":642},"COMEBACK":{"g":[["g38",0],["g50",89.8],["g48",193.8],["g40",321.6],["g37",408.3],["g36",499.7],["g38",604.3],["g46",698.6]],"w":791.7},"CUPS":{"g":[["g38",0],["g56",93.8],["g51",194.4],["g54",293.5]],"w":391.9},"DEATH":{"g":[["g39",0],["g40",97.5],["g36",177.8],["g55",265.4],["g43",356.8]],"w":452.6},"DEEP WORK":{"g":[["g39",0],["g40",97.5],["g40",184.2],["g51",270.9],["g58",412],["g50",535.5],["g53",643.6],["g46",747.9]],"w":841},"DEVIL":{"g":[["g39",0],["g40",97.5],["g57",184.2],["g44",299.5],["g47",335.3]],"w":416.6},"DOOMSCROLL":{"g":[["g39",0],["g50",97.5],["g50",205.6],["g48",309.6],["g54",437.4],["g38",535.8],["g53",630.1],["g50",732.6],["g47",840.7],["g47",922]],"w":1003.3},"EIGHT OF":{"g":[["g40",0],["g44",86.7],["g42",122.5],["g43",220.4],["g55",316.2],["g50",447.9],["g41",556]],"w":639.9},"EMPEROR":{"g":[["g40",0],["g48",86.9],["g51",214.7],["g40",315.5],["g53",402.2],["g50",504.7],["g53",612.8]],"w":717.1},"EMPRESS":{"g":[["g40",0],["g48",86.9],["g51",214.7],["g53",314.2],["g40",418.5],["g54",505.2],["g54",599]],"w":697.4},"FERAL":{"g":[["g41",0],["g40",83.9],["g53",170.6],["g36",274.9],["g47",390.2]],"w":471.5},"FIVE OF":{"g":[["g41",0],["g44",83.9],["g57",119.7],["g40",235],["g50",362],["g41",470.1]],"w":554},"FOGGY":{"g":[["g41",0],["g50",78.9],["g42",187],["g42",284.9],["g60",380.6]],"w":485.4},"FOOL":{"g":[["g41",0],["g50",78.9],["g50",187],["g47",295.1]],"w":376.4},"FORTUNE":{"g":[["g41",0],["g50",78.9],["g53",187],["g55",289.4],["g56",380.8],["g49",481.4],["g40",574.7]],"w":661.4},"FOUR OF":{"g":[["g41",0],["g50",78.9],["g56",187],["g53",287.6],["g50",432.2],["g41",540.3]],"w":624.2},"FRESH TAB":{"g":[["g41",0],["g53",80.3],["g40",184.6],["g54",271.3],["g43",369.7],["g55",505.8],["g36",569.1],["g37",684.4]],"w":782.7},"FRIED":{"g":[["g41",0],["g53",80.3],["g44",184.6],["g40",220.4],["g39",307.1]],"w":404.6},"FROGGY":{"g":[["g41",0],["g53",80.3],["g50",182.8],["g42",290.9],["g42",388.8],["g60",484.5]],"w":589.3},"HANGED MAN":{"g":[["g43",0],["g36",95.8],["g49",211.1],["g42",304.4],["g40",402.3],["g39",489],["g48",626.8],["g36",754.6],["g49",869.9]],"w":963.2},"HERMIT":{"g":[["g43",0],["g40",95.8],["g53",182.5],["g48",286.8],["g44",414.6],["g55",450.4]],"w":541.8},"HIEROPHANT":{"g":[["g43",0],["g44",95.8],["g40",131.6],["g53",218.3],["g50",320.8],["g51",428.9],["g43",529.7],["g36",625.5],["g49",740.8],["g55",834.1]],"w":925.5},"HYPERFOCUS":{"g":[["g43",0],["g60",95.8],["g51",189.8],["g40",290.6],["g53",377.3],["g41",481.6],["g50",560.5],["g38",668.6],["g56",762.4],["g54",862.9]],"w":961.3},"IDEA":{"g":[["g44",0],["g39",35.8],["g40",133.3],["g36",213.6]],"w":328.9},"JUDGEMENT":{"g":[["g45",0],["g56",75.2],["g39",175.8],["g42",273.3],["g40",371.2],["g48",458.1],["g40",585.9],["g49",672.6],["g55",765.9]],"w":857.3},"JUSTICE":{"g":[["g45",0],["g56",75.2],["g54",175.7],["g55",264.6],["g44",356],["g38",391.8],["g40",486.1]],"w":572.8},"KING OF":{"g":[["g46",0],["g44",93.1],["g49",128.9],["g42",222.2],["g50",360.4],["g41",468.5]],"w":552.4},"KNIGHT OF":{"g":[["g46",0],["g49",93.1],["g44",186.4],["g42",222.2],["g43",320.1],["g55",415.9],["g50",547.6],["g41",655.7]],"w":739.6},"LAUNCH":{"g":[["g47",0],["g36",74],["g56",180.1],["g49",280.7],["g38",374],["g43",468.3]],"w":564.1},"LOVERS":{"g":[["g47",0],["g50",76.7],["g57",174.7],["g40",290],["g53",376.7],["g54",481]],"w":579.4},"MAGICIAN":{"g":[["g48",0],["g36",127.8],["g42",232.4],["g44",330.3],["g38",366.1],["g44",460.4],["g36",496.2],["g49",611.5]],"w":704.8},"MASTERED":{"g":[["g48",0],["g36",127.8],["g54",243.1],["g55",332],["g40",423.4],["g53",510.1],["g40",614.4],["g39",701.1]],"w":798.6},"MOMENTUM":{"g":[["g48",0],["g50",123.2],["g48",227.2],["g40",355],["g49",441.7],["g55",535],["g56",626.4],["g48",722.7]],"w":850.5},"MOON":{"g":[["g48",0],["g50",123.2],["g50",231.3],["g49",339.4]],"w":432.7},"NEVER FINISHED":{"g":[["g49",0],["g40",93.3],["g57",180],["g40",295.3],["g53",382],["g41",526.6],["g44",610.5],["g49",646.3],["g44",739.6],["g54",775.4],["g43",873.8],["g40",969.6],["g39",1056.3]],"w":1153.8},"NINE OF":{"g":[["g49",0],["g44",93.3],["g49",129.1],["g40",222.4],["g50",349.4],["g41",457.5]],"w":541.4},"OF FERAL":{"g":[["g50",0],["g41",108.1],["g41",232.3],["g40",316.2],["g53",402.9],["g36",507.2],["g47",622.5]],"w":703.8},"OF FOGGY":{"g":[["g50",0],["g41",108.1],["g41",232.3],["g50",311.2],["g42",419.3],["g42",517.2],["g60",612.9]],"w":717.7},"OF FRIED":{"g":[["g50",0],["g41",108.1],["g41",232.3],["g53",312.6],["g44",416.9],["g40",452.7],["g39",539.4]],"w":636.9},"OF FROGGY":{"g":[["g50",0],["g41",108.1],["g41",232.3],["g53",312.6],["g50",415.1],["g42",523.2],["g42",621.1],["g60",716.8]],"w":821.6},"ORACLE":{"g":[["g50",0],["g53",108.1],["g36",212.4],["g38",317],["g47",411.3],["g40",492.6]],"w":579.3},"PAGE OF":{"g":[["g51",0],["g36",83.7],["g42",188.3],["g40",286.2],["g50",413.2],["g41",521.3]],"w":605.2},"PAUSE":{"g":[["g51",0],["g36",83.7],["g56",189.8],["g54",290.3],["g40",388.7]],"w":475.4},"PENTACLES":{"g":[["g51",0],["g40",100.8],["g49",187.5],["g55",280.8],["g36",344.1],["g38",448.7],["g47",543],["g40",624.3],["g54",711]],"w":809.4},"PIVOT":{"g":[["g51",0],["g44",100.8],["g57",136.6],["g50",241.8],["g55",346.9]],"w":438.3},"PRIESTESS":{"g":[["g51",0],["g53",99.5],["g44",203.8],["g40",239.6],["g54",326.3],["g55",415.2],["g40",506.6],["g54",593.3],["g54",687.1]],"w":785.5},"PROMPT":{"g":[["g51",0],["g53",99.5],["g50",202],["g48",306],["g51",433.8],["g55",533.3]],"w":624.7},"QUEEN OF":{"g":[["g52",0],["g56",108.1],["g40",208.7],["g40",295.4],["g49",382.1],["g50",515.7],["g41",623.8]],"w":707.7},"REBEL":{"g":[["g53",0],["g40",104.3],["g37",191],["g40",289.3],["g47",376]],"w":457.3},"RECEIPT":{"g":[["g53",0],["g40",104.3],["g38",189.7],["g40",284],["g44",370.7],["g51",406.5],["g55",506]],"w":597.4},"ROOKIE":{"g":[["g53",0],["g50",102.5],["g50",210.6],["g46",318.7],["g44",411.8],["g40",447.6]],"w":534.3},"ROUTINE":{"g":[["g53",0],["g50",102.5],["g56",210.6],["g55",311.2],["g44",402.6],["g49",438.4],["g40",531.7]],"w":618.4},"SEVEN OF":{"g":[["g54",0],["g40",98.4],["g57",185.1],["g40",300.4],["g49",387.1],["g50",520.7],["g41",628.8]],"w":712.7},"SIX OF":{"g":[["g54",0],["g44",98.4],["g59",134.2],["g50",280.5],["g41",388.6]],"w":472.5},"SPARK":{"g":[["g54",0],["g51",97.9],["g36",181.6],["g53",296.9],["g46",401.2]],"w":494.3},"STAR":{"g":[["g54",0],["g55",88.9],["g36",152.2],["g53",267.5]],"w":371.8},"STRENGTH":{"g":[["g54",0],["g55",88.9],["g53",170.1],["g40",274.4],["g49",361.1],["g42",454.4],["g55",543.6],["g43",635]],"w":730.8},"SUN":{"g":[["g54",0],["g56",98.4],["g49",199]],"w":292.3},"SWORDS":{"g":[["g54",0],["g58",96.4],["g50",219.9],["g53",328],["g39",432.3],["g54",527.8]],"w":626.2},"SYSTEM":{"g":[["g54",0],["g60",93.8],["g54",191.3],["g55",280.2],["g40",371.6],["g48",458.5]],"w":586.3},"TEMPERANCE":{"g":[["g55",0],["g40",91.4],["g48",178.3],["g51",306.1],["g40",406.9],["g53",493.6],["g36",597.9],["g49",713.2],["g38",806.5],["g40",900.8]],"w":987.5},"TEN OF":{"g":[["g55",0],["g40",91.4],["g49",178.1],["g50",311.7],["g41",419.8]],"w":503.7},"THE":{"g":[["g55",0],["g43",91.4],["g40",187.2]],"w":273.9},"THE 3 A.M.":{"g":[["g55",0],["g43",91.4],["g40",187.2],["g22",314.2],["g36",447.6],["g17",562],["g48",594.8],["g17",722.6]],"w":755.4},"THE COURSE YOU":{"g":[["g55",0],["g43",91.4],["g40",187.2],["g38",314.2],["g50",404],["g56",512.1],["g53",612.7],["g54",717],["g40",815.4],["g60",942.4],["g50",1037.2],["g56",1145.3]],"w":1245.9},"THE HIGH":{"g":[["g55",0],["g43",91.4],["g40",187.2],["g43",314.2],["g44",410],["g42",445.8],["g43",543.7]],"w":639.5},"THREE OF":{"g":[["g55",0],["g43",91.4],["g53",187.2],["g40",291.5],["g40",378.2],["g50",505.2],["g41",613.3]],"w":697.2},"TOWER":{"g":[["g55",0],["g50",80.9],["g58",184.6],["g40",312.5],["g53",399.2]],"w":503.5},"TWO DOORS":{"g":[["g55",0],["g58",91.4],["g50",214.9],["g39",363.3],["g50",460.8],["g50",568.9],["g53",677],["g54",781.3]],"w":879.7},"TWO OF":{"g":[["g55",0],["g58",91.4],["g50",214.9],["g50",363.3],["g41",471.4]],"w":555.3},"WANDS":{"g":[["g58",0],["g36",115.3],["g49",230.6],["g39",323.9],["g54",419.4]],"w":517.8},"WHEEL OF":{"g":[["g58",0],["g43",127.9],["g40",223.7],["g40",310.4],["g47",397.1],["g50",518.7],["g41",626.8]],"w":710.7},"WORLD":{"g":[["g58",0],["g50",123.5],["g53",231.6],["g47",335.9],["g39",417.2]],"w":514.7}}};
  /* names that do not follow the default split rules in markLines */
  var MARK_SPLITS = { 'THE COURSE YOU NEVER FINISHED': 'THE COURSE YOU|NEVER FINISHED', 'THE 3 A.M. IDEA': 'THE 3 A.M.|IDEA', 'CHAOS MASTERED': 'CHAOS|MASTERED', 'THE HIGH PRIESTESS': 'THE HIGH|PRIESTESS' };
  /* hand-placed slit positions as fractions of the line width; every other line uses autoSlits.
     The four after MASTERED move one slit off the last stroke of a word, where the offcut read as a comma;
     STRENGTH moves one into the H so the word does not read as STRENGT H. */
  var MARK_SLITS = { 'CHAOS': [0.2, 0.5, 0.76, 0.93], 'MASTERED': [0.11, 0.3, 0.52, 0.7, 0.86],
    'THE HIGH': [0.15, 0.36, 0.673, 0.915], 'WHEEL OF': [0.089, 0.37, 0.61, 0.849], 'THREE OF': [0.086, 0.34, 0.6, 0.853], 'SIX OF': [0.185, 0.4, 0.827],
    'STRENGTH': [0.17, 0.35, 0.673, 0.93] };
  /* card title -> wordmark lines. "X of Y" breaks after OF, except brand courts which break before it; "The X" breaks after THE. */
  function markLines(card, names) {
    var name = String(names === 'trad' ? card.trad : card.brand).toUpperCase().replace(/,/g, ''), m, lines;
    if (MARK_SPLITS[name]) lines = MARK_SPLITS[name].split('|');
    else if ((m = /^(\S+) OF (\S+)$/.exec(name))) lines = names !== 'trad' && card.court != null ? [m[1], 'OF ' + m[2]] : [m[1] + ' OF', m[2]];
    else if (name.indexOf('THE ') === 0) lines = ['THE', name.slice(4)];
    else lines = [name];
    for (var i = 0; i < lines.length; i++) if (!MARK_FONT.lines[lines[i]]) return null;   /* no outlines for this line: the card falls back to live text */
    return lines;
  }
  function autoSlits(text) {
    var letters = text.replace(/[^A-Z0-9]/g, '').length, n = Math.max(2, Math.min(6, Math.round(letters * 0.55))), h = 2166136261, out = [];
    for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    for (var k = 0; k < n; k++) {
      h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
      out.push(Math.max(0.06, Math.min(0.95, (k + 0.5) / n + (h / 4294967296 - 0.5) * 0.5 / n)));
    }
    return out;
  }
  function sliceMark(cid, lines, x, y, w, h, fill) {
    var F = MARK_FONT, cap = F.cap, gap = cap * 0.36, pad = 30, G = cap * 0.085, CUT = 0.42, SLIDE = cap * 0.07, SW = cap * 0.075, ROT = 14, n = lines.length;
    function r(v) { return Math.round(v * 100) / 100; }
    var W = Math.max.apply(null, lines.map(function (t) { return F.lines[t].w; })), H = cap * n + gap * (n - 1), defs = [], body = [];
    if (n === 1) { var h1 = Math.min(h, (H + 2 * pad) * MARK_SOLO); y += (h - h1) / 2; h = h1; }   /* a lone word may run larger than a two-line mark, up to MARK_SOLO */
    lines.forEach(function (text, i) {
      var L = F.lines[text], id = cid + '-wm' + i, yBase = cap * (i + 1) + gap * i, top = yBase - cap, cy = top + cap * CUT, lx = (W - L.w) / 2;
      var bx = r(-pad), bw = r(W + 2 * pad), by = r(top - pad), bh = r(cap + 2 * pad);
      defs.push('<g id="' + id + 'g">' + L.g.map(function (g) { return '<path transform="translate(' + r(lx + g[1]) + ' ' + r(yBase) + ')" d="' + F.glyphs[g[0]] + '"/>'; }).join('') + '</g>');
      defs.push('<clipPath id="' + id + 't"><rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + r(cy - top + pad) + '"/></clipPath>');
      defs.push('<clipPath id="' + id + 'b"><rect x="' + bx + '" y="' + r(cy + G) + '" width="' + bw + '" height="' + r(yBase - cy - G + pad) + '"/></clipPath>');
      defs.push('<mask id="' + id + 'm" maskUnits="userSpaceOnUse" x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '">' +
        '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" fill="#fff"/><g fill="#000">' +
        (MARK_SLITS[text] || autoSlits(text)).map(function (f) { var sx = lx + L.w * f; return '<rect x="' + r(sx) + '" y="' + by + '" width="' + r(SW) + '" height="' + bh + '" transform="rotate(' + ROT + ' ' + r(sx + SW / 2) + ' ' + r(top + cap / 2) + ')"/>'; }).join('') + '</g></mask>');
      /* top half slides left, bottom half slides right; each half is the same glyph group */
      body.push('<g mask="url(#' + id + 'm)"><g clip-path="url(#' + id + 't)"><use href="#' + id + 'g" x="' + r(-SLIDE) + '"/></g><g clip-path="url(#' + id + 'b)"><use href="#' + id + 'g" x="' + r(SLIDE * 0.4) + '"/></g></g>');
    });
    return '<svg x="' + x + '" y="' + r(y) + '" width="' + w + '" height="' + r(h) + '" viewBox="' + [r(-pad), r(-pad), r(W + 2 * pad), r(H + 2 * pad)].join(' ') + '" preserveAspectRatio="xMidYMid meet" overflow="visible">' +
      '<defs>' + defs.join('') + '</defs><g fill="' + fill + '">' + body.join('') + '</g></svg>';
  }
  /* title plate geometry: a card with a wordmark gets the taller plate (every card does, in both naming systems) */
  function plate(card, names) {
    var mark = markLines(card, names);
    return mark ? { py: AY + AH + 40 - 90, ph: 260, mark: mark } : { py: AY + AH + 40, ph: 170, mark: null };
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
    if (P.mark) s.push(sliceMark(cid, P.mark, px + 40, py + 72, pw - 80, ph - 102, CHAMP));
    if (!opts.noText) {
      s.push('<text x="' + (AX + 75) + '" y="' + (AY + 68) + '" text-anchor="middle" class="t-display" font-size="' + (card.numeral.length > 2 ? 52 : 64) + '" fill="' + INK + '">' + esc(card.numeral) + '</text>');
      s.push('<text x="' + (W / 2) + '" y="' + (py + 46) + '" text-anchor="middle" class="t-label" font-size="20" fill="' + ICE + '">' + esc(kicker.toUpperCase()) + '</text>');
      if (!P.mark) s.push('<text x="' + (W / 2) + '" y="' + (py + ph - 38) + '" text-anchor="middle" class="t-display" font-size="' + nameSize(name) + '" fill="' + CHAMP + '">' + esc(name.toUpperCase()) + '</text>');
      s.push('<text x="' + (px + pw - 18) + '" y="' + (py + ph - 12) + '" text-anchor="end" class="t-label" font-size="12" fill="' + '#80817b' + '">INSPIRED SPITFIRE</text>');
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
    ctx.textAlign = 'right'; ctx.fillStyle = '#80817b'; ctx.font = '800 12px ' + SANS; ctx.letterSpacing = '2.5px'; ctx.fillText('INSPIRED SPITFIRE', AX + AW - 18, py + ph - 12);
    ctx.restore();
  }

  return { svg: svg, back: back, drawText: drawText, W: W, H: H, colors: COLORS };
})();
