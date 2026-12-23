/* Ego emulator demo: editor + controls + registers + listing. */
(function () {
  'use strict';
  window.PF_DEMOS = window.PF_DEMOS || {};

  var PRINT_HELPER = [
    '; print_u32_ln: print unsigned a0 in decimal, then a newline.',
    '; expects t1 = UART base (0xFFFF0000); clobbers s1, s2, t2, a0.',
    'print_u32_ln:',
    '        li      s1, 0               ; digit count',
    '        li      s2, 10',
    '        bnez    a0, div_loop',
    "        li      t2, 48              ; '0'",
    '        sb      t2, 4(t1)',
    '        j       newline',
    'div_loop:',
    '        beqz    a0, emit_loop',
    '        remu    t2, a0, s2          ; digit = n % 10',
    '        divu    a0, a0, s2          ; n /= 10',
    '        addi    t2, t2, 48          ; to ASCII',
    '        addi    sp, sp, -4',
    '        sw      t2, 0(sp)           ; push digit',
    '        addi    s1, s1, 1',
    '        j       div_loop',
    'emit_loop:',
    '        beqz    s1, newline',
    '        lw      t2, 0(sp)',
    '        addi    sp, sp, 4           ; pop digit',
    '        sb      t2, 4(t1)           ; UART_TX',
    '        addi    s1, s1, -1',
    '        j       emit_loop',
    'newline:',
    '        li      t2, 10',
    '        sb      t2, 4(t1)',
    '        ret'
  ].join('\n');

  var PROGRAMS = {
    hello: [
      '; hello.s -- write a string to the memory-mapped UART',
      '        .data',
      'msg:    .asciz "hello, ego\\n"',
      '',
      '        .text',
      '        .globl _start',
      '_start:',
      '        la      t0, msg             ; t0 = &msg (auipc + addi)',
      '        lui     t1, 0xFFFF0         ; t1 = 0xFFFF0000 (UART base)',
      'print_loop:',
      '        lbu     t2, 0(t0)',
      '        beqz    t2, done',
      '        sb      t2, 4(t1)           ; UART_TX = byte',
      '        addi    t0, t0, 1',
      '        j       print_loop',
      'done:',
      '        li      a0, 0',
      '        halt'
    ].join('\n'),

    factorial: [
      '; factorial.s -- compute 10! and print it over the UART',
      '        .text',
      '        .globl _start',
      '_start:',
      '        lui     t1, 0xFFFF0         ; UART base 0xFFFF0000',
      '        li      a1, 10              ; n = 10',
      '        li      a0, 1               ; acc = 1',
      'fact_loop:',
      '        beqz    a1, fact_done',
      '        mul     a0, a0, a1          ; acc *= n',
      '        addi    a1, a1, -1          ; n -= 1',
      '        j       fact_loop',
      'fact_done:',
      '        call    print_u32_ln        ; print acc as decimal + newline',
      '        li      a0, 0',
      '        halt',
      '',
      PRINT_HELPER
    ].join('\n'),

    sum: [
      '; sum.s -- sum 1..100 and print the result over the UART',
      '        .text',
      '        .globl _start',
      '_start:',
      '        lui     t1, 0xFFFF0         ; UART base',
      '        li      t0, 1               ; i = 1',
      '        li      a0, 0               ; sum = 0',
      '        li      a1, 100             ; limit',
      'loop:',
      '        add     a0, a0, t0          ; sum += i',
      '        addi    t0, t0, 1           ; i += 1',
      '        bge     a1, t0, loop        ; while limit >= i',
      '        call    print_u32_ln',
      '        li      a0, 0',
      '        halt',
      '',
      PRINT_HELPER
    ].join('\n')
  };

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  window.PF_DEMOS.ego = {
    mount: function (el) {
      var Core = window.EgoCore;
      el.innerHTML = [
        '<div class="demo-ego">',
        '  <div class="demo-toolbar">',
        '    <div class="preset-row"><span class="dim">presets:</span>',
        '      <button class="btn sm" data-preset="hello">hello.s</button>',
        '      <button class="btn sm" data-preset="factorial">factorial.s</button>',
        '      <button class="btn sm" data-preset="sum">sum.s</button>',
        '    </div>',
        '    <div class="run-row">',
        '      <button class="btn primary" data-action="run">&#9654; assemble &amp; run</button>',
        '      <button class="btn" data-action="step">step</button>',
        '      <button class="btn" data-action="reset">reset</button>',
        '    </div>',
        '  </div>',
        '  <div class="ego-grid">',
        '    <div class="ego-pane">',
        '      <div class="pane-label"><span>source — ego assembly</span><span class="dim">Ctrl+Enter = run</span></div>',
        '      <textarea id="ego-src" class="code-edit" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Ego assembly source"></textarea>',
        '      <div class="ego-status" id="ego-status" role="status">ready</div>',
        '    </div>',
        '    <div class="ego-pane">',
        '      <div class="pane-label"><span>UART output</span><span class="dim" id="ego-steps"></span></div>',
        '      <pre class="demo-out ego-out" id="ego-out" aria-live="polite"></pre>',
        '      <div class="pane-label"><span>registers</span><span class="dim">32-bit · r0 hardwired zero</span></div>',
        '      <div class="reg-grid" id="ego-regs"></div>',
        '      <div class="pane-label"><span>machine code</span><span class="dim">addr · word · disassembly</span></div>',
        '      <div class="listing-wrap"><table class="listing" id="ego-listing"><tbody></tbody></table></div>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join('\n');

      var ta = el.querySelector('#ego-src');
      var statusEl = el.querySelector('#ego-status');
      var stepsEl = el.querySelector('#ego-steps');
      var outEl = el.querySelector('#ego-out');
      var regsEl = el.querySelector('#ego-regs');
      var listBody = el.querySelector('#ego-listing tbody');
      var image = null;
      var machine = null;
      var prevRegs = null;
      var lastChanged = [];

      ta.value = PROGRAMS.factorial;

      function setStatus(kind, text) {
        statusEl.className = 'ego-status ' + (kind || '');
        statusEl.textContent = text;
      }

      function renderRegs(changed) {
        var html = '';
        for (var i = 0; i < 16; i++) {
          var val = machine.regs[i];
          var isChanged = changed && changed.indexOf(i) !== -1;
          html += '<div class="reg' + (isChanged ? ' changed' : '') + '">' +
            '<span class="reg-name">' + Core.REG_NAMES[i] + '</span>' +
            '<span class="reg-hex">' + Core.hex32(val) + '</span>' +
            '<span class="reg-dec">' + (val === 0 ? '' : (val | 0)) + '</span>' +
            '</div>';
        }
        regsEl.innerHTML = html;
      }

      function renderListing() {
        if (!image || !image.listing.length) {
          listBody.innerHTML = '<tr><td class="dim">no instructions</td></tr>';
          return;
        }
        var curPc = machine && !machine.halted ? (machine.pc >>> 0) : -1;
        var html = '';
        for (var i = 0; i < image.listing.length; i++) {
          var l = image.listing[i];
          var cur = l.addr === curPc ? ' class="cur"' : '';
          html += '<tr' + cur + '><td class="l-addr">' + Core.hex32(l.addr).slice(8) + '</td>' +
            '<td class="l-word">' + Core.hex32(l.word).slice(2) + '</td>' +
            '<td class="l-text">' + esc(l.text) + '</td></tr>';
        }
        listBody.innerHTML = html;
      }

      function renderOutput() {
        var text = machine ? machine.uart : '';
        outEl.textContent = text === '' ? '—' : text;
        if (text === '') outEl.classList.add('is-empty'); else outEl.classList.remove('is-empty');
        stepsEl.textContent = machine ? (machine.steps + ' steps') : '';
      }

      function renderAll(changed) {
        renderOutput();
        if (machine) {
          renderRegs(changed);
          renderListing();
        } else {
          regsEl.innerHTML = '';
          listBody.innerHTML = '';
        }
      }

      function assembleOnly() {
        var res = Core.assemble(ta.value);
        if (!res.ok) {
          image = null;
          machine = null;
          setStatus('err', 'ASSEMBLY ERROR — ' + res.error);
          renderAll();
          return false;
        }
        image = res;
        machine = new Core.Machine(res);
        prevRegs = null;
        lastChanged = [];
        setStatus('ok', 'assembled · ' + res.listing.length + ' instructions · ' +
          (res.textBytes + res.dataBytes) + ' bytes (text @ 0x0, data @ 0x4000) · reset');
        renderAll();
        return true;
      }

      function describeEnd(result) {
        if (machine.error) {
          setStatus('err', 'FAULT · ' + machine.error + ' · after ' + machine.steps + ' steps');
        } else if (machine.halted) {
          if (machine.exitCode !== null) {
            setStatus('ok', 'HALT · exit status a0&0xFF = ' + machine.exitCode + ' · ' + machine.steps + ' steps');
          } else {
            setStatus('ok', 'stopped by poweroff · ' + machine.steps + ' steps');
          }
        } else if (result && result.timedOut) {
          setStatus('warn', 'STEP LIMIT reached (' + result.ran + ' steps) · paused at pc ' + Core.hex32(machine.pc));
        } else {
          setStatus('ok', 'paused at pc ' + Core.hex32(machine.pc) + ' · ' + machine.steps + ' steps');
        }
      }

      function run() {
        if (!assembleOnly()) return;
        var result = machine.run(500000);
        lastChanged = [];
        describeEnd(result);
        renderAll();
      }

      function step() {
        if (!machine || machine.halted) {
          if (!assembleOnly()) return;
        }
        prevRegs = new Int32Array(machine.regs);
        var beforePc = machine.pc;
        var lastWord = machine.last ? machine.last.word : null;
        machine.step();
        lastChanged = [];
        for (var i = 1; i < 16; i++) {
          if (prevRegs[i] !== machine.regs[i]) lastChanged.push(i);
        }
        if (machine.error) {
          setStatus('err', 'FAULT · ' + machine.error);
        } else if (machine.halted) {
          describeEnd();
        } else {
          var w = (lastWord === null ? '????????' : Core.hex32(lastWord).slice(2));
          setStatus('ok', 'executed ' + Core.hex32(beforePc) + ' [' + w + '] → pc ' + Core.hex32(machine.pc) + ' · ' + machine.steps + ' steps');
        }
        renderAll(lastChanged);
      }

      function reset() {
        assembleOnly();
      }

      function onPreset(ev) {
        var id = ev.target.getAttribute('data-preset');
        if (!id || !PROGRAMS[id]) return;
        ta.value = PROGRAMS[id];
        run();
      }

      function onAction(ev) {
        var act = ev.target.getAttribute('data-action');
        if (act === 'run') run();
        else if (act === 'step') step();
        else if (act === 'reset') reset();
      }

      function onTaKey(ev) {
        if (ev.key === 'Tab') {
          ev.preventDefault();
          var s = ta.selectionStart, e = ta.selectionEnd;
          ta.value = ta.value.slice(0, s) + '        ' + ta.value.slice(e);
          ta.selectionStart = ta.selectionEnd = s + 8;
        } else if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') {
          ev.preventDefault();
          run();
        }
      }

      function onClick(ev) {
        if (ev.target.closest('[data-preset]')) onPreset(ev);
        else if (ev.target.closest('[data-action]')) onAction(ev);
      }

      el.addEventListener('click', onClick);
      ta.addEventListener('keydown', onTaKey);

      // Start with factorial assembled and run so the window is never empty.
      run();

      return function cleanup() {
        el.removeEventListener('click', onClick);
        ta.removeEventListener('keydown', onTaKey);
      };
    }
  };
})();
