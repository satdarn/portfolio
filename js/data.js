/* Portfolio content. Everything here is plain data so it is easy to edit. */
(function () {
  'use strict';

  var PROFILE = {
    name: 'Joseph Bronsten',
    handle: 'satdarn',
    email: 'josephbronsten@gmail.com',
    github: 'https://github.com/satdarn',
    location: 'La Jolla, CA',
    role: 'Low-level systems, compilers & backend software',
    bio: 'Aspiring software developer and IT security professional with a strong background in low-level systems, compilers, and game engines.',
    status: 'Seeking a Summer 2027 software engineering internship',
    currently: 'Building Ego — a 32-bit RISC ISA, emulator, assembler, compiler and kernel, from scratch.',
    educationShort: 'B.S. Computer Engineering @ UC San Diego (expected June 2028)',
    experienceShort: 'IT Support Intern @ Fillmore USD · Primary Organizer, CRC@UCSD · Team Captain, FIRST Robotics',
    languages: ['Zig', 'C', 'C++', 'Java', 'Python', 'SQL', 'x86_64 asm', 'ARM asm', 'Bash'],
    interests: ['Operating systems', 'Compilers & language design', 'Emulators & ISA design', 'Backend services & automation', 'Game engines & graphics', 'Systems security']
  };

  /* Resume content — the same data rendered by the `resume` command / print view.
     Facts come from the master resume in ~/projects_back_up/temp_projects/projects/intern/resume.md
     plus the repos. Phone number intentionally left off the public site. */
  var RESUME = {
    updated: 'December 2026',
    summary: 'Computer Engineering student at UC San Diego (expected June 2028) with hands-on experience across low-level systems, compilers, backend services, and IT support. I build complete computing stacks from scratch, ship tested self-hosted tools, and have supported a district-wide Windows 11 deployment.',
    education: [
      {
        school: 'University of California, San Diego',
        degree: 'B.S. Computer Engineering',
        dates: 'Expected June 2028',
        details: [
          'GPA: 3.49/4.0',
          'Relevant coursework: Operating Systems Principles, Computer Organization, Systems Programming & Software Tools, Design & Analysis of Algorithms, Theory of Computation, Circuits & Systems'
        ]
      },
      {
        school: 'Moorpark College (dual enrollment)',
        degree: 'IT coursework',
        dates: '',
        details: ['Networking, PC Repair, Virtualization, Systems Troubleshooting']
      }
    ],
    skills: [
      { group: 'Languages', items: ['C', 'C++', 'Zig', 'Python', 'Java', 'Bash', 'SQL'] },
      { group: 'Systems', items: ['Linux', 'POSIX', 'x86-64', 'x86-64 / ARM assembly', 'multithreading & concurrency', 'memory management', 'compilers', 'emulators', 'computer architecture'] },
      { group: 'Backend & data', items: ['FastAPI', 'Flask', 'REST APIs', 'SQLite', 'Gunicorn', 'Docker', 'Docker Compose', 'Caddy', 'systemd'] },
      { group: 'Tooling & practice', items: ['Git', 'GitHub Actions (CI)', 'Make', 'pytest / unittest', 'technical documentation'] },
      { group: 'IT & hardware', items: ['Windows 11 imaging', 'PC repair', 'virtualization', 'networking', 'troubleshooting', 'Raspberry Pi / GPIO / I2C'] }
    ],
    projects: [
      {
        name: 'Ego — a complete computing stack from scratch',
        stack: 'Zig',
        link: 'https://github.com/satdarn/ego',
        bullets: [
          'Built a 32-bit RISC instruction set (16 general-purpose registers, traps, CSRs, memory map) plus an emulator, assembler/linker, and stage-0 compiler, roughly 13k lines of Zig.',
          'Compiler lowers Ego source through a lexer, parser, type checker, and code generator to Ego assembly; the assembler emits EGOEXE images that execute on the emulator.',
          'Added acceptance tests for strings, factorial, structs and pointers, enums with `match`, and arrays; GitHub Actions runs `zig build test` and a formatting check on every push and pull request.',
          'Specified and scaffolded the Ego OS: assembly boot trampoline and kernel stubs are in place, with traps, syscalls, preemptive scheduling, ramfs, and a shell designed for the first bootable image.'
        ]
      },
      {
        name: 'Internship tracker and resume tailoring service',
        stack: 'Python, FastAPI, SQLite',
        link: '',
        bullets: [
          'Built a CLI and FastAPI web app over SQLite with versioned migrations, source-priority deduplication across Simplify, Greenhouse, Lever, Ashby, and jobspy, and streaming link-liveness checks.',
          'Added a scheduler that syncs every six hours, a token-authenticated Tailscale dashboard, SMTP digests, and a systemd user service deployment.',
          'Integrated a local LLM (Ollama, optional Anthropic) pipeline that drafts tailored resumes and cover letters from a master resume, with cached job descriptions, retries, and prompt-injection guards; renders Markdown → LaTeX → PDF via pandoc and latexmk.'
        ]
      },
      {
        name: 'Vario — compiler front end for a systems language',
        stack: 'C',
        link: 'https://github.com/satdarn/vario',
        bullets: [
          'Implemented a lexer, a recursive-descent parser with error recovery and synchronization, a type system, semantic analysis, and IR definitions, about 8k lines of C.',
          'Built an arena allocator plus dynamic-array and hash-map utilities used by the AST, symbol tables, and type checker.',
          'Language supports typed functions, pointers, slices, objects with methods, enums, tagged unions, and constants; x86-64 code generation is the next milestone.'
        ]
      },
      {
        name: 'ALFIO — compiler for a minimal systems language',
        stack: 'Zig',
        link: 'https://github.com/satdarn/ALFIO',
        bullets: [
          'Wrote a compiler targeting the x86-64 System V ABI for an integer-only language with raw syscalls and manual pointer arithmetic; started an aarch64 backend.',
          'Embedded the standard library into the compiler binary at build time with Zig comptime, compiling it to an object file linked into every output binary.',
          'Implemented the standard library in ALFIO itself: syscall wrappers (open, close, read, write, mmap, munmap), string operations, integer formatting, and a heap allocator.'
        ]
      },
      {
        name: 'Feeding San Diego — nonprofit blog and blue/green deployment',
        stack: 'Flask, Docker Compose, Caddy',
        link: 'https://github.com/satdarn/cce3-feeding-san-diego-blog',
        bullets: [
          'Built a Flask site with article rendering, a thread-safe comment store, pagination, and a health endpoint.',
          'Deployed blue/green with Docker Compose behind a Caddy reverse proxy using health-checked failover; the deploy script aborts before switching slots if the new container fails its health check.'
        ]
      },
      {
        name: 'Week Planner and Waypoint — self-hosted planning tools',
        stack: 'FastAPI, Flask, SQLite',
        link: '',
        bullets: [
          'Week Planner: one SQLite database (WAL mode) exposed through a CLI, a FastAPI JSON API, and a Flask PWA front end, with markdown import/export, tests, and a Docker Compose deployment to a Raspberry Pi over Tailscale.',
          'Waypoint: Flask JSON API with numbered SQL migrations and a pytest suite; events, recurrence, and a background worker are next.'
        ]
      }
    ],
    experience: [
      {
        role: 'IT Support Intern',
        org: 'Fillmore Unified School District',
        dates: 'June 2024 – August 2024',
        bullets: [
          'Resolved hardware and software issues for students and staff across seven school sites.',
          'Supported a district-wide Windows 11 deployment, including device imaging and OS upgrades.',
          'Handled district-owned devices and user data in a customer-facing environment.'
        ]
      },
      {
        role: 'Primary Organizer',
        org: 'Combat Robotics Club at UCSD (CRC@UCSD)',
        dates: 'September 2024 – Present',
        bullets: [
          'Organize meetings, resources, events, and recruitment for the club.',
          'Doubled meeting attendance and increased event attendance.',
          'Hosted UCSD\'s first combat robotics competition.'
        ]
      },
      {
        role: 'Team Captain',
        org: 'Fillmore Robotics Team (FIRST Robotics Competition)',
        dates: 'January 2021 – May 2024',
        bullets: [
          'Led a 15+ member team through 8-week build cycles, coordinating mechanical, electrical, and programming subteams.',
          'Designed and iterated on CAD models for competition robots and trained team members in programming fundamentals.'
        ]
      }
    ],
    additional: 'More projects: Korn (x86_64 OS), ArenaDS (arena/array/hash map in C), Hypr (BPE + transition LM in C), JavaML (MLP + convolution from scratch), JUST-lang, Bootstrap, Glyph, fantasy draft optimizer.'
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
    },
    intern: {
      title: 'intern',
      subtitle: 'Internship tracker + resume tailor',
      blurb: 'A recreation of my internship tracker: real Summer 2027 listings from its SQLite database, title-keyword scoring, status tracking, and a preview of the fact-checked resume/cover-letter tailoring pipeline.',
      sourceNote: 'JavaScript recreation of intern (original: Python, FastAPI + SQLite + APScheduler + Ollama + LaTeX, local repo). Listings are real rows from the shipped database; the tailoring preview is rule-based and uses only facts from the master resume.'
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
      id: 'intern',
      name: 'Intern',
      short: 'Internship tracker + resume tailoring service: job feeds, SQLite, FastAPI, scheduler, LLM drafts → PDF',
      tagline: 'Find, track and tailor Summer 2027 internship applications',
      category: 'automation',
      year: '2026',
      status: 'active',
      featured: true,
      stack: ['Python', 'FastAPI', 'SQLite', 'APScheduler', 'Ollama / Anthropic', 'pandoc + LaTeX', 'systemd', 'Tailscale', 'SMTP'],
      github: null,
      demo: 'intern',
      summary: 'A CLI and 24/7 FastAPI service that aggregates Summer 2027 internship listings, scores and deduplicates them, tracks application status, and uses a local LLM to draft tailored resumes and cover letters — rendered to PDF with LaTeX.',
      description: [
        'Intern solves the repetitive part of applying to dozens of internships. It pulls Summer 2027 listings from the Simplify feed, Greenhouse/Lever/Ashby company boards and optional jobspy scraping, filters by title keywords and location, and stores everything in SQLite with stable job IDs (`PRAGMA user_version` migrations, `flock` single-flight sync, per-source commits, and deterministic dedupe that lets company boards upgrade aggregator rows).',
        'Applications get a status pipeline with events and run logs, cached job descriptions, streaming link-liveness checks with per-host concurrency limits, and SMTP notifications plus a daily digest of new matches, follow-ups and deadlines. A FastAPI dashboard with Jinja templates runs on loopback with token auth and a background APScheduler, deployed as a systemd user service behind `tailscale serve`.',
        'For shortlisted jobs, the tailored pipeline asks a local Ollama model (or Anthropic) to draft a one-page resume, cover letter and review notes from a master `resume.md` under strict factuality rules. The job description is isolated in a delimiter with an ignore-instructions guard, retries use backoff, and artifacts are rendered Markdown → LaTeX → PDF with pandoc and latexmk (drafting still succeeds if TeX is missing). The working database holds 51 tracked listings and 5 tailored resume/cover-letter/PDF sets.'
      ],
      highlights: [
        'CLI (`sync`, `list`, `mark`, `tailor`, `render`, `digest`, `serve`) sharing one SQLite database with the web service',
        'Sources: Simplify feed, Greenhouse/Lever/Ashby boards, optional jobspy; source-priority dedupe on (company, title)',
        'Versioned migrations (`PRAGMA user_version`), `flock` single-flight sync, per-source commits, status history + run log',
        'Tailoring pipeline: master resume → Ollama/Anthropic → Markdown/LaTeX/PDF via pandoc + latexmk, with prompt-injection guard and cached JDs',
        'Service: FastAPI + Jinja dashboard, token auth, background APScheduler (sync every 6h, link checks, daily digest), SMTP email, systemd user unit + Tailscale',
        '~2.3k lines of Python across 7 modules, a unittest suite, and 5 generated resume/cover-letter/PDF sets in `out/`'
      ],
      extras: [
        {
          title: 'WORKFLOW',
          items: [
            '$ python intern.py sync               # fetch Simplify + company boards',
            '$ python intern.py list               # browse scored matches',
            '$ python intern.py mark 12 applied --note "referred by ..."',
            '$ python intern.py tailor 12          # out/12-company-role/{resume,cover_letter,notes}.md + .tex/.pdf',
            '$ python intern.py render 12          # re-render LaTeX/PDF without calling the model',
            '$ python intern.py digest             # preview new matches / follow-ups / deadlines',
            '$ python intern.py serve              # http://127.0.0.1:8010'
          ]
        }
      ],
      sourceNote: 'Local repository — not pushed to GitHub yet. The browser demo is a JavaScript recreation; source and generated PDFs available on request.'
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
      github: 'https://github.com/satdarn/korn',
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
      sourceNote: 'Public on GitHub — satdarn/korn. Happy to walk through the source or demo it in QEMU.'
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
      short: 'Statically typed compiler front end in C: lexer, parser, semantic analysis, IR, arena allocator',
      tagline: 'A statically typed compiler front end in C',
      category: 'compilers',
      year: '2026',
      status: 'wip',
      featured: true,
      stack: ['C', 'Compilers', 'Parsers', 'Semantic analysis', 'AST / IR', 'Arena allocator'],
      github: 'https://github.com/satdarn/vario',
      demo: null,
      summary: 'A from-scratch compiler for a small statically typed language: slices, objects with explicit lifetimes, tagged unions, strong typing and typed pointers.',
      description: [
        'Vario is a compiler in C for a language with modern systems features and no hidden behavior: strongly typed functions, slices for strings and arrays, objects with explicit constructors/destructors, tagged unions, enums, constants and typed pointers.',
        'The front end is a clean multi-stage C pipeline — tokenizer → recursive-descent parser with error recovery and synchronization → type system and semantic analysis → IR definitions — split across parser, sema, nodes, util and main modules with dependency tracking, ASAN and profiling targets in the Makefile. A small arena allocator plus dynamic-array and hash-map utilities back the AST, symbol tables and type checker. x86-64 code generation is the next milestone; the language reference lives in the README.'
      ],
      highlights: [
        'Language design: functions, objects (struct + methods + ctor/dtor), tagged unions, slices, typed pointers, strong typing',
        'Front end: tokenstream → recursive-descent parser with error recovery → semantic analysis → IR definitions',
        'Arena allocator + dynamic array / hash map utilities used by AST, symbol tables and type checker',
        'Self-contained Makefile with debug (ASAN + gprof) and test targets',
        '~8k lines of C; tested against `.var` programs; x86-64 codegen next'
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
    },
    {
      id: 'feedingsandiego',
      name: 'Feeding San Diego',
      short: 'Flask nonprofit blog with comments, pagination and blue/green Docker + Caddy deployment',
      tagline: 'Nonprofit blog with health-checked blue/green deploys',
      category: 'web',
      year: '2026',
      status: 'done',
      featured: false,
      stack: ['Python', 'Flask', 'Gunicorn', 'Docker Compose', 'Caddy', 'JSON persistence', 'ngrok'],
      github: 'https://github.com/satdarn/cce3-feeding-san-diego-blog',
      demo: null,
      summary: 'A Flask blog for Feeding San Diego with article pages, thread-safe comments, pagination and a blue/green Docker Compose deployment behind a health-checked Caddy proxy.',
      description: [
        'A Flask blog built for Feeding San Diego: article pages and listings rendered from JSON content with custom pretty-date and bold/paragraph filters, pagination at 5 posts per page, a stable server-side lorem fallback, and a `/healthz` endpoint. Comments are validated (40-char names, 500-char bodies), capped at 200 per post, and persisted to JSON behind a thread lock so concurrent requests cannot corrupt the file.',
        'Deployment is blue/green: two identically built app containers sit behind a Caddy reverse proxy that health-checks `/healthz` and fails over between slots. `deploy.sh` builds the new slot, waits up to 180 seconds for it to become healthy, aborts before switching if it does not, then drains the old slot and records the active one. An optional ngrok Compose profile exposes public demo URLs, and scripts generate offline HTML/PDF editions.'
      ],
      highlights: [
        'Flask routes: article index + pagination, slug pages, POST comments, custom 404 page, `/healthz`',
        'Thread-safe JSON comment store with lock-protected reload/save, per-post and length caps',
        'Blue/green Docker Compose deployment: `blue` + `green` app services behind Caddy with `lb_policy first` and health-checked failover',
        '`deploy.sh` gates the slot switch on container health and leaves the current slot serving if the new one fails',
        'Gunicorn config, optional ngrok tunnel profile, offline HTML/PDF build scripts',
        '243-line Flask app + Jinja templates; public on GitHub'
      ],
      sourceNote: 'Public on GitHub — satdarn/cce3-feeding-san-diego-blog.'
    },
    {
      id: 'planner',
      name: 'Week Planner',
      short: 'Week-by-week planner: CLI + FastAPI JSON API + Flask PWA over one SQLite DB, deployed to a Pi',
      tagline: 'A self-hosted week-by-week planner',
      category: 'web',
      year: '2026',
      status: 'done',
      featured: false,
      stack: ['Python', 'FastAPI', 'Flask', 'SQLite (WAL)', 'Docker Compose', 'Gunicorn', 'PWA / service worker', 'Raspberry Pi / Tailscale'],
      github: null,
      demo: null,
      summary: 'Track classes, assignments, assessments and work shifts week by week through a CLI, a FastAPI JSON API and a Flask PWA front end, all over one SQLite database.',
      description: [
        'Week Planner tracks classes, assignments, assessments and work shifts week by week. One SQLite database (WAL mode) backs three interfaces: an argparse CLI with one-shot commands and an interactive REPL, a FastAPI JSON API, and a Flask front end with a mobile/PWA shell. Every operation is its own short transaction and nothing is cached in memory, so the CLI and API can safely share the same database.',
        'CLI `[A1]`/`[S1]`/`[T1]` handles are resolved against a snapshot of the IDs printed by the last `show`/`next`/`prev`, so concurrent edits cannot retarget a `done` or `rm`. Markdown import/export gives greppable, git-diffable backups; a pytest suite covers the domain layer; Docker Compose runs the API and Gunicorn web container with health checks, deployed to a Raspberry Pi over Tailscale with a pre-flight SQLite integrity check.'
      ],
      highlights: [
        '~2.3k lines of Python: data layer (ORM models + Store/Week facade), date/time search, markdown I/O, display, CLI, API, Flask server, tests',
        'Single SQLite DB in WAL mode with short transactions; snapshot file prevents stale CLI ids from touching the wrong row',
        'Markdown import/export for migration, backups and diffable snapshots; refuses to overwrite a non-empty DB without `--replace`',
        'FastAPI + Pydantic models and a Flask proxy/static UI; PWA manifest + conservative online-only service worker that never caches schedule data',
        'Docker Compose (API + Gunicorn web with healthcheck); deploy script rsyncs to a Raspberry Pi and verifies `PRAGMA integrity_check` first'
      ],
      sourceNote: 'Local repository — source available on request.'
    },
    {
      id: 'waypoint',
      name: 'Waypoint',
      short: 'Self-hosted task & schedule API: Flask, SQLite migrations, strict timezones, pytest suite',
      tagline: 'A strict, self-hosted task API in progress',
      category: 'web',
      year: '2026',
      status: 'wip',
      featured: false,
      stack: ['Python', 'Flask', 'SQLite', 'Gunicorn', 'pytest'],
      github: 'https://github.com/satdarn/waypoint',
      demo: null,
      summary: 'An API-first personal task and schedule manager: strict JSON contracts, transactional migrations, careful timezone handling and a thick test suite.',
      description: [
        'Waypoint is a self-hosted personal task and schedule manager built API-first. Milestones 1–3 are implemented and tested: environment-driven config with validation, a SQLite layer with numbered transactional migrations and schema bookkeeping, `/api/v1/health` that reports unmigrated databases as 503, category CRUD, and task CRUD with complete/reopen.',
        'The API is strict by design: unknown or read-only fields are rejected, deadlines are either timestamps or date-only (never both), local date-only deadlines are stored without UTC conversion, busy databases return 503 with Retry-After, and errors share one JSON shape. Tests run against a temporary database per test with an injectable clock; events, recurrence, a background worker, Bash CLI and web UI are the next milestones.'
      ],
      highlights: [
        'Milestones 1–3 complete: config, SQLite/migrations/health, categories API, tasks API',
        'Numbered SQL migrations applied in a transaction with `schema_migrations` bookkeeping; safe to re-run',
        'Strict API conventions: uniform JSON error codes, reject unknown fields, deterministic sorting + paging, idempotent complete/reopen',
        'Explicit time handling: UTC instants, IANA zone for date-only deadlines, DST-aware parsing, inclusive local-date `due_before` / `due_after` filters',
        '853 lines of pytest tests using a temp DB per test and a fixed injectable clock; Gunicorn/WSGI entry point',
        'Next: events/recurrence/agenda, worker, Bash CLI, web UI'
      ],
      sourceNote: 'Public on GitHub — satdarn/waypoint.'
    },
    {
      id: 'fantasy',
      name: 'Fantasy Draft Optimizer',
      short: 'Fantasy football decision-support engine in Python: PPR scoring, value-based drafting, pytest',
      tagline: 'Value-based fantasy draft optimization in Python',
      category: 'ml',
      year: '2026',
      status: 'wip',
      featured: false,
      stack: ['Python', 'pytest', 'NumPy / pandas', 'Optimization', 'Scoring models'],
      github: 'https://github.com/satdarn/fantasy_draft_bot_2026',
      demo: null,
      summary: 'A league-specific fantasy football decision-support engine: full PPR scoring, replacement-level player valuation and draft recommendations.',
      description: [
        'A league-specific decision-support platform for a 12-team PPR fantasy football league, aiming to recommend the action that maximizes win probability rather than generic advice. The current codebase models players, projections, league roster rules and a complete PPR scoring engine (passing, rushing, receiving, kicking, defense, returns and fumbles).',
        '`DraftOptimizer` computes replacement levels at every position including the FLEX pool (RB/WR/TE), derives player value over replacement, and boosts players at unfilled starting positions to recommend the next pick. Data modules cover historical and synthetic player/season generation, with pytest tests for scoring and historical data. The live draft assistant and season-long waiver/trade planning are next.'
      ],
      highlights: [
        'Full PPR scoring engine: passing, rushing, receiving, kicking, defense, return and fumble rules',
        'Value-based drafting: replacement level per position, FLEX replacement pool, player value over replacement',
        'Roster-need multiplier increases priority for unfilled starting slots; deterministic `recommend_pick` with textual reason',
        'Player/projection/league models plus synthetic and historical data generators',
        '~670 lines of Python across a `src/fantasy/` package; pytest suite for scoring and data; pyproject with NumPy/pandas',
        'Status: draft optimizer core implemented; live draft assistant and in-season optimization planned'
      ],
      sourceNote: 'Public on GitHub — satdarn/fantasy_draft_bot_2026.'
    },
    {
      id: 'arenads',
      name: 'ArenaDS',
      short: 'Single-header C arena allocator + dynamic array + hash/string map, stb_ds-inspired',
      tagline: 'A single-header arena, array and hash map library in C',
      category: 'systems',
      year: '2026',
      status: 'done',
      featured: false,
      stack: ['C', 'Arena allocator', 'Dynamic arrays', 'Hash maps', 'Testing'],
      github: 'https://github.com/satdarn/arena_ds',
      demo: null,
      summary: 'A single-header C data-structure library: an arena allocator, dynamic arrays and hash maps/string maps loosely modeled on stb_ds, with a standalone test harness.',
      description: [
        'ArenaDS packages the low-level containers I kept rewriting in compilers and interpreters into one header-only C library. Defining `ARENA_DS_IMPLEMENTATION` in one translation unit emits the implementation; normal includes stay clean. The arena allocates aligned blocks with a configurable default block size and gives oversized allocations their own block.',
        'On top of the arena sit typed dynamic arrays and hash maps/string maps with an stb_ds-like API. A 370-line test harness in `main.c` exercises alignment, growth, hash collisions, map updates and deletion/cleanup paths.'
      ],
      highlights: [
        '652-line single header with compile-time options (e.g. `ARENA_DEFAULT_BLOCK_SIZE`)',
        'Arena blocks, aligned allocations and oversized-block handling',
        'Dynamic arrays and hash maps / string maps with an stb_ds-inspired API',
        '370-line standalone test harness (assert-style checks with pass/fail summary)',
        'Builds with `make`; the test harness passes 3,277 checks'
      ],
      sourceNote: 'Public on GitHub — satdarn/arena_ds.'
    },
    {
      id: 'myjvm',
      name: 'JVM-in-Zig',
      short: 'Java class-file parser in Zig: constant pool, fields, methods, attributes',
      tagline: 'Reading Java bytecode class files in Zig',
      category: 'systems',
      year: '2026',
      status: 'wip',
      featured: false,
      stack: ['Zig', 'JVM class format', 'Binary parsing', 'Allocators'],
      github: null,
      demo: null,
      summary: 'Early work toward a JVM in Zig: a big-endian Java `.class` reader that parses the constant pool, fields, methods and attributes of compiled classes.',
      description: [
        '`native_java/src/main.zig` implements a class-file reader in Zig: `ClassFileReader.readBytes/readInt` handle big-endian fields and `ClassFile.read` parses the magic, minor/major versions, constant pool, access flags, this/super class, interfaces, fields and methods with their attribute tables. The reader is generic over the JVM class structure and frees everything through a `deinit` allocator path.',
        'Compiled `.class` files are embedded into the binary with `@embedFile`, so the prototype can parse a real `MyArrayList.class` / `Main.class` with no runtime file handling. The first `my_jvm` experiment embeds `Main.class`; bytecode execution, object model and interpreter loop are the next steps.'
      ],
      highlights: [
        'Big-endian class-file reader over bounds-checked slices',
        'Parses constant pool entries, interfaces, fields, methods and attribute tables',
        '`@embedFile` plus allocator-owned structures with explicit `deinit` cleanup',
        'Early execution layer not yet implemented — honest WIP',
        'Local repositories — source available on request'
      ],
      sourceNote: 'Local repository — source available on request.'
    },
    {
      id: 'mp3player',
      name: 'Pi MP3 Player',
      short: 'Raspberry Pi MP3 player in Python: GPIO buttons, I2C LCD, VLC playlist',
      tagline: 'A hardware MP3 player on a Raspberry Pi',
      category: 'hardware',
      year: '2026',
      status: 'done',
      featured: false,
      stack: ['Python', 'Raspberry Pi', 'RPi.GPIO', 'I2C 16×2 LCD', 'VLC', 'Threading'],
      github: null,
      demo: null,
      summary: 'A Python MP3 player for Raspberry Pi with a physical button interface and a 16×2 I2C character LCD.',
      description: [
        'A Python MP3 player for Raspberry Pi with a physical button interface and a 16×2 I2C character LCD. Five GPIO buttons (play/pause, next, previous, volume up/down) use falling-edge callbacks with debounce, while VLC handles playback from an `~/Music` playlist.',
        'The LCD driver writes 4-bit nibbles over I2C and shows the current track and playlist position; missing LCD hardware degrades gracefully. Playback supports wraparound track skipping, pause/resume, ±10 volume steps and a clean shutdown that stops VLC and clears the display.'
      ],
      highlights: [
        '5 GPIO buttons with debounced interrupt callbacks (play/pause, next, prev, vol ±10)',
        '16×2 I2C LCD driver in 4-bit mode; track name/position/volume display with graceful fallback',
        'VLC playlist playback with wraparound and state tracking',
        '267-line single-file Python project; local repository — source available on request'
      ],
      sourceNote: 'Local repository — source available on request.'
    },
    {
      id: 'hypr',
      name: 'Hypr',
      short: 'Tiny language model in C: BPE trainer with pthread merges + temperature-sampled transitions',
      tagline: 'A BPE + transition language model in C',
      category: 'ml',
      year: '2026',
      status: 'beta',
      featured: false,
      stack: ['C', 'pthreads', 'BPE tokenizer', 'Hash maps', 'Serialization', 'Sampling'],
      github: 'https://github.com/satdarn/hypr',
      demo: null,
      summary: 'A compact text model in C: train BPE merges on a corpus, compile token transitions, then sample continuations with temperature.',
      description: [
        'Hypr is a compact text model written in C. Training builds a byte-pair-encoding vocabulary from a corpus with a hash-map frequency table, merges the most frequent pair iteratively (parallelized with pthreads for large token arrays, threshold-gated for short ones), and serializes the vocabulary and model transitions to disk.',
        'The runtime loads a trained model, encodes a seed string into BPE tokens, compiles pairwise transitions into sorted cumulative sampling tables, and generates text token by token with temperature-scaled log-count probabilities (or greedy mode at temperature ≤ 0). The CLI exposes `train` and `run`; Python helper scripts collect Wikipedia/lyrics corpora.'
      ],
      highlights: [
        'BPE vocabulary training with hash-map pair counts and a 12-thread merge pass (`pthreads`)',
        'Model compilation from token transitions to cumulative probability tables; recursive token expansion',
        'Temperature sampling with xorshift RNG + greedy decoding; seed encoding and token output',
        'Model serialization/deserialization; corpus helper scripts',
        '~1.9k lines of C across cli/train/run/model/serialize/common modules'
      ],
      sourceNote: 'Public on GitHub — satdarn/hypr.'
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
    { name: 'dotfiles', desc: 'Shell / editor / window-manager dotfiles', github: 'https://github.com/satdarn/dotfiles' },
    { name: 'web_builder', desc: 'Flask dashboard that runs structured per-project actions and streams NDJSON stdout/stderr', local: true },
    { name: 'context_web', desc: 'Flask UI that generates copyable/downloadable context dumps from a directory tree', local: true },
    { name: 'mocapv1', desc: 'MediaPipe + OpenCV real-time pose-landmark prototype in Python', local: true },
    { name: 'backbone', desc: 'C UDP server + raylib game/networking experiment', local: true },
    { name: 'laika', desc: 'MuJoCo rigid-body simulation experiment in Python', local: true },
    { name: 'alpha', desc: 'Zig + raylib 3D camera / mesh rendering experiment', local: true },
    { name: 'project_site', desc: 'Early Flask terminal-style portfolio prototype generating man-page project docs', local: true }
  ];

  window.PF_DATA = {
    profile: PROFILE,
    resume: RESUME,
    projects: PROJECTS,
    demos: DEMOS,
    archive: ARCHIVE
  };
})();
