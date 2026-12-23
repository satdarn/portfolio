/* Glyph demo: an HTML tokenizer + tiny tree builder, inspired by the Zig lexer. */
(function () {
  'use strict';
  window.PF_DEMOS = window.PF_DEMOS || {};

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };

  function decodeEntities(s) {
    return s.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);/g, function (m, body) {
      if (body[0] === '#') {
        var code = body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
        if (!isNaN(code) && code > 0 && code <= 0x10ffff) {
          try { return String.fromCodePoint(code); } catch (e) { return m; }
        }
        return m;
      }
      return Object.prototype.hasOwnProperty.call(NAMED, body) ? NAMED[body] : m;
    });
  }

  function isWs(c) { return c === ' ' || c === '\t' || c === '\n' || c === '\r' || c === '\f'; }
  function isAlpha(c) { return /[A-Za-z]/.test(c); }

  function tokenize(html) {
    var s = String(html);
    var n = s.length;
    var i = 0;
    var tokens = [];

    function pushText(t) {
      if (!t) return;
      var last = tokens[tokens.length - 1];
      if (last && last.type === 'Character') last.data += decodeEntities(t);
      else tokens.push({ type: 'Character', data: decodeEntities(t), state: 'Data state' });
    }

    while (i < n) {
      var c = s[i];
      if (c !== '<') {
        var next = s.indexOf('<', i + 1);
        if (next === -1) next = n;
        pushText(s.slice(i, next));
        i = next;
        continue;
      }
      // comment
      if (s.substr(i, 4) === '<!--') {
        var endC = s.indexOf('-->', i + 4);
        var cdata = endC === -1 ? s.slice(i + 4) : s.slice(i + 4, endC);
        tokens.push({ type: 'Comment', data: cdata, state: 'Comment state' });
        i = endC === -1 ? n : endC + 3;
        continue;
      }
      // doctype
      if (/^<!doctype/i.test(s.slice(i, i + 9))) {
        var endD = s.indexOf('>', i);
        var inD = endD === -1 ? s.slice(i + 2) : s.slice(i + 2, endD);
        var name = (inD.trim().split(/\s+/)[1] || 'html').toLowerCase();
        tokens.push({ type: 'Doctype', name: name, state: 'DOCTYPE state' });
        i = endD === -1 ? n : endD + 1;
        continue;
      }
      // CDATA
      if (s.substr(i, 9) === '<![CDATA[') {
        var endCd = s.indexOf(']]>', i + 9);
        var cd = endCd === -1 ? s.slice(i + 9) : s.slice(i + 9, endCd);
        tokens.push({ type: 'CDATA', data: cd, state: 'CDATA section state' });
        i = endCd === -1 ? n : endCd + 3;
        continue;
      }
      // end tag
      if (s[i + 1] === '/' && isAlpha(s[i + 2] || '')) {
        var j = i + 2;
        while (j < n && !isWs(s[j]) && s[j] !== '>' && s[j] !== '/') j++;
        var ename = s.slice(i + 2, j).toLowerCase();
        var gt = s.indexOf('>', j);
        var extra = gt === -1 ? '' : s.slice(j, gt).trim();
        tokens.push({ type: 'EndTag', name: ename, junk: extra, state: 'End tag open → tag name' });
        i = gt === -1 ? n : gt + 1;
        continue;
      }
      // start tag
      if (isAlpha(s[i + 1] || '')) {
        var k = i + 1;
        while (k < n && !isWs(s[k]) && s[k] !== '>' && s[k] !== '/') k++;
        var tagName = s.slice(i + 1, k).toLowerCase();
        var attrs = [];
        var selfClosing = false;
        while (k < n) {
          while (k < n && isWs(s[k])) k++;
          if (k >= n) break;
          if (s[k] === '>') { k++; break; }
          if (s[k] === '/') {
            if (s[k + 1] === '>') { selfClosing = true; k += 2; break; }
            k++; continue;
          }
          // attribute name
          var an = k;
          while (k < n && !isWs(s[k]) && s[k] !== '=' && s[k] !== '>' && s[k] !== '/') k++;
          var attrName = s.slice(an, k).toLowerCase();
          while (k < n && isWs(s[k])) k++;
          var value = '';
          if (s[k] === '=') {
            k++;
            while (k < n && isWs(s[k])) k++;
            if (s[k] === '"' || s[k] === "'") {
              var q = s[k++];
              var vstart = k;
              while (k < n && s[k] !== q) k++;
              value = s.slice(vstart, k);
              if (k < n) k++;
            } else {
              var vstart2 = k;
              while (k < n && !isWs(s[k]) && s[k] !== '>') k++;
              value = s.slice(vstart2, k);
            }
          }
          if (attrName) attrs.push({ name: attrName, value: decodeEntities(value) });
        }
        tokens.push({ type: 'StartTag', name: tagName, attrs: attrs, selfClosing: selfClosing, state: 'Tag open → tag name → attribute states' });
        i = k;
        continue;
      }
      // lone '<' is text
      pushText('<');
      i++;
    }
    tokens.push({ type: 'EOF', state: 'Data state' });
    return tokens;
  }

  var VOID = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, param: 1, source: 1, track: 1, wbr: 1 };

  function buildTree(tokens) {
    var root = { type: 'document', name: '#document', attrs: [], children: [] };
    var stack = [root];
    function top() { return stack[stack.length - 1]; }
    tokens.forEach(function (t) {
      if (t.type === 'StartTag') {
        var el = { type: 'element', name: t.name, attrs: t.attrs || [], children: [] };
        top().children.push(el);
        if (!t.selfClosing && !VOID[t.name]) stack.push(el);
      } else if (t.type === 'EndTag') {
        var found = -1;
        for (var idx = stack.length - 1; idx >= 1; idx--) {
          if (stack[idx].name === t.name) { found = idx; break; }
        }
        if (found !== -1) stack.length = found;
      } else if (t.type === 'Character') {
        if (t.data === '') return;
        var kids = top().children;
        var last = kids[kids.length - 1];
        if (last && last.type === 'text') last.data += t.data;
        else kids.push({ type: 'text', data: t.data });
      } else if (t.type === 'Comment') {
        top().children.push({ type: 'comment', data: t.data });
      }
    });
    return root;
  }

  function renderTree(node, depth, out) {
    var pad = new Array(depth + 1).join('  ');
    if (node.type === 'document') {
      out.push('<span class="dim">#document</span>');
      node.children.forEach(function (ch) { renderTree(ch, depth + 1, out); });
    } else if (node.type === 'element') {
      var attrs = node.attrs.map(function (a) { return ' <span class="t-attr">' + esc(a.name) + '</span>="<span class="t-val">' + esc(a.value) + '</span>"'; }).join('');
      out.push(pad + '<span class="t-punct">&lt;</span><span class="t-tag">' + esc(node.name) + '</span>' + attrs + '<span class="t-punct">&gt;</span>');
      node.children.forEach(function (ch) { renderTree(ch, depth + 1, out); });
    } else if (node.type === 'text') {
      var txt = node.data.replace(/\s+/g, ' ').trim();
      if (txt === '') return;
      if (txt.length > 60) txt = txt.slice(0, 57) + '…';
      out.push(pad + '<span class="dim">"</span>' + esc(txt) + '<span class="dim">"</span>');
    } else if (node.type === 'comment') {
      out.push(pad + '<span class="t-comment">&lt;!-- ' + esc(node.data.trim()) + ' --&gt;</span>');
    }
  }

  var SAMPLE = '<!DOCTYPE html>\n<html>\n  <head>\n    <title>satdarn</title>\n  </head>\n  <body>\n    <!-- a toy browser in progress -->\n    <h1 class="big">hello, world</h1>\n    <p id=note>glyph &amp; html &lt;3</p>\n    <img src="cat.png" alt="a cat">\n  </body>\n</html>';

  window.PF_DEMOS.glyph = {
    mount: function (el) {
      el.innerHTML = [
        '<div class="demo-glyph">',
        '  <label class="field"><span class="field-label">html input</span>',
        '    <textarea id="gl-html" class="code-edit gl-html" rows="7" spellcheck="false" aria-label="HTML input"></textarea></label>',
        '  <div class="gl-stats" id="gl-stats"></div>',
        '  <div class="gl-grid">',
        '    <div class="gl-pane">',
        '      <div class="pane-label"><span>token stream</span><span class="dim" id="gl-token-note"></span></div>',
        '      <div class="gl-tokens" id="gl-tokens"></div>',
        '    </div>',
        '    <div class="gl-pane">',
        '      <div class="pane-label"><span>DOM tree</span><span class="dim">stack-based tree builder</span></div>',
        '      <pre class="demo-out gl-tree" id="gl-tree"></pre>',
        '    </div>',
        '  </div>',
        '  <div class="dim vis-note">JS subset of glyph: tags, attributes, comments, DOCTYPE, CDATA, entities, text. The real glyph is a Zig WHATWG-style state machine (~50 lexer states) with a Zig parser.</div>',
        '</div>'
      ].join('\n');

      var htmlEl = el.querySelector('#gl-html');
      var statsEl = el.querySelector('#gl-stats');
      var tokensEl = el.querySelector('#gl-tokens');
      var tokenNote = el.querySelector('#gl-token-note');
      var treeEl = el.querySelector('#gl-tree');
      var timer = null;

      htmlEl.value = SAMPLE;

      function render() {
        var src = htmlEl.value;
        var tokens = tokenize(src);
        var counts = { StartTag: 0, EndTag: 0, Character: 0, Comment: 0, Doctype: 0, CDATA: 0, EOF: 0 };
        tokens.forEach(function (t) { counts[t.type] = (counts[t.type] || 0) + 1; });
        statsEl.innerHTML =
          '<span><b>' + tokens.length + '</b> tokens</span>' +
          '<span>· <b>' + (counts.StartTag + counts.EndTag) + '</b> tags</span>' +
          '<span>· <b>' + counts.Character + '</b> text</span>' +
          '<span>· <b>' + counts.Comment + '</b> comment(s)</span>' +
          '<span>· <b>' + counts.Doctype + '</b> doctype</span>';

        var limit = Math.min(tokens.length, 120);
        var html = '';
        for (var i = 0; i < limit; i++) {
          var t = tokens[i];
          var cls = 'tok-' + t.type.toLowerCase();
          var detail = '';
          if (t.type === 'StartTag') {
            detail = '&lt;' + esc(t.name) + '&gt;';
            (t.attrs || []).forEach(function (a) {
              detail += ' <span class="dim">' + esc(a.name) + '</span>="<span class="t-val">' + esc(a.value) + '</span>"';
            });
            if (t.selfClosing) detail += ' <span class="dim">/</span>';
          } else if (t.type === 'EndTag') {
            detail = '&lt;/' + esc(t.name) + '&gt;';
          } else if (t.type === 'Character') {
            var d = t.data.replace(/\s+/g, ' ');
            if (d.length > 46) d = d.slice(0, 43) + '…';
            detail = '<span class="dim">"</span>' + esc(d) + '<span class="dim">"</span>';
          } else if (t.type === 'Comment') {
            detail = '&lt;!-- ' + esc(t.data.trim().slice(0, 40)) + ' --&gt;';
          } else if (t.type === 'Doctype') {
            detail = '&lt;!DOCTYPE ' + esc(t.name) + '&gt;';
          } else if (t.type === 'CDATA') {
            detail = esc(t.data.slice(0, 40));
          } else {
            detail = '<span class="dim">end of input</span>';
          }
          html += '<div class="gl-token ' + cls + '">' +
            '<span class="gl-idx">' + String(i).padStart(2, '0') + '</span>' +
            '<span class="gl-type">' + t.type + '</span>' +
            '<span class="gl-detail">' + detail + '</span>' +
            '</div>';
        }
        if (tokens.length > limit) html += '<div class="dim gl-more">… ' + (tokens.length - limit) + ' more tokens</div>';
        tokensEl.innerHTML = html;
        tokenNote.textContent = tokens.length > limit ? 'showing first ' + limit : tokens.length + ' total';

        var root = buildTree(tokens);
        var out = [];
        renderTree(root, 0, out);
        treeEl.innerHTML = out.join('\n');
      }

      function onInput() {
        if (timer) clearTimeout(timer);
        timer = setTimeout(render, 120);
      }

      htmlEl.addEventListener('input', onInput);
      render();

      return function cleanup() {
        if (timer) clearTimeout(timer);
        htmlEl.removeEventListener('input', onInput);
      };
    }
  };

  // Expose the core for tests without cluttering the window too much.
  window.PF_DEMOS.glyph._tokenize = tokenize;
  window.PF_DEMOS.glyph._buildTree = buildTree;
})();
