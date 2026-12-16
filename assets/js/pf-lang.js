/* Language choice: Svenska = the text already in the site files, English = the translations below.
   Must be loaded BEFORE portfolio.js, so the text is swapped before the hover effects split it up.
   Testing: ?lang=ask shows the popup again, ?lang=en / ?lang=sv forces a language. */
(function () {
  var KEY = 'pf-lang';

  /* Left: the Swedish text exactly as it appears on the site. Right: English.
     If you edit a Swedish text, update its left side too, or it will stay Swedish. */

  /* paragraphs and headings (the right side may contain HTML) */
  var TEXT = {
    'Jag är en Technical Artist med fokus på shaders. Jag Studerar Procedural Art på The Game Assembly (TGA) i Stockholm och har en bakgrund i spelprogrammering. Jag söker en praktikplats i höst (2027) där jag kan vidareutvecklas inom tech art och få nya kunskaper inom shaders, rendering och video game graphics!':
      'I’m a Technical Artist focused on shaders. I study Procedural Art at The Game Assembly (TGA) in Stockholm and have a background in game programming. <strong>I’m looking for an internship in autumn 2027</strong> where I can keep growing in tech art and learn more about shaders, rendering and video game graphics!',
    'Utbildning': 'Education',
    'LBS Norra – Spelprogrammering': 'LBS Norra – Game Programming',
    'Gymnasieutbildning · Solna, Stockholm': 'Upper secondary school · Solna, Stockholm',
    'Spelprogrammering, spelutveckling och produktutveckling med Game-Jams i grupp ~8 personer.':
      'Game programming, game development and product development, including game jams in teams of about 8.',
    'The Game Assembly – Procedural art': 'The Game Assembly – Procedural Art',
    'Yrkeshögskola · Stora Essingen, Stockholm': 'Higher vocational education · Stora Essingen, Stockholm',
    'Arbetar med spelprojekt som utvecklas under flera månader ~18 personer, fyra timmar om dagen.':
      'Four hours a day on game projects developed over several months in teams of about 18.',
    'Individuellt arbete inom procedural/tech art, resterande fyra timmarna av skoldagen.':
      'The other four hours of the school day go to individual procedural and tech art work.',
    'Planerad praktikperiod September 2027 – April 2028.':
      '<strong>Planned internship period: September 2027 – April 2028.</strong>',
    'Softwares:': 'Software:',
    'Enligt överenskommelsen mellan spelbranschen och The Game Assemblys praktikprogram får varken student eller företag ha kontakt med varandra angående praktik före 15 april 2027. Eventuella praktikerbjudanden kan ges tidigast den 27 april.':
      'As per the agreement between the <strong>Game Industry</strong> and <strong>The Game Assembly\'s</strong> internship program, neither student nor company may be in contact with one another regarding internships before 15/04/2027. <span class="pf-neon">Any internship offers can be made on April 27th, at the earliest.</span>',
    'Fokus på shaders och realtidsgrafik': 'Focused on shaders and real-time graphics',
      'Söker praktik hösten 2027': 'Looking for an internship, autumn 2027',
    'Realtidsgrafik, shaders och pipeline-tools': 'Real-time graphics, shaders and pipeline tools',
  };

  /* software tooltips */
  var TIPS = {
    'Procedurell modellering, HDAs, VEX, VATs, simuleringar och export till spelmotor.':
      'Procedural modelling, HDAs, VEX, VATs, simulations and export to game engines.',
    'Modellering, UV-wrapping, retopologi, baking, Geometry Nodes och Python addons.':
      'Modelling, UV unwrapping, retopology, baking, Geometry Nodes and Python add-ons.',
    'tiling PBR-material, VFX texturer, Mesh textur bakning.':
      'Tiling PBR materials, VFX textures and mesh texture baking.',
    'PBR-texturering, baking, smart materials.':
      'PBR texturing, baking and smart materials.',
    'Material graph shaders, Blueprints, Niagara, PCG, Houdini Engine HDAs & VATs.':
      'Material graph shaders, Blueprints, Niagara, PCG, Houdini Engine HDAs and VATs.',
    'Spelprogrammering C#, Shader Graph, HLSL, lighting och custom editor tools.':
      'C# game programming, Shader Graph, HLSL, lighting and custom editor tools.',
    'Moodboards, brainstorming, pipeline-blockouts, planering och retrospectives i team.':
      'Moodboards, brainstorming, pipeline blockouts, planning and team retrospectives.',
    'Versionshantering i grupprojekt, fillåsning och konflikthantering.':
      'Version control in team projects, file locking and conflict resolution.',
    'Sprintplanering, agilt arbete, estimering och tids -hantering.':
      'Sprint planning, agile workflows, estimation and time management.',
    'Versionshantering, branches, pull requests, merge-konflikter.':
      'Version control, branches, pull requests and merge conflicts.'
  };

  /* messages created by scripts */
  var MESSAGES = {
    'Kopierad!': 'Copied!',
    'CV:t kunde inte visas. Ladda ner det istället.': 'The CV couldn’t be displayed. Download it instead.'
  };

  function save(lang) { try { localStorage.setItem(KEY, lang); } catch (e) {} }
  function load() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }

  var param = new URLSearchParams(location.search).get('lang');
  if (param === 'ask') {
    try { localStorage.removeItem(KEY); } catch (e) {}
    history.replaceState(null, '', location.pathname + location.hash);   // so the reload after choosing doesn't ask again
  }
  if (param === 'sv' || param === 'en') save(param);
  var lang = (param === 'sv' || param === 'en') ? param : load();

  window.pfT = function (s) { return lang === 'en' && MESSAGES[s] ? MESSAGES[s] : s; };

  function clean(s) { return (s || '').replace(/\s+/g, ' ').trim(); }

  function translate() {
    document.documentElement.lang = 'en';
      document.querySelectorAll('.content p, .content h2, .content h3, .content .pf-meta, #sidebar .pf-side-tag').forEach(function (el) {
      var target = el.querySelector(':scope > .me-2') || el;   // keeps the theme's heading anchor link
      var key = clean(target.textContent);
      if (Object.prototype.hasOwnProperty.call(TEXT, key)) target.innerHTML = TEXT[key];
    });
    document.querySelectorAll('[data-tip]').forEach(function (el) {
      var key = clean(el.dataset.tip);
      if (TIPS[key]) el.dataset.tip = TIPS[key];
    });
  }

  function change(to) {
    save(to);
    if (load() !== to) { location.search = '?lang=' + to; return; }   // storage is blocked
    history.replaceState(null, '', location.pathname + location.hash);   // an old ?lang= must not override
    location.reload();
  }

  /* flag button, first in the bottom row of the sidebar. Shows the current language; click to swap */
  var FLAGS = {
    sv: '<svg viewBox="0 0 16 10" preserveAspectRatio="none" width="20" height="13" aria-hidden="true">' +
          '<path fill="#006aa7" d="M0 0h16v10H0z"/><path fill="#fecc00" d="M5 0h2v4h9v2H7v4H5V6H0V4h5z"/></svg>',
    en: '<svg viewBox="0 0 60 30" preserveAspectRatio="none" width="20" height="13" aria-hidden="true">' +
          '<path fill="#012169" d="M0 0h60v30H0z"/>' +
          '<path stroke="#fff" stroke-width="6" d="M0 0l60 30M60 0L0 30"/>' +
          '<path stroke="#c8102e" stroke-width="2" d="M0 0l60 30M60 0L0 30"/>' +
          '<path stroke="#fff" stroke-width="10" d="M30 0v30M0 15h60"/>' +
          '<path stroke="#c8102e" stroke-width="6" d="M30 0v30M0 15h60"/></svg>'
  };

  function addFlag() {
    var link = document.querySelector('#sidebar .pf-flag');
    if (!link) return;
    var other = lang === 'en' ? 'sv' : 'en';
    var label = lang === 'en' ? 'Byt till svenska' : 'Switch to English';
    link.href = '?lang=' + other;
    link.title = label;
    link.setAttribute('aria-label', label);
    link.lang = other;
    link.addEventListener('click', function (e) {
      e.preventDefault();
      change(other);
    });
  }

  
  function dismiss(box, done) {
    if (!box.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      box.remove();
      done();
      return;
    }
    box.style.pointerEvents = 'none';   // no double clicks mid-flight
    box.classList.add('is-leaving');

    var flag = document.querySelector('#sidebar .pf-flag');
    var b = box.getBoundingClientRect();
    var f = flag && flag.getBoundingClientRect();
    var visible = f && f.width && f.right > 0 && f.left < innerWidth && f.bottom > 0 && f.top < innerHeight;

    // distance from the box's center to the flag's center
    var x = visible ? f.left + f.width / 2 - (b.left + b.width / 2) : 0;
    var y = visible ? f.top + f.height / 2 - (b.top + b.height / 2) : 12;
    var end = visible ? f.width / b.width : .96;
    var lift = visible ? 120 : 0;

    var frames = [];
    for (var i = 0; i <= 60; i++) {
      var t = i / 60;
      var e = t * t * t * (t * (t * 6 - 15) + 10);   // very soft start and landing
      var px = 2 * (1 - e) * e * (x * .5) + e * e * x;
      var py = 2 * (1 - e) * e * (y * .5 - lift) + e * e * y;
      var swell = 1 + .06 * Math.sin(Math.PI * Math.min(t / .35, 1));
      frames.push({
        offset: t,
        translate: px + 'px ' + py + 'px',
        scale: Math.pow(end, e) * swell,
        rotate: (visible ? -8 * Math.sin(Math.PI * e) : 0) + 'deg',
        opacity: visible ? Math.min(1, (1 - t) / .12) : 1 - t
      });
    }

      box.animate(frames, { duration: 1000, fill: 'forwards' }).onfinish = function () {
      box.remove();
      if (!visible) { done(); return; }
      flag.animate([{ scale: 1 }, { scale: 1.15 }, { scale: 1 }],
        { duration: 300, easing: 'ease-in-out' }).onfinish = done;
    };
  }

  function ask() {
    var box = document.createElement('dialog');
    box.className = 'pf-lang';
    box.setAttribute('aria-labelledby', 'pf-lang-title');
    box.lang = 'en';
    box.innerHTML =
      '<p id="pf-lang-title" class="pf-lang-title">Choose language</p>' +
      '<div class="pf-lang-options">' +
        '<a class="pf-btn" href="?lang=sv" data-lang="sv" lang="sv">' + FLAGS.sv + 'Svenska</a>' +
        '<a class="pf-btn" href="?lang=en" data-lang="en">' + FLAGS.en + 'English</a>' +
      '</div>';

    box.addEventListener('click', function (e) {
      var choice = e.target.closest('[data-lang]');
      if (!choice) return;
      e.preventDefault();
      var picked = choice.dataset.lang;
      dismiss(box, function () {
        if (picked === 'sv') save(picked);
        else change(picked);
      });
    });

    document.body.appendChild(box);
    box.open = true;   // shows it in the corner without blocking the page or taking focus
  }

  /* loaded with "defer", so the page is already parsed here */
  addFlag();
  if (lang === 'en') translate();
  else if (lang !== 'sv') ask();
})();