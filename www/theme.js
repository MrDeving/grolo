/* ============================================================
   ARISE THEME STUDIO  (www/theme.js)
   App-wide themes: brightness, signature themes, rank auras,
   custom hue, atmosphere effects. Delete this file + its <script>
   tag to remove the feature.
   ============================================================ */
(function () {
    'use strict';

    /* ---------- storage ---------- */
    const KEY = 'ariseTheme';
    const store = {
        get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    };

    /* ---------- widget themes (home-screen widgets: obsidian | frost, one choice per widget) ---------- */
    const WKEY = 'ariseWidgetTheme';
    function getWT() {
        try { const o = JSON.parse(store.get(WKEY) || '{}'); return { dailies: o.dailies === 'frost' ? 'frost' : 'obsidian', quests: o.quests === 'frost' ? 'frost' : 'obsidian', dd: o.dd === 'frost' ? 'frost' : 'obsidian', dq: o.dq === 'frost' ? 'frost' : 'obsidian', anim: o.anim !== false }; }
        catch (e) { return { dailies: 'obsidian', quests: 'obsidian', dd: 'obsidian', dq: 'obsidian', anim: true }; }
    }
    window.getWidgetThemes = function () { const w = getWT(); w.design = (window.AriseDesign && window.AriseDesign.get()) || 'default'; return w; };

    /* ---------- data ---------- */
    function hexToHsl(hex) {
        const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
        if (mx !== mn) {
            const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
            h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60;
        }
        return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
    }
    const SIG = [
        { id: 'system', name: 'System',         sub: 'CYAN HUD',  h: 199, s: 92, l: 60, bgH: 212, fx: 'stars' },
        { id: 'shadow', name: 'Shadow Monarch', sub: 'VIOLET',    h: 268, s: 85, l: 68, bgH: 262, fx: 'motes' },
        { id: 'blood',  name: 'Blood Rage',     sub: 'CRIMSON',   h: 2,   s: 84, l: 62, bgH: 350, fx: 'embers' },
        { id: 'jade',   name: 'Jade Gate',      sub: 'EMERALD',   h: 152, s: 75, l: 52, bgH: 165, fx: 'rain' },
        { id: 'gold',   name: 'Monarch Gold',   sub: 'S-CLASS',   h: 42,  s: 96, l: 58, bgH: 36,  fx: 'aurora' },
        { id: 'frost',  name: 'Frostbite',      sub: 'ICE',       h: 195, s: 72, l: 78, bgH: 206, fx: 'snow' },
        { id: 'sakura', name: 'Sakura',         sub: 'BLOSSOM',   h: 336, s: 80, l: 72, bgH: 338, fx: 'petals' },
        { id: 'neon',   name: 'Neon Drive',     sub: 'SYNTHWAVE', h: 318, s: 96, l: 62, bgH: 258, fx: 'grid' }
    ];
    const RANK_FX = { E: 'mist', D: 'bubbles', C: 'fireflies', B: 'storm', A: 'sigils', S: 'bolts' };
    const RANKS = [['E', '#b57a50', 0], ['D', '#8faec6', 7], ['C', '#00ffaa', 15], ['B', '#00f0ff', 24], ['A', '#cc44ff', 34], ['S', '#ffb700', 45]]
        .map(([k, hex, lv]) => { const c = hexToHsl(hex); return Object.assign({ id: 'rank' + k, name: k + '-Rank', sub: lv ? 'LEVEL ' + lv : 'START', lv, fx: RANK_FX[k] || 'motes', bgH: c.h }, c); });
    const FX = [['auto', 'Theme default'], ['embers', 'Embers'], ['motes', 'Shadow motes'], ['snow', 'Snow'], ['petals', 'Petals'], ['rain', 'Matrix rain'], ['stars', 'Stars'], ['aurora', 'Aurora'], ['grid', 'Synth grid'], ['fireflies', 'Fireflies'], ['storm', 'Thunderstorm'], ['meteors', 'Meteor shower'], ['mist', 'Shadow mist'], ['bubbles', 'Bubbles'], ['sigils', 'Sigils'], ['bolts', 'Lightning'], ['sparkles', 'Sparkles'], ['bokeh', 'Bokeh'], ['blobs', 'Lava glow'], ['waves', 'Waves'], ['warp', 'Hyperspace'], ['fireworks', 'Fireworks'], ['confetti', 'Confetti'], ['glitch', 'Glitch'], ['ripples', 'Ripples'], ['rays', 'Light rays'], ['hearts', 'Floating hearts'], ['leaves', 'Autumn leaves'], ['droplets', 'Window rain'], ['vhs', 'VHS tape'], ['grain', 'Film grain'], ['equalizer', 'Equalizer'], ['leak', 'Light leaks'], ['disco', 'Disco beams'], ['none', 'Off']];
    const DEFAULTS = { mode: 'dark', pack: 'system', custom: false, hue: 199, fx: 'none', density: 45, speed: 50, glass: 55, radius: 16, burst: true, saver: false };

    let S = Object.assign({}, DEFAULTS);
    let loaded = false;
    try { const raw = store.get(KEY); if (raw) { Object.assign(S, JSON.parse(raw)); loaded = true; } } catch (e) {}
    // migrate the old "profile card theme" (E/D/C/B/A/S) if present
    if (!loaded) { const old = store.get('cardTheme'); if (old && old !== 'default' && /^[EDCBAS]$/.test(old)) S.pack = 'rank' + old; }

    const reducedMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sysLight = window.matchMedia ? matchMedia('(prefers-color-scheme: light)') : { matches: false };
    const level = () => (typeof systemState !== 'undefined' && systemState && systemState.level) || 0;
    const packById = id => SIG.concat(RANKS).find(p => p.id === id) || SIG[0];
    const hsl = (h, s, l, a = 1) => `hsl(${h} ${s}% ${l}% / ${a})`;

    /* ---------- derive colours ---------- */
    let D = null;
    function derive() {
        const p = S.custom ? { id: 'custom', name: 'Custom', h: S.hue, s: 82, l: 62, bgH: S.hue, fx: 'motes' } : packById(S.pack);
        const mode = S.mode === 'auto' ? (sysLight.matches ? 'light' : 'dark') : S.mode;
        const ga = .25 + (S.glass / 100) * .65;
        let t;
        if (mode === 'light') {
            const al = Math.min(p.l, 44), as = Math.max(p.s, 62);
            t = {
                bg1: hsl(p.bgH, 45, 97), bg2: hsl(p.bgH, 40, 90), panelA: `hsl(0 0% 100% / ${Math.min(.97, ga + .2)})`, panelB: `hsl(${p.bgH} 40% 97% / ${Math.min(.97, ga + .2)})`,
                edge: 'rgb(15 23 42 / .14)', text: hsl(p.bgH, 45, 11), muted: hsl(p.bgH, 14, 36), accent: hsl(p.h, as, al), accent2: hsl((p.h + 40) % 360, as, al), L: al, S: as,
                nav: 'hsl(0 0% 100% / .94)', sheet: 'hsl(0 0% 100% / .98)', scrim: 'rgb(15 23 42 / .45)'
            };
        } else {
            const am = mode === 'amoled';
            t = {
                bg1: am ? hsl(p.bgH, 30, 4) : hsl(p.bgH, 38, 13), bg2: am ? '#000' : hsl(p.bgH, 50, 4),
                panelA: am ? hsl(p.bgH, 25, 12, ga) : hsl(p.bgH, 34, 24, ga), panelB: am ? hsl(p.bgH, 25, 8, ga) : hsl(p.bgH, 40, 13, ga),
                edge: 'rgb(255 255 255 / .12)', text: hsl(p.bgH, 40, 96), muted: hsl(p.bgH, 18, 70), accent: hsl(p.h, p.s, p.l), accent2: hsl((p.h + 40) % 360, p.s, p.l), L: p.l, S: p.s,
                nav: am ? hsl(p.bgH, 25, 6, .96) : hsl(p.bgH, 45, 10, .95), sheet: am ? hsl(p.bgH, 25, 6, .99) : hsl(p.bgH, 45, 10, .99), scrim: 'rgb(0 0 0 / .72)'
            };
        }
        return { p, mode, t, h: p.h };
    }

    /* ---------- injected CSS ---------- */
    const css = `
html { background: var(--t-bg2) !important; }
body::before {
    background:
        radial-gradient(42vmax 42vmax at 10% 5%,  color-mix(in srgb, var(--accent) 24%, transparent), transparent 70%),
        radial-gradient(48vmax 48vmax at 95% 28%, color-mix(in srgb, var(--accent2) 16%, transparent), transparent 70%),
        radial-gradient(50vmax 50vmax at 25% 100%, color-mix(in srgb, var(--accent) 12%, transparent), transparent 70%),
        linear-gradient(180deg, var(--t-bg1), var(--t-bg2)) !important;
}
.bottom-nav { background: var(--t-nav) !important; }
.sl-modal-overlay { background: var(--t-scrim) !important; }
.sl-system-box, .notification-toast, #achievements-sheet, .quest-dropdown, .cal-tooltip { background: var(--t-sheet) !important; color: var(--t-text); }
.quest-header { background: var(--t-nav) !important; }
.fullscreen-modal {
    background:
        radial-gradient(60vmax 60vmax at 10% 0%, color-mix(in srgb, var(--accent) 20%, transparent), transparent 70%),
        linear-gradient(180deg, var(--t-bg1), var(--t-bg2)) !important;
}
.system-panel.hud-card { background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 16%, var(--t-panelA)), var(--t-panelB)) !important; }
#theme-fx { position: fixed; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none; }

/* light mode: flip the hard-coded white text */
html[data-tmode="light"] .scanlines { display: none !important; }
html[data-tmode="light"] .system-panel, html[data-tmode="light"] .system-panel *:not(svg):not(path):not([style*="color"]),
html[data-tmode="light"] .bottom-nav, html[data-tmode="light"] .quest-header, html[data-tmode="light"] .quest-header *,
html[data-tmode="light"] #achievements-sheet, html[data-tmode="light"] #achievements-sheet *,
html[data-tmode="light"] .sl-system-box, html[data-tmode="light"] .quest-dropdown { text-shadow: none !important; }
html[data-tmode="light"] .system-panel, html[data-tmode="light"] .rank-progress-card, html[data-tmode="light"] .arcade-game-card { color: var(--t-text); box-shadow: 0 4px 14px rgba(15,23,42,.10) !important; }
html[data-tmode="light"] .bottom-nav { box-shadow: 0 6px 18px rgba(15,23,42,.15) !important; }


/* light mode: readable text and controls */
html[data-tmode="light"] .nav-item { color: var(--t-muted) !important; }
html[data-tmode="light"] .nav-item.active { color: var(--t-text) !important; }
html[data-tmode="light"] .save-btn, html[data-tmode="light"] .sys-dialog-btn-confirm-gold { color: #fff !important; }
html[data-tmode="light"] .sci-fi-btn, html[data-tmode="light"] .action-btn, html[data-tmode="light"] .filter-btn { color: var(--t-text); }
html[data-tmode="light"] h1, html[data-tmode="light"] h2, html[data-tmode="light"] h3, html[data-tmode="light"] .hud-name { color: var(--t-text); }
html[data-tmode="light"] .quest-title, html[data-tmode="light"] .quest-item .quest-title * { color: var(--t-text) !important; }
html[data-tmode="light"] input, html[data-tmode="light"] textarea, html[data-tmode="light"] select { color: var(--t-text); }
html[data-tmode="light"] .avatar { background-color: color-mix(in srgb, var(--t-text) 10%, transparent) !important; }

/* ---------- Theme Studio sheet ---------- */
#theme-studio { position: fixed; inset: 0; z-index: 10050; display: none; flex-direction: column; background: linear-gradient(180deg, var(--t-bg1), var(--t-bg2)); color: var(--t-text); }
#theme-studio * { font-family: system-ui, -apple-system, 'Roboto', 'Inter', sans-serif; box-sizing: border-box; }
.ts-top { display: flex; align-items: center; gap: 12px; padding: calc(env(safe-area-inset-top, 0px) + 14px) 16px 12px; border-bottom: 1px solid var(--t-edge); }
.ts-top .ts-title { flex: 1; font-size: 13px; letter-spacing: 3px; font-weight: 800; color: var(--accent); }
.ts-btn { padding: 8px 14px; border-radius: 10px; border: 1px solid var(--t-edge); background: color-mix(in srgb, var(--t-text) 6%, transparent); color: var(--t-text); font-size: 12px; letter-spacing: 1.5px; font-weight: 700; }
.ts-tabs { display: flex; gap: 4px; padding: 8px 12px 0; border-bottom: 1px solid var(--t-edge); }
.ts-tabs button { padding: 10px 14px; font-size: 11px; letter-spacing: 2px; font-weight: 800; color: var(--t-muted); border-bottom: 2px solid transparent; background: none; border-top: 0; border-left: 0; border-right: 0; }
.ts-tabs button[aria-selected="true"] { color: var(--t-text); border-bottom-color: var(--accent); }
.ts-body { flex: 1; overflow-y: auto; padding: 16px 16px calc(env(safe-area-inset-bottom, 0px) + 40px); display: flex; flex-direction: column; gap: 22px; }
.ts-pane[hidden] { display: none; }
.ts-pane { display: flex; flex-direction: column; gap: 22px; }
.ts-lbl { font-size: 10px; letter-spacing: 2px; font-weight: 800; color: var(--t-muted); margin-bottom: 10px; }
.ts-seg { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 4px; padding: 4px; border-radius: 12px; background: color-mix(in srgb, var(--t-text) 6%, transparent); border: 1px solid var(--t-edge); }
.ts-seg button { padding: 10px 4px; border-radius: 9px; border: 0; background: none; color: var(--t-muted); font-size: 12px; font-weight: 800; letter-spacing: 1px; }
.ts-seg button[aria-pressed="true"] { background: color-mix(in srgb, var(--accent) 20%, transparent); color: var(--t-text); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 60%, transparent); }
.ts-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.ts-card { text-align: left; border: 1px solid var(--t-edge); background: color-mix(in srgb, var(--t-text) 5%, transparent); border-radius: 14px; padding: 8px; display: flex; flex-direction: column; gap: 8px; color: var(--t-text); min-width: 0; }
.ts-card[aria-pressed="true"] { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent), 0 0 18px color-mix(in srgb, var(--accent) 30%, transparent); }
.ts-card.locked { border-style: dashed; }
.ts-card.locked > * { opacity: .42; transition: opacity .3s; }
.ts-sw { position: relative; height: 58px; border-radius: 9px; overflow: hidden; border: 1px solid rgba(128,128,128,.25); }
.ts-sw i { position: absolute; display: block; }
.ts-sw .d { right: 8px; top: 8px; width: 16px; height: 16px; border-radius: 50%; }
.ts-sw .p { left: 8px; bottom: 8px; width: 46%; height: 9px; border-radius: 5px; }
.ts-sw .p2 { left: 8px; bottom: 22px; width: 28%; height: 5px; border-radius: 4px; opacity: .45; }
.ts-sw.custom { background: conic-gradient(from 0deg, #f87171, #fbbf24, #4ade80, #38bdf8, #a78bfa, #f472b6, #f87171); }
.ts-card .n { font-size: 13px; font-weight: 800; letter-spacing: .5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ts-card .s { font-size: 10px; letter-spacing: 1.5px; color: var(--t-muted); display: flex; justify-content: space-between; gap: 6px; }
.ts-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.ts-chip { padding: 9px 13px; border-radius: 99px; border: 1px solid var(--t-edge); background: color-mix(in srgb, var(--t-text) 5%, transparent); color: var(--t-muted); font-size: 12px; font-weight: 800; }
.ts-chip[aria-pressed="true"] { color: var(--t-text); border-color: var(--accent); background: color-mix(in srgb, var(--accent) 18%, transparent); }
.ts-sl { display: grid; grid-template-columns: 84px minmax(0, 1fr) 40px; gap: 10px; align-items: center; margin-bottom: 8px; }
.ts-sl label { font-size: 12px; font-weight: 800; letter-spacing: 1px; }
.ts-sl output { font-size: 12px; color: var(--t-muted); text-align: right; }
#theme-studio input[type=range] { -webkit-appearance: none; appearance: none; width: 100%; height: 26px; background: transparent; }
#theme-studio input[type=range]::-webkit-slider-runnable-track { height: 6px; border-radius: 99px; background: var(--trk, color-mix(in srgb, var(--t-text) 18%, transparent)); }
#theme-studio input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 20px; height: 20px; margin-top: -7px; border-radius: 50%; background: var(--t-text); border: 3px solid var(--accent); }
.ts-tg { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 12px; width: 100%; text-align: left; margin-bottom: 8px; background: color-mix(in srgb, var(--t-text) 5%, transparent); border: 1px solid var(--t-edge); color: var(--t-text); }
.ts-tg b { display: block; font-size: 13px; } .ts-tg small { font-size: 11px; color: var(--t-muted); }
.ts-sw-t { flex: none; width: 44px; height: 26px; border-radius: 99px; background: color-mix(in srgb, var(--t-text) 20%, transparent); position: relative; }
.ts-sw-t::after { content: ""; position: absolute; left: 3px; top: 3px; width: 20px; height: 20px; border-radius: 50%; background: #fff; transition: transform .2s; }
.ts-tg[aria-pressed="true"] .ts-sw-t { background: var(--accent); }
.ts-tg[aria-pressed="true"] .ts-sw-t::after { transform: translateX(18px); }
.ts-note { font-size: 11px; color: var(--t-muted); line-height: 1.5; }

/* ---------- motion ---------- */
@property --t-bg1 { syntax: '<color>'; inherits: true; initial-value: #0b1a2c; }
@property --t-bg2 { syntax: '<color>'; inherits: true; initial-value: #020617; }
@property --t-panelA { syntax: '<color>'; inherits: true; initial-value: rgba(30,50,76,.6); }
@property --t-panelB { syntax: '<color>'; inherits: true; initial-value: rgba(10,20,34,.6); }
@property --t-text { syntax: '<color>'; inherits: true; initial-value: #f1f7fb; }
@property --t-muted { syntax: '<color>'; inherits: true; initial-value: #9fb3c8; }
@property --accent { syntax: '<color>'; inherits: true; initial-value: #38bdf8; }
@property --accent2 { syntax: '<color>'; inherits: true; initial-value: #38bdf8; }
@property --rank-color { syntax: '<color>'; inherits: true; initial-value: #38bdf8; }
@property --neon-blue { syntax: '<color>'; inherits: true; initial-value: #38bdf8; }
/* perf: no :root var transitions (they restyle the whole document each frame). A cheap fade is used instead, see .theme-fade */

#theme-studio { transform: translateY(40px) scale(.985); opacity: 0; transition: transform .38s cubic-bezier(.22,1,.36,1), opacity .25s ease; will-change: transform, opacity; }
#theme-studio.in { transform: none; opacity: 1; }
#theme-studio.out { transform: translateY(60px); opacity: 0; transition: transform .26s cubic-bezier(.5,0,.75,0), opacity .22s ease; }
#theme-studio.in .ts-top { animation: tsDrop .5s cubic-bezier(.22,1,.36,1) both; }
@keyframes tsDrop { from { opacity: 0; transform: translateY(-14px); } to { opacity: 1; transform: none; } }
.ts-title { transition: color .4s; }

.ts-tabs { position: relative; }
.ts-tabs .ts-ink { position: absolute; left: 12px; bottom: 0; height: 2px; width: calc((100% - 24px) / var(--n)); background: var(--accent); border-radius: 2px; transform: translateX(calc(var(--i) * 100%)); transition: transform .35s cubic-bezier(.34,1.3,.64,1), background .5s; box-shadow: 0 0 10px var(--accent); }
.ts-tabs button { flex: 1; border-bottom: 0 !important; transition: color .25s; }
.ts-pane:not([hidden]) > * { animation: tsUp .45s cubic-bezier(.22,1,.36,1) both; }
.ts-pane:not([hidden]) > *:nth-child(2) { animation-delay: .06s; } .ts-pane:not([hidden]) > *:nth-child(3) { animation-delay: .12s; } .ts-pane:not([hidden]) > *:nth-child(4) { animation-delay: .18s; }
@keyframes tsUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }

.ts-seg { position: relative; }
.ts-seg button { position: relative; z-index: 1; transition: color .25s, transform .15s; }
.ts-seg button:active { transform: scale(.94); }
.ts-pill { position: absolute; z-index: 0; top: 4px; bottom: 4px; left: 4px; width: calc((100% - 8px) / var(--n)); border-radius: 9px; background: color-mix(in srgb, var(--accent) 22%, transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 65%, transparent), 0 0 14px color-mix(in srgb, var(--accent) 30%, transparent); transform: translateX(calc(var(--i) * 100%)); transition: transform .4s cubic-bezier(.34,1.4,.64,1), background .5s; }
.ts-seg button[aria-pressed="true"] { background: none !important; box-shadow: none !important; }

.ts-card { transition: transform .25s cubic-bezier(.34,1.56,.64,1), border-color .3s, box-shadow .35s, opacity .3s; animation: tsCardIn .55s cubic-bezier(.22,1,.36,1) both; animation-delay: min(calc(var(--k, 0) * 28ms + 60ms), 320ms); }
@keyframes tsCardIn { from { opacity: 0; transform: translateY(18px) scale(.94); } to { opacity: 1; transform: none; } }
.ts-card:active { transform: scale(.94); }
.ts-card[aria-pressed="true"] { transform: translateY(-2px); }
.ts-card[aria-pressed="true"] .ts-sw .d { animation: tsGlow 1.8s ease-in-out infinite; }
@keyframes tsGlow { 50% { transform: scale(1.25); } }
.ts-card.pop { animation: tsPop .5s cubic-bezier(.34,1.56,.64,1); }
@keyframes tsPop { 0% { transform: scale(.9); } 55% { transform: scale(1.07); } 100% { transform: translateY(-2px); } }
.ts-card.shake { animation: tsShake .4s; }
@keyframes tsShake { 20%, 60% { transform: translateX(-6px); } 40%, 80% { transform: translateX(6px); } }
.ts-card.locked .ts-sw { filter: grayscale(.75); }
.ts-sw { transition: background .5s; } .ts-sw i { transition: background .5s, box-shadow .5s; }

.ts-chip { transition: transform .25s cubic-bezier(.34,1.56,.64,1), background .3s, border-color .3s, color .3s; animation: tsCardIn .45s cubic-bezier(.22,1,.36,1) both; animation-delay: min(calc(var(--k, 0) * 24ms + 40ms), 280ms); }
.ts-chip:active { transform: scale(.92); }
.ts-chip.pop { animation: tsPop .45s cubic-bezier(.34,1.56,.64,1); }
.ts-tg { transition: background .3s, transform .15s; } .ts-tg:active { transform: scale(.98); }
.ts-sw-t { transition: background .3s; } .ts-sw-t::after { transition: transform .35s cubic-bezier(.34,1.56,.64,1); }
.ts-btn { transition: transform .15s, background .2s; } .ts-btn:active { transform: scale(.92); }
#theme-studio input[type=range]::-webkit-slider-thumb { transition: transform .15s, box-shadow .2s; }
#theme-studio input[type=range]:active::-webkit-slider-thumb { transform: scale(1.25); box-shadow: 0 0 0 8px color-mix(in srgb, var(--accent) 25%, transparent); }

.ts-ripple { position: fixed; z-index: 10100; width: 90vmax; height: 90vmax; margin: -45vmax 0 0 -45vmax; border-radius: 50%; pointer-events: none; background: radial-gradient(circle, color-mix(in srgb, var(--accent) 34%, transparent), transparent 68%); transform: scale(.03); opacity: .9; will-change: transform, opacity; animation: tsRip .6s cubic-bezier(.22,1,.36,1) forwards; contain: strict; }
@keyframes tsRip { from { transform: scale(.03); opacity: .9; } to { transform: scale(1); opacity: 0; } }
html.theme-swap *, html.theme-swap *::before, html.theme-swap *::after { transition: none !important; }
::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
::view-transition-old(root) { z-index: 1; }
::view-transition-new(root) { z-index: 2; }
#app.theme-fade { animation: themeFade .24s ease-out; }
@keyframes themeFade { from { opacity: .55; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { #theme-studio, #theme-studio *, .ts-ripple { animation: none !important; transition: none !important; } }
`;
    const st = document.createElement('style'); st.id = 'theme-css'; st.textContent = css; document.head.appendChild(st);

    /* ---------- apply to the whole app ---------- */
    function applyVars() {
        D = derive(); const t = D.t, r = document.documentElement.style, set = (k, v) => r.setProperty(k, v);
        const acc = t.accent;
        // our own tokens
        set('--t-bg1', t.bg1); set('--t-bg2', t.bg2); set('--t-panelA', t.panelA); set('--t-panelB', t.panelB); set('--t-edge', t.edge);
        set('--t-text', t.text); set('--t-muted', t.muted); set('--t-nav', t.nav); set('--t-sheet', t.sheet); set('--t-scrim', t.scrim);
        // the app's existing tokens, so existing UI recolours automatically
        set('--accent', acc); set('--accent2', t.accent2);
        set('--rank-color', acc); set('--rank-color-glow', `hsl(${D.h} ${t.S}% ${t.L}% / .4)`); set('--rank-color-dim', `hsl(${D.h} ${t.S}% ${t.L}% / .13)`);
        set('--neon-blue', acc); set('--neon-blue-glow', `hsl(${D.h} ${t.S}% ${t.L}% / .5)`);
        set('--bg-dark', t.bg2); set('--text-main', t.text); set('--text-muted', t.muted);
        set('--panel-border', t.edge); set('--glass-edge', t.edge);
        set('--glass-card', `linear-gradient(135deg, ${t.panelA}, ${t.panelB})`);
        set('--r-lg', (S.radius + 6) + 'px'); set('--r-md', S.radius + 'px'); set('--r-sm', Math.max(4, S.radius - 5) + 'px');
        document.documentElement.setAttribute('data-tmode', D.mode);
        document.documentElement.style.colorScheme = D.mode === 'light' ? 'light' : 'dark';
        const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', D.mode === 'light' ? '#f4f6fb' : '#030b16');
        if (window.syncAlarmTheme) window.syncAlarmTheme();
        try { const SB = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SystemBars; if (SB && SB.setStyle) SB.setStyle({ style: D.mode === 'light' ? 'LIGHT' : 'DARK' }); } catch (e) {}
    }
    function persist() { store.set(KEY, JSON.stringify(S)); }

    /* ---------- atmosphere canvas ---------- */
    let cv = null, ctx = null, W = 0, H = 0, P = [], B = [], cols = [], running = false, last = 0, tAcc = 0, kind = 'none';
    let ME = [], MS = [], bolt = null, boltCD = 2, flashT = 0, mistSp = null, mistKey = '';
    let FW = [], fwCD = 1, GL = null, glCD = 1;
    let GR = null;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const rch = () => '01ｱｲｳｴｵｶｷｸｹｺｻｼｽ'.charAt(Math.floor(Math.random() * 15));
    function sizeCanvas() {
        if (!cv) return; const dpr = 1;
        W = window.innerWidth; H = window.innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function ensureCanvas() {
        if (!cv) { cv = document.createElement('canvas'); cv.id = 'theme-fx'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); ctx = cv.getContext('2d'); }
        if (!W || !H || cv.width === 0) sizeCanvas();
    }
    function resizeFx() { if (!cv) return; sizeCanvas(); initFx(); }
    function activeKind() { if (S.saver || reducedMotion) return 'none'; return S.fx === 'auto' ? D.p.fx : S.fx; }
    function spawn(p, first) {
        if (kind === 'embers') Object.assign(p, { x: rnd(0, W), y: first ? rnd(0, H) : H + 8, vy: -rnd(25, 80), vx: rnd(-10, 10), r: rnd(1, 2.6), ph: rnd(0, 6.28), a: rnd(.4, 1) });
        else if (kind === 'motes') Object.assign(p, { x: rnd(0, W), y: first ? rnd(0, H) : H + 12, vy: -rnd(8, 26), vx: rnd(-6, 6), r: rnd(2, 6), ph: rnd(0, 6.28), a: rnd(.2, .5) });
        else if (kind === 'snow') Object.assign(p, { x: rnd(0, W), y: first ? rnd(0, H) : -6, vy: rnd(16, 46), vx: 0, r: rnd(1, 3), ph: rnd(0, 6.28), a: rnd(.5, .95) });
        else if (kind === 'petals') Object.assign(p, { x: rnd(0, W), y: first ? rnd(0, H) : -12, vy: rnd(20, 42), vx: rnd(8, 26), r: rnd(4, 8), ph: rnd(0, 6.28), rot: rnd(0, 6.28), a: rnd(.55, .9) });
        else if (kind === 'fireflies') Object.assign(p, { x: rnd(0, W), y: rnd(0, H), vx: rnd(-8, 8), vy: rnd(-8, 8), r: rnd(1.2, 2.6), ph: rnd(0, 6.28), sp: rnd(.7, 1.8) });
        else if (kind === 'bubbles') Object.assign(p, { x: rnd(0, W), y: first ? rnd(0, H) : H + 24, vy: -rnd(14, 40), r: rnd(3, 11), ph: rnd(0, 6.28), a: rnd(.25, .5) });
        else if (kind === 'sigils') Object.assign(p, { x: rnd(0, W), y: rnd(H * .15, H), vy: -rnd(8, 20), dur: rnd(5, 9), t: first ? rnd(0, 6) : 0, n: [3, 4, 6][Math.floor(rnd(0, 3))], sz: rnd(9, 20), rot: rnd(0, 6.28), rs: rnd(-.6, .6), ph: rnd(0, 6.28) });
        else if (kind === 'storm') Object.assign(p, { x: rnd(-40, W + 60), y: first ? rnd(0, H) : rnd(-60, -5), vy: rnd(520, 820), len: rnd(9, 18) });
        else if (kind === 'sparkles') Object.assign(p, { x: rnd(0, W), y: rnd(0, H), sz: rnd(4, 11), ph: rnd(0, 6.28), sp: rnd(.5, 1.5), hs: [0, 35, -25][Math.floor(rnd(0, 3))], rs: 0 });
        else if (kind === 'bokeh') Object.assign(p, { x: rnd(0, W), y: first ? rnd(0, H) : H + 60, vy: -rnd(6, 18), vx: rnd(-5, 5), r: rnd(14, 46), ph: rnd(0, 6.28), a: rnd(.4, 1), hs: [0, 25, -25, 50][Math.floor(rnd(0, 4))] });
        else if (kind === 'blobs') Object.assign(p, { x: rnd(0, W), y: rnd(0, H), r: rnd(Math.min(W, H) * .4, Math.min(W, H) * .75), vx: rnd(-16, 16), vy: rnd(-16, 16), hs: [0, 40, -40, 80][Math.floor(rnd(0, 4))] });
        else if (kind === 'warp') Object.assign(p, { a: rnd(0, 6.2832), d: first ? rnd(0, Math.hypot(W, H) / 2) : rnd(0, 16), v: rnd(.7, 1.4) });
        else if (kind === 'confetti') Object.assign(p, { x: rnd(0, W), y: first ? rnd(0, H) : rnd(-30, -6), vy: rnd(50, 110), vx: rnd(-14, 14), w: rnd(4, 8), hh: rnd(2, 4.5), rot: rnd(0, 6.28), rs: rnd(-5, 5), ph: rnd(0, 6.28), hs: [0, 45, 90, -45, -90, 180][Math.floor(rnd(0, 6))] });
        else if (kind === 'ripples') Object.assign(p, { x: rnd(W * .1, W * .9), y: rnd(H * .1, H * .9), t: first ? rnd(0, 2) : 0, dur: rnd(2.6, 4.4), mr: rnd(60, 130) });
        else if (kind === 'hearts') Object.assign(p, { x: rnd(0, W), y: first ? rnd(0, H) : H + 20, vy: -rnd(22, 60), r: rnd(5, 13), ph: rnd(0, 6.28), a: rnd(.35, .8), hs: [0, -20, 20][Math.floor(rnd(0, 3))] });
        else if (kind === 'leaves') Object.assign(p, { x: rnd(-20, W), y: first ? rnd(0, H) : -14, vy: rnd(24, 56), vx: rnd(-8, 22), r: rnd(5, 10), ph: rnd(0, 6.28), rot: rnd(0, 6.28), rs: rnd(-2, 2), a: rnd(.6, .9), hs: [-30, -10, 10, 25][Math.floor(rnd(0, 4))] });
        else if (kind === 'droplets') Object.assign(p, { x: rnd(0, W), y: rnd(0, H), r: rnd(1.6, 4.6), cd: rnd(.5, 9), sl: 0, vy: 0, tr: 0 });
        else if (kind === 'stars' || kind === 'meteors' || kind === 'bolts') Object.assign(p, { x: rnd(0, W), y: rnd(0, H), r: rnd(.5, 1.7), ph: rnd(0, 6.28), sp: rnd(.6, 2) });
    }
    function initFx() {
        if (!D) return; kind = activeKind(); P = []; cols = []; ME = []; MS = []; bolt = null; flashT = 0; boltCD = rnd(1, 2.5); FW = []; fwCD = .4; GL = null; glCD = rnd(.5, 1.5);
        if (kind === 'none' && !B.length) { if (cv) { cv.style.display = 'none'; } return; }
        ensureCanvas(); cv.style.display = 'block';
        const dn = S.density / 100, n = { embers: 70, motes: 50, snow: 100, petals: 30, stars: 80, fireflies: 40, bubbles: 26, sigils: 20, storm: 110, meteors: 55, bolts: 40, sparkles: 46, bokeh: 20, blobs: 8, warp: 90, confetti: 60, ripples: 9, hearts: 28, leaves: 26, droplets: 34 }[kind];
        if (n) for (let i = 0; i < Math.round(n * dn); i++) { const p = {}; spawn(p, true); P.push(p); }
        if (kind === 'mist') for (let i = 0, nm = Math.max(3, Math.round(8 * dn)); i < nm; i++) MS.push({ x: rnd(0, W), y: rnd(H * .1, H * .95), s: rnd(280, 520), vx: rnd(5, 14) * (Math.random() < .5 ? 1 : -1), a: rnd(.07, .15), ph: rnd(0, 6.28) });
        if (kind === 'rain') { const cw = 14, nc = Math.floor(W / cw); for (let i = 0; i < nc; i++) if (Math.random() < .2 + dn * .55) cols.push({ x: i * cw + 2, y: rnd(-H, H), v: rnd(60, 160), ch: Array.from({ length: 12 }, rch) }); }
        kick();
    }
    function kick() { if (!running && cv && ctx) { running = true; last = performance.now(); requestAnimationFrame(loop); } }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });

    function loop(now) {
        if (document.hidden) { running = false; return; }
        // no background effects while a game covers them
        if (now - last < 32 || document.querySelector('#arcade-game-panel.open')) { requestAnimationFrame(loop); return; }
        const dt = Math.min((now - last) / 1000, .1) * (.3 + S.speed / 50 * .9); last = now; tAcc += dt;
        ctx.clearRect(0, 0, W, H);
        const light = D.mode === 'light', h = D.h, s = D.t.S, l = D.t.L;
        ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
        const A = a => hsl(h, s, light ? l : Math.min(88, l + 8), a);

        if (kind === 'embers') for (const p of P) {
            p.y += p.vy * dt; p.x += (p.vx + Math.sin(tAcc * 2 + p.ph) * 14) * dt; if (p.y < -10) spawn(p);
            const f = p.a * (.6 + .4 * Math.sin(tAcc * 7 + p.ph));
            ctx.fillStyle = hsl((h + 12) % 360, s, light ? l : 66, f * .22); ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, 6.28); ctx.fill();
            ctx.fillStyle = hsl((h + 12) % 360, s, light ? l : 72, f); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill();
        } else if (kind === 'motes') for (const p of P) {
            p.y += p.vy * dt; p.x += (p.vx + Math.sin(tAcc * .8 + p.ph) * 10) * dt; if (p.y < -20) spawn(p);
            const f = p.a * (.7 + .3 * Math.sin(tAcc * 1.6 + p.ph));
            ctx.fillStyle = A(f * .14); ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.4, 0, 6.28); ctx.fill();
            ctx.fillStyle = A(f); ctx.beginPath(); ctx.arc(p.x, p.y, p.r * .7, 0, 6.28); ctx.fill();
        } else if (kind === 'snow') for (const p of P) {
            p.y += p.vy * dt; p.x += Math.sin(tAcc * 1.2 + p.ph) * 14 * dt; if (p.y > H + 6) spawn(p);
            ctx.fillStyle = light ? hsl(h, s, l, p.a * .7) : hsl(h, 60, 94, p.a); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill();
        } else if (kind === 'petals') for (const p of P) {
            p.y += p.vy * dt; p.x += (p.vx + Math.sin(tAcc * 1.4 + p.ph) * 16) * dt; p.rot += dt * 1.6; if (p.y > H + 14 || p.x > W + 14) spawn(p);
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, .55 + .45 * Math.sin(p.rot * 1.3));
            ctx.fillStyle = hsl(h, s, light ? l : Math.min(80, l + 4), p.a); ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * .6, 0, 0, 6.28); ctx.fill(); ctx.restore();
        } else if (kind === 'fireflies') {
            for (const p of P) {
                p.x += (p.vx + Math.sin(tAcc * .7 + p.ph) * 16) * dt; p.y += (p.vy + Math.cos(tAcc * .5 + p.ph) * 12) * dt;
                if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10; if (p.y < -10) p.y = H + 10; else if (p.y > H + 10) p.y = -10;
                const f = Math.pow(Math.max(0, Math.sin(tAcc * p.sp + p.ph)), 2); if (f < .02) continue;
                const c = (h + 40) % 360, ll = light ? l : Math.min(80, l + 10);
                ctx.fillStyle = hsl(c, s, ll, f * .16); ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, 6.28); ctx.fill();
                ctx.fillStyle = hsl(c, s, ll, f * .95); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill();
            }
        } else if (kind === 'bubbles') {
            ctx.lineWidth = 1.2;
            for (const p of P) {
                p.y += p.vy * dt; p.x += Math.sin(tAcc * 1.1 + p.ph) * 10 * dt; if (p.y < -24) spawn(p);
                ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fillStyle = A(p.a * .16); ctx.fill(); ctx.strokeStyle = A(p.a); ctx.stroke();
                ctx.fillStyle = A(Math.min(1, p.a * 1.6)); ctx.beginPath(); ctx.arc(p.x - p.r * .35, p.y - p.r * .35, Math.max(.8, p.r * .17), 0, 6.28); ctx.fill();
            }
        } else if (kind === 'sigils') {
            ctx.lineWidth = 1.3;
            for (const p of P) {
                p.t += dt; p.y += p.vy * dt; p.rot += p.rs * dt; if (p.t > p.dur) { spawn(p); continue; }
                const a = Math.sin(Math.PI * p.t / p.dur) * .8, px = p.x + Math.sin(tAcc * .6 + p.ph) * 8;
                ctx.strokeStyle = A(a); ctx.beginPath();
                for (let i = 0; i <= p.n; i++) { const an = p.rot + i * 6.2832 / p.n, X = px + Math.cos(an) * p.sz, Y = p.y + Math.sin(an) * p.sz; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
                ctx.stroke();
                ctx.beginPath(); ctx.arc(px, p.y, p.sz * 1.45, 0, 6.2832); ctx.strokeStyle = A(a * .35); ctx.stroke();
                ctx.fillStyle = A(a); ctx.beginPath(); ctx.arc(px, p.y, 1.6, 0, 6.2832); ctx.fill();
            }
        } else if (kind === 'storm') {
            ctx.lineWidth = 1; ctx.strokeStyle = hsl(h, Math.min(s, 40), light ? l : 82, .38); ctx.beginPath();
            for (const p of P) { p.y += p.vy * dt; p.x -= p.vy * .18 * dt; if (p.y > H + 20 || p.x < -30) spawn(p); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.len * .18, p.y - p.len); }
            ctx.stroke();
            flashT -= dt; if (flashT <= 0 && Math.random() < dt * .12 * (.5 + S.density / 100)) flashT = .3;
            if (flashT > 0) { ctx.fillStyle = hsl(h, 30, 92, Math.min(.18, flashT * .7) * (light ? .5 : 1)); ctx.fillRect(0, 0, W, H); }
        } else if (kind === 'mist') {
            const key = h + '|' + s + '|' + light + '|' + l;
            if (mistKey !== key) {
                mistKey = key; mistSp = document.createElement('canvas'); mistSp.width = mistSp.height = 160; const c = mistSp.getContext('2d'), g = c.createRadialGradient(80, 80, 0, 80, 80, 80);
                g.addColorStop(0, hsl(h, Math.round(s * .7), light ? l : 72, 1)); g.addColorStop(1, hsl(h, Math.round(s * .7), light ? l : 72, 0)); c.fillStyle = g; c.fillRect(0, 0, 160, 160);
            }
            for (const b of MS) {
                b.x += b.vx * dt; if (b.x > W + b.s) b.x = -b.s; else if (b.x < -b.s) b.x = W + b.s;
                ctx.globalAlpha = b.a * (.8 + .2 * Math.sin(tAcc * .4 + b.ph)); ctx.drawImage(mistSp, b.x - b.s / 2, b.y - b.s / 2, b.s, b.s);
            }
            ctx.globalAlpha = 1;
        } else if (kind === 'meteors' || kind === 'bolts') {
            for (const p of P) { const f = .3 + .5 * Math.abs(Math.sin(tAcc * p.sp + p.ph)); ctx.fillStyle = light ? hsl(h, s, l, f * .5) : hsl(h, 50, 92, f * .8); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill(); }
            if (kind === 'meteors') {
                if (ME.length < 5 && Math.random() < dt * (.5 + S.density / 100 * 1.2)) ME.push({ x: rnd(W * .3, W * 1.1), y: rnd(-40, H * .3), vx: -rnd(380, 620), vy: rnd(220, 360), life: 1 });
                ctx.lineWidth = 2; ctx.lineCap = 'round';
                for (let i = ME.length - 1; i >= 0; i--) {
                    const m = ME[i]; m.x += m.vx * dt; m.y += m.vy * dt; m.life -= dt * .6;
                    if (m.life <= 0 || m.x < -120 || m.y > H + 120) { ME.splice(i, 1); continue; }
                    const g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * .16, m.y - m.vy * .16); g.addColorStop(0, A(.95)); g.addColorStop(1, A(0));
                    ctx.strokeStyle = g; ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx * .16, m.y - m.vy * .16); ctx.stroke();
                    ctx.fillStyle = light ? A(1) : hsl(h, 40, 96, 1); ctx.beginPath(); ctx.arc(m.x, m.y, 1.9, 0, 6.28); ctx.fill();
                }
                ctx.lineCap = 'butt';
            } else {
                boltCD -= dt;
                if (!bolt && boltCD <= 0) {
                    let x = rnd(W * .15, W * .85), y = -10; const pts = [[x, y]], lim = H * rnd(.5, .8);
                    while (y < lim) { y += rnd(24, 48); x += rnd(-34, 34); pts.push([x, y]); }
                    const bi = Math.floor(rnd(2, Math.max(3, pts.length - 2))), br = [pts[bi]]; let bx = pts[bi][0], by = pts[bi][1], dir = Math.random() < .5 ? -1 : 1;
                    for (let i = 0; i < 4; i++) { by += rnd(18, 36); bx += dir * rnd(10, 34); br.push([bx, by]); }
                    bolt = { life: 1, pts, br }; boltCD = rnd(2.2, 5.5) / (.5 + S.density / 100);
                }
                if (bolt) {
                    bolt.life -= dt * 2.6;
                    if (bolt.life <= 0) bolt = null; else {
                        const a = bolt.life > .55 ? 1 : (Math.random() < .55 ? 1 : .35) * bolt.life / .55;
                        ctx.fillStyle = hsl(h, 30, 92, a * (light ? .06 : .1)); ctx.fillRect(0, 0, W, H);
                        ctx.lineJoin = 'round';
                        for (const path of [bolt.pts, bolt.br]) {
                            ctx.beginPath(); path.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]));
                            ctx.lineWidth = 7; ctx.strokeStyle = A(a * .2); ctx.stroke();
                            ctx.lineWidth = path === bolt.pts ? 2.2 : 1.4; ctx.strokeStyle = light ? A(a) : hsl(h, 40, 96, a); ctx.stroke();
                        }
                    }
                }
            }
        } else if (kind === 'stars') {
            for (const p of P) { const f = .35 + .65 * Math.abs(Math.sin(tAcc * p.sp + p.ph)); ctx.fillStyle = light ? hsl(h, s, l, f * .6) : hsl(h, 50, 92, f); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill(); }
            const k = (tAcc % 6) / 6;
            if (k < .12) { const q = k / .12, sx = W * .9 - q * W * .5, sy = H * .1 + q * H * .16, g = ctx.createLinearGradient(sx, sy, sx + 90, sy - 36); g.addColorStop(0, A(.9 * (1 - q))); g.addColorStop(1, A(0)); ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 90, sy - 36); ctx.stroke(); }
        } else if (kind === 'rain') {
            ctx.font = '12px monospace';
            for (const c of cols) {
                c.y += c.v * dt; if (c.y - 12 * 14 > H) { c.y = rnd(-80, 0); c.v = rnd(60, 160); }
                if (Math.random() < .08) c.ch[Math.floor(Math.random() * 12)] = rch();
                for (let i = 0; i < 12; i++) { const y = c.y - i * 14; if (y < 0 || y > H) continue; ctx.fillStyle = i === 0 ? (light ? hsl(h, s, l, .9) : hsl(h, 40, 92, .95)) : hsl(h, s, l, (1 - i / 12) * .45); ctx.fillText(c.ch[i], c.x, y); }
            }
        } else if (kind === 'aurora') {
            for (let k = 0; k < 3; k++) {
                const base = H * (.16 + k * .09), amp = 30 + k * 12, g = ctx.createLinearGradient(0, base - amp, 0, base + 230);
                g.addColorStop(0, hsl((h + k * 26) % 360, s, l, light ? .16 : .3)); g.addColorStop(1, hsl((h + k * 26) % 360, s, l, 0));
                ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, base + 230);
                for (let x = 0; x <= W; x += 16) ctx.lineTo(x, base + Math.sin(x * .012 + tAcc * (.5 + k * .18) + k * 2) * amp + Math.sin(x * .03 - tAcc * .4) * amp * .35);
                ctx.lineTo(W, base + 230); ctx.closePath(); ctx.fill();
            }
        } else if (kind === 'sparkles') {
            for (const p of P) {
                const sv = Math.sin(tAcc * p.sp + p.ph);
                if (sv <= 0) { if (!p.rs) { p.rs = 1; p.x = rnd(0, W); p.y = rnd(0, H); } continue; }
                p.rs = 0; const f = sv * sv * sv, r = p.sz * (.35 + .65 * f), c = (h + p.hs + 360) % 360;
                ctx.fillStyle = hsl(c, s, light ? l : Math.min(86, l + 14), .12 * f); ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.6, 0, 6.28); ctx.fill();
                ctx.fillStyle = hsl(c, s, light ? l : Math.min(90, l + 20), .95 * f);
                ctx.beginPath(); ctx.moveTo(p.x, p.y - r); ctx.quadraticCurveTo(p.x, p.y, p.x + r, p.y); ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + r); ctx.quadraticCurveTo(p.x, p.y, p.x - r, p.y); ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - r); ctx.fill();
            }
        } else if (kind === 'bokeh') {
            ctx.lineWidth = 1.2;
            for (const p of P) {
                p.y += p.vy * dt; p.x += (p.vx + Math.sin(tAcc * .4 + p.ph) * 6) * dt; if (p.y < -60) spawn(p);
                const f = p.a * (.65 + .35 * Math.sin(tAcc * .9 + p.ph)), c = (h + p.hs + 360) % 360, ll = light ? l : Math.min(82, l + 6);
                ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fillStyle = hsl(c, s, ll, f * .13); ctx.fill(); ctx.strokeStyle = hsl(c, s, ll, f * .4); ctx.stroke();
            }
        } else if (kind === 'blobs') {
            for (const p of P) {
                p.x += p.vx * dt; p.y += p.vy * dt;
                if ((p.x < 0 && p.vx < 0) || (p.x > W && p.vx > 0)) p.vx = -p.vx;
                if ((p.y < 0 && p.vy < 0) || (p.y > H && p.vy > 0)) p.vy = -p.vy;
                const c = (h + p.hs + 360) % 360, g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
                g.addColorStop(0, hsl(c, s, l, light ? .2 : .26)); g.addColorStop(1, hsl(c, s, l, 0));
                ctx.fillStyle = g; ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
            }
        } else if (kind === 'waves') {
            for (let k = 0; k < 3; k++) {
                const base = H * (.8 - k * .055), amp = 14 + k * 7, c = (h + k * 22) % 360;
                ctx.fillStyle = hsl(c, s, l, light ? .09 + k * .02 : .13 + k * .03);
                ctx.beginPath(); ctx.moveTo(0, H);
                for (let x = 0; x <= W; x += 14) ctx.lineTo(x, base + Math.sin(x * .011 * (1 + k * .25) + tAcc * (.8 + k * .35) + k * 1.7) * amp + Math.sin(x * .027 - tAcc * .6 + k) * amp * .3);
                ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
            }
        } else if (kind === 'warp') {
            const cx = W / 2, cy = H / 2, mx = Math.hypot(cx, cy); ctx.lineCap = 'round';
            for (const p of P) {
                p.d += (26 + p.d * 1.5) * p.v * dt; if (p.d > mx + 30) { spawn(p); continue; }
                const q = p.d / mx, len = Math.min(p.d * .22, 70) + 2, co = Math.cos(p.a), si = Math.sin(p.a);
                ctx.lineWidth = .6 + q * 1.8; ctx.strokeStyle = light ? hsl(h, s, l, Math.min(.85, q * 1.4)) : hsl(h, 55, 90, Math.min(.95, q * 1.6));
                ctx.beginPath(); ctx.moveTo(cx + co * (p.d - len), cy + si * (p.d - len)); ctx.lineTo(cx + co * p.d, cy + si * p.d); ctx.stroke();
            }
            ctx.lineCap = 'butt';
        } else if (kind === 'fireworks') {
            fwCD -= dt;
            if (fwCD <= 0 && FW.length < 4) { FW.push({ x: rnd(W * .15, W * .85), y: H + 6, ty: rnd(H * .18, H * .5), vy: -rnd(300, 420), ex: false, ps: [], hs: rnd(-40, 40) }); fwCD = rnd(.8, 2.2) / (.5 + S.density / 100); }
            ctx.lineCap = 'round';
            for (let i = FW.length - 1; i >= 0; i--) {
                const f = FW[i], c = (h + f.hs + 360) % 360;
                if (!f.ex) {
                    f.y += f.vy * dt;
                    ctx.lineWidth = 2; ctx.strokeStyle = A(.45); ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x, f.y + 16); ctx.stroke();
                    ctx.fillStyle = A(.95); ctx.beginPath(); ctx.arc(f.x, f.y, 1.9, 0, 6.2832); ctx.fill();
                    if (f.y <= f.ty) { f.ex = true; for (let k = 0; k < 30; k++) { const an = k / 30 * 6.2832 + rnd(-.1, .1), v = rnd(60, 170); f.ps.push({ x: f.x, y: f.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, life: 1 }); } }
                } else {
                    let any = false;
                    for (const q of f.ps) {
                        q.life -= dt * .75; if (q.life <= 0) continue; any = true;
                        q.vx *= 1 - 1.4 * dt; q.vy = q.vy * (1 - 1.4 * dt) + 70 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
                        ctx.fillStyle = hsl(c, s, light ? l : Math.min(84, l + 10), q.life); ctx.beginPath(); ctx.arc(q.x, q.y, 1.2 + q.life * 1.4, 0, 6.2832); ctx.fill();
                    }
                    if (!any) FW.splice(i, 1);
                }
            }
            ctx.lineCap = 'butt';
        } else if (kind === 'confetti') {
            for (const p of P) {
                p.y += p.vy * dt; p.x += (p.vx + Math.sin(tAcc * 1.3 + p.ph) * 18) * dt; p.rot += p.rs * dt; if (p.y > H + 12) spawn(p);
                ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, .2 + .8 * Math.abs(Math.cos(tAcc * 2.4 + p.ph)));
                ctx.fillStyle = hsl((h + p.hs + 360) % 360, Math.max(s, 70), light ? l : 66, .88); ctx.fillRect(-p.w / 2, -p.hh / 2, p.w, p.hh); ctx.restore();
            }
        } else if (kind === 'glitch') {
            glCD -= dt;
            if (glCD <= 0 && !GL) {
                GL = { life: 1, bars: Array.from({ length: Math.round(rnd(3, 7)) }, () => ({ x: rnd(0, W * .5), y: rnd(0, H), h: rnd(3, 26), dx: rnd(-26, 26), w: rnd(.3, 1), hs: Math.random() < .5 ? -35 : 35 })) };
                glCD = rnd(1.6, 4.5) / (.5 + S.density / 100);
            }
            if (GL) {
                GL.life -= dt * 4;
                if (GL.life <= 0) GL = null; else for (const b of GL.bars) {
                    const a = GL.life * (Math.random() < .3 ? .4 : 1);
                    ctx.fillStyle = hsl((h + b.hs + 360) % 360, s, light ? l : Math.min(80, l + 6), a * .22); ctx.fillRect(b.x + b.dx, b.y, W * b.w, b.h);
                    ctx.fillStyle = A(a * .35); ctx.fillRect(b.x, b.y + b.h * .4, W * b.w * .6, 1.5);
                }
            }
            const sy = (tAcc * 70) % (H + 120) - 60, g = ctx.createLinearGradient(0, sy - 60, 0, sy + 60);
            g.addColorStop(0, A(0)); g.addColorStop(.5, A(light ? .06 : .09)); g.addColorStop(1, A(0));
            ctx.fillStyle = g; ctx.fillRect(0, sy - 60, W, 120);
        } else if (kind === 'ripples') {
            ctx.lineWidth = 1.4;
            for (const p of P) {
                p.t += dt; if (p.t > p.dur) { spawn(p); continue; }
                const q = p.t / p.dur, e = 1 - Math.pow(1 - q, 3);
                for (let k = 0; k < 3; k++) { const rr = p.mr * e - k * 11; if (rr <= 0) continue; ctx.strokeStyle = A((1 - q) * (.6 - k * .17)); ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, 6.2832); ctx.stroke(); }
            }
        } else if (kind === 'rays') {
            const ox = W * (.84 + .05 * Math.sin(tAcc * .2)), oy = -30, len = Math.hypot(W, H) * 1.1;
            for (let k = 0; k < 5; k++) {
                const th = 1.95 + k * .15 + Math.sin(tAcc * .3 + k * 1.3) * .05, w = .05 + (k % 2) * .03, a = (light ? .1 : .16) * (.55 + .45 * Math.sin(tAcc * .6 + k * 2));
                const g = ctx.createLinearGradient(ox, oy, ox + Math.cos(th) * len, oy + Math.sin(th) * len);
                g.addColorStop(0, A(a)); g.addColorStop(1, A(0));
                ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(th - w) * len, oy + Math.sin(th - w) * len); ctx.lineTo(ox + Math.cos(th + w) * len, oy + Math.sin(th + w) * len); ctx.closePath(); ctx.fill();
            }
        } else if (kind === 'hearts') for (const p of P) {
            p.y += p.vy * dt; p.x += Math.sin(tAcc * 1.1 + p.ph) * 14 * dt; if (p.y < -20) spawn(p);
            const r = p.r * (1 + .08 * Math.sin(tAcc * 4 + p.ph)), c = (h + p.hs + 360) % 360;
            ctx.fillStyle = hsl(c, Math.max(s, 70), light ? l : Math.min(74, l + 6), p.a);
            ctx.beginPath(); ctx.moveTo(p.x, p.y + r * .9);
            ctx.bezierCurveTo(p.x - r * 1.5, p.y - r * .2, p.x - r * .7, p.y - r * 1.3, p.x, p.y - r * .4);
            ctx.bezierCurveTo(p.x + r * .7, p.y - r * 1.3, p.x + r * 1.5, p.y - r * .2, p.x, p.y + r * .9); ctx.fill();
        } else if (kind === 'leaves') for (const p of P) {
            p.y += p.vy * dt; p.x += (p.vx + Math.sin(tAcc * 1.2 + p.ph) * 20) * dt; p.rot += p.rs * dt; if (p.y > H + 16 || p.x > W + 16 || p.x < -40) spawn(p);
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, .45 + .55 * Math.abs(Math.cos(tAcc * 1.5 + p.ph)));
            ctx.fillStyle = hsl((h + p.hs + 360) % 360, Math.max(s, 60), light ? l : Math.min(66, l), p.a);
            ctx.beginPath(); ctx.moveTo(-p.r, 0); ctx.quadraticCurveTo(0, -p.r * .9, p.r, 0); ctx.quadraticCurveTo(0, p.r * .9, -p.r, 0); ctx.fill();
            ctx.strokeStyle = hsl(h, s, light ? Math.max(10, l - 12) : 20, .5); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(-p.r, 0); ctx.lineTo(p.r, 0); ctx.stroke(); ctx.restore();
        } else if (kind === 'droplets') {
            ctx.lineCap = 'round';
            for (const p of P) {
                if (p.sl > 0) {
                    const d = Math.min(p.sl, p.vy * dt); p.y += d; p.sl -= d; p.tr = Math.min(p.tr + d, 70);
                    ctx.lineWidth = p.r * .7; ctx.strokeStyle = A(.1); ctx.beginPath(); ctx.moveTo(p.x, p.y - p.tr); ctx.lineTo(p.x, p.y); ctx.stroke();
                    if (p.sl <= 0 || p.y > H) { if (p.y > H || Math.random() < .5) spawn(p); else { p.tr = 0; p.sl = 0; p.cd = rnd(2, 9); } }
                } else { p.cd -= dt; if (p.cd <= 0) { p.sl = rnd(40, 200); p.vy = rnd(50, 150); } }
                ctx.fillStyle = A(.14); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
                ctx.fillStyle = light ? A(.5) : hsl(h, 40, 96, .55); ctx.beginPath(); ctx.arc(p.x - p.r * .3, p.y - p.r * .3, Math.max(.6, p.r * .28), 0, 6.2832); ctx.fill();
            }
            ctx.lineCap = 'butt';
        } else if (kind === 'vhs') {
            ctx.fillStyle = light ? hsl(h, s, l, .05) : hsl(h, 20, 80, .05);
            for (let y = (tAcc * 12) % 4; y < H; y += 4) ctx.fillRect(0, y, W, 1.4);
            const ty = (tAcc * 90) % (H + 160) - 80, vg = ctx.createLinearGradient(0, ty - 70, 0, ty + 70);
            vg.addColorStop(0, A(0)); vg.addColorStop(.5, A(light ? .08 : .12)); vg.addColorStop(1, A(0)); ctx.fillStyle = vg; ctx.fillRect(0, ty - 70, W, 140);
            if (Math.sin(tAcc * 1.7) > .93) {
                const gy = rnd(0, H);
                ctx.fillStyle = hsl((h + 35) % 360, s, light ? l : 70, .14); ctx.fillRect(rnd(-20, 20), gy, W, rnd(2, 8));
                ctx.fillStyle = hsl((h - 35 + 360) % 360, s, light ? l : 70, .12); ctx.fillRect(rnd(-20, 20), gy + 2, W, rnd(1, 4));
            }
            ctx.fillStyle = hsl(0, 0, light ? 20 : 90, .015 * Math.sin(tAcc * 40) + .02); ctx.fillRect(0, 0, W, H);
        } else if (kind === 'grain') {
            if (!GR) {
                const gc = document.createElement('canvas'); gc.width = gc.height = 128; const gx = gc.getContext('2d'), im = gx.createImageData(128, 128);
                for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
                gx.putImageData(im, 0, 0); GR = ctx.createPattern(gc, 'repeat');
            }
            ctx.save(); ctx.translate(-Math.floor(rnd(0, 128)), -Math.floor(rnd(0, 128))); ctx.globalAlpha = light ? .1 : .09; ctx.fillStyle = GR; ctx.fillRect(0, 0, W + 128, H + 128); ctx.restore();
        } else if (kind === 'equalizer') {
            const bw = 12, gap = 4, nb = Math.ceil(W / (bw + gap)), mh = H * .22;
            for (let i = 0; i < nb; i++) {
                const v = .5 + .5 * Math.sin(tAcc * 3.1 + i * .55) * Math.sin(tAcc * 1.7 + i * .21 + 1.3), hh = 8 + v * mh * (.6 + .4 * Math.abs(Math.sin(i * .9 + tAcc * 5.3))), x = i * (bw + gap) + 1;
                const eg = ctx.createLinearGradient(0, H - hh, 0, H); eg.addColorStop(0, hsl((h + i * 3) % 360, s, light ? l : Math.min(80, l + 8), .55)); eg.addColorStop(1, hsl(h, s, l, .08));
                ctx.fillStyle = eg; ctx.fillRect(x, H - hh, bw, hh);
            }
        } else if (kind === 'leak') {
            for (let k = 0; k < 3; k++) {
                const x = (W + 400) * ((tAcc * .025 + k * .34) % 1) - 200, c = (h + [30, -25, 55][k] + 360) % 360, a = (light ? .14 : .22) * (.6 + .4 * Math.sin(tAcc * .7 + k * 2.1));
                const lg = ctx.createLinearGradient(x - 130, 0, x + 130, 0);
                lg.addColorStop(0, hsl(c, s, l, 0)); lg.addColorStop(.5, hsl(c, Math.max(s, 75), light ? l : Math.min(70, l + 8), a)); lg.addColorStop(1, hsl(c, s, l, 0));
                ctx.save(); ctx.transform(1, 0, -.4, 1, H * .2, 0); ctx.fillStyle = lg; ctx.fillRect(x - 130, 0, 260, H); ctx.restore();
            }
        } else if (kind === 'disco') {
            const dl = Math.hypot(W, H) * 1.1;
            for (let k = 0; k < 4; k++) {
                const ox = k % 2 ? W * .9 : W * .1, oy = -20, th = 1.57 + Math.sin(tAcc * (.7 + k * .23) + k * 1.9) * .75, w = .07, c = (h + k * 70) % 360;
                const dg = ctx.createLinearGradient(ox, oy, ox + Math.cos(th) * dl, oy + Math.sin(th) * dl);
                dg.addColorStop(0, hsl(c, Math.max(s, 70), light ? l : Math.min(74, l + 8), light ? .2 : .3)); dg.addColorStop(1, hsl(c, s, l, 0));
                ctx.fillStyle = dg; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(th - w) * dl, oy + Math.sin(th - w) * dl); ctx.lineTo(ox + Math.cos(th + w) * dl, oy + Math.sin(th + w) * dl); ctx.closePath(); ctx.fill();
            }
        } else if (kind === 'grid') {
            const hz = H * .62, sun = ctx.createLinearGradient(0, hz - 130, 0, hz);
            sun.addColorStop(0, hsl((h + 40) % 360, s, l, light ? .28 : .5)); sun.addColorStop(1, hsl(h, s, l, light ? .18 : .35));
            ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(W / 2, hz, Math.min(W * .32, 130), Math.PI, 0); ctx.fill();
            ctx.lineWidth = 1; ctx.strokeStyle = hsl(h, s, l, light ? .3 : .42);
            for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 14, hz); ctx.lineTo(W / 2 + i * 80, H); ctx.stroke(); }
            for (let i = 0; i < 12; i++) { const q = ((i + tAcc * .9) % 12) / 12, y = hz + q * q * (H - hz); ctx.globalAlpha = .2 + q * .7; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
            ctx.globalAlpha = 1;
        }

        ctx.globalCompositeOperation = 'source-over';
        for (let i = B.length - 1; i >= 0; i--) {
            const b = B[i]; b.life -= dt * 1.7; if (b.life <= 0) { B.splice(i, 1); continue; }
            b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 220 * dt; ctx.fillStyle = b.c; ctx.globalAlpha = b.life; ctx.beginPath(); ctx.arc(b.x, b.y, 2.4 * b.life + .5, 0, 6.28); ctx.fill(); ctx.globalAlpha = 1;
        }
        if (kind !== 'none' || B.length) requestAnimationFrame(loop); else { running = false; ctx.clearRect(0, 0, W, H); if (cv) cv.style.display = 'none'; }
    }

    /* sparks when a task is checked (called from toggleQuest) */
    let lastTap = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    document.addEventListener('pointerdown', e => { lastTap = { x: e.clientX, y: e.clientY }; }, true);
    const DIFF = { trivial: '#38bdf8', easy: '#4ade80', medium: '#fbbf24', hard: '#f87171' };
    window.themeBurst = function (difficulty) {
        if (!S.burst || S.saver || reducedMotion) return;
        ensureCanvas(); cv.style.display = 'block'; const c = DIFF[difficulty] || D.t.accent;
        for (let i = 0; i < 18; i++) { const a = rnd(0, 6.28), v = rnd(60, 190); B.push({ x: lastTap.x, y: lastTap.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: 1, c }); }
        kick();
    };

    /* ---------- studio UI ---------- */
    let studio = null, pane = 'look', closing = null;
    const PANES = ['look', 'design', 'fx', 'tune', 'widgets'];
    function modeCols(p) {
        const light = S.mode === 'light' || (S.mode === 'auto' && sysLight.matches), am = S.mode === 'amoled';
        return { a: light ? hsl(p.h, Math.max(p.s, 62), Math.min(p.l, 44)) : hsl(p.h, p.s, p.l), b1: light ? hsl(p.bgH, 45, 97) : am ? hsl(p.bgH, 30, 5) : hsl(p.bgH, 38, 14), b2: light ? hsl(p.bgH, 40, 89) : am ? '#000' : hsl(p.bgH, 50, 4) };
    }
    function card(p, k) {
        const c = modeCols(p);
        return `<button class="ts-card" style="--k:${k}" data-id="${p.id}" aria-pressed="false"><div class="ts-sw" style="background:linear-gradient(160deg,${c.b1},${c.b2})"><i class="d" style="background:${c.a};box-shadow:0 0 14px ${c.a}"></i><i class="p2" style="background:${c.a}"></i><i class="p" style="background:${c.a}"></i></div><div><div class="n">${p.name}</div><div class="s"><span>${p.sub}</span><span class="tag"></span></div></div></button>`;
    }
    function slider(id, label, min, max, val, suf) { return `<div class="ts-sl"><label for="${id}">${label}</label><input type="range" id="${id}" min="${min}" max="${max}" value="${val}"><output id="${id}-o">${val}${suf}</output></div>`; }
    const seg = (cls, items) => `<div class="ts-seg" data-seg="${cls}" style="--n:${items.length};--i:0"><b class="ts-pill"></b>${items.map(([v, n]) => `<button data-v="${v}" aria-pressed="false">${n}</button>`).join('')}</div>`;

    function buildDOM() {
        let k = 0;
        studio.innerHTML = `
        <div class="ts-top"><div class="ts-title"></div><button class="ts-btn" data-act="reset">RESET</button><button class="ts-btn" data-act="close">DONE</button></div>
        <div class="ts-tabs" style="--n:5;--i:0"><b class="ts-ink"></b>${[['look', 'LOOK'], ['design', 'DESIGN'], ['fx', 'EFFECTS'], ['tune', 'TUNE'], ['widgets', 'WIDGETS']].map(([v, n]) => `<button data-tab="${v}" aria-selected="false">${n}</button>`).join('')}</div>
        <div class="ts-body">
          <div class="ts-pane" data-pane="look">
            <div><div class="ts-lbl">BRIGHTNESS</div>${seg('mode', [['dark', 'DARK'], ['light', 'LIGHT'], ['amoled', 'AMOLED'], ['auto', 'AUTO']])}</div>
            <div><div class="ts-lbl">SIGNATURE THEMES</div><div class="ts-grid">${SIG.map(p => card(p, k++)).join('')}<button class="ts-card" style="--k:${k++}" data-id="custom" aria-pressed="false"><div class="ts-sw custom"></div><div><div class="n">Custom</div><div class="s"><span>YOUR OWN HUE</span></div></div></button></div></div>
            <div><div class="ts-lbl">RANK AURAS</div><div class="ts-grid">${RANKS.map(p => card(p, k++)).join('')}</div></div>
          </div>
          ${window.AriseDesign ? window.AriseDesign.paneHTML() : ''}
          <div class="ts-pane" data-pane="fx" hidden>
            <div><div class="ts-lbl">BACKGROUND ATMOSPHERE</div><div class="ts-chips">${FX.map(([v, n], i) => `<button class="ts-chip" style="--k:${i}" data-fx="${v}" aria-pressed="false">${n}</button>`).join('')}</div></div>
            <div>${slider('ts-den', 'Density', 0, 100, S.density, '%')}${slider('ts-spd', 'Speed', 10, 100, S.speed, '%')}</div>
            <div>
              <button class="ts-tg" data-tg="burst" aria-pressed="false"><span><b>Completion sparks</b><small>A burst of particles when you check a task</small></span><span class="ts-sw-t"></span></button>
              <button class="ts-tg" data-tg="saver" aria-pressed="false"><span><b>Battery saver</b><small>Turns all motion off. Colours still change.</small></span><span class="ts-sw-t"></span></button>
            </div>
            <p class="ts-note">Effects are off by default to keep the app smooth. When on, they run at 30 fps and pause while the app is in the background.</p>
          </div>
          <div class="ts-pane" data-pane="tune" hidden>
            <div><div class="ts-lbl">ACCENT HUE · DRAG TO MAKE YOUR OWN THEME</div><input type="range" id="ts-hue" min="0" max="360" value="0" style="--trk:linear-gradient(90deg,hsl(0 85% 62%),hsl(60 85% 62%),hsl(120 85% 62%),hsl(180 85% 62%),hsl(240 85% 62%),hsl(300 85% 62%),hsl(360 85% 62%))"></div>
            <div>${slider('ts-glass', 'Panels', 10, 100, S.glass, '%')}${slider('ts-rad', 'Corners', 6, 28, S.radius, 'px')}</div>
          </div>
          <div class="ts-pane" data-pane="widgets" hidden>
            <div><div class="ts-lbl">DAILIES WIDGET</div>${seg('wd', [['obsidian', 'OBSIDIAN'], ['frost', 'FROST']])}</div>
                        <div><div class="ts-lbl">QUESTS WIDGET</div>${seg('wq', [['obsidian', 'OBSIDIAN'], ['frost', 'FROST']])}</div>
            <div><div class="ts-lbl">DUAL WIDGET · DAILIES TAB</div>${seg('wdd', [['obsidian', 'OBSIDIAN'], ['frost', 'FROST']])}</div>
            <div><div class="ts-lbl">DUAL WIDGET · QUESTS TAB</div>${seg('wdq', [['obsidian', 'OBSIDIAN'], ['frost', 'FROST']])}</div>
            <div><div class="ts-lbl">URGENT PULSE ANIMATION</div>${seg('wa', [['on', 'ON'], ['off', 'OFF']])}</div>
            <p class="ts-note">Obsidian is solid and quiet. Frost is frosted glass that lets your wallpaper show through. The change appears on your home screen within a few seconds.</p>
          </div>
        </div>`;
    }

    // update the existing DOM in place so CSS transitions can play
    function syncStudio() {
        if (!studio) return;
        const $q = (sel, root) => [].slice.call((root || studio).querySelectorAll(sel));
        studio.querySelector('.ts-title').textContent = 'THEME · ' + D.p.name.toUpperCase();
        const tabs = studio.querySelector('.ts-tabs'); tabs.style.setProperty('--i', PANES.indexOf(pane));
        $q('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === pane));
        $q('.ts-pane').forEach(p => { const show = p.dataset.pane === pane; if (p.hidden === show) p.hidden = !show; });
        const m = studio.querySelector('[data-seg="mode"]'); const mi = ['dark', 'light', 'amoled', 'auto'].indexOf(S.mode);
        m.style.setProperty('--i', mi); $q('button', m).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.mode));
        const wt = getWT();
        [['wd', 'dailies'], ['wq', 'quests'], ['wdd', 'dd'], ['wdq', 'dq']].forEach(([s, k]) => {
            const el = studio.querySelector('[data-seg="' + s + '"]'); if (!el) return;
            el.style.setProperty('--i', wt[k] === 'frost' ? 1 : 0); $q('button', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === wt[k]));
        });
        const wa = studio.querySelector('[data-seg="wa"]');
        if (wa) { const av = wt.anim ? 'on' : 'off'; wa.style.setProperty('--i', wt.anim ? 0 : 1); $q('button', wa).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === av)); }
        $q('.ts-card').forEach(c => {
            const id = c.dataset.id, on = id === 'custom' ? S.custom : (!S.custom && S.pack === id);
            c.setAttribute('aria-pressed', on);
            if (id !== 'custom') {
                const p = packById(id), col = modeCols(p), sw = c.querySelector('.ts-sw'), locked = p.lv && level() < p.lv;
                sw.style.background = `linear-gradient(160deg,${col.b1},${col.b2})`;
                $q('i', sw).forEach(i => { i.style.background = col.a; }); sw.querySelector('.d').style.boxShadow = `0 0 14px ${col.a}`;
                c.classList.toggle('locked', !!locked);
                const tag = c.querySelector('.tag'); if (tag) tag.innerHTML = p.id.startsWith('rank') ? (locked ? SLI.i('lock') + ' LV ' + p.lv : 'OPEN') : '';
            }
        });
        $q('[data-fx]').forEach(c => c.setAttribute('aria-pressed', c.dataset.fx === S.fx));
        if (window.AriseDesign) window.AriseDesign.sync();
        studio.querySelector('[data-tg="burst"]').setAttribute('aria-pressed', S.burst);
        studio.querySelector('[data-tg="saver"]').setAttribute('aria-pressed', S.saver || reducedMotion);
        const set = (id, v, suf) => { const el = studio.querySelector('#' + id); if (el && document.activeElement !== el) el.value = v; studio.querySelector('#' + id + '-o').textContent = v + suf; };
        set('ts-den', S.density, '%'); set('ts-spd', S.speed, '%'); set('ts-glass', S.glass, '%'); set('ts-rad', S.radius, 'px');
        const hue = studio.querySelector('#ts-hue'); if (document.activeElement !== hue) hue.value = S.custom ? S.hue : D.p.h;
    }

    // colour ripple that floods the screen from where you tapped
    function ripple(x, y) {
        if (S.saver || reducedMotion) return;
        const r = document.createElement('div'); r.className = 'ts-ripple';
        r.style.left = x + 'px'; r.style.top = y + 'px'; document.body.appendChild(r);
        setTimeout(() => r.remove(), 650);
    }
    let _swapT = 0, _raf = 0, _pt = 0;
    function softSwap() {
        if (S.saver || reducedMotion) return;
        const de = document.documentElement, app = document.getElementById('app');
        de.classList.add('theme-swap');
        if (app) { app.classList.remove('theme-fade'); void app.offsetWidth; app.classList.add('theme-fade'); }
        clearTimeout(_swapT);
        _swapT = setTimeout(() => { de.classList.remove('theme-swap'); if (app) app.classList.remove('theme-fade'); }, 300);
    }
    function changed(opts) {
        opts = opts || {};
        if (opts.fx === false) {            // slider drag: at most one restyle per frame, save once it settles
            if (!_raf) _raf = requestAnimationFrame(() => { _raf = 0; applyVars(); });
            clearTimeout(_pt); _pt = setTimeout(persist, 250);
        } else if (opts.ripple && !S.saver && !reducedMotion && document.startViewTransition) {
            // circular reveal from the tap point: the browser snapshots old/new and animates a clip-path (compositor)
            const x = opts.ripple.x, y = opts.ripple.y, de = document.documentElement;
            const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
            de.classList.add('theme-swap');
            const vt = document.startViewTransition(() => { applyVars(); persist(); initFx(); syncStudio(); });
            vt.ready.then(() => {
                de.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] },
                    { duration: 560, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' });
            }).catch(() => {});
            vt.finished.finally(() => de.classList.remove('theme-swap'));
            return;
        } else {
            softSwap(); applyVars(); persist();
            initFx();
        }
        syncStudio();
        if (opts.ripple) ripple(opts.ripple.x, opts.ripple.y);
    }
    function pop(el) { if (!el) return; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
    function wiggle(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

    function buildStudio() {
        studio = document.createElement('div'); studio.id = 'theme-studio'; document.body.appendChild(studio); buildDOM();
        studio.addEventListener('click', e => {
            const t = e.target, pt = { x: e.clientX, y: e.clientY };
            const act = t.closest('[data-act]'); if (act) { if (act.dataset.act === 'close') closeThemeStudio(); else { S = Object.assign({}, DEFAULTS); changed({ ripple: pt }); } return; }
            const tab = t.closest('[data-tab]'); if (tab) { pane = tab.dataset.tab; syncStudio(); return; }
            const c = t.closest('.ts-card');
            if (c) {
                const id = c.dataset.id;
                if (id === 'custom') { S.custom = true; S.hue = S.hue || 200; pane = 'tune'; }
                else {
                    const p = packById(id);
                    if (p.lv && level() < p.lv) { wiggle(c); if (typeof showFloatingMsg === 'function') showFloatingMsg('Locked. Reach Level ' + p.lv + ' to unlock.', hsl(p.h, p.s, p.l)); return; }
                    S.custom = false; S.pack = id; S.hue = p.h;
                }
                pop(c); changed({ ripple: pt }); return;
            }
            const ws = t.closest('[data-seg="wd"] button, [data-seg="wq"] button, [data-seg="wdd"] button, [data-seg="wdq"] button, [data-seg="wa"] button');
            if (ws) {
                const sk = ws.closest('.ts-seg').dataset.seg;
                const w = getWT();
                if (sk === 'wa') w.anim = ws.dataset.v === 'on'; else w[{ wd: 'dailies', wq: 'quests', wdd: 'dd', wdq: 'dq' }[sk]] = ws.dataset.v;
                store.set(WKEY, JSON.stringify(w)); syncStudio();
                try { if (typeof syncTaskWidgets === 'function') syncTaskWidgets(); } catch (e) {}
                return;
            }
            const sg = t.closest('.ts-seg button'); if (sg) { S.mode = sg.dataset.v; changed({ ripple: pt }); return; }
            const fx = t.closest('[data-fx]'); if (fx) { S.fx = fx.dataset.fx; pop(fx); changed(); return; }
            const tg = t.closest('[data-tg]'); if (tg) { const k = tg.dataset.tg; S[k] = !S[k]; if (k === 'burst' && S.burst && !S.saver) window.themeBurst('easy'); changed(); return; }
        });
        // swipe left/right anywhere in the studio to change tabs (sliders are excluded so dragging them still works)
        let swX = 0, swY = 0, swT = 0, swOn = false;
        studio.addEventListener('touchstart', e => {
            swOn = e.touches.length === 1 && !e.target.closest('input[type=range]');
            if (!swOn) return;
            swX = e.touches[0].clientX; swY = e.touches[0].clientY; swT = Date.now();
        }, { passive: true });
        studio.addEventListener('touchend', e => {
            if (!swOn) return; swOn = false;
            const t = e.changedTouches[0], dx = t.clientX - swX, dy = t.clientY - swY;
            if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5 || Date.now() - swT > 700) return;
            const i = PANES.indexOf(pane) + (dx < 0 ? 1 : -1);
            if (i < 0 || i >= PANES.length) return;
            pane = PANES[i]; syncStudio();
            const body = studio.querySelector('.ts-body'); if (body) body.scrollTop = 0;
        }, { passive: true });
        studio.addEventListener('touchcancel', () => { swOn = false; }, { passive: true });
        studio.addEventListener('input', e => {
            const id = e.target.id, v = +e.target.value;
            if (id === 'ts-hue') { S.custom = true; S.hue = v; changed({ fx: false }); return; }
            if (id === 'ts-den') { S.density = v; changed(); }
            else if (id === 'ts-spd') { S.speed = v; changed({ fx: false }); }
            else if (id === 'ts-glass') { S.glass = v; changed({ fx: false }); }
            else if (id === 'ts-rad') { S.radius = v; changed({ fx: false }); }
        });
    }

    window.openThemeStudio = function () {
        if (closing) { clearTimeout(closing); closing = null; }
        if (!studio) buildStudio(); else { buildDOM(); }
        pane = 'look'; syncStudio();
        studio.classList.remove('out'); studio.style.display = 'flex'; void studio.offsetWidth; studio.classList.add('in');
    };
    window.closeThemeStudio = function () {
        if (!studio || studio.style.display === 'none' || closing) return;
        studio.classList.remove('in'); studio.classList.add('out');
        closing = setTimeout(() => { studio.style.display = 'none'; studio.classList.remove('out'); closing = null; }, 260);
    };

    sysLight.addEventListener && sysLight.addEventListener('change', () => { if (S.mode === 'auto') changed({ render: true }); });
    window.addEventListener('resize', resizeFx);
    // the app re-applies the old card theme inside updateStats(); re-assert ours right after
    window.applyAriseTheme = function () { applyVars(); };

    applyVars();
    // start the saved atmosphere on launch (resizeFx bails out while the canvas doesn't exist yet, which is why saved effects never showed)
    const bootFx = () => { initFx(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootFx); else bootFx();
    // make sure a just-dragged slider value is saved even if the app is closed right away
    const flush = () => { clearTimeout(_pt); persist(); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
    window.addEventListener('pagehide', flush);
})();