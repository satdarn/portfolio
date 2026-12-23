/* Sorting visualizer demo (bubble sort, bars, red comparison highlights). */
(function () {
  'use strict';
  window.PF_DEMOS = window.PF_DEMOS || {};

  window.PF_DEMOS.vis = {
    mount: function (el) {
      el.innerHTML = [
        '<div class="demo-vis">',
        '  <div class="vis-controls">',
        '    <button class="btn primary" data-vis="sort" id="vis-sort">&#9654; sort</button>',
        '    <button class="btn" data-vis="shuffle">shuffle</button>',
        '    <label class="field inline"><span class="field-label">bars</span>',
        '      <select id="vis-count" class="select-input">',
        '        <option value="25">25</option>',
        '        <option value="40" selected>40</option>',
        '        <option value="100">100</option>',
        '      </select></label>',
        '    <label class="field inline speed"><span class="field-label">delay <span id="vis-delay-val">8</span> ms</span>',
        '      <input id="vis-speed" type="range" min="2" max="200" step="1" value="8" aria-label="Delay between steps in milliseconds"></label>',
        '  </div>',
        '  <div class="vis-chart" id="vis-chart" aria-label="Animated bar chart of numbers being sorted" role="img"></div>',
        '  <div class="vis-status">',
        '    <span id="vis-state">bubble sort · comparisons: <b id="vis-comps">0</b> · swaps: <b id="vis-swaps">0</b></span>',
        '    <span class="dim">red = pair being compared / swapped</span>',
        '  </div>',
        '  <div class="dim vis-note">The original vis is a C++/raylib app: 100 bars, SPACE starts bubble sort, R reshuffles. This is a browser recreation of the same algorithm.</div>',
        '</div>'
      ].join('\n');

      var chartEl = el.querySelector('#vis-chart');
      var sortBtn = el.querySelector('#vis-sort');
      var countEl = el.querySelector('#vis-count');
      var speedEl = el.querySelector('#vis-speed');
      var delayVal = el.querySelector('#vis-delay-val');
      var stateEl = el.querySelector('#vis-state');
      var compsEl = el.querySelector('#vis-comps');
      var swapsEl = el.querySelector('#vis-swaps');

      var data = [];
      var bars = [];
      var n = 40;
      var comps = 0, swaps = 0;
      var i = 0, j = 0, phase = 'compare', needSwap = false;
      var cmpA = -1, cmpB = -1;
      var sorting = false;
      var timer = null;

      function shuffle() {
        data = [];
        for (var k = 1; k <= n; k++) data.push(k);
        for (var s = data.length - 1; s > 0; s--) {
          var r = Math.floor(Math.random() * (s + 1));
          var t = data[s]; data[s] = data[r]; data[r] = t;
        }
      }

      function buildBars() {
        chartEl.innerHTML = '';
        bars = [];
        for (var b = 0; b < n; b++) {
          var d = document.createElement('div');
          d.className = 'vis-bar';
          chartEl.appendChild(d);
          bars.push(d);
        }
        drawBars();
      }

      function drawBars() {
        for (var b = 0; b < n; b++) {
          bars[b].style.height = (data[b] / n * 100) + '%';
          bars[b].className = 'vis-bar' + (b === cmpA || b === cmpB ? ' cmp' : '');
        }
      }

      function updateStatus(text) {
        compsEl.textContent = comps;
        swapsEl.textContent = swaps;
        stateEl.firstChild.nodeValue = (text || 'bubble sort') + ' · comparisons: ';
      }

      function stop() {
        sorting = false;
        if (timer) { clearTimeout(timer); timer = null; }
        sortBtn.innerHTML = '&#9654; sort';
      }

      function resetRun(newShuffle) {
        stop();
        cmpA = cmpB = -1;
        i = 0; j = 0; phase = 'compare'; needSwap = false;
        comps = 0; swaps = 0;
        if (newShuffle) shuffle();
        buildBars();
        updateStatus('paused');
      }

      function currentDelay() {
        return Math.max(2, Number(speedEl.value) || 8);
      }

      /* One bubble-sort step; returns the delay until the next step. */
      function advance() {
        if (i >= n - 1) {
          cmpA = cmpB = -1;
          stop();
          drawBars();
          updateStatus('sorted');
          return 0;
        }
        if (phase === 'compare') {
          cmpA = j; cmpB = j + 1;
          comps++;
          needSwap = data[j] > data[j + 1];
          if (needSwap) {
            phase = 'swap';
            return currentDelay();
          }
          // no swap: hold the comparison for one beat, then move on
          phase = 'advance';
          return currentDelay();
        }
        if (phase === 'swap') {
          var tmp = data[j]; data[j] = data[j + 1]; data[j + 1] = tmp;
          swaps++;
          phase = 'advance';
          return Math.max(2, Math.round(currentDelay() * 0.75));
        }
        // advance
        j++;
        if (j > n - 2 - i) { i++; j = 0; }
        phase = 'compare';
        if (i >= n - 1) {
          cmpA = cmpB = -1;
          stop();
          drawBars();
          updateStatus('sorted');
          return 0;
        }
        return 0; // immediately show the next comparison
      }

      function tick() {
        if (!sorting) return;
        var delay;
        // Consume zero-delay steps (e.g. moving to the next pair) immediately
        // instead of paying the browser's nested-timer clamp for each one.
        do {
          delay = advance();
          if (!sorting) break;
        } while (delay === 0);
        drawBars();
        updateStatus();
        if (!sorting) return;
        timer = setTimeout(tick, delay);
      }

      function start() {
        if (sorting) return;
        if (i >= n - 1) {
          // already finished: reshuffle before running again
          resetRun(true);
        }
        sorting = true;
        sortBtn.innerHTML = '&#10074;&#10074; pause';
        updateStatus();
        tick();
      }

      function toggleSort() {
        if (sorting) {
          stop();
          updateStatus('paused');
        } else start();
      }

      function onCountChange() {
        n = Number(countEl.value) || 40;
        resetRun(true);
        start();
      }

      function onSpeed() {
        delayVal.textContent = speedEl.value;
      }

      function onClick(ev) {
        var btn = ev.target.closest('[data-vis]');
        if (!btn) return;
        if (btn.getAttribute('data-vis') === 'sort') toggleSort();
        else if (btn.getAttribute('data-vis') === 'shuffle') resetRun(true);
      }

      el.addEventListener('click', onClick);
      countEl.addEventListener('change', onCountChange);
      speedEl.addEventListener('input', onSpeed);

      n = Number(countEl.value) || 40;
      resetRun(true);
      updateStatus('idle');
      // Auto-start shortly after opening so the demo is alive immediately.
      timer = setTimeout(function () { start(); }, 500);

      return function cleanup() {
        stop();
        el.removeEventListener('click', onClick);
        countEl.removeEventListener('change', onCountChange);
        speedEl.removeEventListener('input', onSpeed);
      };
    }
  };
})();
