// In-app updates: lists newer builds from GitHub Releases, downloads one and opens the installer.
(function () {
    const API = 'https://api.github.com/repos/MrDeving/grolo/releases?per_page=10';
    const plugin = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.AppUpdater;
    const card = document.getElementById('update-card');
    if (!plugin) { if (card) card.style.display = 'none'; return; }

    let waitingForPermission = false;
    const status = text => { const el = document.getElementById('upd-status'); if (el) el.textContent = text; };

    // Floating download bar with pause/resume and cancel
    let job = null; // { rel, percent, state: 'running' | 'paused', stop: null | 'pause' | 'cancel' }

    function drawBar() {
        let el = document.getElementById('upd-bar');
        if (!job) { if (el) el.remove(); return; }
        if (!el) {
            el = document.createElement('div');
            el.id = 'upd-bar';
            el.style.cssText = 'position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:9000;display:flex;align-items:center;gap:10px;padding:8px 8px 8px 16px;border-radius:24px;background:#0a1022;color:#eaf5fc;border:1px solid #a3defc;font-size:13px;white-space:nowrap;';
            const text = document.createElement('span');
            text.style.cssText = 'min-width:130px;';
            el.appendChild(text);
            [pauseOrResume, cancelDownload].forEach(action => {
                const b = document.createElement('button');
                b.style.cssText = 'width:34px;height:34px;border-radius:50%;border:1px solid #a3defc;background:transparent;color:#eaf5fc;font-size:14px;';
                b.onclick = action;
                el.appendChild(b);
            });
            document.body.appendChild(el);
        }
        const paused = job.state === 'paused';
        const [toggle, close] = el.querySelectorAll('button');
        el.firstChild.textContent = (paused ? 'Paused ' : 'Downloading ') + job.percent + '%';
        toggle.textContent = paused ? '\u25B6\uFE0E' : '\u275A\u275A';
        toggle.setAttribute('aria-label', paused ? 'Resume' : 'Pause');
        close.textContent = '\u2715';
        close.setAttribute('aria-label', 'Cancel download');
        status(el.firstChild.textContent);
    }

    function pauseOrResume() {
        if (!job) return;
        if (job.state === 'paused') return run(true);
        job.stop = 'pause';
        plugin.pause();
        job.state = 'paused'; // update the bar right away
        drawBar();
    }

    function cancelDownload() {
        if (!job) return;

        job.stop = 'cancel';
        plugin.cancel();
        finish('Download cancelled.'); // close the bar right away
    }

    function finish(message) {
        job = null;
        drawBar();
        status(message);
    }

    async function newerBuilds() {
        const info = await plugin.getInfo();
        const res = await fetch(API, { cache: 'no-store' });
        if (!res.ok) throw new Error('GitHub answered ' + res.status);
        const list = (await res.json()).map(r => {
            const m = /^build-(\d+)$/.exec(r.tag_name || '');
            const apk = (r.assets || []).find(a => a.name.endsWith('.apk'));
            return m && apk ? { build: Number(m[1]), name: r.name || r.tag_name, url: apk.browser_download_url } : null;
        }).filter(r => r && r.build > info.build).sort((a, b) => b.build - a.build);
        return { info, list };
    }

    async function openInstaller() {
        const res = await plugin.install();
        waitingForPermission = !!(res && res.needsPermission);
        if (waitingForPermission) status('Turn on "Allow from this source", then come back.');
    }

    async function run(resume, attach) {
        const mine = job;
        mine.state = 'running';
        mine.stop = null;
        let listener;
        try {
            listener = await plugin.addListener('progress', p => {
                mine.percent = p.percent;
                if (job === mine && mine.state === 'running') drawBar();
            });
            drawBar();
            if (job !== mine || mine.stop) return; // paused or cancelled before it started
            const res = await plugin.download({ url: mine.rel.url, name: mine.rel.name, build: mine.rel.build, resume: resume, attach: !!attach });
            if (job !== mine) return;
            if (mine.stop === 'cancel') { plugin.cancel(); finish('Download cancelled.'); return; }
            if (res && res.state === 'paused') { mine.state = 'paused'; drawBar(); return; }
            if (res && res.state === 'cancelled') { finish('Download cancelled.'); return; }
            finish('Download finished.');
            showReady(mine.rel);
        } catch (e) {
            if (job !== mine) { status('Update failed: ' + e.message); return; }
            if (mine.stop === 'cancel') { finish('Download cancelled.'); return; }
            mine.state = 'paused';
            drawBar();
            status('Download stopped: ' + e.message);
        } finally {
            if (listener) listener.remove();
        }
    }

    async function install(rel) {
        if (job) { sysAlert('A download is already open. Cancel it first.', { title: 'UPDATE' }); return; }
        try {
            const s = await plugin.state();
            if (s.state === 'done' && s.build === rel.build) { showReady(rel); return; }
            const notes = Capacitor.Plugins.LocalNotifications;
            if (notes) await notes.requestPermissions(); // needed for the progress notification
        } catch (e) {}
        if (job) return;
        job = { rel: rel, percent: 0, state: 'running', stop: null };
        run(false);
    }

    function showReady(rel) {
        queuePopup('update', done => {
            new Promise(resolve => {
                _openSysDialog({
                    title: 'DOWNLOAD FINISHED', msg: rel.name + ' is ready to install.', icon: 'info', color: 'blue', resolve,
                    buttons: [
                        { label: 'Install now', cls: '', resolve: 'now' },
                        { label: 'Later', cls: '', resolve: 'later' }
                    ]
                });
                const later = document.querySelectorAll('#sys-dialog-overlay .sl-btn-row button')[1];
                if (later) later.classList.add('sl-btn-cancel');
            }).then(choice => {
                done();
                if (choice === 'now') openInstaller().catch(() => status('Could not open the installer.'));
            });
        });
    }

    // Reopened the app: pick up a running, paused or finished download
    async function restore() {
        try {
            const s = await plugin.state();
            if (job || s.state === 'none') return;
            const rel = { url: s.url, name: s.name, build: s.build };
            if (s.state === 'done') return showReady(rel);
            job = { rel: rel, percent: s.percent, state: s.state, stop: null };
            if (s.state === 'running') run(false, true);
            else drawBar();
        } catch (e) {}
    }
    setTimeout(restore, 1500);

    const popupOff = () => localStorage.getItem('updNoPopup') === '1';
    function showPopupSetting() {
        const b = document.getElementById('upd-popup-btn');
        if (b) b.textContent = 'UPDATE POPUP: ' + (popupOff() ? 'OFF' : 'ON');
    }
    window.toggleUpdatePopup = function () {
        if (popupOff()) {
            localStorage.removeItem('updNoPopup');

        } else {
            localStorage.setItem('updNoPopup', '1');
        }
        showPopupSetting();
    };
    showPopupSetting();



    window.checkForUpdates = async function () {
        const box = document.getElementById('upd-list');
        status('Checking...');
        try {
            const { info, list } = await newerBuilds();
            if (box) box.innerHTML = '';
            status(list.length ? 'Installed: v' + info.version + '. Tap a version to install it.' : 'You have the latest version (v' + info.version + ').');
            list.slice(0, 5).forEach((rel, i) => {
                const b = document.createElement('button');
                b.className = 'sci-fi-btn' + (i ? ' outline' : '');
                b.style.width = '100%';
                b.textContent = rel.name + (i ? '' : ' (newest)');
                b.onclick = async () => {
                    if (await sysConfirm('Would you like to start downloading ' + rel.name + '?', { title: 'DOWNLOAD', color: 'blue', icon: 'info' })) install(rel);
                };
                if (box) box.appendChild(b);
            });
            return list[0];
        } catch (e) {
            status('Could not check. Try again later.');
        }
    };

    // Coming back from the "install unknown apps" setting: open the installer once
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && waitingForPermission) {
            waitingForPermission = false;
            openInstaller().catch(() => {});
        }
    });

    function askToUpdate() {
        return new Promise(resolve => {
            _openSysDialog({
                title: 'UPDATE AVAILABLE', msg: 'A new version is ready.', icon: 'info', color: 'blue', resolve,
                buttons: [
                    { label: 'Update now', cls: '', resolve: 'now' },
                    { label: 'Later', cls: '', resolve: 'later' },

                    { label: "Don't ask again", cls: '', resolve: 'never' }
                ]
            });
            // Four buttons: lay them out two by two
            const row = document.querySelector('#sys-dialog-overlay .sl-btn-row');
            if (row) {
                row.style.flexWrap = 'wrap';
                row.querySelectorAll('button').forEach((b, i) => {
                    b.style.flex = '1 1 40%';
                    if (i === 2) b.style.maxWidth = '100%'; // third button gets its own full row
                    if (i) b.classList.add('sl-btn-cancel'); // only "Update now" stands out
                });
            }
        });
    }

    // On app start: offer a new version
    setTimeout(async () => {
        try {
            if ((await plugin.state()).state !== 'none') return;
            const rel = (await newerBuilds()).list[0];
            if (!rel || popupOff()) return;
            queuePopup('update', done => {
                askToUpdate().then(choice => {
                    done();
                    if (choice === 'now') install(rel);

                    if (choice === 'never') window.toggleUpdatePopup();
                });
            });
        } catch (e) {}
    }, 5000);
})();