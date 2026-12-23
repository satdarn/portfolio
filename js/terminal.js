/* ==========================================================================
   satdarn portfolio — terminal shell, commands, man pages, demo windows
   ========================================================================== */
(function () {
  'use strict';

  var DATA = window.PF_DATA;
  var PROFILE = DATA.profile;
  var PROJECTS = DATA.projects;
  var DEMOS = DATA.demos;
  var ARCHIVE = DATA.archive;
  var RESUME = DATA.resume;

  var PROJECT_MAP = {};
  PROJECTS.forEach(function (p) { PROJECT_MAP[p.id] = p; });

  var ALIASES = {
    dir: 'ls', projects: 'ls',
    man: 'open', cat: 'open', cd: 'open',
    run: 'demo',
    cls: 'clear', whoami: 'about', email: 'contact',
    github: 'contact', cv: 'resume', experience: 'resume', quit: 'exit', logout: 'exit',
    'just-lang': 'just'
  };

  var PROJECT_ALIASES = {
    'just-lang': 'just', justlang: 'just',
    'bootstrap-lang': 'bootstrap', bootstrapzig: 'bootstrap',
    'java': 'javaml', 'regex-engine': 'regex',
    'alpha': 'duel', 'fps': 'duel', 'alfio-fps': 'duel',
    'korn-os': 'korn', 'mini': 'minilang', 'mini-lang': 'minilang',
    'py-net': 'pynetworklib', 'pynet': 'pynetworklib', 'networklib': 'pynetworklib',
    'tracker': 'intern', 'internship': 'intern', 'internship-tracker': 'intern',
    'internship-tracker-and-resume-tailoring-service': 'intern', 'scraper': 'intern',
    'resume-tailor': 'intern', 'resume-tool': 'intern',
    'feeding': 'feedingsandiego', 'feeding-san-diego': 'feedingsandiego', 'fsd': 'feedingsandiego',
    'week': 'planner', 'weekplanner': 'planner', 'week-planner': 'planner',
    'waypoint-api': 'waypoint',
    'draft': 'fantasy', 'fantasy-draft': 'fantasy', 'fantasy-draft-bot': 'fantasy',
    'arena': 'arenads', 'arena-ds': 'arenads', 'arena_ds': 'arenads',
    'jvm': 'myjvm', 'jvm-in-zig': 'myjvm', 'native-java': 'myjvm', 'native_java': 'myjvm',
    'mp3': 'mp3player', 'mp3-player': 'mp3player', 'mp3_player': 'mp3player', 'pi-mp3': 'mp3player',
    'hyprlm': 'hypr', 'hypr-lm': 'hypr', 'language-model': 'hypr'
  };

  var DEMO_ALIASES = {
    'ego-emu': 'ego', 'emu': 'ego', 'ego-cpu': 'ego',
    'sort': 'vis', 'sorting': 'vis', 'visualizer': 'vis',
    'tokenizer': 'glyph', 'bpe-trainer': 'bpe', 'regex-engine': 'regex',
    'tracker': 'intern', 'internship': 'intern', 'resume-tool': 'intern',
    'tailor': 'intern', 'jobs': 'intern'
  };

  var THEMES = ['macchiato', 'green', 'amber', 'dos'];

  /* figlet -f slant — hand-drawn ASCII, slightly scuffed on purpose */
  var BANNER = [
    '       ______  _____ __________  __  __   ____  ____  ____  _   ____________________   __',
    '      / / __ \\/ ___// ____/ __ \\/ / / /  / __ )/ __ \\/ __ \\/ | / / ___/_  __/ ____/ | / /',
    ' __  / / / / /\\__ \\/ __/ / /_/ / /_/ /  / __  / /_/ / / / /  |/ /\\__ \\ / / / /___/ /|/ /',
    '/ /_/ / /_/ /___/ / /___/ ____/ __  /  / /_/ / _, _/ /_/ / /|  /___/ // / / /___/ /|  /',
    '\\____/\\____//____/_____/_/   /_/ /_/  /_____/_/ |_|\\____/_/ |_//____//_/ /_____/_/ |_/'
  ].join('\n');

  var LOGO_S = [
    '  ▄██████████████▄ ',
    ' ██████████████████',
    ' █████▀      ▀█████',
    ' ██████▄           ',
    '  ▀██████████████▄ ',
    '     ▀▀▀▀▀█████████▄',
    ' █████▄       ▄█████',
    ' ██████████████████',
    '  ▀██████████████▀ '
  ].join('\n');

  var BOOT_LINES = [
    { html: '<span class="accent">JOSEPH BRONSTEN BIOS v1.0</span> — satdarn', delay: 110 },
    { html: '<span class="dim">CPU  :</span> low-level systems / compilers / game engines', delay: 110 },
    { html: '<span class="dim">MEM  :</span> 65536K OK', delay: 100 },
    { html: '<span class="dim">PROBE:</span> zig ....... ok &nbsp; gcc ....... ok &nbsp; raylib .... ok &nbsp; qemu ...... ok', delay: 130 },
    { html: '<span class="dim">MOUNT:</span> /home/satdarn ...................... done', delay: 120 },
    { html: 'Loading /boot/portfolio.sys ............... <span class="ok">done</span>', delay: 140 },
    { html: '&nbsp;', delay: 30 },
    { html: '<span class="dim skip-hint">press any key to skip</span>', delay: 0 }
  ];

  var state = {
    history: [],
    histIndex: 0,
    booted: false,
    booting: false,
    bootTimer: null,
    activeCleanup: null,
    currentView: null,
    theme: 'macchiato'
  };

  function $(id) { return document.getElementById(id); }

  var terminalEl, outputEl, bootEl, inputEl, typedEl, inputLine, winLayer, winEl, winTitle, winBody, winClose, themeBtn, clockEl;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* mini markdown: `code` spans inside otherwise-escaped text */
  function mdInline(s) {
    var parts = String(s).split('`');
    var out = '';
    for (var i = 0; i < parts.length; i++) {
      out += (i % 2 === 1) ? '<code>' + esc(parts[i]) + '</code>' : esc(parts[i]);
    }
    return out;
  }

  function line(html, cls) {
    var d = document.createElement('div');
    d.className = 'line' + (cls ? ' ' + cls : '');
    d.innerHTML = html;
    outputEl.appendChild(d);
    return d;
  }

  function block(html) {
    var wrap = document.createElement('div');
    wrap.innerHTML = html;
    var first = wrap.firstElementChild;
    if (first) outputEl.appendChild(first);
    return first;
  }

  function scrollBottom() {
    terminalEl.scrollTop = terminalEl.scrollHeight;
  }

  function echoCommand(raw) {
    line('<span class="ps1"><span class="ps-user">satdarn@portfolio</span><span class="ps-sep">:</span><span class="ps-path">~</span><span class="ps-sigil">$</span></span> <span class="cmd-text">' + esc(raw) + '</span>', 'cmdline');
  }

  function focusInput() {
    if (!winLayer.hidden) return;
    try { inputEl.focus({ preventScroll: true }); } catch (e) { inputEl.focus(); }
  }

  /* ---------- theme ---------- */
  function applyTheme(name, announce) {
    if (THEMES.indexOf(name) === -1) name = 'macchiato';
    state.theme = name;
    document.body.setAttribute('data-theme', name);
    themeBtn.textContent = '[theme: ' + name + ']';
    try { localStorage.setItem('pf_theme', name); } catch (e) {}
    var themeColors = { macchiato: '#24273a', green: '#040b06', amber: '#0c0702', dos: '#0000a8' };
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', themeColors[name] || '#24273a');
    if (announce) line('<span class="dim">theme →</span> <span class="accent">' + esc(name) + '</span> <span class="dim">(themes: ' + THEMES.join(', ') + ' — type</span> theme <span class="dim">to cycle)</span>');
  }

  /* ---------- resolvers ---------- */
  function resolveProject(key) {
    if (!key) return null;
    var k = key.toLowerCase().trim();
    if (PROJECT_MAP[k]) return PROJECT_MAP[k];
    if (PROJECT_ALIASES[k] && PROJECT_MAP[PROJECT_ALIASES[k]]) return PROJECT_MAP[PROJECT_ALIASES[k]];
    for (var i = 0; i < PROJECTS.length; i++) {
      if (PROJECTS[i].name.toLowerCase() === k) return PROJECTS[i];
    }
    var matches = PROJECTS.filter(function (p) { return p.id.indexOf(k) === 0; });
    if (matches.length === 1) return matches[0];
    return null;
  }

  function resolveDemo(key) {
    if (!key) return null;
    var k = key.toLowerCase().trim();
    if (DEMOS[k]) return k;
    if (DEMO_ALIASES[k] && DEMOS[DEMO_ALIASES[k]]) return DEMO_ALIASES[k];
    var p = resolveProject(k);
    if (p && p.demo && DEMOS[p.demo]) return p.demo;
    return null;
  }

  function projectButtons() {
    return PROJECTS.map(function (p) {
      return '<button class="link" data-cmd="open ' + p.id + '">' + esc(p.id) + '</button>';
    }).join(' <span class="dim">·</span> ');
  }

  /* ==========================================================================
     Terminal commands
     ========================================================================== */

  function cmdHelp() {
    line('<span class="accent">commands</span> <span class="dim">— click anything underlined, or type it</span>');
    var rows = [
      ['help', 'show this list'],
      ['ls [demos | -a]', 'list projects (or live demos / the archive)'],
      ['open <project>', 'open a project man page (aliases: man, cat, cd)'],
      ['demo <name>', 'run a live demo in the browser (alias: run)'],
      ['demos', 'list the live in-browser demos'],
      ['about', 'who is Joseph Bronsten? (alias: whoami)'],
      ['resume [print]', 'view / print / save the resume as PDF (aliases: cv, experience)'],
      ['neofetch', 'profile + system summary'],
      ['contact', 'email, GitHub and availability (alias: email / github)'],
      ['theme [macchiato|green|amber|dos]', 'change the color theme (default: macchiato)'],
      ['clear', 'clear the screen (Ctrl+L)'],
      ['banner', 'print the banner again']
    ];
    var html = '';
    rows.forEach(function (r) {
      html += '<div class="help-row"><span class="help-cmd">' + esc(r[0]) + '</span><span class="help-desc">' + esc(r[1]) + '</span></div>';
    });
    block('<div>' + html + '</div>');
    line('<span class="dim">also:</span> date <span class="dim">·</span> echo <span class="dim">·</span> history <span class="dim">·</span> pwd <span class="dim">·</span> uname <span class="dim">·</span> exit <span class="dim">·</span> sudo <span class="dim">·</span> Tab completes, ↑/↓ browse history</span>');
  }

  function lsRowHtml(p) {
    var star = p.featured ? '<span class="ls-star" title="featured">*</span>' : '';
    var actions = '<button class="linkbtn" data-cmd="open ' + p.id + '">man</button>';
    if (p.demo) actions += '<button class="linkbtn run" data-cmd="demo ' + p.id + '">&#9654; run</button>';
    return '<div class="ls-row">' +
      '<span class="ls-name">' + star + '<button class="link" data-cmd="open ' + p.id + '">' + esc(p.id) + '</button></span>' +
      '<span class="ls-desc"><span class="ls-cat">[' + esc(p.category) + ']</span>' + esc(p.short) + '</span>' +
      '<span class="ls-actions">' + actions + '</span></div>';
  }

  function cmdLs(args) {
    var a = (args && args[0] || '').toLowerCase();
    if (a === 'demos' || a === 'demo') { cmdDemos(); return; }
    if (a === '-a' || a === '-la' || a === '-al' || a === '--all' || a === 'archive' || a === '-l') { listArchive(); return; }
    if (a && a !== 'projects') {
      line('<span class="warn">ls:</span> ignoring unknown option "' + esc(args[0]) + '" <span class="dim">— options: demos, -a</span>');
    }
    var html = '<div class="ls-block">' +
      '<div class="ls-head"><span>project</span><span>description</span><span>actions</span></div>';
    PROJECTS.forEach(function (p) { html += lsRowHtml(p); });
    html += '</div>';
    block(html);
    var demoCount = Object.keys(DEMOS).length;
    var ghCount = PROJECTS.filter(function (p) { return !!p.github; }).length;
    line('<span class="dim">' + PROJECTS.length + ' projects · ' + demoCount + ' live demos · ' + ghCount + ' public GitHub links · </span><span class="accent">*</span><span class="dim"> featured</span>');
    line('<span class="dim">click a name to open its man page ·</span> <button class="link" data-cmd="ls -a">ls -a</button> <span class="dim">for older experiments &amp; archive</span>');
  }

  function listArchive() {
    line('<span class="accent">archive</span> <span class="dim">— older experiments &amp; other repos (~/projects + github.com/satdarn)</span>');
    var html = '<div class="archive-block">';
    ARCHIVE.forEach(function (it) {
      var link = it.github
        ? '<a class="archive-link" href="' + esc(it.github) + '" target="_blank" rel="noopener">github ↗</a>'
        : '<span class="dim archive-link">local</span>';
      html += '<div class="archive-row"><span class="archive-name">' + esc(it.name) + '</span>' +
        '<span class="archive-desc">' + esc(it.desc) + '</span>' + link + '</div>';
    });
    html += '</div>';
    block(html);
    line('<span class="dim">"local" repos live in ~/projects — source available on request.</span>');
  }

  function cmdOpen(args) {
    if (!args || !args.length) {
      line('<span class="warn">usage:</span> open &lt;project&gt; <span class="dim">— e.g.</span> open ego');
      line('<span class="dim">projects:</span> ' + projectButtons());
      return;
    }
    var key = args.join(' ').toLowerCase();
    if (key === 'about' || key === 'readme' || key === 'readme.md') { cmdAbout(); return; }
    if (key === 'contact') { cmdContact(); return; }
    var p = resolveProject(key);
    if (!p) {
      line('<span class="err">open: no such project "' + esc(key) + '"</span>');
      line('<span class="dim">try:</span> ' + projectButtons());
      return;
    }
    openProject(p.id);
  }

  function cmdDemos() {
    line('<span class="accent">live demos</span> <span class="dim">— run in your browser, no install needed</span>');
    var html = '<div class="demo-block">';
    Object.keys(DEMOS).forEach(function (id) {
      var d = DEMOS[id];
      html += '<div class="demo-row"><span class="demo-row-name">' + esc(d.title) + '</span>' +
        '<span class="demo-row-desc"><span class="dim">' + esc(d.subtitle) + '</span> — ' + esc(d.blurb) + '</span>' +
        '<span class="ls-actions"><button class="linkbtn run" data-cmd="demo ' + id + '">&#9654; run</button></span></div>';
    });
    html += '</div>';
    block(html);
    line('<span class="dim">run one with</span> demo &lt;name&gt; <span class="dim">— e.g.</span> <button class="link" data-cmd="demo ego">demo ego</button>');
  }

  function cmdDemo(args) {
    if (!args || !args.length) { cmdDemos(); return; }
    var id = resolveDemo(args[0]);
    if (!id) {
      var p = resolveProject(args.join(' '));
      if (p) {
        line('<span class="warn">demo:</span> ' + esc(p.id) + ' has no live browser demo <span class="dim">— open its man page instead:</span> <button class="link" data-cmd="open ' + p.id + '">open ' + esc(p.id) + '</button>');
      } else {
        line('<span class="err">demo: no such demo "' + esc(args[0]) + '"</span> <span class="dim">— available:</span> ' +
          Object.keys(DEMOS).map(function (k) { return '<button class="link" data-cmd="demo ' + k + '">' + esc(DEMOS[k].title) + '</button>'; }).join(' <span class="dim">·</span> '));
      }
      return;
    }
    openDemo(id);
  }

  function cmdAbout() {
    var tags = function (arr) {
      return arr.map(function (x) { return '<span class="tag">' + esc(x) + '</span>'; }).join('');
    };
    var html = '<div class="about-grid">' +
      '<span class="about-key">name</span><span class="bright"><b>' + esc(PROFILE.name) + '</b> <span class="dim">(aka ' + esc(PROFILE.handle) + ')</span></span>' +
      '<span class="about-key">role</span><span>' + esc(PROFILE.role) + '</span>' +
      '<span class="about-key">bio</span><span>' + esc(PROFILE.bio) + '</span>' +
      '<span class="about-key">school</span><span>' + esc(PROFILE.educationShort) + '</span>' +
      '<span class="about-key">experience</span><span>' + esc(PROFILE.experienceShort) + '</span>' +
      '<span class="about-key">status</span><span class="ok">' + esc(PROFILE.status) + '</span>' +
      '<span class="about-key">building</span><span>' + esc(PROFILE.currently) + '</span>' +
      '<span class="about-key">into</span><span>' + tags(PROFILE.interests) + '</span>' +
      '<span class="about-key">stack</span><span>' + tags(PROFILE.languages) + '</span>' +
      '<span class="about-key">resume</span><span><button class="link" data-cmd="resume">open / print resume</button> <span class="dim">— print-ready PDF view</span></span>' +
      '<span class="about-key">links</span><span><a href="mailto:' + esc(PROFILE.email) + '">' + esc(PROFILE.email) + '</a> <span class="dim">·</span> <a href="' + esc(PROFILE.github) + '" target="_blank" rel="noopener">github.com/satdarn</a></span>' +
      '</div>';
    block(html);
    line('<span class="dim">I like building things that make computers legible: ISAs, emulators, compilers, kernels, backend tools and the occasional game.</span>');
    line('<span class="dim">Hiring for Summer 2027?</span> <button class="link" data-cmd="resume">resume</button> <span class="dim">·</span> <button class="link" data-cmd="contact">contact</button> <span class="dim">· start with</span> <button class="link" data-cmd="open intern">open intern</button> <span class="dim">or</span> <button class="link" data-cmd="open ego">open ego</button><span class="dim">.</span>');
  }

  function cmdNeofetch() {
    var html = '<div class="nf"><pre class="nf-art">' + esc(LOGO_S) + '</pre><div class="nf-info">' +
      '<span class="nf-key">user</span><span class="nf-val">' + esc(PROFILE.handle) + '@portfolio</span>' +
      '<span class="nf-key">name</span><span class="nf-val">' + esc(PROFILE.name) + '</span>' +
      '<span class="nf-key">role</span><span class="nf-val">' + esc(PROFILE.role) + '</span>' +
      '<span class="nf-key">edu</span><span class="nf-val">' + esc(PROFILE.educationShort) + '</span>' +
      '<span class="nf-key">status</span><span class="nf-val ok">' + esc(PROFILE.status) + '</span>' +
      '<span class="nf-key">currently</span><span class="nf-val">' + esc(PROFILE.currently) + '</span>' +
      '<span class="nf-key">languages</span><span class="nf-val">' + esc(PROFILE.languages.join(', ')) + '</span>' +
      '<span class="nf-key">interests</span><span class="nf-val">' + esc(PROFILE.interests.join(', ')) + '</span>' +
      '<span class="nf-key">theme</span><span class="nf-val">' + esc(state.theme) + '</span>' +
      '<span class="nf-key">github</span><span class="nf-val"><a href="' + esc(PROFILE.github) + '" target="_blank" rel="noopener">github.com/satdarn</a></span>' +
      '<span class="nf-key">email</span><span class="nf-val"><a href="mailto:' + esc(PROFILE.email) + '">' + esc(PROFILE.email) + '</a></span>' +
      '<span class="nf-key">projects</span><span class="nf-val">' + PROJECTS.length + ' listed · ' + Object.keys(DEMOS).length + ' live demos</span>' +
      '</div></div>';
    block(html);
  }

  function cmdContact() {
    var html = '<div class="contact-grid">' +
      '<span class="contact-key">email</span>' +
      '<span class="contact-val"><a href="mailto:' + esc(PROFILE.email) + '">' + esc(PROFILE.email) + '</a></span>' +
      '<span class="contact-act"><button class="linkbtn" data-copy="' + esc(PROFILE.email) + '">copy email</button></span>' +
      '<span class="contact-key">github</span>' +
      '<span class="contact-val"><a href="' + esc(PROFILE.github) + '" target="_blank" rel="noopener">github.com/satdarn</a></span>' +
      '<span class="contact-act"></span>' +
      '<span class="contact-key">resume</span>' +
      '<span class="contact-val"><button class="link" data-cmd="resume">open / print resume</button></span>' +
      '<span class="contact-act"></span>' +
      '<span class="contact-key">status</span>' +
      '<span class="contact-val ok contact-wide">' + esc(PROFILE.status) + '</span>' +
      '</div>';
    block(html);
    var pub = PROJECTS.filter(function (p) { return !!p.github; }).map(function (p) { return p.name; });
    var local = PROJECTS.filter(function (p) { return !p.github; }).map(function (p) { return p.name; });
    line('<span class="dim">Public repos: ' + esc(pub.join(' · ')) + '.</span>');
    line('<span class="dim">Local-only projects (' + esc(local.join(', ')) + ') are available on request — source and demos.</span>');
    line('<span class="dim">Fastest way to reach me is email. Happy to walk through any project or do a live demo.</span>');
  }

  function cmdResume(args) {
    var wantPrint = args && args.length && (args[0] === 'print' || args[0] === '--print' || args[0] === '-p');
    openResume();
    if (wantPrint) {
      setTimeout(function () { try { window.print(); } catch (e) {} }, 80);
    }
  }

  function cmdTheme(args) {
    var name = (args && args[0] || '').toLowerCase();
    if (!name) {
      name = THEMES[(THEMES.indexOf(state.theme) + 1) % THEMES.length];
    }
    if (THEMES.indexOf(name) === -1) {
      line('<span class="err">theme: unknown theme "' + esc(args[0]) + '"</span> <span class="dim">— themes:</span> ' + THEMES.join(', '));
      return;
    }
    applyTheme(name, true);
  }

  function cmdClear() {
    outputEl.innerHTML = '';
  }

  function cmdBanner() {
    bannerBlock();
    line('<span class="dim">' + esc(PROFILE.name) + ' (' + esc(PROFILE.handle) + ') — ' + esc(PROFILE.role) + '</span>');
  }

  function cmdDate() {
    line(esc(new Date().toString()));
  }

  function cmdEcho(args) {
    line(esc(args.join(' ')));
  }

  function cmdHistory() {
    if (!state.history.length) { line('<span class="dim">(no history yet)</span>'); return; }
    state.history.forEach(function (h, i) {
      line('<span class="dim">' + String(i + 1).padStart(3, ' ') + '&nbsp;&nbsp;</span>' + esc(h));
    });
  }

  function cmdPwd() { line('/home/satdarn/portfolio'); }
  function cmdUname() { line('satdarnOS 1.0 "winter-break" x86_64 Portfolio GNU/Monospace'); }

  function cmdSudo(args) {
    line('<span class="err">[sudo] password for satdarn:</span>');
    line('satdarn is not in the sudoers file. This incident will be reported.');
    line('<span class="dim">(nice try — try</span> <button class="link" data-cmd="demo ego">demo ego</button> <span class="dim">instead)</span>');
  }

  function cmdExit() {
    line('<span class="dim">There is no exit from winter break. Closing this terminal won\'t stop the compilers.</span>');
    line('<span class="dim">Type</span> <button class="link" data-cmd="help">help</button> <span class="dim">or</span> <button class="link" data-cmd="ls">ls</button> <span class="dim">to keep going.</span>');
  }

  function cmdRm(args) {
    line('<span class="err">rm: cannot remove \'' + esc(args.join(' ') || '') + '\': Read-only file system</span> <span class="dim">(good thing, too)</span>');
  }

  var COMMANDS = {
    help: cmdHelp,
    ls: cmdLs,
    open: cmdOpen,
    demos: cmdDemos,
    demo: cmdDemo,
    about: cmdAbout,
    neofetch: cmdNeofetch,
    contact: cmdContact,
    resume: cmdResume,
    theme: cmdTheme,
    clear: cmdClear,
    banner: cmdBanner,
    date: cmdDate,
    echo: cmdEcho,
    history: cmdHistory,
    pwd: cmdPwd,
    uname: cmdUname,
    sudo: cmdSudo,
    exit: cmdExit,
    rm: cmdRm
  };

  /* ==========================================================================
     Shell execution / completion
     ========================================================================== */

  function execute(raw, opts) {
    raw = String(raw == null ? '' : raw).replace(/\r/g, '');
    opts = opts || {};
    echoCommand(raw);
    var trimmed = raw.trim();
    if (!trimmed) return;
    if (!opts.noHistory) {
      if (state.history[state.history.length - 1] !== trimmed) {
        state.history.push(trimmed);
        if (state.history.length > 200) state.history.shift();
      }
      state.histIndex = state.history.length;
    }
    var parts = trimmed.split(/\s+/);
    var cmd = parts[0].toLowerCase();
    var args = parts.slice(1);
    var canonical = ALIASES[cmd] || cmd;
    var handler = Object.prototype.hasOwnProperty.call(COMMANDS, canonical) ? COMMANDS[canonical] : null;
    if (!handler) {
      line('<span class="err">' + esc(cmd) + ': command not found</span> <span class="dim">— type</span> <button class="link" data-cmd="help">help</button> <span class="dim">for commands</span>');
    } else {
      try {
        handler(args, trimmed, opts);
      } catch (e) {
        line('<span class="err">shell: internal error: ' + esc(e && e.message || e) + '</span>');
        if (window.console && console.error) console.error(e);
      }
    }
  }

  function doComplete() {
    var val = inputEl.value;
    var endsWithSpace = /\s$/.test(val);
    var parts = val.trim().length ? val.trim().split(/\s+/) : [];
    var candidates = [];
    var base = '';
    var prefix = '';

    if (parts.length === 0 || (parts.length === 1 && !endsWithSpace)) {
      prefix = parts.length ? parts[0].toLowerCase() : '';
      candidates = Object.keys(COMMANDS).filter(function (c) { return c.indexOf(prefix) === 0; }).sort();
      base = '';
    } else {
      var cmd = (ALIASES[parts[0].toLowerCase()] || parts[0].toLowerCase());
      var argPrefix = endsWithSpace ? '' : parts[parts.length - 1].toLowerCase();
      prefix = argPrefix;
      base = endsWithSpace ? val.replace(/\s+$/, '') + ' ' : val.slice(0, val.length - parts[parts.length - 1].length);
      if (cmd === 'open') {
        candidates = ['about', 'contact'].concat(PROJECTS.map(function (p) { return p.id; })).filter(function (x) { return x.indexOf(argPrefix) === 0; });
      } else if (cmd === 'demo') {
        candidates = Object.keys(DEMOS).filter(function (x) { return x.indexOf(argPrefix) === 0; });
      } else if (cmd === 'theme') {
        candidates = THEMES.filter(function (x) { return x.indexOf(argPrefix) === 0; });
      } else if (cmd === 'ls') {
        candidates = ['demos', '-a'].filter(function (x) { return x.indexOf(argPrefix) === 0; });
      }
    }

    if (!candidates.length) return;
    if (candidates.length === 1) {
      inputEl.value = base + candidates[0] + ' ';
      syncInput();
    } else {
      // complete the longest common prefix if there is one
      var lcp = candidates[0];
      candidates.forEach(function (c) {
        while (lcp.length && c.indexOf(lcp) !== 0) lcp = lcp.slice(0, -1);
      });
      if (lcp.length > prefix.length) {
        inputEl.value = base + lcp;
        syncInput();
      }
      line('<span class="dim">' + candidates.map(function (c) { return esc(c); }).join('&nbsp;&nbsp;') + '</span>');
      scrollBottom();
    }
  }

  function syncInput() {
    typedEl.textContent = inputEl.value;
  }

  /* ==========================================================================
     Windows: man pages and demos
     ========================================================================== */

  function navigate(hash) {
    var cur = location.hash || '';
    if (cur === hash) {
      routeFromLocation();
      return;
    }
    try {
      history.pushState({ h: hash }, '', hash);
    } catch (e) {
      location.hash = hash;
    }
    routeFromLocation();
  }

  function cleanupActive() {
    if (state.activeCleanup) {
      try { state.activeCleanup(); } catch (e) { if (window.console && console.error) console.error(e); }
      state.activeCleanup = null;
    }
  }

  function setWindow(html, title, isDemo, isResume) {
    winTitle.textContent = title;
    winBody.innerHTML = html;
    winBody.scrollTop = 0;
    winEl.classList.toggle('is-demo', !!isDemo);
    winEl.classList.toggle('is-resume', !!isResume);
    document.body.classList.toggle('resume-open', !!isResume);
    winLayer.hidden = false;
    try { winEl.focus({ preventScroll: true }); } catch (e) { winEl.focus(); }
  }

  /* ---------- resume window ---------- */
  function renderResume() {
    var r = RESUME;
    var h = '<article class="resume-page">';

    h += '<div class="resume-actions">' +
      '<button type="button" class="btn primary" data-print="1">&#9096; print / save as PDF</button>' +
      '<button type="button" class="btn" data-copy-resume="1">copy plain text</button>' +
      '<button type="button" class="btn" data-close="1">&larr; close</button>' +
      '</div>';

    h += '<header class="resume-head">' +
      '<div class="resume-name">' + esc(PROFILE.name) + '</div>' +
      '<div class="resume-role">Computer Engineering @ UC San Diego <span class="sep">·</span> low-level systems, compilers &amp; backend software</div>' +
      '<div class="resume-contact">' +
      '<span>' + esc(PROFILE.location) + '</span><span class="sep">·</span>' +
      '<a href="mailto:' + esc(PROFILE.email) + '">' + esc(PROFILE.email) + '</a><span class="sep">·</span>' +
      '<a href="' + esc(PROFILE.github) + '" target="_blank" rel="noopener">github.com/satdarn</a>' +
      '</div>' +
      '<div class="resume-status"><span class="ok">●</span> ' + esc(PROFILE.status) + '</div>' +
      '</header>';

    h += '<section class="resume-section"><h3>SUMMARY</h3><p>' + mdInline(r.summary) + '</p></section>';

    h += '<section class="resume-section"><h3>EDUCATION</h3>';
    r.education.forEach(function (ed) {
      h += '<div class="resume-entry">' +
        '<div class="resume-entry-head"><span class="resume-entry-title">' + esc(ed.school) + '</span>' +
        (ed.dates ? '<span class="resume-entry-date">' + esc(ed.dates) + '</span>' : '') + '</div>' +
        '<div class="resume-entry-sub">' + esc(ed.degree) + '</div>' +
        (ed.details && ed.details.length ? '<ul class="resume-bullets">' + ed.details.map(function (d) { return '<li>' + mdInline(d) + '</li>'; }).join('') + '</ul>' : '') +
        '</div>';
    });
    h += '</section>';

    h += '<section class="resume-section"><h3>TECHNICAL SKILLS</h3><div class="resume-skills">';
    r.skills.forEach(function (s) {
      h += '<div class="resume-skill-row"><span class="resume-skill-group">' + esc(s.group) + '</span>' +
        '<span class="resume-skill-items">' + s.items.map(function (it) { return '<span class="tag">' + esc(it) + '</span>'; }).join('') + '</span></div>';
    });
    h += '</div></section>';

    h += '<section class="resume-section"><h3>PROJECTS</h3>';
    r.projects.forEach(function (p) {
      h += '<div class="resume-entry">' +
        '<div class="resume-entry-head"><span><span class="resume-entry-title">' + esc(p.name) + '</span>' +
        ' <span class="resume-entry-org">· ' + esc(p.stack) + '</span></span>' +
        (p.link ? '<a class="resume-link" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + esc(p.link.replace(/^https?:\/\//, '')) + ' ↗</a>' : '<span class="resume-entry-date">local repo</span>') +
        '</div><ul class="resume-bullets">' +
        p.bullets.map(function (b) { return '<li>' + mdInline(b) + '</li>'; }).join('') +
        '</ul></div>';
    });
    h += '</section>';

    h += '<section class="resume-section"><h3>EXPERIENCE &amp; LEADERSHIP</h3>';
    r.experience.forEach(function (x) {
      h += '<div class="resume-entry">' +
        '<div class="resume-entry-head"><span class="resume-entry-title">' + esc(x.role) + ' <span class="resume-entry-org">· ' + esc(x.org) + '</span></span>' +
        '<span class="resume-entry-date">' + esc(x.dates) + '</span></div>' +
        '<ul class="resume-bullets">' +
        x.bullets.map(function (b) { return '<li>' + mdInline(b) + '</li>'; }).join('') +
        '</ul></div>';
    });
    h += '</section>';

    if (r.additional) {
      h += '<section class="resume-section"><h3>ADDITIONAL</h3><p class="resume-note">' + esc(r.additional) + '</p></section>';
    }

    h += '<div class="resume-foot"><span>' + esc(PROFILE.name) + ' — resume</span><span>updated ' + esc(r.updated) + '</span><span>satdarn portfolio</span></div>';
    h += '</article>';
    return h;
  }

  function resumePlainText() {
    var r = RESUME;
    var L = [];
    L.push('JOSEPH BRONSTEN');
    L.push(PROFILE.location + ' · ' + PROFILE.email + ' · github.com/satdarn');
    L.push('Computer Engineering @ UC San Diego · low-level systems, compilers & backend software');
    L.push(PROFILE.status);
    L.push('');
    L.push('SUMMARY');
    L.push(r.summary);
    L.push('');
    L.push('EDUCATION');
    r.education.forEach(function (ed) {
      L.push(ed.school + (ed.dates ? ' — ' + ed.dates : ''));
      L.push(ed.degree);
      (ed.details || []).forEach(function (d) { L.push('- ' + d); });
      L.push('');
    });
    L.push('TECHNICAL SKILLS');
    r.skills.forEach(function (s) { L.push(s.group + ': ' + s.items.join(', ')); });
    L.push('');
    L.push('PROJECTS');
    r.projects.forEach(function (p) {
      L.push(p.name + ' · ' + p.stack + (p.link ? ' · ' + p.link : ''));
      p.bullets.forEach(function (b) { L.push('- ' + b); });
      L.push('');
    });
    L.push('EXPERIENCE & LEADERSHIP');
    r.experience.forEach(function (x) {
      L.push(x.role + ' — ' + x.org + ' — ' + x.dates);
      x.bullets.forEach(function (b) { L.push('- ' + b); });
      L.push('');
    });
    if (r.additional) { L.push('ADDITIONAL'); L.push(r.additional); L.push(''); }
    return L.join('\n');
  }

  function openResume(opts) {
    if (!opts || !opts.fromRoute) { navigate('#/resume'); return; }
    if (state.currentView && state.currentView.type === 'resume') return;
    cleanupActive();
    state.currentView = { type: 'resume', id: 'resume' };
    setWindow(renderResume(), 'resume — joseph bronsten', false, true);
  }

  function renderMan(p) {
    var upper = p.id.toUpperCase();
    var h = '<article class="manpage">';
    h += '<div class="man-head"><span>' + esc(upper) + '(1)</span><span>portfolio manual</span><span>' + esc(upper) + '(1)</span></div>';
    h += '<section><h3>NAME</h3><p><span class="man-id">' + esc(p.name.toLowerCase()) + '</span> — ' + esc(p.tagline) + '</p></section>';
    h += '<p class="man-syn"><span class="accent">' + esc(p.id) + '</span> <span class="sep">·</span> ' + esc(p.category) + ' <span class="sep">·</span> ' + esc(p.year) + ' <span class="sep">·</span> ' + esc(p.status) + '</p>';

    h += '<div class="man-actions">';
    if (p.demo) h += '<button type="button" class="btn primary" data-demo="' + p.id + '">&#9654; run live demo</button>';
    if (p.github) h += '<a class="btn" href="' + esc(p.github) + '" target="_blank" rel="noopener">↗ source on GitHub</a>';
    h += '<button type="button" class="btn" data-close="1">← close</button>';
    h += '</div>';

    h += '<section><h3>DESCRIPTION</h3>';
    p.description.forEach(function (par) { h += '<p>' + mdInline(par) + '</p>'; });
    h += '</section>';

    if (p.highlights && p.highlights.length) {
      h += '<section><h3>HIGHLIGHTS</h3><ul>';
      p.highlights.forEach(function (x) { h += '<li>' + mdInline(x) + '</li>'; });
      h += '</ul></section>';
    }

    if (p.extras) {
      p.extras.forEach(function (x) {
        h += '<section><h3>' + esc(x.title) + '</h3><pre class="code-block">' + esc(x.items.join('\n')) + '</pre></section>';
      });
    }

    if (p.code) {
      h += '<section><h3>EXAMPLE</h3><div class="code-title">' + esc(p.code.title) + '</div>' +
        '<pre class="code-block">' + esc(p.code.source) + '</pre></section>';
    }

    h += '<section><h3>STACK</h3><p class="tag-list">' +
      p.stack.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</p></section>';

    h += '<section><h3>SOURCE</h3><div class="source-box">' + mdInline(p.sourceNote) + '</div>';
    if (p.github) {
      h += '<p><a href="' + esc(p.github) + '" target="_blank" rel="noopener">' + esc(p.github.replace(/^https?:\/\//, '')) + ' ↗</a></p>';
    }
    h += '</section>';

    var related = PROJECTS.filter(function (x) {
      return x.id !== p.id && (x.category === p.category || x.featured);
    }).slice(0, 6);
    h += '<section><h3>SEE ALSO</h3><div class="see-also">' +
      related.map(function (x) {
        return '<button type="button" class="link" data-open="' + x.id + '">' + esc(x.id) + '(1)</button>';
      }).join(' ') +
      ' <button type="button" class="link" data-close="1">close(1)</button></div></section>';

    h += '<div class="man-foot"><span>satdarn portfolio</span><span>' + esc(p.id) + '(1)</span><span>' + esc(p.year) + '</span></div>';
    h += '</article>';
    return h;
  }

  function renderDemoShell(id) {
    var d = DEMOS[id];
    var h = '<div class="demo-header"><div>' +
      '<div class="demo-title">' + esc(d.title) + ' <span class="demo-sub">— ' + esc(d.subtitle) + '</span></div>' +
      '<p class="demo-blurb">' + esc(d.blurb) + '</p>' +
      '</div><div class="demo-head-actions">' +
      '<button type="button" class="btn sm" data-open="' + id + '">← ' + esc(id) + '(1)</button>' +
      '</div></div>' +
      '<div id="demo-mount"></div>' +
      '<div class="demo-foot">' + esc(d.sourceNote) + '</div>';
    return h;
  }

  function openProject(id, opts) {
    var p = PROJECT_MAP[id];
    if (!p) return;
    if (!opts || !opts.fromRoute) { navigate('#/' + id); return; }
    if (state.currentView && state.currentView.type === 'project' && state.currentView.id === id) return;
    cleanupActive();
    state.currentView = { type: 'project', id: id };
    setWindow(renderMan(p), p.id + '(1) — ' + p.name.toLowerCase() + ' manual', false, false);
  }

  function openDemo(id, opts) {
    if (!DEMOS[id]) return;
    if (!opts || !opts.fromRoute) { navigate('#/demo/' + id); return; }
    if (state.currentView && state.currentView.type === 'demo' && state.currentView.id === id) return;
    cleanupActive();
    state.currentView = { type: 'demo', id: id };
    setWindow(renderDemoShell(id), DEMOS[id].title + ' — live demo', true, false);
    var mount = winBody.querySelector('#demo-mount');
    if (!mount) return;
    var mod = window.PF_DEMOS && window.PF_DEMOS[id];
    if (!mod || typeof mod.mount !== 'function') {
      mount.innerHTML = '<div class="err">demo module failed to load.</div>';
      return;
    }
    try {
      var cleanup = mod.mount(mount);
      state.activeCleanup = typeof cleanup === 'function' ? cleanup : null;
    } catch (e) {
      mount.innerHTML = '<div class="err">demo failed to start: ' + esc(e && e.message || e) + '</div>';
      if (window.console && console.error) console.error(e);
    }
  }

  function closeWindow(opts) {
    if (!state.currentView) return;
    cleanupActive();
    winLayer.hidden = true;
    winBody.innerHTML = '';
    winTitle.textContent = '';
    winEl.classList.remove('is-demo');
    winEl.classList.remove('is-resume');
    document.body.classList.remove('resume-open');
    state.currentView = null;
    if (!opts || !opts.fromRoute) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; }
    }
    focusInput();
  }

  function routeFromLocation() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    h = h.split('?')[0];
    var desired = null;
    if (h.indexOf('demo/') === 0) {
      var did = h.slice(5);
      if (DEMOS[did]) desired = { type: 'demo', id: did };
    } else if (h.indexOf('project/') === 0) {
      var pid = h.slice(8);
      if (PROJECT_MAP[pid]) desired = { type: 'project', id: pid };
    } else if (PROJECT_MAP[h]) {
      desired = { type: 'project', id: h };
    } else if (h === 'resume' || h === 'cv') {
      desired = { type: 'resume', id: 'resume' };
    } else if (h === 'about' || h === 'contact' || h === 'demos') {
      if (state.currentView) closeWindow({ fromRoute: true });
      execute(h, { noHistory: false });
      return;
    }
    if (!desired) {
      if (state.currentView) closeWindow({ fromRoute: true });
      return;
    }
    if (state.currentView && state.currentView.type === desired.type && state.currentView.id === desired.id) return;
    if (desired.type === 'project') openProject(desired.id, { fromRoute: true });
    else if (desired.type === 'demo') openDemo(desired.id, { fromRoute: true });
    else if (desired.type === 'resume') openResume({ fromRoute: true });
  }

  /* ---------- clipboard ---------- */
  function copyText(text, btn) {
    function done() {
      var old = btn.textContent;
      btn.textContent = 'copied ✓';
      setTimeout(function () { if (btn.textContent === 'copied ✓') btn.textContent = old; }, 1600);
    }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
      focusInput();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }

  /* ==========================================================================
     Boot + welcome
     ========================================================================== */

  function bannerBlock() {
    block('<div class="banner-wrap"><pre class="banner">' + esc(BANNER) + '</pre>' +
      '<div class="banner-sub"><span class="dim">//</span> satdarn</div></div>');
  }

  function renderWelcome() {
    outputEl.innerHTML = '';
    bannerBlock();
    line('<span class="accent bright">' + esc(PROFILE.name) + '</span> <span class="dim">(' + esc(PROFILE.handle) + ')</span> — ' + esc(PROFILE.role) + '.');
    line('Currently building <button class="link" data-cmd="open ego">Ego</button> <span class="dim">— a 32-bit RISC ISA, emulator, assembler, compiler &amp; kernel, from scratch.</span>');
    line('<span class="ok">●</span> ' + esc(PROFILE.status) + '.');
    line('<span class="accent2">▸</span> ' + esc(PROFILE.educationShort) + ' <span class="dim">·</span> IT support intern <span class="dim">·</span> <button class="link" data-cmd="resume">resume</button> <span class="dim">/ print</span>');
    line('&nbsp;');
    line('<span class="dim">Type</span> <button class="link" data-cmd="help">help</button> <span class="dim">for commands, or click anything here. Some projects have</span> <button class="link" data-cmd="demos">live demos</button> <span class="dim">you can run in the browser.</span>');
    execute('ls', { noHistory: true });
    line('&nbsp;');
    line('<span class="dim">new here? try</span> <button class="link" data-cmd="open ego">open ego</button> <span class="dim">·</span> <button class="link" data-cmd="demo ego">demo ego</button> <span class="dim">·</span> <button class="link" data-cmd="about">about</button> <span class="dim">·</span> <button class="link" data-cmd="resume">resume</button> <span class="dim">·</span> <button class="link" data-cmd="neofetch">neofetch</button>');
  }

  function finishBoot() {
    if (state.booted) return;
    state.booted = true;
    state.booting = false;
    if (state.bootTimer) { clearTimeout(state.bootTimer); state.bootTimer = null; }
    bootEl.hidden = true;
    outputEl.hidden = false;
    inputLine.hidden = false;
    try { sessionStorage.setItem('pf_booted', '1'); } catch (e) {}
    renderWelcome();
    routeFromLocation();
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var deepLinkNow = !!(location.hash && location.hash.length > 1);
    if (coarse && !deepLinkNow) terminalEl.scrollTop = 0;
    else scrollBottom();
    if (!coarse) focusInput();
  }

  function skipBoot() {
    if (!state.booted) finishBoot();
  }

  function startBoot() {
    state.booting = true;
    outputEl.hidden = true;
    inputLine.hidden = true;
    bootEl.hidden = false;
    bootEl.innerHTML = '';
    var i = 0;
    function next() {
      if (!state.booting) return;
      if (i >= BOOT_LINES.length) {
        state.bootTimer = setTimeout(finishBoot, 200);
        return;
      }
      var l = BOOT_LINES[i++];
      var d = document.createElement('div');
      d.className = 'boot-line';
      d.innerHTML = l.html;
      bootEl.appendChild(d);
      state.bootTimer = setTimeout(next, l.delay);
    }
    next();
  }

  /* ==========================================================================
     Events + init
     ========================================================================== */

  function trapFocus(e) {
    var nodes = winBody.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])');
    var list = [winClose].concat(Array.prototype.slice.call(nodes));
    if (!list.length) { e.preventDefault(); return; }
    var idx = list.indexOf(document.activeElement);
    if (e.shiftKey) {
      if (idx <= 0) { e.preventDefault(); list[list.length - 1].focus(); }
    } else {
      if (idx === -1 || idx === list.length - 1) { e.preventDefault(); list[0].focus(); }
    }
  }

  function onDocumentKeydown(e) {
    // 1. boot screen: any key skips (and printable keys start a command)
    if (state.booting) {
      skipBoot();
      if (e.key && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        inputEl.value += e.key;
        syncInput();
        focusInput();
        e.preventDefault();
      }
      return;
    }
    // 2. modal window open
    if (!winLayer.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeWindow(); return; }
      if (e.key === 'Tab') { trapFocus(e); return; }
      return;
    }
    // 3. typing anywhere in the page goes to the prompt
    var ae = document.activeElement;
    if (ae === inputEl) return;
    var inForm = ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName);
    // Let focused buttons and links keep their native Space/Enter activation.
    if (ae && /^(BUTTON|A)$/.test(ae.tagName) && (e.key === ' ' || e.key === 'Enter')) return;
    if (e.key === '/' && !inForm && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      focusInput();
      return;
    }
    if (e.key && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !inForm && ae !== winClose) {
      e.preventDefault();
      focusInput();
      inputEl.value += e.key;
      state.histIndex = state.history.length;
      syncInput();
      scrollBottom();
    }
  }

  function onDocumentClick(e) {
    // print / copy resume buttons
    var printBtn = e.target.closest ? e.target.closest('[data-print]') : null;
    if (printBtn) {
      e.preventDefault();
      try { window.print(); } catch (err) {}
      return;
    }
    var copyResumeBtn = e.target.closest ? e.target.closest('[data-copy-resume]') : null;
    if (copyResumeBtn) {
      e.preventDefault();
      copyText(resumePlainText(), copyResumeBtn);
      return;
    }
    // copy-to-clipboard buttons
    var copyBtn = e.target.closest ? e.target.closest('[data-copy]') : null;
    if (copyBtn) {
      e.preventDefault();
      copyText(copyBtn.getAttribute('data-copy'), copyBtn);
      return;
    }
    // modal-internal navigation
    var openBtn = e.target.closest ? e.target.closest('[data-open]') : null;
    if (openBtn) {
      e.preventDefault();
      var oid = openBtn.getAttribute('data-open');
      if (PROJECT_MAP[oid]) openProject(oid);
      return;
    }
    var demoBtn = e.target.closest ? e.target.closest('[data-demo]') : null;
    if (demoBtn) {
      e.preventDefault();
      var did = demoBtn.getAttribute('data-demo');
      if (DEMOS[did]) openDemo(did);
      return;
    }
    var closeBtn = e.target.closest ? e.target.closest('[data-close]') : null;
    if (closeBtn) {
      e.preventDefault();
      closeWindow();
      return;
    }
    // terminal-style commands
    var cmdBtn = e.target.closest ? e.target.closest('[data-cmd]') : null;
    if (cmdBtn) {
      e.preventDefault();
      if (state.booting) skipBoot();
      var cmd = cmdBtn.getAttribute('data-cmd');
      execute(cmd);
      if (winLayer.hidden) focusInput();
      scrollBottom();
      return;
    }
  }

  function onInputKeydown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      var val = inputEl.value;
      inputEl.value = '';
      syncInput();
      state.histIndex = state.history.length;
      execute(val);
      scrollBottom();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (state.history.length && state.histIndex > 0) {
        state.histIndex--;
        inputEl.value = state.history[state.histIndex];
        syncInput();
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (state.histIndex < state.history.length) {
        state.histIndex++;
        inputEl.value = state.histIndex >= state.history.length ? '' : state.history[state.histIndex];
        syncInput();
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      doComplete();
    } else if ((e.ctrlKey || e.metaKey) && (e.key === 'l' || e.key === 'L')) {
      e.preventDefault();
      cmdClear();
    } else if (e.ctrlKey && (e.key === 'c' || e.key === 'C')) {
      e.preventDefault();
      echoCommand(inputEl.value + '^C');
      inputEl.value = '';
      syncInput();
      state.histIndex = state.history.length;
      scrollBottom();
    } else if (e.ctrlKey && (e.key === 'u' || e.key === 'U')) {
      e.preventDefault();
      inputEl.value = '';
      syncInput();
    }
  }

  function onInputChanged() {
    state.histIndex = state.history.length;
    syncInput();
  }

  function updateClock() {
    var d = new Date();
    clockEl.textContent = [d.getHours(), d.getMinutes(), d.getSeconds()].map(function (n) {
      return String(n).padStart(2, '0');
    }).join(':');
  }

  function init() {
    terminalEl = $('terminal');
    outputEl = $('output');
    bootEl = $('boot');
    inputEl = $('cmd');
    typedEl = $('typed');
    inputLine = $('inputline');
    winLayer = $('window-layer');
    winEl = $('window');
    winTitle = $('win-title');
    winBody = $('win-body');
    winClose = $('win-close');
    themeBtn = $('theme-btn');
    clockEl = $('clock');

    // saved theme
    var saved = 'macchiato';
    try { saved = localStorage.getItem('pf_theme') || 'macchiato'; } catch (e) {}
    applyTheme(saved, false);

    updateClock();
    setInterval(updateClock, 1000);

    // events
    document.addEventListener('keydown', onDocumentKeydown);
    document.addEventListener('click', onDocumentClick);
    inputEl.addEventListener('keydown', onInputKeydown);
    inputEl.addEventListener('input', onInputChanged);
    winClose.addEventListener('click', function () { closeWindow(); });
    winLayer.addEventListener('click', function (e) { if (e.target === winLayer) closeWindow(); });
    window.addEventListener('popstate', routeFromLocation);
    window.addEventListener('hashchange', routeFromLocation);

    terminalEl.addEventListener('click', function (e) {
      if (!winLayer.hidden) return;
      if (e.target.closest && e.target.closest('button, a, input, textarea, select')) return;
      focusInput();
    });

    // clicking while booting skips the boot
    document.addEventListener('pointerdown', function () {
      if (state.booting) skipBoot();
    }, true);

    // theme button cycles by executing the `theme` command (so it shows in the log)
    themeBtn.addEventListener('click', function () {
      if (state.booting) skipBoot();
      execute('theme');
      scrollBottom();
      if (winLayer.hidden) focusInput();
    });

    // boot logic
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var already = false;
    try { already = sessionStorage.getItem('pf_booted') === '1'; } catch (e) {}
    var deepLink = !!(location.hash && location.hash.length > 1);
    if (reduced || already || deepLink) {
      finishBoot();
    } else {
      startBoot();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
