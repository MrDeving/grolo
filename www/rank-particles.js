/* Rank particle effects behind the profile-card badge (E rank = none). */
(function () {
    const S = 150, M = 75, rnd = Math.random;
    const HX = [[50,8],[86,28],[86,72],[50,92],[14,72],[14,28]].map(p => [p[0] + 25, p[1] + 25]);
    const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)).join(',');
    let cv = null, x = null, k = null, raf = 0;

    function perim(u) {
        u = ((u % 1) + 1) % 1 * 6;
        const i = Math.floor(u), f = u - i, a = HX[i], b = HX[(i + 1) % 6];
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }
    function add(o) {
        k.p.push(Object.assign({ x: M, y: M, vx: 0, vy: 0, life: 0, max: 80, s: 2, a: 0, r: 0, w: 0, ty: 'dot', col: k.c }, o));
    }
    function star(c, px, py, s, al) {
        x.fillStyle = 'rgba(' + c + ',' + al + ')';
        x.beginPath();
        x.moveTo(px, py - s * 2.2); x.lineTo(px + s * .5, py - s * .5); x.lineTo(px + s * 2.2, py); x.lineTo(px + s * .5, py + s * .5);
        x.lineTo(px, py + s * 2.2); x.lineTo(px - s * .5, py + s * .5); x.lineTo(px - s * 2.2, py); x.lineTo(px - s * .5, py - s * .5);
        x.fill();
    }
    function burst(n, r, col, max) {
        const a0 = rnd() * 6.28;
        for (let i = 0; i < n; i++) {
            const a = a0 + (rnd() - .5) * .9, v = 1.4 + rnd() * 1.4;
            add({ x: M + Math.cos(a0) * r, y: M + Math.sin(a0) * r, vx: Math.cos(a) * v, vy: Math.sin(a) * v, max: max, s: 1.2, col: col, ty: 'sp' });
        }
    }
    function spawn() {
        const l = k.l, t = k.t;
        if (l === 'D') {
            for (let i = 0; i < 2; i++) if (rnd() < .45) {
                const a = rnd() * 6.28, r = 18 + rnd() * 40;
                add({ x: M + Math.cos(a) * r, y: M + Math.sin(a) * r, vx: (rnd() - .5) * .28, vy: (rnd() - .5) * .28 - .08, max: 100 + rnd() * 70, s: .9 + rnd() * 1.1, w: rnd() * 6, ty: 'dust' });
            }
        }
        if (l === 'C' && rnd() < .16) {
            add({ ty: 'orb', a: rnd() * 6.28, r: 44 + rnd() * 9, w: (.02 + rnd() * .02) * (rnd() < .5 ? 1 : -1), max: 130, s: 1 + rnd() * .8, star: 1 });
        }
        if (l === 'B') {
            k.cm.forEach((u, i) => {
                k.cm[i] = u + .0055;
                const q = perim(k.cm[i]);
                add({ x: q[0], y: q[1], max: 22, s: 2.1, ty: 'sp', col: k.c });
            });
        }
        if (l === 'A') {
            if (rnd() < .8) add({ x: M + (rnd() - .5) * 50, y: M + 20 + rnd() * 16, vy: -.8 - rnd() * .9, w: rnd() * 6, max: 55 + rnd() * 30, s: 1.4 + rnd() * 2.2, ty: 'em', col: rnd() < .5 ? '204,68,255' : '238,136,255' });
            if (rnd() < .03) burst(8, 36, '255,200,255', 28);
            // Always exactly 3 balls, evenly spaced and moving together so they never overlap
            // 3 balls crossing in opposite directions; each has its own lane so they never merge into one
            if (!k.p.some(p => p.ty === 'shard')) for (let i = 0; i < 3; i++) add({ ty: 'shard', a: rnd() * 6.28, r: [46, 53, 60][i], w: [.04, -.04, .03][i], max: 1e9, s: 2.6, col: '238,136,255' });
            if (t % 100 === 0) add({ ty: 'wave', max: 60, col: k.c });
        }
        if (l === 'S') {
            if (rnd() < .9) add({ x: M + (rnd() - .5) * 50, y: M + 20 + rnd() * 16, vy: -.9 - rnd(), w: rnd() * 6, max: 60 + rnd() * 35, s: 1.2 + rnd() * 2.4, ty: 'em', col: rnd() < .5 ? '255,183,0' : (rnd() < .5 ? '255,224,102' : '255,255,255') });
            if (t % 2 === 0 && k.p.filter(p => p.ty === 'ring').length < 14) add({ ty: 'ring', a: k.p.length * .45, r: 56, w: .045, max: 1e9, s: 1.8, col: '255,224,102' });
            if (rnd() < .025) burst(10, 40, '255,255,255', 30);
            if (!k.bolt && rnd() < .018) {
                k.bolt = 7;
                const a = rnd() * 6.28;
                let px = M + Math.cos(a) * 34, py = M + Math.sin(a) * 34;
                k.bp = [[px, py]];
                for (let i = 0; i < 6; i++) { px += Math.cos(a) * 9 + (rnd() - .5) * 12; py += Math.sin(a) * 9 + (rnd() - .5) * 12; k.bp.push([px, py]); }
            }
        }
    }
    function frame() {
        if (!k) { raf = 0; return; }
        raf = requestAnimationFrame(frame);
        if (!cv || document.hidden || !cv.offsetWidth) return;
        x.globalCompositeOperation = 'source-over';
        x.clearRect(0, 0, S, S);
        k.t++;
        spawn();
        x.globalCompositeOperation = 'lighter';
        if (k.l === 'S' || k.l === 'A') {
            const ac = k.l === 'S' ? '255,183,0' : '204,68,255';
            const q = (k.l === 'S' ? .12 : .1) + .06 * Math.sin(k.t * .06);
            const gr = x.createRadialGradient(M, M, 10, M, M, 70);
            gr.addColorStop(0, 'rgba(' + ac + ',' + q + ')');
            gr.addColorStop(1, 'rgba(' + ac + ',0)');
            x.fillStyle = gr;
            x.fillRect(0, 0, S, S);
        }
        for (let i = k.p.length - 1; i >= 0; i--) {
            const p = k.p[i];
            p.life++;
            if (p.life > p.max) { k.p.splice(i, 1); continue; }
            const f = p.max > 1e8 ? 1 : 1 - p.life / p.max;
            let px, py;
            if (p.ty === 'wave') {
                x.strokeStyle = 'rgba(' + p.col + ',' + (f * .55) + ')';
                x.lineWidth = 1.5;
                x.beginPath(); x.arc(M, M, 30 + p.life * .55, 0, 6.28); x.stroke();
                continue;
            }
            if (p.ty === 'orb' || p.ty === 'ring' || p.ty === 'shard') {
                p.a += p.w;
                px = M + Math.cos(p.a) * p.r;
                py = M + Math.sin(p.a) * p.r * (p.ty === 'ring' ? .92 : .95);
                if (p.ty === 'shard') add({ x: px, y: py, max: 16, s: 1.8, ty: 'sp', col: '204,68,255' });
            } else {
                if (p.ty === 'em') p.vx = Math.sin(p.life * .12 + p.w) * .35;
                if (p.ty === 'dust') p.vx += Math.sin(p.life * .05 + p.w) * .006;
                p.x += p.vx; p.y += p.vy; px = p.x; py = p.y;
            }
            let al = p.ty === 'orb' ? Math.sin(Math.min(1, p.life / p.max) * Math.PI) : f;
            if (p.ty === 'dust') al = Math.sin(Math.min(1, p.life / p.max) * Math.PI) * (.55 + .45 * Math.sin(p.life * .18 + p.w));
            if (p.ty === 'shard') {
                x.fillStyle = 'rgba(204,68,255,.28)';
                x.beginPath(); x.arc(px, py, p.s * 3, 0, 6.28); x.fill();
                x.fillStyle = 'rgba(238,136,255,.95)';
                x.beginPath(); x.moveTo(px, py - p.s * 1.8); x.lineTo(px + p.s, py); x.lineTo(px, py + p.s * 1.8); x.lineTo(px - p.s, py); x.fill();
            } else if (p.star) {
                star(p.col || k.c, px, py, p.s, al);
            } else if (p.ty === 'dust') {
                x.fillStyle = 'rgba(' + p.col + ',' + (al * .9) + ')';
                x.fillRect(px - p.s / 2, py - p.s / 2, p.s, p.s);
            } else {
                if (p.ty === 'ring' || p.ty === 'sp' || p.ty === 'em') {
                    x.fillStyle = 'rgba(' + p.col + ',' + (al * .18) + ')';
                    x.beginPath(); x.arc(px, py, p.s * 2.6, 0, 6.28); x.fill();
                }
                x.fillStyle = 'rgba(' + p.col + ',' + Math.min(1, al * 1.2) + ')';
                x.beginPath(); x.arc(px, py, p.s * (p.ty === 'em' || p.ty === 'sp' ? Math.max(.3, f) : 1), 0, 6.28); x.fill();
            }
        }
        if (k.bolt) {
            k.bolt--;
            x.strokeStyle = 'rgba(255,255,255,.95)';
            x.shadowColor = '#ff6600';
            x.shadowBlur = 10;
            x.lineWidth = 1.5;
            x.beginPath();
            k.bp.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]));
            x.stroke();
            x.shadowBlur = 0;
        }
    }
    function ensure() {
        const hex = document.querySelector('.rank-hexagon');
        if (!hex || !hex.parentElement) return false;
        const host = hex.parentElement;
        if (cv && cv.parentElement === host) return true;
        cv = document.createElement('canvas');
        cv.width = cv.height = S * 2;
        cv.style.cssText = 'position:absolute;left:50%;top:50%;width:150px;height:150px;margin:-75px 0 0 -75px;pointer-events:none;z-index:0;';
        if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
        host.insertBefore(cv, host.firstChild);
        x = cv.getContext('2d');
        x.scale(2, 2);
        return true;
    }
    function set(l, hex) {
        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (l === 'E' || !hex || reduce) {
            if (cv) cv.style.display = 'none';
            k = null;
            return;
        }
        if (!ensure()) return;
        cv.style.display = '';
        if (k && k.l === l && k.hex === hex) return;
        k = { l: l, hex: hex, c: rgb(hex), p: [], t: 0, bolt: 0, bp: [], cm: [0, .33, .66] };
        if (!raf) raf = requestAnimationFrame(frame);
    }
    window.RankFX = { set: set };
})();