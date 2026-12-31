(function () {
  function init() {
    var items = document.querySelectorAll(".has-tip");
    if (!items.length) return;

    var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var tip = document.createElement("div");
    var label = document.createElement("span");
    tip.className = "pf-tip";
    tip.setAttribute("role", "tooltip");
    tip.appendChild(label);
    document.body.appendChild(tip);

    var x = 0, y = 0, toX = 0, toY = 0, last = 0, frame = 0, timer = 0;

    function draw() {
      tip.style.transform = "translate(" + x + "px," + y + "px)";
    }

    
    function step(now) {
      var k = 1 - Math.exp(-Math.max(0, now - last) / 60);  
      last = now;
      x += (toX - x) * k;
      y += (toY - y) * k;
      if (Math.abs(toX - x) + Math.abs(toY - y) < .5) { x = toX; y = toY; frame = 0; }
      else frame = requestAnimationFrame(step);
      draw();
    }

    function place(px, py, jump) {
      var gap = 14, edge = 8;
      var w = tip.offsetWidth, h = tip.offsetHeight;
      var vw = document.documentElement.clientWidth;
      var left = px + gap, top = py + gap;

      if (left + w > vw - edge) left = px - w - gap;
      if (top + h > innerHeight - edge) top = py - h - gap;

      toX = Math.max(edge, Math.min(left, vw - w - edge));
      toY = Math.max(edge, Math.min(top, innerHeight - h - edge));

      if (jump || calm) { x = toX; y = toY; draw(); }
      else if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
    }

    function show(el, px, py) {
      clearTimeout(timer);
      var visible = tip.classList.contains("is-on");
      var changed = label.textContent !== el.dataset.tip;

      if (el.dataset.color) tip.style.setProperty("--tip-ring", el.dataset.color);
      else tip.style.removeProperty("--tip-ring");
      label.textContent = el.dataset.tip;
      if (visible && changed && !calm && label.animate) {
        label.animate([{ opacity: 0 }, { opacity: 1 }], 220);
      }

      place(px, py, !visible);
      tip.classList.add("is-on");
    }

    
    function hide() {
      clearTimeout(timer);
      timer = setTimeout(function () { tip.classList.remove("is-on"); }, 180);
    }

    items.forEach(function (el) {
      el.addEventListener("pointerenter", function (e) {
        if (e.pointerType === "mouse") show(el, e.clientX, e.clientY);
      });
      el.addEventListener("pointermove", function (e) {
        if (e.pointerType === "mouse") place(e.clientX, e.clientY);
      });
      el.addEventListener("pointerleave", hide);
      el.addEventListener("focus", function () {
        var r = el.getBoundingClientRect();
        show(el, r.right, r.top);
      });
      el.addEventListener("blur", hide);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();


(function () {
  var GLYPHS = '.:-=+*#%@01/\\|<>'.split('');
  var DURATION = 700, BAND = 3, TRAIL = 4, TICK = 55;

  function setup(el, trigger) {
    var node = Array.prototype.find.call(el.childNodes, function (n) {
      return n.nodeType === 3 && n.textContent.trim();
    });
    if (!node) return;

    var text = node.textContent.trim();
    var wrap = document.createElement('span');
    wrap.className = 'pf-scramble';
    var sr = document.createElement('span');
    sr.className = 'pf-sr';
    sr.textContent = text;
    var vis = document.createElement('span');
    vis.setAttribute('aria-hidden', 'true');

    var chars = [], orig = [];
    text.split(/(\s+)/).forEach(function (part) {
      if (!part) return;
      if (/^\s+$/.test(part)) { vis.appendChild(document.createTextNode(' ')); return; }
      var word = document.createElement('span');
      word.className = 'pf-word';
      part.split('').forEach(function (c) {
        var s = document.createElement('span');
        s.className = 'pf-sc';
        s.textContent = c;
        word.appendChild(s);
        chars.push(s);
        orig.push(c);
      });
      vis.appendChild(word);
    });
    wrap.appendChild(sr);
    wrap.appendChild(vis);
    var raw = node.textContent;
    if (/^\s/.test(raw)) el.insertBefore(document.createTextNode(' '), node);
    if (/\s$/.test(raw)) el.insertBefore(document.createTextNode(' '), node.nextSibling);
    el.replaceChild(wrap, node);

    var raf = 0;
    var hovering = false;

    function setChar(i, value, glyph) {
      var c = chars[i];
      if (c.textContent !== value) c.textContent = value;
      c.classList.toggle('is-glyph', glyph);
    }

    function run() {
      cancelAnimationFrame(raf); 

      var widths = chars.map(function (s) { return s.getBoundingClientRect().width; });
      wrap.classList.add('is-scrambling');
      chars.forEach(function (s, i) { s.style.width = widths[i] + 'px'; });

      var n = chars.length;
      var travel = n + BAND + TRAIL + 1;
      var seed = orig.map(function () { return Math.random(); });
      var jitter = orig.map(function () { return (Math.random() - 0.5) * 1.5; });
      var start = performance.now(), last = 0;

      function pick() { return GLYPHS[(Math.random() * GLYPHS.length) | 0]; }

      function frame(now) {
        var t = Math.min((now - start) / DURATION, 1);
        var head = (t * (2 - t)) * travel;
        var tick = now - last > TICK;
        if (tick) last = now;

        for (var i = 0; i < n; i++) {
          var d = head - i - jitter[i];
          if (d < 0) setChar(i, orig[i], false);
          else if (d < BAND) {
            if (tick || !chars[i].classList.contains('is-glyph')) setChar(i, pick(), true);
          } else if (d < BAND + TRAIL) {
            var p = (d - BAND) / TRAIL;
            if (seed[i] < p) setChar(i, orig[i], false);
            else if (tick) setChar(i, pick(), true);
          } else setChar(i, orig[i], false);
          chars[i].classList.toggle('is-lit', hovering && d >= 0);
        }

        if (t < 1) raf = requestAnimationFrame(frame);
        else {
          chars.forEach(function (s, i) {
            setChar(i, orig[i], false);
            s.style.width = '';
            s.classList.toggle('is-lit', hovering);
          });
          wrap.classList.remove('is-scrambling');
        }
      }
      raf = requestAnimationFrame(frame)
    }

    function on() { hovering = true; run(); }
    function off() {
      hovering = false;
      chars.forEach(function (s) { s.classList.remove('is-lit'); });
    }

    trigger.addEventListener('mouseenter', on);
    trigger.addEventListener('mouseleave', off);
    trigger.addEventListener('focus', function () {
      if (trigger.matches(':focus-visible')) on();
    });
    trigger.addEventListener('blur', off);
  }

  function init() {
    document.querySelectorAll('.pf-btn').forEach(function (b) { setup(b, b); });
    document.querySelectorAll('.pf-copy').forEach(function (b) { setup(b, b); });
    document.querySelectorAll('.pf-more summary h3').forEach(function (h) {
      setup(h, h.closest('summary'));
    });
    document.querySelectorAll('.pf-title').forEach(function (t) {
      setup(t, t.closest('.pf-link') || t);
    });
    document.querySelectorAll('.has-tip').forEach(function (el) {
      var holder = [el].concat(Array.from(el.querySelectorAll('*'))).find(function (node) {
        return Array.from(node.childNodes).some(function (c) {
          return c.nodeType === 3 && c.textContent.trim();
        });
      });
      if (holder) setup(holder, el);
    });

    
    var LINKS = '.content a, #panel-wrapper a, footer a, #breadcrumb a';
    var SKIP = '.pf-btn, .pf-link, .img-link, .popup, .anchor';
    document.querySelectorAll(LINKS).forEach(function (a) {
      if (!a.matches(SKIP)) setup(a, a);
    });

    
    document.querySelectorAll('#sidebar .nav-link > span, #sidebar .nav-sub-link > span').forEach(function (s) {
      setup(s, s.closest('a'));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();


(function () {
  var NEIGHBORS = {
    q:'wa', w:'qes', e:'wrd', r:'etf', t:'ryg', y:'tuh', u:'yij', i:'uok', o:'ipl', p:'ol',
    a:'qsz', s:'awdx', d:'sefc', f:'drgv', g:'fthb', h:'gyjn', j:'hukm', k:'jilm', l:'kop',
    z:'asx', x:'zsdc', c:'xdfv', v:'cfgb', b:'vghn', n:'bhjm', m:'njk'
  };
  var TYPE_MIN = 55, TYPE_MAX = 130; 
  var ERASE = 35;    
  var HOLD = 1800;   
  var GAP = 400;  
  var TYPO = 0.07;

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function rand(a, b) { return a + Math.random() * (b - a); }

  function setup(el) {
    var phrases = (el.dataset.phrases || '').split('|')
      .map(function (p) { return p.trim(); }).filter(Boolean);
    if (!phrases.length) return;

    var sr = document.createElement('span');
    sr.className = 'pf-sr';
    sr.textContent = phrases.join(', ');
    var text = document.createElement('span');
    text.setAttribute('aria-hidden', 'true');
    var cursor = document.createElement('span');
    cursor.className = 'pf-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    el.textContent = '';
    el.appendChild(sr);
    el.appendChild(text);
    el.appendChild(cursor);

    
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      text.textContent = phrases[0];
      return;
    }

    function render(s) { text.textContent = s; }

    var run = 0, i = 0, stopped = false;

    
    function sleep(ms) {
      var mine = run;
      return new Promise(function (r) { setTimeout(function () { if (mine === run) r(); }, ms); });
    }

    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'pf-typer-toggle';
    el.insertBefore(toggle, text);

    function update() {
      var label = stopped ? 'Start typing' : 'Stop typing';
      toggle.title = label;
      toggle.setAttribute('aria-label', label);
      toggle.innerHTML = '<i class="fas fa-' + (stopped ? 'play' : 'pause') + '" aria-hidden="true"></i>';
      el.classList.toggle('is-stopped', stopped);
    }

    toggle.addEventListener('click', function () {
      stopped = !stopped; 
      run++;                  
      el.classList.remove('is-typing');
      if (stopped) render(phrases[i]);  
      else loop(true);
      update();
    });
    update();

    async function typeOut(phrase) {
      el.classList.add('is-typing');
      var out = '';
      for (var i = 0; i < phrase.length; i++) {
        var ch = phrase[i];
        var near = NEIGHBORS[ch.toLowerCase()];
        if (near && Math.random() < TYPO) {
          var wrong = near[(Math.random() * near.length) | 0];
          if (ch !== ch.toLowerCase()) wrong = wrong.toUpperCase();
          out += wrong; render(out);
          
          var extra = (i + 1 < phrase.length && Math.random() < 0.4) ? 1 : 0;
          if (extra) { await sleep(rand(TYPE_MIN, TYPE_MAX)); out += phrase[i + 1]; render(out); }
          await sleep(rand(250, 450)); // "oh no"
          for (var b = 0; b < 1 + extra; b++) {
            out = out.slice(0, -1); render(out);
            await sleep(ERASE * 2);
          }
          await sleep(120);
        }
        out += ch; render(out);
        await sleep(rand(TYPE_MIN, TYPE_MAX));
      }
      el.classList.remove('is-typing');
    }

    async function eraseAll() {
      el.classList.add('is-typing');
      var s = text.textContent;
      while (s.length) {
        s = s.slice(0, -1); render(s);
        await sleep(ERASE);
      }
      el.classList.remove('is-typing');
    }

      async function loop(resumed) {
      while (true) {
        if (!resumed) {
          await typeOut(phrases[i]);
          await sleep(HOLD);
        }
        resumed = false;
        await eraseAll();
        await sleep(GAP);
        i = (i + 1) % phrases.length;
      }
    }
    loop();
  }

  function init() { document.querySelectorAll('.pf-typer').forEach(setup); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();



(function () {
  var TICK = 100; 
  var GLYPHS = '.:-=+*#%@01/\\|<>'.split('');
  var SHIVER_MS = 900, BAND = 2, SAY_MS = 2700, HOLD = SAY_MS - SHIVER_MS;
  var LINES = ['I need shell texturing', 'Planning my revenge on Schrödinger', '"I hate mondays"'];

  var BODY = [
    ' ／l、',
    '=({l}､ {r} ７',
    '  >  <⸜⸌   ',
    '  | ､  ヽ､',
    '  ししf_¨)'
  ];
  var EYES_OPEN = ['ﾟ', '｡'];
  var EYES_SHUT = ['¯', '_'];

  var TAIL = [
    ['  ', '\uE000⟆ ', '丿 '],
    ['  ', '\uE000ʃ ', '丿 '],
    ['  ', '\uE000| ', '丿 '],
    ['  ', '\uE000ʅ ', '丿 '],
    ['  ', '\uE000⟅ ', '丿 ']
  ];
  var TAIL_ORDER = [0, 0, 1, 1, 2, 3, 3, 4, 4, 3, 3, 2, 1, 1, 0, 0];

  function isWide(ch) {
    var n = ch.codePointAt(0);
    return (n >= 0x1100 && n <= 0x115f) || (n >= 0x2e80 && n <= 0xa4cf) ||
           (n >= 0xac00 && n <= 0xd7a3) || (n >= 0xf900 && n <= 0xfaff) ||
           (n >= 0xfe30 && n <= 0xfe6f) || (n >= 0xff00 && n <= 0xff60) ||
           (n >= 0xffe0 && n <= 0xffe6);
  }
  function esc(ch) {
    return ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch;
  }
  function toHtml(text) {
    return Array.from(text).map(function (ch) {
      if (ch === '\uE000') return '<span class="nudge"></span>';
      if (ch.charCodeAt(0) < 128) return esc(ch);
      return '<span class="w' + (isWide(ch) ? 2 : 1) + '">' + ch + '</span>';
    }).join('');
  }
  
  function scrambleRow(line) {
    return Array.from(line).map(function (ch) {
      if (ch === ' ' || ch === '\uE000') return toHtml(ch);
      var g = GLYPHS[(Math.random() * GLYPHS.length) | 0];
      return '<span class="w' + (isWide(ch) ? 2 : 1) + '">' + esc(g) + '</span>';
    }).join('');
  }

  function draw(eyes, tailIdx) {
    var tail = TAIL[tailIdx];
    return BODY.map(function (row, i) {
      row = row.replace('{l}', eyes[0]).replace('{r}', eyes[1]);
      return i >= 2 ? row + tail[i - 2] : row;
    }).join('\n');
  }


  function init() {
    var pre = document.createElement('pre');
    pre.className = 'pf-cat';
    pre.setAttribute('aria-hidden', 'true');
    document.body.appendChild(pre);

    var bubble = document.createElement('div');
    bubble.className = 'pf-cat-say';
    bubble.setAttribute('role', 'status');
    document.body.appendChild(bubble);

    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var step = 0, blink = 0, nextBlink = 12, hover = false;
    var eyes = EYES_OPEN, tailIdx = 0;
    var fx = null, fxTimer = 0, fxId = 0; 

    function paint() {
      var head = fx ? fx.head : -1;
      var html = draw(eyes, tailIdx).split('\n').map(function (line, i) {
        if (!fx || i >= head) return toHtml(line);
        var inner = i >= head - BAND ? scrambleRow(line) : toHtml(line);
        return '<em class="lit">' + inner + '</em>';
      }).join('\n');
      pre.innerHTML = html;
      pre.classList.toggle('is-fx', !!fx);
    }

    function shiver() {
      clearInterval(fxTimer);
      var id = ++fxId, t0 = performance.now();
      fx = { head: 0 };
      fxTimer = setInterval(function () {
        var t = Math.min((performance.now() - t0) / SHIVER_MS, 1);
        fx.head = t * (BODY.length + BAND);
        if (t >= 1) {
          clearInterval(fxTimer);
          fx.head = Infinity; 
          setTimeout(function () { if (id === fxId) { fx = null; paint(); } }, HOLD);
        }
        paint();
      }, 50);
    }

    var sayTimer = 0;
    function say() {
      var next = 0;
      try { next = Number(sessionStorage.getItem('pf-cat-line')) || 0; } catch (e) {}
      bubble.textContent = LINES[next % LINES.length];
      try { sessionStorage.setItem('pf-cat-line', (next + 1) % LINES.length); } catch (e) {}

      var r = pre.getBoundingClientRect();
      bubble.style.right = Math.max(8, innerWidth - r.right) + 'px';
      bubble.style.bottom = (innerHeight - r.top + 10) + 'px';
      bubble.classList.add('is-on');
      clearTimeout(sayTimer);
      sayTimer = setTimeout(function () { bubble.classList.remove('is-on'); }, SAY_MS);
    }

    function hasSelection() {
      var s = window.getSelection();
      return s && !s.isCollapsed && pre.contains(s.anchorNode);
    }

    pre.addEventListener('mouseenter', function () { hover = true; });
    pre.addEventListener('mouseleave', function () { hover = false; });
    pre.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return; 
      e.preventDefault();
      say();
      if (!reduced) shiver();
    });

    paint();
    if (reduced) return;

    setInterval(function () {
      if (hasSelection()) return;
      step++;
      eyes = EYES_OPEN;
      if (blink > 0) { eyes = EYES_SHUT; blink--; }
      else if (--nextBlink <= 0) { blink = 1; nextBlink = 10 + Math.floor(Math.random() * 15); }
      tailIdx = TAIL_ORDER[Math.floor(step / 2) % TAIL_ORDER.length];
      paint();
    }, TICK);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  if (typeof module !== 'undefined') module.exports = { draw: draw, toHtml: toHtml, isWide: isWide };
})();



(function () {
  function init() {
    document.querySelectorAll('.pf-carousel').forEach(function (box) {
      var list = (box.dataset.videos || '').split('|').filter(Boolean);
      if (list.length < 2) return;
      var video = box.querySelector('video');
      var i = 0;

      var bar = document.createElement('div');
      bar.className = 'pf-dots';
      var dots = list.map(function (src, n) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'pf-dot';
        dot.setAttribute('aria-label', 'Video ' + (n + 1) + ' of ' + list.length);
        dot.addEventListener('click', function () { show(n); });
        bar.appendChild(dot);
        return dot;
      });
      box.appendChild(bar);

      function mark() {
        dots.forEach(function (dot, n) {
          dot.classList.toggle('is-on', n === i);
          dot.setAttribute('aria-current', n === i ? 'true' : 'false');
        });
      }

      function show(n) {
        n = (n + list.length) % list.length;
        if (n === i) return;
        i = n;
        video.removeAttribute('poster');
        video.muted = true;
        video.src = list[i];
        video.load();
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
        video.addEventListener('canplay', function onReady() {
          video.removeEventListener('canplay', onReady);
          if (video.paused) video.play().catch(function () {});
        });
        mark();
      }

      box.querySelector('.pf-prev').addEventListener('click', function () { show(i - 1); });
      box.querySelector('.pf-next').addEventListener('click', function () { show(i + 1); });
      mark();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();



(function () {
  function tryPlay(v) {
    v.muted = true; 
    v.defaultMuted = true;
    v.playsInline = true;
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }

  function setup(v) {
    if (v.dataset.apReady) return;
    v.dataset.apReady = '1';

    var visible = true;

    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;

    
    ['loadedmetadata', 'loadeddata', 'canplay', 'canplaythrough'].forEach(function (ev) {
      v.addEventListener(ev, function () {
        if (v.paused && visible) tryPlay(v);
      });
    });

    
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) tryPlay(v); else v.pause();
      }, { threshold: 0.1 }).observe(v);
    } else {
      tryPlay(v);
    }

    tryPlay(v);
  }

  function init() {
    var vids = document.querySelectorAll('video[autoplay], .pf-carousel video, .pf-post-video');
    vids.forEach(setup);
  }

  
  function resume() {
    document.querySelectorAll('video[data-ap-ready]').forEach(function (v) {
      var r = v.getBoundingClientRect();
      if (v.paused && r.bottom > 0 && r.top < innerHeight) tryPlay(v);
    });
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) resume();
  });
  window.addEventListener('pageshow', resume);

  
  ['pointerdown', 'touchstart', 'keydown', 'scroll'].forEach(function (ev) {
    window.addEventListener(ev, resume, { once: true, passive: true });
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('load', init); 
})();


document.addEventListener('click', function (e) {
  var btn = e.target.closest('.pf-copy, #sidebar a[aria-label="email"]');
  if (!btn) return;
  e.preventDefault();  

  var email = btn.dataset.copy || 'einar.lundqvist@gmail.com';

  navigator.clipboard.writeText(email).then(function () {
    var note = document.createElement('div');
    note.className = 'pf-tip is-on';
    note.setAttribute('role', 'status');
    note.textContent = 'Copied!';
    document.body.appendChild(note);

    var r = btn.getBoundingClientRect();
    note.style.transform = 'translate(' + r.left + 'px,' + (r.top - note.offsetHeight - 6) + 'px)';

    setTimeout(function () { note.remove(); }, 1500);
  });
});


(function () {
  function init() {
    var footer = document.querySelector('footer');
    var sections = [
      document.getElementById('access-contact'),
      document.getElementById('access-socials')
    ].filter(Boolean);
    if (!footer || !sections.length) return;

    var box = document.createElement('div');
    box.className = 'pf-foot-contact';

    
    var marks = sections.map(function (s) {
      var mark = document.createComment(s.id);
      s.parentNode.insertBefore(mark, s);
      return mark;
    });

    var narrow = window.matchMedia('(max-width: 1199.98px)');

    function update() {
      if (narrow.matches) {
        sections.forEach(function (s) { box.appendChild(s); });
        footer.prepend(box);
      } else {
        sections.forEach(function (s, i) {
          marks[i].parentNode.insertBefore(s, marks[i].nextSibling);
        });
        box.remove();
      }
    }

    narrow.addEventListener('change', update);
    update();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();



(function () {
  var TOP = 90;   
  var INSET = 28;   
  var SIZE = 38;    

  function init() {
    var wrap = document.querySelector('.pf-cv-get');
    var frame = document.querySelector('.pf-cv-frame');
    if (!wrap || !frame) return;
    var btn = wrap.querySelector('.pf-btn');
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    var floating = false, queued = false, anim = null;
    var landed = false; 
    var ro = null;
    btn.setAttribute('aria-label', 'Take one to go');

    function place() {
      var r = frame.getBoundingClientRect();
      btn.style.left = (r.right - SIZE - INSET) + 'px';
      btn.style.top = Math.max(TOP, r.top + INSET) + 'px';
    }

    function swap(toFloat, animate) {
      var from = btn.getBoundingClientRect();
      if (anim) anim.cancel();
      if (toFloat) {
        wrap.style.height = btn.offsetHeight + 'px';  
        wrap.style.width = btn.offsetWidth + 'px';   
      }
      floating = toFloat;
      if (!floating) landed = true;                         
      wrap.classList.toggle('is-floating', floating);
      if (floating) place();
      else btn.style.left = btn.style.top = '';

      if (!animate || reduced.matches || !btn.animate) return;
      var to = btn.getBoundingClientRect();
      var x = (from.left - to.left) + 'px', y = (from.top - to.top) + 'px';
      anim = btn.animate(floating
        ? [{ translate: x + ' ' + y }, { translate: '0px ' + y, offset: .6 }, { translate: '0px 0px' }]  
        : [{ translate: x + ' ' + y }, { translate: x + ' 0px', offset: .4 }, { translate: '0px 0px' }],  
        { duration: 650, easing: 'ease-in-out' });
    }

    function update(animate) {
      queued = false;
      if (landed) { 
        window.removeEventListener('scroll', queue);
        window.removeEventListener('resize', queue);
        if (ro) ro.disconnect();
        return;
      }
      var height = floating ? wrap.offsetHeight : btn.offsetHeight;
      var shouldFloat = wrap.getBoundingClientRect().top + height > window.innerHeight - 16;
      if (shouldFloat !== floating) swap(shouldFloat, animate);
      else if (floating) place();
    }

    function queue() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { update(true); });
    }

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    if (window.ResizeObserver) {
      ro = new ResizeObserver(queue);
      ro.observe(document.body);
    }
    update(false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();


(function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var REACH = 120;
  var ZONE = { top: 30, right: 150, bottom: 100, left: 150 }; 
  var PULL = 0.1;  
  var MAX = 10;   

  var state = new WeakMap();
  var px = -9999, py = -9999, frame = 0;

  function clamp(v) { return Math.max(-MAX, Math.min(MAX, v)); }

  function tick() {
    var moving = false;

    document.querySelectorAll('.pf-btn').forEach(function (btn) {

      var s = state.get(btn) || { x: 0, y: 0, vx: 0, vy: 0 };
      var r = btn.getBoundingClientRect();
      if (!r.width) return;

      var dx = px - (r.left + r.width / 2 - s.x);
      var dy = py - (r.top + r.height / 2 - s.y);
      var wrap = btn.closest('.pf-cv-wrap');
      var near;

      if (wrap && !wrap.classList.contains('pf-cv-get')) {
        near = (dx > -r.width / 2 - ZONE.left &&
                dx <  r.width / 2 + ZONE.right &&
                dy > -r.height / 2 - ZONE.top &&
                dy <  r.height / 2 + ZONE.bottom) ||
               wrap.matches(':hover'); 
      } else {
        near = Math.hypot(
          Math.max(Math.abs(dx) - r.width / 2, 0),
          Math.max(Math.abs(dy) - r.height / 2, 0)
        ) < REACH;
      }

      var tx = near ? clamp(dx * PULL) : 0;
      var ty = near ? clamp(dy * PULL) : 0;

      const siffness = 0.2;
      const dampning = 0.65;
      
      s.vx = (s.vx + (tx - s.x) * siffness) * dampning;
      s.vy = (s.vy + (ty - s.y) * siffness) * dampning;
      s.x += s.vx;
      s.y += s.vy;

      if (Math.abs(tx - s.x) + Math.abs(ty - s.y) + Math.abs(s.vx) + Math.abs(s.vy) > 0.05) {
        moving = true;
      } else {
        s.x = tx;
        s.y = ty;
      }

      state.set(btn, s);
      btn.style.translate = s.x + 'px ' + s.y + 'px';
      if (wrap) {
        wrap.style.setProperty('--cx', s.x + 'px');
        wrap.style.setProperty('--cy', s.y + 'px');
      }
      btn.style.setProperty('--mx', s.x * 0.35 + 'px');
      btn.style.setProperty('--my', s.y * 0.35 + 'px');
    });

    frame = moving ? requestAnimationFrame(tick) : 0;
  }

  function wake() { if (!frame) frame = requestAnimationFrame(tick); }

  document.addEventListener('pointermove', function (e) {
    px = e.clientX;
    py = e.clientY;
    wake();
  }, { passive: true });

  document.documentElement.addEventListener('pointerleave', function () {
    px = py = -9999;
    wake();
  });

  addEventListener('scroll', wake, { passive: true });
})();


(function () {
  function init() {
    document.querySelectorAll('.pf-btn').forEach(function (btn) {

      var home = btn.closest('.pf-cv-wrap');
      if (!home) {
        home = document.createElement('span');
        btn.before(home);
        home.appendChild(btn);
      }
      home.classList.add('pf-home');

      new ResizeObserver(function () {
        if (home.classList.contains('is-floating')) return;
        home.style.minWidth = Math.max(btn.offsetWidth, parseFloat(home.style.minWidth) || 0) + 'px';
        home.style.minHeight = Math.max(btn.offsetHeight, parseFloat(home.style.minHeight) || 0) + 'px';
      }).observe(btn);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();