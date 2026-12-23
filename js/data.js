/* Portfolio content. Everything here is plain data so it is easy to edit. */
(function () {
  'use strict';

  var PROFILE = {
    name: 'Joseph Bronsten',
    handle: 'satdarn',
    email: 'josephbronsten@gmail.com',
    github: 'https://github.com/satdarn',
    role: 'Low-level systems, compilers & game engines',
    bio: 'Aspiring software developer and IT security professional with a strong background in low-level systems, compilers, and game engines.',
    status: 'Seeking a Summer 2027 software engineering internship',
    currently: 'Building Ego — a 32-bit RISC ISA, emulator, assembler, compiler and kernel, from scratch.',
    languages: ['Zig', 'C', 'C++', 'Java', 'Python', 'x86_64 asm', 'ARM asm', 'Bash'],
    interests: ['Operating systems', 'Compilers & language design', 'Emulators & ISA design', 'Game engines & graphics', 'Systems security']
  };

  var DEMOS = {
    ego: {
      title: 'ego-emu',
      subtitle: 'Ego ISA assembler + emulator',
      blurb: 'A browser port of the Ego CPU. It assembles real Ego assembly (the same encoding as ego-asm) and executes it on a 32-bit machine with memory-mapped UART output. Edit a program, single-step it, and watch the registers change.',
      sourceNote: 'JavaScript port of the Ego ISA spec and ego-emu (original: Zig, github.com/satdarn/ego).'
    },
    regex: {
      title: 'regex',
      subtitle: 'Thompson NFA → DFA engine',
      blurb: 'The same pipeline as the C engine in my regex repo: recursive-descent parse → Thompson ε-NFA → subset construction to a DFA → step-wise matching, drawn live in the browser.',
      sourceNote: 'JavaScript port of regex (original: C, ~1.6k lines). Supports literals, concatenation, |, * and ( ).'
    },
    vis: {
      title: 'vis',
      subtitle: 'Sorting visualizer',
      blurb: 'A browser take on my C++/raylib sorting visualizer: 100 bars, bubble sort, compared pairs flash red between swaps.',
      sourceNote: 'JavaScript/canvas recreation of vis (original: C++ + raylib-cpp).'
    },
    bpe: {
      title: 'bpe',
      subtitle: 'Byte-pair encoding trainer',
      blurb: 'Train byte-pair merges on any text, live. Tokens start as raw bytes, then the most frequent adjacent pair is merged into a new token over and over. This mirrors the Zig trainer in my bpe repo.',
      sourceNote: 'JavaScript port of bpe (original: Zig, ~220 lines).'
    },
    glyph: {
      title: 'glyph',
      subtitle: 'HTML tokenizer',
      blurb: 'A live HTML tokenizer in the spirit of my Zig toy-browser engine glyph: tags, attributes, comments, doctypes and text get split into a token stream and assembled into a DOM tree.',
      sourceNote: 'JavaScript subset of glyph (original: Zig, WHATWG-style tokenizer state machine).'
    }
  };

  var PROJECTS = [
    {
      id: 'ego',
      name: 'Ego',
      short: 'A complete computing stack from scratch: ISA, emulator, assembler, compiler, kernel',
      tagline: 'A complete computing stack from scratch',
      category: 'systems',
      year: '2026',
      status: 'active',
      featured: true,
      stack: ['Zig', 'ISA design', 'Emulator', 'Assembler/linker', 'Compiler', 'OS kernel'],
      github: 'https://github.com/satdarn/ego',
      demo: 'ego',
      summary: 'A 32-bit RISC ISA, emulator, assembler/linker, stage-0 compiler and the start of a kernel — built bottom-up so every layer runs the one above it.',
      description: [
        'Ego is a full vertical slice through a computing stack designed from scratch. The ISA is a 32-bit little-endian load/store RISC architecture with 16 general-purpose registers (r0 hardwired to zero), fixed 32-bit instructions, kernel/user privilege levels, traps and memory-mapped UART, timer and block devices.',
        'On top of the ISA sits ego-asm (a two-pass assembler and linker with pseudo-instructions, local labels and an EGOEXE image format), ego-emu (the reference emulator) and ego-cc (a stage-0 compiler written in Zig with structs, enums + match, arrays, pointers and a small stdlib). The OS is in progress: a hand-written boot stub brings up an Ego kernel that prints “Ego OS 0.1”; traps, preemptive scheduling, a ramfs and a shell are the next milestones.'
      ],
      highlights: [
        'Custom 32-bit RISC ISA: fixed-width instructions, 16 GPRs, two privilege levels, CSR/trap interface, MMIO devices, 64 MiB memory map',
        'ego-asm: two-pass assembler + linker; pseudo-instructions (li, la, call, ret, mv), .text/.data/.bss, .asciz, local labels, EGOEXE output',
        'ego-cc: lexer → parser → type checker → Ego assembly codegen, with conformance tests for structs, enums, arrays, recursion and strings',
        'ego-emu: decodes and executes EGOEXE images, boots kernel images, reports exit status from a0',
        'Milestones 0–3 complete; Day 3 of the OS plan boots os/boot.s + os/kmain.ego; GitHub Actions CI keeps `zig build test` green',
        '~13,400 lines of Zig, MIT licensed, documented with an ISA spec, ABI doc, language reference and OS plan'
      ],
      sourceNote: 'Public on GitHub — satdarn/ego. Docs live in docs/ (isa.md, abi.md, language.md, executable-format.md, os.md).'
    },
    {
      id: 'korn',
      name: 'Korn',
      short: 'x86_64 hobby OS: higher-half kernel, paging, ELF64 loader, ring 3, syscalls, shell',
      tagline: 'A hobby x86_64 operating system',
      category: 'systems',
      year: '2026',
      status: 'active',
      featured: true,
      stack: ['C', 'x86_64 assembly', 'Multiboot2', 'Paging', 'ELF64', 'Ring 3'],
      github: null,
      demo: null,
      summary: 'Boots via Multiboot2 into a higher-half long-mode kernel, loads ELF64 programs into their own ring-3 address spaces, and runs a userspace shell.',
      description: [
        'Korn is a small operating system for x86_64 written from scratch in C and assembly. GRUB hands it control through Multiboot2; a 32-bit → 64-bit trampoline sets up a higher-half kernel, page tables and a physical frame allocator.',
        'Kernel space and user space are actually separated: ELF64 ET_EXEC binaries are loaded into per-process address spaces with W^X permissions, BSS zeroing and 4-page user stacks, then entered at CPL3. User programs talk to the kernel through int 0x80 syscalls. Faults are isolated to the offending program, and every address-space frame is freed on exit.'
      ],
      highlights: [
        'Multiboot2 boot through GRUB; 32-bit to 64-bit higher-half long-mode entry',
        'Physical frame allocator + 4-level paging with direct map, per-process address spaces and teardown',
        'GDT/TSS, IDT/ISRs, PIC, PIT/RTC, PS/2 keyboard, serial + VGA console',
        'ELF64 loader: PT_LOAD mapping, W^X permissions, BSS zeroing, per-process user stacks',
        'int 0x80 syscalls: read, write, exit, getpid, spawn — including nested synchronous spawn',
        'Ring-0 recovery shell (korn >) and ring-3 userspace shell (ush); freestanding user runtime + demo ELFs (hello, echo, cat, fault, ush)',
        'User faults return 128 + vector as the exit code; all frames are reclaimed on exit',
        '~3,900 lines of C and x86_64 assembly, with architecture notes in docs/'
      ],
      extras: [
        {
          title: 'SYSCALLS (int 0x80)',
          items: [
            '0  read(fd, buf, len)     — canonical line from the keyboard',
            '1  write(fd, buf, len)    — console output (serial + VGA)',
            '2  exit(code)             — terminate the current program',
            '3  getpid()               — current spawn nesting depth',
            '4  spawn(name, argv)      — synchronously run a boot-module ELF'
          ]
        }
      ],
      sourceNote: 'Local git repository (not pushed to GitHub yet). Happy to walk through the source or demo it in QEMU.'
    },
    {
      id: 'alfio',
      name: 'ALFIO',
      short: 'Minimal compiled systems language in Zig → x86_64 assembly, stdlib written in ALFIO',
      tagline: 'A minimalist compiled systems language',
      category: 'compilers',
      year: '2026',
      status: 'beta',
      featured: true,
      stack: ['Zig', 'x86_64 codegen', 'System V ABI', 'Raw syscalls', 'Language design'],
      github: 'https://github.com/satdarn/ALFIO',
      demo: null,
      summary: 'A small compiled systems language: integers and words, manual pointers, an embedded stdlib written in ALFIO, and x86_64 System V output.',
      description: [
        'ALFIO is a minimalist compiled language implemented in Zig. The compiler (alc-x86_64) parses a tiny C-like syntax and emits x86_64 assembly following the System V ABI, assembled and linked with gcc. There is also an early aarch64 backend experiment.',
        'The standard library is written in ALFIO itself and embedded into the compiler at build time. It talks straight to the Linux kernel with raw syscalls: open, read, write, mmap, munmap, exit, plus string and integer helpers. The design philosophy is deliberately blunt: typed pointers are for nerds, structs are byte arrays with math and casting, and if you need dynamic allocation you roll your own malloc.'
      ],
      highlights: [
        'Types: void, bool, char, char[n], int (32-bit signed), word (64-bit unsigned)',
        'Raw-syscall stdlib embedded at comptime: open/close/read/write/mmap/munmap, print, print_hex, strcpy, memset, memcpy, exp, atoi…',
        'x86_64 System V codegen; gcc used for linking',
        'Compile and run: `alc-x86_64 main.aio -o main && ./main`',
        '~7,200 lines across compiler and ALFIO stdlib; pre-alpha with active stdlib work',
        'Aarch64 backend started but not yet kept in step with x86_64'
      ],
      code: {
        title: 'hello.aio',
        source: 'fn main(): void {\n    int n = 10;\n    print(n);\n\n    word ptr_n = &n;\n    print(*(int)ptr_n);\n\n    char[14] msg = "Hello World!\\n";\n    print_string(&msg);\n}'
      },
      sourceNote: 'Public on GitHub — satdarn/ALFIO. Full language reference and stdlib listing in README.md.'
    },
    {
      id: 'glyph',
      name: 'Glyph',
      short: 'Toy browser engine in Zig: WHATWG-style HTML tokenizer + parser → DOM',
      tagline: 'A toy browser engine in Zig',
      category: 'compilers',
      year: '2026',
      status: 'wip',
      featured: true,
      stack: ['Zig', 'HTML tokenizer', 'State machines', 'Parsers', 'DOM'],
      github: 'https://github.com/satdarn/glyph',
      demo: 'glyph',
      summary: 'An HTML5-style tokenizer state machine and DOM parser in Zig — the first steps toward a toy browser.',
      description: [
        'Glyph is a toy browser engine written in Zig. The tokenizer is modeled as an explicit state machine following the WHATWG HTML tokenizer states: Data, RCDATA, RAWTEXT, ScriptData (including the escaped states), tag open/close, attribute names and values, comments, bogus comments, DOCTYPE, CDATA and more.',
        'Tokens feed a tree builder that produces DOM nodes. Rendering and networking are still ahead — the README is honest about the odds (“Do I think this project will die? Yes. Is that stopping me? No.”). The tokenizer and parser are real and tested against sample documents.'
      ],
      highlights: [
        'Explicit lexer state machine with WHATWG state names: RCDATA, RAWTEXT, ScriptData, escaped script states, attribute states, comments, DOCTYPE…',
        'Token handler + token types + streaming input wrapper',
        'Recursive HTML parser building a DOM tree from tokens',
        '~4,000 lines of Zig; MIT licensed',
        'Next up: DOM rendering for Unix/Linux terminals and networking (likely libcurl)'
      ],
      sourceNote: 'Public on GitHub — satdarn/glyph.'
    },
    {
      id: 'vario',
      name: 'Vario',
      short: 'Statically typed compiler in C: lexer, parser, semantic analysis, codegen (vlc)',
      tagline: 'A statically typed compiler in C',
      category: 'compilers',
      year: '2026',
      status: 'wip',
      featured: true,
      stack: ['C', 'Compilers', 'Parsers', 'Semantic analysis', 'AST'],
      github: 'https://github.com/satdarn/vario',
      demo: null,
      summary: 'A from-scratch compiler for a small statically typed language: slices, objects with explicit lifetimes, tagged unions, strong typing and typed pointers.',
      description: [
        'Vario is a compiler in C for a language with modern systems features and no hidden behavior: strongly typed functions, slices for strings and arrays, objects with explicit constructors/destructors, tagged unions, enums, constants and typed pointers.',
        'The build is a clean multi-stage C pipeline — tokenizer → recursive-descent parser → semantic analysis → code generation — split across parser, sema, nodes, util and main modules with dependency tracking, ASAN and profiling targets in the Makefile. The parser state and typed AST are landing; the language reference lives in the README.'
      ],
      highlights: [
        'Language design: functions, objects (struct + methods + ctor/dtor), tagged unions, slices, typed pointers, strong typing',
        'C pipeline: tokenstream → parser → semantic analysis → codegen',
        'Self-contained Makefile with debug (ASAN + gprof) and test targets',
        '~7,900 lines of C; active development mid-2026'
      ],
      code: {
        title: 'test.var (excerpt)',
        source: 'obj Counter {\n    var count: i32;\n    var step: i32;\n\n    fn init(start: i32, step: i32) -> Counter {\n        var c: Counter;\n        c.count = start;\n        c.step = step;\n        return c;\n    }\n\n    fn get(self: *Counter) -> i32 {\n        return self.count;\n    }\n}'
      },
      sourceNote: 'Public on GitHub — satdarn/vario.'
    },
    {
      id: 'duel',
      name: 'Duel',
      short: 'Multiplayer arena FPS in Zig + raylib: 64-tick UDP netcode, weapons, HUD, viewmodel',
      tagline: 'Multiplayer arena FPS in Zig + raylib',
      category: 'graphics',
      year: '2026',
      status: 'wip',
      featured: true,
      stack: ['Zig', 'raylib', 'UDP networking', 'Game loop', 'Sprite art'],
      github: null,
      demo: null,
      summary: '“Alfio FPS” — a 64 Hz multiplayer first-person shooter with a host/client UDP model, weapons, HUD and hand-drawn sprites.',
      description: [
        'Duel (a.k.a. Alfio FPS) is a multiplayer arena shooter built in Zig on top of raylib. The simulation runs at a fixed 64 Hz tick; a small networking layer serializes player, weapon and world state into packets and sends them over UDP.',
        'From the launch menu you can play locally, host a game, or type a host IP to join as a client. Around the netcode are a first-person player controller, weapon logic, animated viewmodel, HUD, world collision and hand-drawn gun sprites packed as sprite sheets.'
      ],
      highlights: [
        'Custom UDP host/client: net/packet.zig, net/host.zig, net/client.zig',
        'Fixed 64 Hz simulation tick; local / hosting / client modes with an IP entry box',
        'Player controller, weapon system, viewmodel, HUD, world and math modules',
        'Hand-drawn gun sprites and animations (spritesheet)',
        '~3,000 lines of Zig + raylib'
      ],
      sourceNote: 'Local git repository (source available on request). Not pushed to GitHub yet.'
    },
    {
      id: 'vis',
      name: 'Vis',
      short: 'Sorting visualizer in C++ + raylib: 100 bars, bubble sort, red comparison highlights',
      tagline: 'Sorting visualizer in C++ + raylib',
      category: 'graphics',
      year: '2026',
      status: 'done',
      featured: false,
      stack: ['C++', 'raylib-cpp', 'Algorithms', 'Visualization'],
      github: null,
      demo: 'vis',
      summary: 'A small raylib app that visualizes sorting algorithms one comparison and swap at a time.',
      description: [
        'Vis is a 100-bar sorting visualizer written in C++17 with raylib-cpp. Press SPACE to run bubble sort and watch pairs flash red as they are compared and swapped; press R to shuffle a new dataset.',
        'A small Graph class owns the data, normalizes bar heights, draws the axes with anti-aliased lines and renders the bars with a gap between them.'
      ],
      highlights: [
        'Bubble sort visualization with 200 ms comparisons and 150 ms swaps, exactly like the original',
        'SPACE runs the sort; R reshuffles 100 bars',
        '800×450 raylib-cpp window with a reusable Graph class',
        'Local git repository — source available on request'
      ],
      sourceNote: 'Local git repository (source available on request). The demo here is a JavaScript recreation.'
    },
    {
      id: 'regex',
      name: 'Regex',
      short: 'Regex engine in C: recursive-descent parser → Thompson ε-NFA → DFA → matcher',
      tagline: 'Regex engine via Thompson NFA → DFA',
      category: 'compilers',
      year: '2026',
      status: 'done',
      featured: false,
      stack: ['C', 'Automata theory', 'NFA/DFA', 'Parsers'],
      github: null,
      demo: 'regex',
      summary: 'A small regular-expression engine in C that compiles patterns to a DFA and runs them over input.',
      description: [
        'Regex implements the classic automata pipeline in about 400 lines of core C: a recursive-descent parser produces an AST (CHAR, CONCAT, UNION, STAR), Thompson’s construction turns the AST into an ε-NFA, subset construction with ε-closure turns the NFA into a DFA, and matching is a single pass over the DFA transition table.',
        'It supports literals, concatenation, alternation (|), Kleene star (*) and grouping. The tool takes a pattern and a string and prints 1 or 0.'
      ],
      highlights: [
        'Recursive-descent parser: regex → term → factor → atom',
        'Thompson NFA construction with ε-transitions',
        'Subset construction (ε-closure + move) into a DFA over a 128-symbol alphabet',
        'run_dfa() matches input in linear time with no backtracking',
        'Local git repository — source available on request; the demo is a JavaScript port of the same pipeline'
      ],
      sourceNote: 'Local git repository (source available on request).'
    },
    {
      id: 'bpe',
      name: 'BPE',
      short: 'Byte-pair encoding trainer in Zig: learns merges from a corpus, saves a binary model',
      tagline: 'Byte-pair encoding trainer in Zig',
      category: 'systems',
      year: '2026',
      status: 'done',
      featured: false,
      stack: ['Zig', 'Tokenization', 'BPE', 'Binary serialization'],
      github: null,
      demo: 'bpe',
      summary: 'A compact byte-pair encoding trainer that learns token merges from a corpus and serializes the model.',
      description: [
        'BPE (byte-pair encoding) starts with raw bytes as tokens and repeatedly merges the most frequent adjacent pair into a new token. It is the tokenization idea behind many modern language models, implemented here in about 220 lines of Zig.',
        'Tokens are u64 IDs: 0–255 are raw bytes and 256+ are learned merges. The trainer counts adjacent pairs in a hash map, merges the most frequent pair, stops when the best pair occurs too rarely, and writes the learned merges plus final token stream to a compact binary model file. A deserializer loads it back.'
      ],
      highlights: [
        'Tokens: u64 IDs, 0–255 raw bytes, 256+ learned merges',
        'Pair frequency table → merge most frequent pair → rewrite corpus until count threshold',
        'Binary model format: merge count, (left, right, new_id) triples, final token stream',
        'Training prints the merge table; a deserializer restores pairs + tokens',
        '~220 lines of Zig; locally trained on a 16 KB text corpus'
      ],
      sourceNote: 'Local git repository (source available on request). The demo is a JavaScript port of the trainer.'
    },
    {
      id: 'just',
      name: 'JUST-lang',
      short: 'Stack-based interpreted language in C: variables, labels, macros, preloaded args',
      tagline: '“JUST uses simple Tools” — a stack language in C',
      category: 'compilers',
      year: '2025',
      status: 'done',
      featured: false,
      stack: ['C', 'Interpreters', 'Stack machines', 'Language design'],
      github: 'https://github.com/satdarn/JUST-lang',
      demo: null,
      summary: 'A line-by-line integer stack language with variable and label spaces, macros, conditional jumps and command-line arguments.',
      description: [
        'JUST-lang is a tiny interpreted language built around an integer stack. Each line is a command; variables and labels live in two indexed spaces that can be addressed by name or by an index popped from the stack with $.',
        'It supports macros, conditional jumps, arithmetic, character and integer output, and “command line arguments” preloaded onto the stack with @PRESTACK. The interpreter is a single C file; examples include Fibonacci, character loops, macros and pseudo-arrays.'
      ],
      highlights: [
        'Commands: PUSH/POP, ADD/SUB/MUL/DIV/MOD, SWP/DUP, INC/DEC, comparisons',
        'Indexed variable + label spaces; DEF/SET/GET/VARINDEX/INCV/DECV',
        'LABEL, JMP, JMPZ, CALL, MACRO, @PRESTACK, PRINT/PRINTC/OUT/OUTC',
        'Example programs in examples/: fib.just, char.just, macros.just, arr.just',
        '~800 lines of C; public on GitHub'
      ],
      sourceNote: 'Public on GitHub — satdarn/JUST-lang.'
    },
    {
      id: 'bootstrap',
      name: 'Bootstrap',
      short: 'Statically typed, compiled, self-hosting systems language with a C bootstrap compiler',
      tagline: 'A self-hosting systems language',
      category: 'compilers',
      year: '2025',
      status: 'wip',
      featured: false,
      stack: ['C', 'Language design', 'Tokenizer', 'Parser', 'Self-hosting'],
      github: 'https://github.com/satdarn/Bootstrap',
      demo: null,
      summary: 'A systems language designed for self-hosting: strong static typing, explicit memory management, structs, arrays and method syntax.',
      description: [
        'Bootstrap is a statically typed, compiled systems language designed to be self-hosted. It aims for the safety and expressiveness of modern languages without the compiler complexity that gets in the way.',
        'The repo contains the language spec (PDF + LaTeX), grammar, a C bootstrap compiler (bsc) with tokenizer, parser and AST, and example programs. Features include no implicit conversions, explicit new/delete, method syntax that desugars to function calls, array and struct literals, and an opaque File type.'
      ],
      highlights: [
        'Strong static typing with no implicit conversions',
        'Explicit memory management with new/delete syntax; method call desugaring',
        'Arrays, structs, array/struct literals, opaque File type',
        'C bootstrap compiler: tokenizer → parser → AST; grammar + full spec in spec/',
        'GitHub: satdarn/Bootstrap'
      ],
      sourceNote: 'Public on GitHub — satdarn/Bootstrap.'
    },
    {
      id: 'javaml',
      name: 'JavaML',
      short: 'Machine learning from scratch in Java: multilayer perceptrons and convolution',
      tagline: 'ML from scratch in Java',
      category: 'ml',
      year: '2025',
      status: 'done',
      featured: false,
      stack: ['Java', 'Gradle', 'Neural networks', 'Convolution'],
      github: 'https://github.com/satdarn/JavaML',
      demo: null,
      summary: 'A suite of tools for multilayer perceptrons and convolution written in pure Java.',
      description: [
        'JavaML is a pure-Java machine learning toolkit built around dense multilayer perceptron networks and convolution experiments, with a Gradle project layout under app/.',
        'No ML frameworks — the forward pass, backpropagation and training loops are implemented directly to understand the math and the engineering.'
      ],
      highlights: [
        'Multilayer perceptron with configurable layers and training',
        'Convolution experiments and test drivers',
        'Gradle project; ~2,900 lines of Java',
        'GitHub: satdarn/JavaML'
      ],
      sourceNote: 'Public on GitHub — satdarn/JavaML.'
    },
    {
      id: 'minilang',
      name: 'Minilang',
      short: 'Python compiler targeting ARMv6 assembly: lexer, parser, semantics, codegen',
      tagline: 'A Python compiler targeting ARMv6 assembly',
      category: 'compilers',
      year: '2026',
      status: 'done',
      featured: false,
      stack: ['Python', 'ARMv6 assembly', 'Compilers', 'Codegen'],
      github: null,
      demo: null,
      summary: 'A complete teaching compiler from a small C-like language down to ARMv6 assembly.',
      description: [
        'Minilang compiles a small typed language to ARMv6 assembly through a full pipeline in Python: lexical analysis, parsing, semantic checks and code generation producing assembly compatible with a course ARM template.',
        'The language has num and char types, one-dimensional arrays with compile-time bounds checks, arithmetic/bitwise/logical expressions, while and for loops, and functions with parameters and return values. Included examples compile factorial, floating-point conversion helpers and more.'
      ],
      highlights: [
        'Pipeline: tokenizer → parser → semantic analysis → ARMv6 code generation',
        'Types: num, char and bounded 1-D arrays',
        'Control flow: while/for, if/else, functions with parameters and returns',
        '~1,600 lines of Python + generated .S examples (factorial, fpconvert, arrays)'
      ],
      sourceNote: 'Local repository (course project) — source available on request.'
    },
    {
      id: 'pynetworklib',
      name: 'PyNetworkLib',
      short: 'Python library for dense MLPs with config + hyperparameter optimization modules, pip-packaged',
      tagline: 'A small neural-network library in Python',
      category: 'ml',
      year: '2024',
      status: 'done',
      featured: false,
      stack: ['Python', 'Packaging', 'Neural networks', 'Optimization'],
      github: null,
      demo: null,
      summary: 'An installable Python library providing trainable dense multilayer perceptrons, configuration, and hyperparameter optimization.',
      description: [
        'PyNetworkLib is structured as a real library rather than a script: a network module with trainable dense multilayer perceptrons, a configuration module to store parameters for training and optimization, and an optimization module that builds an optimized network structure and hyperparameters for a dataset.',
        'It is packaged with setup.py (pip install pynetworklib), documented, and includes a style guide and tests.'
      ],
      highlights: [
        'network, configuration and optimization modules',
        'Docs, style guide and test suite',
        'pip-installable via setup.py',
        'Local repository — source available on request'
      ],
      sourceNote: 'Local repository (source available on request).'
    }
  ];

  /* Smaller experiments, shown with `ls -a` or mentioned at the end of `about`. */
  var ARCHIVE = [
    { name: 'parser', desc: 'C recursive-descent parser that builds a CFG rule table (128 lines)', local: true },
    { name: 'mkdownrndr', desc: 'Markdown renderer experiment in C + raylib', local: true },
    { name: 'matrix_lib', desc: 'C matrix math library with a test suite', local: true },
    { name: 'pda', desc: 'Two-stack pushdown automaton simulator in Python (JSON configs)', local: true },
    { name: 'gravyai', desc: 'C byte-pair encoder + corpus collection scripts (precursor to bpe)', local: true },
    { name: 'pokergui', desc: 'Flask poker-odds GUI with templates and static assets', local: true },
    { name: 'scheduleparse', desc: 'Schedule parser + calendar export scripts in Python', local: true },
    { name: 'ollama-gui', desc: 'Local LLM front-end experiments in Python', local: true },
    { name: 'pyLife', desc: "Conway's Game of Life with pygame", local: true },
    { name: 'SwerveDriveV2', desc: 'FRC robotics swerve drive Java code', github: 'https://github.com/satdarn/SwerveDriveV2' },
    { name: 'pydoom', desc: 'Python software-rendering raycasting experiment', github: 'https://github.com/satdarn/pydoom' },
    { name: 'Stock-Bot-V1', desc: 'Python stock-data / trading bot experiment', github: 'https://github.com/satdarn/Stock-Bot-V1' },
    { name: 'NerfAimbot', desc: 'OpenCV nerf aim-assist (2022)', github: 'https://github.com/satdarn/NerfAimbot' },
    { name: 'pySortAlgo', desc: 'Sorting algorithm visualizations in Python', github: 'https://github.com/satdarn/pySortAlgo' },
    { name: '3dPygameExperiments', desc: 'Basic software 3D renderer in pygame', github: 'https://github.com/satdarn/3dPygameExperiments' },
    { name: 'dotfiles', desc: 'Shell / editor / window-manager dotfiles', github: 'https://github.com/satdarn/dotfiles' }
  ];

  window.PF_DATA = {
    profile: PROFILE,
    projects: PROJECTS,
    demos: DEMOS,
    archive: ARCHIVE
  };
})();
