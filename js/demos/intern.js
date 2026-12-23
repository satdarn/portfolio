/* Intern tracker demo: real Summer 2027 listings from internships.db plus a
   deterministic, fact-checked preview of the resume tailoring pipeline. */
(function () {
  'use strict';
  window.PF_DEMOS = window.PF_DEMOS || {};

  /* Real rows from ~/projects_back_up/temp_projects/projects/intern/internships.db
     (top of the shipped database: all 5 applied + top 17 new, in jid order).
     Columns: [jid, company, title, locations, stored score, status, url] */
  var JOBS = [
    [9, 'Booz Allen', 'Systems Engineer Intern - Summer Games', 'San Diego, CA', 3, 'applied', 'https://bah.wd1.myworkdayjobs.com/bah_jobs/job/San-Diego-CA/University---2027-Summer-Games-Systems-Engineer-Intern---El-Segundo--CA_R0248366'],
    [29, 'Amazon', 'Software Engineer Intern - Machine Learning/Automated Reasoning', 'Boston, MA; Seattle, WA; Austin, TX; Irvine, CA; Arlington County, Arlington, VA; NYC; Bellevue, WA; Sunnyvale, CA; San Diego, CA', 2, 'applied', 'https://amazon.jobs/en/jobs/10593521/software-development-engineer-intern-machine-learning-automated-reasoning-summer-2027'],
    [38, 'ASML', 'Test Bench Automation Intern', 'San Diego, CA', 0, 'applied', 'https://asml.wd3.myworkdayjobs.com/asmlext1/job/San-Diego-CA-USA/Internship---Test-Bench-Automation_J-00359232'],
    [39, 'ASML', 'Operational Efficiency Engineer Intern', 'San Diego, CA', 0, 'applied', 'https://asml.wd3.myworkdayjobs.com/asmlext1/job/San-Diego-CA-USA/Internship-Operational-Efficiency-Engineer_J-00358669'],
    [44, 'AMETEK', 'Engineering Automation and AI Intern', 'San Diego, CA', 0, 'applied', 'https://jobs.ametek.com/job/San-Diego-Engineering-Automation-and-AI-Intern-CA-92121/1457438800/?ats=successfactors'],
    [10, 'AeroVironment', 'Embedded Software Engineer Intern', 'Dayton, OH; Annapolis Junction, MD; Pottstown, PA; Albuquerque, NM; Sunrise, FL; Arlington County, Arlington, VA; Melbourne, FL; Petaluma, CA; Centreville, VA; Lawrence, KS; Minneapolis, MN; San Luis Obispo, CA; Huntsville, AL; San Diego, CA; Moorpark, CA; Simi Valley, CA', 5, 'new', 'https://avav.wd1.myworkdayjobs.com/en-US/avav/job/Simi-Valley-CA/Summer-2027-Embedded-Software-Engineering-Intern_8388'],
    [16, 'Northrop Grumman', 'Software Engineer Intern - Aeronautics Systems', 'Redondo Beach, CA; Palmdale, CA; San Diego, CA; El Segundo, CA', 5, 'new', 'https://ngc.wd1.myworkdayjobs.com/Northrop_Grumman_External_Site/job/United-States-California-San-Diego/XMLNAME-2027-Intern-Software-Engineer_R10250669'],
    [8, 'Booz Allen', 'Systems Engineer Intern', 'San Diego, CA', 3, 'new', 'https://bah.wd1.myworkdayjobs.com/bah_jobs/job/San-Diego-CA/University---2027-Summer-Games-Systems-Engineer-Intern---San-Diego--CA_R0248365'],
    [46, 'Qualcomm', 'Embedded Engineering Intern - Interim Engineering Intern - SW', 'San Diego, CA', 3, 'new', 'https://qualcomm.eightfold.ai/careers/job/446720737089'],
    [1, 'Google', 'Software Engineer Intern - MS', 'Palo Alto, CA; Cambridge, MA; Madison, WI; Seattle, WA; Houston, TX; SF; Austin, TX; LA; San Jose, CA; Irvine, CA; San Carlos, CA; Raleigh, NC; San Bruno, CA; Redmond, WA; Durham, NC; Santa Cruz, CA; Chicago, IL; Goleta, CA; Pittsburgh, PA; Kirkland, WA; Reston, VA; NYC; Bellevue, WA; Sunnyvale, CA; Mountain View, CA; Portland, OR; Boulder, CO; Atlanta, GA; San Diego, CA', 2, 'new', 'https://www.google.com/about/careers/applications/jobs/results/95141459539174086'],
    [2, 'Google', 'Software Engineer Intern', 'Palo Alto, CA; Cambridge, MA; Madison, WI; Seattle, WA; Houston, TX; SF; Austin, TX; LA; San Jose, CA; Irvine, CA; San Carlos, CA; Raleigh, NC; San Bruno, CA; Redmond, WA; Durham, NC; Santa Cruz, CA; Chicago, IL; Goleta, CA; Pittsburgh, PA; Kirkland, WA; Reston, VA; NYC; Bellevue, WA; Sunnyvale, CA; Mountain View, CA; Portland, OR; Boulder, CO; Atlanta, GA; San Diego, CA', 2, 'new', 'https://www.google.com/about/careers/applications/jobs/results/85564713261245126'],
    [3, 'ByteDance', 'Video/Image AI/ML Software Engineer Intern - Multimedia', 'San Diego, CA', 2, 'new', 'https://jobs.bytedance.com/en/position/7670354329765464373/detail'],
    [6, 'Intuit', 'Software Engineer Intern - Full Stack', 'Charlotte, NC; NYC; Mountain View, CA; Atlanta, GA; San Diego, CA', 2, 'new', 'https://jobs.intuit.com/job/mountain-view/summer-2027-software-engineering-intern-full-stack/27595/99856180864'],
    [7, 'Google', 'Software Engineer Intern - Multiple Teams', 'Palo Alto, CA; Cambridge, MA; Madison, WI; Seattle, WA; Houston, TX; SF; Austin, TX; LA; San Jose, CA; Irvine, CA; South SF; Redwood City, CA; Raleigh, NC; San Bruno, CA; Redmond, WA; Durham, NC; Santa Cruz, CA; Chicago, IL; Goleta, CA; Pittsburgh, PA; Kirkland, WA; Reston, VA; NYC; Bellevue, WA; Sunnyvale, CA; Mountain View, CA; Portland, OR; Boulder, CO; Atlanta, GA; San Diego, CA', 2, 'new', 'https://www.google.com/about/careers/applications/jobs/results/94172495052972742'],
    [11, 'AeroVironment', 'Software Engineer Intern', 'Germantown, MD; Annapolis Junction, MD; Pottstown, PA; Albuquerque, NM; Sunrise, FL; Arlington County, Arlington, VA; Melbourne, FL; Petaluma, CA; Minneapolis, MN; San Luis Obispo, CA; Huntsville, AL; San Diego, CA; Moorpark, CA; Simi Valley, CA', 2, 'new', 'https://avav.wd1.myworkdayjobs.com/en-US/avav/job/Simi-Valley-CA/Summer-2027-Software-Engineering-Intern_8611'],
    [14, 'Northrop Grumman', 'Software Engineer Intern', 'Redondo Beach, CA; Palmdale, CA; Oklahoma City, OK; San Diego, CA; Emerado, ND; El Segundo, CA', 2, 'new', 'https://ngc.wd1.myworkdayjobs.com/Northrop_Grumman_External_Site/job/United-States-California-San-Diego/XMLNAME-2027-Intern-Software-Engineer_R10250150'],
    [15, 'Shield AI', 'Software Engineer Intern', 'San Diego, CA', 2, 'new', 'https://jobs.lever.co/shieldai/8c850c75-081d-4d09-bebf-096379a93010/apply'],
    [17, 'Google', 'Hardware Engineer Intern', 'Palo Alto, CA; Cambridge, MA; Madison, WI; Seattle, WA; Washington, DC; SF; Austin, TX; LA; San Jose, CA; Irvine, CA; South SF; Redwood City, CA; Raleigh, NC; San Bruno, CA; Redmond, WA; Durham, NC; Ann Arbor, MI; Santa Cruz, CA; Chicago, IL; Goleta, CA; Pittsburgh, PA; Kirkland, WA; Reston, VA; NYC; Bellevue, WA; Sunnyvale, CA; Mountain View, CA; Portland, OR; Boulder, CO; Atlanta, GA; San Diego, CA', 2, 'new', 'https://www.google.com/about/careers/applications/jobs/results/122803627516404422'],
    [19, 'Intuit', 'Mobile Software Engineer Intern - iOS', 'Charlotte, NC; NYC; Mountain View, CA; Atlanta, GA; San Diego, CA', 2, 'new', 'https://jobs.intuit.com/job/mountain-view/summer-2027-mobile-software-engineering-intern-ios/27595/100620927568'],
    [20, 'Intuit', 'Mobile Software Engineer Intern - Android', 'Charlotte, NC; NYC; Mountain View, CA; Atlanta, GA; San Diego, CA', 2, 'new', 'https://jobs.intuit.com/job/mountain-view/summer-2027-mobile-software-engineering-intern-android/27595/100620927552'],
    [23, 'Northrop Grumman', 'Software Engineer Intern - Navigation Intelligence and Connectivity Division', 'San Diego, CA', 2, 'new', 'https://ngc.wd1.myworkdayjobs.com/Northrop_Grumman_External_Site/job/United-States-California-San-Diego/XMLNAME-2027-Software-Engineer-Intern---San-Diego-CA_R10252150'],
    [24, 'Peraton', 'Software Engineering Co-op', 'San Diego, CA', 2, 'new', 'https://careers-peraton.icims.com/jobs/171547/job?mobile=true&needsRedirect=false']
  ];

  /* Title keyword -> weight, copied from intern/config.toml [search.keywords]. */
  var KEYWORDS = {
    embedded: 3, firmware: 3, systems: 3, kernel: 3, 'operating system': 3, compiler: 3,
    'low-level': 3, 'low level': 3, fpga: 2, rtl: 2, driver: 3, hardware: 2,
    'computer engineer': 2, 'software engineer': 1, software: 1, infrastructure: 1,
    platform: 1, security: 1, networking: 2, 'c++': 1, robotics: 1, avionics: 2,
    flight: 1, silicon: 2, verification: 1
  };
  var AVOID = ['phd', 'ph.d', 'data scientist', 'research scientist', 'marketing', 'sales', 'finance', 'mba'];

  var ARTIFACTS = {
    9: 'out/9-booz-allen-systems-engineer-intern-summer-games',
    29: 'out/29-amazon-software-engineer-intern-machine-learning-automated-r',
    38: 'out/38-asml-test-bench-automation-intern',
    39: 'out/39-asml-operational-efficiency-engineer-intern',
    44: 'out/44-ametek-engineering-automation-and-ai-intern'
  };

  /* Map master-resume project entries to stable keys for the tailoring preview. */
  var RESUME_KEYS = {
    ego: 'Ego',
    intern: 'Internship tracker',
    vario: 'Vario',
    alfio: 'ALFIO',
    feeding: 'Feeding San Diego',
    planner: 'Week Planner'
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function scoreTitle(title) {
    var t = String(title || '').toLowerCase();
    var avoided = [];
    AVOID.forEach(function (a) { if (t.indexOf(a) !== -1) avoided.push(a); });
    if (avoided.length) return { score: -1, matched: [], avoided: avoided };
    var matched = [];
    var total = 0;
    Object.keys(KEYWORDS).forEach(function (k) {
      if (t.indexOf(k) !== -1) {
        matched.push({ word: k, weight: KEYWORDS[k] });
        total += KEYWORDS[k];
      }
    });
    matched.sort(function (a, b) { return b.weight - a.weight || a.word.localeCompare(b.word); });
    return { score: total, matched: matched, avoided: [] };
  }

  function locationList(loc) {
    return String(loc || '').split(';').map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function shortLoc(loc) {
    var parts = locationList(loc);
    if (parts.length <= 3) return parts.join(' · ') || '—';
    return parts.slice(0, 2).join(' · ') + ' · +' + (parts.length - 2) + ' more';
  }

  function findResumeProject(prefix) {
    var list = (window.PF_DATA && window.PF_DATA.resume && window.PF_DATA.resume.projects) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].name.indexOf(prefix) === 0) return list[i];
    }
    return null;
  }

  function focusPlan(title) {
    var t = String(title || '').toLowerCase();
    if (/embedded|firmware|hardware|systems|kernel|compiler|low.level|test.bench|rtl|avionics/.test(t)) {
      return {
        label: 'systems / embedded focus',
        keys: ['ego', 'alfio', 'intern'],
        note: 'Leads with ISA, compiler and low-level tooling work. Real resume wording is kept intact.'
      };
    }
    if (/machine learning|\bai\b|\bml\b|automation|data|efficien/.test(t)) {
      return {
        label: 'automation / AI focus',
        keys: ['intern', 'ego', 'vario'],
        note: 'Leads with the internship automation service, then systems depth in C and Zig.'
      };
    }
    if (/software|full stack|platform|infrastructure|mobile|co-op/.test(t)) {
      return {
        label: 'software / backend focus',
        keys: ['ego', 'intern', 'feeding'],
        note: 'Balances from-scratch CS fundamentals with shipped Python, Flask and Docker services.'
      };
    }
    return {
      label: 'general software focus',
      keys: ['ego', 'intern', 'vario'],
      note: 'Uses the default project order from the master resume.'
    };
  }

  function shellHTML() {
    var applied = JOBS.filter(function (j) { return j[5] === 'applied'; }).length;
    return '' +
      '<div class="int-stats" id="int-stats">' +
        '<span class="int-stat"><b>51</b> tracked in SQLite</span>' +
        '<span class="int-stat"><b>' + applied + '</b> applied</span>' +
        '<span class="int-stat"><b>5</b> tailored PDF sets</span>' +
        '<span class="int-stat"><b>' + JOBS.length + '</b> rows shown here</span>' +
      '</div>' +
      '<div class="demo-toolbar int-toolbar">' +
        '<div class="int-tabs" role="group" aria-label="Filter listings">' +
          '<button type="button" class="int-tab active" data-filter="all">all</button>' +
          '<button type="button" class="int-tab" data-filter="new">new</button>' +
          '<button type="button" class="int-tab" data-filter="applied">applied</button>' +
        '</div>' +
        '<input type="text" class="text-input int-search" id="int-search" placeholder="filter company / title…" aria-label="Filter internship listings" autocomplete="off" spellcheck="false">' +
      '</div>' +
      '<div class="int-layout">' +
        '<div>' +
          '<div class="pane-label"><span>listings · score desc</span><span id="int-shown"></span></div>' +
          '<div class="int-list-wrap" id="int-list" role="listbox" aria-label="Internship listings"></div>' +
        '</div>' +
        '<div>' +
          '<div class="pane-label"><span>selected listing</span><span>click a row to inspect</span></div>' +
          '<div class="int-detail" id="int-detail"></div>' +
        '</div>' +
      '</div>' +
      '<div class="int-notice">Snapshot from the shipped <code>internships.db</code> (all current rows came from the Simplify feed; the importer also supports Greenhouse, Lever, Ashby and jobspy). Scoring recomputes the title-only keyword weights from <code>config.toml</code> and matches the stored scores. The tailoring preview is a deterministic JavaScript recreation — the real tool calls a local Ollama model (or Anthropic) and renders Markdown → LaTeX → PDF.</div>';
  }

  function renderDetailHtml(job, tailorOpen) {
    if (!job) return '<div class="int-empty">no listing matches that filter.</div>';
    var sc = scoreTitle(job[2]);
    var artifact = ARTIFACTS[job[0]];
    var h = '<h4>' + esc(job[2]) + '</h4>' +
      '<div class="int-company">' + esc(job[1]) + ' <span class="int-badge ' + esc(job[5]) + '">' + esc(job[5]) + '</span></div>' +
      '<div class="int-meta"><span>jid ' + esc(job[0]) + '</span><span>score ' + esc(sc.score) + ' (stored ' + esc(job[4]) + ')</span><span>source simplify</span></div>' +
      '<div class="int-locs" title="' + esc(job[3]) + '">' + esc(shortLoc(job[3])) + '</div>' +
      '<div class="int-chips">' +
        (sc.matched.length ? sc.matched.map(function (m) {
          return '<span class="int-chip match">' + esc(m.word) + ' +' + esc(m.weight) + '</span>';
        }).join('') : '<span class="int-chip">no keyword hits</span>') +
        (sc.avoided.length ? sc.avoided.map(function (a) { return '<span class="int-chip avoid">avoid: ' + esc(a) + '</span>'; }).join('') : '') +
      '</div>' +
      '<div class="int-actions">' +
        '<button type="button" class="btn sm primary" data-act="tailor">' + (tailorOpen ? 'hide tailored preview' : 'tailor resume preview') + '</button>' +
        '<a class="linkbtn" href="' + esc(job[6]) + '" target="_blank" rel="noopener">original posting ↗</a>' +
        '<button type="button" class="linkbtn" data-cmd="open intern">intern(1)</button>' +
      '</div>';

    if (tailorOpen) {
      var plan = focusPlan(job[2]);
      var picked = [];
      plan.keys.forEach(function (k) {
        var p = findResumeProject(RESUME_KEYS[k] || '');
        if (p) picked.push({ key: k, p: p });
      });
      h += '<div class="int-tailor">' +
        '<div class="pane-label"><span>tailoring preview · ' + esc(plan.label) + '</span><span>rule-based</span></div>' +
        '<div class="int-pipe">' +
          '<span>1 · load resume.md</span><span>2 · isolate JD + ignore instructions</span>' +
          '<span>3 · model draft (Ollama / Anthropic)</span><span>4 · notes + fact check</span>' +
          '<span>5 · pandoc → LaTeX → PDF</span>' +
        '</div>' +
        '<div class="int-draft">' +
          '<h5>draft for ' + esc(job[1]) + '</h5>' +
          '<div class="int-draft-role">' + esc(job[2]) + '</div>' +
          picked.map(function (item) {
            var p = item.p;
            return '<div class="int-draft-proj"><b>' + esc(p.name) + '</b> <span class="dim">· ' + esc(p.stack) + '</span><ul>' +
              p.bullets.slice(0, item.key === 'intern' ? 3 : 2).map(function (b) {
                return '<li>' + esc(b.replace(/`/g, '')) + '</li>';
              }).join('') + '</ul></div>';
          }).join('') +
          '<div class="int-notice">' + esc(plan.note) + ' Prompt rules forbid inventing facts, technologies or metrics and preserve status wording. Output files: <code>resume.md</code> · <code>cover_letter.md</code> · <code>notes.md</code> · <code>.tex</code> · <code>.pdf</code>.</div>' +
          (artifact ? '<div class="int-notice">Shipped artifact: <span class="int-artifact">' + esc(artifact) + '/</span></div>' : '') +
        '</div>' +
      '</div>';
    }
    return h;
  }

  function mount(root) {
    var state = { filter: 'all', query: '', selected: JOBS[0][0], tailor: false };
    root.innerHTML = shellHTML();

    var listEl = root.querySelector('#int-list');
    var detailEl = root.querySelector('#int-detail');
    var shownEl = root.querySelector('#int-shown');
    var searchEl = root.querySelector('#int-search');
    var tabsEl = root.querySelector('.int-tabs');

    function visibleJobs() {
      var q = state.query.trim().toLowerCase();
      var out = JOBS.filter(function (j) {
        if (state.filter !== 'all' && j[5] !== state.filter) return false;
        if (!q) return true;
        return (j[1] + ' ' + j[2] + ' ' + j[3]).toLowerCase().indexOf(q) !== -1;
      });
      return out;
    }

    function selectedJob() {
      for (var i = 0; i < JOBS.length; i++) {
        if (JOBS[i][0] === state.selected) return JOBS[i];
      }
      return null;
    }

    function renderList() {
      var jobs = visibleJobs();
      shownEl.textContent = jobs.length + ' of ' + JOBS.length + ' shown';
      if (!jobs.length) {
        listEl.innerHTML = '<div class="int-empty">no listings match — clear the filter or try “software”.</div>';
        return;
      }
      if (!jobs.some(function (j) { return j[0] === state.selected; })) {
        state.selected = jobs[0][0];
        state.tailor = false;
      }
      // applied rows first, then score desc, then jid (matches the CLI list order)
      var sorted = jobs.slice().sort(function (a, b) {
        if (a[5] !== b[5]) return a[5] === 'applied' ? -1 : 1;
        if (b[4] !== a[4]) return b[4] - a[4];
        return a[0] - b[0];
      });
      listEl.innerHTML = sorted.map(function (j) {
        var sc = scoreTitle(j[2]);
        var hi = sc.score >= 3 ? ' hi' : '';
        return '<div class="int-row' + (j[0] === state.selected ? ' sel' : '') + '" role="option" tabindex="0" aria-selected="' + (j[0] === state.selected ? 'true' : 'false') + '" data-jid="' + j[0] + '">' +
          '<span class="int-score' + hi + '">' + esc(sc.score) + '</span>' +
          '<span class="int-main"><span class="int-title">' + esc(j[2]) + '</span>' +
          '<span class="int-sub">' + esc(j[1]) + ' · ' + esc(shortLoc(j[3])) + '</span></span>' +
          '<span class="int-badge ' + esc(j[5]) + '">' + esc(j[5]) + '</span>' +
          '</div>';
      }).join('');
    }

    function renderDetail() {
      detailEl.innerHTML = renderDetailHtml(selectedJob(), state.tailor);
    }

    function renderAll() {
      renderList();
      renderDetail();
    }

    function selectJid(jid) {
      if (jid === state.selected) return;
      state.selected = jid;
      state.tailor = false;
      renderAll();
    }

    function onClick(e) {
      var tab = e.target.closest ? e.target.closest('[data-filter]') : null;
      if (tab) {
        state.filter = tab.getAttribute('data-filter');
        state.tailor = false;
        Array.prototype.forEach.call(tabsEl.querySelectorAll('[data-filter]'), function (b) {
          b.classList.toggle('active', b === tab);
        });
        renderAll();
        return;
      }
      var tailorBtn = e.target.closest ? e.target.closest('[data-act="tailor"]') : null;
      if (tailorBtn) {
        state.tailor = !state.tailor;
        renderDetail();
        return;
      }
      var row = e.target.closest ? e.target.closest('.int-row') : null;
      if (row) selectJid(parseInt(row.getAttribute('data-jid'), 10));
    }

    function onKeydown(e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var row = e.target.closest ? e.target.closest('.int-row') : null;
      if (!row) return;
      e.preventDefault();
      selectJid(parseInt(row.getAttribute('data-jid'), 10));
      var again = listEl.querySelector('[data-jid="' + state.selected + '"]');
      if (again) again.focus();
    }

    function onInput() {
      state.query = searchEl.value;
      state.tailor = false;
      renderAll();
    }

    root.addEventListener('click', onClick);
    root.addEventListener('keydown', onKeydown);
    root.addEventListener('input', onInput);
    renderAll();

    return function cleanup() {
      root.removeEventListener('click', onClick);
      root.removeEventListener('keydown', onKeydown);
      root.removeEventListener('input', onInput);
    };
  }

  window.PF_DEMOS.intern = { mount: mount };
})();
