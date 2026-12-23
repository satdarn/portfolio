/* BPE trainer demo: byte-pair merges over a text corpus. */
(function () {
  'use strict';
  window.PF_DEMOS = window.PF_DEMOS || {};

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function encodeUtf8(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.prototype.slice.call(new TextEncoder().encode(str));
    }
    var out = [];
    var enc = unescape(encodeURIComponent(str));
    for (var i = 0; i < enc.length; i++) out.push(enc.charCodeAt(i));
    return out;
  }

  function byteLabel(b) {
    if (b === 10) return '↵';
    if (b === 9) return '⇥';
    if (b === 32) return '␣';
    if (b < 32 || b === 127) return '\\x' + (b < 16 ? '0' : '') + b.toString(16);
    return String.fromCharCode(b);
  }

  function trainBpe(bytes, maxMerges, minFreq) {
    var tokens = bytes.slice();
    var initial = tokens.length;
    var merges = [];
    var texts = {}; // token id -> display text
    for (var b = 0; b < 256; b++) texts[b] = byteLabel(b);
    var steps = 0;

    while (merges.length < maxMerges && tokens.length > 1) {
      var counts = new Map();
      for (var i = 0; i < tokens.length - 1; i++) {
        var key = tokens[i] + ',' + tokens[i + 1];
        counts.set(key, (counts.get(key) || 0) + 1);
      }
      var bestKey = null, bestCount = 0;
      counts.forEach(function (cnt, k) {
        if (cnt > bestCount) { bestCount = cnt; bestKey = k; }
      });
      if (bestKey === null || bestCount < minFreq) break;
      var parts = bestKey.split(',');
      var l = Number(parts[0]), r = Number(parts[1]);
      var newId = 256 + merges.length;
      var out = [];
      var idx = 0;
      while (idx < tokens.length) {
        if (idx < tokens.length - 1 && tokens[idx] === l && tokens[idx + 1] === r) {
          out.push(newId);
          idx += 2;
        } else {
          out.push(tokens[idx]);
          idx += 1;
        }
      }
      texts[newId] = texts[l] + texts[r];
      merges.push({
        id: newId, l: l, r: r, count: bestCount,
        text: texts[newId], lText: texts[l], rText: texts[r]
      });
      tokens = out;
      steps++;
      if (tokens.length < 2) break;
    }
    return { tokens: tokens, merges: merges, initial: initial, steps: steps, texts: texts };
  }

  var DEFAULT_TEXT = 'The quick brown fox jumps over the lazy dog. The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs. She sells sea shells by the sea shore. How much wood would a woodchuck chuck if a woodchuck could chuck wood?';

  window.PF_DEMOS.bpe = {
    mount: function (el) {
      el.innerHTML = [
        '<div class="demo-bpe">',
        '  <div class="bpe-top">',
        '    <label class="field grow"><span class="field-label">training text</span>',
        '      <textarea id="bpe-text" class="code-edit bpe-text" rows="3" spellcheck="false" aria-label="Training text"></textarea></label>',
        '    <div class="bpe-opts">',
        '      <label class="field inline"><span class="field-label">max merges</span>',
        '        <input id="bpe-max" class="num-input" type="number" min="1" max="150" value="40"></label>',
        '      <label class="field inline"><span class="field-label">stop when pair count &lt;</span>',
        '        <input id="bpe-min" class="num-input" type="number" min="2" max="50" value="2"></label>',
        '      <button class="btn primary" id="bpe-run">&#9654; train</button>',
        '    </div>',
        '  </div>',
        '  <div class="bpe-stats" id="bpe-stats"></div>',
        '  <div class="pane-label"><span>token stream (hover a token for its id)</span><span class="dim" id="bpe-token-note"></span></div>',
        '  <div class="token-stream" id="bpe-tokens"></div>',
        '  <div class="pane-label"><span>learned merges</span><span class="dim">new_id ← [left][right] · pair count</span></div>',
        '  <div class="merge-list" id="bpe-merges"></div>',
        '</div>'
      ].join('\n');

      var textEl = el.querySelector('#bpe-text');
      var maxEl = el.querySelector('#bpe-max');
      var minEl = el.querySelector('#bpe-min');
      var runBtn = el.querySelector('#bpe-run');
      var statsEl = el.querySelector('#bpe-stats');
      var tokensEl = el.querySelector('#bpe-tokens');
      var tokenNote = el.querySelector('#bpe-token-note');
      var mergesEl = el.querySelector('#bpe-merges');
      var debounce = null;

      textEl.value = DEFAULT_TEXT;

      function render() {
        var txt = textEl.value;
        var bytes = encodeUtf8(txt);
        if (bytes.length > 3000) {
          bytes = bytes.slice(0, 3000);
          tokenNote.textContent = 'text truncated to 3000 bytes';
        } else {
          tokenNote.textContent = bytes.length + ' bytes in';
        }
        var maxM = Math.max(1, Math.min(150, Number(maxEl.value) || 40));
        var minF = Math.max(2, Math.min(50, Number(minEl.value) || 2));
        var res = trainBpe(bytes, maxM, minF);
        var ratio = res.initial ? (100 * (1 - res.tokens.length / res.initial)) : 0;
        statsEl.innerHTML =
          '<span><b>' + res.initial + '</b> bytes</span>' +
          '<span>→ <b>' + res.tokens.length + '</b> tokens</span>' +
          '<span>· <b>' + res.merges.length + '</b> merges learned</span>' +
          '<span>· <b>' + ratio.toFixed(1) + '%</b> shorter sequence</span>' +
          '<span class="dim">· vocabulary size ' + (256 + res.merges.length) + '</span>';

        // token chips (cap DOM at 600 chips)
        var limit = Math.min(res.tokens.length, 600);
        var html = '';
        for (var i = 0; i < limit; i++) {
          var id = res.tokens[i];
          var label = res.texts[id];
          if (label === undefined) label = '?';
          // show multi-byte tokens with spaces/newlines made visible
          var shown = label.replace(/ /g, '␣').replace(/\n/g, '↵').replace(/\t/g, '⇥');
          if (shown.length > 14) shown = shown.slice(0, 13) + '…';
          html += '<span class="tok ' + (id >= 256 ? 'merged' : 'byte') + '" title="token ' + id + '">' + esc(shown) + '</span>';
        }
        if (res.tokens.length > limit) html += '<span class="tok more">+' + (res.tokens.length - limit) + ' more</span>';
        tokensEl.innerHTML = html || '<span class="dim">(empty input)</span>';

        // merges
        if (!res.merges.length) {
          mergesEl.innerHTML = '<div class="dim">no pair reached the frequency threshold — lower the minimum or add more text</div>';
        } else {
          var mh = '';
          for (var m = 0; m < res.merges.length; m++) {
            var mg = res.merges[m];
            mh += '<div class="merge-row"><span class="m-id">' + mg.id + '</span>' +
              '<span class="m-arrow">←</span>' +
              '<span class="m-parts">[' + mg.l + '][' + mg.r + ']</span>' +
              '<span class="m-text">' + esc(mg.text.replace(/ /g, '␣').replace(/\n/g, '↵')) + '</span>' +
              '<span class="m-count">×' + mg.count + '</span></div>';
          }
          mergesEl.innerHTML = mh;
        }
      }

      function scheduleRender() {
        if (debounce) clearTimeout(debounce);
        debounce = setTimeout(render, 180);
      }

      function onRun() { render(); }

      el.addEventListener('input', scheduleRender);
      runBtn.addEventListener('click', onRun);
      render();

      return function cleanup() {
        if (debounce) clearTimeout(debounce);
        el.removeEventListener('input', scheduleRender);
        runBtn.removeEventListener('click', onRun);
      };
    }
  };
})();
