/* Regex demo: recursive-descent parser -> Thompson e-NFA -> DFA -> matcher. */
(function () {
  'use strict';
  window.PF_DEMOS = window.PF_DEMOS || {};

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function RegexError(msg) { this.message = msg; }

  /* ---------- core: parser ---------- */
  function Parser(pattern) {
    this.s = pattern;
    this.i = 0;
  }
  Parser.prototype.peek = function () { return this.i < this.s.length ? this.s[this.i] : '\0'; };
  Parser.prototype.consume = function () { return this.i < this.s.length ? this.s[this.i++] : '\0'; };

  Parser.prototype.parseRegex = function () {
    var node = this.parseTerm();
    while (this.peek() === '|') {
      this.consume();
      var right = this.parseTerm();
      node = { kind: 'union', left: node, right: right };
    }
    return node;
  };
  Parser.prototype.parseTerm = function () {
    var node = null;
    while (this.peek() !== '\0' && this.peek() !== ')' && this.peek() !== '|') {
      var factor = this.parseFactor();
      if (factor === null) break;
      node = node === null ? factor : { kind: 'concat', left: node, right: factor };
    }
    return node;
  };
  Parser.prototype.parseFactor = function () {
    var atom = this.parseAtom();
    if (atom === null) return null;
    if (this.peek() === '*') {
      this.consume();
      return { kind: 'star', child: atom };
    }
    return atom;
  };
  Parser.prototype.parseAtom = function () {
    var c = this.peek();
    if (c === '(') {
      this.consume();
      var node = this.parseRegex();
      if (this.peek() !== ')') throw new RegexError('unmatched "(" — missing ")"');
      this.consume();
      return node === null ? { kind: 'epsilon' } : node;
    }
    if (c === '\0' || c === ')' || c === '|') return null;
    if (c === '*') throw new RegexError('nothing to repeat before "*"');
    this.consume();
    return { kind: 'char', ch: c };
  };

  function parse(pattern) {
    var p = new Parser(pattern);
    var ast = p.parseRegex();
    if (p.i < pattern.length) {
      throw new RegexError('unexpected "' + pattern[p.i] + '" at position ' + p.i);
    }
    return ast;
  }

  /* ---------- core: Thompson NFA ---------- */
  function buildNfa(ast) {
    var trans = [];
    function newState() { trans.push([]); return trans.length - 1; }
    function add(from, to, sym) { trans[from].push({ sym: sym, to: to }); }

    function build(node) {
      if (node === null || node.kind === 'epsilon') { // epsilon (empty pattern or empty group)
        var s0 = newState(), e0 = newState();
        add(s0, e0, null);
        return { start: s0, end: e0 };
      }
      if (node.kind === 'char') {
        var s1 = newState(), e1 = newState();
        add(s1, e1, node.ch);
        return { start: s1, end: e1 };
      }
      if (node.kind === 'concat') {
        var l = build(node.left), r = build(node.right);
        add(l.end, r.start, null);
        return { start: l.start, end: r.end };
      }
      if (node.kind === 'union') {
        var lu = build(node.left), ru = build(node.right);
        var su = newState(), eu = newState();
        add(su, lu.start, null); add(su, ru.start, null);
        add(lu.end, eu, null); add(ru.end, eu, null);
        return { start: su, end: eu };
      }
      if (node.kind === 'star') {
        var f = build(node.child);
        var ss = newState(), es = newState();
        add(ss, f.start, null); add(ss, es, null);
        add(f.end, f.start, null); add(f.end, es, null);
        return { start: ss, end: es };
      }
      throw new RegexError('bad AST node');
    }

    var frag = build(ast);
    return { trans: trans, start: frag.start, accept: frag.end };
  }

  function closure(nfa, states) {
    var seen = {};
    var stack = [];
    states.forEach(function (s) { if (!seen[s]) { seen[s] = true; stack.push(s); } });
    while (stack.length) {
      var cur = stack.pop();
      var ts = nfa.trans[cur];
      for (var i = 0; i < ts.length; i++) {
        if (ts[i].sym === null && !seen[ts[i].to]) {
          seen[ts[i].to] = true;
          stack.push(ts[i].to);
        }
      }
    }
    return Object.keys(seen).map(Number).sort(function (a, b) { return a - b; });
  }

  function move(nfa, states, ch) {
    var out = {};
    states.forEach(function (s) {
      var ts = nfa.trans[s];
      for (var i = 0; i < ts.length; i++) {
        if (ts[i].sym === ch) out[ts[i].to] = true;
      }
    });
    return Object.keys(out).map(Number);
  }

  function keyOf(set) { return set.join(','); }

  /* ---------- core: subset construction ---------- */
  function buildDfa(nfa) {
    var startSet = closure(nfa, [nfa.start]);
    var sets = [startSet];
    var index = {};
    index[keyOf(startSet)] = 0;
    var accepting = [startSet.indexOf(nfa.accept) !== -1];
    var trans = []; // array of arrays[128], -1 = no transition
    var queue = [0];
    var head = 0;
    while (head < queue.length) {
      var cur = queue[head++];
      var row = [];
      for (var c = 0; c < 128; c++) row.push(-1);
      for (var c2 = 0; c2 < 128; c2++) {
        var moved = move(nfa, sets[cur], String.fromCharCode(c2));
        if (!moved.length) continue;
        var nextSet = closure(nfa, moved);
        var k = keyOf(nextSet);
        if (!Object.prototype.hasOwnProperty.call(index, k)) {
          index[k] = sets.length;
          sets.push(nextSet);
          accepting.push(nextSet.indexOf(nfa.accept) !== -1);
          queue.push(index[k]);
        }
        row[c2] = index[k];
      }
      trans.push(row);
    }
    return { sets: sets, accepting: accepting, trans: trans, start: 0 };
  }

  function matchDfa(dfa, input) {
    var state = 0;
    var trace = [{ state: 0, ch: null }];
    for (var i = 0; i < input.length; i++) {
      var code = input.charCodeAt(i);
      var next = code < 128 ? dfa.trans[state][code] : -1;
      if (next === -1) {
        trace.push({ state: -1, ch: input[i] });
        return { accepted: false, trace: trace, finalState: -1, failedAt: i };
      }
      state = next;
      trace.push({ state: state, ch: input[i] });
    }
    return { accepted: !!dfa.accepting[state], trace: trace, finalState: state, failedAt: -1 };
  }

  function collectChars(node, set) {
    if (!node) return;
    if (node.kind === 'char') set[node.ch] = true;
    else if (node.kind === 'star') collectChars(node.child, set);
    else if (node.kind === 'concat' || node.kind === 'union') { collectChars(node.left, set); collectChars(node.right, set); }
  }

  function analyze(pattern, input) {
    var ast = parse(pattern);
    var nfa = buildNfa(ast);
    var dfa = buildDfa(nfa);
    var result = matchDfa(dfa, input);
    var charSet = {};
    collectChars(ast, charSet);
    for (var i = 0; i < input.length && i < 32; i++) {
      if (input.charCodeAt(i) < 128) charSet[input[i]] = true;
    }
    var alphabet = Object.keys(charSet).sort();
    if (!alphabet.length) alphabet = [];
    return { ast: ast, nfa: nfa, dfa: dfa, result: result, alphabet: alphabet };
  }

  var SAMPLES = [
    { pattern: '(a|b)*abb', input: 'aabb', label: '(a|b)*abb' },
    { pattern: 'a*b', input: 'aaab', label: 'a*b' },
    { pattern: 'h(a|e)llo', input: 'hallo', label: 'h(a|e)llo' },
    { pattern: '(cat|dog)s', input: 'dogs', label: '(cat|dog)s' },
    { pattern: '(0|1)*01', input: '10101', label: '(0|1)*01' }
  ];

  window.PF_DEMOS.regex = {
    mount: function (el) {
      el.innerHTML = [
        '<div class="demo-regex">',
        '  <div class="regex-inputs">',
        '    <label class="field"><span class="field-label">pattern</span>',
        '      <input id="rx-pattern" class="text-input" type="text" spellcheck="false" autocomplete="off" value="(a|b)*abb" aria-label="Regular expression pattern"></label>',
        '    <label class="field"><span class="field-label">test string</span>',
        '      <input id="rx-input" class="text-input" type="text" spellcheck="false" autocomplete="off" value="aabb" aria-label="Test string"></label>',
        '  </div>',
        '  <div class="preset-row"><span class="dim">samples:</span><span id="rx-samples"></span></div>',
        '  <div id="rx-verdict" class="verdict" role="status"></div>',
        '  <div class="rx-grid">',
        '    <div class="rx-pane">',
        '      <div class="pane-label"><span>DFA — subset construction</span><span class="dim">rows = DFA states · columns = symbols in play</span></div>',
        '      <div class="rx-scroll"><table class="dfa-table" id="rx-dfa"><tbody></tbody></table></div>',
        '      <div class="pane-label"><span>NFA — Thompson construction</span><span class="dim">ε transitions and symbol edges</span></div>',
        '      <div class="rx-scroll nfa-list" id="rx-nfa"></div>',
        '    </div>',
        '    <div class="rx-pane">',
        '      <div class="pane-label"><span>run trace</span><span class="dim">DFA is deterministic: at most one step per char</span></div>',
        '      <div class="trace" id="rx-trace"></div>',
        '      <div class="pane-label"><span>pipeline</span></div>',
        '      <pre class="demo-out rx-pipeline" id="rx-pipeline"></pre>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join('\n');

      var patEl = el.querySelector('#rx-pattern');
      var inEl = el.querySelector('#rx-input');
      var verdictEl = el.querySelector('#rx-verdict');
      var dfaBody = el.querySelector('#rx-dfa tbody');
      var nfaEl = el.querySelector('#rx-nfa');
      var traceEl = el.querySelector('#rx-trace');
      var pipelineEl = el.querySelector('#rx-pipeline');
      var samplesEl = el.querySelector('#rx-samples');

      samplesEl.innerHTML = SAMPLES.map(function (s, i) {
        return '<button class="linkbtn" data-sample="' + i + '">' + esc(s.label) + '</button>';
      }).join(' · ');

      function labelChar(c) {
        if (c === ' ') return '␠';
        if (c === '\t') return '⇥';
        return c;
      }

      function render() {
        var pattern = patEl.value;
        var input = inEl.value;
        var info;
        try {
          info = analyze(pattern, input);
        } catch (e) {
          if (!(e instanceof RegexError)) throw e;
          verdictEl.className = 'verdict err';
          verdictEl.textContent = 'SYNTAX ERROR — ' + e.message;
          dfaBody.innerHTML = '';
          nfaEl.innerHTML = '';
          traceEl.innerHTML = '';
          pipelineEl.textContent = 'parser: ' + e.message;
          return;
        }
        var r = info.result;
        verdictEl.className = 'verdict ' + (r.accepted ? 'accept' : 'reject');
        verdictEl.innerHTML = '<span class="verdict-big">' + (r.accepted ? 'ACCEPT' : 'REJECT') + '</span>' +
          '<span class="verdict-sub">' + esc('/' + pattern + '/') + ' on ' + esc(JSON.stringify(input)) + '</span>';

        // DFA table
        var cols = info.alphabet;
        var html = '<tr><th class="st">state</th><th>set</th>' + cols.map(function (c) { return '<th>' + esc(labelChar(c)) + '</th>'; }).join('') + '</tr>';
        for (var s = 0; s < info.dfa.sets.length; s++) {
          var isFinal = r.finalState === s;
          html += '<tr class="' + (isFinal ? 'final-row' : '') + '"><td class="st">' + (info.dfa.accepting[s] ? '*' : ' ') + 'q' + s +
            (s === 0 ? ' <span class="dim">start</span>' : '') + '</td>' +
            '<td class="dim">{' + info.dfa.sets[s].join(',') + '}</td>';
          for (var ci = 0; ci < cols.length; ci++) {
            var code = cols[ci].charCodeAt(0);
            var to = info.dfa.trans[s][code];
            html += '<td' + (isFinal && to === -1 ? '' : '') + '>' + (to === -1 ? '<span class="dim">—</span>' : 'q' + to) + '</td>';
          }
          html += '</tr>';
        }
        dfaBody.innerHTML = html;

        // NFA list
        var nh = '';
        for (var n = 0; n < info.nfa.trans.length; n++) {
          var ts = info.nfa.trans[n];
          var marker = '';
          if (n === info.nfa.start) marker += ' <span class="badge">start</span>';
          if (n === info.nfa.accept) marker += ' <span class="badge acc">accept</span>';
          var edges = ts.map(function (t) {
            var lbl = t.sym === null ? 'ε' : "'" + esc(labelChar(t.sym)) + "'";
            return '<span class="edge">' + lbl + ' → ' + t.to + '</span>';
          }).join(' ');
          if (!edges) edges = '<span class="dim">(no outgoing)</span>';
          nh += '<div class="nfa-row' + (n === info.nfa.start ? ' start' : '') + '"><span class="nfa-state">s' + n + marker + '</span><span class="nfa-edges">' + edges + '</span></div>';
        }
        nfaEl.innerHTML = nh;

        // trace
        var th = '<div class="trace-line">';
        r.trace.forEach(function (t, idx) {
          if (idx > 0) {
            th += '<span class="trace-ch">—' + esc(labelChar(t.ch)) + '→</span>';
          }
          if (t.state === -1) th += '<span class="state dead">DEAD</span>';
          else th += '<span class="state' + (info.dfa.accepting[t.state] ? ' acc' : '') + '">q' + t.state + '</span>';
        });
        th += '</div>';
        if (r.failedAt !== -1) {
          th += '<div class="dim">no DFA transition at position ' + r.failedAt + ' (' + JSON.stringify(input[r.failedAt]) + ') → implicit dead state → reject</div>';
        } else if (r.accepted) {
          th += '<div class="dim">ended in accepting state q' + r.finalState + '</div>';
        } else {
          th += '<div class="dim">ended in non-accepting state q' + r.finalState + '</div>';
        }
        traceEl.innerHTML = th;

        var astLines = [];
        (function dump(node, depth) {
          var pad = new Array(depth + 1).join('  ');
          if (!node) { astLines.push(pad + 'ε'); return; }
          if (node.kind === 'char') astLines.push(pad + "char '" + labelChar(node.ch) + "'");
          else if (node.kind === 'epsilon') astLines.push(pad + 'epsilon');
          else if (node.kind === 'star') { astLines.push(pad + 'star'); dump(node.child, depth + 1); }
          else { astLines.push(pad + node.kind); dump(node.left, depth + 1); dump(node.right, depth + 1); }
        })(info.ast, 0);
        pipelineEl.textContent =
          'pattern : ' + pattern + '\n' +
          'AST     :\n' + astLines.join('\n') + '\n\n' +
          'NFA     : ' + info.nfa.trans.length + ' states (start s' + info.nfa.start + ', accept s' + info.nfa.accept + ')\n' +
          'DFA     : ' + info.dfa.sets.length + ' reachable states\n' +
          'result  : ' + (r.accepted ? 'ACCEPT' : 'REJECT');
      }

      function onSample(ev) {
        var idx = ev.target.getAttribute('data-sample');
        if (idx === null) return;
        var s = SAMPLES[Number(idx)];
        patEl.value = s.pattern;
        inEl.value = s.input;
        render();
      }

      function onInput() { render(); }

      el.addEventListener('click', onSample);
      el.addEventListener('input', onInput);
      render();

      return function cleanup() {
        el.removeEventListener('click', onSample);
        el.removeEventListener('input', onInput);
      };
    }
  };
})();
