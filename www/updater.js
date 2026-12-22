// In-app updates: lists newer builds from GitHub Releases, downloads one and opens the installer.
(function () {
    const API = 'https://api.github.com/repos/MrDeving/solo-arise/releases?per_page=10';
    const plugin = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.AppUpdater;
    const card = document.getElementById('update-card');
    if (!plugin) { if (card) card.style.display = 'none'; return; }

    let busy = false, waitingForPermission = false;
    const status = text => { const el = document.getElementById('upd-status'); if (el) el.textContent = text; };

    function pill(text) {
        let el = document.getElementById('upd-pill');
        if (!text) { if (el) el.remove(); return; }
        if (!el) {
            el = document.createElement('div');
            el.id = 'upd-pill';
            el.style.cssText = 'position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:100000;padding:10px 18px;border-radius:20px;background:#0a1022;color:#eaf5fc;border:1px solid #a3defc;font-size:13px;white-space:nowrap;';
            document.body.appendChild(el);
        }
        el.textContent = text;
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

    async function install(rel) {
        if (busy) return;
        busy = true;
        let listener;
        try {
            pill('Downloading 0%');
            listener = await plugin.addListener('progress', p => { pill('Downloading ' + p.percent + '%'); status('Downloading ' + p.percent + '%'); });
            await plugin.download({ url: rel.url });
            status('Downloaded. Confirm the install.');
            await openInstaller();
        } catch (e) {
            status('Update failed: ' + e.message);
            sysAlert('The update failed. Check your internet and try again.', { title: 'UPDATE' });
        } finally {
            if (listener) listener.remove();
            pill('');
            busy = false;
        }
    }

    const popupOff = () => localStorage.getItem('updNoPopup') === '1';
    function showPopupSetting() {
        const b = document.getElementById('upd-popup-btn');
        if (b) b.textContent = 'UPDATE POPUP: ' + (popupOff() ? 'OFF' : 'ON');
    }
    window.toggleUpdatePopup = function () {
        if (popupOff()) {
            localStorage.removeItem('updNoPopup');
            localStorage.removeItem('updSkipped');
        } else {
            localStorage.setItem('updNoPopup', '1');
        }
        showPopupSetting();
    };
    showPopupSetting();

    // Settings button: check, then install the newest build right away
    window.checkAndUpdate = async function () {
        const newest = await checkForUpdates();
        if (newest) install(newest);
    };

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
                b.onclick = () => install(rel);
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
                    { label: 'Skip version', cls: '', resolve: 'skip' },
                    { label: "Don't ask again", cls: '', resolve: 'never' }
                ]
            });
            // Four buttons: lay them out two by two
            const row = document.querySelector('#sys-dialog-overlay .sl-btn-row');
            if (row) {
                row.style.flexWrap = 'wrap';
                row.querySelectorAll('button').forEach((b, i) => {
                    b.style.flex = '1 1 40%';
                    if (i) b.classList.add('sl-btn-cancel'); // only "Update now" stands out
                });
            }
        });
    }

    // On app start: offer a new version
    setTimeout(async () => {
        try {
            const rel = (await newerBuilds()).list[0];
            if (!rel || popupOff() || localStorage.getItem('updSkipped') === String(rel.build)) return;
            queuePopup('update', done => {
                askToUpdate().then(choice => {
                    done();
                    if (choice === 'now') install(rel);
                    if (choice === 'skip') localStorage.setItem('updSkipped', String(rel.build));
                    if (choice === 'never') window.toggleUpdatePopup();
                });
            });
        } catch (e) {}
    }, 5000);
})();