/*
 * ego-core.js — a browser port of the Ego ISA (spec v0.1) with a two-pass
 * assembler and a small emulator. Mirrors the encoding in github.com/satdarn/ego
 * (src/isa/encode.zig, src/emu/*). Written as a plain script so the site works
 * from file:// and needs no build step.
 */
(function (root) {
  'use strict';

  var MEM_SIZE = 65536;          // browser demo RAM (0x00000000 .. 0x0000FFFF)
  var RAM_TOP = MEM_SIZE;        // initial sp
  var DATA_BASE = 0x4000;        // where .data/.bss live in this port
  var UART_BASE = 0xFFFF0000;
  var POWEROFF = 0xFFFF0FFC;

  var REG_NAMES = [
    'zero', 'ra', 'sp', 'fp', 's0', 'a0', 'a1', 'a2',
    'a3', 'a4', 'a5', 't0', 't1', 't2', 's1', 's2'
  ];
  var REG_BY_NAME = {};
  REG_NAMES.forEach(function (n, i) {
    REG_BY_NAME[n] = i;
    REG_BY_NAME['r' + i] = i;
    if (i === 0) REG_BY_NAME.zero = 0;
  });

  var R_OPS = {
    add: 0, sub: 1, and: 2, or: 3, xor: 4, slt: 5, sltu: 6, mul: 7,
    div: 8, divu: 9, rem: 10, remu: 11, sll: 12, srl: 13, sra: 14
  };
  var I_OPS = { addi: 0, andi: 1, ori: 2, xori: 3, slti: 4, sltiu: 5 };
  var SHIFT_I = { slli: 0, srli: 1, srai: 2 };
  var LOADS = { lb: 0, lh: 1, lw: 2, lbu: 3, lhu: 4 };
  var STORES = { sb: 0, sh: 1, sw: 2 };
  var BRANCHES = { beq: 0, bne: 1, blt: 2, bge: 3, bltu: 4, bgeu: 5 };
  var CSR_OPS = { csrrw: 4, csrrs: 5, csrrc: 6 };
  var CSR_NAMES = {
    mstatus: 0, mepc: 1, mcause: 2, mtvec: 3, mie: 4, mip: 5, mtval: 6, mscratch: 7
  };

  function AssemblyError(message, line) {
    this.name = 'AssemblyError';
    this.message = message;
    this.line = line || 0;
  }
  AssemblyError.prototype = Object.create(Error.prototype);

  function AsmError(msg, line) {
    throw new AssemblyError((line ? 'line ' + line + ': ' : '') + msg, line);
  }

  function stripComment(line) {
    var quote = null;
    for (var i = 0; i < line.length; i++) {
      var c = line[i];
      if (quote) {
        if (c === '\\') { i++; continue; }
        if (c === quote) quote = null;
      } else if (c === '"' || c === "'") {
        quote = c;
      } else if (c === ';') {
        return line.slice(0, i);
      }
    }
    return line;
  }

  function splitOperands(str) {
    var out = [];
    var cur = '';
    var quote = null;
    var depth = 0;
    for (var i = 0; i < str.length; i++) {
      var c = str[i];
      if (quote) {
        cur += c;
        if (c === '\\' && i + 1 < str.length) { cur += str[++i]; continue; }
        if (c === quote) quote = null;
      } else if (c === '"' || c === "'") {
        quote = c;
        cur += c;
      } else if (c === '(') {
        depth++; cur += c;
      } else if (c === ')') {
        depth--; cur += c;
      } else if ((c === ',' || /\s/.test(c)) && depth === 0) {
        if (cur.trim() !== '') out.push(cur.trim());
        cur = '';
      } else {
        cur += c;
      }
    }
    if (cur.trim() !== '') out.push(cur.trim());
    return out;
  }

  function unescapeChar(c) {
    switch (c) {
      case 'n': return 10;
      case 't': return 9;
      case 'r': return 13;
      case '0': return 0;
      case '\\': return 92;
      case '"': return 34;
      case "'": return 39;
      case 'x': return -1; // handled separately
      default: return c.charCodeAt(0);
    }
  }

  function parseStringLiteral(tok, line) {
    if (!tok || tok[0] !== '"') AsmError('expected a string literal', line);
    var out = [];
    var i = 1;
    while (i < tok.length) {
      var c = tok[i];
      if (c === '"') {
        if (i !== tok.length - 1) AsmError('unexpected text after string literal', line);
        return out;
      }
      if (c === '\\') {
        i++;
        var e = tok[i];
        if (e === 'x') {
          var hex = tok.substr(i + 1, 2);
          if (!/^[0-9a-fA-F]{2}$/.test(hex)) AsmError('bad \\x escape', line);
          out.push(parseInt(hex, 16));
          i += 3;
          continue;
        }
        if (e === undefined) AsmError('unterminated escape', line);
        out.push(unescapeChar(e));
        i++;
        continue;
      }
      out.push(c.charCodeAt(0) & 0xff);
      i++;
    }
    AsmError('unterminated string literal', line);
  }

  function parseImmediate(tok, symbols, line) {
    if (tok === undefined || tok === '') AsmError('missing immediate', line);
    var t = tok.trim();
    if (t[0] === "'") {
      if (t.length < 3 || t[t.length - 1] !== "'") AsmError('bad character literal ' + t, line);
      var body = t.slice(1, -1);
      if (body[0] === '\\') {
        if (body[1] === 'x') {
          var h = body.slice(2);
          if (!/^[0-9a-fA-F]{1,2}$/.test(h)) AsmError('bad character escape ' + t, line);
          return parseInt(h, 16);
        }
        if (body.length !== 2) AsmError('bad character escape ' + t, line);
        return unescapeChar(body[1]);
      }
      if (body.length !== 1) AsmError('bad character literal ' + t, line);
      return body.charCodeAt(0);
    }
    var sign = 1;
    if (t[0] === '-') { sign = -1; t = t.slice(1).trim(); }
    else if (t[0] === '+') { t = t.slice(1).trim(); }
    var val;
    if (/^0[xX][0-9a-fA-F]+$/.test(t)) val = parseInt(t.slice(2), 16);
    else if (/^0[bB][01]+$/.test(t)) val = parseInt(t.slice(2), 2);
    else if (/^[0-9]+$/.test(t)) val = parseInt(t, 10);
    else if (Object.prototype.hasOwnProperty.call(symbols, t)) val = symbols[t];
    else if (Object.prototype.hasOwnProperty.call(symbols, t.toLowerCase())) val = symbols[t.toLowerCase()];
    else AsmError('unknown symbol or bad number "' + tok + '"', line);
    return sign * val;
  }

  function regNum(tok, line) {
    if (tok === undefined) AsmError('missing register', line);
    var t = tok.trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(REG_BY_NAME, t)) return REG_BY_NAME[t];
    AsmError('unknown register "' + tok + '" (registers are zero, ra, sp, fp, s0, a0-a5, t0-t2, s1, s2)', line);
  }

  function fitsSigned12(v) { return v >= -2048 && v <= 2047; }

  function memOperand(tok, line) {
    var m = /^([^(]*)\(([^)]+)\)\s*$/.exec(tok);
    if (!m) {
      // plain symbol / expression means absolute addressing through zero
      return { offset: tok.trim(), base: 'zero' };
    }
    return { offset: m[1].trim() === '' ? '0' : m[1].trim(), base: m[2].trim() };
  }

  var PSEUDOS = {
    nop: 0, mv: 0, not: 0, neg: 0, j: 0, call: 0, ret: 0,
    beqz: 0, bnez: 0, li: 0, la: 0, jr: 0, csrw: 0, csrr: 0
  };

  function isKnownMnemonic(m) {
    return R_OPS.hasOwnProperty(m) || I_OPS.hasOwnProperty(m) || SHIFT_I.hasOwnProperty(m) ||
      LOADS.hasOwnProperty(m) || STORES.hasOwnProperty(m) || BRANCHES.hasOwnProperty(m) ||
      m === 'jal' || m === 'jalr' || m === 'lui' || m === 'auipc' || m === 'ecall' ||
      m === 'ebreak' || m === 'eret' || m === 'halt' ||
      CSR_OPS.hasOwnProperty(m) || PSEUDOS.hasOwnProperty(m);
  }

  function AssembleErrorWrap(e) {
    if (e instanceof AssemblyError) return e;
    return new AssemblyError(String(e && e.message || e), 0);
  }

  function assemble(source) {
    try {
      return assembleInner(source);
    } catch (e) {
      var err = AssembleErrorWrap(e);
      return { ok: false, error: err.message };
    }
  }

  function assembleInner(source) {
    var lines = String(source == null ? '' : source).replace(/\r\n?/g, '\n').split('\n');
    var items = [];
    var symbols = Object.create(null);
    var symbolLines = Object.create(null);
    var pc = { text: 0, data: DATA_BASE };
    var section = 'text';

    function curPc() { return section === 'text' ? pc.text : pc.data; }
    function setPc(v) { if (section === 'text') pc.text = v; else pc.data = v; }

    function defineSymbol(name, value, line) {
      if (Object.prototype.hasOwnProperty.call(symbols, name) && symbolLines[name] !== undefined) {
        AsmError('symbol "' + name + '" is already defined (line ' + symbolLines[name] + ')', line);
      }
      symbols[name] = value;
      symbolLines[name] = line;
    }

    function switchSection(name, line) {
      var s = name.replace(/^\./, '');
      if (s === 'text') section = 'text';
      else if (s === 'data' || s === 'bss' || s === 'rodata') section = 'data';
      else AsmError('unknown section "' + name + '"', line);
    }

    // Pass 1: labels, constants, instruction sizes, section layout.
    for (var li = 0; li < lines.length; li++) {
      var lineNo = li + 1;
      var raw = stripComment(lines[li]).trim();
      if (!raw) continue;

      var labelRe = /^([A-Za-z_][A-Za-z0-9_.]*)\s*:\s*/;
      while (labelRe.test(raw)) {
        var lm = labelRe.exec(raw);
        defineSymbol(lm[1], curPc(), lineNo);
        raw = raw.slice(lm[0].length).trim();
      }
      if (!raw) continue;

      var sp = raw.search(/\s/);
      var head = (sp === -1 ? raw : raw.slice(0, sp)).toLowerCase();
      var rest = sp === -1 ? '' : raw.slice(sp + 1).trim();

      if (head[0] === '.') {
        var ops = rest === '' ? [] : splitOperands(rest);
        if (head === '.text' || head === '.data' || head === '.bss' || head === '.rodata') {
          if (ops.length) AsmError(head + ' takes no operands', lineNo);
          switchSection(head, lineNo);
        } else if (head === '.globl' || head === '.global' || head === '.local' || head === '.extern' || head === '.type' || head === '.size') {
          // ignored metadata
        } else if (head === '.section') {
          if (!ops.length) AsmError('.section needs a name', lineNo);
          var secName = ops[0].replace(/^["']|["']$/g, '');
          switchSection(secName.split(',')[0].trim(), lineNo);
        } else if (head === '.equ' || head === '.set') {
          if (ops.length < 2) AsmError(head + ' expects: name, value', lineNo);
          var eqName = ops[0];
          if (symbols[eqName] !== undefined && symbolLines[eqName] !== undefined) {
            AsmError('symbol "' + eqName + '" is already defined', lineNo);
          }
          symbols[eqName] = parseImmediate(ops[1], symbols, lineNo);
          // constants are not labels: leave symbolLines undefined so labels can't collide silently
        } else if (head === '.align' || head === '.p2align') {
          var n = parseImmediate(ops[0], symbols, lineNo);
          if (n < 0 || n > 16) AsmError('bad .align value', lineNo);
          var boundary = Math.pow(2, n);
          var cur = curPc();
          var pad = (boundary - (cur % boundary)) % boundary;
          if (pad) {
            items.push({ kind: 'space', line: lineNo, addr: cur, size: pad, section: section });
            setPc(cur + pad);
          }
        } else if (head === '.space' || head === '.zero' || head === '.skip') {
          var count = parseImmediate(ops[0], symbols, lineNo);
          if (count < 0) AsmError('negative .space size', lineNo);
          items.push({ kind: 'space', line: lineNo, addr: curPc(), size: count, section: section });
          setPc(curPc() + count);
        } else if (head === '.byte' || head === '.half' || head === '.word' || head === '.dword') {
          var unit = head === '.byte' ? 1 : head === '.half' ? 2 : 4;
          if (!ops.length) AsmError(head + ' needs at least one value', lineNo);
          items.push({ kind: 'data', width: unit, ops: ops, line: lineNo, addr: curPc(), size: unit * ops.length, section: section });
          setPc(curPc() + unit * ops.length);
        } else if (head === '.ascii' || head === '.asciz' || head === '.string') {
          if (!ops.length) AsmError(head + ' needs a string', lineNo);
          var bytes = [];
          for (var oi = 0; oi < ops.length; oi++) {
            var sb = parseStringLiteral(ops[oi], lineNo);
            for (var bi = 0; bi < sb.length; bi++) bytes.push(sb[bi]);
            if (head !== '.ascii') bytes.push(0);
          }
          items.push({ kind: 'bytes', bytes: bytes, line: lineNo, addr: curPc(), size: bytes.length, section: section });
          setPc(curPc() + bytes.length);
        } else if (head === '.org') {
          var org = parseImmediate(ops[0], symbols, lineNo);
          if (org < curPc()) AsmError('.org cannot move backwards', lineNo);
          setPc(org);
        } else if (head === '.include') {
          AsmError('.include is not supported in the browser demo', lineNo);
        } else {
          AsmError('unknown directive ' + head, lineNo);
        }
        continue;
      }

      // instruction or pseudo
      if (!isKnownMnemonic(head)) AsmError('unknown instruction "' + head + '"', lineNo);
      if (section !== 'text') AsmError('instructions must be in .text', lineNo);
      var iops = rest === '' ? [] : splitOperands(rest);
      var sizeWords = 1;
      if (head === 'li') {
        var liVal = parseImmediate(iops[1], symbols, lineNo);
        sizeWords = fitsSigned12(liVal) ? 1 : 2;
      } else if (head === 'la') {
        sizeWords = 2;
      }
      var addr = curPc();
      if (addr % 4 !== 0) AsmError('instructions must be 4-byte aligned', lineNo);
      items.push({ kind: 'insn', mnemonic: head, ops: iops, line: lineNo, addr: addr, size: sizeWords * 4, section: section });
      setPc(addr + sizeWords * 4);
    }

    if (pc.text > DATA_BASE) AsmError('program is too large for the demo memory map', 0);
    if (pc.data > MEM_SIZE) AsmError('data section is too large for the demo memory map', 0);

    var mem = new Uint8Array(MEM_SIZE);
    var listing = [];

    function writeBytes(addr, bytes) {
      for (var i = 0; i < bytes.length; i++) {
        if (addr + i >= MEM_SIZE) AsmError('address out of range', 0);
        mem[addr + i] = bytes[i] & 0xff;
      }
    }
    function writeWord(addr, word) {
      word = word >>> 0;
      if (addr + 3 >= MEM_SIZE) AsmError('address out of range', 0);
      mem[addr] = word & 0xff;
      mem[addr + 1] = (word >>> 8) & 0xff;
      mem[addr + 2] = (word >>> 16) & 0xff;
      mem[addr + 3] = (word >>> 24) & 0xff;
    }
    function encR(op, rd, rs1, rs2, funct) {
      return ((op & 0x3f) << 26) | ((rd & 15) << 22) | ((rs1 & 15) << 18) |
        ((rs2 & 15) << 14) | ((funct & 15) << 10);
    }
    function encI(op, rd, rs1, funct3, imm) {
      return ((op & 0x3f) << 26) | ((rd & 15) << 22) | ((rs1 & 15) << 18) |
        ((funct3 & 7) << 15) | (imm & 0x7fff);
    }
    function encStore(rs2, rs1, funct3, imm) {
      return (0x03 << 26) | ((rs2 & 15) << 22) | ((rs1 & 15) << 18) |
        ((funct3 & 7) << 15) | (imm & 0x7fff);
    }
    function encBranch(rs1, rs2, funct3, off) {
      if (off % 4 !== 0) AsmError('branch offset must be a multiple of 4', 0);
      var imm = off >> 2;
      if (imm < -16384 || imm > 16383) AsmError('branch target out of range', 0);
      return (0x04 << 26) | ((rs1 & 15) << 22) | ((rs2 & 15) << 18) |
        ((funct3 & 7) << 15) | (imm & 0x7fff);
    }
    function encJal(rd, off) {
      if (off % 4 !== 0) AsmError('jump offset must be a multiple of 4', 0);
      var imm = off >> 2;
      if (imm < -2097152 || imm > 2097151) AsmError('jump target out of range', 0);
      return (0x05 << 26) | ((rd & 15) << 22) | (imm & 0x3fffff);
    }
    function encU(op, rd, imm20) {
      return ((op & 0x3f) << 26) | ((rd & 15) << 22) | ((imm20 & 0xfffff) << 2);
    }
    function checkImm15(v, line, name) {
      if (v < -16384 || v > 16383) AsmError(name + ' immediate ' + v + ' does not fit in 15 signed bits', line);
      return v & 0x7fff;
    }

    function encodeItem(it) {
      var line = it.line;
      var m = it.mnemonic;
      var ops = it.ops;
      var addr = it.addr;
      var words = [];
      var texts = [];

      function need(n) {
        if (ops.length !== n) AsmError(m + ' expects ' + n + ' operand' + (n === 1 ? '' : 's') + ', got ' + ops.length, line);
      }
      function targetAddr(tok) {
        if (Object.prototype.hasOwnProperty.call(symbols, tok)) return symbols[tok];
        // numeric expressions (absolute address)
        return parseImmediate(tok, symbols, line);
      }

      if (R_OPS.hasOwnProperty(m)) {
        need(3);
        var rd = regNum(ops[0], line), rs1 = regNum(ops[1], line), rs2 = regNum(ops[2], line);
        words.push(encR(0x00, rd, rs1, rs2, R_OPS[m]));
        texts.push(m + ' ' + REG_NAMES[rd] + ', ' + REG_NAMES[rs1] + ', ' + REG_NAMES[rs2]);
      } else if (I_OPS.hasOwnProperty(m)) {
        need(3);
        var rd2 = regNum(ops[0], line), rs12 = regNum(ops[1], line);
        var imm = parseImmediate(ops[2], symbols, line);
        words.push(encI(0x01, rd2, rs12, I_OPS[m], checkImm15(imm, line, m)));
        texts.push(m + ' ' + REG_NAMES[rd2] + ', ' + REG_NAMES[rs12] + ', ' + imm);
      } else if (SHIFT_I.hasOwnProperty(m)) {
        need(3);
        var rd3 = regNum(ops[0], line), rs13 = regNum(ops[1], line);
        var sh = parseImmediate(ops[2], symbols, line);
        if (sh < 0 || sh > 31) AsmError('shift amount must be 0..31', line);
        var imm15 = (sh & 31) | (SHIFT_I[m] << 5);
        words.push(encI(0x01, rd3, rs13, 6, imm15));
        texts.push(m + ' ' + REG_NAMES[rd3] + ', ' + REG_NAMES[rs13] + ', ' + sh);
      } else if (LOADS.hasOwnProperty(m)) {
        need(2);
        var rdl = regNum(ops[0], line);
        var mo = memOperand(ops[1], line);
        var offl = parseImmediate(mo.offset, symbols, line);
        var basel = regNum(mo.base, line);
        words.push(encI(0x02, rdl, basel, LOADS[m], checkImm15(offl, line, m)));
        texts.push(m + ' ' + REG_NAMES[rdl] + ', ' + offl + '(' + REG_NAMES[basel] + ')');
      } else if (STORES.hasOwnProperty(m)) {
        need(2);
        var rs2s = regNum(ops[0], line);
        var mos = memOperand(ops[1], line);
        var offs = parseImmediate(mos.offset, symbols, line);
        var bases = regNum(mos.base, line);
        words.push(encStore(rs2s, bases, STORES[m], checkImm15(offs, line, m)));
        texts.push(m + ' ' + REG_NAMES[rs2s] + ', ' + offs + '(' + REG_NAMES[bases] + ')');
      } else if (BRANCHES.hasOwnProperty(m)) {
        need(3);
        var rb1 = regNum(ops[0], line), rb2 = regNum(ops[1], line);
        var tb = targetAddr(ops[2]);
        var offb = tb - addr;
        words.push(encBranch(rb1, rb2, BRANCHES[m], offb));
        texts.push(m + ' ' + REG_NAMES[rb1] + ', ' + REG_NAMES[rb2] + ', ' + (tb.toString(16)) + '  ; ' + ops[2]);
      } else if (m === 'jal') {
        need(2);
        var rj = regNum(ops[0], line);
        var tj = targetAddr(ops[1]);
        words.push(encJal(rj, tj - addr));
        texts.push('jal ' + REG_NAMES[rj] + ', ' + tj.toString(16) + '  ; ' + ops[1]);
      } else if (m === 'jalr') {
        need(2);
        var rjr = regNum(ops[0], line);
        var moj = memOperand(ops[1], line);
        var offj = parseImmediate(moj.offset, symbols, line);
        var basej = regNum(moj.base, line);
        words.push(encI(0x06, rjr, basej, 0, checkImm15(offj, line, m)));
        texts.push('jalr ' + REG_NAMES[rjr] + ', ' + offj + '(' + REG_NAMES[basej] + ')');
      } else if (m === 'lui' || m === 'auipc') {
        need(2);
        var rlu = regNum(ops[0], line);
        var vlu = parseImmediate(ops[1], symbols, line);
        var imm20;
        if ((vlu & 0xfff) === 0 && vlu >= 0) imm20 = (vlu / 4096) & 0xfffff; // accept full 32-bit address
        else imm20 = vlu & 0xfffff;
        words.push(encU(m === 'lui' ? 0x07 : 0x08, rlu, imm20));
        texts.push(m + ' ' + REG_NAMES[rlu] + ', 0x' + (imm20 >>> 0).toString(16));
      } else if (m === 'li') {
        need(2);
        var rli = regNum(ops[0], line);
        var vli = parseImmediate(ops[1], symbols, line) | 0;
        if (fitsSigned12(vli)) {
          words.push(encI(0x01, rli, 0, 0, vli & 0x7fff));
          texts.push('addi ' + REG_NAMES[rli] + ', zero, ' + vli);
        } else {
          // lui rd, hi20 ; addi rd, rd, lo12 (lo12 sign extended by addi)
          var hi = ((vli + 0x800) >> 12) & 0xfffff;
          var lo = vli - (hi << 12);
          words.push(encU(0x07, rli, hi));
          texts.push('lui ' + REG_NAMES[rli] + ', 0x' + hi.toString(16) + '  ; li');
          words.push(encI(0x01, rli, rli, 0, lo & 0x7fff));
          texts.push('addi ' + REG_NAMES[rli] + ', ' + REG_NAMES[rli] + ', ' + lo);
        }
      } else if (m === 'la') {
        need(2);
        var rla = regNum(ops[0], line);
        var tla = targetAddr(ops[1]);
        var delta = tla - addr; // relative to the auipc instruction
        var hi20 = ((delta + 0x800) >> 12) & 0xfffff;
        var lo12 = delta - (hi20 << 12);
        words.push(encU(0x08, rla, hi20));
        texts.push('auipc ' + REG_NAMES[rla] + ', 0x' + hi20.toString(16) + '  ; la ' + ops[1]);
        words.push(encI(0x01, rla, rla, 0, lo12 & 0x7fff));
        texts.push('addi ' + REG_NAMES[rla] + ', ' + REG_NAMES[rla] + ', ' + lo12);
      } else if (m === 'nop') {
        need(0);
        words.push(encI(0x01, 0, 0, 0, 0));
        texts.push('addi zero, zero, 0  ; nop');
      } else if (m === 'mv') {
        need(2);
        var rdm = regNum(ops[0], line), rsm = regNum(ops[1], line);
        words.push(encI(0x01, rdm, rsm, 0, 0));
        texts.push('addi ' + REG_NAMES[rdm] + ', ' + REG_NAMES[rsm] + ', 0  ; mv');
      } else if (m === 'not') {
        need(2);
        var rdn = regNum(ops[0], line), rsn = regNum(ops[1], line);
        words.push(encI(0x01, rdn, rsn, 3, (-1) & 0x7fff));
        texts.push('xori ' + REG_NAMES[rdn] + ', ' + REG_NAMES[rsn] + ', -1  ; not');
      } else if (m === 'neg') {
        need(2);
        var rdg = regNum(ops[0], line), rsg = regNum(ops[1], line);
        words.push(encR(0x00, rdg, 0, rsg, 1));
        texts.push('sub ' + REG_NAMES[rdg] + ', zero, ' + REG_NAMES[rsg] + '  ; neg');
      } else if (m === 'j') {
        need(1);
        var tjmp = targetAddr(ops[0]);
        words.push(encJal(0, tjmp - addr));
        texts.push('jal zero, ' + tjmp.toString(16) + '  ; j ' + ops[0]);
      } else if (m === 'call') {
        need(1);
        var tcall = targetAddr(ops[0]);
        words.push(encJal(1, tcall - addr));
        texts.push('jal ra, ' + tcall.toString(16) + '  ; call ' + ops[0]);
      } else if (m === 'ret') {
        need(0);
        words.push(encI(0x06, 0, 1, 0, 0));
        texts.push('jalr zero, 0(ra)  ; ret');
      } else if (m === 'jr') {
        need(1);
        var rjr2 = regNum(ops[0], line);
        words.push(encI(0x06, 0, rjr2, 0, 0));
        texts.push('jalr zero, 0(' + REG_NAMES[rjr2] + ')  ; jr');
      } else if (m === 'beqz' || m === 'bnez') {
        need(2);
        var rbz = regNum(ops[0], line);
        var tbz = targetAddr(ops[1]);
        words.push(encBranch(rbz, 0, m === 'beqz' ? 0 : 1, tbz - addr));
        texts.push((m === 'beqz' ? 'beq ' : 'bne ') + REG_NAMES[rbz] + ', zero, ' + tbz.toString(16) + '  ; ' + m);
      } else if (m === 'ecall' || m === 'ebreak' || m === 'eret' || m === 'halt') {
        need(0);
        var f3 = m === 'ecall' ? 0 : m === 'ebreak' ? 1 : m === 'eret' ? 2 : 3;
        words.push(encI(0x09, 0, 0, f3, 0));
        texts.push(m);
      } else if (CSR_OPS.hasOwnProperty(m)) {
        need(3);
        var rdc = regNum(ops[0], line);
        var csrTok = ops[1].toLowerCase();
        var csrAddr = Object.prototype.hasOwnProperty.call(CSR_NAMES, csrTok) ? CSR_NAMES[csrTok] : parseImmediate(ops[1], symbols, line);
        if (csrAddr < 0 || csrAddr > 0xfff) AsmError('bad CSR address', line);
        var rsc = regNum(ops[2], line);
        words.push(encI(0x09, rdc, rsc, CSR_OPS[m], csrAddr));
        texts.push(m + ' ' + REG_NAMES[rdc] + ', ' + csrTok + ', ' + REG_NAMES[rsc]);
      } else if (m === 'csrw' || m === 'csrr') {
        need(2);
        var csrTok2 = ops[0].toLowerCase();
        var csrAddr2 = Object.prototype.hasOwnProperty.call(CSR_NAMES, csrTok2) ? CSR_NAMES[csrTok2] : parseImmediate(ops[0], symbols, line);
        var rcsr = regNum(ops[1], line);
        if (m === 'csrw') {
          words.push(encI(0x09, 0, rcsr, 4, csrAddr2));
          texts.push('csrrw zero, ' + csrTok2 + ', ' + REG_NAMES[rcsr] + '  ; csrw');
        } else {
          words.push(encI(0x09, rcsr, 0, 5, csrAddr2));
          texts.push('csrrs ' + REG_NAMES[rcsr] + ', ' + csrTok2 + ', zero  ; csrr');
        }
      } else {
        AsmError('cannot encode instruction "' + m + '"', line);
      }

      for (var w = 0; w < words.length; w++) {
        var a = addr + w * 4;
        writeWord(a, words[w]);
        listing.push({ addr: a, word: words[w] >>> 0, text: texts[w], line: line });
      }
      return words.length * 4;
    }

    // Pass 2: encode instructions and write data.
    for (var k = 0; k < items.length; k++) {
      var it = items[k];
      if (it.kind === 'insn') {
        encodeItem(it);
      } else if (it.kind === 'bytes') {
        writeBytes(it.addr, it.bytes);
      } else if (it.kind === 'data') {
        for (var d = 0; d < it.ops.length; d++) {
          var v = parseImmediate(it.ops[d], symbols, it.line);
          var a2 = it.addr + d * it.width;
          for (var b = 0; b < it.width; b++) mem[a2 + b] = (v >> (8 * b)) & 0xff;
        }
      }
    }

    var entry = Object.prototype.hasOwnProperty.call(symbols, '_start') ? symbols._start :
      (Object.prototype.hasOwnProperty.call(symbols, 'main') ? symbols.main : 0);
    if (entry % 4 !== 0) AsmError('entry point is not 4-byte aligned', 0);

    return {
      ok: true,
      mem: mem,
      entry: entry,
      symbols: symbols,
      listing: listing,
      textBytes: pc.text,
      dataBytes: Math.max(0, pc.data - DATA_BASE)
    };
  }

  function signExtend(v, bits) {
    var shift = 32 - bits;
    return (v << shift) >> shift;
  }

  function hex32(v) {
    var s = (v >>> 0).toString(16).toUpperCase();
    while (s.length < 8) s = '0' + s;
    return '0x' + s;
  }

  function Machine(image) {
    this.mem = new Uint8Array(image.mem);
    this.regs = new Int32Array(16);
    this.regs[2] = RAM_TOP;       // sp = top of RAM after reset
    this.pc = (image.entry || 0) >>> 0;
    this.halted = false;
    this.exitCode = null;
    this.uart = '';
    this.steps = 0;
    this.error = null;
    this.csrs = new Int32Array(8);
    this.csrs[0] = 0x00000004;    // mstatus reset value
    this.last = null;
  }

  Machine.prototype.read8 = function (addr) {
    addr = addr >>> 0;
    if (addr < MEM_SIZE) return this.mem[addr];
    if (addr >= UART_BASE) {
      var off = addr - UART_BASE;
      if (off === 0x08 || off === 0x09 || off === 0x0a || off === 0x0b) {
        var shift = (off - 0x08) * 8;
        return (3 >>> shift) & 0xff; // TX ready | RX ready
      }
      return 0;
    }
    this.fault('access fault (cause 23) reading ' + hex32(addr));
    return 0;
  };

  Machine.prototype.write8 = function (addr, value) {
    addr = addr >>> 0;
    value &= 0xff;
    if (addr < MEM_SIZE) {
      this.mem[addr] = value;
      return;
    }
    if (addr >= UART_BASE) {
      var off = addr - UART_BASE;
      if (off === 0x04) this.uart += String.fromCharCode(value); // UART_TX
      else if (off === 0xFFC && value !== 0) {                    // POWEROFF
        this.halted = true;
        this.exitCode = 0;
      }
      return;
    }
    this.fault('access fault (cause 23) writing ' + hex32(addr));
  };

  Machine.prototype.read = function (addr, bytes) {
    var v = 0;
    for (var i = 0; i < bytes; i++) v |= (this.read8(addr + i) << (8 * i));
    return v >>> 0;
  };

  Machine.prototype.write = function (addr, bytes, value) {
    for (var i = 0; i < bytes; i++) this.write8(addr + i, (value >>> (8 * i)) & 0xff);
  };

  Machine.prototype.fault = function (msg) {
    if (!this.error) this.error = msg;
    this.halted = true;
  };

  Machine.prototype.setReg = function (i, v) {
    if (i !== 0) this.regs[i] = v | 0;
  };

  Machine.prototype.step = function () {
    if (this.halted) return;
    var pc = this.pc >>> 0;
    if (pc & 3) { this.fault('instruction address misaligned (cause 22) at ' + hex32(pc)); return; }
    if (pc + 3 >= MEM_SIZE && pc < UART_BASE) { this.fault('pc out of range: ' + hex32(pc)); return; }
    if (pc + 3 >= MEM_SIZE) { this.fault('pc out of range: ' + hex32(pc)); return; }
    var word = (this.mem[pc] | (this.mem[pc + 1] << 8) | (this.mem[pc + 2] << 16) | (this.mem[pc + 3] << 24)) >>> 0;
    var op = word >>> 26;
    var rd = (word >>> 22) & 15;
    var rs1 = (word >>> 18) & 15;
    var funct3 = (word >>> 15) & 7;
    var imm15raw = word & 0x7fff;
    var imm15 = signExtend(imm15raw, 15);
    var regs = this.regs;
    var nextPc = (pc + 4) >>> 0;

    switch (op) {
      case 0x00: { // ALU register-register
        var rs2 = (word >>> 14) & 15;
        var funct = (word >>> 10) & 15;
        var a = regs[rs1], b = regs[rs2], res = 0;
        switch (funct) {
          case 0: res = (a + b) | 0; break;
          case 1: res = (a - b) | 0; break;
          case 2: res = a & b; break;
          case 3: res = a | b; break;
          case 4: res = a ^ b; break;
          case 5: res = (a < b) ? 1 : 0; break;
          case 6: res = ((a >>> 0) < (b >>> 0)) ? 1 : 0; break;
          case 7: res = Math.imul(a, b); break;
          case 8:
            if (b === 0) { this.fault('arithmetic exception: division by zero (cause 26) at ' + hex32(pc)); return; }
            if (a === -2147483648 && b === -1) res = -2147483648;
            else res = (a / b) | 0;
            break;
          case 9:
            if (b === 0) { this.fault('arithmetic exception: division by zero (cause 26) at ' + hex32(pc)); return; }
            res = ((a >>> 0) / (b >>> 0)) | 0;
            break;
          case 10:
            if (b === 0) { this.fault('arithmetic exception: division by zero (cause 26) at ' + hex32(pc)); return; }
            if (a === -2147483648 && b === -1) res = 0;
            else res = (a % b) | 0;
            break;
          case 11:
            if (b === 0) { this.fault('arithmetic exception: division by zero (cause 26) at ' + hex32(pc)); return; }
            res = ((a >>> 0) % (b >>> 0)) | 0;
            break;
          case 12: res = a << (b & 31); break;
          case 13: res = (a >>> (b & 31)) | 0; break;
          case 14: res = a >> (b & 31); break;
          default: this.fault('illegal instruction (cause 16): word ' + hex32(word) + ' at ' + hex32(pc)); return;
        }
        this.setReg(rd, res);
        break;
      }
      case 0x01: { // ALU immediate
        var ai = regs[rs1], ir = 0;
        switch (funct3) {
          case 0: ir = (ai + imm15) | 0; break;
          case 1: ir = ai & imm15; break;
          case 2: ir = ai | imm15; break;
          case 3: ir = ai ^ imm15; break;
          case 4: ir = (ai < imm15) ? 1 : 0; break;
          case 5: ir = ((ai >>> 0) < (imm15 >>> 0)) ? 1 : 0; break;
          case 6: {
            var shamt = imm15raw & 31;
            var sop = (imm15raw >>> 5) & 3;
            if ((imm15raw >>> 7) !== 0 || sop === 3) { this.fault('illegal instruction (cause 16): word ' + hex32(word) + ' at ' + hex32(pc)); return; }
            if (sop === 0) ir = ai << shamt;
            else if (sop === 1) ir = (ai >>> shamt) | 0;
            else ir = ai >> shamt;
            break;
          }
          default: this.fault('illegal instruction (cause 16): word ' + hex32(word) + ' at ' + hex32(pc)); return;
        }
        this.setReg(rd, ir);
        break;
      }
      case 0x02: { // LOAD
        var la = (regs[rs1] + imm15) >>> 0;
        var lv = 0;
        if (funct3 === 0 || funct3 === 3) {
          lv = this.read8(la);
          if (funct3 === 0) lv = (lv << 24) >> 24;
        } else if (funct3 === 1 || funct3 === 4) {
          if (la & 1) { this.fault('load address misaligned (cause 17): ' + hex32(la) + ' at ' + hex32(pc)); return; }
          lv = this.read(la, 2);
          if (funct3 === 1) lv = (lv << 16) >> 16;
        } else if (funct3 === 2) {
          if (la & 3) { this.fault('load address misaligned (cause 17): ' + hex32(la) + ' at ' + hex32(pc)); return; }
          lv = this.read(la, 4);
        } else {
          this.fault('illegal instruction (cause 16): word ' + hex32(word) + ' at ' + hex32(pc)); return;
        }
        if (this.error) return;
        this.setReg(rd, lv);
        break;
      }
      case 0x03: { // STORE
        var rs2st = rd; // stores reuse the rd field as rs2
        var sa = (regs[rs1] + imm15) >>> 0;
        if (funct3 === 0) this.write8(sa, regs[rs2st]);
        else if (funct3 === 1) {
          if (sa & 1) { this.fault('store address misaligned (cause 18): ' + hex32(sa) + ' at ' + hex32(pc)); return; }
          this.write(sa, 2, regs[rs2st]);
        } else if (funct3 === 2) {
          if (sa & 3) { this.fault('store address misaligned (cause 18): ' + hex32(sa) + ' at ' + hex32(pc)); return; }
          this.write(sa, 4, regs[rs2st]);
        } else {
          this.fault('illegal instruction (cause 16): word ' + hex32(word) + ' at ' + hex32(pc)); return;
        }
        if (this.error) return;
        break;
      }
      case 0x04: { // BRANCH
        var brs1 = (word >>> 22) & 15;
        var brs2 = (word >>> 18) & 15;
        var ba = regs[brs1], bb = regs[brs2];
        var cond = false;
        switch (funct3) {
          case 0: cond = ba === bb; break;
          case 1: cond = ba !== bb; break;
          case 2: cond = ba < bb; break;
          case 3: cond = ba >= bb; break;
          case 4: cond = (ba >>> 0) < (bb >>> 0); break;
          case 5: cond = (ba >>> 0) >= (bb >>> 0); break;
          default: this.fault('illegal instruction (cause 16): word ' + hex32(word) + ' at ' + hex32(pc)); return;
        }
        if (cond) nextPc = (pc + (imm15 << 2)) >>> 0;
        break;
      }
      case 0x05: { // JAL
        var imm22 = word & 0x3fffff;
        var joff = signExtend(imm22, 22) << 2;
        this.setReg(rd, (pc + 4) | 0);
        nextPc = (pc + joff) >>> 0;
        break;
      }
      case 0x06: { // JALR
        var jt = ((regs[rs1] + imm15) >>> 0) & 0xFFFFFFFC;
        this.setReg(rd, (pc + 4) | 0);
        nextPc = jt >>> 0;
        break;
      }
      case 0x07: { // LUI
        var imm20 = (word >>> 2) & 0xfffff;
        this.setReg(rd, (imm20 << 12) | 0);
        break;
      }
      case 0x08: { // AUIPC
        var imm20a = (word >>> 2) & 0xfffff;
        this.setReg(rd, (pc + (imm20a << 12)) | 0);
        break;
      }
      case 0x09: { // SYSTEM
        var csrAddr = imm15raw & 0xfff;
        var rs2sys = rd;
        switch (funct3) {
          case 0: this.fault('ecall trap (cause 19) at ' + hex32(pc) + ' — traps are not handled in the browser demo'); return;
          case 1: this.fault('ebreak trap (cause 21) at ' + hex32(pc)); return;
          case 2: this.fault('eret is privileged and not supported in the browser demo'); return;
          case 3:
            this.halted = true;
            this.exitCode = regs[5] & 0xff; // a0 & 0xFF
            this.last = { pc: pc, word: word, text: 'halt' };
            this.steps++;
            return;
          case 4: case 5: case 6: {
            if (csrAddr > 7) { this.fault('CSR access fault at ' + hex32(pc)); return; }
            var old = this.csrs[csrAddr];
            var src = regs[rs2sys];
            if (funct3 === 4) this.csrs[csrAddr] = src;
            else if (funct3 === 5 && rs2sys !== 0) this.csrs[csrAddr] = old | src;
            else if (funct3 === 6 && rs2sys !== 0) this.csrs[csrAddr] = old & ~src;
            if (rd !== 0) this.setReg(rd, old);
            break;
          }
          default: this.fault('illegal instruction (cause 16): word ' + hex32(word) + ' at ' + hex32(pc)); return;
        }
        break;
      }
      default:
        this.fault('illegal instruction (cause 16): reserved opcode 0x' + op.toString(16) + ' at ' + hex32(pc));
        return;
    }

    this.regs[0] = 0;
    this.pc = nextPc;
    this.steps++;
    this.last = { pc: pc, word: word };
  };

  Machine.prototype.run = function (maxSteps) {
    maxSteps = maxSteps || 500000;
    var ran = 0;
    while (!this.halted && ran < maxSteps) {
      this.step();
      ran++;
    }
    return {
      ran: ran,
      timedOut: !this.halted && !this.error,
      halted: this.halted,
      error: this.error,
      exitCode: this.exitCode
    };
  };

  Machine.prototype.regName = function (i) { return REG_NAMES[i]; };
  Machine.prototype.formatReg = function (i) {
    return { name: REG_NAMES[i], hex: hex32(this.regs[i]), dec: this.regs[i] };
  };

  var core = {
    assemble: assemble,
    Machine: Machine,
    hex32: hex32,
    REG_NAMES: REG_NAMES,
    MEM_SIZE: MEM_SIZE,
    UART_BASE: UART_BASE,
    signExtend: signExtend
  };

  root.EgoCore = core;
  if (typeof module !== 'undefined' && module.exports) module.exports = core;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
