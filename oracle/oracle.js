/* Inspired Spitfire — Brain-State Oracle */
(function () {
  'use strict';

  var PALETTE = { ink: '#08070a', card: '#141317', rule: '#2b2b2e', paper: '#efefea', body: '#d6d6d0', muted: '#abaca6', faint: '#80817b', volt: '#f0ee3c', aqua: '#85ced1', steel: '#a9b0b6', orange: '#d97757', femme: '#ff0073' };

  var STATES = {
    feral: {
      name: 'Feral', mood: 'Hyperfocused. Electric.', accent: PALETTE.volt, splat: PALETTE.volt,
      model: 'Fable', ask: 'Build it.', door: 'Claude Code, its own door.',
      fortunes: [
        ['You will start three projects before lunch and finish the one nobody asked for.', 'It will be the best thing you make all year.'],
        ['Your focus is a loaded weapon today.', 'Point it at the hard thing before the dopamine runs out.'],
        ['The universe says build it. Your calendar says you have a meeting.', 'The universe wins. Move the meeting.'],
        ['Today you are the main character and the villain.', 'Both of them ship.']
      ]
    },
    froggy: {
      name: 'Froggy', mood: 'Restless. Leaping.', accent: PALETTE.aqua, splat: PALETTE.aqua,
      model: 'Opus', ask: 'Design it.', door: 'Boards, mockups, three versions.',
      fortunes: [
        ['You will have eleven brilliant ideas before 10 a.m.', 'Write them down. You will remember none of them.'],
        ['A shiny new tool will cross your path today.', 'Chase it. Then come back and finish the thing. Then chase it.'],
        ['You are not scattered. You are sampling.', 'Pick the three best flavors and make a menu.'],
        ['Your brain wants a new tab. Give it a mockup instead.', 'Three versions. Pick one. Go.']
      ]
    },
    foggy: {
      name: 'Foggy', mood: 'Low bandwidth. Scattered.', accent: PALETTE.steel, splat: PALETTE.steel,
      model: 'Sonnet', ask: 'Cowork it.', door: 'Hand it your files and your screen.',
      fortunes: [
        ['Today is not a build day. It is a hand-it-your-files-and-nod day.', 'That still counts. It counts double, actually.'],
        ['You will reread the same sentence four times.', 'The fifth time, let the robot read it.'],
        ['Lower the stakes. Then lower them again.', 'Templates exist so your brain can sit this one out.'],
        ['The to-do list is lying to you about what is urgent.', 'Pick the boring one. Finish it. Go outside.']
      ]
    },
    fried: {
      name: 'Fried', mood: 'Depleted. Post-burnout.', accent: PALETTE.orange, splat: PALETTE.orange,
      model: 'Haiku', ask: 'Just talk.', door: 'One question. Take the answer. Close it.',
      fortunes: [
        ['You have already done enough today.', 'Yes, even if enough was one email and a nap.'],
        ['The oracle sees a closed laptop in your future.', 'Ask one question. Take the answer. Log off.'],
        ['Burnout is not a character flaw. It is a receipt.', 'Automate the thing that cost you and go lie down.'],
        ['You will try to push through. You will not succeed.', 'Rest is the task. Check it off.']
      ]
    }
  };
  var OG = {
    name: 'Pick a card', nameSize: 150, mood: 'Feral. Froggy. Foggy. Fried.', accent: PALETTE.volt, splat: PALETTE.aqua,
    model: 'Four models', ask: 'One Claude.', kicker: 'T H E   B R A I N - S T A T E   O R A C L E',
    fortunes: [['Four brain states. Four cards. One of them knows what kind of day you are having.', 'Flip one. Share it. Blame the oracle.']]
  };
  var ORDER = ['feral', 'froggy', 'foggy', 'fried'];
  function keyFromHash() {
    var key = location.hash.replace('#', '').toLowerCase();
    return ORDER.indexOf(key) >= 0 ? key : (key ? 'invalid' : '');
  }
  var BACK_SHADOWS = [PALETTE.volt, PALETTE.aqua, PALETTE.steel, PALETTE.orange];

  var deck = document.getElementById('deck');
  var hint = document.getElementById('deck-hint');
  var result = document.getElementById('result');
  var resultCard = document.getElementById('result-card');
  var shareNote = document.getElementById('share-note');
  var canvas = document.getElementById('share-canvas');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isRow = function () { return window.matchMedia('(max-width: 640px)').matches; };
  var isTouch = window.matchMedia('(hover: none)').matches;
  var HINT = isTouch ? 'Swipe the deck. Tap a card to flip it.' : 'Hover to peek. Click to flip.';
  hint.textContent = HINT;

  var cards = [];          // DOM buttons in display order
  var assignment = [];     // state key per card index
  var current = null;      // { key, fortune }

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  /* ---------- build the deck ---------- */
  function buildDeck() {
    deck.innerHTML = '';
    deck.classList.remove('locked');
    cards = [];
    assignment = shuffle(ORDER);
    assignment.forEach(function (key, i) {
      var st = STATES[key];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'oracle-card';
      btn.setAttribute('aria-label', 'Oracle card ' + (i + 1) + ' of 4, face down. Flip it.');
      btn.dataset.index = String(i);
      btn.style.setProperty('--shadow', BACK_SHADOWS[i]);
      btn.style.setProperty('--accent', st.accent);
      btn.innerHTML =
        '<div class="flip">' +
          '<div class="face back">' +
            '<span class="label">Brain-State Oracle</span>' +
            '<span class="q" aria-hidden="true">?</span>' +
            '<svg class="back-splat" aria-hidden="true" viewBox="0 0 200 200"><g fill="#efefea"><circle cx="100" cy="100" r="60"/><circle cx="30" cy="70" r="12"/><circle cx="170" cy="50" r="9"/><circle cx="60" cy="170" r="7"/></g></svg>' +
            '<span class="pick" aria-hidden="true">pick me</span>' +
          '</div>' +
          '<div class="face front" aria-hidden="true">' +
            '<span class="name">' + st.name + '</span>' +
            '<span class="mood">' + st.mood + '</span>' +
            '<span class="model"><small>Your Claude</small>' + st.model + '</span>' +
          '</div>' +
        '</div>';
      btn.addEventListener('mouseenter', function () { lift(i); });
      btn.addEventListener('mouseleave', function () { lift(-1); });
      btn.addEventListener('focus', function () { lift(i); });
      btn.addEventListener('blur', function () { lift(-1); });
      btn.addEventListener('click', function () { reveal(i, false); });
      deck.appendChild(btn);
      cards.push(btn);
    });
    layout(-1);
  }

  /* fan geometry: desktop only; the mobile row ignores transforms via CSS */
  function layout(hovered) {
    var n = cards.length, mid = (n - 1) / 2;
    cards.forEach(function (c, i) {
      var off = i - mid;
      var x = off * 150, y = Math.abs(off) * 14, r = off * 6;
      if (hovered === i) { y = -40; r = 0; }
      else if (hovered >= 0) { x += (i < hovered ? -1 : 1) * 70; y += 6; }
      c.style.setProperty('--x', x + 'px');
      c.style.setProperty('--y', y + 'px');
      c.style.setProperty('--r', r + 'deg');
      c.style.setProperty('--z', String(hovered === i ? 20 : i + 1));
    });
  }
  function lift(i) {
    if (deck.classList.contains('locked')) return;
    cards.forEach(function (c, k) {
      c.classList.toggle('lifted', k === i);
      c.classList.toggle('dim', i >= 0 && k !== i);
    });
    layout(i);
  }

  /* ---------- reveal ---------- */
  function reveal(i, instant) {
    if (deck.classList.contains('locked')) return;
    var key = assignment[i];
    var st = STATES[key];
    var card = cards[i];
    current = { key: key, fortune: pick(st.fortunes) };
    cards.forEach(function (c) { c.classList.remove('lifted', 'dim'); });
    layout(-1);
    deck.classList.add('locked');
    card.classList.add('flipped');
    card.setAttribute('aria-label', 'Oracle card ' + (i + 1) + ' of 4, revealed: ' + st.name);
    card.setAttribute('aria-disabled', 'true');
    card.querySelector('.face.front').removeAttribute('aria-hidden');
    hint.textContent = 'The oracle has spoken.';
    if (isRow()) card.scrollIntoView({ behavior: instant || reduceMotion ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
    var delay = instant || reduceMotion ? 0 : 520;
    var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    var mine = current;
    window.setTimeout(function () {
      if (current !== mine) return;
      showResult(st);
      ready.then(function () {
        window.requestAnimationFrame(function () {
          result.scrollIntoView({ behavior: instant || reduceMotion ? 'auto' : 'smooth', block: 'start' });
        });
      });
    }, delay);
  }

  function showResult(st) {
    resultCard.style.setProperty('--accent', st.accent);
    document.getElementById('result-state').textContent = st.name;
    document.getElementById('result-mood').textContent = st.mood;
    var lines = document.getElementById('result-fortune').querySelectorAll('span');
    lines[0].textContent = current.fortune[0];
    lines[1].textContent = current.fortune[1];
    document.getElementById('result-model').textContent = st.model;
    document.getElementById('result-ask').textContent = st.ask;
    document.getElementById('result-door').textContent = st.door;
    shareNote.textContent = '';
    result.hidden = false;
    if (location.hash.replace('#', '') !== current.key) history.replaceState(null, '', '#' + current.key);
  }

  function reset() {
    current = null;
    result.hidden = true;
    hint.textContent = HINT;
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    buildDeck();
    deck.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    if (cards[0] && !deck.matches(':hover')) cards[0].focus({ preventScroll: true });
  }

  /* ---------- share ---------- */
  function shareUrl() { return location.origin + location.pathname + '#' + current.key; }
  function shareText() {
    var st = STATES[current.key];
    return 'The Brain-State Oracle says I am ' + st.name.toUpperCase() + ' today. ' + st.model + ' mode. ' + st.ask + ' Which brain are you running on?';
  }
  function note(msg) { shareNote.textContent = msg; }

  function legacyCopy(text) {
    return new Promise(function (res, rej) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-1000px';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      ok ? res() : rej(new Error('copy blocked'));
    });
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }

  document.getElementById('share-btn').addEventListener('click', function () {
    if (!current) return;
    var data = { title: 'The Brain-State Oracle', text: shareText(), url: shareUrl() };
    if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
      navigator.share(data).then(function () { note('Shared. Go be chaotic somewhere else now.'); })
        .catch(function (err) { if (err && err.name !== 'AbortError') fallbackCopy(); });
    } else {
      fallbackCopy();
    }
    function fallbackCopy() {
      copyText(shareText() + ' ' + shareUrl()).then(function () { note('No share sheet here, so it is on your clipboard. Paste it anywhere.'); })
        .catch(function () { note('Could not copy. Grab the link from the address bar.'); });
    }
  });

  document.getElementById('copy-btn').addEventListener('click', function () {
    if (!current) return;
    copyText(shareUrl()).then(function () { note('Link copied. It opens straight to your result.'); })
      .catch(function () { note('Could not copy. Grab the link from the address bar.'); });
  });

  document.getElementById('save-btn').addEventListener('click', function () {
    if (!current) return;
    var key = current.key, fortune = current.fortune;
    note('Drawing your card...');
    renderShareImage(STATES[key], fortune).then(function (blob) {
      var a = document.createElement('a');
      var url = URL.createObjectURL(blob);
      a.href = url; a.download = 'brain-state-oracle-' + key + '.png';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      note('Saved. Post it. Tag Inspired Spitfire.');
    }).catch(function () { note('Image save failed in this browser. Screenshot works too.'); });
  });

  document.getElementById('again-btn').addEventListener('click', reset);

  /* ---------- share image (1080 x 1080) ---------- */
  function loadFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load('400 150px Gugi'),
      document.fonts.load('800 30px "Archivo"'),
      document.fonts.load('600 40px "Archivo"'),
      document.fonts.load('400 40px "Permanent Marker"')
    ]).catch(function () {});
  }

  function wrapLines(ctx, text, maxWidth) {
    var words = text.split(' '), lines = [], line = '';
    words.forEach(function (w) {
      var test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else { line = test; }
    });
    if (line) lines.push(line);
    return lines;
  }

  function splat(ctx, cx, cy, r, color, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
    var dots = [[0, 0, r], [-1.3, -0.7, r * .2], [1.35, -1, r * .15], [-.8, 1.4, r * .12], [1.5, 1.1, r * .1], [-1.7, .3, r * .06]];
    dots.forEach(function (d) { ctx.beginPath(); ctx.arc(cx + d[0] * r * .6, cy + d[1] * r * .6, d[2], 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();
  }

  function renderShareImage(st, fortune) {
    return loadFonts().then(function () {
      var W = 1080, H = 1080, ctx = canvas.getContext('2d');
      var DISPLAY = 'Gugi, "Arial Black", Impact, sans-serif';
      function cut(text, size, x, y, color, maxW) {   /* Gugi + stroke, fitted to maxW */
        ctx.font = '400 ' + size + 'px ' + DISPLAY;
        if (maxW) { var w = ctx.measureText(text).width; if (w > maxW) { size = Math.floor(size * maxW / w); ctx.font = '400 ' + size + 'px ' + DISPLAY; } }
        ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.056; ctx.strokeStyle = color; ctx.fillStyle = color;
        ctx.strokeText(text, x, y); ctx.fillText(text, x, y);
        return size;
      }
      var SANS = 'Archivo, system-ui, sans-serif';
      var MARKER = '"Permanent Marker", cursive';
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = PALETTE.ink; ctx.fillRect(0, 0, W, H);
      splat(ctx, 930, 150, 170, st.splat, .85);
      splat(ctx, 120, 980, 130, PALETTE.aqua, .35);

      /* sticker card */
      var cx = 90, cy = 150, cw = 900, ch = 780;
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-1.2 * Math.PI / 180); ctx.translate(-W / 2, -H / 2);
      ctx.fillStyle = st.accent; ctx.fillRect(cx + 14, cy + 14, cw, ch);
      ctx.fillStyle = PALETTE.card; ctx.fillRect(cx, cy, cw, ch);
      ctx.lineWidth = 4; ctx.strokeStyle = PALETTE.paper; ctx.strokeRect(cx, cy, cw, ch);

      var x = cx + 56, y = cy + 90;
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = PALETTE.faint; ctx.font = '800 22px ' + SANS;
      ctx.fillText(st.kicker || 'T H E   O R A C L E   S A Y S   Y O U   A R E', x, y);

      y += 140;
      cut(st.name.toUpperCase(), st.nameSize || 150, x - 4, y, st.accent, cw - 112);

      y += 44;
      ctx.fillStyle = PALETTE.body; ctx.font = '800 24px ' + SANS;
      ctx.fillText(st.mood.toUpperCase().split('').join(String.fromCharCode(8202)), x, y);

      y += 70;
      ctx.font = '600 38px ' + SANS;
      var maxW = cw - 112, lines = [];
      wrapLines(ctx, fortune[0], maxW).forEach(function (l) { lines.push([l, PALETTE.paper]); });
      wrapLines(ctx, fortune[1], maxW).forEach(function (l) { lines.push([l, PALETTE.muted]); });
      lines.forEach(function (l) { ctx.fillStyle = l[1]; ctx.fillText(l[0], x, y); y += 50; });

      /* route */
      var ry = cy + ch - 150;
      ctx.strokeStyle = PALETTE.rule; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, ry - 60); ctx.lineTo(cx + cw - 56, ry - 60); ctx.stroke();
      ctx.fillStyle = PALETTE.aqua; ctx.font = '800 20px ' + SANS;
      ctx.fillText('Y O U R   C L A U D E   T O D A Y', x, ry - 10);
      ctx.fillText('H O W   Y O U   A S K', x + 440, ry - 10);
      cut(st.model.toUpperCase(), 56, x, ry + 56, PALETTE.paper, 400);
      cut(st.ask.toUpperCase(), 56, x + 440, ry + 56, PALETTE.paper, 340);
      ctx.restore();

      /* sticker */
      ctx.save(); ctx.translate(820, 158); ctx.rotate(7 * Math.PI / 180);
      ctx.font = '400 30px ' + MARKER;
      var sw = ctx.measureText('AI the ADHD Way\u2122').width + 44;
      ctx.fillStyle = PALETTE.aqua; ctx.fillRect(-sw / 2, -30, sw, 60);
      ctx.fillStyle = PALETTE.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('AI the ADHD Way\u2122', 0, 2);
      ctx.restore();

      /* footer */
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = PALETTE.faint; ctx.font = '800 22px ' + SANS;
      ctx.fillText('I N S P I R E D S P I T F I R E . C O M / O R A C L E', 90, 1010);
      ctx.textAlign = 'right'; ctx.fillStyle = PALETTE.femme;
      ctx.fillText('S H E   R E B E L S', 990, 1010);
      ctx.textAlign = 'left';

      return new Promise(function (res, rej) {
        canvas.toBlob(function (b) { b ? res(b) : rej(new Error('toBlob failed')); }, 'image/png');
      });
    });
  }
  window.oracleRender = function (key) { var st = key === 'og' ? OG : STATES[key]; return renderShareImage(st, st.fortunes[0]); };

  /* ---------- hash deep link ---------- */
  function openFromHash() {
    var key = keyFromHash();
    if (key === 'invalid') { history.replaceState(null, '', location.pathname + location.search); return false; }
    if (!key) return false;
    var i = assignment.indexOf(key);
    if (i < 0) return false;
    reveal(i, true);
    return true;
  }

  window.addEventListener('hashchange', function () {
    var key = keyFromHash();
    if (key === 'invalid') {
      history.replaceState(null, '', current ? '#' + current.key : location.pathname + location.search);
      return;
    }
    if (!key) { if (current) reset(); return; }
    if (current && current.key === key) return;
    result.hidden = true; buildDeck(); openFromHash();
  });

  buildDeck();
  openFromHash();
})();
