/* Inspired Spitfire — Brain-State Tarot page logic */
(function () {
  'use strict';
  var DECK = window.TAROT_DECK, ART = window.TAROT_ART;
  var cards = DECK.cards, SUITS = DECK.suits;
  var STATE_BY_ACCENT = { pink: 'feral', ice: 'froggy', purple: 'foggy', blue: 'fried', feral: 'feral', froggy: 'froggy', foggy: 'foggy', fried: 'fried' };
  var TEXT_COLOR = { feral: '#f0ee3c', froggy: '#85ced1', foggy: '#a9b0b6', fried: '#d97757' };

  var grid = document.getElementById('grid'), spread = document.getElementById('spread'), hint = document.getElementById('draw-hint');
  var dlg = document.getElementById('card-dialog'), dlgArt = document.getElementById('dlg-art'), note = document.getElementById('share-note');
  var canvas = document.getElementById('export-canvas');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var names = 'brand';
  var current = null;       /* card open in the dialog */
  var filter = 'all';

  /* ---------- naming ---------- */
  function readNames() {
    var q = new URLSearchParams(location.search).get('names');
    if (q === 'trad' || q === 'brand') return q;
    try { var s = localStorage.getItem('tarot-names'); if (s === 'trad' || s === 'brand') return s; } catch (e) {}
    return 'brand';
  }
  function setNames(n, fromUser) {
    names = n;
    document.querySelectorAll('.toggle-btn').forEach(function (b) {
      var on = b.dataset.names === n; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on));
    });
    try { localStorage.setItem('tarot-names', n); } catch (e) {}
    if (fromUser) {
      var u = new URL(location.href); u.searchParams.set('names', n); history.replaceState(null, '', u.pathname + u.search + u.hash);
    }
    renderGrid(true); rerenderSpread();
    if (current && dlg.open) { fillDialog(current); syncHash(); }
  }
  function cardName(c) { return names === 'trad' ? c.trad : c.brand; }
  function cardSlug(c) { return names === 'trad' ? c.slugTrad : c.slugBrand; }
  function findBySlug(slug) {
    slug = (slug || '').toLowerCase();
    for (var i = 0; i < cards.length; i++) if (cards[i].slugBrand === slug || cards[i].slugTrad === slug) return cards[i];
    return null;
  }
  function stateOf(c) { return c.suit || STATE_BY_ACCENT[c.accent] || 'feral'; }
  function accentHex(c) { return ART.colors[c.accent]; }

  /* ---------- grid ---------- */
  var tiles = {}, observer = null, tilesRendered = {};
  function tileSVG(c) { return ART.svg(c, { names: names, id: 't-' + c.id }); }
  function renderGrid(force) {
    if (!grid.children.length) {
      var frag = document.createDocumentFragment();
      cards.forEach(function (c, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'tile'; b.dataset.id = c.id; b.dataset.suit = c.suit || 'major';
        b.style.setProperty('--accent', accentHex(c));
        b.style.setProperty('--tilt', ((i % 5) - 2) * 0.6 + 'deg');
        b.setAttribute('aria-label', cardName(c));
        b.innerHTML = '<span class="ph" aria-hidden="true">' + c.numeral + '</span>';
        b.addEventListener('click', function () { openCard(c, true); });
        tiles[c.id] = b; frag.appendChild(b);
      });
      grid.appendChild(frag);
      if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) { if (e.isIntersecting) { paintTile(e.target); observer.unobserve(e.target); } });
        }, { rootMargin: '400px' });
        cards.forEach(function (c) { observer.observe(tiles[c.id]); });
      } else { cards.forEach(function (c) { paintTile(tiles[c.id]); }); }
    } else if (force) {
      cards.forEach(function (c) { var t = tiles[c.id]; t.setAttribute('aria-label', cardName(c)); if (tilesRendered[c.id]) t.innerHTML = tileSVG(c); });
    }
    applyFilter();
  }
  function paintTile(t) { var c = byId(t.dataset.id); t.innerHTML = tileSVG(c); tilesRendered[c.id] = true; }
  function byId(id) { for (var i = 0; i < cards.length; i++) if (cards[i].id === id) return cards[i]; return null; }
  function applyFilter() {
    cards.forEach(function (c) {
      var t = tiles[c.id], show = filter === 'all' || t.dataset.suit === filter;
      t.hidden = !show;
    });
  }
  document.querySelectorAll('.chip').forEach(function (b) {
    b.addEventListener('click', function () {
      filter = b.dataset.suit;
      document.querySelectorAll('.chip').forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
      applyFilter();
    });
  });
  document.querySelectorAll('.toggle-btn').forEach(function (b) { b.addEventListener('click', function () { setNames(b.dataset.names, true); }); });

  /* ---------- draw ---------- */
  var drawn = [];   /* [{card, el, revealed}] */
  function shuffle(list) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function draw(n) {
    spread.innerHTML = ''; drawn = [];
    var picks = shuffle(cards).slice(0, n), labels = n === 3 ? ['Yesterday', 'Today', 'Tomorrow'] : ['Today'];
    hint.textContent = n === 3 ? 'Tap each card to flip it.' : 'Tap the card to flip it.';
    picks.forEach(function (c, i) {
      var slot = document.createElement('div'); slot.className = 'slot';
      slot.innerHTML = '<span class="label slot-label">' + labels[i] + '</span>';
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'tcard';
      btn.style.setProperty('--accent', accentHex(c));
      btn.setAttribute('aria-label', labels[i] + ' card, face down. Flip it.');
      btn.innerHTML = '<div class="face back">' + ART.back({ id: 'b-' + i }) + '</div><div class="face front" aria-hidden="true">' + ART.svg(c, { names: names, id: 's-' + i }) + '</div>';
      var name = document.createElement('span'); name.className = 'slot-name';
      var open = document.createElement('button'); open.type = 'button'; open.className = 'slot-open'; open.textContent = 'Read it'; open.hidden = true;
      var entry = { card: c, el: btn, name: name, open: open, revealed: false, idx: i };
      btn.addEventListener('click', function () {
        if (entry.revealed) { openCard(c, true); return; }
        entry.revealed = true; btn.classList.add('flipped');
        btn.setAttribute('aria-label', labels[i] + ' card: ' + cardName(c) + '. Read it.');
        btn.querySelector('.face.front').removeAttribute('aria-hidden');
        name.textContent = cardName(c); open.hidden = false;
        if (drawn.every(function (d) { return d.revealed; })) hint.textContent = 'Tap a card again to read it.';
      });
      open.addEventListener('click', function () { openCard(c, true); });
      slot.appendChild(btn); slot.appendChild(name); slot.appendChild(open);
      spread.appendChild(slot); drawn.push(entry);
    });
    spread.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  }
  function rerenderSpread() {
    drawn.forEach(function (d) {
      d.el.querySelector('.face.front').innerHTML = ART.svg(d.card, { names: names, id: 's-' + d.idx });
      if (d.revealed) { d.name.textContent = cardName(d.card); }
    });
  }
  document.getElementById('draw-one').addEventListener('click', function () { draw(1); });
  document.getElementById('draw-three').addEventListener('click', function () { draw(3); });

  /* ---------- dialog ---------- */
  function fillDialog(c) {
    var st = stateOf(c), suit = SUITS[st];
    dlg.querySelector('.dlg-inner').style.setProperty('--accent', accentHex(c));
    dlg.querySelector('.dlg-inner').style.setProperty('--accent-text', TEXT_COLOR[st]);
    dlgArt.innerHTML = ART.svg(c, { names: names, id: 'd-' + c.id });
    document.getElementById('dlg-kicker').textContent = names === 'trad' ? c.kickerTrad : c.kickerBrand;
    document.getElementById('dlg-name').textContent = cardName(c);
    document.getElementById('dlg-alt').textContent = (names === 'trad' ? 'Brain name: ' + c.brand : 'Traditional: ' + c.trad);
    document.getElementById('dlg-line').textContent = c.line;
    document.getElementById('dlg-move').textContent = c.move;
    document.getElementById('dlg-model').textContent = suit.model;
    document.getElementById('dlg-ask').textContent = suit.ask;
    note.textContent = '';
  }
  var opener = null;
  function openCard(c, push) {
    current = c; fillDialog(c);
    opener = document.activeElement && document.activeElement !== document.body ? document.activeElement : (tiles[c.id] || null);
    if (!dlg.open) dlg.showModal();
    syncHash();
  }
  function syncHash() {
    if (!current) return;
    var want = '#' + cardSlug(current);
    if (location.hash !== want) history.replaceState(null, '', location.pathname + location.search + want);
  }
  function clearHash() { if (location.hash) history.replaceState(null, '', location.pathname + location.search); }
  function closeCard() {
    current = null; clearHash();
    if (dlg.open) dlg.close();
  }
  document.getElementById('dlg-switch').addEventListener('click', function () { setNames(names === 'trad' ? 'brand' : 'trad', true); });
  dlg.addEventListener('close', function () {
    if (dlg.open) return;           /* a late close event after a new card was opened */
    current = null; clearHash();
    var target = opener && document.contains(opener) ? opener : null;
    if (target && target.closest && target.closest('.card-dialog')) target = null;
    if (target) target.focus({ preventScroll: false });
    opener = null;
  });
  document.getElementById('dlg-close').addEventListener('click', closeCard);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeCard(); });

  /* ---------- share ---------- */
  function shareUrl() { return location.origin + location.pathname + '?names=' + names + '#' + cardSlug(current); }
  function shareText() { return 'The Brain-State Tarot pulled ' + cardName(current) + ' for me. "' + current.line + '" Which card is your brain?'; }
  function say(m) { note.textContent = m; }
  function legacyCopy(text) {
    return new Promise(function (res, rej) {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-1000px';
      document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta); ok ? res() : rej(new Error('copy blocked'));
    });
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    return legacyCopy(text);
  }
  document.getElementById('share-btn').addEventListener('click', function () {
    if (!current) return;
    var data = { title: 'The Brain-State Tarot', text: shareText(), url: shareUrl() };
    function fallback() { copyText(shareText() + ' ' + shareUrl()).then(function () { say('No share sheet here, so it is on your clipboard.'); }).catch(function () { say('Could not copy. Grab the link from the address bar.'); }); }
    if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
      navigator.share(data).then(function () { say('Shared. Go be chaotic somewhere else now.'); }).catch(function (err) { if (err && err.name !== 'AbortError') fallback(); });
    } else fallback();
  });
  document.getElementById('copy-btn').addEventListener('click', function () {
    if (!current) return;
    copyText(shareUrl()).then(function () { say('Link copied. It opens straight to this card.'); }).catch(function () { say('Could not copy. Grab the link from the address bar.'); });
  });
  document.getElementById('save-btn').addEventListener('click', function () {
    if (!current) return;
    var c = current, n = names;
    say('Drawing your card...');
    exportPNG(c, n).then(function (blob) {
      var a = document.createElement('a'), url = URL.createObjectURL(blob);
      a.href = url; a.download = 'brain-state-tarot-' + (n === 'trad' ? c.slugTrad : c.slugBrand) + '.png';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      say('Saved. Post it. Tag Inspired Spitfire.');
    }).catch(function () { say('Image save failed in this browser. Screenshot works too.'); });
  });

  function loadFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load('400 100px Gugi'),
      document.fonts.load('800 20px "Archivo"')
    ]).catch(function () {});
  }
  function exportPNG(c, n) {
    return loadFonts().then(function () {
      return new Promise(function (res, rej) {
        var svgText = ART.svg(c, { names: n, noText: true, id: 'x-' + c.id });
        var blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' }), url = URL.createObjectURL(blob), img = new Image();
        img.onload = function () {
          var ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, ART.W, ART.H); ctx.drawImage(img, 0, 0, ART.W, ART.H);
          ART.drawText(ctx, c, n, 1);
          URL.revokeObjectURL(url);
          canvas.toBlob(function (b) { b ? res(b) : rej(new Error('toBlob failed')); }, 'image/png');
        };
        img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('svg load failed')); };
        img.src = url;
      });
    });
  }
  window.tarotExport = exportPNG;   /* used by the print export script */

  /* ---------- deep link ---------- */
  function openFromHash() {
    var slug = location.hash.replace('#', '');
    if (!slug) return false;
    var c = findBySlug(slug);
    if (!c) { history.replaceState(null, '', location.pathname + location.search); return false; }
    openCard(c, false); return true;
  }
  window.addEventListener('hashchange', function () {
    var slug = location.hash.replace('#', '');
    if (!slug) { closeCard(); return; }
    var c = findBySlug(slug);
    if (!c) { history.replaceState(null, '', current ? location.pathname + location.search + '#' + cardSlug(current) : location.pathname + location.search); return; }
    if (current && current.id === c.id) return;
    openCard(c, false);
  });

  setNames(readNames(), false);
  openFromHash();
})();
