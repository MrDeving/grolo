/* ============================================================
   ARISE DESIGN STYLES  (www/designs.js)
   Whole-app "design styles" (Neobrutalism, Glassmorphism, ...).
   Separate from colour themes: themes = colours, designs = shapes,
   borders, shadows, fonts, widgets.
   Picked in Theme Studio > DESIGN tab. Saved in localStorage 'ariseDesign'.
   Active design is the attribute  <html data-design="...">

   HOW TO ADD A NEW DESIGN (for the next AI):
   1. In DESIGNS, set  ready:true  for it.
   2. Add  DCSS.<id> = [ [selector, declarations], ... ]  (see neobrutalism).
      Selector '&' = the <html> element itself, '&[data-tmode="light"] .x'
      = html + extra. Everything else is auto-prefixed with
      html[data-design="<id>"]. Always use !important (style.css and
      theme.js already use it).
   3. Add  COV.<id> = { done:[...], todo:[...] }  so the Studio report is honest.
   ============================================================ */
(function () {
    'use strict';

    const KEY = 'ariseDesign';
    const store = {
        get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    };
    const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- registry ---------- */
    const pv = (bg, inner) => `<div class="ds-pv" style="background:${bg}">${inner || ''}</div>`;
    const DESIGNS = [
        { id: 'default', name: 'Default', sub: 'CURRENT', ready: true,
          pv: pv('linear-gradient(160deg,#102a46,#030b16)', '<i style="right:8px;top:8px;width:16px;height:16px;border-radius:50%;background:var(--accent);box-shadow:0 0 12px var(--accent)"></i><i style="left:8px;bottom:8px;width:60%;height:10px;border-radius:6px;background:rgba(255,255,255,.2);border:1px solid rgba(255,255,255,.3)"></i>') },
        { id: 'neobrutalism', name: 'Neobrutalism', sub: 'BOLD · FLAT', ready: true,
          pv: pv('#fff6e5', '<i style="left:10px;top:10px;width:55%;height:24px;background:#fff;border:3px solid #111;box-shadow:3px 3px 0 #111"></i><i style="right:10px;bottom:9px;width:34%;height:16px;background:var(--accent);border:3px solid #111;box-shadow:2px 2px 0 #111"></i>') },
        { id: 'glassmorphism', name: 'Glassmorphism', sub: 'SOON', ready: false, pv: pv('linear-gradient(135deg,#7c3aed,#06b6d4)') },
        { id: 'minimalism',    name: 'Minimalism',    sub: 'SOON', ready: false, pv: pv('#fafafa') },
        { id: 'liquidglass',   name: 'Liquid Glass',  sub: 'SOON', ready: false, pv: pv('radial-gradient(circle at 30% 30%,#a5f3fc,#6366f1)') },
        { id: 'retro',         name: 'Retro',         sub: 'SOON', ready: false, pv: pv('linear-gradient(#ff9f1c 50%,#2ec4b6 50%)') },
        { id: 'y2k',           name: 'Y2K',           sub: 'SOON', ready: false, pv: pv('linear-gradient(135deg,#f9a8d4,#c4b5fd,#a5f3fc)') },
        { id: 'paper',         name: 'Paper',         sub: 'SOON', ready: false, pv: pv('#efe6d2') },
        { id: 'material',      name: 'Material',      sub: 'SOON', ready: false, pv: pv('#6750a4') },
        { id: 'neumorphism',   name: 'Neumorphism',   sub: 'SOON', ready: false, pv: pv('#d8dde6') }
    ];
    const byId = id => DESIGNS.find(d => d.id === id);

    /* ---------- coverage report shown in the Studio ---------- */
    const COV = {
        neobrutalism: {
            done: [
                'Always-light cream palette with dot-grid background (ignores DARK/AMOLED on purpose)',
                'Thick 3px ink borders + hard offset shadows on all cards, panels and the HUD header',
                'Modals, system dialogs, toasts, quest dropdown, achievements sheet',
                'Buttons with press-down effect, icon buttons, text inputs and textareas',
                'Progress bars (striped fill), checkboxes, segmented controls, day pickers, calendar cells',
                'Floating bottom nav with a filled active tab, badges and pills',
                'Glow, blur, scanlines, holo corners and rings are switched off',
                'Studio DESIGN tab, saved choice, design id sent to the widget payload'
            ],
            todo: [
                'Android home-screen widgets (native Java in build.yml): need Neobrutalism layouts, the id arrives as th.design',
                'Contrast audit on every screen: some text is hard-coded white in style.css',
                'Quest cards have no offset shadow (swipe wrapper clips it): needs on-device check',
                'Arcade and mini-game screens, welcome-back screen, rank-up transition, onboarding',
                'Chart.js charts (colours set in app.js)',
                'Atmosphere effects, Corners and Panels sliders are ignored by this design',
                'Never visually tested on device yet: expect small glitches'
            ]
        }
    };

    /* ---------- CSS per design ---------- */
    const DCSS = {};

    const NB_BTN = '.sci-fi-btn,.action-btn,.sl-btn-new,.save-btn,.arcade-launch-btn,.arcade-card-play-btn,.wb-start-btn,.sys-dialog-btn-confirm-blue,.sys-dialog-btn-confirm-gold,.sys-dialog-btn-confirm-red,.sys-dialog-btn-cancel,.notif-complete-btn,.notif-snooze-btn,.upload-btn,.clean-add-btn,.header-text-btn';
    const NB_CARD = '.system-panel,.quest-item,.arcade-game-card,.timer-card,.rank-progress-card,.next-up-banner,.progression-module,.quest-dropdown,.cal-tooltip,.notification-toast,.sl-system-box,.modal-content,.sys-dialog-box,.game-overlay-box';
    const NB_INSET = '.schedule-box,.reminder-row,.checklist-item,.event-item-row,.wb-item,.diff-box,.cl-indicator,.hud-timer-block';
    const NB_ICON = '.icon-btn,.filter-btn,.edit-profile-btn,.back-btn,.gear-pause-btn,.gear-exit-btn,.arcade-exit-btn,.notif-close';
    const NB_INPUT = '.sci-fi-input,.clean-input,.sci-fi-textarea,textarea,select,input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=file]):not([type=color])';
    const NB_BADGE = '.streak-badge,.level-rank-pill,.stat-tag,.quest-xp,.reward-stat-chip,.empty-chip,.rk-badge,.pill-rank';
    const withActive = list => list.split(',').map(s => s + ':active').join(',');
    const withFocus = list => list.split(',').map(s => s + ':focus').join(',');

    DCSS.neobrutalism = [
        // tokens + overrides of the theme variables
        ['&', '--nb-ink:#111;--nb-paper:#fff6e5;--nb-card:#fff;--nb-fill:color-mix(in srgb,var(--accent) 58%,#fff);--nb-bw:3px;--nb-r:8px;--nb-sh:5px 5px 0 var(--nb-ink);--nb-sh-sm:3px 3px 0 var(--nb-ink);'
            + '--text-main:var(--nb-ink)!important;--text-muted:color-mix(in srgb,var(--nb-ink) 65%,var(--nb-paper))!important;--panel-border:var(--nb-ink)!important;--glass-edge:var(--nb-ink)!important;--panel-bg:var(--nb-card)!important;'
            + '--glass-inset:color-mix(in srgb,var(--nb-ink) 7%,var(--nb-card))!important;--glass-shine:0 0 0 transparent!important;--glass-shadow:var(--nb-sh)!important;--bg-dark:var(--nb-paper)!important;'
            + '--neon-blue-glow:transparent!important;--rank-color-glow:transparent!important;--r-lg:10px!important;--r-md:8px!important;--r-sm:6px!important;background:var(--nb-paper)!important;'],
        ['&:not([data-tmode="light"])', '--nb-ink:#f4eedd;--nb-paper:#16151b;--nb-card:#24222c;'],
        ['&[data-tmode="amoled"]', '--nb-paper:#000;--nb-card:#101014;'],
        // background: dot grid
        ['body::before,.fullscreen-modal', 'background:radial-gradient(circle,color-mix(in srgb,var(--nb-ink) 18%,transparent) 1.3px,transparent 1.8px) 0 0/22px 22px,var(--nb-paper)!important;'],
        // switch off the sci-fi decoration
        ['.scanlines,.holo-corner,.hud-ring,.avatar-ring,.holo-ring,.glitch-text::before,.glitch-text::after,.system-panel::before,.sl-system-box::before', 'display:none!important;'],
        // font
        ['body *:not(#theme-studio):not(#theme-studio *)', "font-family:'Inter',system-ui,-apple-system,'Segoe UI',sans-serif!important;text-shadow:none!important;"],
        // cards
        [NB_CARD, 'background:var(--nb-card)!important;border:var(--nb-bw) solid var(--nb-ink)!important;border-radius:var(--nb-r)!important;box-shadow:var(--nb-sh)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;'],
        ['.quest-item,.cal-tooltip,.quest-dropdown', 'box-shadow:none!important;'],
        ['.system-panel.hud-card,.system-panel.profile-card', 'box-shadow:var(--nb-sh),inset 0 8px 0 var(--nb-fill)!important;'],
        ['.avatar', 'border:3px solid var(--nb-ink)!important;box-shadow:3px 3px 0 var(--nb-ink)!important;'],
        // inset boxes inside cards
        [NB_INSET, 'background:var(--glass-inset)!important;border:2px solid var(--nb-ink)!important;border-radius:6px!important;box-shadow:none!important;'],
        // buttons
        [NB_BTN, 'background:var(--nb-fill)!important;color:#111!important;border:var(--nb-bw) solid var(--nb-ink)!important;border-radius:6px!important;box-shadow:var(--nb-sh-sm)!important;font-weight:800!important;text-transform:uppercase;letter-spacing:.5px;transition:transform .08s,box-shadow .08s!important;'],
        [withActive(NB_BTN), 'transform:translate(3px,3px)!important;box-shadow:0 0 0 var(--nb-ink)!important;'],
        ['.sys-dialog-btn-cancel,.notif-snooze-btn', 'background:var(--nb-card)!important;color:var(--nb-ink)!important;'],
        ['.sys-dialog-btn-confirm-red', 'background:#ff6b6b!important;'],
        ['.sys-dialog-btn-confirm-gold', 'background:#ffd23f!important;'],
        [NB_ICON, 'background:var(--nb-card)!important;color:var(--nb-ink)!important;border:2px solid var(--nb-ink)!important;border-radius:6px!important;box-shadow:2px 2px 0 var(--nb-ink)!important;'],
        [withActive(NB_ICON), 'transform:translate(2px,2px)!important;box-shadow:0 0 0 var(--nb-ink)!important;'],
        // inputs
        [NB_INPUT, 'background:var(--nb-card)!important;color:var(--nb-ink)!important;border:var(--nb-bw) solid var(--nb-ink)!important;border-radius:6px!important;box-shadow:var(--nb-sh-sm)!important;outline:none!important;'],
        [withFocus(NB_INPUT), 'box-shadow:4px 4px 0 var(--accent)!important;'],
        // progress bars
        ['.progress-bar-container,.hud-bar-track', 'background:var(--nb-card)!important;border:3px solid var(--nb-ink)!important;border-radius:4px!important;height:14px!important;box-shadow:none!important;'],
        ['.progress-bar-fill,.hud-bar-fill', 'background:repeating-linear-gradient(45deg,var(--nb-fill) 0 8px,color-mix(in srgb,var(--nb-fill) 78%,#000) 8px 16px)!important;border-radius:0!important;box-shadow:none!important;'],
        // checkboxes
        ['.quest-checkbox,.wb-checkbox,.cl-circle', 'background:var(--nb-card)!important;border:3px solid var(--nb-ink)!important;border-radius:4px!important;box-shadow:2px 2px 0 var(--nb-ink)!important;'],
        ['.quest-item.completed .quest-checkbox,.wb-checkbox.checked,.quest-checklist-row.done .cl-circle', 'background:var(--nb-fill)!important;'],
        ['.quest-item.completed .quest-checkbox::after,.wb-checkbox.checked::after', 'color:#111!important;'],
        // bottom nav
        ['.bottom-nav', 'background:var(--nb-card)!important;border:3px solid var(--nb-ink)!important;border-radius:10px!important;box-shadow:var(--nb-sh)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;height:68px!important;'],
        ['.nav-item', 'color:var(--nb-ink)!important;border:3px solid transparent!important;border-radius:8px!important;background:transparent!important;height:54px;justify-content:center;gap:3px!important;'],
        ['.nav-item.active', 'background:var(--nb-fill)!important;color:#111!important;border-color:var(--nb-ink)!important;box-shadow:2px 2px 0 var(--nb-ink)!important;transform:none!important;'],
        ['.nav-item.active svg', 'color:#111!important;filter:none!important;transform:none!important;'],
        // segmented / day pickers / calendar
        ['.segmented-control', 'background:var(--nb-card)!important;border:3px solid var(--nb-ink)!important;border-radius:8px!important;box-shadow:var(--nb-sh-sm)!important;'],
        ['.segment', 'color:var(--nb-ink)!important;border-radius:4px!important;'],
        ['.segment.active', 'background:var(--nb-fill)!important;color:#111!important;border:2px solid var(--nb-ink)!important;'],
        ['.day-circle', 'background:var(--nb-card)!important;color:var(--nb-ink)!important;border:2px solid var(--nb-ink)!important;box-shadow:none!important;'],
        ['.day-circle.active', 'background:var(--nb-fill)!important;color:#111!important;box-shadow:2px 2px 0 var(--nb-ink)!important;'],
        ['.cal-cell', 'background:var(--nb-card)!important;color:var(--nb-ink)!important;border:2px solid var(--nb-ink)!important;border-radius:4px!important;box-shadow:none!important;'],
        ['.cal-cell.empty', 'background:transparent!important;border-color:transparent!important;'],
        ['.cal-cell.is-today', 'background:var(--nb-fill)!important;color:#111!important;box-shadow:2px 2px 0 var(--nb-ink)!important;'],
        ['.cal-cell.is-today > span:first-child', 'color:#111!important;'],
        // badges and pills
        [NB_BADGE, 'background:var(--nb-fill)!important;color:#111!important;border:2px solid var(--nb-ink)!important;border-radius:4px!important;box-shadow:2px 2px 0 var(--nb-ink)!important;'],
        ['.quest-urgent-badge', 'background:#ff6b6b!important;color:#111!important;border:2px solid var(--nb-ink)!important;border-radius:4px!important;'],
        // overlays and sheets
        ['.sl-modal-overlay,.modal-overlay,#achievements-sheet-overlay', 'background:rgba(0,0,0,.6)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;'],
        ['#achievements-sheet', 'background:var(--nb-card)!important;border:3px solid var(--nb-ink)!important;border-bottom:0!important;border-radius:14px 14px 0 0!important;box-shadow:0 -5px 0 var(--nb-ink)!important;'],
        // text
        ['.quest-title,.hud-name,.dash-name,.sys-dialog-title,.overlay-title,.notif-title,.wb-title,.section-header,.empty-title,.level-text', 'color:var(--nb-ink)!important;font-weight:800!important;'],
        ['.sub-label,.hud-label,.rpc-label,.hud-timer-label,.sys-dialog-msg,.quest-notes,.empty-sub,.next-up-label,.notif-desc,.cl-label', 'color:var(--text-muted)!important;']
    ];

    // ---- v2 overrides: always-light palette, arcade, urgent card ----
    DCSS.neobrutalism.push(
        ['&', '--nb-shc:var(--nb-ink);--nb-sh:5px 5px 0 var(--nb-shc);--nb-sh-sm:3px 3px 0 var(--nb-shc);color-scheme:light!important;'],
        ['&:not([data-tmode="light"])', '--nb-ink:#111;--nb-paper:#fff6e5;--nb-card:#fff;'],
        ['&[data-tmode="amoled"]', '--nb-ink:#111;--nb-paper:#fff6e5;--nb-card:#fff;'],
        ['.avatar', 'border:3px solid var(--nb-ink)!important;box-shadow:none!important;'],
        ['.rank-progress-card,.rank-progress-card *', 'backdrop-filter:none!important;'],
        ['.system-panel .system-panel,.system-panel .rank-progress-card,.system-panel .quest-item', 'box-shadow:none!important;'],
        ['.arcade-view,.arcade-lobby-hud', 'background:transparent!important;'],
        ['.arcade-lobby-title,.arcade-hud-value', 'color:var(--nb-ink)!important;text-shadow:none!important;opacity:1!important;'],
        ['.arcade-lobby-subtitle,.arcade-hud-label', 'color:var(--text-muted)!important;'],
        ['.arcade-card-name', 'color:var(--nb-ink)!important;'],
        ['.system-panel.quest-item.urgent', 'background:var(--nb-card)!important;border-color:#e11d48!important;animation:none!important;'],
        ['.system-panel.quest-item.urgent::after', 'display:none!important;']
    );

    // ---- v3: in-app polish ----
    DCSS.neobrutalism.push(
        ['&', '--neon-blue:color-mix(in srgb,var(--accent) 58%,#000)!important;--rank-color:color-mix(in srgb,var(--accent) 58%,#000)!important;'],
        // section titles were white on cream
        ['.section-header h3,.glow-title,.section-header h3.glow-title', 'color:var(--nb-ink)!important;-webkit-text-fill-color:var(--nb-ink)!important;text-shadow:none!important;font-size:15px!important;font-weight:900!important;letter-spacing:2px!important;display:inline-block;padding:0 6px;background:linear-gradient(transparent 55%,var(--nb-fill) 55%)!important;'],
        ['.section-header', 'margin:44px 0 14px 0!important;'],
        // shadows of the header card must not collide with what is below
        ['.shared-header', 'margin-bottom:30px!important;'],
        ['.system-panel.hud-card,.system-panel.profile-card', 'margin-bottom:22px!important;'],
        // on/off toggles: unselected = flat white, selected = filled
        ['.sci-fi-btn.outline', 'background:var(--nb-card)!important;color:color-mix(in srgb,var(--nb-ink) 55%,var(--nb-card))!important;border-style:dashed!important;box-shadow:none!important;transform:none!important;'],
        ['.sci-fi-btn.outline:active', 'transform:translate(2px,2px)!important;'],
        // profile rank block
        ['.system-panel .progression-module,.system-panel .rank-progress-card,.progression-module .progression-module', 'box-shadow:none!important;border-width:2px!important;'],
        ['.rank-progress-card', 'padding:14px!important;'],
        ['.progression-module', 'padding:12px 14px!important;'],
        ['.rpc-bottom,.rpc-label,.rpc-level .lvl,.rpc-top,.rpc-middle,.progression-module,.progression-module *', 'color:var(--nb-ink)!important;'],
        ['.rpc-level .rnk', 'color:var(--neon-blue)!important;'],
        ['.level-rank-pill,.level-rank-pill *,.pill-text,.pill-rank *,.streak-badge *', 'color:#111!important;'],
        // fullscreen add/edit quest screen header was dark
        ['.quest-header', 'background:var(--nb-paper)!important;border-bottom:3px solid var(--nb-ink)!important;color:var(--nb-ink)!important;'],
        ['.quest-header *', 'color:var(--nb-ink)!important;'],
        ['.quest-section > label,.quest-body label', 'color:var(--nb-ink)!important;font-weight:800!important;'],
        // system dialogs (old CSS repeats the class 3x to win, so we do too)
        ['.sl-system-box.sl-system-box.sl-system-box', 'background:var(--nb-card)!important;border:3px solid var(--nb-ink)!important;border-radius:8px!important;box-shadow:var(--nb-sh)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;'],
        ['.sl-system-box.sl-system-box.sl-system-box::after,.sl-system-box.sl-system-box.sl-system-box::before', 'display:none!important;'],
        ['.sl-system-box .sl-box-header,.sl-system-box .sl-body-text,.sl-system-box .sl-body-text *,.sl-system-box .sl-header-container', 'color:var(--nb-ink)!important;text-shadow:none!important;'],
        ['.sl-system-box .sl-icon', 'background:var(--nb-fill)!important;border:3px solid var(--nb-ink)!important;border-radius:6px!important;box-shadow:none!important;'],
        ['.sl-system-box .sl-icon svg', 'color:#111!important;filter:none!important;'],
        // difficulty tiles
        ['.diff-box', 'opacity:1!important;'],
        ['.diff-box svg', 'color:var(--nb-ink)!important;filter:none!important;opacity:.85;'],
        ['.diff-box.active', 'background:var(--nb-fill)!important;box-shadow:2px 2px 0 var(--nb-ink)!important;'],
        ['.diff-option span,.diff-option span.active', 'color:var(--nb-ink)!important;text-shadow:none!important;'],
        // urgent quest leftovers
        ['.system-panel.quest-item.urgent::before,.quest-item.urgent .urgent-ring', 'display:none!important;']
    );

    function buildCSS() {
        let out = '';
        Object.keys(DCSS).forEach(id => {
            const base = 'html[data-design="' + id + '"]';
            DCSS[id].forEach(([sel, decl]) => {
                const sels = sel.charAt(0) === '&' ? [base + sel.slice(1)] : sel.split(',').map(x => base + ' ' + x.trim());
                out += sels.join(',') + '{' + decl + '}\n';
            });
        });
        return out;
    }

    /* ---------- Studio tab styles (always on) ---------- */
    const STUDIO_CSS = `
.ts-tabs button { padding: 10px 2px !important; letter-spacing: 1px !important; font-size: 10px !important; }
.ds-card { text-align: left; border: 1px solid var(--t-edge); background: color-mix(in srgb, var(--t-text) 5%, transparent); border-radius: 14px; padding: 8px; display: flex; flex-direction: column; gap: 8px; color: var(--t-text); min-width: 0; transition: transform .2s, border-color .3s, box-shadow .3s; }
.ds-card:active { transform: scale(.95); }
.ds-card[aria-pressed="true"] { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }
.ds-card.soon { border-style: dashed; opacity: .55; }
.ds-pv { position: relative; height: 58px; border-radius: 9px; overflow: hidden; border: 1px solid rgba(128,128,128,.25); }
.ds-pv i { position: absolute; display: block; box-sizing: border-box; }
.ds-n { font-size: 13px; font-weight: 800; letter-spacing: .5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ds-s { font-size: 10px; letter-spacing: 1.5px; color: var(--t-muted); }
.ds-rep { border: 1px solid var(--t-edge); border-radius: 14px; padding: 12px; background: color-mix(in srgb, var(--t-text) 4%, transparent); }
.ds-rep h4 { font-size: 11px; letter-spacing: 2px; font-weight: 800; color: var(--t-text); margin: 0 0 8px; }
.ds-rep h5 { font-size: 10px; letter-spacing: 2px; font-weight: 800; color: var(--t-muted); margin: 10px 0 4px; }
.ds-rep ul { margin: 0; padding: 0; list-style: none; }
.ds-rep li { font-size: 11px; line-height: 1.5; color: var(--t-muted); padding-left: 16px; position: relative; margin-bottom: 3px; }
.ds-rep li::before { position: absolute; left: 0; }
.ds-rep li.done::before { content: "\\2713"; color: var(--accent); font-weight: 800; }
.ds-rep li.todo::before { content: "\\25CB"; }
`;

    /* ---------- state ---------- */
    let cur = store.get(KEY) || 'default';
    if (!byId(cur) || !byId(cur).ready) cur = 'default';

    function apply() { document.documentElement.setAttribute('data-design', cur); }

    function injectStyles() {
        if (document.getElementById('design-css')) return;
        const st = document.createElement('style'); st.id = 'design-css';
        st.textContent = STUDIO_CSS + buildCSS();
        document.head.appendChild(st);
    }

    /* ---------- studio UI ---------- */
    function paneHTML() {
        const cards = DESIGNS.map(d => `<button class="ds-card${d.ready ? '' : ' soon'}" data-design-id="${d.id}" aria-pressed="false">${d.pv}<div><div class="ds-n">${d.name}</div><div class="ds-s">${d.ready ? (d.id === cur ? 'ACTIVE' : (d.id === 'default' ? d.sub : 'TAP TO APPLY')) : 'NOT BUILT YET'}</div></div></button>`).join('');
        return `<div class="ts-pane" data-pane="design" hidden>
            <div><div class="ts-lbl">DESIGN STYLE · CHANGES THE WHOLE APP</div><div class="ts-grid">${cards}</div></div>
            <div id="ds-report"></div>
            <p class="ts-note">Designs change shapes, borders, shadows and fonts. Colour themes and brightness still work on top of them. Designs are being added one at a time.</p>
          </div>`;
    }

    function reportHTML(id) {
        const d = byId(id), c = COV[id];
        if (!c) return `<div class="ds-rep"><h4>${d.name.toUpperCase()}</h4><ul><li class="done">The original look of the app. Nothing to add.</li></ul></div>`;
        return `<div class="ds-rep"><h4>${d.name.toUpperCase()} · ${c.done.length} DONE · ${c.todo.length} LEFT</h4>
            <h5>STYLED</h5><ul>${c.done.map(x => `<li class="done">${x}</li>`).join('')}</ul>
            <h5>NOT DONE YET</h5><ul>${c.todo.map(x => `<li class="todo">${x}</li>`).join('')}</ul></div>`;
    }

    function sync() {
        const st = document.getElementById('theme-studio'); if (!st) return;
        st.querySelectorAll('.ds-card').forEach(c => {
            const id = c.dataset.designId, d = byId(id);
            c.setAttribute('aria-pressed', id === cur);
            const s = c.querySelector('.ds-s');
            if (s && d.ready) s.textContent = id === cur ? 'ACTIVE' : (id === 'default' ? d.sub : 'TAP TO APPLY');
        });
        const rep = st.querySelector('#ds-report'); if (rep) rep.innerHTML = reportHTML(cur);
    }

    function choose(id, pt) {
        const d = byId(id); if (!d || id === cur) return;
        if (!d.ready) {
            if (typeof showFloatingMsg === 'function') showFloatingMsg(d.name + ' is not built yet.', '#fbbf24');
            return;
        }
        const go = () => {
            cur = id; apply(); store.set(KEY, id); sync();
            try { if (typeof syncTaskWidgets === 'function') syncTaskWidgets(); } catch (e) {}
        };
        if (pt && !reduced && document.startViewTransition) {
            const de = document.documentElement, x = pt.x, y = pt.y;
            const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
            de.classList.add('theme-swap');
            const vt = document.startViewTransition(go);
            vt.ready.then(() => {
                de.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] },
                    { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' });
            }).catch(() => {});
            vt.finished.finally(() => de.classList.remove('theme-swap'));
        } else go();
    }

    document.addEventListener('click', e => {
        const c = e.target.closest && e.target.closest('.ds-card');
        if (c) choose(c.dataset.designId, { x: e.clientX, y: e.clientY });
    });

    window.AriseDesign = {
        get: () => cur,
        set: id => choose(id, null),
        list: () => DESIGNS.map(d => ({ id: d.id, name: d.name, ready: d.ready })),
        paneHTML, sync
    };

    injectStyles();
    apply();
})();