# satdarn portfolio

Terminal-style portfolio and resume for **Joseph Bronsten (`satdarn`)** — low-level systems,
compilers, backend tools and game engines.

Plain static HTML/CSS/JS. No build step, no dependencies, works straight from `file://`.

## Run locally

```sh
# any static file server works, or just open the file:
python3 -m http.server 8000
# → http://localhost:8000
```

You can also open `index.html` directly in a browser; every script is a classic
`<script>` (no ES modules) and all assets are local.

## Theme (from `~/dotfiles`)

The default theme is **Catppuccin Macchiato**, taken from the dotfiles:

| Dotfile | What was borrowed |
| --- | --- |
| `hypr/macchiato.conf` | full palette: base `#24273a`, mantle `#1e2030`, crust `#181926`, text `#cad3f5`, mauve `#c6a0f6`, blue `#8aadf4`, lavender `#b7bdf8`, green `#a6da95`, red `#ed8796`, overlay/surface greys |
| `hypr/hyprland.conf` | 10–12px rounding, subtle blur behind modal windows, mauve/blue accent framing |
| `waybar/style.css` + `macchiato.css` | JetBrains Mono font, lavender active-item highlight |
| `waybar` / `hyprlock.conf` | `JetBrainsMono Nerd Font` family name (falls back to bundled JetBrains Mono) |
| `ohmyposh/catppuccin.json` | prompt colors: user@host blue, path pink, lavender accents |
| `btop/themes/catppuccin_macchiato.theme` | secondary accents (green/peach/yellow/teal for status colors) |
| `nvim/.../catppuccin.lua` | flavor = macchiato |

Cycle themes with the top-bar button, or type `theme` / `theme green|amber|dos|macchiato`.
The three CRT phosphor themes (`green`, `amber`, `dos`) use VT323 and scanlines/flicker;
`macchiato` keeps a light scanline texture but drops the flicker.

Fonts are self-hosted in `assets/fonts/` under the SIL Open Font License:
JetBrains Mono (400–800) and VT323 — license texts are alongside the files.

## Commands

`help`, `ls`, `ls -a`, `ls demos`, `open <project>`, `man <project>`, `cat <project>`,
`cd <project>`, `demo <name>`, `demos`, `about`, `whoami`, `neofetch`, `contact`,
`email`, `github`, `resume [print]`, `cv`, `experience`, `theme [name]`, `clear`, `banner`.

Tab completes commands, project names and demo names; ↑/↓ walks history; `/` focuses
the prompt; `Esc` closes man pages and demos; links like `#/demo/ego`, `#/korn` and
`#/resume` are shareable.

## Resume

`resume` / `cv` (or the **resume** top-bar button) opens a terminal-styled resume built
from real data in `js/data.js` and the master resume in the backup `intern` project:
UCSD Computer Engineering coursework, technical skills, experience and leadership,
selected projects, and links. The button **print / save as PDF** uses the browser print
dialog; `@media print` renders a clean two-page letter-size PDF (no terminal chrome).
**copy plain text** puts an ATS-friendly text version on the clipboard. The personal
phone number from the master resume is intentionally left off the public site.

## Live demos

All demos run entirely in the browser:

- **ego** — a real assembler + 32-bit RISC emulator for the Ego ISA (encoding matches
  the Zig reference toolchain; presets: `hello.s`, `factorial.s`, `sum.s`).
- **intern** — real Summer 2027 listings from the shipped `internships.db`, config
  keyword scoring, status filters, and a rule-based preview of the resume-tailoring
  pipeline using only master-resume facts.
- **regex** — recursive-descent parser → Thompson ε-NFA → subset-construction DFA →
  step-wise matcher.
- **vis** — bubble-sort visualizer (bars, comparisons, swaps).
- **bpe** — byte-pair encoding trainer on editable text.
- **glyph** — HTML tokenizer + stack-based DOM tree builder.

The browser demos are JS recreations/ports of the local tools and are labelled as
such in the UI.

## Files

```
index.html              shell (top bar, terminal, status bar, modal layer)
css/style.css           themes, layout, demos, responsive + reduced-motion styles
js/data.js              profile, resume, projects, demos, archive (edit this to update content)
js/terminal.js          boot sequence, shell commands, routing, modals, themes
js/demos/*.js           interactive demos (ego-core.js is the assembler/emulator)
assets/fonts/           JetBrains Mono + VT323 woff2 and OFL licenses
```

To update content, edit `js/data.js` (`window.PF_DATA`). Demo ids in project entries
must match keys in `DEMOS`. The public resume lives in `RESUME`; keep it in sync with
the master `resume.md` in the local `intern` repo and double-check any claim before
publishing it.

## Deploy

Any static host works — GitHub Pages (push this directory to a repo and enable Pages),
Cloudflare Pages, Netlify, or `neocities`. No redirects or build command required.
