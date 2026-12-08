// 全产产模式(自动战斗/TFT 式)
// 15×15 棋盘 · 商店+上阵台分栏 · 三合一升星 · 士兵自动战斗 · 英雄不动、手动移动 · 英雄血量=兵力结算
(function () {
    const STAR_MULT = { 1: 1, 2: 1.8, 3: 3.2 };
    const SIZE = 15;                       // 棋盘 15×15
    const MID = Math.floor(SIZE / 2);      // 8
    const ZONE = { red: [MID, SIZE - 1], blue: [0, MID - 2] };
    const HERO_HP = 50;
    const MAX_BOARD = 8;
    const HERO_START = { red: { r: SIZE - 1, c: 1 }, blue: { r: 0, c: SIZE - 2 } };

    const GB = {
        active: false,
        phase: 'idle',       // idle | prep | combat | result | over
        round: 1,
        gold: 10,
        hp: HERO_HP,         // 我方英雄血量
        aiHp: HERO_HP,       // 对方英雄血量
        shop: [],
        copies: {},          // cardId -> {1:n,2:n,3:n}
        used: {},            // benchKey -> true(已上场)
        selectedKey: null,
        heroSelected: false,
        heroCard: null,
        aiHeroCard: null,
        combatTimer: null,
        tickCount: 0,
        mode: 'pve',
        hexes: [],           // 已获得的海克斯 id
        hexOffered: {},      // round -> true(该回合已发过)
        hexSpeedMul: 1,
        _pendingGold: 0,     // 连胜奖金等延后到下一回合发的金币
        _hexOpen: false
    };
    window.GB = GB;

    // ---------- 基础工具 ----------
    function $(id) { return document.getElementById(id); }
    function toast(msg) {
        const t = document.createElement('div');
        t.className = 'gb-toast';
        t.textContent = msg;
        document.body.appendChild(t);
        setTimeout(() => t.classList.add('out'), 1200);
        setTimeout(() => t.remove(), 1800);
    }
    function heroPool() {
        return (typeof cardLibrary !== 'undefined' ? cardLibrary : []).filter(c => c.heroUnit);
    }
    function pickRandom(list) { return list[Math.floor(Math.random() * list.length)]; }

    // ---------- 15×15 棋盘 ----------
    function gbInitBoard() {
        const gbEl = $('gameBoard');
        if (!gbEl) return;
        gbEl.innerHTML = '';
        gbEl.classList.add('gb-board');
        gameState.board = [];
        for (let r = 0; r < SIZE; r++) {
            const row = [];
            for (let c = 0; c < SIZE; c++) {
                const cell = document.createElement('div');
                cell.className = 'cell' + ((r + c) % 2 === 0 ? ' light' : '');
                cell.dataset.row = r;
                cell.dataset.col = c;
                gbEl.appendChild(cell);
                row.push(cell);
            }
            gameState.board.push(row);
        }
        // 重建棋盘会把氛围层一起清掉:重建完补回来
        try { gbEnsureAmbient(); } catch (e) {}
    }

    // 国际象棋风格棋盘装饰(木框 + 棋子剪影 + 坐标),只在全产产模式显示
    function gbBuildChessDeco() {
        const wrap = document.querySelector('#gameScreen .game-board-container');
        if (!wrap) return;
        let deco = document.getElementById('gbChessDeco');
        if (!deco) {
            deco = document.createElement('div');
            deco.id = 'gbChessDeco';
            deco.className = 'gb-chess-deco';
            deco.setAttribute('aria-hidden', 'true');
            wrap.appendChild(deco);
        }
        if (deco.dataset.built === '1') return;
        deco.dataset.built = '1';
        const N = 788;                 // 720 棋盘 + 两侧各 34 木框
        const addPiece = (ch, left, top, size, dark) => {
            const sp = document.createElement('span');
            sp.className = 'gb-piece ' + (dark ? 'dark' : 'light');
            sp.textContent = ch;
            sp.style.left = left + 'px';
            sp.style.top = top + 'px';
            sp.style.fontSize = size + 'px';
            deco.appendChild(sp);
        };
        addPiece('♜', 17, 17, 30, true);
        addPiece('♞', N - 17, 17, 30, false);
        addPiece('♝', 17, N - 17, 30, false);
        addPiece('♜', N - 17, N - 17, 30, true);
        addPiece('♚', N / 2, 17, 34, false);
        addPiece('♛', N / 2, N - 17, 34, true);
        addPiece('♟', 17, N / 2, 26, false);
        addPiece('♟', N - 17, N / 2, 26, true);
        const files = 'abcdefghijklmno'.split('');
        ['top', 'bottom'].forEach(pos => {
            const row = document.createElement('div');
            row.className = 'gb-files ' + pos;
            files.forEach(f => {
                const sp = document.createElement('span');
                sp.textContent = f;
                row.appendChild(sp);
            });
            deco.appendChild(row);
        });
        ['left', 'right'].forEach(pos => {
            const col = document.createElement('div');
            col.className = 'gb-ranks ' + pos;
            for (let i = 0; i < SIZE; i++) {
                const sp = document.createElement('span');
                sp.textContent = String(SIZE - i);
                col.appendChild(sp);
            }
            deco.appendChild(col);
        });
    }

    // 全产产:写实风「下沉石砌竞技场」背景(纯装饰,不参与逻辑)
    // 战场氛围:飘动的余烬 + 地面光晕呼吸(纯装饰;给战斗画面提供持续微运动,避免整帧完全静止)
    function gbEnsureAmbient() {
        const board = document.getElementById('gameBoard');
        if (!board) return null;
        let layer = document.getElementById('gbAmbient');
        if (layer && layer.parentNode === board) return layer;
        if (layer) layer.remove();
        layer = document.createElement('div');
        layer.id = 'gbAmbient';
        layer.className = 'gb-ambient';
        layer.setAttribute('aria-hidden', 'true');
        let seed = 9137;
        const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
        for (let i = 0; i < 22; i++) {
            const e = document.createElement('i');
            e.style.left = (rnd() * 100).toFixed(2) + '%';
            e.style.top = (55 + rnd() * 55).toFixed(2) + '%';
            e.style.animationDuration = (6 + rnd() * 7).toFixed(2) + 's';
            e.style.animationDelay = (-rnd() * 9).toFixed(2) + 's';
            e.style.width = e.style.height = (2 + rnd() * 3).toFixed(1) + 'px';
            e.style.opacity = (0.18 + rnd() * 0.35).toFixed(2);
            layer.appendChild(e);
        }
        const glow = document.createElement('div');
        glow.className = 'gb-ambient-glow';
        layer.appendChild(glow);
        const rays = document.createElement('div');
        rays.className = 'gb-ambient-rays';
        layer.appendChild(rays);
        board.appendChild(layer);
        return layer;
    }
    window.gbEnsureAmbient = gbEnsureAmbient;

    function gbBuildArenaDeco() {
        const wrap = document.querySelector('#gameScreen .game-board-container');
        if (!wrap) return;
        let deco = document.getElementById('gbArenaDeco');
        if (!deco) {
            deco = document.createElement('div');
            deco.id = 'gbArenaDeco';
            deco.className = 'gb-arena-deco';
            deco.setAttribute('aria-hidden', 'true');
            wrap.appendChild(deco);
        }
        if (deco.dataset.built === '5') return;
        deco.dataset.built = '5';

        let seed = 4711;
        const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
        const f1 = n => (Math.round(n * 10) / 10).toString();
        const j = (n) => (rnd() - 0.5) * n;

        // ===== 手凿石砖 =====
        const centroid = (pts) => { let cx = 0, cy = 0; pts.forEach(q => { cx += q[0]; cy += q[1]; }); return [cx / pts.length, cy / pts.length]; };
        const inset = (pts, px) => { const c = centroid(pts); return pts.map(q => { const dx = c[0] - q[0], dy = c[1] - q[1], L = Math.sqrt(dx * dx + dy * dy) || 1; return [q[0] + dx / L * px, q[1] + dy / L * px]; }); };
        const P = (pts) => pts.map(q => f1(q[0]) + ',' + f1(q[1])).join(' ');
        const brick = (x, y, w, h) => {
            const p = [
                [x + j(3.2), y + j(2.6)],
                [x + w * 0.5 + j(4.5), y + j(2.2)],
                [x + w + j(3.2), y + j(2.8)],
                [x + w + j(2.6), y + h + j(2.6)],
                [x + w * 0.5 + j(4.5), y + h + j(2.2)],
                [x + j(2.8), y + h + j(2.8)]
            ];
            const i1 = inset(p, 3.4);
            let s = '<polygon points="' + P(p) + '" fill="url(#gbStoneS)" stroke="#2f3826" stroke-width="2.4" stroke-opacity=".8"/>' +
                '<polygon points="' + P(i1) + '" fill="url(#gbStoneIn)"/>' +
                '<polygon points="' + P(i1) + '" fill="' + (rnd() > 0.5 ? '#ffffff' : '#1b2314') + '" opacity="' + f1(0.02 + rnd() * 0.07) + '"/>';
            if (rnd() > 0.78) {
                s += '<polygon points="' + P(inset([[p[0][0], p[0][1]], [p[0][0] + w * 0.34, p[0][1] + h * 0.1], [p[0][0] + w * 0.12, p[0][1] + h * 0.4]], 1.2)) + '" fill="#333d27" opacity=".45"/>';
            }
            return s;
        };
        let bricks = '';
        (function () {
            const rows = [[-2, 45], [45, 92]];
            for (let r = 0; r < rows.length; r++) {
                const y0 = rows[r][0], y1 = rows[r][1], h = y1 - y0;
                let x = r === 0 ? -14 : -46;
                while (x < 915) {
                    const w = 40 + rnd() * 46;
                    bricks += brick(x + 1.4, y0 + 1.4, w - 2.8, h - 2.8);
                    if (rnd() > 0.86) x += w; // 偶发空缝
                }
            }
        })();
        const sideTf = ['translate(0 0)', 'translate(900 0) rotate(90)', 'translate(900 900) rotate(180)', 'translate(0 900) rotate(270)'];
        let wallBricks = '';
        for (let i = 0; i < 4; i++) wallBricks += '<g transform="' + sideTf[i] + '">' + bricks + '</g>';

        // ===== 草地 =====
        let mottle = '';
        for (let i = 0; i < 40; i++) {
            const x = 100 + rnd() * 700, y = 100 + rnd() * 700;
            mottle += '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(26 + rnd() * 80) + '" ry="' + f1(16 + rnd() * 54) + '" fill="' +
                (rnd() > 0.48 ? '#527d2e' : '#b2d276') + '" opacity="' + f1(0.12 + rnd() * 0.16) + '"/>';
        }
        let fiber = '';
        for (let i = 0; i < 820; i++) {
            const x = 94 + rnd() * 712, y = 94 + rnd() * 712;
            const len = 8 + rnd() * 28;
            const ang = (rnd() > 0.5 ? 0 : Math.PI) + (rnd() - 0.5) * 0.8;
            const dx = Math.cos(ang) * len, dy = Math.sin(ang) * len * 0.5;
            fiber += '<path d="M' + f1(x) + ' ' + f1(y) + ' q ' + f1(dx * 0.5) + ' ' + f1(dy * 0.5 - 2.4) + ' ' + f1(dx) + ' ' + f1(dy) + '" stroke="' +
                (rnd() > 0.5 ? '#3f6b26' : '#a9cd6c') + '" stroke-width="' + f1(0.9 + rnd() * 1.3) + '" fill="none" opacity="' + f1(0.12 + rnd() * 0.18) + '" stroke-linecap="round"/>';
        }
        let swirl = '';
        for (let k = 0; k < 3; k++) {
            const base = k * (Math.PI * 2 / 3) + 0.32;
            let d = '', d2 = '';
            for (let i = 0; i <= 64; i++) {
                const t = i / 64;
                const ang = base + t * 3.35;
                const rad = 22 + Math.pow(t, 0.8) * 296;
                const x = 452 + Math.cos(ang) * rad * 1.05;
                const y = 432 + Math.sin(ang) * rad * 0.92;
                d += (i ? ' L' : 'M') + f1(x) + ' ' + f1(y);
                d2 += (i ? ' L' : 'M') + f1(452 + Math.cos(ang - 0.06) * (rad - 13) * 1.05) + ' ' + f1(432 + Math.sin(ang - 0.06) * (rad - 13) * 0.92);
            }
            swirl += '<path d="' + d + '" fill="none" stroke="#e2f2b8" stroke-width="22" stroke-linecap="round" opacity=".10"/>' +
                '<path d="' + d2 + '" fill="none" stroke="#3a6420" stroke-width="13" stroke-linecap="round" opacity=".09"/>';
        }

        // ===== 樱树 =====
        const blossom = (cx, cy, sc) => {
            const puffs = [[-52, 2, 24], [-30, -20, 26], [-6, -32, 26], [20, -28, 24], [44, -12, 22], [54, 8, 18],
                [30, 14, 24], [2, 18, 26], [-26, 20, 22], [-46, 16, 18], [10, -6, 28], [-16, 0, 24]];
            let g = '<g transform="translate(' + cx + ' ' + cy + ') scale(' + sc + ')">' +
                '<ellipse cx="-12" cy="52" rx="86" ry="20" fill="#121d0a" opacity=".45" filter="url(#gbBlur14)"/>' +
                '<path d="M6 62 q -3 -32 -11 -50" stroke="#41321f" stroke-width="11" fill="none" stroke-linecap="round"/>' +
                '<path d="M-4 22 q -18 -10 -30 -18" stroke="#41321f" stroke-width="5.5" fill="none" stroke-linecap="round"/>' +
                '<path d="M-2 18 q 18 -12 32 -18" stroke="#41321f" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
                '<path d="M-6 4 q -6 -14 -4 -24" stroke="#4a3a26" stroke-width="4" fill="none" stroke-linecap="round"/>';
            for (let i = 0; i < puffs.length; i++) {
                const p = puffs[i];
                g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="#7b2b4a" opacity=".94"/>';
            }
            for (let i = 0; i < puffs.length; i++) {
                const p = puffs[i];
                g += '<circle cx="' + (p[0] + p[2] * 0.1) + '" cy="' + (p[1] - p[2] * 0.14) + '" r="' + (p[2] * 0.82) + '" fill="#ab4468" opacity=".92"/>';
            }
            for (let i = 0; i < puffs.length; i++) {
                const p = puffs[i];
                g += '<circle cx="' + (p[0] - p[2] * 0.26) + '" cy="' + (p[1] - p[2] * 0.34) + '" r="' + (p[2] * 0.5) + '" fill="#d1759a" opacity=".86"/>';
            }
            for (let i = 0; i < 26; i++) {
                g += '<circle cx="' + f1((rnd() - 0.5) * 116) + '" cy="' + f1(-14 + (rnd() - 0.5) * 74) + '" r="' + f1(1.6 + rnd() * 2.6) + '" fill="#ffd9e8" opacity="' + f1(0.55 + rnd() * 0.4) + '"/>';
            }
            return g + '</g>';
        };

        // ===== 左侧岩台 =====
        let cliff = '<g>' +
            '<ellipse cx="26" cy="440" rx="60" ry="150" fill="#0f180a" opacity=".5" filter="url(#gbBlur14)"/>' +
            '<path d="M-16 232 L44 218 L82 250 L74 318 L46 336 L72 378 L74 494 L34 520 L-16 506 Z" fill="#6d6349"/>' +
            '<path d="M-16 232 L44 218 L82 250 L46 268 L-16 256 Z" fill="#9a8f6d"/>' +
            '<path d="M-16 256 L46 268 L74 286 L38 300 L-16 288 Z" fill="#847a5c"/>' +
            '<path d="M-16 288 L38 300 L72 316 L36 330 L-16 318 Z" fill="#948a68"/>' +
            '<path d="M-16 318 L36 330 L46 336 L72 378 L32 392 L-16 378 Z" fill="#5b5340"/>' +
            '<path d="M-16 378 L32 392 L74 414 L74 494 L34 520 L-16 506 Z" fill="#7d7355"/>' +
            '<path d="M-4 396 L64 420 L62 470 L6 486 Z" fill="#6a6147" opacity=".7"/>' +
            '<g stroke="#3d3728" stroke-width="1.5" opacity=".5" fill="none">' +
            '<path d="M2 240 L54 232"/><path d="M-2 274 L58 282"/><path d="M0 324 L52 334"/><path d="M4 404 L62 424"/><path d="M2 456 L60 468"/>' +
            '</g>' +
            '<g fill="#556b32" opacity=".5"><ellipse cx="30" cy="236" rx="18" ry="7"/><ellipse cx="58" cy="500" rx="16" ry="6"/><ellipse cx="16" cy="330" rx="12" ry="5"/></g>' +
            '</g>';

        let boulders = '<g>' +
            '<ellipse cx="86" cy="858" rx="78" ry="24" fill="#111a0a" opacity=".45" filter="url(#gbBlur14)"/>' +
            '<path d="M22 804 L70 788 L112 810 L120 854 L82 874 L28 866 L10 832 Z" fill="#6f7767"/>' +
            '<path d="M22 804 L70 788 L112 810 L72 824 L24 820 Z" fill="#99a28e"/>' +
            '<path d="M24 820 L72 824 L120 854 L82 874 L28 866 Z" fill="#5b6454" opacity=".55"/>' +
            '<path d="M130 846 L178 834 L204 854 L198 888 L144 892 L122 870 Z" fill="#67705f"/>' +
            '<path d="M130 846 L178 834 L204 854 L150 862 L124 860 Z" fill="#8d9683"/>' +
            '<path d="M-12 864 L30 856 L52 874 L44 900 L-12 900 Z" fill="#5f6857"/>' +
            '<path d="M-12 864 L30 856 L52 874 L22 878 L-12 876 Z" fill="#88917e"/>' +
            '</g>';

        let weeds = '';
        for (let i = 0; i < 54; i++) {
            const side = i % 4;
            const t = 30 + rnd() * 840;
            const d = 84 + rnd() * 24;
            let x = t, y = d;
            if (side === 1) { x = 900 - d; y = t; }
            else if (side === 2) { x = 900 - t; y = 900 - d; }
            else if (side === 3) { x = d; y = 900 - t; }
            const h = 6 + rnd() * 11;
            for (let k = 0; k < 3; k++) {
                weeds += '<path d="M' + f1(x + k * 2.2) + ' ' + f1(y) + ' q ' + f1(j(7)) + ' ' + f1(-h * 0.6) + ' ' + f1(j(11)) + ' ' + f1(-h) + '" stroke="' + (rnd() > 0.5 ? '#3f6b26' : '#7aa64a') + '" stroke-width="' + f1(1.3 + rnd() * 0.9) + '" fill="none" opacity=".6" stroke-linecap="round"/>';
            }
        }

        deco.innerHTML =
            '<svg viewBox="0 0 900 900" width="900" height="900" aria-hidden="true">' +
            '<defs>' +
            '<radialGradient id="gbGrassBase" cx="50%" cy="44%" r="76%">' +
            '<stop offset="0%" stop-color="#8fb44c"/><stop offset="52%" stop-color="#7fa33c"/>' +
            '<stop offset="82%" stop-color="#6b9033"/><stop offset="100%" stop-color="#44611f"/>' +
            '</radialGradient>' +
            '<linearGradient id="gbStoneS" x1="0.1" y1="0" x2="0.9" y2="1">' +
            '<stop offset="0%" stop-color="#7e8570"/><stop offset="55%" stop-color="#5f6650"/><stop offset="100%" stop-color="#39412d"/>' +
            '</linearGradient>' +
            '<linearGradient id="gbStoneIn" x1="0.15" y1="0" x2="0.85" y2="1">' +
            '<stop offset="0%" stop-color="#ffffff" stop-opacity=".13"/><stop offset="38%" stop-color="#ffffff" stop-opacity=".02"/>' +
            '<stop offset="62%" stop-color="#000000" stop-opacity=".08"/><stop offset="100%" stop-color="#000000" stop-opacity=".22"/>' +
            '</linearGradient>' +
            '<linearGradient id="gbLip" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#2a3820"/><stop offset="50%" stop-color="#182112"/><stop offset="100%" stop-color="#0f160b"/>' +
            '</linearGradient>' +
            '<linearGradient id="gbShadowTop" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#050d07" stop-opacity=".82"/><stop offset="38%" stop-color="#050d07" stop-opacity=".34"/><stop offset="100%" stop-color="#050d07" stop-opacity="0"/>' +
            '</linearGradient>' +
            '<linearGradient id="gbShadowLeft" x1="0" y1="0" x2="1" y2="0">' +
            '<stop offset="0%" stop-color="#050d07" stop-opacity=".5"/><stop offset="100%" stop-color="#050d07" stop-opacity="0"/>' +
            '</linearGradient>' +
            '<linearGradient id="gbLightDir" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#ffffff" stop-opacity=".26"/><stop offset="46%" stop-color="#ffffff" stop-opacity="0"/><stop offset="100%" stop-color="#040c04" stop-opacity=".3"/>' +
            '</linearGradient>' +
            '<radialGradient id="gbSunWarm" cx="26%" cy="18%" r="58%">' +
            '<stop offset="0%" stop-color="#ffe9a8" stop-opacity=".55"/><stop offset="55%" stop-color="#ffd98a" stop-opacity=".14"/>' +
            '<stop offset="100%" stop-color="#ffd98a" stop-opacity="0"/>' +
            '</radialGradient>' +
            '<radialGradient id="gbVig" cx="50%" cy="46%" r="74%">' +
            '<stop offset="55%" stop-color="#000000" stop-opacity="0"/><stop offset="100%" stop-color="#000000" stop-opacity=".48"/>' +
            '</radialGradient>' +
            '<radialGradient id="gbOuterG" cx="46%" cy="40%" r="74%">' +
            '<stop offset="0%" stop-color="#4a6534"/><stop offset="100%" stop-color="#212c19"/>' +
            '</radialGradient>' +
            '<filter id="gbGrain" x="0%" y="0%" width="100%" height="100%">' +
            '<feTurbulence type="fractalNoise" baseFrequency="0.3" numOctaves="3" seed="11" result="t"/>' +
            '<feColorMatrix in="t" type="saturate" values="0"/>' +
            '</filter>' +
            '<filter id="gbGrainFine" x="0%" y="0%" width="100%" height="100%">' +
            '<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="t"/>' +
            '<feColorMatrix in="t" type="saturate" values="0"/>' +
            '</filter>' +
            '<filter id="gbPatchD" x="0%" y="0%" width="100%" height="100%">' +
            '<feTurbulence type="fractalNoise" baseFrequency="0.011 0.018" numOctaves="5" seed="8" result="t"/>' +
            '<feColorMatrix in="t" type="luminanceToAlpha" result="a"/>' +
            '<feFlood flood-color="#2b4c1b" flood-opacity="1" result="c"/>' +
            '<feComposite in="c" in2="a" operator="in"/>' +
            '</filter>' +
            '<filter id="gbPatchL" x="0%" y="0%" width="100%" height="100%">' +
            '<feTurbulence type="fractalNoise" baseFrequency="0.014 0.022" numOctaves="4" seed="37" result="t"/>' +
            '<feColorMatrix in="t" type="luminanceToAlpha" result="a"/>' +
            '<feFlood flood-color="#d2ea96" flood-opacity="1" result="c"/>' +
            '<feComposite in="c" in2="a" operator="in"/>' +
            '</filter>' +
            '<filter id="gbPatchM" x="0%" y="0%" width="100%" height="100%">' +
            '<feTurbulence type="fractalNoise" baseFrequency="0.03 0.04" numOctaves="5" seed="61" result="t"/>' +
            '<feColorMatrix in="t" type="luminanceToAlpha" result="a"/>' +
            '<feFlood flood-color="#4e7a34" flood-opacity="1" result="c"/>' +
            '<feComposite in="c" in2="a" operator="in"/>' +
            '</filter>' +
            '<filter id="gbRough" x="-8%" y="-8%" width="116%" height="116%">' +
            '<feTurbulence type="fractalNoise" baseFrequency="0.02 0.035" numOctaves="5" seed="23" result="t"/>' +
            '<feDisplacementMap in="SourceGraphic" in2="t" scale="6" xChannelSelector="R" yChannelSelector="G"/>' +
            '</filter>' +
            '<filter id="gbBlur4" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>' +
            '<filter id="gbBlur10" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="10"/></filter>' +
            '<filter id="gbBlur14" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="14"/></filter>' +
            '<filter id="gbBlur26" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="26"/></filter>' +
            '<clipPath id="gbRing" clipPathUnits="userSpaceOnUse"><path clip-rule="evenodd" d="M30 0 H870 A30 30 0 0 1 900 30 V870 A30 30 0 0 1 870 900 H30 A30 30 0 0 1 0 870 V30 A30 30 0 0 1 30 0 Z M100 90 H800 A10 10 0 0 1 810 100 V800 A10 10 0 0 1 800 810 H100 A10 10 0 0 1 90 800 V100 A10 10 0 0 1 100 90 Z"/></clipPath>' +
            '<clipPath id="gbFloor" clipPathUnits="userSpaceOnUse"><rect x="90" y="90" width="720" height="720" rx="9"/></clipPath>' +
            '</defs>' +
            // 场外
            '<rect x="0" y="0" width="900" height="900" fill="url(#gbOuterG)"/>' +
            '<rect x="0" y="0" width="900" height="900" filter="url(#gbGrain)" opacity=".2" style="mix-blend-mode:multiply"/>' +
            // 整体投影
            '<ellipse cx="452" cy="480" rx="420" ry="408" fill="#060d04" opacity=".6" filter="url(#gbBlur26)"/>' +
            // 石墙
            '<g clip-path="url(#gbRing)">' +
            '<rect x="0" y="0" width="900" height="900" fill="#4d5745"/>' +
            '<rect x="0" y="0" width="900" height="900" fill="url(#gbLightDir)"/>' +
            wallBricks +
            '<rect x="0" y="0" width="900" height="900" filter="url(#gbGrain)" opacity=".42" style="mix-blend-mode:overlay"/>' +
            '<rect x="0" y="0" width="900" height="900" filter="url(#gbPatchM)" opacity=".3"/>' +
            '<rect x="0" y="0" width="900" height="900" filter="url(#gbGrainFine)" opacity=".24" style="mix-blend-mode:overlay"/>' +
            '<rect x="0" y="0" width="900" height="900" fill="url(#gbLightDir)" opacity=".45" style="mix-blend-mode:overlay"/>' +
            '<rect x="0" y="0" width="900" height="900" fill="none" stroke="#0a1306" stroke-width="30" opacity=".5" filter="url(#gbBlur14)"/>' +
            '</g>' +
            // 场地
            '<g clip-path="url(#gbFloor)">' +
            '<rect x="90" y="90" width="720" height="720" fill="url(#gbGrassBase)"/>' +
            '<g filter="url(#gbBlur26)">' + mottle + '</g>' +
            '<rect x="90" y="90" width="720" height="720" filter="url(#gbPatchD)" opacity=".5"/>' +
            '<rect x="90" y="90" width="720" height="720" filter="url(#gbPatchL)" opacity=".26"/>' +
            '<rect x="90" y="90" width="720" height="720" filter="url(#gbPatchM)" opacity=".3"/>' +
            fiber +
            '<g filter="url(#gbBlur4)">' + swirl + '</g>' +
            '<rect x="90" y="90" width="720" height="720" filter="url(#gbGrain)" opacity=".22" style="mix-blend-mode:multiply"/>' +
            '<rect x="90" y="90" width="720" height="720" fill="url(#gbLightDir)" opacity=".32" style="mix-blend-mode:soft-light"/>' +
            '<rect x="90" y="90" width="720" height="720" fill="url(#gbSunWarm)" opacity=".28" style="mix-blend-mode:overlay"/>' +
            '<rect x="90" y="90" width="720" height="720" fill="none" stroke="#0a1506" stroke-width="120" opacity=".55" filter="url(#gbBlur26)"/>' +
            '<rect x="90" y="90" width="720" height="250" fill="url(#gbShadowTop)"/>' +
            '<rect x="90" y="90" width="150" height="720" fill="url(#gbShadowLeft)"/>' +
            '<rect x="83" y="83" width="734" height="734" fill="none" stroke="url(#gbLip)" stroke-width="20"/>' +
            '<rect x="90" y="90" width="720" height="720" fill="none" stroke="#b9c9a2" stroke-width="1.6" opacity=".22"/>' +
            '' +
            weeds +
            '</g>' +
            // 道具
            cliff + boulders + blossom(842, 736, 1.0) +
            '<rect x="0" y="0" width="900" height="900" fill="url(#gbVig)"/>' +
            '</svg>';

        // 场地火把光晕:铺在草地上(在石墙/棋盘之间),让场地不死板
        if (!deco.querySelector('.gb-ground-glow')) {
            const glow = document.createElement('div');
            glow.className = 'gb-ground-glow';
            deco.appendChild(glow);
        }
    }

    // 全产产:斜俯视远景(立于棋盘之后,不随棋盘倾斜):远城墙、石柱、旗幔、火盆
    function gbBuildArenaBack() {
        return;
    }

    // ---------- 背景图对齐 ----------
    // 背景图里中央草地的四角(图片像素坐标):左上、右上、右下、左下
    const GB_BG_QUAD = [[134, 120], [462, 118], [512, 332], [186, 336]];

    function gbEnsureSceneImg() {
        const layer = document.getElementById('gbSceneBg');
        if (!layer) return null;
        if (!layer.querySelector('.gb-scene-fill')) {
            const fill = document.createElement('div');
            fill.className = 'gb-scene-fill';
            fill.setAttribute('aria-hidden', 'true');
            layer.insertBefore(fill, layer.firstChild);
        }
        let img = layer.querySelector('.gb-scene-img');
        if (!img) {
            img = document.createElement('img');
            img.className = 'gb-scene-img';
            img.src = 'images/gb-arena-bg.png?v=2';   // 带版本参数:换图或首次上传后能绕开浏览器对旧 404 的缓存
            img.alt = '';
            img.draggable = false;
        }
        // 永远排在模糊底衬之后,保证清晰的那张在最上层
        layer.appendChild(img);
        return img;
    }

    // 棋盘投影后的四角(屏幕坐标),用四个角格子量
    function gbBoardQuadOnScreen() {
        if (typeof SIZE === 'undefined') return null;
        const pick = (r, c) => document.querySelector('#gameBoard .cell[data-row="' + r + '"][data-col="' + c + '"]');
        const last = SIZE - 1;
        const tl = pick(0, 0), tr = pick(0, last), bl = pick(last, 0), br = pick(last, last);
        if (!tl || !tr || !bl || !br) return null;
        const a = tl.getBoundingClientRect(), b = tr.getBoundingClientRect();
        const c = bl.getBoundingClientRect(), d = br.getBoundingClientRect();
        return [[a.left, a.top], [b.right, b.top], [d.right, d.bottom], [c.left, c.bottom]];
    }

    // 最小二乘仿射:图片坐标 -> 屏幕坐标
    function gbSolveAffine(src, dst) {
        let S = 0, Sx = 0, Sy = 0, Sxx = 0, Syy = 0, Sxy = 0;
        const U = [0, 0, 0], V = [0, 0, 0];
        for (let i = 0; i < src.length; i++) {
            const x = src[i][0], y = src[i][1], u = dst[i][0], v = dst[i][1];
            S++; Sx += x; Sy += y; Sxx += x * x; Syy += y * y; Sxy += x * y;
            U[0] += x * u; U[1] += y * u; U[2] += u;
            V[0] += x * v; V[1] += y * v; V[2] += v;
        }
        // 解 3x3 正规方程(两个输出共用左侧矩阵)
        const M = [[Sxx, Sxy, Sx], [Sxy, Syy, Sy], [Sx, Sy, S]];
        const solve = (rhs) => {
            const A = M.map((row, i) => row.concat([rhs[i]]));
            for (let i = 0; i < 3; i++) {
                let p = i;
                for (let k = i + 1; k < 3; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k;
                const t = A[i]; A[i] = A[p]; A[p] = t;
                const d = A[i][i] || 1e-6;
                for (let k = i + 1; k < 3; k++) {
                    const f = A[k][i] / d;
                    for (let j = i; j < 4; j++) A[k][j] -= f * A[i][j];
                }
            }
            const out = [0, 0, 0];
            for (let i = 2; i >= 0; i--) {
                let s = A[i][3];
                for (let j = i + 1; j < 3; j++) s -= A[i][j] * out[j];
                out[i] = s / (A[i][i] || 1e-6);
            }
            return out;
        };
        // x' = a*x + c*y + e ; y' = b*x + d*y + f
        const cu = solve(U), cv = solve(V);
        return { a: cu[0], c: cu[1], e: cu[2], b: cv[0], d: cv[1], f: cv[2] };
    }

    // 图片里草地矩形的左右上下边界(图片像素坐标)
    const GB_BG_RECT = { x0: 138, y0: 112, x1: 466, y1: 317 };

    // 把背景图平铺放大:草地矩形 -> 棋盘的屏幕矩形(只缩放+平移,不斜切)
    function gbFitSceneBg() {
        if (!document.body.classList.contains('gb-scene-on')) return;
        // 现在的做法是"图片定尺寸、棋盘跟着草地走",统一交给 gbSceneLayout
        try { if (gbSceneLayout()) return; } catch (e) {}
        const img = gbEnsureSceneImg();
        if (!img) return;
        const apply = () => {
            const board = document.getElementById('gameBoard');
            if (!board) return;
            const b = board.getBoundingClientRect();
            if (!b.width || !b.height) return;
            const r = GB_BG_RECT;
            const sx = b.width / (r.x1 - r.x0);
            const sy = b.height / (r.y1 - r.y0);
            const tx = b.left - r.x0 * sx;
            const ty = b.top - r.y0 * sy;
            img.style.transform = 'matrix(' + [sx, 0, 0, sy, tx, ty].map(v => v.toFixed(4)).join(',') + ')';
            GB._bgRect = { left: b.left, top: b.top, width: b.width, height: b.height, sx: sx, sy: sy, tx: tx, ty: ty };
            GB._bgFitted = true;
            // 棋子尺寸跟着格子走:按格子的“短边”来定,保证一个棋子刚好占一格,不会横竖都外扩
            try {
                const cell = document.querySelector('#gameBoard .cell');
                if (cell) {
                    const cr = cell.getBoundingClientRect();
                    const side = Math.min(cr.width, cr.height);
                    if (side > 4) {
                        const k = Math.max(1.0, Math.min(3.2, side * 0.92 / 20));
                        document.body.style.setProperty('--gb-ux', k.toFixed(2));
                        document.body.style.setProperty('--gb-uy', k.toFixed(2));
                    }
                }
            } catch (e) {}
            if (typeof gbLayoutBenchOnScene === 'function') { try { gbLayoutBenchOnScene(); } catch (e) {} }
        };
        if (img.complete && img.naturalWidth) apply();
        else img.addEventListener('load', apply, { once: true });
    }

    // 图片里棋盘下沿那 9 块石阶(图片像素坐标),用来当上阵台
    const GB_BENCH_IMG = { x0: 103, y0: 321, x1: 483, y1: 351 };

    // 把上阵台搬到石阶上:整条石阶带 -> 屏幕矩形,里面再切成 9 格
    function gbLayoutBenchOnScene() {
        if (!document.body.classList.contains('gb-scene-on')) return;
        const r = GB._bgRect;
        const box = $('gbBench');
        if (!r || !box) return;
        let wrap = document.getElementById('gbBenchScene');
        if (!wrap) {
            wrap = document.createElement('div');
            wrap.id = 'gbBenchScene';
            document.body.appendChild(wrap);
        }
        GB._benchHome = GB._benchHome || box.parentElement;
        if (box.parentElement !== wrap) wrap.appendChild(box);
        let L = GB_BENCH_IMG.x0 * r.sx + r.tx;
        let W = (GB_BENCH_IMG.x1 - GB_BENCH_IMG.x0) * r.sx;
        // 窄屏时整条石阶会超出屏幕,收进可视区(小屏本来就看不清石块)
        const pad = 4;
        if (L < pad) { W += L - pad; L = pad; }
        if (L + W > window.innerWidth - pad) W = Math.max(120, window.innerWidth - pad - L);
        wrap.style.left = L.toFixed(1) + 'px';
        wrap.style.top = (GB_BENCH_IMG.y0 * r.sy + r.ty).toFixed(1) + 'px';
        wrap.style.width = W.toFixed(1) + 'px';
        wrap.style.height = ((GB_BENCH_IMG.y1 - GB_BENCH_IMG.y0) * r.sy).toFixed(1) + 'px';
    }

    // 退出全产产时把上阵台放回面板
    function gbRestoreBenchHome() {
        const box = $('gbBench');
        const wrap = document.getElementById('gbBenchScene');
        if (box && GB._benchHome && box.parentElement !== GB._benchHome) GB._benchHome.appendChild(box);
        if (wrap) wrap.remove();
        if (box) { box.style.left = ''; box.style.top = ''; box.style.width = ''; box.style.height = ''; }
    }

    function gbClearBoard() {
        gameState.units.forEach(u => {
            const el = document.querySelector('.unit[data-unit-id="' + u.id + '"]');
            if (el) el.remove();
        });
        gameState.units = [];
        gameState.attackedUnits.clear();
        gameState.moveUsed = {};
        document.querySelectorAll('#gameBoard .gb-placeable, #gameBoard .gb-hero-move').forEach(e => {
            e.classList.remove('gb-placeable', 'gb-hero-move');
        });
    }

    // 全产产格子比普通模式大(720/15=48px):把全局格子尺寸同步成实际值,
    // 否则所有按 cellW/cellH 算坐标的特效(子弹/乱舞/火柱/践踏)都会偏到左上角
    function gbSyncCellMetrics() {
        try {
            const c0 = gameState.board && gameState.board[0] && gameState.board[0][0];
            if (!c0) return;
            const w = c0.offsetWidth, h = c0.offsetHeight;
            if (w > 0 && h > 0) { cellW = w; cellH = h; }
            // 格子尺寸变了,血条宽度缓存跟着失效(不然分格线宽度会算旧值)
            if (typeof gbHpBarWidthReset === 'function') gbHpBarWidthReset();
        } catch (e) {}
    }

    // 一回合结束:清掉所有战斗残留特效(火焰/冰场/嘲讽法阵/神罗/炸弹/弹道等)
    function gbClearBattleFx() {
        // 区域类数据:全产产没有回合推进,不手动清就会永久留在棋盘上
        ['fireZones', 'sasukeFlames', 'smokeZones', 'beeSmokes', 'windZones', 'iceFields',
            'erinRings', 'missileMarks', 'craters', 'shells', 'flags', 'knightZones',
            'rageZones', 'spikeNets', 'skeletonBombs', 'graveyard', 'nitroZones'].forEach(k => {
        });
        // 空军吹飞:还在天上的单位直接作废,别让定时器把单位塞进下一场
        try { if (typeof gbBlowAwayCleanup === 'function') gbBlowAwayCleanup(); } catch (e) {}
        // 雷电蛙:残留的黄色光球与三角电场一起清掉
        try { document.querySelectorAll('#gameBoard .gb-frog-orb, #gameBoard .gb-frog-zone polygon, #gameBoard .gb-frog-zone polyline').forEach(e => e.remove()); } catch (e) {}
        (function () {
                try { if (Array.isArray(gameState[k])) gameState[k] = []; } catch (e) {}
            });
        try { gameState.goblinSquads = {}; } catch (e) {}
        // 实时持续伤害:火焰区 + 燃烧/中毒/凋零状态
        try { gbClearFlames(); } catch (e) {}
        try {
            gameState.units.forEach(u => {
                if (!u) return;
                u._gbDots = null;
                u._gbFlameNext = 0;
                u._gbWasInFlame = false;
                u._gbBurnUntil = 0;
            });
        } catch (e) {}
        try { gameState.kiwiStaffs = []; } catch (e) {}
        try { document.querySelectorAll('.gb-kiwi-staff').forEach(e => e.remove()); } catch (e) {}
        try { document.querySelectorAll('.gb-gold-orb, .gb-gold-burst').forEach(e => e.remove()); } catch (e) {}
        // 地狱塔:收掉残留光束与连接状态
        try {
            document.querySelectorAll('.gb-inferno-laser, .inferno-laser').forEach(e => e.remove());
            gameState.units.forEach(u => {
                if (!u) return;
                u._gbBeamEl = null;
                u._gbInfTarget = null;
                u._gbInfStart = 0;
                u._gbInfNext = 0;
                u._gbInfT = 0;
            });
        } catch (e) {}
        // 掘地矿工:收掉钻地状态与残留特效
        try {
            gameState.units.forEach(u => {
                if (!u) return;
                if (u._gbDigging) { u._gbDigging = false; u.ghost = false; }
            });
            document.querySelectorAll('.unit.gb-burrowed').forEach(el => el.classList.remove('gb-burrowed'));
            document.querySelectorAll('.gb-miner-puff, .miner-tunnel').forEach(el => el.remove());
            // 幻境:清掉隐身与残留漩涡
            gameState.units.forEach(u => { if (u) { u._gbInIllusion = false; } });
            document.querySelectorAll('.unit.gb-illusion-gone').forEach(el => el.classList.remove('gb-illusion-gone'));
            document.querySelectorAll('.gb-illusion-swirl').forEach(el => el.remove());
        } catch (e) {}
        // 引信按战斗 id 判定:旧炸弹/旧计时器一律作废
        gameState._gbBattleId = (gameState._gbBattleId || 0) + 1;
        // 地爆天星:令牌作废 + 清掉黑球与被打散到棋盘层的单位图标(残影)
        try { gameState._chibakuToken = (gameState._chibakuToken || 0) + 1; } catch (e) {}
        try { gameState._chibakuAnimating = false; } catch (e) {}
        try {
            const _bd = document.getElementById('gameBoard');
            if (_bd) {
                Array.prototype.slice.call(_bd.children).forEach(el => {
                    if (el.classList && el.classList.contains('unit')) el.remove();
                });
            }
        } catch (e) {}
        // 佩恩天道神罗:把领域引用一起清掉,否则下次移动还会把它画回来
        try { if (typeof removeShinraField === 'function') removeShinraField(); } catch (e) {}
        // 宇智波佐助/解斑须佐:收招(去紫光、还护甲、清须佐格子)
        try {
            gameState.units.forEach(u => {
                if (!u) return;
                if (u.sasuke && u._sasukeSusanoo && typeof sasukeEndSusanoo === 'function') { try { sasukeEndSusanoo(u); } catch (e) {} }
                if (u.madaraSolve && u._susanooActive) { u._susanooActive = false; try { renderSusanooVisual(u); } catch (e) {} }
            });
        } catch (e) {}
        const kill = [
            '.chibaku-ball', '.shinra-cover', '.black-rod',
            '.fire-zone', '.black-flame', '.sasuke-humanoid', '.sasuke-arrow-wrap', '.sasuke-arrow',
            '.sasuke-boom', '.erin-ring', '.erin-bullet', '.erin-counter',
            '.missile-fx', '.missile-boom', '.missile-smoke', '.missile-hit',
            '.wind-cover', '.ice-field', '.shinra-field', '.shinra-ring', '.shinra-core', '.shinra-particle',
            '.smoke-cover', '.storm-crack-wrap', '.storm-domain', '.storm-bolt', '.tree-effect',
            '.mirror-clone', '.mirror-shard', '.mirror-shard-fly',
            '.sk-bomb', '.sk-boom', '.flame-jet', '.fj-p',
            '.bullet', '.bullet-bomb', '.bullet-tesla', '.gb-bomb-burst', '.gb-raven-dive', '.gb-raven-slash',
            '.gb-cannon-shell', '.gb-cannon-burst', '.kiwi-staff', '.kiwi-staff-live', '.kiwi-hit',
            '.gb-gold-orb', '.gb-gold-burst',
            '.crit-text', '.hero-deploy-text', '.musou-text', '.goblin-flag'
        ];
        kill.forEach(sel => {
            try { document.querySelectorAll(sel).forEach(el => el.remove()); } catch (e) {}
        });
        try {
            document.querySelectorAll('#gameBoard .knight-zone, #gameBoard .susanoo-cell, #gameBoard .spike-net-cell, #gameBoard .shell-mark, #gameBoard .rage-zone, #gameBoard .attackable, #gameBoard .selected-cell').forEach(el => {
                el.classList.remove('knight-zone', 'susanoo-cell', 'spike-net-cell', 'shell-mark', 'rage-zone', 'attackable', 'selected-cell');
            });
        } catch (e) {}
        // 单位身上的持续状态一并复位
        try {
            gameState.units.forEach(u => {
                if (!u) return;
                u._gbFrozenUntil = 0;
                u._gbTauntUntil = 0;
                u._tauntActive = false;
                // 黑棒 / 树缠 / 定身:倒计时不复位会黁到下一场
                u._gbBlackRodUntil = 0;
                u._gbTreeBindUntil = 0;
                u._gbStunUntil = 0;
                u._gbBlindUntil = 0;
                u._gbSleepUntil = 0;
                u._gbKnockUntil = 0;
                u._blindedTurns = 0;
                u._asleep = false;
                if (u.frozen) { u.frozen = false; try { updateFrozenVisual(u); } catch (e) {} }
            });
        } catch (e) {}
    }

    // ---------- 开局 ----------
    function startGbGame(mode) {
        GB.mode = mode || 'pve';
        GB.active = true;
        GB.phase = 'prep';
        GB.round = 1;
        GB.gold = 10;
        GB.level = 1;        // 经验等级:每买一次 +1,商店出己方单位概率 +5%
        GB.aiGold = 10;      // 单挑 AI 的金币(每回合同样吃利息)
        GB.hp = gbHeroMaxHp();
        GB.aiHp = gbHeroMaxHp();
        GB.copies = {};
        GB.used = {};
        GB.shop = [];
        GB.layout = [];        // 上一场开战前的我方站位
        GB.deployPos = {};     // 每张卡最近一次上场的位置(拆分型卡还原用)
        GB.heroPos = null;     // 上一场开战前的英雄位置
        GB.selectedKey = null;
        GB.heroSelected = false;
        GB.hexes = [];
        GB.hexOffered = {};
        GB.hexSeen = {};   // 本局已经出现过的海克斯(避免重复刷到同一张)
        GB.itemBag = [];
        GB.itemMap = {};
        GB.bcMap = {};         // 战吼永久加成(按上阵台 key 记住,拖下来再上去不丢也不叠加)
        GB._pendingGold = 0;
        GB._hexOpen = false;
        GB._carOpen = false;
        try { gbPickTimerStop('hex'); gbPickTimerStop('car'); } catch (e) {}
        GB.phaseEndsAt = 0;
        GB._timerPausedAt = 0;
        try { gameState._gbDeployDone = {}; } catch (e) {}   // 战吼去重(拖上拖下不再重复加成)
        GB.hexSpeedMul = 1;
        GB.heroCard = (typeof gameState !== 'undefined' && gameState.heroCard) ? gameState.heroCard : (heroPool()[0] || null);
        GB.aiHeroCard = pickRandom(heroPool());
        // 单挑 AI 的持久阵容与装备池:开局先给一套基础阵容,之后每回合自己买
        GB.aiArmy = [];
        GB.aiItemBag = [];
        try { gbAiBuyCopies(GB.aiArmy, 1, Math.min(MAX_BOARD, 3)); } catch (e) {}

        gameState.gbMode = true;
        document.body.classList.add('gb-scene-on');
        gameState._gbHpMult = GB_HP_MULT;
        gbInitTrash();
        gameState.aiMode = false;
        gameState.trainingMode = false;
        gameState.maxEnergy = 20;
        gameState.redMaxEnergy = 20;
        gameState.blueMaxEnergy = 20;
        if (typeof startGame === 'function') startGame();
        gameState.gbMode = true;
        try { stopTimer(); } catch (e) {}
        gbClearBoard();
        gbInitBoard();
        gbSyncCellMetrics();

        const gs = $('gameScreen');
        if (gs) gs.classList.add('gb-mode');
        try { gbBuildChessDeco(); } catch (e) {}
        try { gbBuildArenaDeco(); } catch (e) {}
        try { gbBuildArenaBack(); } catch (e) {}
        try { gbEnsureAmbient(); } catch (e) {}
        const modeScreen = $('gbModeScreen');
        if (modeScreen) modeScreen.classList.add('hidden');
        const panel = $('gbPanel');
        if (panel) panel.classList.remove('hidden');

        try { gbRefreshHexState(); } catch (e) {}
        try { gbBuildHexUI(); } catch (e) {}
        try {
            if (gbIs8p()) { gbInit8Players(); gbBuildPlayersUI(); gbPairRound(); if (GB.opponent) { const o = gbPlayerById(GB.opponent); if (o) GB.aiHp = o.hp; } }
            else { GB.players = []; GB.opponent = null; }
        } catch (e) {}
        try { gbInitItemDrag(); } catch (e) {}
        try {
            if (gbIs8p()) {
                (GB.players || []).forEach(p => {
                    if (p.human) return;
                    p.items = p.items || [];
                    p.items.push(...gbRandomBaseList(2));
                    gbAiAutoEquip(p);
                });
            }
            gbGrantStartItems();
        } catch (e) {}
        gbNewShop();
        gbSpawnHeroes();
        gbRender();
        gbBindBoard();
        setTimeout(gbFit, 60);
        if (gbTimedMode()) gbTimerSet(GB_PREP_MS);
        else { GB.phaseEndsAt = 0; GB._timerPausedAt = 0; GB._timerPausedLeft = null; }
        gbTimerStart();
        gbRenderTimer();
    }

    // ---------- 商店 ----------
    // 全产产专用费用:原 1~25 按开方曲线压缩到 1~6,不改动卡牌本体(普通模式不受影响)
    // 全产产个别卡加价(只在铲铲里生效,普通模式费用不变)
    // 全产产专属费用微调(只影响铲铲,普通模式仍用卡面 cost)
    // asala_soldier:2 → 1 费;风暴龙王:6 → 7 费
    const GB_COST_BONUS = { spec_squad: 1, madara: 1, pain_tendo: 1, storm_dragon: 1, asala_soldier: -1 };
    // 老卡:卡面写的是「普通模式费用」,铲铲里要按公式换算;
    // 新卡(铲铲专属 gbOnly):卡面写的直接就是铲铲费用,不再换算。
    // 个别老卡想单独钉死费用时,往 GB_COST_FIX 里加一条即可(优先于一切)。
    const GB_COST_FIX = {};
    function gbCostOf(card) {
        const id = (card && card.id) || '';
        const _fix = GB_COST_FIX[id];
        if (typeof _fix === 'number') return _fix;
        // 铲铲专属新卡:卡面 cost 就是铲铲费用
        if (card && card.gbOnly) return Math.max(1, card.cost || 1);
        const c = Math.max(1, (card && card.cost) || 1);
        const raw = 1 + 6 * Math.sqrt((c - 1) / 24);
        const base = Math.max(1, Math.min(6, Math.round(raw)));
        return base + (GB_COST_BONUS[id] || 0);
    }

    // 全产产卡池黑名单:这些卡在铲铲里没有实际作用(靠大本营/烟雾/亡语/召唤物),直接踢出卡池
    const GB_BANNED = new Set([
        'reynolds', 'reynolds_jackson',            // 两个雷诺:BUFF 体系依赖普通模式回合
        'yogg', 'yogg_saron', 'yogg_fate',         // 三个尤格-萨隆:随机法术/亡语
        'ice_sprite', 'lightning_sprite', 'heal_fairy', 'clover', // 一次性自爆兵
        'grand_wizard',                            // 重生大巫师:重生机制
        'little_seed',                             // 小种子:种树召唤
        'energy_collector',                        // 能量收集器:产能量
        'madara_solve',                            // 解斑:大量指向性选点技能
        'crog',                                    // 克罗格:环形山召唤
        'cop_car',                                 // 条子:依赖普通模式巡逻/追捕
        'chaos_tentacle',                          // 混乱触须:依赖普通模式触须机制
        'patroller',                               // 巡视者:依赖普通模式咬人机制
        'skull_army',                              // 觉醒骷髅海:15 人军团,全产产里强度失控
        'guff',                                    // 古夫:全产产里不要
        'glacier_shroom',                          // 冰川菇:用户要求从铲铲卡池移除
        'doom_shroom'                              // 毁灭菇:用户要求从铲铲卡池移除
    ]);

    // 已经三星的卡:从卡池里移除。注意是「每人自己的池子」——
    // 玩家 3 星只影响玩家商店,AI 3 星只影响那个 AI 自己的买卡
    function gbCardMaxed(id) {
        try {
            const c = GB.copies && GB.copies[id];
            return !!(c && (c[3] || 0) > 0);
        } catch (e) { return false; }
    }
    // 玩家已 3 星的卡
    function gbPlayerMaxedSet() {
        const set = new Set();
        try {
            Object.keys(GB.copies || {}).forEach(id => { if ((GB.copies[id][3] || 0) > 0) set.add(id); });
        } catch (e) {}
        return set;
    }
    // 某个 AI 阵容里已 3 星的卡(只算它自己)
    function gbArmyMaxedSet(army) {
        const set = new Set();
        (army || []).forEach(a => { if (a && (a.star | 0) >= 3) set.add(a.cardId); });
        return set;
    }
    function gbBasePoolCards() {
        return (typeof cardLibrary !== 'undefined' ? cardLibrary : []).filter(c =>
            !c.spell && !c.heroUnit && !c.trainingOnly && (c.hp || 0) >= 1 && !GB_BANNED.has(c.id)
        );
    }

    // 全产产统一卡池(maxedSet 默认是玩家自己的三星名单)
    function gbPoolCards(maxedSet) {
        const set = maxedSet || gbPlayerMaxedSet();
        return gbBasePoolCards().filter(c => !set.has(c.id));
    }

    // 当前商店里还没卖掉的同名卡一并下架(刚升到 3 星时)
    function gbDropFromShop(id) {
        if (!id) return;
        (GB.shop || []).forEach(s => {
            if (s && !s.sold && s.card && s.card.id === id) s.sold = true;
        });
    }

    // ---- 经验等级:花钱买等级,等级越高商店越容易刷出「场上 + 上阵台」已有的卡 ----
    const GB_LEVEL_COST = 4;
    const GB_LEVEL_BONUS = 0.03;
    function gbLevelBonus() { return Math.min(1, GB_LEVEL_BONUS * Math.max(0, (GB.level || 1) - 1)); }
    // 我方已有的卡:场上单位 + 上阵台/背包里的卡
    function gbOwnedCardIds() {
        const ids = Object.create(null);
        (gameState.units || []).forEach(u => {
            if (!u || u._removing || u._gb049Convert) return;
            if (u.team !== 'red' || u._gbHero || !u.cardId) return;
            ids[u.cardId] = 1;
        });
        Object.keys(GB.copies || {}).forEach(id => {
            const c = GB.copies[id];
            if (c && ((c[1] || 0) + (c[2] || 0) + (c[3] || 0)) > 0) ids[id] = 1;
        });
        return ids;
    }
    function gbShopPickOne(pool) {
        const bonus = gbLevelBonus();
        if (bonus > 0 && Math.random() < bonus) {
            try {
                const ids = gbOwnedCardIds();
                const mine = pool.filter(c => ids[c.id]);
                if (mine.length) return pickRandom(mine);
            } catch (e) {}
        }
        return pickRandom(pool);
    }
    // 买经验:4 金币升 1 级
    function gbBuyLevel() {
        if (GB._hexOpen) { toast('先选一个海克斯'); return; }
        if (GB._carOpen) { toast('先完成选秀'); return; }
        if (GB.phase !== 'prep') return;
        if (GB.gold < GB_LEVEL_COST) { toast('金币不足'); return; }
        GB.gold -= GB_LEVEL_COST;
        GB.level = (GB.level || 1) + 1;
        const pct = Math.round(gbLevelBonus() * 100);
        toast('等级 ' + GB.level + ' · 刷出己方单位的概率 +' + pct + '%');
        try { if (typeof playSfx === 'function') playSfx('card_click'); } catch (e) {}
        gbRender();
    }
    window.gbBuyLevel = gbBuyLevel;
    window.gbLevelBonus = gbLevelBonus;
    // keepLocked=true:被锁住的格子保留原卡(每回合自动刷新 / 手动刷新都走这个)
    function gbNewShop(keepLocked) {
        let pool = gbPoolCards();
        // 极端情况(几乎所有卡都三星了):池子空了就退回“未三星过滤”的池,避免刷出空卡
        if (!pool.length) pool = gbBasePoolCards();
        const old = Array.isArray(GB.shop) ? GB.shop : [];
        const next = [];
        for (let i = 0; i < 5; i++) {
            const prev = old[i];
            if (keepLocked && prev && prev.locked && !prev.sold && prev.card) {
                next.push(prev);      // 锁住的牌原样留着,不会被刷走
                continue;
            }
            const card = gbShopPickOne(pool);
            if (!card) break;
            next.push({ card: card, sold: false, locked: false });
        }
        GB.shop = next;
    }

    // 点右上角锁:锁住 / 解锁(锁住的牌刷新时保留)
    function gbToggleShopLock(idx) {
        const item = GB.shop && GB.shop[idx];
        if (!item || item.sold) return;
        item.locked = !item.locked;
        try { if (typeof playSfx === 'function') playSfx('card_click'); } catch (e) {}
        gbRenderShop();
    }

    function gbRefreshShop() {
        if (GB._hexOpen) { toast('先选一个海克斯'); return; }
        if (GB._carOpen) { toast('先完成选秀'); return; }
        if (GB.phase !== 'prep') return;
        if (GB.gold < 1) { toast('金币不足'); return; }
        GB.gold -= 1;
        gbNewShop(true);
        gbRender();
    }

    function gbAddCopies(id, n) {
        const c = GB.copies[id] || (GB.copies[id] = { 1: 0, 2: 0, 3: 0 });
        const _s3 = c[3] || 0;
        c[1] += n;
        while (c[1] >= 3 && c[3] < 1) { c[1] -= 3; c[2] += 1; }
        while (c[2] >= 3) { c[2] -= 3; c[3] += 1; }
        // 铸星者:合出 3 星额外给 1 件随机合成装备
        if (gbHasHex('starsmith') && (c[3] || 0) > _s3) { try { gbGrantCombinedItem(); } catch (e) {} }
        // 三合一可能吃掉已经上场的低星单位(复制体/复制体大军等不走购卡流程的加卡入口),
        // 这里统一对账,否则棋盘上会留下一个「白嫖」的一星单位
        try { gbReconcileDeployed(); } catch (e) {}
    }

    function gbBuy(idx) {
        if (GB._hexOpen) { toast('先选一个海克斯'); return; }
        if (GB.phase !== 'prep') return;
        const item = GB.shop[idx];
        if (!item || item.sold) return;
        const cost = gbCostOf(item.card);
        if (GB.gold < cost) { toast('金币不足'); return; }
        // 上阵台固定 9 格:满了就不能再买(三合一合并的情况除外)
        const cur = GB.copies[item.card.id] || { 1: 0, 2: 0, 3: 0 };
        // 两张就能合成(1★→2★ / 2★→3★)时,就算上阵台满了也允许买
        const willMerge = (cur[1] || 0) >= 2 || (cur[2] || 0) >= 2;
        const _cap = gbMaxBench();
        if (!willMerge && gbBenchEntries().filter(e => !GB.used[e.key]).length >= _cap) { toast('上阵台已满 (' + _cap + '/' + _cap + ')'); return; }
        GB.gold -= cost;
        item.sold = true;
        item.locked = false;   // 买掉以后锁自动解除
        const _before2 = (GB.copies[item.card.id] && GB.copies[item.card.id][2]) || 0;
        gbAddCopies(item.card.id, 1);
        // 刚好升到 3 星:同名卡立即从商店下架,以后也不再出现
        if (gbCardMaxed(item.card.id)) {
            try { gbDropFromShop(item.card.id); } catch (e) {}
            toast('★ 3 星达成:' + (item.card.name || '') + ',该卡不再出现');
        }
        if (gbHasHex('triple')) {
            const _after2 = (GB.copies[item.card.id] && GB.copies[item.card.id][2]) || 0;
            if (_after2 > _before2) GB.gold += 3 * (_after2 - _before2);
        }
        try { gbReconcileDeployed(); } catch (e) {}
        if (typeof playSfx === 'function') { try { playSfx('card_click'); } catch (e) {} }
        gbRender();
    }

    const MAX_BENCH = 9;

    function gbBenchEntries() {
        const list = [];
        Object.keys(GB.copies).forEach(id => {
            const c = GB.copies[id];
            const card = cardLibrary.find(x => x.id === id);
            if (!card) return;
            [3, 2, 1].forEach(star => {
                const n = c[star] || 0;
                for (let i = 0; i < n; i++) list.push({ key: id + '#' + star + '#' + i, id, star, card });
            });
        });
        return list;
    }

    // ---------- 布阵 ----------
    function gbPlaceCount() {
        return Object.keys(GB.used).filter(k => GB.used[k]).length;
    }

    function gbBindBoard() {
        const board = $('gameBoard');
        if (!board || board._gbBound) return;
        board._gbBound = true;
        board.addEventListener('click', gbOnBoardClick, true);
    }

    function gbOnBoardClick(ev) {
        if (Date.now() - (GB._dragEndAt || 0) < 220) return;
        const cell = ev.target.closest ? ev.target.closest('.cell') : null;
        if (!cell) return;
        if (!GB.active) return;
        ev.stopPropagation();
        ev.preventDefault();
        if (GB.phase !== 'prep') { toast('战斗阶段无法调整阵型'); return; }
        const r = parseInt(cell.dataset.row, 10);
        const c = parseInt(cell.dataset.col, 10);
        const here = gameState.units.filter(u => u.row === r && u.col === c && !u._removing && u.currentHp > 0);
        const hero = here.find(u => u._gbHero && u.team === 'red');

        // 1) 有选中的备战单位 → 放置
        if (GB.selectedKey) {
            if (r < ZONE.red[0]) { toast('只能放在己方半场'); return; }
            if (here.length) { toast('这格已被占用'); return; }
            if (gbPlaceCount() >= MAX_BOARD) { toast('场上最多 ' + MAX_BOARD + ' 个单位'); return; }
            gbPlaceUnit(GB.selectedKey, r, c, 'red');
            GB.used[GB.selectedKey] = true;
            GB.selectedKey = null;
            gbClearHighlight();
            gbRender();
            return;
        }
        // 2) 点英雄 → 选中,等点空格移动
        if (hero) {
            GB.heroSelected = true;
            gbHighlightHeroMoves();
            toast('已选中英雄,点击空格移动');
            return;
        }
        // 3) 已选中英雄 → 移动到空格(距离无限)
        if (GB.heroSelected) {
            if (here.length) { toast('这格被占用'); return; }
            gbMoveHero(r, c);
            GB.heroSelected = false;
            gbClearHighlight();
            return;
        }
    }

    function gbPickBench(key) {
        if (GB._hexOpen) return;
        if (Date.now() - (GB._dragEndAt || 0) < 250) return;   // 刚拖拽完,忽略这次点击
        if (GB.phase !== 'prep') { toast('战斗阶段无法调整布阵'); return; }
        if (GB.used[key]) { toast('该单位已在场上'); return; }
        GB.selectedKey = key;
        GB.heroSelected = false;
        gbHighlightZone();
        gbRenderBench();
    }

    function gbHighlightZone() {
        gbClearHighlight();
        for (let r = ZONE.red[0]; r < SIZE; r++) {
            for (let c = 0; c < SIZE; c++) {
                const cell = gameState.board[r] && gameState.board[r][c];
                if (!cell) continue;
                if (gameState.units.some(u => u.row === r && u.col === c)) continue;
                cell.classList.add('gb-placeable');
            }
        }
    }

    function gbHighlightHeroMoves() {
        gbClearHighlight();
        for (let r = 0; r < SIZE; r++) {
            for (let c = 0; c < SIZE; c++) {
                const cell = gameState.board[r] && gameState.board[r][c];
                if (!cell) continue;
                if (gameState.units.some(u => u.row === r && u.col === c)) continue;
                cell.classList.add('gb-hero-move');
            }
        }
    }

    function gbClearHighlight() {
        document.querySelectorAll('#gameBoard .gb-placeable, #gameBoard .gb-hero-move').forEach(e => {
            e.classList.remove('gb-placeable', 'gb-hero-move');
        });
    }

    // 全产产专属:单位血量整体放大,让交手过程看得清(普通模式不受影响)
    const GB_HP_MULT = 4.4;   // 统一放大单位生命(不加攻击),让交手更耐打
    // 全产产里的「卡面攻击力」:少数单位的原卡 attack 是 0(靠固定伤害),铲铲里按攻击力走
    const GB_ATK_BASE = { eagle_artillery: 4, kiwi: 4, musketeer: 3, ice_shooter: 2, asala_soldier: 2 };
    // 全产产里直接指定「一星生命值」的卡(不再按 4.4 倍换算)
    const GB_HP_BASE = {
        small_shroom: 8, normal_person: 8,
        musketeer: 12, asala_soldier: 12, crazy_cannon: 12,
        blowdart_goblin: 12, little_snowflake: 12, ice_shooter: 12,
        heavy_knight: 22,
        blue_eagle_heli: 30,   // 蓝鹰直升机:一星 30 血
        thunder_frog: 16       // 雷电蛙:一星 16 血
    };
    // 卡包/卡详情也要用同一套数值
    window.gbHpBaseOf = function (id) { const o = GB_HP_BASE[id]; return (typeof o === 'number') ? o : null; };
    // 精英哥布林小队:全产产里每只 12 血(随星级放大),攻击保持 2
    window.gbSquadStats = function (unit) {
        const m = STAR_MULT[(unit && unit._gbStar) || 1] || 1;
        return { hp: Math.max(1, Math.round(12 * m)) };
    };
    // 卡面攻击力加成(在基准值上加,再由星级倍率放大)
    const GB_ATK_BONUS = { demulan: 1 };   // 德穆兰:铲铲里基础攻击 +1
    function gbAtkBase(card) {
        const id = (card && card.id) || '';
        const o = GB_ATK_BASE[id];
        const base = (typeof o === 'number') ? o : ((card && card.attack) || 0);
        return base + (GB_ATK_BONUS[id] || 0);
    }

    function gbScaledCard(card, star) {
        const m = STAR_MULT[star] || 1;
        const _hpBase = GB_HP_BASE[(card && card.id) || ''];
        return Object.assign({}, card, {
            attack: Math.round(gbAtkBase(card) * m * 10) / 10,
            hp: (typeof _hpBase === 'number')
                ? Math.max(1, Math.round(_hpBase * m))
                : Math.max(1, Math.round((card.hp || 1) * m * GB_HP_MULT)),
            armor: card.armor || 0
        });
    }

    // 重新布阵时先收掉这张卡上一次召唤出来的部队(亲卫队/战车/骷髅),
    // 否则中途拖下来再放上去会把亲卫队越召越多;回合切换时棋盘已清空,不会误删。
    function gbRemoveOwnedSummons(master) {
        if (!master || !master._gbKey) return;
        const key = master._gbKey;
        gameState.units.slice().forEach(u => {
            if (!u || u === master) return;
            if (u._gbOwnerKey !== key) return;
            try { gbDetachUnit(u); } catch (e) {}
        });
    }

    // 某些卡在全产产里有专属攻击间隔(约瑟夫/厂长/吹箭);所有创建路径统一走这里
    function gbApplyCardAtkInterval(u) {
        if (!u) return;
        if (u.joseph) u._gbAtkInterval = GB_JOSEPH_ATK_MS;
        if (u.cardId === 'factory_manager') u._gbAtkInterval = GB_FACTORY_ATK_MS;
        if (u.cardId === 'blowdart_goblin') u._gbAtkInterval = GB_BLOWDART_ATK_MS;
        if (u.char2c) u._gbAtkInterval = GB_CHAR2C_ATK_MS;
        if (u.cardId === 'blue_eagle_heli') u._gbAtkInterval = GB_HELI_ATK_MS;
    }

    // 全产产专属卡面微调:部分卡攻击距离 +1;星际军阀一星血量 9→11
    const GB_RANGE_BONUS = { musketeer: 1, asala_soldier: 1, blowdart_goblin: 1, warlord: 1, blue_eagle_heli: 1 };
    // 卡包/卡详情展示用:与单位创建时保持同一套数值
    window.gbCardTweaks = {
        rangeBonus: GB_RANGE_BONUS,
        hpBonus: function (cardId, star) {
            return (cardId === 'warlord' && (star || 1) === 1) ? 2 : 0;
        }
    };
    function gbApplyCardGbTweaks(u) {
        if (!u) return;
        const rb = GB_RANGE_BONUS[u.cardId];
        if (rb) u.attackRange = (u.attackRange || 1) + rb;
        if (u.cardId === 'warlord' && (u._gbStar || 1) === 1) {
            u.maxHp = (u.maxHp || 1) + 2;   // 一星 9 → 11
            u.currentHp = (u.currentHp || 1) + 2;
        }
        // 觉醒大皮卡:三星额外 +3 攻击
        if (u.cardId === 'big_pekka' && (u._gbStar || 1) >= 3) {
            u.attack = Math.round(((u.attack || 0) + 3) * 10) / 10;
        }
        // 蓝鹰直升机:全产产移速与马斑一致(卡面 6)
        if (u.cardId === 'blue_eagle_heli') u.moveRange = 6;
        // SCP-049:血量/攻击视为无限,不死之身(所有伤害/秒杀都打不动它)
        if (u.cardId === 'scp049') {
            u.attack = 9999;
            u.maxHp = 9999;
            u.currentHp = 9999;
            u.moveRange = 5;      // 与觉醒吹箭哥布林一致
            u.attackRange = 2;
            u.flying = false;
            u._gbImmortal = true;   // 必须在数值写好之后再开,否则 setter 会把降血挡回去
        }
        // 阿萨拉士兵:近战伤害 5 → 7,跟着星级一起放大
        if (u.cardId === 'asala_soldier' && typeof u.meleeAttack === 'number' && u.meleeAttack > 0) {
            const _m = STAR_MULT[u._gbStar || 1] || 1;
            u.meleeAttack = Math.max(1, Math.round(7 * _m));
        }
    }

    function gbPlaceUnit(key, r, c, team) {
        const entry = gbBenchEntries().find(e => e.key === key);
        if (!entry) return null;
        const unit = createUnitFromCard(gbScaledCard(entry.card, entry.star), team, r, c);
        unit._gbStar = entry.star;
        gbApplyCardAtkInterval(unit);
        gbApplyCardGbTweaks(unit);
        unit._gbKey = key;
        unit._gbCardId = entry.card.id;
        unit.team = team;
        // 三星美须藤:上场就装免伤 25%(不必等战斗循环)
        try { if (unit.beautyVine) gbVineStarDR(unit); } catch (e) {}
        // 重新布阵:先收掉旧的一次性召唤物,避免重复叠加
        try { gbRemoveOwnedSummons(unit); } catch (e) {}
        // 魂之挽歌:阵亡累计的全队攻击加成(跨回合保留)
        const _soul = (GB.soul && GB.soul[team]) || 0;
        if (_soul) unit.attack = Math.round(((unit.attack || 0) + _soul) * 10) / 10;
        if (team === 'red' && GB.itemMap && GB.itemMap[key]) unit._gbItems = GB.itemMap[key].slice();
        gameState.units.push(unit);
        if (team === 'red') { try { gbApplyHexStats(unit); } catch (e) {} }
        gbApplyBattlecryCarry(unit, key);
        renderUnit(unit);
        gbDeployExtras(unit);
        // 脑机特工 H1000:入场自带 H47 + H800(一组 3 个单位)。每回合还原时同样补齐,
        // 否则特工在战斗里阵亡后,下一回合只会剩本体一个人
        if (unit.cardId === 'cyber_agent' && (unit._agentTier || 1000) === 1000) {
            try {
                gameState.units.slice().forEach(x => {
                    if (!x || x === unit || !x.cyberAgent || x.team !== unit.team) return;
                    if ((x._agentTier || 0) === 1000) return;
                    try { removeUnit(x); } catch (e) {}
                });
                if (typeof spawnCyberAgents === 'function') spawnCyberAgents(unit);
            } catch (e) {}
        }
        // 记下这张卡的上场位置:特勤组/火枪手/哥布林这类「拆成多单位」的卡本体不会留在棋盘上,
        // 下一回合靠这个位置还原,否则会掉回上阵台
        if (team === 'red' && key) {
            GB.deployPos = GB.deployPos || {};
            GB.deployPos[key] = { row: r, col: c, star: entry.star };
        }
        return unit;
    }

    // 上场时的能量/登场特效/登场音效(普通模式部署会做,全产产也要)
    function gbDeployExtras(unit) {
        if (!unit) return;
        try { if (typeof grantStartEnergy === 'function') grantStartEnergy(unit); } catch (e) {}
        try { if (typeof runDeployEffects === 'function') runDeployEffects(unit); } catch (e) {}
        const map = {
            madara: 'madara_deploy', yogg: 'yogg_deploy', yogg_saron: 'yogg_saron_deploy',
            yogg_fate: 'yogg_fate_deploy', reynolds: 'reynolds_deploy', reynolds_jackson: 'reynolds_jackson_deploy',
            spec_squad: 'spec_squad_deploy', guff: 'guff_deploy', dirty_rat: 'dirty_rat_deploy',
            undead_giant: 'undead_giant_deploy', asala_soldier: 'asala_deploy', dragon_baby: 'dragon_baby_deploy',
            blowdart_goblin: 'blowdart_goblin_deploy', hog_rider: 'hog_rider_deploy', golem: 'golem_deploy',
            heal_fairy: 'heal_fairy_deploy', fisherman: 'fisherman_deploy', shangbole: 'shangbole_deploy'
        };
        const name = map[unit.cardId];
        if (!name) return;
        try {
            if (typeof sfxBoth === 'function') sfxBoth(name);
            else if (typeof playSfx === 'function') playSfx(name);
        } catch (e) {}
    }

    // ---------- 英雄 ----------
    function gbMakeHero(card, team, r, c) {
        const _hmax = gbHeroMaxHp();
        const u = createUnitFromCard(Object.assign({}, card, { attack: 0, hp: _hmax }), team, r, c);
        u._gbHero = true;
        u.heroUnit = true;
        u.hero = true;
        u.attack = 0;
        u.attackRange = 0;
        u.moveRange = SIZE;   // 手动移动,不限距离
        const immuneKeys = ['frozen', 'stunned', 'treeBound', '_knockedDown', '_asleep', '_blackRod',
            'burnTurns', 'burnDamage', 'poisonTurns', 'poisonLevel', 'poisonHits', 'witherTurns', '_blindedTurns'];
        immuneKeys.forEach(k => {
            Object.defineProperty(u, k, { get() { return false; }, set() {}, configurable: true });
        });
        if (typeof applyHeroHpShield === 'function') applyHeroHpShield(u);
        // 英雄只是「血量化身」:标记 ghost,让所有技能/亡语/范围伤害的索敌逻辑都跳过它
        // (疯狂大炮是唯一的例外,它直接读 gbHeroOf,不走索敌)
        u.ghost = true;
        // 英雄在铲铲里只是「血量化身」,不参战也不放技能:屏蔽能量条,避免一直显示满不了的能量
        ['madaraMaxEnergy', 'painMaxEnergy', 'hashiMaxEnergy', 'solveMaxEnergy', 'guyMaxEnergy', 'sasukeMaxEnergy'].forEach(k => { u[k] = 0; });
        gameState.units.push(u);
        renderUnit(u);
        gbDeployExtras(u);
        return u;
    }

    function gbSpawnHeroes() {
        // 第二回合起:英雄回到开战前的位置(而不是默认出生点)
        let rs = HERO_START.red;
        if (GB.heroPos && GB.round > 1) {
            const occ = gameState.units.some(u => u.row === GB.heroPos.r && u.col === GB.heroPos.c);
            if (!occ) rs = { r: GB.heroPos.r, c: GB.heroPos.c };
        }
        const bs = HERO_START.blue;
        if (GB.heroCard) {
            const h = gbMakeHero(GB.heroCard, 'red', rs.r, rs.c);
            if (typeof heroHpOverride === 'function') heroHpOverride(h, Math.max(1, GB.hp));
            else h.currentHp = Math.max(1, GB.hp);
            h.maxHp = gbHeroMaxHp();
        }
        if (GB.aiHeroCard) {
            const h = gbMakeHero(GB.aiHeroCard, 'blue', bs.r, bs.c);
            if (typeof heroHpOverride === 'function') heroHpOverride(h, Math.max(1, GB.aiHp));
            else h.currentHp = Math.max(1, GB.aiHp);
            h.maxHp = gbHeroMaxHp();
        }
    }

    function gbHeroOf(team) {
        return gameState.units.find(u => u._gbHero && u.team === team && !u._removing);
    }

    function gbMoveHero(r, c) {
        const hero = gbHeroOf('red');
        if (!hero) return;
        gameState.selectedUnit = hero;
        try { moveUnit(r, c); } catch (e) {}
        gameState.selectedUnit = null;
        gameState.moveUsed[hero.id] = 0;
        toast('英雄已移动');
    }

    // ---------- AI 布阵 ----------
    // ---------- 羁绊 ----------
    // 只按「上场的不同卡」计数(同名同卡重复只算 1),分档给拥有该羁绊的单位加成
    const GB_TRAITS = {
        ninja: {
            name: '忍者',
            icon: '忍',
            color: '#9b59b6',
            tiers: [2, 4, 6],
            desc: '攻击 +2/+4/+7,技能冷却 -1s/-2s/-3s,技能暴击率 +15%/+25%/+40%,4 档起技能暴击倍率 2.5,6 档技能穿甲 +1,6 档额外移速 +1',
            member: function (c) {
                if (!c) return false;
                return ['madara', 'hashirama', 'guy_death_gate', 'pain_tendo', 'sasuke_susanoo', 'black_zetsu'].indexOf(c.id) >= 0;
            },
            apply: function (u, tier) {
                const atk = tier >= 6 ? 7 : (tier >= 4 ? 4 : 2);
                const cut = tier >= 6 ? 3000 : (tier >= 4 ? 2000 : 1000);
                u.attack = Math.round(((u.attack || 0) + atk) * 10) / 10;
                u._gbCdCutMs = Math.max(u._gbCdCutMs || 0, cut);
                // 技能每段也吃加成(多段/多目标技能因此按 +1/+2/+3 给,避免爆炸)
                u._gbSkillDmgBonus = Math.max(u._gbSkillDmgBonus || 0, tier >= 6 ? 3 : (tier >= 4 ? 2 : 1));
                // 技能暴击:2/4/6 档 +15%/+25%/+40%;4 档起暴击倍率从 2 倍提到 2.5 倍
                u._gbSkillCrit = Math.max(u._gbSkillCrit || 0, tier >= 6 ? 0.40 : (tier >= 4 ? 0.25 : 0.15));
                u._gbSkillCritMult = Math.max(u._gbSkillCritMult || 2, tier >= 4 ? 2.5 : 2);
                // 6 档:技能穿甲 +1
                if (tier >= 6) u._gbSkillPen = Math.max(u._gbSkillPen || 0, 1);
                if (tier >= 6) u.moveRange = (u.moveRange || 1) + 1;
            }
        },
        airforce: {
            name: '空军',
            icon: '空',
            color: '#3498db',
            tiers: [2, 4, 6],
            desc: '移速 +1/+1/+2,攻击 +1/+2/+4,开局随机吹飞 1/2/3 个敌方单位:吹飞到空中 2 秒后落回原格(原格被占就落旁边空格),2/4/6 档吹飞伤害 3/10/15、落地伤害 4/10/20',
            // 名单固定(按 2026-11-25 的判定结果锁定),之后不再按「是否飞行」自动判定
            member: function (c) {
                if (!c) return false;
                return ['undead_giant', 'balloon', 'lightning_dragon', 'dragon_baby', 'kamikaze',
                    'blue_eagle_heli', 'wither', 'zeppelin'].indexOf(c.id) >= 0;
            },
            apply: function (u, tier) {
                const atk = tier >= 6 ? 4 : (tier >= 4 ? 2 : 1);
                const mv = tier >= 6 ? 2 : 1;
                u.attack = Math.round(((u.attack || 0) + atk) * 10) / 10;
                u.moveRange = (u.moveRange || 1) + mv;
            }
        },
        tank: {
            name: '重装',
            icon: '甲',
            color: '#7f8c8d',
            tiers: [2, 4, 6],
            desc: '护甲 +1/+2/+3,最大生命 +10%/+20%/+30%',
            // 名单固定(按 2026-11-25 的判定结果锁定),之后不再按护甲数值自动判定
            member: function (c) {
                if (!c) return false;
                return ['chiang', 'hitler', 'guardian', 'heavy_knight', 'gale', 'blue_eagle_heli',
                    'warden_gherros', 'cyber_agent', 'lvbu', 'deep_blue', 'beauty_vine',
                    'char2c', 'zeppelin'].indexOf(c.id) >= 0;
            },
            apply: function (u, tier) {
                const armor = tier >= 6 ? 3 : (tier >= 4 ? 2 : 1);
                const pct = tier >= 6 ? 0.30 : (tier >= 4 ? 0.20 : 0.10);
                u.armor = (u.armor || 0) + armor;
                const add = Math.max(1, Math.round((u.maxHp || 1) * pct));
                u.maxHp = (u.maxHp || 1) + add;
                u.currentHp = (u.currentHp || 0) + add;
            }
        },
        siege: {
            name: '工事',
            icon: '塔',
            color: '#95a5a6',
            tiers: [2, 4],
            desc: '攻击距离 +1/+2,攻击 +2/+4',
            member: function (c) { return !!c && !!c.building; },
            apply: function (u, tier) {
                u.attackRange = (u.attackRange || 1) + (tier >= 4 ? 2 : 1);
                u.attack = Math.round(((u.attack || 0) + (tier >= 4 ? 4 : 2)) * 10) / 10;
            }
        },
        firepower: {
            name: '火力',
            icon: '炮',
            color: '#e74c3c',
            tiers: [2, 4, 6],
            desc: '攻击 +2/+4/+7,破甲 +1/+2/+3,斩杀血量低于 20%/25%/35% 的敌人,4 档起斩杀回复等量生命',
            // 名单固定(按 2026-11-25 的判定结果锁定),之后不再按攻击力数值自动判定
            member: function (c) {
                if (!c) return false;
                return ['balloon', 'supernova_giant', 'big_pekka', 'nurse_giant', 'electric_pea',
                    'lightning_dragon', 'snow_monster', 'gale', 'cordelius', 'demulan',
                    'blue_eagle_heli', 'warden_gherros', 'cyber_agent', 'crog', 'yogg_fate',
                    'spec_squad', 'yogg_saron', 'yogg', 'grand_wizard', 'thunder_frog'].indexOf(c.id) >= 0;
            },
            apply: function (u, tier) {
                const atk = tier >= 6 ? 7 : (tier >= 4 ? 4 : 2);
                u.attack = Math.round(((u.attack || 0) + atk) * 10) / 10;
                u.armorPen = (u.armorPen || 0) + (tier >= 6 ? 3 : (tier >= 4 ? 2 : 1));
                // 斩杀:攻击残血目标直接秒杀(2/4/6 档 <20%/<25%/<35%),4 档起斩杀后回复等量生命
                u._gbFireExecPct = Math.max(u._gbFireExecPct || 0, tier >= 6 ? 0.35 : (tier >= 4 ? 0.25 : 0.20));
                if (tier >= 4) u._gbFireExecHeal = true;
            }
        },
        monster: {
            name: '巨兽',
            icon: '兽',
            color: '#8e6e53',
            tiers: [2, 4, 6],
            desc: '最大生命 +15%/+30%/+50%,护甲 +0/+1/+2,开战护盾 +20%/+30%/+40%最大生命,护盾存在期间 10% 免伤;血量首次降到 50% 时再发一次等额护盾',
            // 名单固定(按 2026-11-25 的判定结果锁定),之后不再按生命数值自动判定
            member: function (c) {
                if (!c) return false;
                return ['training_dummy', 'chiang', 'hitler', 'guardian', 'golem', 'supernova_giant',
                    'skeleton_giant', 'big_pekka', 'snow_monster', 'super_knight', 'kai', 'doria',
                    'blue_eagle_heli', 'wither', 'lvbu', 'madara', 'beauty_vine', 'eagle_artillery',
                    'taiyi', 'hashirama', 'guy_death_gate', 'char2c', 'zeppelin', 'storm_dragon',
                    'grand_wizard'].indexOf(c.id) >= 0;
            },
            apply: function (u, tier) {
                const pct = tier >= 6 ? 0.50 : (tier >= 4 ? 0.30 : 0.15);
                const armor = tier >= 6 ? 2 : (tier >= 4 ? 1 : 0);
                const add = Math.max(1, Math.round((u.maxHp || 1) * pct));
                u.maxHp = (u.maxHp || 1) + add;
                u.currentHp = (u.currentHp || 0) + add;
                if (armor) u.armor = (u.armor || 0) + armor;
                // 开战护盾由 gbApplyMonsterShield 在装备结算后统一发(_gbShield 会被中途重置)
                u._gbMonsterTier = Math.max(u._gbMonsterTier || 0, tier);
            }
        },
        undead: {
            name: '亡灵',
            icon: '亡',
            color: '#8e44ad',
            tiers: [2, 4, 6],
            desc: '亡灵单位攻击/生命 +1/+2/+3;召唤物同样加成;成员阵亡原地复活(血量 +20%/+35%/+50%,召唤物不复活);气球兵与骷髅巨人的炸弹每档 +2 伤害',
            member: function (c) {
                if (!c) return false;
                return ['undead_giant', 'night_witch', 'balloon', 'warlord', 'skeleton_giant', 'witch'].indexOf(c.id) >= 0;
            },
            apply: function (u, tier) {
                const add = tier >= 6 ? 3 : (tier >= 4 ? 2 : 1);
                u.attack = Math.round(((u.attack || 0) + add) * 10) / 10;
                u.maxHp = (u.maxHp || 1) + add;
                u.currentHp = (u.currentHp || 0) + add;
                u._gbUndeadTier = Math.max(u._gbUndeadTier || 0, tier);
            }
        },
        sharpshooter: {
            name: '神射',
            icon: '弓',
            color: '#e67e22',
            tiers: [2, 4, 6],
            desc: '攻击 +20%/+35%/+55%,攻击距离 +1/+1/+2,4 档起攻击间隔 -10%/-10%/-20%',
            // 名单固定(按 2026-11-25 的判定结果锁定),之后不再按射程/生命数值自动判定
            member: function (c) {
                if (!c) return false;
                return ['musketeer', 'asala_soldier', 'ice_shooter', 'crazy_cannon', 'blowdart_goblin',
                    'little_snowflake', 'princess', 'light_tank', 'cattail', 'asala_flamer', 'prince',
                    'royal_giant', 'warlord', 'pierce', 'kiwi', 'three_musketeers', 'saeed',
                    'electric_pea', 'gale', 'cordelius', 'leisi', 'erin', 'shangbole', 'witch',
                    'gabriel', 'demulan', 'blue_eagle_heli', 'warden_gherros', 'cyber_agent',
                    'raven', 'haiyue', 'bee_medic', 'deep_blue', 'spec_squad'].indexOf(c.id) >= 0;
            },
            apply: function (u, tier) {
                let atk = 0, range = 0, fast = 0;
                if (tier >= 6) { atk = 0.55; range = 2; fast = 0.20; }
                else if (tier >= 4) { atk = 0.35; range = 1; fast = 0.10; }
                else { atk = 0.20; range = 1; fast = 0; }
                u.attack = Math.round((u.attack || 0) * (1 + atk) * 10) / 10;
                u.attackRange = (u.attackRange || 1) + range;
                if (fast > 0) u._gbAtkInterval = Math.round((u._gbAtkInterval || GB_BASE_ATK_MS) * (1 - fast));
            }
        },
        // 阿萨拉:开战援军。名单制(普通人/阿萨拉士兵/喷火兵/赛伊德/雷斯/典狱长/渡鸦)
        // 2 档:1★喷火兵;4 档:2★喷火兵 + 2★赛伊德;6 档:3★喷火兵 + 3★赛伊德 + 3★典狱长
        // 援军照常放技能、典狱长/赛伊德自带亲卫队,但不吃羁绊、不占人口、不参与合成,回合结束撤离
        asala: {
            name: '阿萨拉',
            icon: '萨',
            color: '#f39c12',
            tiers: [2, 4, 6],
            desc: '开战在己方半场召唤援军:2 档 1★阿萨拉喷火兵;4 档 2★喷火兵 + 2★赛伊德;6 档 3★喷火兵 + 3★赛伊德 + 3★雷斯(带亲卫队,不占人口/不吃羁绊,回合结束撤离)',
            member: function (c) {
                if (!c) return false;
                return ['normal_person', 'asala_soldier', 'asala_flamer', 'saeed', 'leisi', 'raven'].indexOf(c.id) >= 0;
            },
            apply: function (u, tier) {
                // 阿萨拉本身不给属性,只由开战援军体现;档位记在单位上便于调试
                u._gbAsalaTier = Math.max(u._gbAsalaTier || 0, tier);
            }
        },
        scp_foundation: {
            name: 'SCP基金会',
            icon: '异',
            color: '#2f3640',
            tiers: [1],
            desc: '收容羁绊:目前只有 SCP-049 一名成员;本身不提供任何属性加成,只用来标记收容单位',
            member: function (c) {
                if (!c) return false;
                return ['scp049'].indexOf(c.id) >= 0;
            },
            apply: function (u, tier) {
                u._gbScpFoundation = Math.max(u._gbScpFoundation || 0, tier);
            }
        }
    };

    // 非常普通的人:弱到可以享受所有羁绊 —— 任何羁绊都把他当成员
    function gbTraitMember(def, c) {
        if (!c) return false;
        if (c.id === 'normal_person') return true;
        try { return !!def.member(c); } catch (e) { return false; }
    }

    function gbCardOf(u) {
        if (!u || !u.cardId) return null;
        if (typeof cardLibrary === 'undefined') return null;
        return cardLibrary.find(c => c.id === u.cardId) || null;
    }

    // 某方某羁绊的「不同卡」数量
    function gbTraitCount(team, id) {
        const def = GB_TRAITS[id];
        if (!def) return 0;
        const ids = new Set();
        gameState.units.forEach(u => {
            if (!u || u._gbHero || u.team !== team || u._removing || u.currentHp <= 0) return;
            // 战斗中的召唤援军(阿萨拉/赛伊德小队/亲卫队)不算羁绊,也不吃羁绊
            if (u._gbAsalaSummon || u._gbSaeedSummon || u._gbTraitIgnore) return;
            if (gbTraitMember(def, gbCardOf(u))) ids.add(u.cardId);
            // 黑绝附身:本体从棋盘上消失(收进宿主),但仍然在场,羁绊不能因此少一个
            if (u._possessed && u.zetsu) {
                const zc = gbCardOf({ cardId: 'black_zetsu' });
                if (gbTraitMember(def, zc)) ids.add('black_zetsu');
            }
        });
        return ids.size;
    }

    function gbTraitTier(id, n) {
        const def = GB_TRAITS[id];
        if (!def) return 0;
        let tier = 0;
        def.tiers.forEach(t => { if (n >= t) tier = t; });
        return tier;
    }

    // 亡灵:召唤物(骷髅/蝙蝠/特勤/气球骷髅)同步吃加成
    function gbBuffUndeadSummons(team) {
        const tier = (gameState._gbUndeadTier && gameState._gbUndeadTier[team]) || 0;
        if (!tier) return;
        const add = tier >= 6 ? 3 : (tier >= 4 ? 2 : 1);
        gameState.units.forEach(u => {
            if (!u || u.team !== team || u._removing || u.currentHp <= 0) return;
            if (u._gbUndeadBuffed) return;
            if (!(u.skeleton || u.skullSoldier || u.nightBat || u.specSoldier || u.balloonOwner)) return;
            u._gbUndeadBuffed = true;
            u.attack = Math.round(((u.attack || 0) + add) * 10) / 10;
            u.maxHp = (u.maxHp || 1) + add;
            u.currentHp = (u.currentHp || 0) + add;
        });
    }

    // 开战时给双方生效
    function gbApplyTraits(team) {
        Object.keys(GB_TRAITS).forEach(id => {
            const def = GB_TRAITS[id];
            let n = gbTraitCount(team, id);
            if (gbHexHasFor(team, 'twinbond')) n += 2;
            let tier = gbTraitTier(id, n);
            if (!tier) return;
            // 羁绊狂潮:档位视为 +1
            if (gbHexHasFor(team, 'traitrush') && def.tiers) {
                const i = def.tiers.indexOf(tier);
                if (i >= 0 && i + 1 < def.tiers.length) tier = def.tiers[i + 1];
            }
            gameState.units.forEach(u => {
                if (!u || u._gbHero || u.team !== team || u._removing || u.currentHp <= 0) return;
                if (u._gbAsalaSummon || u._gbSaeedSummon || u._gbTraitIgnore) return;
                if (!gbTraitMember(def, gbCardOf(u))) return;
                try { def.apply(u, tier); } catch (e) {}
            });
            if (id === 'undead') {
                if (!gameState._gbUndeadTier) gameState._gbUndeadTier = {};
                gameState._gbUndeadTier[team] = tier;
            }
        });
        gbBuffUndeadSummons(team);
    }

    // ---------- 阿萨拉:开战援军(不吃羁绊 / 不占人口 / 不参与合成 / 回合结束撤离) ----------
    const GB_ASALA_SUMMON_PLAN = {
        2: [['asala_flamer', 1]],
        4: [['asala_flamer', 2], ['saeed', 2]],
        6: [['asala_flamer', 3], ['saeed', 3], ['leisi', 3]]
    };
    function gbAsalaTierOf(team) {
        let n = gbTraitCount(team, 'asala');
        if (gbHexHasFor(team, 'twinbond')) n += 2;
        let tier = gbTraitTier('asala', n);
        // 羁绊狂潮:档位视为 +1
        if (gbHexHasFor(team, 'traitrush')) {
            const tiers = (GB_TRAITS.asala && GB_TRAITS.asala.tiers) || [];
            const i = tiers.indexOf(tier);
            if (i >= 0 && i + 1 < tiers.length) tier = tiers[i + 1];
        }
        return tier;
    }
    // 援军标记:星级照抄、占位不占人口、羁绊全跳过
    function gbMarkAsalaSummon(u, star) {
        if (!u) return u;
        u._gbStar = star;
        u._gbAsalaSummon = true;
        u._gbTraitIgnore = true;
        u.summonerId = 'gb_asala';   // gbPopKeyOf 见到 summonerId 直接返回 null
        try { if (typeof gbApplyCardAtkInterval === 'function') gbApplyCardAtkInterval(u); } catch (e) {}
        try { if (window.__gbDebug && typeof window.__gbDebug.cardTweaks === 'function') window.__gbDebug.cardTweaks(u); } catch (e) {}
        return u;
    }
    function gbSummonAsalaSquad(team) {
        const tier = gbAsalaTierOf(team);
        const plan = GB_ASALA_SUMMON_PLAN[tier];
        if (!plan || !plan.length) return [];
        if (typeof cardLibrary === 'undefined' || typeof createUnitFromCard !== 'function') return [];
        // 落点:直接取己方半场的正中央(不再跟英雄/场上单位走,避免生成在底角)
        const _half = Math.floor(SIZE / 2);                 // 15 → 7
        const ar = (team === 'blue') ? Math.floor((_half - 1) / 2) : Math.floor((_half + SIZE - 1) / 2);
        const ac = Math.floor(SIZE / 2);
        const used = new Set();
        const made = [];
        const spots = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
        plan.forEach((it, i) => {
            const cardId = it[0], star = it[1];
            const cd = cardLibrary.find(c => c.id === cardId);
            if (!cd) return;
            let sp = null;
            for (let k = 0; k < spots.length && !sp; k++) {
                const off = spots[(i + k) % spots.length];
                sp = nearbyFreeSpot(ar + off[0], ac + off[1], used, team, 6);
            }
            if (!sp) sp = nearbyFreeSpot(ar, ac, used, team, 8);
            if (!sp) return;
            used.add(sp.row + ',' + sp.col);
            const u = createUnitFromCard(gbScaledCard(cd, star), team, sp.row, sp.col);
            if (!u) return;
            gbMarkAsalaSummon(u, star);
            gameState.units.push(u);
            try { renderUnit(u); } catch (e) {}
            made.push(u);
            // 带亲卫队的卡:落地即召唤(典狱长/雷斯);亲卫队同样不吃羁绊、不占人口、回合结束一起撤
            if (u.summon || u.leisiSpawn) {
                const before = gameState.units.length;
                try {
                    if (u.summon && typeof summonWardenGuards === 'function') summonWardenGuards(u);
                    else if (u.leisiSpawn && typeof summonLeisiGuards === 'function') summonLeisiGuards(u);
                } catch (e) {}
                for (let k = before; k < gameState.units.length; k++) {
                    gbMarkAsalaSummon(gameState.units[k], star);
                }
            }
        });
        try { gbRenderTraits(); } catch (e) {}
        return made;
    }
    window.gbSummonAsalaSquad = gbSummonAsalaSquad;

    // ---------- 巨兽:开战护盾(最大生命 20%/30%/40%),护盾存在期间额外 10% 免伤 ----------
    // apply 只记档位(_gbMonsterTier),真正的护盾等装备结算完(_gbShield 被重置之后)再发
    function gbApplyMonsterShield() {
        gameState.units.forEach(u => {
            if (!u || u._removing || u._gbHero || u.currentHp <= 0) return;
            const tier = u._gbMonsterTier || 0;
            if (!tier) return;
            const pct = tier >= 6 ? 0.40 : (tier >= 4 ? 0.30 : 0.20);
            const sh = Math.max(1, Math.round((u.maxHp || 1) * pct));
            u._gbShield = Math.round(((u._gbShield || 0) + sh) * 10) / 10;
            u._gbShieldDR = Math.max(u._gbShieldDR || 0, 0.10);
            try { gbShieldVisual(u); } catch (e) {}
        });
    }
    window.gbApplyMonsterShield = gbApplyMonsterShield;

    // 巨兽羁绊增强:血量首次掉到最大生命的 50% 及以下时,再发一次等额护盾(每场一次)
    // pendingHp 是还没写进单位的那次伤害后的血量
    function gbMonsterShieldRefund(u, pendingHp) {
        if (!u || !u._gbMonsterTier || u._gbMonsterRefund) return false;
        // 只在真实战斗中生效:
        // 1) 回合结束的 AI 对 AI 推演(gbSimBattle)会造一批带拦截器的假单位,
        //    它们和棋盘上的真单位同坐标,弹字会飘在别人的卡上(表现为「每张卡都弹护盾再生」)
        // 2) 结算/备战阶段也不该再发盾
        if (typeof GB !== 'undefined' && GB && GB.phase && GB.phase !== 'combat') return false;
        if (u._sAll || u._sHex) return false;                       // 推演假单位
        if (gameState.units.indexOf(u) < 0) return false;            // 不在场上
        const tier = u._gbMonsterTier || 0;
        if (!tier) return false;
        if (u._removing || u._gbHero) return false;
        const maxHp = u.maxHp || 1;
        const hpNow = (typeof pendingHp === 'number') ? pendingHp : (u.currentHp || 0);
        if (hpNow <= 0) return false;                 // 直接死了就不发
        if (hpNow > maxHp * 0.5) return false;        // 还没掉到半血
        u._gbMonsterRefund = true;
        const pct = tier >= 6 ? 0.40 : (tier >= 4 ? 0.30 : 0.20);
        const sh = Math.max(1, Math.round(maxHp * pct));
        u._gbShield = Math.round(((u._gbShield || 0) + sh) * 10) / 10;
        u._gbShieldDR = Math.max(u._gbShieldDR || 0, 0.10);
        try { gbShieldVisual(u); } catch (e) {}
        try { showHeroDeployText(u, '护盾再生', '#7fd0ff', 900); } catch (e) {}
        return true;
    }
    window.gbMonsterShieldRefund = gbMonsterShieldRefund;

    // ---------- 空军:开局随机吹飞一个敌方单位(2 档起) ----------
    function gbAirTierOf(team) {
        let n = gbTraitCount(team, 'airforce');
        if (gbHexHasFor(team, 'twinbond')) n += 2;
        let tier = gbTraitTier('airforce', n);
        if (gbHexHasFor(team, 'traitrush')) {
            const tiers = (GB_TRAITS.airforce && GB_TRAITS.airforce.tiers) || [];
            const i = tiers.indexOf(tier);
            if (i >= 0 && i + 1 < tiers.length) tier = tiers[i + 1];
        }
        return tier;
    }
    // ---------- 空军吹飞:不秒杀,垂直飞出屏幕 4 秒后落回 ----------
    const GB_BLOW_FLY_MS = 2000;
    // 档位伤害:2 档 吹5/落5,4 档 吹10/落10,6 档 吹15/落20
    function gbBlowAwayDmg(tier) {
        if (tier >= 6) return { fly: 15, land: 20 };
        if (tier >= 4) return { fly: 10, land: 10 };
        return { fly: 3, land: 4 };
    }
    // 落点:优先原格,被占就找最近的空格(逐圈向外,同圈随机)
    function gbBlowLandSpot(r, c) {
        const occupied = (rr, cc) => {
            if (rr < 0 || rr >= SIZE || cc < 0 || cc >= SIZE) return true;
            return gameState.units.some(u => u && !u._removing && u.currentHp > 0 && u.row === rr && u.col === cc);
        };
        if (!occupied(r, c)) return { r: r, c: c };
        for (let rad = 1; rad <= 4; rad++) {
            const cands = [];
            for (let dr = -rad; dr <= rad; dr++) {
                for (let dc = -rad; dc <= rad; dc++) {
                    if (Math.max(Math.abs(dr), Math.abs(dc)) !== rad) continue;
                    const rr = r + dr, cc = c + dc;
                    if (!occupied(rr, cc)) cands.push({ r: rr, c: cc });
                }
            }
            if (cands.length) return cands[Math.floor(Math.random() * cands.length)];
        }
        return { r: r, c: c };
    }
    // 落地:结算落地伤害 → 放回棋盘 → 从上方掉的动画
    function gbBlowReturnUnit(u, fromR, fromC, landDmg) {
        if (!u) return;
        try {
            if (u._removing || u.currentHp <= 0) return;
            // 先算落点再入列:否则单位自己会被当成「原格被占」,白让一格
            const spot = gbBlowLandSpot(fromR, fromC);
            u.row = spot.r; u.col = spot.c;
            if (!gameState.units.includes(u)) gameState.units.push(u);
            u._removing = false;
            u._gbBlownAway = false;
            try { renderUnit(u); } catch (e) {}
            if (landDmg > 0) {
                try { u.currentHp = u.currentHp - landDmg; } catch (e) {}
                try { updateUnitHp(u); } catch (e) {}
            }
            const el = document.querySelector('.unit[data-unit-id="' + u.id + '"]');
            if (el) {
                // 铲铲里 .unit 的 transform 带 !important,动画盖不过它,只能用内联 important
                const sc = gameState.gbMode ? 2 : 1;
                try {
                    el.style.setProperty('transform', 'translate(-50%, -520%) scale(' + (sc * 0.55) + ')', 'important');
                    el.style.opacity = '0';
                    void el.offsetWidth;
                    el.style.transition = 'transform .5s cubic-bezier(.25,.85,.35,1), opacity .32s ease-out';
                    el.style.setProperty('transform', 'translate(-50%, -50%) scale(' + sc + ')', 'important');
                    el.style.opacity = '1';
                    setTimeout(() => {
                        try {
                            el.style.transition = '';
                            el.style.opacity = '';
                            el.style.removeProperty('transform');
                        } catch (e) {}
                    }, 560);
                } catch (e) {}
            }
            try { showCritText(u.row, u.col, '落地'); } catch (e) {}
            if (u.currentHp <= 0) { try { removeUnit(u); } catch (e) {} }
        } catch (e) {}
    }
    // 回合结束/开战时清掉还在天上的单位,避免定时器把单位插进下一场战斗
    function gbBlowAwayCleanup() {
        (GB._blowTimers || []).forEach(t => { try { clearTimeout(t); } catch (e) {} });
        GB._blowTimers = [];
        (GB._blownUnits || []).forEach(u => {
            if (!u) return;
            try {
                u._gbBlownAway = false;
                if (!gameState.units.includes(u) && !u._removing) {
                    u._removing = true;
                }
            } catch (e) {}
        });
        GB._blownUnits = [];
    }
    try {
        window.gbBlowAwayCleanup = gbBlowAwayCleanup;
        window.gbBlowAwayDmg = gbBlowAwayDmg;
        window.gbBlowLandSpot = gbBlowLandSpot;
        window.gbBlowReturnUnit = gbBlowReturnUnit;
    } catch (e) {}

    // 吹飞单个单位:留幻影做上升特效,本体立刻摘出棋盘状态(不算阵亡)
    function gbBlowOneUnit(t, delayMs, tier) {
        if (!t) return;
        const board = document.getElementById('gameBoard');
        const el = document.querySelector('.unit[data-unit-id="' + t.id + '"]');
        const fromR = t.row, fromC = t.col;
        const dmg = gbBlowAwayDmg(tier || 2);
        let ghost = null;
        if (board && el && board.offsetWidth) {
            try {
                const r = el.getBoundingClientRect();
                const br = board.getBoundingClientRect();
                ghost = el.cloneNode(true);
                ghost.style.position = 'absolute';
                ghost.style.left = (r.left - br.left + r.width / 2) + 'px';
                ghost.style.top = (r.top - br.top + r.height / 2) + 'px';
                ghost.style.width = r.width + 'px';
                ghost.style.height = r.height + 'px';
                ghost.style.margin = '0';
                ghost.style.pointerEvents = 'none';
                ghost.style.transform = 'translate(-50%, -50%)';
                board.appendChild(ghost);
            } catch (e) { ghost = null; }
        }
        // 吹飞伤害:先把人打痛,打死了就正常阵亡,不再飞
        if (dmg.fly > 0) {
            try { t.currentHp = t.currentHp - dmg.fly; } catch (e) {}
            try { updateUnitHp(t); } catch (e) {}
        }
        if (t.currentHp <= 0) {
            if (ghost) { try { ghost.remove(); } catch (e) {} }
            try { removeUnit(t); } catch (e) {}
            return;
        }
        // 摘出棋盘:只标「在空中」,不打 _removing(否则落地时会被当成已死掉)
        t._gbBlownAway = true;
        gameState.units = gameState.units.filter(x => x !== t);
        if (el && el.parentNode) el.parentNode.removeChild(el);
        if (!Array.isArray(GB._blownUnits)) GB._blownUnits = [];
        if (!Array.isArray(GB._blowTimers)) GB._blowTimers = [];
        GB._blownUnits.push(t);
        const fire = () => {
            if (!board || !board.offsetWidth) return;
            try {
                const cell = (gameState.board[fromR] || [])[fromC];
                const cx = cell ? (cell.offsetLeft + cell.offsetWidth / 2) : 0;
                const cy = cell ? (cell.offsetTop + cell.offsetHeight / 2) : 0;
                const tor = document.createElement('div');
                tor.className = 'gb-tornado';
                tor.innerHTML = '<i></i><i></i><i></i>';
                tor.style.left = cx + 'px';
                tor.style.top = (board.clientHeight - 6) + 'px';
                board.appendChild(tor);
                requestAnimationFrame(() => {
                    tor.classList.add('on');
                    tor.style.top = cy + 'px';
                });
                setTimeout(() => { try { tor.remove(); } catch (e) {} }, 1700);
                if (ghost) setTimeout(() => { try { ghost.classList.add('gb-blown'); } catch (e) {} }, 460);
                if (ghost) setTimeout(() => { try { ghost.remove(); } catch (e) {} }, 1600);
                try { showCritText(fromR, fromC, '吹飞'); } catch (e) {}
            } catch (e) {}
        };
        if (delayMs) setTimeout(fire, delayMs); else fire();
        // 2 秒后落回:落到原格,被占就落最近的空格,并结算落地伤害
        const tid = setTimeout(() => {
            try {
                GB._blownUnits = (GB._blownUnits || []).filter(x => x !== t);
                gbBlowReturnUnit(t, fromR, fromC, dmg.land);
            } catch (e) {}
        }, (delayMs || 0) + GB_BLOW_FLY_MS);
        GB._blowTimers.push(tid);
    }
    try { window.gbBlowOneUnit = gbBlowOneUnit; } catch (e) {}
    function gbAirforceBlowAway(team) {
        const tier = gbAirTierOf(team);
        if (tier < 2) return [];
        const count = tier >= 6 ? 3 : (tier >= 4 ? 2 : 1);
        // 吹走的是「真单位」:英雄、召唤物、亲卫队不吹
        const foes = gameState.units.filter(u => u && u.team !== team && !u._removing && u.currentHp > 0 &&
            !u._gbHero && !u.heroUnit && !u.ghost &&
            !gbIs049(u) &&                       // SCP-049 不死之身,不能被吹出场
            !u.summonerId && !u.skeleton && !u.skullSoldier && !u.nightBat && !u.specSoldier &&
            !u.balloonOwner && !u.guard && !u.princeGuard && !u._gbAsalaSummon && !u._gbSaeedSummon);
        if (!foes.length) return [];
        // 随机抽 count 个(不超过敌方单位数)
        for (let i = foes.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = foes[i]; foes[i] = foes[j]; foes[j] = tmp;
        }
        const picks = foes.slice(0, Math.min(count, foes.length));
        picks.forEach((u, i) => { try { gbBlowOneUnit(u, i * 420, tier); } catch (e) {} });
        return picks;
    }
    window.gbAirforceBlowAway = gbAirforceBlowAway;

    // ---------- 亡灵:成员阵亡原地复活(召唤物不复活) ----------
    // 2/4/6 档分别按最大生命 20%/35%/50% 复活,每场每单位只复活一次
    function gbUndeadRevive(unit) {
        if (!unit || !gameState.gbMode) return false;
        const tier = unit._gbUndeadTier || 0;
        if (!tier) return false;
        if (unit._gbRevived) return false;
        // 召唤物一律不复活:女巫骷髅/蝙蝠、气球骷髅、特勤兵、各种亲卫队、阿萨拉与赛伊德援军
        if (unit.summonerId || unit.skeleton || unit.skullSoldier || unit.nightBat || unit.specSoldier ||
            unit.balloonOwner || unit.guard || unit.princeGuard || unit.tank ||
            unit._gbAsalaSummon || unit._gbSaeedSummon || unit._gbTraitIgnore) return false;
        const pct = tier >= 6 ? 0.50 : (tier >= 4 ? 0.35 : 0.20);
        const hp = Math.max(1, Math.round((unit.maxHp || 1) * pct));
        unit._gbRevived = true;
        unit._removing = false;
        unit.currentHp = hp;
        try { if (typeof updateUnitHp === 'function') updateUnitHp(unit); } catch (e) {}
        try {
            const el = document.querySelector('.unit[data-unit-id="' + unit.id + '"]');
            if (el) { el.classList.remove('dead'); el.style.opacity = ''; }
        } catch (e) {}
        try { showHeroDeployText(unit, '亡灵复苏', '#8e44ad', 1200); } catch (e) {}
        return true;
    }
    window.gbUndeadRevive = gbUndeadRevive;

    // 面板上的羁绊条
    // 羁绊栏/浮窗用的数量与档位:算上海克斯(双生羁绊 +2、羁绊狂潮升一档),和开战结算口径一致
    function gbTraitCountShown(team, id) {
        let n = gbTraitCount(team, id);
        try { if (gbHexHasFor(team, 'twinbond')) n += 2; } catch (e) {}
        return n;
    }
    function gbTraitTierShown(team, id, n) {
        let tier = gbTraitTier(id, n);
        if (!tier) return tier;
        try {
            const def = GB_TRAITS[id];
            if (gbHexHasFor(team, 'traitrush') && def && def.tiers) {
                const i = def.tiers.indexOf(tier);
                if (i >= 0 && i + 1 < def.tiers.length) tier = def.tiers[i + 1];
            }
        } catch (e) {}
        return tier;
    }
    function gbRenderTraits() {
        const box = document.getElementById('gbTraits');
        if (!box) return;
        box.innerHTML = '';
        Object.keys(GB_TRAITS).forEach(id => {
            const def = GB_TRAITS[id];
            // 数量要把海克斯算进来(双生羁绊 +2 / 羁绊狂潮升档),否则实战生效了但羁绊栏还是老数字
            const n = gbTraitCountShown('red', id);
            const tier = gbTraitTierShown('red', id, n);
            const next = def.tiers.find(t => n < t);
            const chip = document.createElement('div');
            chip.className = 'gb-trait-chip' + (tier ? ' active' : '');
            chip.style.setProperty('--trait-color', def.color);
            chip.dataset.trait = id;      // 悬停浮窗用
            const name = document.createElement('b');
            name.textContent = def.name;
            const num = document.createElement('span');
            num.className = 'gb-trait-n';
            num.textContent = String(n);
            chip.appendChild(name);
            chip.appendChild(num);
            // 三档阶梯:2 · 4 · 6,已达档位点亮(工事只有 2/4 两档)
            const ladder = document.createElement('span');
            ladder.className = 'gb-trait-tiers';
            def.tiers.forEach(t => {
                const pip = document.createElement('i');
                pip.textContent = t;
                // 档位点亮按「显示档位」判(羁绊狂潮会把档位抬一档)
                const onNow = !!(tier && t <= tier);
                if (onNow) pip.className = 'on';
                pip.title = def.name + ' ' + t + ' 档' + (onNow ? '(已激活)' : '(还差 ' + (t - n) + ' 个)');
                ladder.appendChild(pip);
            });
            chip.appendChild(ladder);
            chip.title = def.name + ' ' + def.tiers.join('/') + '：' + def.desc;
            box.appendChild(chip);
        });
        try { gbBindTraitFx(); } catch (e) {}
        // 已获得的海克斯
        (GB.hexes || []).forEach(id => {
            const def = gbHexDef(id);
            if (!def) return;
            const chip = document.createElement('div');
            chip.className = 'gb-trait-chip gb-hex-chip tier-' + def.tier;
            const name = document.createElement('b');
            name.textContent = def.name;
            const num = document.createElement('span');
            num.textContent = GB_HEX_TIER_NAME[def.tier] || '';
            chip.appendChild(name);
            chip.appendChild(num);
            chip.title = def.desc;
            box.appendChild(chip);
        });
    }

    // ---------- 羁绊效果浮窗:鼠标停在羁绊条上,显示这一档的实际效果 ----------
    // desc 里用「+2/+4/+7」这种斜杠写法,按档位顺序切开就是每一档的数值
    function gbTraitTierRows(def) {
        const tiers = def.tiers || [];
        if (!tiers.length) return null;
        const desc = String(def.desc || '');
        if (!desc) return null;
        const rows = tiers.map(t => ({ t: t, parts: [] }));
        // 先按 ; 切句子,再按 , 切小句(数值只有斜杠连写时才拆)
        const clauses = desc.split(/[;；]/).join(',').split(',');
        // 数值组:+2/+4/+7、10%/20%/30%、-1s/-2s/-3s
        const NUM = /([+\-]?\d+(?:\.\d+)?(?:%|[a-zA-Z]+|秒)?(?:\s*\/\s*[+\-]?\d+(?:\.\d+)?(?:%|[a-zA-Z]+|秒)?)+)/;
        let hit = 0;
        clauses.forEach(raw => {
            let s = raw.trim();
            if (!s) return;
            // 「6 档额外移速 +1」只挂 6 档;「4 档起攻击间隔 -10%」从 4 档起都挂
            let onlyTier = null, minTier = 0, head = '';
            const tm = s.match(/^(\d+)\s*(档起|档)/);
            if (tm) {
                const t = parseInt(tm[1], 10);
                if (tm[2] === '档起') minTier = t;
                else onlyTier = t;
                s = s.slice(tm[0].length).trim();
            }
            const applyRows = onlyTier ? rows.filter(r => r.t === onlyTier)
                : (minTier ? rows.filter(r => r.t >= minTier) : rows.slice());
            if (!applyRows.length) return;
            const m = s.match(NUM);
            if (!m) {
                applyRows.forEach(r => r.parts.push(s));
                return;
            }
            let vals = m[1].split('/').map(x => x.trim());
            if (vals.length !== applyRows.length) {
                // 「4 档起」这类句子里的数值一般是从该档往后排,取尾部对齐
                if (minTier && vals.length >= applyRows.length) vals = vals.slice(vals.length - applyRows.length);
                else if (vals.length === tiers.length) vals = applyRows.map(r => vals[tiers.indexOf(r.t)]);
                else { applyRows.forEach(r => r.parts.push(s)); return; }
            }
            hit++;
            head = s.slice(0, m.index).trim();
            const tail = s.slice(m.index + m[1].length).trim();
            applyRows.forEach((r, i) => {
                r.parts.push((head ? head + ' ' : '') + vals[i] + (tail ? ' ' + tail : ''));
            });
        });
        return hit ? rows : null;
    }
    function gbTraitFxHTML(id) {
        const def = GB_TRAITS[id];
        if (!def) return '';
        // 与羁绊栏同一口径:算上海克斯的 +2 / 升档
        const n = gbTraitCountShown('red', id);
        const tier = gbTraitTierShown('red', id, n);
        const rows = gbTraitTierRows(def);
        let html = '<div class="fx-head" style="--tc:' + (def.color || '#e67e22') + '">' + def.name +
            '<span class="fx-n">' + n + ' 个</span></div>';
        if (rows) {
            html += '<div class="fx-rows">' + rows.map(r => {
                const on = tier && r.t === tier;
                const done = tier && r.t <= tier;
                return '<div class="fx-row' + (on ? ' on' : (done ? ' done' : '')) + '">' +
                    '<i>' + r.t + '</i><em>' + r.parts.filter(Boolean).join(' / ') + '</em></div>';
            }).join('') + '</div>';
        } else {
            html += '<div class="fx-desc">' + (def.desc || '') + '</div>';
        }
        // 档位可能被羁绊狂潮抬到最高档,这时按「已满档」显示,不然会出现「已激活 6 档 · 还差 1 个到 6 档」
        const _tiers = def.tiers || [];
        const isMax = !!(tier && _tiers.length && tier >= _tiers[_tiers.length - 1]);
        const next = isMax ? null : _tiers.find(t => n < t);
        html += '<div class="fx-foot">' + (tier ? ('已激活 <b>' + tier + ' 档</b>') : '未激活') +
            (next ? (' · 还差 ' + (next - n) + ' 个到 ' + next + ' 档') : ' · 已满档') + '</div>';
        return html;
    }
    function gbTraitFxEl() {
        let el = document.getElementById('gbTraitFx');
        if (!el) {
            el = document.createElement('div');
            el.id = 'gbTraitFx';
            document.body.appendChild(el);
        }
        return el;
    }
    function gbHideTraitFx() {
        const el = document.getElementById('gbTraitFx');
        if (el) el.style.display = 'none';
    }
    function gbShowTraitFx(chip, x, y) {
        const id = chip && chip.dataset ? chip.dataset.trait : null;
        if (!id || !GB_TRAITS[id]) { gbHideTraitFx(); return; }
        const el = gbTraitFxEl();
        el.innerHTML = gbTraitFxHTML(id);
        el.style.display = 'block';
        const w = el.offsetWidth, h = el.offsetHeight;
        let left = x, top = y + 14;
        if (left + w > window.innerWidth - 8) left = Math.max(8, window.innerWidth - w - 8);
        if (top + h > window.innerHeight - 8) top = Math.max(8, y - h - 10);
        el.style.left = left + 'px';
        el.style.top = top + 'px';
    }
    function gbBindTraitFx() {
        const box = document.getElementById('gbTraits');
        if (!box || box._gbFxBound) return;
        box._gbFxBound = true;
        box.addEventListener('mouseover', ev => {
            const chip = ev.target.closest ? ev.target.closest('.gb-trait-chip') : null;
            if (!chip || !chip.dataset || !chip.dataset.trait) { gbHideTraitFx(); return; }
            // 悬停提示改成自绘浮窗,原生的 title 会重影
            chip.removeAttribute('title');
            gbShowTraitFx(chip, ev.clientX, ev.clientY);
        });
        box.addEventListener('mousemove', ev => {
            const chip = ev.target.closest ? ev.target.closest('.gb-trait-chip') : null;
            if (!chip || !chip.dataset || !chip.dataset.trait) return;
            gbShowTraitFx(chip, ev.clientX, ev.clientY);
        });
        box.addEventListener('mouseout', ev => {
            const chip = ev.target.closest ? ev.target.closest('.gb-trait-chip') : null;
            if (!chip) return;
            const to = ev.relatedTarget;
            if (to && chip.contains(to)) return;
            gbHideTraitFx();
        });
        // 面板重绘 / 切回合时顺手收掉,避免浮窗黏在屏幕上
        box.addEventListener('mouseleave', gbHideTraitFx);
    }

    // ---------- AI 经营:高费优先 / 三合一升星 / 凑羁绊 / 分配装备 ----------
    const GB_AI_ROSTER_MAX = 16;
    function gbAiCardById(id) {
        if (!id || typeof cardLibrary === 'undefined') return null;
        return cardLibrary.find(c => c.id === id) || null;
    }
    function gbAiTierOf(tiers, n) {
        let t = 0;
        (tiers || []).forEach(x => { if (n >= x) t = x; });
        return t;
    }
    // 单卡估算战力(用于买卡/淘汰/上场排序)
    function gbAiCardPower(card, star) {
        if (!card) return 0;
        const m = STAR_MULT[star] || 1;
        const atk = gbAtkBase(card) * m;
        const hp = (card.hp || 1) * m * GB_HP_MULT;
        const arm = (card.armor || 0) * 2;
        // 射程封顶 6:德穆兰这种全图狙不能因射程 99 把分数拉爆
        const rng = Math.max(0, Math.min(6, (card.attackRange || 1) - 1));
        return atk * 2.2 + hp * 0.8 + arm * 1.4 + rng * 1.2;
    }
    // 阵容里的「不同卡」羁绊数量(和场上判定同一口径)
    function gbAiTraitCounts(ids) {
        const uniq = [], seen = {};
        (ids || []).forEach(id => {
            if (!id || seen[id]) return;
            seen[id] = 1;
            uniq.push(id);
        });
        const counts = {};
        Object.keys(GB_TRAITS).forEach(k => {
            const def = GB_TRAITS[k];
            let n = 0;
            uniq.forEach(id => { if (gbTraitMember(def, gbAiCardById(id))) n++; });
            counts[k] = n;
        });
        return counts;
    }
    // 加进这张卡能不能让某条羁绊跨档
    function gbAiTraitBonus(beforeIds, addId) {
        const before = gbAiTraitCounts(beforeIds);
        const after = gbAiTraitCounts((beforeIds || []).concat([addId]));
        let bonus = 0;
        Object.keys(GB_TRAITS).forEach(k => {
            const tiers = GB_TRAITS[k].tiers || [];
            const tb = gbAiTierOf(tiers, before[k]), ta = gbAiTierOf(tiers, after[k]);
            if (ta > tb) bonus += 14;                                  // 正好跨档
            else if (before[k] === 0 && after[k] > 0) bonus += 2;      // 新开一条羁绊
        });
        return bonus;
    }
    function gbAiAddCard(army, id) {
        if (!gbAiCardById(id)) return;
        army.push({ cardId: id, star: 1, items: [] });
    }
    // 三张同名同星 → 合成高一星(装备跟着带上去)
    function gbAiMergeArmy(army) {
        let changed = true, loop = 0;
        while (changed && loop++ < 12) {
            changed = false;
            for (let star = 1; star <= 2; star++) {
                const groups = {};
                army.forEach(a => {
                    if (!a || (a.star | 0) !== star) return;
                    (groups[a.cardId] = groups[a.cardId] || []).push(a);
                });
                Object.keys(groups).forEach(id => {
                    const list = groups[id].filter(a => army.indexOf(a) >= 0);
                    if (list.length < 3) return;
                    const three = list.slice(0, 3), items = [];
                    three.forEach(a => {
                        (a.items || []).forEach(x => items.push(x));
                        const i = army.indexOf(a);
                        if (i >= 0) army.splice(i, 1);
                    });
                    army.push({ cardId: id, star: star + 1, items: items.slice(0, 3) });
                    changed = true;
                });
            }
        }
    }
    function gbAiPickScore(army, card) {
        if (!card) return -1e9;
        const ids = army.map(a => a.cardId);
        const counts = gbAiTraitCounts(ids);
        const isNew = ids.indexOf(card.id) < 0;
        let s = (card.cost || 0) * 1.3 + gbAiCardPower(card, 1) * 0.12;
        // 合成优先:某个星级已经有两张,再来一张就能合
        let pairStar = 0;
        [1, 2].forEach(st => {
            const cnt = army.filter(a => a.cardId === card.id && (a.star | 0) === st).length;
            if (cnt >= 2) pairStar = st;
        });
        if (pairStar) s += 40;                     // 马上能合成,优先级很高
        const same = army.filter(a => a.cardId === card.id);
        if (!pairStar) {
            if (same.length === 1) s += 6;
            else if (same.length >= 3) s -= 5;     // 已经够多,别死磕
        }
        if (same.some(a => (a.star | 0) >= 2)) s -= 6;   // 已经有了高星版
        if (isNew) s += 3;                         // 鼓励拓宽阵容
        Object.keys(GB_TRAITS).forEach(k => {
            const def = GB_TRAITS[k];
            if (!gbTraitMember(def, card)) return;
            const tiers = def.tiers || [];
            const before = counts[k], after = isNew ? counts[k] + 1 : counts[k];
            if (gbAiTierOf(tiers, after) > gbAiTierOf(tiers, before)) s += 22;   // 正好跨档
            else if (isNew) {
                const next = tiers.find(t => t > before);
                s += (next && before === next - 1) ? 8 : 2;                       // 差一个就跨档
            }
        });
        return s + Math.random() * 3;
    }
    // AI 买 n 张卡:费用上限随回合涨,越贵越优先;并自动三合一
    // wallet:带 gold 字段的对象(传了就扣金币,不够就买不起)
    function gbAiBuyCopies(army, round, n, wallet) {
        if (!Array.isArray(army)) army = [];
        const rd = round || 1;
        const cap = Math.min(13, 1 + rd);
        const _hasWallet = !!(wallet && typeof wallet.gold === 'number');
        // 留一点本金吃利息(不把金币花到底)
        const _reserve = _hasWallet ? Math.max(0, wallet.reserve || 0) : 0;
        // AI 用自己的池子:只排除「它自己」已 3 星的卡,不受玩家三星影响
        const _aiMaxed = gbArmyMaxedSet(army);
        const pool = gbPoolCards(_aiMaxed).filter(c => (c.cost || 0) <= cap);
        if (rd >= 6) {
            const hasSum = army.some(a => {
                const c = gbAiCardById(a.cardId);
                return c && (c.summon || c.leisiSpawn || c.tankSpawn);
            });
            // 第 8 回合起保底带一张亲卫队卡,之前低概率
            if (!hasSum && (rd >= 8 || Math.random() < GB_AI_SUMMON_CHANCE)) {
                const sp = gbSummonPoolCards(_aiMaxed);
                if (sp.length) gbAiAddCard(army, pickRandom(sp).id);
            }
        }
        for (let i = 0; i < n; i++) {
            let best = null, bestScore = -1e9;
            pool.forEach(c => {
                if (_hasWallet && gbCostOf(c) > wallet.gold - _reserve) return;   // 买不起或会花光本金
                const sc = gbAiPickScore(army, c);
                if (sc > bestScore) { bestScore = sc; best = c; }
            });
            if (!best) break;
            if (_hasWallet) wallet.gold = Math.max(0, wallet.gold - gbCostOf(best));
            gbAiAddCard(army, best.id);
            gbAiMergeArmy(army);
        }
        // 阵容超员:卖掉最弱的(带装备的加权保留;卖掉的装备回收)
        while (army.length > GB_AI_ROSTER_MAX) {
            let wi = -1, wv = Infinity;
            army.forEach((a, i) => {
                let v = gbAiCardPower(gbAiCardById(a.cardId), a.star) + (a.items || []).length * 4;
                // 正在凑三合一的卡不卖
                const dup = army.filter(b => b.cardId === a.cardId && (b.star | 0) === (a.star | 0)).length;
                if (dup >= 2) v += 40;
                if (v < wv) { wv = v; wi = i; }
            });
            if (wi < 0) break;
            const gone = army.splice(wi, 1)[0];
            if (gone && Array.isArray(gone.items) && gone.items.length) {
                if (!Array.isArray(GB._aiReclaim)) GB._aiReclaim = [];
                gone.items.forEach(x => GB._aiReclaim.push(x));
            }
        }
        return army;
    }
    // 上场阵容:战力优先 + 能凑羁绊档的优先
    function gbAiBestLineup(army, count) {
        const picked = [], rest = (army || []).slice();
        while (picked.length < count && rest.length) {
            let bi = -1, bv = -1e9;
            rest.forEach((a, i) => {
                const card = gbAiCardById(a.cardId);
                if (!card) return;
                let v = gbAiCardPower(card, a.star) * 3 + (a.items || []).length * 2;
                v += gbAiTraitBonus(picked.map(x => x.cardId), a.cardId) * 8;
                if (v > bv) { bv = v; bi = i; }
            });
            if (bi < 0) break;
            picked.push(rest.splice(bi, 1)[0]);
        }
        return picked;
    }
    // 装备给谁:近战堆防御、远程/高攻打输出
    function gbAiItemScore(id, card, star) {
        const d = gbItemDef(id);
        if (!d) return 0;
        if (!card) return 1;
        const atk = gbAtkBase(card) * (STAR_MULT[star] || 1);
        const melee = (card.attackRange || 1) <= 1;
        let s = 1;
        s += (d.atk || 0) * (melee ? 0.6 : 1.0);
        s += (d.atkSpd || 0) * (atk >= 4 ? 14 : 6);
        s += (d.skillPct || 0) * (card.spell ? 8 : 3);
        s += (d.hpPct || 0) * 9;
        s += (d.armor || 0) * (melee ? 1.1 : 0.5);
        s += (d.range || 0) * ((card.attackRange || 1) >= 4 ? 2.2 : 0.8);
        s += (d.energy || 0) * 1.2;
        s += (d.movePct || 0) * (melee ? 4 : 1.5);
        return s;
    }
    function gbAiEquipArmy(army, bag) {
        if (!Array.isArray(army) || !army.length) return;
        if (!Array.isArray(bag) || !bag.length) return;
        while (bag.length) {
            const id = bag.shift();
            const def = gbItemDef(id);
            let target = null, best = -1e9;
            army.forEach(a => {
                const list = Array.isArray(a.items) ? a.items : (a.items = []);
                if (list.length >= 3) return;
                const card = gbAiCardById(a.cardId);
                let s = gbAiItemScore(id, card, a.star || 1);
                if (def && def.base) {
                    const pi = list.findIndex(x => { const o = gbItemDef(x); return o && o.base; });
                    if (pi >= 0 && GB_RECIPES[[id, list[pi]].slice().sort().join('+')]) s += 5;  // 能合成成品件
                }
                if (s > best) { best = s; target = a; }
            });
            if (!target) { bag.unshift(id); break; }
            const list = target.items;
            if (def && def.base) {
                const pi = list.findIndex(x => { const o = gbItemDef(x); return o && o.base; });
                if (pi >= 0) {
                    const combo = GB_RECIPES[[id, list[pi]].slice().sort().join('+')];
                    if (combo) { list.splice(pi, 1); list.push(combo); continue; }
                }
            }
            list.push(id);
        }
    }
    // 单挑每回合:买卡 + 收 1 件基础装备 + 自动分配(优先给上场的 8 个)
    // AI 也要吃利息:每回合 6 + min(4, 回合) + 持有金币的 10%(向下取整),和玩家同一套规则
    function gbAiRoundIncome() {
        const base = 6 + Math.min(4, GB.round || 1);
        const add = (holder) => {
            if (!holder) return;
            if (typeof holder.gold !== 'number') holder.gold = 10;
            // 利息和玩家同一套规则:持有金币的 10%,每回合最多 50
            holder.gold += base + Math.min(50, Math.floor(holder.gold * 0.1));
        };
        if (gbIs8p()) {
            (GB.players || []).forEach(p => { if (p && !p.human && p.alive) add(p); });
        } else {
            if (typeof GB.aiGold !== 'number') GB.aiGold = 10;
            GB.aiGold += base + Math.min(50, Math.floor(GB.aiGold * 0.1));
        }
    }

    function gbAiRosterRound() {
        if (!Array.isArray(GB.aiArmy)) GB.aiArmy = [];
        const rd = GB.round || 1;
        if (typeof GB.aiGold !== 'number') GB.aiGold = 10;
        const wallet = { gold: GB.aiGold, reserve: Math.min(50, 8 + 3 * rd) };
        gbAiBuyCopies(GB.aiArmy, rd, 2 + Math.min(3, Math.floor(rd / 3)), wallet);
        GB.aiGold = Math.max(0, wallet.gold);
        if (!Array.isArray(GB.aiItemBag)) GB.aiItemBag = [];
        // 卖掉的单位装备回收进装备池
        if (Array.isArray(GB._aiReclaim) && GB._aiReclaim.length) {
            GB._aiReclaim.splice(0).forEach(x => GB.aiItemBag.push(x));
        }
        if (GB.aiItemBag.length < 8) GB.aiItemBag.push(gbRandomBaseList(1)[0]);
        const lineup = gbAiBestLineup(GB.aiArmy, Math.min(MAX_BOARD, 3 + rd));
        const rest = GB.aiArmy.filter(a => lineup.indexOf(a) < 0);
        gbAiEquipArmy(lineup.concat(rest), GB.aiItemBag);
    }

    function gbAiPlaceUnits() {
        // AI 召唤类卡(雷斯/典狱长/渡鸦/德穆兰)也要带亲卫队/战车:
        // 先把我方部队全部摆完,再统一召唤,避免召唤物占住后面要摆的格子
        const _aiPlaced = [];
        // 亲卫队/战车要趁格子还空着立刻召唤:如果等到整队摆完再召唤,邻近格子常被占掉
        const _aiSummon = (u, idx) => {
            if (!u) return;
            if (!(u.summon || u.leisiSpawn || u.tankSpawn)) return;
            u._gbAiKey = 'ai_' + (u.team || 'blue') + '_' + (GB.round || 0) + '_' + idx;
            try { gbDeploySummonEffects(u); } catch (e) {}
        };
        // 8 人军争:对手用自己的真实部队(和军争列表里的那支队伍一致)
        if (gbIs8p()) {
            const opp = gbPlayerById(GB.opponent);
            if (opp && Array.isArray(opp.army) && opp.army.length) {
                const used = new Set();
                // 亲卫队卡排到前面先摆,棋盘更空,亲卫队不容易被格住
                const _army = opp.army.slice()
                    .sort((a, b) => {
                        const isSum = x => {
                            const c = cardLibrary.find(cc => cc.id === x.cardId);
                            return c && (c.summon || c.leisiSpawn || c.tankSpawn) ? 1 : 0;
                        };
                        return isSum(b) - isSum(a);
                    })
                    .slice(0, MAX_BOARD);
                _army.forEach(a => {
                    const card = cardLibrary.find(c => c.id === a.cardId);
                    if (!card) return;
                    // 亲卫队卡要求左右至少一个可召唤的格子,否则亲卫队会被挤掉
                    const _needNb = !!(card.summon || card.leisiSpawn || card.tankSpawn);
                    const _freeAt = (rr, cc) => rr >= 0 && rr < SIZE && cc >= 0 && cc < SIZE
                        && !used.has(rr + ',' + cc)
                        && !gameState.units.some(u => u.row === rr && u.col === cc)
                        && !isBlueBase(rr, cc) && !isRedBase(rr, cc);
                    let r = -1, c = -1, guard = 0;
                    while (guard++ < 400) {
                        const rr = ZONE.blue[0] + Math.floor(Math.random() * (ZONE.blue[1] - ZONE.blue[0] + 1));
                        const cc = Math.floor(Math.random() * SIZE);
                        if (used.has(rr + ',' + cc)) continue;
                        if (gameState.units.some(u => u.row === rr && u.col === cc)) continue;
                        if (_needNb && !_freeAt(rr, cc - 1) && !_freeAt(rr, cc + 1)) continue;
                        r = rr; c = cc; break;
                    }
                    if (r < 0) return;
                    used.add(r + ',' + c);
                    const unit = createUnitFromCard(gbScaledCard(card, a.star || 1), 'blue', r, c);
                    unit._gbStar = a.star || 1;
                    unit.team = 'blue';
                    gbApplyCardAtkInterval(unit);
                    gbApplyCardGbTweaks(unit);
                    if (Array.isArray(a.items) && a.items.length) unit._gbItems = a.items.slice();
                    gameState.units.push(unit);
                    renderUnit(unit);
                    _aiPlaced.push(unit);
                    _aiSummon(unit, _aiPlaced.length - 1);
                });
                return;
            }
        }
        // 单挑:用持久阵容(买卡/合成/羁绊/装备都在 gbAiRosterRound 里做)
        const _lineup = gbAiBestLineup(GB.aiArmy || [], Math.min(MAX_BOARD, 3 + GB.round));
        const count = Math.max(1, _lineup.length);
        let placed = 0, guard = 0;
        while (placed < count && guard < 500) {
            guard++;
            const r = ZONE.blue[0] + Math.floor(Math.random() * (ZONE.blue[1] - ZONE.blue[0] + 1));
            const c = Math.floor(Math.random() * SIZE);
            if (gameState.units.some(u => u.row === r && u.col === c)) continue;
            const slot = _lineup[placed];
            const card = slot ? gbAiCardById(slot.cardId) : null;
            if (!card) break;
            if (card.summon || card.leisiSpawn || card.tankSpawn) {
                const freeAt = (rr, cc) => rr >= 0 && rr < SIZE && cc >= 0 && cc < SIZE
                    && !gameState.units.some(u => u.row === rr && u.col === cc)
                    && !isBlueBase(rr, cc) && !isRedBase(rr, cc);
                if (!freeAt(r, c - 1) && !freeAt(r, c + 1) && guard < 480) continue;
            }
            const star = slot.star || 1;
            const unit = createUnitFromCard(gbScaledCard(card, star), 'blue', r, c);
            unit._gbStar = star;
            unit.team = 'blue';
            gbApplyCardAtkInterval(unit);
            gbApplyCardGbTweaks(unit);
            if (Array.isArray(slot.items) && slot.items.length) unit._gbItems = slot.items.slice();
            gameState.units.push(unit);
            renderUnit(unit);
            _aiSummon(unit, placed);
            _aiPlaced.push(unit);
            placed++;
        }
    }

    // ---------- 战斗 ----------
    function gbStartCombat() {
        if (GB._hexOpen) { toast('先选一个海克斯'); return; }
        if (GB.phase !== 'prep') return;
        if (gbPlaceCount() === 0) { toast('至少先放一个单位'); return; }
        GB.phase = 'combat';
        gbTimerSet(GB_COMBAT_MS);
        gbSyncCellMetrics();
        // 新一场战斗:旧炸弹全部作废(引信按战斗 id 判定)
        gameState._gbBattleId = (gameState._gbBattleId || 0) + 1;
        gameState.skeletonBombs = [];
        try { if (typeof renderSkeletonBombs === 'function') renderSkeletonBombs(); } catch (e) {}
        GB.selectedKey = null;
        GB.heroSelected = false;
        gbClearHighlight();
        // 记下开战前我方站位(名字+星级+格子),下一回合准备阶段原样还原
        try {
            GB.layout = gbMinions('red').filter(u => u._gbKey).map(u => ({
                key: u._gbKey, row: u.row, col: u.col, star: u._gbStar || 1
            }));
            // 拆分型卡(加速部队特勤组/三个火枪手/精英哥布林)本体在部署时就被拆掉了,
            // 棋盘上找不到带 _gbKey 的单位,用部署时记下的位置补一条,下一回合照样还原
            try {
                const _benchKeys = gbBenchEntries();
                Object.keys(GB.used || {}).forEach(k => {
                    if (!GB.used[k]) return;
                    if (GB.layout.some(it => it && it.key === k)) return;
                    if (!_benchKeys.some(e => e.key === k)) return;
                    const p = GB.deployPos && GB.deployPos[k];
                    if (!p) return;
                    GB.layout.push({ key: k, row: p.row, col: p.col, star: p.star || 1 });
                });
            } catch (e) {}
            const _rh = gbHeroOf('red');
            GB.heroPos = _rh ? { r: _rh.row, c: _rh.col } : null;
        } catch (e) {}
        gbAiPlaceUnits();
        // 海克斯:属性类先上,再叠羁绊(避免被羁绊覆写)
        try { gbRefreshHexState(); } catch (e) {}
        try { gbApplyHexStatsAll('red'); } catch (e) {}
        try { gbApplyHexStatsAll('blue'); } catch (e) {}   // 8 人军争:对手也有海克斯
        try { gbHexShelter('red'); } catch (e) {}
        try { gbHexShelter('blue'); } catch (e) {}
        GB._combatStartAt = Date.now();
        GB._hexBurstFired = false;
        // 新一场战斗:直升机掉落与标记复位,尚博勒子弹补满
        GB._heliDrop = {};
        try {
            (gameState.units || []).forEach(x => {
                if (!x) return;
                if (x.cardId === 'blue_eagle_heli') x._heliDropDone = false;
                if (x.shangbole) { x._spOutOfAmmo = false; x._spAmmo = gbSpAmmoMax(x); }
            });
        } catch (e) {}
        // 上一场残留的哥布林旗帜清掉(旗帜只在战斗中 3 秒有效)
        try {
            if (Array.isArray(gameState.flags) && gameState.flags.length) {
                gameState.flags = [];
                if (typeof renderGoblinFlags === 'function') renderGoblinFlags();
            }
        } catch (e) {}
        // 死战不退:每场战斗每单位只触发一次,开战清标记
        gameState.units.forEach(u => { if (u) u._hexLastStand = false; });
        // 天鹰火炮:新一场战斗从头判定开启条件
        gameState.units.forEach(u => { if (u && u.eagleArtillery) { u._gbEagleOn = false; u._gbEagleNextAt = 0; } });
        // 猕猴桃:清掉上一场的金箍棒
        gameState.units.forEach(u => { if (u && u.kiwi) { u._gbStaff = null; u._gbAtkAt = 0; } });
        // 精英冰人:新一场战斗冷却重置
        gameState.units.forEach(u => { if (u && u.eliteIce) { u._gbIceUntil = 0; u._gbIceCdUntil = 0; u._iceSkillActive = false; } });
        try { document.querySelectorAll('.gb-kiwi-staff').forEach(e => e.remove()); } catch (e) {}
        // 时空裂隙:开战 12 秒后第一次
        GB._hexTimesplitNext = Date.now() + 12000;
        gameState._gbSplash = null;
        // 卡面专属攻击间隔(吹箭 1 秒 / 约瑟夫 / 厂长):每回合先按卡面重置,再让羁绊与装备在它基础上缩放
        gameState.units.forEach(u => { try { gbApplyCardAtkInterval(u); } catch (e) {} });
        // 羁绊的附加层每场重算:先清掉上一场残留(忍者技能暴击 / 巨兽护盾档位 / 亡灵档位与复活标记)
        gameState.units.forEach(u => {
            if (!u) return;
            u._gbSkillCrit = 0;
            u._gbSkillCritMult = 0;
            u._gbSkillPen = 0;
            u._gbMonsterTier = 0;
            u._gbShieldDR = 0;
            u._gbMonsterRefund = false;
            u._gbUndeadTier = 0;
            u._gbUndeadBuffed = false;
            u._gbRevived = false;
            u._gbFireExecPct = 0;
            u._gbFireExecHeal = false;
            u._049Used = false;          // SCP-049:每场战斗重新获得一次击杀名额(1/2/3 星 = 1/2/3 个)
            u._049KillCount = 0;
            u._gbFrogBusy = false;      // 雷电蛙:开战清掉上一场的光球锁定
            u._gbFrog = null;
            u._gbFrogNextAt = 0;
        });
        // 上一场残留的 SCP-049 转化单位与未完成转化
        try { gb049Clear(); } catch (e) {}
        // 羁绊:双方各自按上场的不同卡数生效
        gbApplyTraits('red');
        gbApplyTraits('blue');
        // 阿萨拉:开战援军(在羁绊之后召唤,援军本身不吃羁绊)
        try { gbSummonAsalaSquad('red'); } catch (e) {}
        try { gbSummonAsalaSquad('blue'); } catch (e) {}
        // 装备:以「羁绊 + 海克斯」之后的数值为基线,最后叠
        gameState.units.forEach(u => {
            if (!u) return;
            u._itemBase = null;
            u._gbShield = 0;
            u._gbShieldDR = 0;
            u._sterakUsed = false;
            try { gbShieldVisual(u); } catch (e) {}
        });
        try { gbApplyAllItemStats('red'); } catch (e) {}
        try { gbApplyAllItemStats('blue'); } catch (e) {}
        // SCP-049:装备/海克斯重算完再统一把「无限」写死,避免被基线数值覆盖
        try {
            gameState.units.forEach(u => {
                if (!gbIs049(u)) return;
                u._gbImmortal = false;   // 先关掉再改数值,不然 currentHp 的 setter 会把降血挡回去
                u.attack = 9999;
                u.maxHp = 9999;
                u.currentHp = 9999;
                u.moveRange = 5;
                u.attackRange = 2;
                u._gbImmortal = true;
                try { updateUnitHp(u); } catch (e) {}
            });
        } catch (e) {}
        // 巨兽:开战护盾(按最大生命 20%/30%/40%),盾在时额外 10% 免伤
        try { gbApplyMonsterShield(); } catch (e) {}
        // 空军:开局随机吹飞敌方单位(2 档起,直接消失、不算阵亡);双方各结算自己的空军羁绊
        try { gbAirforceBlowAway('red'); } catch (e) {}
        try { gbAirforceBlowAway('blue'); } catch (e) {}
        // 黑绝:开战自动附身(上一场"不能再附身"的锁清掉)
        gameState.units.forEach(u => { if (u) u._gbPossessLocked = false; });
        try { gbZetsuAutoPossess('red'); } catch (e) {}
        try { gbZetsuAutoPossess('blue'); } catch (e) {}
        gameState.attackedUnits.clear();
        gameState.moveUsed = {};
        GB.tickCount = 0;
        GB._nitroNext = 0;
        gameState.units.forEach(u => {
            u._gbAtkAt = 0;
            u._aiSkilledThisTurn = false;
            u._gbSkillNext = 0;
            u._gbAiNext = 0;
            u._aiSkillSlot = null;
            if (u._skillReady) u._skillReady = {};
            u._gbMoveAcc = 0;
            u._doriaS1Used = false;
            u._bombUsed = false;
            u._madaraS1Used = false;
            u._shinraUsed = false;
            if (u.witch || u.nightWitch) u._gbSummonNext = Date.now() + 2000;
            if (u.cardId === 'madara') {
                u.madaraEnergy = u.madaraMaxEnergy || 4;
                u._gbMadaraStage = 0;
                u._gbPoJunAt = 0;
                u._gbSpinUntil = 0;
                u._gbMusouAtk = false;
            }
            // 疯狂大炮:每回合一次的「炮击英雄」
            u._ccHeroAttacked = false;
            u._ccBaseAttacked = false;
            // 小王子:每回合开始重置攻速(从 1900ms 重新攒)
            if (u.prince) { u._gbPrinceSince = Date.now(); u._gbPrincePos = u.row + ',' + u.col; }
        });
        gbRender();
        GB.combatTimer = setInterval(gbTick, 380);
        // 小王子:满攻速是 400ms,380ms 的主循环不够细,单独开一个 100ms 的快表处理他的普攻
        try { clearInterval(GB.princeTimer); } catch (e) {}
        GB.princeTimer = null;
        try { gbEnsurePrinceTimer(); } catch (e) {}
        // 地狱塔: 0.5 秒一烧 + 光束渐变,单独一个 100ms 表
        try { clearInterval(GB.infernoTimer); } catch (e) {}
        GB.infernoTimer = setInterval(() => { try { gbInfernoTick(); } catch (e) {} }, 100);
    }

    // 场上有小王子时才开快表(塔上主循环只有 380ms,打不到 400ms 的节奏)
    function gbEnsurePrinceTimer() {
        if (GB.princeTimer) return;
        const isFast = u => !!(u && (u.prince || u.cardId === 'blowdart_goblin' || (u.cardId === 'madara' && u.inMusou)));
        if (!gameState.units.some(u => isFast(u) && !u._removing && u.currentHp > 0)) return;
        GB.princeTimer = setInterval(() => {
            if (!GB.active || GB.phase !== 'combat') return;
            gameState.units.forEach(u => {
                if (!isFast(u) || u._removing || u.currentHp <= 0) return;
                try { if (!gbBlocked(u)) gbTryAttack(u); } catch (e) {}
            });
        }, 100);
    }

    // ---------- 地狱塔:0.5 秒一次灼烧,伤害 1→10(一星)拉满 6 秒,光束跟着变粗 ----------
    const GB_INF_TICK_MS = 500;     // 每 0.5 秒烧一次
    const GB_INF_RAMP_MS = 6000;    // 从 1 点到 10 点用 6 秒
    const GB_INF_MAX_DMG = 10;      // 一星满强度伤害
    const GB_INF_STAR_MUL = [1, 1.5, 2];
    const GB_INF_BEAM_BASE = 3;     // 起始光束粗度(px),最粗 3 倍

    function gbInfernoTick() {
        if (!GB.active || GB.phase !== 'combat') return;
        const now = Date.now();
        gameState.units.forEach(u => {
            if (!u || !u.infernoTower || u._removing || u.currentHp <= 0 || u.ghost) return;
            const range = Math.max(1, u.attackRange || 4);
            let t = u._gbInfTarget ? gameState.units.find(x => x.id === u._gbInfTarget) : null;
            const ok = t && !t._removing && t.currentHp > 0 && t.team !== u.team && !t.ghost && !t._gbHero
                && Math.max(Math.abs(t.row - u.row), Math.abs(t.col - u.col)) <= range;
            if (!ok) {
                // 换目标(或目标没了):伤害回到 1,重新开始叠
                const near = gbNearestFoe(u, range);
                if (!near) {
                    u._gbInfTarget = null;
                    u._gbInfT = 0;
                    gbInfernoBeamClear(u);
                    return;
                }
                t = near;
                u._gbInfTarget = t.id;
                u._infernoLaserTarget = t.id;
                u._gbInfStart = now;
                u._gbInfNext = now + GB_INF_TICK_MS;
                u._gbInfT = 0;
                u._gbInfStep = 0;   // 换目标:伤害回到 1
            }
            const prog = u._gbInfStart ? Math.min(1, (now - u._gbInfStart) / GB_INF_RAMP_MS) : 0;
            u._gbInfT = prog;
            gbInfernoBeam(u, t, prog);
            if (now < (u._gbInfNext || 0)) return;
            // 第 1 次灼烧就是 1 点,之后每 0.5 秒涨一档,第 13 次(正好 6 秒)到 10 点
            const step = u._gbInfStep = (u._gbInfStep || 0) + 1;
            // 按起始时间排下一次,避免 100ms 表的漂移把节奏拖慢
            u._gbInfNext = (u._gbInfStart || now) + (step + 1) * GB_INF_TICK_MS;
            const dprog = Math.min(1, (step - 1) / 12);
            const mul = GB_INF_STAR_MUL[Math.max(0, Math.min(2, (u._gbStar || 1) - 1))] || 1;
            const dmg = Math.max(1, Math.round((1 + (GB_INF_MAX_DMG - 1) * dprog) * mul));
            gbInfernoHit(u, t, dmg);
        });
    }

    // 地狱塔灼烧:真实伤害,无视护甲
    function gbInfernoHit(u, t, dmg) {
        if (!t || t._removing || t.currentHp <= 0) return;
        t.currentHp -= dmg;
        try { updateUnitHp(t); } catch (e) {}
        try { showCritText(t.row, t.col, '-' + dmg); } catch (e) {}
        if (t.currentHp <= 0) { try { removeUnit(t); } catch (e) {} }
    }

    // 光束:同一根 div 只改尺寸,不重建(每 100ms 刷一次也不卡)
    function gbInfernoBeam(u, t, prog) {
        if (!t) return;
        const board = document.getElementById('gameBoard');
        if (!board) return;
        if (typeof cellCenterPx !== 'function') return;
        const p1 = cellCenterPx(u.row, u.col);
        const p2 = cellCenterPx(t.row, t.col);
        const dx = p2.x - p1.x, dy = p2.y - p1.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        const thick = GB_INF_BEAM_BASE * (1 + 2 * (prog || 0));
        let el = u._gbBeamEl;
        if (!el || !el.parentNode) {
            el = document.createElement('div');
            el.className = 'inferno-laser gb-inferno-laser';
            board.appendChild(el);
            u._gbBeamEl = el;
        }
        el.style.left = p1.x + 'px';
        el.style.top = (p1.y - thick / 2) + 'px';
        el.style.width = len + 'px';
        el.style.height = thick.toFixed(1) + 'px';
        el.style.transform = 'rotate(' + (Math.atan2(dy, dx) * 180 / Math.PI) + 'deg)';
        el.style.transformOrigin = '0 50%';
    }

    function gbInfernoBeamClear(u) {
        if (u && u._gbBeamEl) {
            try { if (u._gbBeamEl.parentNode) u._gbBeamEl.parentNode.removeChild(u._gbBeamEl); } catch (e) {}
            u._gbBeamEl = null;
        }
        if (u) { u._infernoLaserTarget = null; }
    }
    window.gbInfernoTick = gbInfernoTick;
    window.gbClearBattleFx = gbClearBattleFx;
    // 把棋盘上所有非格子/非单位的叠加层清掉(录制切阵容时用)
    window.gbPurgeFxLayers = function () {
        try {
            const board = document.getElementById('gameBoard');
            if (!board) return;
            Array.prototype.slice.call(board.children).forEach(el => {
                if (!el || !el.classList) return;
                if (el.classList.contains('cell')) return;
                if (el.id === 'gbAmbient') return;   // 氛围层是常驻的,不清
                el.remove();
            });
            Array.prototype.slice.call(board.querySelectorAll('.cell')).forEach(c => {
                Array.prototype.slice.call(c.children).forEach(ch => {
                    if (!ch || !ch.classList) return;
                    if (ch.classList.contains('unit')) return;
                    ch.remove();
                });
            });
            gameState._meteorAnimating = false;
            gameState._chibakuAnimating = false;
            gameState._gbSplash = null;
        } catch (e) {}
    };

    // 全产产没有大本营:疯狂大炮每回合的「第一次直击」改为直接轰对面英雄
    function gbCannonHeroStrike(u) {
        if (!u || !u.crazyCannon || u._ccHeroAttacked) return false;
        u._ccHeroAttacked = true;
        const foeTeam = u.team === 'red' ? 'blue' : 'red';
        const hero = gbHeroOf(foeTeam);
        if (!hero) return false;
        const dmg = 1;   // 对英雄固定 1 伤(不吃攻击力/近战值/装备加成)
        if (foeTeam === 'blue') GB.aiHp = Math.max(0, GB.aiHp - dmg);
        else GB.hp = Math.max(0, GB.hp - dmg);
        if (typeof heroHpOverride === 'function') heroHpOverride(hero, foeTeam === 'blue' ? GB.aiHp : GB.hp);
        else hero.currentHp = foeTeam === 'blue' ? GB.aiHp : GB.hp;
        try { updateUnitHp(hero); } catch (e) {}
        try { showCritText(hero.row, hero.col, '-' + dmg); } catch (e) {}
        try { showHeroDeployText(u, '炮击英雄', '#e74c3c', 900); } catch (e) {}
        gbCannonShotFx(u, hero);
        try { gbRenderTop(); } catch (e) {}
        if (GB.hp <= 0 || GB.aiHp <= 0) { gbFinishRound(); return true; }
        return true;
    }

    // 炮弹飞行特效(从大炮格飞向英雄格)
    function gbCannonShotFx(u, hero) {
        const board = document.getElementById('gameBoard');
        if (!board || !hero) return;
        const cA = gameState.board[u.row] && gameState.board[u.row][u.col];
        const cB = gameState.board[hero.row] && gameState.board[hero.row][hero.col];
        if (!cA || !cB) return;
        const cs = cA.offsetWidth || 48;
        const ax = cA.offsetLeft + cs / 2;
        const ay = cA.offsetTop + cs / 2;
        const bx = cB.offsetLeft + cs / 2;
        const by = cB.offsetTop + cs / 2;
        const shell = document.createElement('div');
        shell.className = 'gb-cannon-shell';
        shell.style.left = ax + 'px';
        shell.style.top = ay + 'px';
        board.appendChild(shell);
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                shell.style.left = bx + 'px';
                shell.style.top = by + 'px';
            });
        });
        setTimeout(() => {
            const burst = document.createElement('div');
            burst.className = 'gb-cannon-burst';
            burst.style.left = bx + 'px';
            burst.style.top = by + 'px';
            board.appendChild(burst);
            setTimeout(() => burst.remove(), 420);
            shell.remove();
        }, 430);
    }

    // 液氮领域:全产产没有回合结束,改为每 2 秒冻一次领域内敌人(每次 2 秒)
    function gbNitroTick() {
        if (!gameState.nitroZones || !gameState.nitroZones.length) return;
        const now = Date.now();
        if (GB._nitroNext && now < GB._nitroNext) return;
        GB._nitroNext = now + 2000;
        gameState.nitroZones.forEach(z => {
            gameState.units.forEach(e => {
                if (!e || e.team === z.team || e.ghost || e._removing || e.flying || e.currentHp <= 0) return;
                if (Math.max(Math.abs(e.row - z.row), Math.abs(e.col - z.col)) > 2) return;
                if (e.frozen) return;
                try { if (isImmuneToFreeze(e)) return; } catch (err) {}
                e.frozen = true;
                try { freezeWithGbTimer(e, 2000); } catch (err) {}
                try { updateFrozenVisual(e); } catch (err) {}
                try { notifyWinterSquash(e); } catch (err) {}
            });
        });
    }

    // 精英冰人/精英骑士:全产产里没有回合切换,定时解除冰冻与嘲讽
    function gbExpireTimedEffects() {
        const now = Date.now();
        gameState.units.forEach(u => {
            if (!u) return;
            if (u._gbFrozenUntil && now >= u._gbFrozenUntil) {
                u._gbFrozenUntil = 0;
                if (u.frozen) { u.frozen = false; try { updateFrozenVisual(u); } catch (e) {} }
            }
            // 黑棒:全产产没有回合切换,按固定 3 秒自动拔出
            if (u._blackRod && u._gbBlackRodUntil && now >= u._gbBlackRodUntil) {
                u._gbBlackRodUntil = 0;
                try { clearBlackRod(u); } catch (e) {
                    u._blackRod = false;
                    try {
                        const _c = gameState.board[u.row] && gameState.board[u.row][u.col];
                        if (_c) _c.querySelectorAll('.black-rod').forEach(el => el.remove());
                    } catch (e2) {}
                }
            }
            // 树木缠绕:固定 3 秒后自动解除(连带解除同时施加的定身)
            if (u.treeBound && u._gbTreeBindUntil && now >= u._gbTreeBindUntil) {
                u._gbTreeBindUntil = 0;
                u.treeBound = false;
                u.treeBoundTurns = 0;
                try { updateTreeVisual(u); } catch (e) {}
            }
            if (u.stunned && u._gbStunUntil && now >= u._gbStunUntil) {
                u._gbStunUntil = 0;
                u.stunned = false;
                u.stunnedTurns = 0;
            }
            // 击倒:全产产没有回合,按时长自动站起来(杨戬韧性会缩短)
            if (u._knockedDown && u._gbKnockUntil && now >= u._gbKnockUntil) {
                u._gbKnockUntil = 0;
                u._knockedDown = false;
                try {
                    const kel = gameState.board[u.row] && gameState.board[u.row][u.col] ? gameState.board[u.row][u.col].querySelector('.unit') : null;
                    if (kel) kel.classList.remove('knocked-down');
                } catch (e) {}
            }
            // 致盲(加百列震慑):全产产没有回合切换,按秒恢复,否则会永久不出手
            if ((u._blindedTurns || 0) > 0 && u._gbBlindUntil && now >= u._gbBlindUntil) {
                u._gbBlindUntil = 0;
                u._blindedTurns = 0;
                try {
                    const bel = gameState.board[u.row] && gameState.board[u.row][u.col] ? gameState.board[u.row][u.col].querySelector('.unit') : null;
                    if (bel) bel.classList.remove('gb-blinded');
                } catch (e) {}
            }
            // 麻醉(特工):同样按秒醒来
            if (u._asleep && u._gbSleepUntil && now >= u._gbSleepUntil) {
                u._gbSleepUntil = 0;
                u._asleep = false;
                try { clearSleepZzz(u); } catch (e) {}
                try {
                    const sel = gameState.board[u.row] && gameState.board[u.row][u.col] ? gameState.board[u.row][u.col].querySelector('.unit') : null;
                    if (sel) sel.classList.remove('asleep');
                } catch (e) {}
            }
            // 巡视者咬住:全产产没有回合切换,按 3 秒自动松口
            if (u.grabbed && u._gbGrabUntil && now >= u._gbGrabUntil) {
                u._gbGrabUntil = 0;
                u.grabbed = null;
                try { updateGrabVisual(u); } catch (e) {}
            }
            if (u._gbKaiUltUntil && now >= u._gbKaiUltUntil) {
                u._gbKaiUltUntil = 0;
                if (u.kaiUltActive) {
                    u.kaiUltActive = false;
                    u.kaiUltDuration = 0;
                    u.armor = Math.max(0, (u.armor || 0) - (u.kaiUltArmor || 0));
                    u.attack = Math.max(0, (u.attack || 0) - (u.kaiUltAttack || 0));
                    const _hp = u.kaiUltHp || 0;
                    u.maxHp = Math.max(1, (u.maxHp || 1) - _hp);
                    u.currentHp = Math.min(u.currentHp, u.maxHp);
                    u.critChance = 0.5;
                    u.kaiUltCooldown = 1;
                    try { updateUnitHp(u); } catch (e) {}
                    const _ue = gameState.board[u.row] && gameState.board[u.row][u.col] ? gameState.board[u.row][u.col].querySelector('.unit') : null;
                    if (_ue) _ue.classList.remove('kai-ult');
                }
            }
            if (u.eliteKnight && u._gbTauntUntil && now >= u._gbTauntUntil) {
                u._gbTauntUntil = 0;
                u._tauntActive = false;
                try {
                    gameState.knightZones = (gameState.knightZones || []).filter(z => z.owner !== u.id);
                    renderKnightZones();
                } catch (e) {}
            }
        });
    }

    // 召唤类单位:开战 2 秒首次召唤,之后每 6 秒一次(全产产没有回合)
    function gbTickSummons() {
        const now = Date.now();
        gameState.units.slice().forEach(u => {
            if (!u || u._removing || u.currentHp <= 0) return;
            if (!u.witch && !u.nightWitch) return;
            const _fast = u.team === 'red' && gbHasHex('summonspeed');
            if (!u._gbSummonNext) { u._gbSummonNext = now + (_fast ? 1500 : 2000); return; }
            if (now < u._gbSummonNext) return;
            u._gbSummonNext = now + (_fast ? 4500 : 6000);
            // 防止无限铺场:每个召唤者最多同时 16 只
            const mine = gameState.units.filter(x => x && !x._removing && x.currentHp > 0 && x.summonerId === u.id).length;
            if (mine >= 16) return;
            try {
                if (u.witch) witchSummonSkeletons(u);
                else summonNightBats(u, nightBatOffsets(u, 'turn'));
            } catch (e) { GB.summonErr = String((e && e.message) || e); }
        });
    }

    function gbBlocked(u) {
        if (!u) return true;
        // 克莱尔复活中:不能移动也不能攻击
        if (u._gbGaleReviveUntil && Date.now() < u._gbGaleReviveUntil) return true;
        // 被陨石包裹 / 被地爆天星吸住:整段演出期间不能出手(普攻和技能都停)
        try { if (typeof isUnitHoldLocked === 'function' && isUnitHoldLocked(u)) return true; } catch (e) {}
        return !!(u.frozen || u.stunned || u.treeBound || u._knockedDown || u._asleep || u._blackRod || u.grabbed);
    }

    // 约瑟夫:卡面攻击力是 0,靠「目标最大生命 75% 真伤」输出,单独走一条普攻
    function gbTryJosephAttack(u) {
        const now = Date.now();
        if (now < (u._gbAtkAt || 0)) return false;
        const range = u.attackRange || 2;
        let target = null, best = Infinity, imm = null, immD = Infinity;
        gameState.units.forEach(e => {
            if (!e || e.team === u.team || e.ghost || e._removing || e.currentHp <= 0 || e._gbHero) return;
            if (e.flying) return;   // 不可对空
            const d = Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col));
            if (d > range) return;
            // SCP-049 打不掉:百分比真伤也白费,留作兜底
            if (gbIsImmortalFoe(e)) { if (d < immD) { immD = d; imm = e; } return; }
            if (d < best) { best = d; target = e; }
        });
        if (!target && imm) { target = imm; best = immD; }
        if (!target) return false;
        const dmg = Math.max(1, Math.round((target.maxHp || 1) * 0.75));
        target.currentHp -= dmg;
        try { updateUnitHp(target); } catch (e) {}
        try { showCritText(target.row, target.col, '-' + dmg); } catch (e) {}
        try { showBulletFx(u.row, u.col, target.row, target.col, 'purple', u, target); } catch (e) {}
        u._gbAtkAt = now + (u._gbAtkInterval || GB_JOSEPH_ATK_MS);
        if (target.currentHp <= 0) { try { removeUnit(target); } catch (e) {} }
        return true;
    }

    function gbTryAttack(u) {
        const now = Date.now();
        // 尚博勒:子弹打空就只能普通攻击
        if (u && u.shangbole && u._form && (u._spAmmo || 0) <= 0) {
            try { gbSpEndForm(u, true); } catch (e) {}
        }
        if (now < (u._gbAtkAt || 0)) return false;
        gameState.attackedUnits.delete(u.id);
        let ok = false;
        // 海克斯:爆裂弹头必须在出手前挂上,否则同步结算的伤害事件抓不到
        const _armSplash = gbHexHasFor(u.team, 'explosive');
        if (_armSplash) gameState._gbSplash = { unit: u, until: now + 900, done: false };
        gameState.selectedUnit = u;
        try {
            gameState._gbBasicAtk = true;
            ok = autoAttackOnce(u);
        } catch (e) { ok = false; } finally { gameState._gbBasicAtk = false; }
        gameState.selectedUnit = null;
        if (ok) {
            // 尚博勒:每次出手消耗 1 发子弹,打空后自动退回普通攻击
            if (u.shangbole && u._form) {
                u._spAmmo = Math.max(0, (u._spAmmo || 0) - 1);
                if (u._spAmmo <= 0) { try { gbSpEndForm(u, true); } catch (e) {} }
            }
            let iv = u._gbAtkInterval || GB_BASE_ATK_MS;
            if (u.prince) iv = gbPrinceInterval(u, iv);   // 小王子:站着打越打越快
            u._gbAtkAt = now + iv;
            // 出手瞬间定身:短暂停顿,不能边攻击边移动
            u._gbAtkStopUntil = now + GB_ATK_PAUSE_MS;
        }
        else if (_armSplash) gameState._gbSplash = null;
        return ok;
    }

    // ---- 小王子:站桩攒攻速 ----
    // 起步 1900ms,只要期间没有移动(没换格子),3 秒内线性提到 400ms;一旦移动立即重置
    const GB_PRINCE_BASE = 1900;
    const GB_PRINCE_MIN = 400;
    const GB_PRINCE_RAMP_MS = 3000;
    function gbPrinceReset(u) {
        if (!u || !u.prince) return;
        u._gbPrinceSince = Date.now();
        u._gbPrincePos = u.row + ',' + u.col;
    }
    function gbPrinceInterval(u, baseIv) {
        const base = Math.max(GB_PRINCE_MIN, Math.round(baseIv || GB_PRINCE_BASE));
        const now = Date.now();
        if (!u._gbPrinceSince) { u._gbPrinceSince = now; u._gbPrincePos = u.row + ',' + u.col; }
        const p = Math.min(1, Math.max(0, (now - u._gbPrinceSince) / GB_PRINCE_RAMP_MS));
        return Math.max(GB_PRINCE_MIN, Math.round(base - (base - GB_PRINCE_MIN) * p));
    }
    // 每拍检查是否挪过格子:动过就把攻速重置回起步值
    function gbPrinceTick(u) {
        if (!u || !u.prince) return;
        const pos = u.row + ',' + u.col;
        if (!u._gbPrinceSince || u._gbPrincePos !== pos) {
            u._gbPrinceSince = Date.now();
            u._gbPrincePos = pos;
        }
    }

    // 移动速度:普通模式的“移动距离”在这里换算成“格/秒”,按比例缩放
    const GB_SPEED_PER_MOVE = 0.42;  // 1 点移动距离 ≈ 0.42 格/秒(放慢,便于看清交手过程)
    const GB_MIN_MOVE_SPEED = 1;      // 全产产:移速下限(0 移速的单位也能慢慢向前走)
    const GB_JOSEPH_ATK_MS = 4000;  // 约瑟夫:攻击间隔固定 4 秒
    const GB_FACTORY_ATK_MS = 4000; // 厂长:攻击间隔固定 4 秒(两下平A的代价)
    const GB_BLOWDART_ATK_MS = 1000; // 觉醒吹箭哥布林:攻击间隔 1 秒
    const GB_CHAR2C_ATK_MS = 1500;   // 夏尔2c:全产产里不再限 4 次/回合,固定 1.5 秒一炮
    const GB_HELI_ATK_MS = 1500;     // 蓝鹰直升机:1.5 秒一次普攻
    const GB_HELI_ROCKET_MS = 5000;  // 蓝鹰直升机:火箭弹 5 秒一发
    const GB_BASE_ATK_MS = 1900;     // 普攻间隔(毫秒):放慢节奏,让交手过程看得清
    const GB_MUSOU_ATK_MS = 800;     // 天下无双:0.8 秒一次冲撞普攻
    const GB_MUSOU_HITS = 8;         // 天下无双:打满 8 次冲撞后接奥义陨石
    const GB_ATK_PAUSE_MS = 520;     // 出手后的硬直:这期间不能移动,避免边打边跑
    const GB_TICK_SEC = 0.38;
    function gbFreeBench() {
        return gbMaxBench() - gbBenchEntries().filter(e => !GB.used[e.key]).length;
    }

    function gbStepCells(u) {
        let _spd = u.team === 'red' ? (GB.hexSpeedMul || 1) : 1;
        if (u.team === 'blue' && gbIs8p()) {
            const _opp = gbPlayerById(GB.opponent);
            _spd = gbHexSpeedFrom(gbPlayerHexes(_opp));
        }
        // 沉着:上阵台空位 ≥3 → 己方移速 +15%
        if (u.team === 'red' && gbHasHex('composed') && gbFreeBench() >= 3) _spd *= 1.15;
        // 绝对领域:对手持有 → 开战 8 秒内移速 -30%
        const _foeTeam = u.team === 'red' ? 'blue' : 'red';
        if (gbHexHasFor(_foeTeam, 'domain') && GB._combatStartAt && Date.now() - GB._combatStartAt < 8000) _spd *= 0.7;
        // 全产产里移动距离不限:moveRange 只当成移速。移速为 0 的单位也给一个最低速,
        // 否则它们会一直站在出生点(只有工事/建筑类保持不能移动)
        const _mv = u.building ? (u.moveRange || 0) : Math.max(GB_MIN_MOVE_SPEED, u.moveRange || 0);
        const cps = _mv * GB_SPEED_PER_MOVE * _spd;
        u._gbMoveAcc = (u._gbMoveAcc || 0) + cps * GB_TICK_SEC;
        // 每拍最多走 6 格只为了不让人眼看着瞬移;没用到的位移保留到下一拍,不会"吞掉"距离
        const n = Math.min(6, Math.floor(u._gbMoveAcc));
        if (n > 0) u._gbMoveAcc -= n;
        return Math.max(0, n);
    }

    // 溅射普攻:站在 (r,c) 时一次普攻理论上能溅到的敌人数(取射程内最好的那个目标)
    function gbSplashScoreAt(u, r, c) {
        if (!u) return 0;
        const range = Math.max(1, u.attackRange || 1);
        const sr = u.splashRadius || 1;
        let bestN = 0;
        gameState.units.forEach(t => {
            if (!t || t.team === u.team || t.ghost || t._removing || t.currentHp <= 0) return;
            if (isUnitUntargetable(t)) return;
            if (gbIsImmortalFoe(t)) return;   // SCP-049 打不掉,不算溅射价值
            if (Math.max(Math.abs(t.row - r), Math.abs(t.col - c)) > range) return;
            let n = 1;
            gameState.units.forEach(o => {
                if (!o || o === t || o.team === u.team || o.ghost || o._removing || o.currentHp <= 0) return;
                if (gbIsImmortalFoe(o)) return;
                if (Math.max(Math.abs(o.row - t.row), Math.abs(o.col - t.col)) <= sr) n++;
            });
            if (n > bestN) bestN = n;
        });
        return bestN;
    }

    // 溅射普攻:找一个能溅到最多敌人的落脚格
    function gbSplashBestStand(u) {
        if (!u) return null;
        const range = Math.max(1, u.attackRange || 1);
        const search = Math.min(6, range + 1);
        let best = null;
        for (let dr = -search; dr <= search; dr++) {
            for (let dc = -search; dc <= search; dc++) {
                const r = u.row + dr, c = u.col + dc;
                if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) continue;
                if (gameState.units.some(x => x !== u && x.row === r && x.col === c)) continue;
                const sc = gbSplashScoreAt(u, r, c);
                const d = Math.max(Math.abs(dr), Math.abs(dc));
                if (!best || sc > best.score || (sc === best.score && d < best.d)) best = { r: r, c: c, score: sc, d: d };
            }
        }
        return best;
    }

    // 是否被定身(神罗天征释放中):所有移动路径统一用这个判
    function gbUnitRooted(u) {
        return !!(u && u._gbRootedUntil && Date.now() < u._gbRootedUntil);
    }
    window.gbUnitRooted = gbUnitRooted;

    function gbStepMove(u) {        if (!u) return;        if (u.building && !u.moveRange) return;   // 建筑/工事不动;其它单位一律不限距离
        if (u._gbSpinUntil && Date.now() < u._gbSpinUntil) return;   // 乱舞转圈中不能移动
        if (u._gbAtkStopUntil && Date.now() < u._gbAtkStopUntil) return;   // 刚出手,攻击硬直中不能移动
        if (gbUnitRooted(u)) return;     // 神罗天征释放中:定身不移动
        const steps = gbStepCells(u);
        if (steps <= 0) return;
        const enemies = gameState.units.filter(e =>
            e && !e._gbHero && e.team !== u.team && !e._removing && e.currentHp > 0 && !e.ghost &&
            !isUnitUntargetable(e) &&
            !(e.flying && typeof canHitAirUnit === 'function' && !canHitAirUnit(u)) &&
            !gbSmokedFoe(u, e)
        );
        if (!enemies.length) return;
        // 攻城兵(只能打建筑):有敌方建筑就先奔建筑,没有建筑才打人
        let pool = gbDropImmortalFoe(enemies);   // SCP-049 打不掉,别朝它走
        if (u.hogRider || u.golem || u.golemMini || u.royalGiant || u.balloon) {
            const bs = pool.filter(e => e.building);
            if (bs.length) pool = bs;
        }
        let target = null, best = Infinity, bestSplash = -1;
        pool.forEach(e => {
            const d = Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col));
            // 溅射单位:往「旁边堆人最多」的敌人那边走,一站住就能一次溅到一片
            if (u.splashRadius) {
                let sp = 0;
                pool.forEach(o => {
                    if (o === e) return;
                    if (Math.max(Math.abs(o.row - e.row), Math.abs(o.col - e.col)) <= (u.splashRadius || 1)) sp++;
                });
                if (sp > bestSplash || (sp === bestSplash && d < best)) { bestSplash = sp; best = d; target = e; }
                return;
            }
            if (d < best) { best = d; target = e; }
        });
        if (!target) return;
        if (best <= (u.attackRange || 1)) return;
        // 溅射单位:站位也让「能溅到的敌人」最多(不然走过去只能溅到一个)
        if (u.splashRadius) {
            const st = gbSplashBestStand(u);
            if (st && st.score > gbSplashScoreAt(u, u.row, u.col) && gbApproach(u, st.r, st.c)) return;
        }
        let bestCell = null, bestD = best;
        for (let dr = -steps; dr <= steps; dr++) {
            for (let dc = -steps; dc <= steps; dc++) {
                if (!dr && !dc) continue;
                if (Math.max(Math.abs(dr), Math.abs(dc)) > steps) continue;
                const r = u.row + dr, c = u.col + dc;
                if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) continue;
                // 排除自己/已死/正在移除的单位占位,否则死人的格子会一直算「有人」
                if (gameState.units.some(x => x !== u && !x._removing && x.currentHp > 0 && x.row === r && x.col === c)) continue;
                const d = Math.max(Math.abs(r - target.row), Math.abs(c - target.col));
                if (d < bestD) { bestD = d; bestCell = { r: r, c: c }; }
                else if (!bestCell && d === bestD) { bestCell = { r: r, c: c }; }   // 被队友挤住:同距挪一格让路
            }
        }
        if (!bestCell) return;
        gameState.selectedUnit = u;
        try { moveUnit(bestCell.r, bestCell.c); } catch (e) {}
        gameState.selectedUnit = null;
    }

    // 兜底解卡:单位连续很多拍既打不出手也不移动时,强制往旁边挪一格(优先朝敌人的方向),
    // 否则被队友/障碍挤住的目标会永久「站着看戏」
    function gbForceShuffle(u) {
        if (!u || u.building) return false;
        const cands = [];
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (!dr && !dc) continue;
                const r = u.row + dr, c = u.col + dc;
                if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) continue;
                if (gameState.units.some(x => x !== u && !x._removing && x.currentHp > 0 && x.row === r && x.col === c)) continue;
                cands.push({ r: r, c: c });
            }
        }
        if (!cands.length) return false;
        // 优先朝最近的敌人靠
        let pick = cands[0], bestD = Infinity;
        const foes = gameState.units.filter(e => e && e.team !== u.team && !e._gbHero && !e._removing && e.currentHp > 0);
        if (foes.length) {
            cands.forEach(o => {
                const d = Math.min.apply(null, foes.map(e => Math.max(Math.abs(e.row - o.r), Math.abs(e.col - o.c))));
                if (d < bestD) { bestD = d; pick = o; }
            });
        } else {
            pick = cands[Math.floor(Math.random() * cands.length)];
        }
        gameState.selectedUnit = u;
        try { moveUnit(pick.r, pick.c); } catch (e) {}
        gameState.selectedUnit = null;
        return true;
    }
    try { window.gbForceShuffleDbg = gbForceShuffle; } catch (e) {}
    try { window.gbStepCellsDbg = gbStepCells; window.gbStepMoveDbg = gbStepMove; window.gbTryAttackDbg = gbTryAttack; window.gbBlockedDbg = gbBlocked; } catch (e) {}
    // 掘地矿工:钻地移动(地下不可被选中、免疫技能与溅射),到目标旁边才现身
    function gbShowMinerTunnel(u, tr, tc, ms) {
        try {
            const board = document.getElementById('gameBoard');
            if (!board) return;
            const steps = Math.max(2, Math.min(8, Math.ceil(Math.max(Math.abs(tr - u.row), Math.abs(tc - u.col)) / 2)));
            const pts = [];
            for (let i = 0; i <= steps; i++) {
                const r0 = u.row + (tr - u.row) * i / steps;
                const c0 = u.col + (tc - u.col) * i / steps;
                const wob = (i === 0 || i === steps) ? 0 : (Math.random() * 2 - 1) * 0.75;
                const p = fxAnchorPoint(null,
                    Math.round(Math.max(0, Math.min(SIZE - 1, r0 + wob))),
                    Math.round(Math.max(0, Math.min(SIZE - 1, c0 + wob))));
                pts.push(p);
            }
            const segMs = Math.max(55, Math.round(ms / Math.max(1, pts.length - 1)));
            let delay = 0;
            for (let i = 1; i < pts.length; i++) {
                ((x1, y1, x2, y2, d) => {
                    setTimeout(() => {
                        try {
                            const dx = x2 - x1, dy = y2 - y1;
                            const len = Math.sqrt(dx * dx + dy * dy);
                            const angle = Math.atan2(dy, dx) * 180 / Math.PI;
                            const seg = document.createElement('div');
                            seg.className = 'miner-tunnel';
                            seg.style.left = x1 + 'px';
                            seg.style.top = y1 + 'px';
                            seg.style.width = len + 'px';
                            seg.style.transform = 'rotate(' + angle + 'deg)';
                            seg.style.transformOrigin = '0 0';
                            board.appendChild(seg);
                            setTimeout(() => { try { seg.remove(); } catch (e) {} }, 1100);
                        } catch (e) {}
                    }, d);
                })(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y, delay);
                delay += segMs;
            }
        } catch (e) {}
    }

    // 出土时的一小团泥土
    function gbMinerSurfaceFx(r, c) {
        try {
            const board = document.getElementById('gameBoard');
            if (!board) return;
            const p = fxAnchorPoint(null, r, c);
            const el = document.createElement('div');
            el.className = 'gb-miner-puff';
            el.style.left = p.x + 'px';
            el.style.top = p.y + 'px';
            board.appendChild(el);
            setTimeout(() => { try { el.remove(); } catch (e) {} }, 620);
        } catch (e) {}
    }

    function gbMinerMove(u) {
        if (!u || !u.miner || u._gbDigging) return;
        if (u.building && !u.moveRange) return;
        if (u._gbSpinUntil && Date.now() < u._gbSpinUntil) return;
        if (u._gbAtkStopUntil && Date.now() < u._gbAtkStopUntil) return;
        const enemies = gameState.units.filter(e =>
            e && !e._gbHero && e.team !== u.team && !e._removing && e.currentHp > 0 && !e.ghost &&
            !isUnitUntargetable(e) &&
            !(e.flying && typeof canHitAirUnit === 'function' && !canHitAirUnit(u)) &&
            !gbSmokedFoe(u, e)
        );
        if (!enemies.length) return;
        let pool = gbDropImmortalFoe(enemies);   // SCP-049 打不掉,别朝它走
        if (u.hogRider || u.golem || u.golemMini || u.royalGiant || u.balloon) {
            const bs = enemies.filter(e => e.building);
            if (bs.length) pool = bs;
        }
        let target = null, best = Infinity;
        pool.forEach(e => {
            const d = Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col));
            if (d < best) { best = d; target = e; }
        });
        if (!target) return;
        const range = Math.max(1, u.attackRange || 1);
        if (best <= range) return;   // 已经在攻击范围内,不用钻地
        let dest = null, dd = Infinity;
        for (let dr = -range; dr <= range; dr++) {
            for (let dc = -range; dc <= range; dc++) {
                if (!dr && !dc) continue;
                const r = target.row + dr, c = target.col + dc;
                if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) continue;
                if (gameState.units.some(x => x !== u && x.row === r && x.col === c && !x._removing)) continue;
                const d = Math.max(Math.abs(r - u.row), Math.abs(c - u.col));
                if (d < dd) { dd = d; dest = { r: r, c: c }; }
            }
        }
        if (!dest) return;
        const cps = Math.max(1.4, (u.moveRange || 1) * GB_SPEED_PER_MOVE * 1.9);
        const ms = Math.min(1400, Math.max(260, Math.round(dd / cps * 1000)));
        u._gbDigging = true;
        u.ghost = true;
        try {
            const el = document.querySelector('.unit[data-unit-id="' + u.id + '"]');
            if (el) el.classList.add('gb-burrowed');
        } catch (e) {}
        gbShowMinerTunnel(u, dest.r, dest.c, ms);
        setTimeout(() => {
            if (!u || u._removing || u.currentHp <= 0) {
                u._gbDigging = false;
                u.ghost = false;
                return;
            }
            let dr = dest.r, dc = dest.c;
            if (gameState.units.some(x => x !== u && x.row === dr && x.col === dc && !x._removing)) {
                let found = null, bd = Infinity;
                for (let r = 0; r < SIZE; r++) {
                    for (let c = 0; c < SIZE; c++) {
                        if (gameState.units.some(x => x !== u && x.row === r && x.col === c && !x._removing)) continue;
                        const d = Math.max(Math.abs(r - dest.r), Math.abs(c - dest.c));
                        if (d < bd) { bd = d; found = { r: r, c: c }; }
                    }
                }
                if (found) { dr = found.r; dc = found.c; }
            }
            gameState.selectedUnit = u;
            try { moveUnit(dr, dc); } catch (e) {}
            gameState.selectedUnit = null;
            u.ghost = false;
            u._gbDigging = false;
            try {
                const el = document.querySelector('.unit[data-unit-id="' + u.id + '"]');
                if (el) el.classList.remove('gb-burrowed');
            } catch (e) {}
            gbMinerSurfaceFx(dr, dc);
        }, ms);
    }

    // ---------- 幻境单挑(约瑟夫 / 科迪琉斯 / 海月) ----------
    // 把目标拉进幻境 1v1:双方从棋盘上消失,玩家看不到里面,赢家出来继续打
    function gbIllusionSwirl(r, c, color) {
        try {
            const board = document.getElementById('gameBoard');
            if (!board) return;
            const p = fxAnchorPoint(null, r, c);
            const el = document.createElement('div');
            el.className = 'gb-illusion-swirl';
            el.style.left = p.x + 'px';
            el.style.top = p.y + 'px';
            el.style.setProperty('--sw-color', color || '#9b59d8');
            board.appendChild(el);
            setTimeout(() => { try { el.remove(); } catch (e) {} }, 900);
        } catch (e) {}
    }

    function gbIllusionDamage(src, dst) {
        if (!src || !dst) return 0;
        // 约瑟夫:普攻造成目标最大生命 75% 真实伤害
        if (src.joseph) return Math.max(1, Math.round((dst.maxHp || 1) * 0.75));
        let dmg;
        if (src.percentAttack) dmg = Math.max(1, Math.ceil((dst.maxHp || 1) / 2));
        else if (src.meleeAttack && src.meleeAttack > (src.attack || 0)) dmg = src.meleeAttack;
        else dmg = src.attack || 0;
        dmg = dmg - Math.max(0, (dst.armor || 0) - (src.armorPen || 0));
        return Math.max(1, Math.round(dmg));
    }

    // 纯数值推演:按双方出手间隔轮流扣血,不碰真实棋盘
    function gbIllusionSim(a, b) {
        const ivA = Math.max(300, a._gbAtkInterval || (a.joseph ? GB_JOSEPH_ATK_MS : GB_BASE_ATK_MS));
        const ivB = Math.max(300, b._gbAtkInterval || GB_BASE_ATK_MS);
        let ahp = a.currentHp, bhp = b.currentHp;
        let tA = ivA, tB = ivB, t = 0, guard = 0;
        while (ahp > 0 && bhp > 0 && guard++ < 500) {
            t = Math.min(tA, tB);
            if (t > 120000) break;
            if (tA <= tB) {
                bhp -= gbIllusionDamage(a, b);
                tA += ivA;
            } else {
                ahp -= gbIllusionDamage(b, a);
                tB += ivB;
            }
        }
        const aAlive = ahp > 0, bAlive = bhp > 0;
        return { ahp: Math.max(0, ahp), bhp: Math.max(0, bhp), aAlive: aAlive, bAlive: bAlive };
    }

    function gbIllusionHide(x, hide) {
        try {
            const el = document.querySelector('.unit[data-unit-id="' + x.id + '"]');
            if (el) el.classList.toggle('gb-illusion-gone', !!hide);
        } catch (e) {}
    }

    function gbIllusionDuel(u) {
        if (!u || u._gbInIllusion || u._removing || u.currentHp <= 0) return false;
        if (!(u.joseph || u.cordelius || u.haiyue) || u._gbHero) return false;
        const now = Date.now();
        if (now < (u._gbIllusionNext || 0)) return false;
        const range = u.joseph ? 3 : (u.cordelius ? 6 : 5);
        const foe = gbNearestFoe(u, range);
        if (!foe) return false;
        u._gbIllusionNext = now + 9000;
        u._gbInIllusion = true;
        foe._gbInIllusion = true;
        u.ghost = true;
        foe.ghost = true;
        gbIllusionHide(u, true);
        gbIllusionHide(foe, true);
        gbIllusionSwirl(u.row, u.col, '#8e5bd8');
        gbIllusionSwirl(foe.row, foe.col, '#5b8ad8');
        const battleId = gameState._gbBattleId || 0;
        const uPos = { r: u.row, c: u.col };
        const fPos = { r: foe.row, c: foe.col };
        const res = gbIllusionSim(u, foe);
        setTimeout(() => { gbIllusionResolve(u, foe, res, battleId, uPos, fPos); }, 2200);
        return true;
    }

    function gbIllusionResolve(u, foe, res, battleId, uPos, fPos) {
        try {
            if ((gameState._gbBattleId || 0) !== battleId) return;   // 换场了,作废
            const alive = x => x && !x._removing && gameState.units.indexOf(x) >= 0;
            const back = (x, r, c, hp) => {
                if (!alive(x)) return;
                x.ghost = false;
                x._gbInIllusion = false;
                if (hp > 0) {
                    x.currentHp = Math.max(1, Math.min(x.maxHp || 1, Math.round(hp)));
                }
                try { updateUnitHp(x); } catch (e) {}
                const moveTo = (r !== x.row || c !== x.col);
                if (moveTo && !gameState.units.some(o => o !== x && o.row === r && o.col === c)) {
                    gameState.selectedUnit = x;
                    try { moveUnit(r, c); } catch (e) {}
                    gameState.selectedUnit = null;
                }
                gbIllusionHide(x, false);
                gbIllusionSwirl(x.row, x.col, '#c39bf0');
            };
            const kill = (x) => {
                if (!alive(x)) return;
                x.ghost = false;
                x._gbInIllusion = false;
                gbIllusionHide(x, false);
                try { removeUnit(x); } catch (e) {}
            };
            if (res.aAlive && !res.bAlive) {
                // 我方赢:站到对方原来的格子
                const r = fPos.r, c = fPos.c;
                kill(foe);
                back(u, r, c, res.ahp);
            } else if (res.bAlive && !res.aAlive) {
                const r = uPos.r, c = uPos.c;
                kill(u);
                back(foe, r, c, res.bhp);
            } else if (!res.aAlive && !res.bAlive) {
                kill(u); kill(foe);
            } else {
                // 平局:各自回原位
                back(u, uPos.r, uPos.c, res.ahp);
                back(foe, fPos.r, fPos.c, res.bhp);
            }
        } catch (e) { GB.illusionErr = String((e && e.message) || e); }
    }

    function gbMinions(team) {
        return gameState.units.filter(u => !u._gbHero && u.team === team && !u._removing && u.currentHp > 0);
    }

    // 结算人口:召唤物 / 亲卫队 / 战车不算;同一张卡拆出来的多个单位(亲卫队、三个火枪手、特勤组、哥布林)只算 1 个本体
    function gbPopKeyOf(u) {
        if (!u) return null;
        if (u._gbOwnerKey) return null;                       // 亲卫队 / 战车 / 骷髅兵等归属单位
        if (u.summonerId) return null;                        // 女巫召唤物(骷髅、蝙蝠)
        if (u.skeleton || u.nightBat || u.skullSoldier || u.balloonOwner) return null;
        if (u.guard || u.tank) return null;
        return u._gbParentKey || u._gbKey || u._gbAiKey || ('u_' + u.id);
    }
    function gbPopUnits(team) {
        const out = [];
        const seen = new Set();
        gbMinions(team).forEach(u => {
            const k = gbPopKeyOf(u);
            if (!k || seen.has(k)) return;
            seen.add(k);
            out.push(u);
        });
        return out;
    }
    function gbPopCount(team) { return gbPopUnits(team).length; }

    // ---- 赛伊德:阿萨拉小队召唤 ----
    // 三个召唤物全部阵亡后才开始 15 秒冷却(之前技能不会重新就绪)
    const GB_SAEED_CD_MS = 15000;
    function gbSaeedSquadAlive(u) {
        const ids = u && u._gbSaeedSquad;
        if (!Array.isArray(ids) || !ids.length) return false;
        return ids.some(id => gameState.units.some(x => x && x.id === id && !x._removing && x.currentHp > 0));
    }
    function gbSaeedSquadReady(u) {
        if (!u) return false;
        if (gbSaeedSquadAlive(u)) return false;
        // 小队刚全灭:从这一刻起算 15 秒冷却(只记一次)
        if (Array.isArray(u._gbSaeedSquad) && u._gbSaeedSquad.length && !u._gbSaeedCdOn) {
            u._gbSaeedCdOn = true;
            u._gbSaeedReadyAt = Date.now() + GB_SAEED_CD_MS;
        }
        return Date.now() >= (u._gbSaeedReadyAt || 0);
    }
    function gbSaeedSquadCast(u) {
        if (!u || u._removing || u.currentHp <= 0) return;
        let squad = [];
        try { squad = saeedSummonSquad(u) || []; } catch (e) { squad = []; }
        if (!squad.length) return;      // 周围没空格:下一拍再试
        u._gbSaeedSquad = squad.map(x => x && x.id).filter(Boolean);
        u._gbSaeedCdOn = false;
        u._gbSaeedReadyAt = 0;
        try { showHeroDeployText(u, '阿萨拉,上!', '#e67e22', 1200); } catch (e) {}
    }

    // ---- 蜂医:激素枪(全产产) ----
    // 一星:激素枪储存 3 根、每根 8 秒充能,治疗 4/秒持续 4 秒,对敌 4 伤(穿甲1)
    // 二星:7 伤 / 7 每秒;三星:9 伤 / 9 每秒,储存 6 根
    // 优先给「已损失 ≥5 血」的队友治疗;没有这种队友时才在激素枪满仓的情况下打敌人
    const GB_BEE_DART_CD_MS = 8000;
    function gbBeeStar(u) { return Math.max(1, Math.min(3, (u && u._gbStar) || 1)); }
    function gbBeePower(u) { const s = gbBeeStar(u); return s >= 3 ? 9 : (s === 2 ? 7 : 4); }
    function gbBeeMaxDarts(u) { return gbBeeStar(u) >= 3 ? 6 : 3; }
    function gbBeeEnsureDarts(u) {
        const max = gbBeeMaxDarts(u);
        if (typeof u._beeDarts !== 'number') { u._beeDarts = max; u._beeDartAt = Date.now() + GB_BEE_DART_CD_MS; }
        else if (u._beeDarts > max) u._beeDarts = max;
    }
    function gbBeeDartTick(u) {
        if (!u) return;
        gbBeeEnsureDarts(u);
        const max = gbBeeMaxDarts(u);
        const now = Date.now();
        if (u._beeDarts >= max) { u._beeDartAt = now + GB_BEE_DART_CD_MS; return; }
        if (now >= (u._beeDartAt || 0)) {
            u._beeDarts = Math.min(max, u._beeDarts + 1);
            u._beeDartAt = now + GB_BEE_DART_CD_MS;
        }
    }
    // 4 格内已损失 ≥need 血的友军(含自己),优先缺口最大的
    function gbBeeFindWounded(u, need) {
        const needHp = need || 5;
        let best = null, bestMiss = 0;
        gameState.units.forEach(o => {
            if (!o || o === undefined || o.team !== u.team || o.ghost || o._removing || o.currentHp <= 0) return;
            if (o._gbHero) return;
            // 已经在被激素枪治疗的队友不重复打针,省弹药
            if (o._gbBeeHealUntil && o._gbBeeHealUntil > Date.now()) return;
            if (Math.max(Math.abs(o.row - u.row), Math.abs(o.col - u.col)) > 4) return;
            const miss = (o.maxHp || 0) - (o.currentHp || 0);
            if (miss < needHp) return;
            if (miss > bestMiss) { bestMiss = miss; best = o; }
        });
        return best;
    }
    function gbBeeHealOverTime(target, perSec) {
        if (!target) return;
        target._gbBeeHealUntil = Date.now() + 4000;
        target._gbBeeHealPerSec = perSec;
        target._gbBeeHealNext = Date.now() + 1000;
    }
    // 每秒结算一次:激素枪持续治疗 + 激素枪充能
    function gbBeeTick() {
        const now = Date.now();
        gameState.units.forEach(u => {
            if (!u || u._removing) return;
            if (u.beeMedic && u.currentHp > 0) gbBeeDartTick(u);
            if (u._gbBeeHealUntil && u.currentHp > 0) {
                if (now >= (u._gbBeeHealNext || 0)) {
                    u._gbBeeHealNext = (u._gbBeeHealNext || now) + 1000;
                    const amt = u._gbBeeHealPerSec || 0;
                    if (amt > 0) {
                        const before = u.currentHp;
                        u.currentHp = Math.min(u.maxHp || u.currentHp, u.currentHp + amt);
                        if (u.currentHp > before) {
                            try { updateUnitHp(u); } catch (e) {}
                            try { showCritText(u.row, u.col, '+' + Math.round(u.currentHp - before)); } catch (e) {}
                        }
                    }
                }
                if (now >= (u._gbBeeHealUntil || 0)) { u._gbBeeHealUntil = 0; u._gbBeeHealNext = 0; }
            }
        });
    }
    function gbBeeHormone(u) {
        if (!u || u._removing || u.currentHp <= 0) return false;
        gbBeeEnsureDarts(u);
        if (!(u._beeDarts > 0)) return false;
        const ally = gbBeeFindWounded(u, 5);
        const full = u._beeDarts >= gbBeeMaxDarts(u);
        let target = null, isHeal = false;
        if (ally) { target = ally; isHeal = true; }
        else if (full) { target = gbNearestFoe(u, 4); isHeal = false; }
        if (!target) return false;
        u._beeDarts -= 1;
        const power = gbBeePower(u);
        if (isHeal) {
            gbBeeHealOverTime(target, power);
            try { showHealVisual(target.row, target.col); } catch (e) {}
            try { showCritText(target.row, target.col, '激素'); } catch (e) {}
        } else {
            const dmg = Math.max(0, power - Math.max(0, (target.armor || 0) - 1));
            if (dmg > 0) {
                target.currentHp -= dmg;
                try { updateUnitHp(target); } catch (e) {}
                try { showCritText(target.row, target.col, String(dmg)); } catch (e) {}
                if (target.currentHp <= 0) removeUnit(target);
            }
        }
        return true;
    }

    // ---- 蓝鹰直升机:双发火箭弹 ----
    // 6 格内挑最近的敌人;三星一次放两枚(两个不同目标),伤害随星级提升
    function gbHeliRocketTargets(u, n) {
        const near = gameState.units
            .filter(e => e && e.team !== u.team && !e.ghost && !e._removing && e.currentHp > 0 && !e._gbHero && !e.building)
            .filter(e => { try { return !isUnitUntargetable(e); } catch (err) { return true; } })
            .map(e => ({ e: e, d: Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col)) }))
            .filter(o => o.d <= 6)
            .sort((a, b) => a.d - b.d);
        // SCP-049 打不掉:有别的目标就不把火箭弹浪费在它身上
        const real = near.filter(o => !gbIsImmortalFoe(o.e));
        return (real.length ? real : near).slice(0, n).map(o => o.e);
    }
    function gbHeliFire(u) {
        if (!u || u._removing || u.currentHp <= 0) return false;
        const star = u._gbStar || 1;
        const m = STAR_MULT[star] || 1;
        const dmg = Math.max(1, Math.round(4 * m));
        const n = star >= 3 ? 2 : 1;
        const targets = gbHeliRocketTargets(u, n);
        if (!targets.length) return false;
        const fr = u.row, fc = u.col;
        targets.forEach((t, i) => {
            const tr = t.row, tc = t.col;
            setTimeout(() => {
                try { heliRocketStrike(fr, fc, tr, tc, dmg, 1, u.team); } catch (e) {}
            }, i * 170);
        });
        try { showHeroDeployText(u, '双发火箭弹', '#3498db', 1100); } catch (e) {}
        return true;
    }

    // ---------- 自动施法(范围技能优先打人群中心) ----------
    const GB_SKILLS = {
        // 马斑:破军 → (3 秒后)乱舞 → 乱舞第二段 → 绝空一段 → 绝空二段 → 天下无双 → 陨石
        madara: [
            // 绝空第二段:落地践踏(3×3)
            {
                radius: 0, cd: 0, noApproach: true,
                ready: u => (u._gbMadaraStage | 0) === 4 && !!u._madaraAirborne,
                cast: u => gbMadaraStomp(u)
            },
            // 绝空第一段:跳起变空中单位(乱舞第二段落地之后)
            {
                radius: 0, cd: 0, noApproach: true,
                ready: u => (u._gbMadaraStage | 0) === 3 && !u._madaraAirborne,
                cast: u => gbMadaraJump(u)
            },
            // 乱舞:破军放完 3 秒后
            {
                radius: 2, cd: 0,
                ready: u => (u._gbMadaraStage | 0) === 1 && Date.now() >= (u._gbPoJunAt || 0) + 3000,
                ok: u => gbCountEnemiesAround(u.team, u.row, u.col, 2) >= 1,
                cast: u => gbMadaraRanbu(u)
            },
            // 破军:挑敌人最多的一条直线
            {
                radius: 0, cd: 0, noApproach: true,
                ready: u => (u._gbMadaraStage | 0) === 0 && !u.inMusou,
                ok: u => !!gbMadaraPoJunDir(u),
                cast: u => {
                    const d = gbMadaraPoJunDir(u);
                    if (!d) return;
                    u._gbPoJunAt = Date.now();
                    u._gbMadaraStage = 1;
                    madaraPoJunCast(u, d.dr, d.dc);
                }
            },
            // 天下无双:绝空两段之后,能量够就开
            {
                radius: 2, cd: 0,
                ready: u => (u._gbMadaraStage | 0) === 5 && !u.inMusou && (u.madaraEnergy || 0) >= 4,
                ok: u => gbCountEnemiesAround(u.team, u.row, u.col, 2) >= 1,
                cast: u => gbMadaraMusou(u)
            }
        ],
        doria: [
            { radius: 2, cd: 0, ready: u => !u._doriaS1Used, cast: u => doriaSong(u) }
        ],
        kamikaze: [
            { radius: 2, cd: 0, ready: u => !u._bombUsed, cast: u => kamikazeDropBomb(u) }
        ],
        pain_tendo: [
            // 地爆天星:满能量优先(大范围控场,命中也回能)
            {
                radius: 3, cd: 0,
                ready: u => (u.painEnergy || 0) >= (u.painMaxEnergy || 4),
                ok: u => gbCountEnemiesAround(u.team, u.row, u.col, 4) >= 2,
                cast: u => painUseChibaku(u)
            },
            // 万象天引:前方拉扯,命中回能
            {
                radius: 4, cd: 0,
                noApproach: true,
                ready: u => !u._banshoUsed,
                ok: u => !!gbFrontFoe(u, (u.banshoRange || 2) * 2 + 1, u.banshoRange || 2),
                cast: u => painUseBansho(u)
            },
            // 神罗天征:自身周围护体
            {
                radius: u => u.shinraRange || 3,
                cd: 2,
                ready: u => !u._shinraUsed && (u.abilityTimer || 0) <= 0,
                cast: u => painUseShinra(u)
            }
        ],
        // 精英骑士:嘲讽是半径 3 的范围效果,先走到敌人最密处再嘲
        elite_knight: [
            { radius: 3, cd: 2, ready: u => !u._tauntSkillCd, cast: u => activateEliteKnightSkill(u) }
        ],
        // 毁灭菇:9×9 自爆,得挤进人堆再爆(至少 2 个目标才炸)
        doom_shroom: [
            { radius: 4, min: 2, cd: 0, ready: u => !u._doomExploded, cast: u => doomShroomExplode(u) }
        ],
        // 精英冰人:5×5 冰场,先走到中心再开(至少 2 个目标);冰场 4 秒、跟着人走
        elite_ice: [
            { radius: 2, min: 2, cd: 0, ready: u => !(u._gbIceUntil > Date.now()) && !(u._gbIceCdUntil > Date.now()), cast: u => gbEliteIceCast(u) }
        ],
        // ---------- 头顶能量条单位:技能必须自动施放,命中才回能量 ----------
        // 千手柱间:火之意志(满能量) → 木人之术 → 树界降临(绑最近敌人)
        hashirama: [
            {
                radius: 0, cd: 0, search: 4,
                shape: { type: 'fwd', rows: 5, cols: 2 },
                ready: u => !u._hashiS3Used && (u.hashiEnergy || 0) >= 4,
                ok: u => !!gbFrontFoe(u, 5, 2),
                cast: u => hashiSkill3(u)
            },
            {
                radius: 0, cd: 0, search: 4,
                shape: u => (u.hashiEnergy || 0) >= 4 ? { type: 'circle', radius: 3 } : { type: 'fwd', rows: 5, cols: 2 },
                ready: u => !u._hashiS1Used,
                ok: u => !!gbFrontFoe(u, 5, 2),
                cast: u => hashiSkill1(u)
            },
            {
                radius: 0, cd: 1, noApproach: true,
                ready: u => !u._hashiS2Used,
                ok: u => !!gbNearestFoe(u, 5),
                cast: u => { const t = gbNearestFoe(u, 5); if (t) hashiBindApply(u, t); }
            }
        ],
        // 死门凯:夕象伍足(满能量) → 天驱冲刺 → 夕象真空波
        guy_death_gate: [
            {
                radius: 3, cd: 0,
                ready: u => (u.guyEnergy || 0) >= (u.guyMaxEnergy || 4),
                ok: u => !!gbNearestFoe(u, 3),
                cast: u => { const t = gbNearestFoe(u, 3); if (t) guyElephantStomp(u, t); }
            },
            {
                radius: 0, cd: 1, noApproach: true,
                ready: u => !u._guySkyTargeting && (u._guySkyUses || 0) < 4,
                ok: u => !!gbNearestFoe(u, 5),
                cast: u => {
                    const t = gbNearestFoe(u, 5);
                    if (!t) return;
                    const land = gbLandNear(u, t, 5);
                    guySkyDrive(u, land.r, land.c);
                }
            },
            {
                radius: 0, cd: 0, noApproach: true,
                ready: u => !u._guyElephantUsed,
                ok: u => !!gbFrontFoe(u, 5, 1),
                cast: u => guyElephantWave(u)
            }
        ],
        // 佐助:须佐能乎(霸体) → 加具土命(两段黑炎) → 须佐能乎·贯(满能量)
        sasuke_susanoo: [
            {
                radius: 0, cd: 0, noApproach: true,
                ready: u => (u.sasukeEnergy || 0) >= 4,
                ok: u => !!gbNearestFoe(u, 6),
                cast: u => { const t = gbNearestFoe(u, 6); if (t) sasukeUltimateAt(u, t); }
            },
            {
                radius: 0, cd: 3, noApproach: true,
                ready: u => !u._sasukeSusanoo && (u._sasukeS1Cd || 0) <= 0,
                ok: u => !!gbNearestFoe(u, 4),
                cast: u => sasukeSkillArmor(u)
            },
            {
                radius: 0, cd: 1, noApproach: true,
                ready: u => (u._sasukeS2Cd || 0) <= 0,
                ok: u => !!gbNearestFoe(u, 4),
                cast: u => gbSasukeFlame(u)
            }
        ],
        // 解斑:须佐(满能量) → 木龙之术 → 火遁·豪火灭却 → 须佐子弹/十字斩
        madara_solve: [
            {
                radius: 0, cd: 0, noApproach: true,
                ready: u => !!u._susanooActive,
                ok: u => gbCountEnemiesAround(u.team, u.row, u.col, 5) >= 1,
                cast: u => activateSolveAbility(u)
            },
            {
                radius: 3, cd: 0,
                ready: u => !u._susanooActive && (u.solveEnergy || 0) >= 4,
                ok: u => gbCountEnemiesAround(u.team, u.row, u.col, 3) >= 1,
                cast: u => solveActivateSusanoo(u, false)
            },
            {
                radius: 0, cd: 0, noApproach: true,
                ready: u => !u._susanooActive,
                ok: u => !!gbFrontFoe(u, 8, 1),
                cast: u => { const t = gbFrontFoe(u, 8, 1); if (t) solveWoodDragon(u, t); }
            },
            {
                radius: 0, cd: 0, noApproach: true,
                ready: u => !u._susanooActive,
                ok: u => !!gbFrontFoe(u, 6, 1),
                cast: u => solveFireBlast(u)
            }
        ]
    };

    // 补充:原先没登记进 GB_SKILLS 的单位,全产产里技能永远不放(如夏尔2c)
    const GB_EXTRA_SKILLS = {
        // 克莱尔:紧急回避装置(持续 7 秒 → 结束后 15 秒冷却;期间阵亡拉回起始格复活 8 秒,
        // 复活期间累计吃 7 伤直接死亡)
        gale: [
            {
                radius: 0, cd: 0, noApproach: true,
                ready: u => !(u._gbGaleActiveUntil > Date.now()) && !(u._gbGaleReviveUntil > Date.now()) && !u._gbGaleDead,
                ok: u => gbCountEnemiesAround(u.team, u.row, u.col, 6) >= 1,
                cast: u => { try { gbGaleActivate(u); } catch (e) {} }
            }
        ],
        // 蜂医:烟幕(前方 3×6 竖向,无人机飞过铺开,实时 15 秒冷却) / 蜂巢烟雾弹(自身友军堆 3×3,8 秒冷却)
        bee_medic: [
            {
                radius: 0, cdMs: 0, noCd: true, noApproach: true,
                ready: u => { try { gbBeeDartTick(u); } catch (e) {} return (u._beeDarts || 0) > 0; },
                // 优先治疗缺口 ≥5 血的队友;没这种队友时,激素枪满仓才拿去打敌人,避免治疗断供
                ok: u => {
                    try { gbBeeEnsureDarts(u); } catch (e) {}
                    if (!(u._beeDarts > 0)) return false;
                    if (gbBeeFindWounded(u, 5)) return true;
                    return (u._beeDarts >= gbBeeMaxDarts(u)) && !!gbNearestFoe(u, 4);
                },
                cast: u => gbBeeHormone(u)
            },
            {
                radius: 0, cdMs: 15000, noApproach: true,
                ready: u => true,
                ok: u => !!gbFrontFoe(u, 6, 1),
                cast: u => { try { beeSmokeScreen(u); } catch (e) {} }
            },
            {
                radius: 0, cdMs: 8000, noApproach: true,
                ready: u => true,
                cast: u => {
                    // 选自己人最密、且离敌人最近的那团中心
                    let best = null, bestScore = -1;
                    gameState.units.forEach(o => {
                        if (!o || o.team !== u.team || o.ghost || o._removing || o.currentHp <= 0) return;
                        if (Math.max(Math.abs(o.row - u.row), Math.abs(o.col - u.col)) > 6) return;
                        let mine = 0;
                        gameState.units.forEach(x => {
                            if (!x || x.team !== u.team || x.ghost || x._removing || x.currentHp <= 0) return;
                            if (Math.max(Math.abs(x.row - o.row), Math.abs(x.col - o.col)) <= 1) mine++;
                        });
                        const foeDist = gbNearestFoe(o, 12);
                        const d = foeDist ? Math.max(Math.abs(foeDist.row - o.row), Math.abs(foeDist.col - o.col)) : 12;
                        const score = mine * 10 - d;
                        if (score > bestScore) { bestScore = score; best = o; }
                    });
                    const tgt = best || u;
                    try { beeDeploySmokeBomb(u, tgt.row, tgt.col); } catch (e) {}
                }
            }
        ],
        // 夏尔2c:75mm 野战炮。选点类技能:8 格内自己瞄准,不用先走过去(noApproach),
        // 否则 gbAutoCast 会要求「自身 5×5 内有人」才放,导致只能炸自己脚下
        char2c: [
            {
                radius: 2, cdMs: 4500, noApproach: true,
                ready: u => !u._charSkillUsed,
                ok: u => gbCountEnemiesAround(u.team, u.row, u.col, 8) >= 1,
                cast: u => {
                    const c = gbBestCenter(u, 2, 8);
                    if (c) fireCharShell(u, c.r, c.c);
                }
            }
        ],
        // 赛伊德:阿萨拉小队(喷火兵 + 士兵 + 盾兵),星级跟随赛伊德
        // 冷却只在这三个召唤物全部阵亡后才开始算 15 秒
        saeed: [
            {
                radius: 0, cd: 0, noApproach: true, noCd: true,
                ready: u => gbSaeedSquadReady(u),
                ok: u => true,
                cast: u => gbSaeedSquadCast(u)
            }
        ],
        // 蓝鹰直升机:双发火箭弹(5 秒一发,3★ 一次两枚,伤害随星级)
        blue_eagle_heli: [
            {
                radius: 1, cdMs: GB_HELI_ROCKET_MS, noApproach: true,
                ready: u => true,
                ok: u => gbCountEnemiesAround(u.team, u.row, u.col, 6) >= 1,
                cast: u => gbHeliFire(u)
            }
        ],
        // 尚博勒:切换枪械形态(手枪近战距离 / 狙击枪超远射程),攻击力随星级
        shangbole: [
            {
                radius: 0, cdMs: 5000, noApproach: true,
                ready: u => true,
                ok: u => gbCountEnemiesAround(u.team, u.row, u.col, 14) >= 1,
                cast: u => {
                    const near = gbNearestFoe(u, 5);
                    const want = near ? 'pistol' : 'sniper';
                    if (u._form !== want) {
                        try { shangboleSwitchForm(u, want); } catch (e) {}
                        try { showHeroDeployText(u, want === 'pistol' ? '猎头手枪' : '狙击枪', '#f1c40f', 1000); } catch (e) {}
                    }
                }
            }
        ],
        // 吕布:方天画斩 / 贪狼之握
        lvbu: [
            {
                radius: 0, cd: 0, noApproach: true,
                ready: u => !u._lvbuS1Used,
                ok: u => !!gbFrontFoe(u, 2, 1),
                cast: u => lvbuSkill1(u)
            },
            {
                radius: 0, cd: 1, noApproach: true,
                ready: u => !u._lvbuS2Used,
                ok: u => !!gbFrontFoe(u, 3, 1),
                cast: u => lvbuSkill2(u)
            }
        ],
        // 铠:不灭魔躯(8 秒后自动收招)
        kai: [
            {
                radius: 3, cd: 0, noApproach: true,
                ready: u => !u.kaiUltActive && (u.kaiUltCooldown || 0) <= 0,
                ok: u => gbCountEnemiesAround(u.team, u.row, u.col, 3) >= 1,
                cast: u => {
                    activateKaiUlt(u);
                    u._gbKaiUltUntil = Date.now() + 8000;
                }
            }
        ],
        // 风暴龙王:风暴吐息(自身 5×5 三波)
        storm_dragon: [
            {
                radius: 2, cd: 0,
                ready: u => !u._stormS2Used,
                ok: u => gbCountEnemiesAround(u.team, u.row, u.col, 2) >= 1,
                cast: u => stormBreath(u)
            }
        ],
        // 觉醒王子:皇家护卫冲锋
        prince: [
            {
                radius: 0, cd: 0, noApproach: true,
                ready: u => (u._princeSkillCd || 0) <= 0,
                ok: u => !!gbFrontFoe(u, 6, 1),
                cast: u => princeSkill(u)
            }
        ],
        // 太乙:大变活人(7 秒复活窗口) → 意外事故(蓄力 3 秒后爆炸)
        taiyi: [
            {
                radius: 0, cd: 0, noApproach: true,
                ready: u => Date.now() >= (u._tyGbS3At || 0),
                ok: u => true,
                cast: u => taiyiGbUlt(u)
            },
            {
                radius: 2, cd: 0,
                ready: u => (u._tyS1Cd || 0) <= 0 && !u._tyS1Armed,
                ok: u => gbCountEnemiesAround(u.team, u.row, u.col, 2) >= 1,
                cast: u => taiyiSkill1(u)
            }
        ],
        // 深海:钩锁拉人 / 钢刺网
        deep_blue: [
            {
                radius: 0, cd: 0, noApproach: true,
                ready: u => true,
                ok: u => {
                    const t = gbNearestFoe(u, 10);
                    return !!(t && !t.building);
                },
                cast: u => {
                    const t = gbNearestFoe(u, 10);
                    if (t) deepBlueHook(u, t);
                }
            },
            {
                radius: 2, cd: 1,
                ready: u => true,
                ok: u => gbCountEnemiesAround(u.team, u.row, u.col, 6) >= 1,
                cast: u => {
                    const c = gbBestCenter(u, 2, 6);
                    if (c) deepBlueSpike(u, c.r, c.c);
                }
            }
        ],
        // 杨戬:虚妄破灭 / 根源之目(三段)
        yangjian: [
            {
                radius: 0, cd: 0, noApproach: true,
                ready: u => !u._yjS2Used,
                ok: u => !!gbFrontFoe(u, 4, 1),
                cast: u => yangjianSkill2(u)
            },
            {
                radius: 0, cd: 1, noApproach: true,
                ready: u => (u._yjS3Stage || 0) < 3,
                ok: u => !!gbFrontFoe(u, 6, 1),
                cast: u => yangjianSkill3(u)
            }
        ],
        // 海月:瞬华(前方月牙水波)
        haiyue: [
            {
                radius: 0, cd: 0, noApproach: true,
                ready: u => (u.haiyueS1Charges || 0) > 0,
                ok: u => !!gbFrontFoe(u, 7, 1),
                cast: u => haiyueSkill1(u)
            }
        ]
    };
    Object.keys(GB_EXTRA_SKILLS).forEach(k => {
        if (!GB_SKILLS[k]) GB_SKILLS[k] = GB_EXTRA_SKILLS[k];
    });
    // 黑绝:跳向 6 格内最近的敌人爆炸(解除附身后靠这个打)
    if (!GB_SKILLS.black_zetsu) {
        GB_SKILLS.black_zetsu = [
            {
                radius: 0, cdMs: 9000, noApproach: true,
                ready: u => true,
                ok: u => !!gbNearestFoe(u, 6),
                cast: u => gbZetsuJumpBoom(u)
            }
        ];
    }

    function gbSkillRadius(def, u) {
        const r = typeof def.radius === 'function' ? def.radius(u) : def.radius;
        // 海克斯:术式扩散(半径≥1 的范围技能 +1 格)
        if (gbHasHex('amplify') && r >= 1) return r + 1;
        return r;
    }

    function gbCountEnemiesAround(team, r, c, radius) {
        let n = 0;
        gameState.units.forEach(e => {
            if (!e || e.ghost || e._removing || e.currentHp <= 0) return;
            if (e.team === team) return;
            if (isUnitUntargetable(e)) return;
            if (gbIsImmortalFoe(e)) return;   // SCP-049 打不掉,不计入「这里人很多」
            if (Math.max(Math.abs(e.row - r), Math.abs(e.col - c)) > radius) return;
            n++;
        });
        return n;
    }

    // 在单位附近找能覆盖最多敌人的施法中心
    function gbBestCenter(u, radius, search) {
        let best = null;
        for (let dr = -search; dr <= search; dr++) {
            for (let dc = -search; dc <= search; dc++) {
                const r = u.row + dr, c = u.col + dc;
                if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) continue;
                if (gameState.units.some(x => x !== u && x.row === r && x.col === c)) continue;
                const score = gbCountEnemiesAround(u.team, r, c, radius);
                const dist = Math.max(Math.abs(dr), Math.abs(dc));
                if (!best || score > best.score || (score === best.score && dist < best.dist)) {
                    best = { r: r, c: c, score: score, dist: dist };
                }
            }
        }
        return best;
    }

    // 站在 (r,c) 时某个形状技能能打到多少敌人
    function gbShapeScore(u, spec, r, c) {
        if (!spec) return 0;
        if (spec.type === 'circle') return gbCountEnemiesAround(u.team, r, c, spec.radius | 0);
        const dir = u.team === 'red' ? -1 : 1;
        let n = 0;
        gameState.units.forEach(e => {
            if (!e || e.ghost || e._removing || e.currentHp <= 0) return;
            if (e.team === u.team) return;
            if (gbIsImmortalFoe(e)) return;   // SCP-049 打不掉,不为它走位放技能
            if (spec.type === 'fwd' || spec.type === 'line') {
                const dr = (e.row - r) * dir;
                if (dr < 1 || dr > spec.rows) return;
                if (Math.abs(e.col - c) > (spec.cols || 0)) return;
                n++;
                return;
            }
            if (Math.max(Math.abs(e.row - r), Math.abs(e.col - c)) > (spec.radius | 0)) return;
            n++;
        });
        return n;
    }

    // 找能让该形状覆盖最多敌人的落脚格(空位、在 u 附近 search 格内)
    function gbBestStand(u, spec, search) {
        let best = null;
        for (let dr = -search; dr <= search; dr++) {
            for (let dc = -search; dc <= search; dc++) {
                const r = u.row + dr, c = u.col + dc;
                if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) continue;
                if (gameState.units.some(x => x !== u && x.row === r && x.col === c && !x._removing)) continue;
                const score = gbShapeScore(u, spec, r, c);
                if (score <= 0) continue;
                const dist = Math.max(Math.abs(dr), Math.abs(dc));
                if (!best || score > best.score || (score === best.score && dist < best.dist)) {
                    best = { r: r, c: c, score: score, dist: dist };
                }
            }
        }
        return best;
    }

    // 朝目标格走 1~2 格
    function gbApproach(u, tr, tc) {
        if (gbUnitRooted(u)) return false;   // 神罗天征释放中:定身,任何寻路都不能动
        if (u._gbSpinUntil && Date.now() < u._gbSpinUntil) return false;
        const steps = gbStepCells(u);
        if (steps <= 0) return false;
        let bestCell = null, bestD = Math.max(Math.abs(tr - u.row), Math.abs(tc - u.col));
        for (let dr = -steps; dr <= steps; dr++) {
            for (let dc = -steps; dc <= steps; dc++) {
                if (!dr && !dc) continue;
                if (Math.max(Math.abs(dr), Math.abs(dc)) > steps) continue;
                const r = u.row + dr, c = u.col + dc;
                if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) continue;
                if (gameState.units.some(x => x.row === r && x.col === c)) continue;
                const d = Math.max(Math.abs(tr - r), Math.abs(tc - c));
                if (d < bestD) { bestD = d; bestCell = { r: r, c: c }; }
            }
        }
        if (!bestCell) return false;
        gameState.selectedUnit = u;
        try { moveUnit(bestCell.r, bestCell.c); } catch (e) {}
        gameState.selectedUnit = null;
        return true;
    }

    // 前方扇形/锥形内最近的敌人(行距按队伍朝向)
    // 全产产:目标处于对方烟雾里时不可被选为目标
    // 全产产:烟雾是单向掩护 —— 站在烟雾里的单位不会被外面打到,但自己照样能打外面
    // (普通模式仍沿用 isCellSmokedFor 的单方视野逻辑,不动)
    function gbCellSmoked(row, col) {
        try {
            const cell = gameState.board[row] && gameState.board[row][col];
            if (!cell) return false;
            if (gameState.units.some(u => u.row === row && u.col === col && u.spyEye)) return false;   // 视野精灵
            return !!cell.querySelector('.smoke-cover');
        } catch (e) { return false; }
    }

    function gbSmokedFoe(u, e) {
        try {
            if (!e) return false;
            if (gbCellSmoked(e.row, e.col)) return true;   // 目标在烟里:打不到
            return !!(typeof isCellSmokedFor === 'function' && isCellSmokedFor(e.row, e.col, u.team));
        } catch (err) { return false; }
    }

    function gbFrontFoe(u, rows, cols) {
        const dir = u.team === 'red' ? -1 : 1;
        let best = null, bestD = Infinity, bestImm = null, bestImmD = Infinity;
        gameState.units.forEach(e => {
            if (!e || e.ghost || e._gbHero || e._removing || e.currentHp <= 0 || e.team === u.team) return;
            if (gbSmokedFoe(u, e)) return;
            if (isUnitUntargetable(e)) return;
            const dr = (e.row - u.row) * dir;
            if (dr < 1 || dr > rows) return;
            if (Math.abs(e.col - u.col) > cols) return;
            if (Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col)) > Math.max(rows, cols)) return;
            const d = dr * 10 + Math.abs(e.col - u.col);
            // SCP-049 打不掉:前方只有它时不值得交技能,留作兜底
            if (gbIsImmortalFoe(e)) { if (d < bestImmD) { bestImmD = d; bestImm = e; } return; }
            if (d < bestD) { bestD = d; best = e; }
        });
        return best || bestImm;
    }

    // 指定距离内最近的敌人
    // SCP-049 免疫一切伤害:敌方只有在「一个能打的目标都没有」时才会勉强选择它,
    // 否则攻击/移动都会被它白吃掉。所有挑敌人的地方都先过一遍这个降权。
    function gbIsImmortalFoe(e) {
        return !!(e && (e._gbImmortal || e.cardId === 'scp049'));
    }
    function gbDropImmortalFoe(list) {
        if (!Array.isArray(list) || list.length < 2) return list;
        const real = list.filter(e => !gbIsImmortalFoe(e));
        return real.length ? real : list;
    }
    window.gbIsImmortalFoe = gbIsImmortalFoe;
    window.gbDropImmortalFoe = gbDropImmortalFoe;

    function gbNearestFoe(u, maxD) {
        let best = null, bestD = Infinity, bestImm = null, bestImmD = Infinity;
        gameState.units.forEach(e => {
            if (!e || e.ghost || e._gbHero || e._removing || e.currentHp <= 0 || e.team === u.team) return;
            if (gbSmokedFoe(u, e)) return;
            if (isUnitUntargetable(e)) return;
            const d = Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col));
            if (d > maxD) return;
            // 049 只当兜底:有别的目标就不选它
            if (gbIsImmortalFoe(e)) {
                if (d < bestImmD) { bestImmD = d; bestImm = e; }
                return;
            }
            if (d < bestD) { bestD = d; best = e; }
        });
        return best || bestImm;
    }

    // 朝敌人方向找一格可落脚的落点(最多 step 格,尽量贴近敌人)
    function gbLandNear(u, foe, step) {
        const dist = Math.max(Math.abs(foe.row - u.row), Math.abs(foe.col - u.col));
        const maxK = Math.min(step, Math.max(1, dist - 1));
        for (let k = maxK; k >= 1; k--) {
            const r = u.row + Math.round((foe.row - u.row) * (k / dist));
            const c = u.col + Math.round((foe.col - u.col) * (k / dist));
            if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) continue;
            if (r === u.row && c === u.col) continue;
            if (gameState.units.some(x => x !== u && x.row === r && x.col === c)) continue;
            return { r: r, c: c };
        }
        return { r: u.row, c: u.col };
    }

    // 佐助·加具土命:两段黑炎自动落点
    function gbSasukeFlame(u) {
        const t = gbNearestFoe(u, 4);
        if (!t) return;
        const r = t.row, c = t.col;
        try { sasukeFlameCast(u, r, c, 1); } catch (e) {}
        setTimeout(() => {
            if (!u || u._removing || u.currentHp <= 0) return;
            try { sasukeFlameCast(u, r, c, 2); } catch (e) {}
        }, 520);
    }

    // ---------- 马斑:全产产专用技能流程 ----------
    // 破军方向:四条直线里敌人最多的一条(同数量取更近)
    function gbMadaraPoJunDir(u) {
        const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        let best = null;
        dirs.forEach(pair => {
            const dr = pair[0], dc = pair[1];
            let n = 0, near = 99;
            for (let k = 1; k <= 3; k++) {
                const r = u.row + dr * k, c = u.col + dc * k;
                const e = gameState.units.find(x => x && !x._removing && !x.ghost && x.currentHp > 0 &&
                    x.team !== u.team && x.row === r && x.col === c);
                if (e) { n++; if (near > k) near = k; }
            }
            if (n > 0 && (!best || n > best.n || (n === best.n && near < best.near))) {
                best = { dr: dr, dc: dc, n: n, near: near };
            }
        });
        return best;
    }

    // 乱舞:转圈期间锁住移动,转完自动接乱舞第二段(跃击火柱)
    function gbMadaraRanbu(u) {
        u._gbMadaraStage = 2;
        u._gbSpinUntil = Date.now() + 2400;
        u._madaraS1Stage2Used = true;   // 关掉普通模式的手动选点第二段
        madaraRanbu(u);
        setTimeout(() => {
            if (!u || u._removing || u.currentHp <= 0) return;
            u._gbSpinUntil = 0;
            const t = gbNearestFoe(u, 3);
            if (t) madaraLeapPillar(u, t);
            u._gbMadaraStage = 3;   // 乱舞两段结束,下一步绝空
        }, 2450);
    }

    // 绝空第一段:跳起(不走普通模式那套选格 UI)
    function gbMadaraJump(u) {
        u._gbMadaraStage = 4;
        u._gbJumpAt = Date.now();
        u._madaraS2Used = true;
        u._madaraAirborne = true;
        u.flying = true;
        u._madaraStompReadyAt = performance.now() + 350;
        gameState.attackedUnits.delete(u.id);
        u._airAttackBonus = true;
        try { sendSkillFx('madaraJump', u); } catch (e) {}
        try { showMadaraJumpFX(u); } catch (e) {}
        try { clearHighlights(); } catch (e) {}
        gameState.selectedUnit = null;
    }

    // 绝空第二段:往敌人最密的空地砸下去
    function gbMadaraStomp(u) {
        if (!u || !u._madaraAirborne) return false;
        u._gbMadaraStage = 5;
        let land = null;
        const c = gbBestCenter(u, 1, 3);
        if (c) land = { row: c.r, col: c.c };
        if (!land) {
            const n = gbLandNear(u, gbNearestFoe(u, 3) || u, 3);
            land = { row: n.r, col: n.c };
        }
        madaraStomp(u, land);
        return true;
    }

    // 天下无双:每 0.8 秒一次近战冲撞,8 次打完自动接陨石
    function gbMadaraMusou(u) {
        try { activateMusou(u); } catch (e) {}
        u._gbMadaraStage = 5;
        u._gbMusouAtk = true;
        u._gbAtkInterval = GB_MUSOU_ATK_MS;
        u._gbAtkAt = 0;
        u.musouAttacks = 0;
        u.musouAttacksMax = GB_MUSOU_HITS;
        u._gbMusouAt = Date.now();
        try { gbMusouImmuneOn(u); } catch (e) {}
        try { clearHighlights(); } catch (e) {}
        gameState.selectedUnit = null;
        try { gbEnsurePrinceTimer(); } catch (e) {}
    }

    // ---- 无双霸体:期间不吃任何控制(冰冻/眩晕/缠绕/击倒/睡眠/黑棒/抓取) ----
    const GB_CONTROL_KEYS = ['frozen', 'stunned', 'treeBound', '_knockedDown', '_asleep', '_blackRod', 'grabbed'];
    function gbMusouImmuneOn(u) {
        if (!u || u._gbMusouImmune) return;
        const saved = {};
        GB_CONTROL_KEYS.forEach(k => {
            saved[k] = u[k];
            try { Object.defineProperty(u, k, { get: () => false, set: () => {}, configurable: true }); } catch (e) {}
        });
        u._gbMusouImmune = true;
        u._gbMusouImmuneSaved = saved;
    }
    function gbMusouImmuneOff(u) {
        if (!u || !u._gbMusouImmune) return;
        const saved = u._gbMusouImmuneSaved || {};
        GB_CONTROL_KEYS.forEach(k => {
            try {
                Object.defineProperty(u, k, { value: !!saved[k], writable: true, configurable: true, enumerable: true });
            } catch (e) {}
        });
        u._gbMusouImmune = false;
        u._gbMusouImmuneSaved = null;
    }
    window.gbMusouImmuneOn = gbMusouImmuneOn;
    window.gbMadaraMusou = gbMadaraMusou;
    window.gbMusouImmuneOff = gbMusouImmuneOff;

    function gbCastSkill(u, def, idx) {
        // 调试:记录技能释放(排查“技能好了不放/不回能量”)
        try {
            GB.casts = GB.casts || [];
            GB.casts.push({ id: u.cardId, i: idx, t: Date.now() });
            if (GB.casts.length > 80) GB.casts.shift();
        } catch (e) {}
        const prev = gameState.currentTurn;
        gameState.currentTurn = u.team;
        // 技能伤害窗口:这段时间内该单位对敌方造成的伤害吃羁绊技能加成
        try {
            gameState._gbSkillSrc = u;
            gameState._gbSkillWin = Date.now() + 2600;
            const _win = gameState._gbSkillWin;
            setTimeout(() => {
                if (gameState._gbSkillWin === _win) {
                    gameState._gbSkillSrc = null;
                    gameState._gbSkillWin = 0;
                }
            }, 2700);
        } catch (e) {}
        try { def.cast(u); } catch (e) { GB.skillErr = String((e && e.message) || e); }
        try { gbItemOnCast(u); } catch (e) {}
        gameState.currentTurn = prev;
        // 技能计时冷却:无冷却 8 秒,每个冷却回合 +3 秒;cdMs 直接给毫秒(8s/15s 这种非整数回合)
        // noCd 的技能完全不用这套计时(冷却由 ready 自己算,例如赛伊德要等召唤物全死才开始冷却)
        try {
            if (!def.noCd && typeof skillCdApply === 'function') {
                const _cdName = 'gbskill:' + (idx | 0);
                if (def.cdMs) {
                    if (!u._skillReady) u._skillReady = {};
                    const _cut = (u._gbCdCutMs || 0) + (u._gbItemCdMs || 0) + (gameState._gbHexCdCutMs || 0);
                    // 冷却缩减不能无限叠加:最低保留基础冷却的一半(game.js skillCdClampMs 同一套规则)
                    const _cdMs = (typeof window.skillCdClampMs === 'function')
                        ? window.skillCdClampMs(def.cdMs, _cut)
                        : Math.max(Math.max(1500, gameState._gbHexCdFloorMs || 1500), def.cdMs - _cut);
                    u._skillReady[_cdName] = Date.now() + _cdMs;
                    if (typeof paintSkillCdBadge === 'function') paintSkillCdBadge(u);
                } else {
                    skillCdApply(u, _cdName, def.cd || 0);
                }
            }
        } catch (e) {}
        u._gbPosTries = 0;
        u._gbPosWaits = 0;
        // 放完一个技能后只留很短的间隔,让剩下的技能尽快接上(而不是直接转普攻)
        u._gbSkillNext = Date.now() + 800;
        return true;
    }

    // 技能就绪但够不着目标时:先朝敌人走步(不是无限追击,有次数上限),
    // 让「普攻射程比技能远」的单位不会站在原地平A糊弄过去
    function gbTrySeekForSkill(u) {
        if (!u) return false;
        if ((u._gbSeekLeft || 0) <= 0) return false;
        if (Date.now() < (u._gbSeekAt || 0)) return false;
        const foe = gbNearestFoe(u, 99);
        if (!foe) return false;
        const d = Math.max(Math.abs(foe.row - u.row), Math.abs(foe.col - u.col));
        if (d <= 1) return false;               // 已经贴脸,再近也没用
        // 优先朝人堆走(范围技能能一次打更多),没人堆再朝最近敌人正面靠
        let tr, tc;
        const crowd = gbBestCenter(u, 2, 6);
        if (crowd && crowd.score >= 2) {
            tr = crowd.r; tc = crowd.c;
        } else {
            const dir = u.team === 'red' ? -1 : 1;
            tr = foe.row - dir; tc = foe.col;
            if (!isValidPosition(tr, tc) || gameState.units.some(x => x !== u && x.row === tr && x.col === tc)) {
                tr = foe.row; tc = foe.col;
            }
        }
        u._gbSeekAt = Date.now() + 240;
        u._gbSeekLeft = Math.max(0, (u._gbSeekLeft || 0) - 1);
        return gbApproach(u, tr, tc);
    }

    // 返回 'cast' | 'move' | false
    function gbAutoCast(u) {
        // 天下无双 / 陨石演出期间:马斑不能用任何技能
        if (u && u.cardId === 'madara') {
            const _meteorBusy = (u._madaraMeteorUntil || 0) > Date.now() || !!gameState._meteorAnimating;
            if (u.inMusou || _meteorBusy) return false;
        }
        const defs = GB_SKILLS[u.cardId];
        if (!defs || !defs.length) return false;
        // 先把「现在就能放」的技能全部试一遍;都不行再考虑走过去(避免为了追近身技能而不放远程技能)
        let seekPending = false;
        for (let i = 0; i < defs.length; i++) {
            const def = defs[i];
            // 冷却中(实时秒数) → 换下一个技能/等冷却
            try {
                if (!def.noCd && typeof skillCdLeftMs === 'function' && skillCdLeftMs(u, 'gbskill:' + i) > 0) continue;
            } catch (e) {}
            try { if (!def.ready(u)) continue; } catch (e) { continue; }
            // ---- 形状技能:先走到能把该技能罩住最多敌人的格子(ok 门由形状覆盖数代替) ----
            if (def.shape) {
                const _spec = (typeof def.shape === 'function') ? def.shape(u) : def.shape;
                const search = def.search || 4;
                const curPos = gbShapeScore(u, _spec, u.row, u.col);
                const bestPos = gbBestStand(u, _spec, search);
                const _tries = u._gbPosTries || 0;
                if (bestPos && bestPos.score > curPos && GB.tickCount < 112 && _tries < 6) {
                    // 连续走位太久还没出手:说明站位怎么调都不满意,放弃技能让普攻接管,
                    // 否则一堆单位会为了「罩住更多人」原地来回蹭,看起来像站着看戏
                    u._gbPosStreak = (u._gbPosStreak || 0) + 1;
                    if (u._gbPosStreak > 8) { u._gbPosStreak = 0; u._gbPosTries = 6; }
                    if (gbApproach(u, bestPos.r, bestPos.c)) {
                        u._gbPosTries = _tries + 1;
                        u._gbPosWaits = 0;
                        u._gbSkillNext = Date.now() + 240;
                        return 'move';
                    }
                    // 这一拍移速还没攒够:别急着放,等走位到位(最多等 6 拍)
                    const _waits = (u._gbPosWaits || 0) + 1;
                    u._gbPosWaits = _waits;
                    if (_waits <= 3) {
                        u._gbSkillNext = Date.now() + 200;
                        return 'move';
                    }
                }
                u._gbPosWaits = 0;
                const nowPos = gbShapeScore(u, _spec, u.row, u.col);
                if (nowPos < (def.min || 1)) {
                    // 形状技能还罩不到人:记一笔,等其它技能试完再走过去
                    seekPending = true;
                    continue;
                }
                gbCastSkill(u, def, i);
                return 'cast';
            }
            // 定向/选点类技能:先确认有可打目标(打空不回能量,等于白交技能)
            if (typeof def.ok === 'function') {
                let v = false;
                try { v = !!def.ok(u); } catch (e) { v = false; }
                if (!v) {
                    // 够不着:记一笔,先把其它能放的技能试完再过去
                    if (!def.noApproach) seekPending = true;
                    continue;
                }
            }
            if (!def.noApproach) {
                const radius = gbSkillRadius(def, u);
                const cur = gbCountEnemiesAround(u.team, u.row, u.col, radius);
                const best = gbBestCenter(u, radius, 4);
                // 人群中心比自己脚下能打到更多 → 先走过去(技能留着下一拍放)
                if (best && best.score > cur && GB.tickCount < 110) {
                    if (gbApproach(u, best.r, best.c)) {
                        u._gbPosTries = (u._gbPosTries || 0) + 1;
                        u._gbPosWaits = 0;
                        u._gbSkillNext = Date.now() + 260;
                        return 'move';
                    }
                    // 这一拍移速还没攒够:先别急着放,等走位到位(最多等 6 拍)
                    const _w2 = (u._gbPosWaits || 0) + 1;
                    u._gbPosWaits = _w2;
                    if (_w2 <= 3) {
                        u._gbSkillNext = Date.now() + 200;
                        return 'move';
                    }
                }
                u._gbPosWaits = 0;
                if (cur < (def.min || 1)) {
                    // 技能范围里没人:记一笔,等其它技能试完再走过去
                    seekPending = true;
                    continue;
                }
            }
            gbCastSkill(u, def, i);
            return 'cast';
        }
        // 没有任何技能现在能放:如果是因为距离不够,先走过去(而不是原地平A)
        if (seekPending && gbTrySeekForSkill(u)) return 'move';
        return false;
    }

    // 猕猴桃:自动挑一个 3×3 罩住最多敌人的落点掷金箍棒
    function gbKiwiBestCell(u) {
        let best = null, bestScore = 0;
        const R = (function () { try { return gbSkillRadius({ radius: 1 }, u); } catch (e) { return 1; } })();
        for (let r = u.row - 6; r <= u.row + 6; r++) {
            for (let c = u.col - 6; c <= u.col + 6; c++) {
                if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) continue;
                if (Math.max(Math.abs(r - u.row), Math.abs(c - u.col)) > 6) continue;
                let n = 0;
                gameState.units.forEach(e => {
                    if (!e || e.team === u.team || e._removing || e.ghost || e._gbHero || e.currentHp <= 0) return;
                    if (isUnitUntargetable(e)) return;
                    if (Math.max(Math.abs(e.row - r), Math.abs(e.col - c)) > R) return;
                    n++;
                });
                if (n > bestScore) { bestScore = n; best = { r: r, c: c }; }
            }
        }
        return bestScore > 0 ? best : null;
    }

    // ---- 猕猴桃(全产产):金箍棒跟随敌人缓慢移动,每转一圈打一次,三圈后换新棒 ----
    const GB_KIWI_SPIN_MS = 1100;    // 转一圈的时间
    const GB_KIWI_SPINS = 3;         // 一根棒转三圈
    const GB_KIWI_FOLLOW_MS = 700;   // 跟随敌人挪一格的间隔

    // 金箍棒范围:默认 3×3,吃「技能范围 +1」这类加成
    function gbKiwiRadius(u) {
        try { return gbSkillRadius({ radius: 1 }, u); } catch (e) { return 1; }
    }

    function gbKiwiCountAt(u, r, c, R) {
        let n = 0;
        gameState.units.forEach(e => {
            if (!e || e.team === u.team || e._removing || e.ghost || e.currentHp <= 0) return;
            if (isUnitUntargetable(e)) return;
            if (Math.max(Math.abs(e.row - r), Math.abs(e.col - c)) > R) return;
            n++;
        });
        return n;
    }

    function gbKiwiStaffEl(u) {
        return document.querySelector('.gb-kiwi-staff[data-owner="' + u.id + '"]');
    }

    function gbKiwiStaffClearDom(u) {
        const el = gbKiwiStaffEl(u);
        if (el && el.parentNode) el.parentNode.removeChild(el);
    }

    function gbKiwiStaffRender(u) {
        const st = u._gbStaff;
        const board = document.getElementById('gameBoard');
        if (!st || !board) return;
        const cell = gameState.board[st.row] && gameState.board[st.row][st.col];
        if (!cell) return;
        const cs = cell.offsetWidth || 32, ch = cell.offsetHeight || cs;
        const x = cell.offsetLeft + cs / 2, y = cell.offsetTop + ch / 2;
        let el = gbKiwiStaffEl(u);
        if (!el) {
            el = document.createElement('div');
            el.className = 'kiwi-staff gb-kiwi-staff';
            el.dataset.owner = u.id;
            board.appendChild(el);
        }
        el.style.left = x + 'px';
        el.style.top = y + 'px';
    }

    function gbKiwiStaffClear(u) {
        try { gbKiwiStaffClearDom(u); } catch (e) {}
        if (u) u._gbStaff = null;
    }

    // 每次转圈的伤害:数值 = 攻击力(吃技能伤害加成),按护甲减免
    function gbKiwiStaffHit(u, st) {
        const R = gbKiwiRadius(u);
        const base = Math.max(1, Math.round((u.attack || 0) * (1 + (u._gbSkillPct || 0)) * 10) / 10);
        // 转圈闪光
        try { kiwiHitVisual(st.row, st.col); } catch (e) {}
        try { if (typeof playSfx === 'function') playSfx('kiwiThrow'); } catch (e) {}
        gameState.units.slice().forEach(e => {
            if (!e || e.team === u.team || e._removing || e.ghost || e.currentHp <= 0) return;
            if (Math.max(Math.abs(e.row - st.row), Math.abs(e.col - st.col)) > R) return;
            if (isUnitUntargetable(e)) return;
            const dmg = Math.max(0, base - Math.max(0, e.armor || 0));
            e.currentHp -= dmg;
            try { updateUnitHp(e); } catch (err) {}
            try { showCritText(e.row, e.col, '金箍棒 -' + dmg); } catch (err) {}
            if (e.currentHp <= 0) { try { removeUnit(e); } catch (err) {} }
        });
    }

    // 缓慢跟随:优先挪到能罩住更多敌人的相邻格;一个人都打不到时朝最近的敌人挪一格
    function gbKiwiStaffFollow(u, st) {
        const R = gbKiwiRadius(u);
        const curN = gbKiwiCountAt(u, st.row, st.col, R);
        let best = null, bestN = curN;
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (!dr && !dc) continue;
                const r = st.row + dr, c = st.col + dc;
                if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) continue;
                if (Math.max(Math.abs(r - u.row), Math.abs(c - u.col)) > 6) continue;   // 不出投掷范围
                const n = gbKiwiCountAt(u, r, c, R);
                if (n > bestN) { bestN = n; best = { r: r, c: c }; }
            }
        }
        // 空转:朝着最近的敌人方向挪一格,别原地打空气
        if (!best && curN === 0) {
            let foe = null, fd = Infinity;
            gameState.units.forEach(e => {
                if (!e || e.team === u.team || e._removing || e.ghost || e.currentHp <= 0) return;
                const d = Math.max(Math.abs(e.row - st.row), Math.abs(e.col - st.col));
                if (d < fd) { fd = d; foe = e; }
            });
            if (foe) {
                const dr = Math.sign(foe.row - st.row), dc = Math.sign(foe.col - st.col);
                const r = st.row + dr, c = st.col + dc;
                if (r >= 0 && r < SIZE && c >= 0 && c < SIZE
                    && Math.max(Math.abs(r - u.row), Math.abs(c - u.col)) <= 6) {
                    best = { r: r, c: c };
                }
            }
        }
        if (best) { st.row = best.r; st.col = best.c; gbKiwiStaffRender(u); }
    }

    function gbKiwiTick(u) {
        const now = Date.now();
        const st = u._gbStaff;
        if (!st) {
            if (now < (u._gbAtkAt || 0)) return;
            const cell = gbKiwiBestCell(u);
            if (!cell) return;
            u._gbStaff = { row: cell.r, col: cell.c, born: now, spins: 0,
                nextAt: now + GB_KIWI_SPIN_MS, followAt: now + GB_KIWI_FOLLOW_MS };
            u._gbAtkAt = now + GB_KIWI_SPIN_MS * GB_KIWI_SPINS + 200;
            gbKiwiStaffRender(u);
            try { showHeroDeployText(u, '金箍棒!', '#f7d51d', 700); } catch (e) {}
            return;
        }
        // 跟随
        if (now >= (st.followAt || 0)) {
            st.followAt = now + GB_KIWI_FOLLOW_MS;
            try { gbKiwiStaffFollow(u, st); } catch (e) {}
        }
        // 转圈
        if (now >= st.nextAt) {
            st.nextAt = now + GB_KIWI_SPIN_MS;
            try { gbKiwiStaffHit(u, st); } catch (e) { GB.kiwiErr = String((e && e.message) || e); }
            st.spins += 1;
            if (st.spins >= GB_KIWI_SPINS) {
                // 转满三圈:旧棒消失,下一拍立刻扔第二根
                gbKiwiStaffClear(u);
                u._gbAtkAt = 0;
            } else {
                gbKiwiStaffRender(u);
            }
        }
    }


    // ---------- 雷电蛙:双光球三角电场 ----------
    // 攻击节奏:左球出手 → 0.5 秒后右球出手 → 两球到位瞬间结算三角区域伤害
    // → 停留 0.5 秒后两球飞回本体 → 才能再次攻击
    const GB_FROG_ORB_GAP_MS = 500;      // 两颗球的间隔
    const GB_FROG_TRAVEL_MS = 260;       // 光球飞行时间
    const GB_FROG_RETURN_MS = 500;       // 伤害后停留时间,之后飞回
    const GB_FROG_ZONE_MS = 800;         // 电场区域显示时长

    function gbFrogOrbEl(u, side) {
        return document.querySelector('#gameBoard .gb-frog-orb[data-orb="' + u.id + '_' + side + '"]');
    }
    // 从本体位置生成一颗光球,飞到 (r,c)
    function gbFrogOrb(u, side, r, c) {
        const board = document.getElementById('gameBoard');
        if (!board) return null;
        let el = gbFrogOrbEl(u, side);
        if (!el) {
            el = document.createElement('div');
            el.className = 'gb-frog-orb';
            el.dataset.orb = u.id + '_' + side;
            el.style.left = (u.col * cellW + cellW / 2) + 'px';
            el.style.top = (u.row * cellH + cellH / 2) + 'px';
            board.appendChild(el);
        }
        setTimeout(() => {
            try {
                el.style.left = (c * cellW + cellW / 2) + 'px';
                el.style.top = (r * cellH + cellH / 2) + 'px';
            } catch (e) {}
        }, 30);
        return el;
    }
    function gbFrogOrbsClear(u) {
        try {
            document.querySelectorAll('#gameBoard .gb-frog-orb').forEach(e => {
                if (!u || (e.dataset.orb || '').indexOf(u.id) === 0) e.remove();
            });
        } catch (e) {}
        try {
            document.querySelectorAll('#gameBoard .gb-frog-zone polygon, #gameBoard .gb-frog-zone polyline').forEach(e => {
                if (!u || (e.dataset.frog || '') === u.id) e.remove();
            });
        } catch (e) {}
    }
    // 光球飞回本体
    function gbFrogOrbsReturn(u) {
        ['l', 'r'].forEach(side => {
            const el = gbFrogOrbEl(u, side);
            if (!el || !u) return;
            try {
                el.style.left = (u.col * cellW + cellW / 2) + 'px';
                el.style.top = (u.row * cellH + cellH / 2) + 'px';
            } catch (e) {}
        });
    }
    // 目标左右两格(越界就贴边)
    function gbFrogSideCell(t, dir) {
        const c = Math.max(0, Math.min(SIZE - 1, (t.col || 0) + dir));
        return { r: t.row, c: c };
    }
    // 蓝色闪电折线:在两点之间画一条锯齿电弧(每次重画会抖动,像真的放电)
    function gbFrogBoltPoints(ax, ay, bx, by) {
        const dx = bx - ax, dy = by - ay;
        const len = Math.hypot(dx, dy) || 1;
        const segs = Math.max(3, Math.min(11, Math.round(len / (cellW * 0.5))));
        const amp = Math.min(cellW * 0.26, 6 + len * 0.07);
        const nx = -dy / len, ny = dx / len;
        const pts = [];
        for (let i = 0; i <= segs; i++) {
            const t = i / segs;
            let x = ax + dx * t, y = ay + dy * t;
            if (i > 0 && i < segs) {
                const k = (Math.random() * 2 - 1) * amp;
                x += nx * k;
                y += ny * k;
            }
            pts.push(Math.round(x) + ',' + Math.round(y));
        }
        return pts.join(' ');
    }
    function gbFrogZoneDraw(u, a, b) {
        const board = document.getElementById('gameBoard');
        if (!board) return;
        const ns = 'http://www.w3.org/2000/svg';
        let svg = board.querySelector('svg.gb-frog-zone');
        if (!svg) {
            svg = document.createElementNS(ns, 'svg');
            svg.setAttribute('class', 'gb-frog-zone');
            board.appendChild(svg);
        }
        const w = board.clientWidth || (cellW * SIZE), h = board.clientHeight || (cellH * SIZE);
        svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        svg.setAttribute('width', w);
        svg.setAttribute('height', h);
        const px = (r, c) => [c * cellW + cellW / 2, r * cellH + cellH / 2];
        const P = [px(u.row, u.col), px(a.r, a.c), px(b.r, b.c)];
        // 极淡的蓝色区域底(只是让人看得清电场范围)
        const poly = document.createElementNS(ns, 'polygon');
        poly.setAttribute('points', P.map(p => Math.round(p[0]) + ',' + Math.round(p[1])).join(' '));
        poly.setAttribute('class', 'gb-frog-field');
        poly.dataset.frog = u.id;
        svg.appendChild(poly);
        // 三条蓝色闪电:左球↔右球、两球↔本体
        const edges = [[P[1], P[2]], [P[0], P[1]], [P[2], P[0]]];
        const bolts = [];
        edges.forEach(([s, e], idx) => {
            ['gb-frog-bolt', 'gb-frog-bolt-core'].forEach(cls => {
                const pl = document.createElementNS(ns, 'polyline');
                pl.setAttribute('class', cls);
                pl.setAttribute('points', gbFrogBoltPoints(s[0], s[1], e[0], e[1]));
                pl.dataset.frog = u.id;
                pl.dataset.edge = String(idx);
                pl.dataset.layer = cls;
                svg.appendChild(pl);
                bolts.push({ el: pl, s: s, e: e });
            });
        });
        // 电弧抖动:每隔一小会重新生成折线顶点(220ms 一次,慢一些)
        const iv = setInterval(() => {
            bolts.forEach(o => {
                try { o.el.setAttribute('points', gbFrogBoltPoints(o.s[0], o.s[1], o.e[0], o.e[1])); } catch (e) {}
            });
        }, 220);
        setTimeout(() => {
            try { clearInterval(iv); } catch (e) {}
            try { poly.remove(); } catch (e) {}
            bolts.forEach(o => { try { o.el.remove(); } catch (e) {} });
        }, GB_FROG_ZONE_MS);
    }
    // 点是否在三角形内(坐标用「列=dx 行=dy」的格子中心系);三点近共线时退化为线段
    function gbFrogSegDist(px, py, x1, y1, x2, y2) {
        const dx = x2 - x1, dy = y2 - y1;
        const len2 = dx * dx + dy * dy;
        let t = len2 ? ((px - x1) * dx + (py - y1) * dy) / len2 : 0;
        t = Math.max(0, Math.min(1, t));
        return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    }
    function gbFrogInTri(px, py, ax, ay, bx, by, cx, cy) {
        const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
        const EPS = 0.36;    // 电场有厚度:贴着边的格子也算在内
        if (Math.abs(area) < 1e-6) {
            return gbFrogSegDist(px, py, ax, ay, bx, by) <= 0.55
                || gbFrogSegDist(px, py, bx, by, cx, cy) <= 0.55
                || gbFrogSegDist(px, py, cx, cy, ax, ay) <= 0.55;
        }
        const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
        const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
        const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
        const neg = (d1 < 0) || (d2 < 0) || (d3 < 0);
        const pos = (d1 > 0) || (d2 > 0) || (d3 > 0);
        if (!(neg && pos)) return true;
        return gbFrogSegDist(px, py, ax, ay, bx, by) <= EPS
            || gbFrogSegDist(px, py, bx, by, cx, cy) <= EPS
            || gbFrogSegDist(px, py, cx, cy, ax, ay) <= EPS;
    }
    // 目标本身必中(不然敌人站在三角边界上时,点名的目标反而一点伤都不吃)
    function gbFrogHits(u, e, st) {
        if (!e || !st) return false;
        if (e.id === st.targetId) return true;
        const a = st.left, b = st.right;
        return gbFrogInTri(e.col, e.row, u.col, u.row, a.c, a.r, b.c, b.r);
    }
    function gbFrogBurst(u, st) {
        if (!u || u._removing || u.currentHp <= 0 || !st) return;
        if (GB.phase !== 'combat') return;
        const a = st.left, b = st.right;
        try { gbFrogZoneDraw(u, a, b); } catch (e) {}
        const dmg = Math.max(1, Math.round(u.attack || 1));
        gameState.units.slice().forEach(e => {
            if (!e || e === u || e.team === u.team || e.ghost || e._removing || e.currentHp <= 0) return;
            if (e._gbHero || e.heroUnit) return;
            if (!gbFrogHits(u, e, st)) return;
            try { showCritText(e.row, e.col, '-' + dmg); } catch (err) {}
            e.currentHp -= dmg;
            try { updateUnitHp(e); } catch (err) {}
            if (e.currentHp <= 0) { try { removeUnit(e); } catch (err) {} }
        });
    }
    function gbFrogCast(u, t, optLeft, optRight) {
        if (!u || !t) return false;
        // 球位可以由选点算法指定(尽量框住更多敌人);不传就退化成目标左右各一格
        const left = optLeft || gbFrogSideCell(t, -1);
        const right = optRight || gbFrogSideCell(t, +1);
        u._gbFrogBusy = true;
        u._gbFrog = { left: left, right: right, targetId: t.id };
        try { gbFrogOrb(u, 'l', left.r, left.c); } catch (e) {}
        setTimeout(() => {
            try { if (GB.phase === 'combat' && !u._removing && u.currentHp > 0) gbFrogOrb(u, 'r', right.r, right.c); } catch (e) {}
        }, GB_FROG_ORB_GAP_MS);
        setTimeout(() => {
            try { if (GB.phase === 'combat' && !u._removing && u.currentHp > 0) gbFrogBurst(u, u._gbFrog); } catch (e) { GB.errFrog = String((e && e.message) || e); }
        }, GB_FROG_ORB_GAP_MS + GB_FROG_TRAVEL_MS);
        // 伤害后停留 0.5 秒 → 光球飞回本体,落地即解除锁定,可以再次攻击
        setTimeout(() => {
            try { if (!u._removing) gbFrogOrbsReturn(u); } catch (e) {}
            u._gbFrog = null;
            u._gbFrogBusy = false;
        }, GB_FROG_ORB_GAP_MS + GB_FROG_TRAVEL_MS + GB_FROG_RETURN_MS);
        setTimeout(() => {
            if (u._gbFrogBusy) return;   // 期间又打了一轮:场上的球是新的,别清
            try { gbFrogOrbsClear(u); } catch (e) {}
        }, GB_FROG_ORB_GAP_MS + GB_FROG_TRAVEL_MS + GB_FROG_RETURN_MS + GB_FROG_TRAVEL_MS);
        return true;
    }
    function gbFrogPickTarget(u) {
        let best = null, bestScore = Infinity;
        const range = u.attackRange || 6;
        gameState.units.forEach(e => {
            if (!e || e === u || e.team === u.team || e.ghost || e._removing || e.currentHp <= 0) return;
            if (e._gbHero || e.heroUnit) return;
            try { if (isUnitUntargetable(e)) return; } catch (err) {}
            try { if (gbSmokedFoe(u, e)) return; } catch (err) {}
            const d = Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col));
            if (d > range) return;
            const sc = (gbIsImmortalFoe(e) ? 500 : 0) + d;
            if (sc < bestScore) { bestScore = sc; best = e; }
        });
        return best;
    }
    // 三角形(青蛙 · 左球 · 右球)里能罩住几个敌人
    function gbFrogTriCount(u, forceId, left, right) {
        let n = 0;
        gameState.units.forEach(e => {
            if (!e || e === u || e.team === u.team || e.ghost || e._removing || e.currentHp <= 0) return;
            if (e._gbHero || e.heroUnit) return;
            if (forceId && e.id === forceId) { n++; return; }
            if (gbFrogInTri(e.col, e.row, u.col, u.row, left.c, left.r, right.c, right.r)) n++;
        });
        return n;
    }
    // 选点:射程内挑「目标 + 左右球位」,让放电三角形框住最多敌人;数量相同再比距离
    function gbFrogPickPlan(u) {
        const range = u.attackRange || 6;
        const cands = [];
        gameState.units.forEach(e => {
            if (!e || e === u || e.team === u.team || e.ghost || e._removing || e.currentHp <= 0) return;
            if (e._gbHero || e.heroUnit) return;
            try { if (isUnitUntargetable(e)) return; } catch (err) {}
            try { if (gbSmokedFoe(u, e)) return; } catch (err) {}
            if (gbIsImmortalFoe(e)) return;   // 无敌单位不主动打
            const d = Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col));
            if (d > range) return;
            cands.push({ e: e, d: d });
        });
        if (!cands.length) return null;
        let best = null;
        cands.forEach(({ e, d }) => {
            // 左右球各试 1~3 格:张角越大罩得越多
            for (let dl = 1; dl <= 3; dl++) {
                for (let dr = 1; dr <= 3; dr++) {
                    const L = gbFrogSideCell(e, -dl);
                    const R = gbFrogSideCell(e, dr);
                    if (L.c === R.c) continue;
                    const n = gbFrogTriCount(u, e.id, L, R);
                    const score = n * 1000 - (dl + dr) * 3 - d;
                    if (!best || score > best.score) best = { target: e, left: L, right: R, count: n, score: score };
                }
            }
        });
        return best;
    }
    function gbThunderFrogTick(u) {
        if (!u || u._removing || u.currentHp <= 0) return;
        if (u._gbFrogBusy) return;              // 光球还没回来:不能再次攻击
        try { if (gbBlocked(u)) return; } catch (e) {}
        if (Date.now() < (u._gbFrogNextAt || 0)) return;
        const plan = gbFrogPickPlan(u);
        if (plan && plan.target && gbFrogCast(u, plan.target, plan.left, plan.right)) return;
        // 射程内没人:朝最近的敌人走位
        try { gbStepMove(u); } catch (e) {}
    }
    window.gbThunderFrogTick = gbThunderFrogTick;
    window.gbFrogCast = gbFrogCast;
    window.gbFrogPickPlan = gbFrogPickPlan;
    window.gbFrogOrbsClear = gbFrogOrbsClear;

    // ---------- SCP-049:疫医 ----------
    // 规则:每回合只击杀 1 名敌方单位(优先非召唤物/非亲卫队)→ 3 秒后原地复活成己方单位
    //(保留全部能力,能正常走位/攻击/放技能,归类为临时召唤物:不占人口、回合结束归位)
    // 击杀完成后走到己方英雄旁边待命;若 049 是一方唯一剩余单位,判对面赢下本回合
    const GB_049_CONVERT_MS = 3000;
    const GB_049_CONVERT_MUL = 1.5;      // 转化后的生命/攻击倍率
    function gbIs049(u) { return !!(u && (u.scp049 || u.cardId === 'scp049')); }
    // 一回合能击杀几个:1/2/3 星 = 1/2/3 个
    function gb049QuotaOf(u) {
        return Math.max(1, Math.min(3, ((u && (u._gbStar || u._gbParentStar)) || 1) | 0));
    }
    function gb049QuotaDone(u) {
        return !u || (u._049KillCount || 0) >= gb049QuotaOf(u);
    }
    window.gb049QuotaOf = gb049QuotaOf;
    // 召唤物/亲卫队/战车这类「杂兵」:049 优先挑真正的卡牌单位
    function gb049IsSummonish(e) {
        if (!e) return true;
        if (e._gbAsalaSummon || e._gbSaeedSummon || e._gbTraitIgnore || e._gb049Convert) return true;
        if (e.guard || e.tank || e.skeleton || e.nightBat || e.skullSoldier || e.balloonOwner || e._gbOwnerKey) return true;
        if (e.summonerId) return true;
        return false;
    }
    // 049 的目标优先级:非召唤物/非亲卫队 > 战力最高 > 离得近的
    // 战力 = 实际血量 + DPS(攻击/攻击间隔) + 护甲穿甲 + 射程 + 星级权重。
    // 只看「生命+攻击」会让高护甲/高攻速的强卡被低星单位反超。
    function gb049AvgStat(e) {
        if (!e) return 0;
        const hp = Math.max(1, e.maxHp || 1);
        const atk = Math.max(0, e.attack || 0);
        const star = Math.max(1, Math.min(3, (e._gbStar || e._gbParentStar || 1) | 0));
        let iv = e._gbAtkInterval || e.attackInterval || 1000;
        if (!(iv > 120)) iv = 1000;
        const dps = atk * (1000 / iv);
        const arm = (e.armor || 0) + (e.armorPen || 0) * 0.6;
        const rng = Math.max(0, Math.min(6, (e.attackRange || 1) - 1));
        // 星级单列一项权重:三星一定压过一星,和玩家直觉一致
        return hp * 0.5 + dps * 4 + arm * 2.5 + rng * 0.8 + (star - 1) * 5;
    }
    function gb049PickTarget(u) {
        let best = null, bestSummon = 2, bestAvg = -Infinity, bestD = Infinity;
        gameState.units.forEach(e => {
            if (!e || e.team === u.team || e.ghost || e._removing || e.currentHp <= 0) return;
            if (e._gbHero || e.heroUnit) return;
            try { if (isUnitUntargetable(e)) return; } catch (err) {}
            if (e.flying) { try { if (!canHitAirUnit(u)) return; } catch (err) {} }
            const sm = gb049IsSummonish(e) ? 1 : 0;
            const avg = gb049AvgStat(e);
            const d = Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col));
            const better = (sm < bestSummon)
                || (sm === bestSummon && avg > bestAvg + 1e-6)
                || (sm === bestSummon && Math.abs(avg - bestAvg) <= 1e-6 && d < bestD);
            if (better) { bestSummon = sm; bestAvg = avg; bestD = d; best = e; }
        });
        return best;
    }
    window.gb049PickTarget = gb049PickTarget;
    // 排查用:列出候选评分表(谁被选、为什么)
    window.gb049Candidates = function (u) {
        if (!u) u = (gameState.units || []).find(x => x && (x.cardId === 'scp049' || x.scp049));
        if (!u) return [];
        const out = [];
        (gameState.units || []).forEach(e => {
            if (!e || e.team === u.team || e.ghost || e._removing || e.currentHp <= 0) return;
            out.push({
                id: e.cardId || e.name, star: e._gbStar || e._gbParentStar || 1,
                hp: Math.round(e.maxHp || 0), atk: Math.round((e.attack || 0) * 10) / 10,
                score: Math.round(gb049AvgStat(e) * 10) / 10,
                summonish: gb049IsSummonish(e), hero: !!(e._gbHero || e.heroUnit)
            });
        });
        return out.sort((a, b) => b.score - a.score);
    };
    window.gb049AvgStat = gb049AvgStat;
    // 转化中的地面标记(3 秒倒计时)
    function gb049ShowPending(r, c) {
        const cell = gameState.board[r] && gameState.board[r][c];
        if (!cell) return;
        const el = document.createElement('div');
        el.className = 'gb-049-pending';
        el.innerHTML = '<i></i><b>转化中</b>';
        cell.appendChild(el);
        setTimeout(() => { if (el.parentNode) el.remove(); }, GB_049_CONVERT_MS + 200);
    }
    function gb049Kill(u, t) {
        if (!u || !t) return false;
        u._gbAtkAt = Date.now() + 1000;
        const r0 = t.row, c0 = t.col;
        let snap = null;
        try {
            snap = {
                cardId: t.cardId || '',
                star: t._gbStar || t._gbParentStar || 1,
                card: (typeof cardLibrary !== 'undefined' && t.cardId) ? (cardLibrary.find(c => c.id === t.cardId) || null) : null
            };
        } catch (e) { snap = null; }
        try { showBulletFx(u.row, u.col, t.row, t.col, 'purple', u, t); } catch (e) {}
        try { showCritText(t.row, t.col, '收容'); } catch (e) {}
        try { t.currentHp = 0; } catch (e) {}
        try { removeUnit(t); } catch (e) {}
        // 有复活类被动的没死成:这次击杀不算,下拍继续找目标
        const alive = gameState.units.some(x => x && x.id === t.id && x.currentHp > 0 && !x._removing);
        if (alive) return false;
        u._049KillCount = (u._049KillCount || 0) + 1;
        u._049Used = (u._049KillCount >= gb049QuotaOf(u));   // 还有名额就继续找下一个目标
        try { gb049ShowPending(r0, c0); } catch (e) {}
        GB._049Timers = GB._049Timers || [];
        const timer = setTimeout(() => {
            try { gb049Convert(u, snap, r0, c0); } catch (e) { GB.err049 = String((e && e.message) || e); }
        }, GB_049_CONVERT_MS);
        GB._049Timers.push(timer);
        return true;
    }
    function gb049Convert(owner, snap, r0, c0) {
        if (!GB.active || GB.phase !== 'combat') return null;
        if (!snap) return null;
        const team = (owner && owner.team) || 'red';
        let nu = null;
        if (snap.card && typeof createUnitFromCard === 'function') {
            let row = r0, col = c0;
            const occupied = gameState.units.some(x => x && !x._removing && x.row === row && x.col === col);
            if (occupied) {
                const sp = nearbyFreeSpot(r0, c0, null, team, 5);
                if (sp) { row = sp.row; col = sp.col; }
            }
            try { nu = createUnitFromCard(gbScaledCard(snap.card, snap.star || 1), team, row, col); } catch (e) { nu = null; }
            if (nu) {
                nu._gbStar = snap.star || 1;
                nu.row = row; nu.col = col;
                try { gbApplyCardAtkInterval(nu); } catch (e) {}
                try { gbApplyCardGbTweaks(nu); } catch (e) {}
                nu._gb049Convert = true;     // 回合结束归位
                nu._gbTraitIgnore = true;    // 不吃也不加羁绊
                nu.summonerId = 'gb_049';    // 不占人口、不算存活本体
                nu._gbShield = 0;
                nu._gbMonsterTier = 0;
                try { if (nu.beautyVine) gbVineStarDR(nu); } catch (e) {}
                // 被转化者获得强化:生命与攻击 ×1.5
                nu.maxHp = Math.max(1, Math.round((nu.maxHp || 1) * GB_049_CONVERT_MUL));
                nu.currentHp = nu.maxHp;
                nu.attack = Math.round((nu.attack || 0) * GB_049_CONVERT_MUL * 10) / 10;
                gameState.units.push(nu);
                try { renderUnit(nu); } catch (e) {}
                try { showHeroDeployText(nu, '转化完成', '#8e44ad', 1000); } catch (e) {}
            }
        }
        if (GB.phase !== 'combat') {   // 落地时战斗已经结束:直接清掉
            if (nu && gameState.units.indexOf(nu) >= 0) {
                try { const el = document.querySelector('.unit[data-unit-id="' + nu.id + '"]'); if (el) el.remove(); } catch (e) {}
                gameState.units = gameState.units.filter(x => x !== nu);
            }
        }
        return nu;
    }
    // 击杀完成后:走到己方英雄旁边待命(不攻击、不移动)
    function gb049GoIdle(u) {
        let hero = null;
        try { hero = gbHeroOf(u.team); } catch (e) { hero = null; }
        if (!hero) return;
        const d = Math.max(Math.abs(hero.row - u.row), Math.abs(hero.col - u.col));
        if (d <= 1) return;
        try { gbApproach(u, hero.row, hero.col); } catch (e) {}
    }
    function gb049Tick(u) {
        if (!u || u._removing || u.currentHp <= 0) return;
        try { if (gbBlocked(u)) return; } catch (e) {}
        if (gb049QuotaDone(u)) { gb049GoIdle(u); return; }   // 本回合的击杀名额用完了:回英雄旁边待命
        const t = gb049PickTarget(u);
        if (!t) return;
        const d = Math.max(Math.abs(t.row - u.row), Math.abs(t.col - u.col));
        if (d <= (u.attackRange || 2) && Date.now() >= (u._gbAtkAt || 0)) {
            if (gb049Kill(u, t)) return;
        }
        try { gbApproach(u, t.row, t.col); } catch (e) {}
    }
    // 回合结束/开战前清理:撤走转化单位、取消未完成的转化
    function gb049Clear() {
        (GB._049Timers || []).forEach(t => { try { clearTimeout(t); } catch (e) {} });
        GB._049Timers = [];
        try { document.querySelectorAll('.gb-049-pending').forEach(e => e.remove()); } catch (e) {}
        const arr = (gameState.units || []).filter(u => u && u._gb049Convert);
        if (!arr.length) return 0;
        arr.forEach(u => {
            try { const el = document.querySelector('.unit[data-unit-id="' + u.id + '"]'); if (el) el.remove(); } catch (e) {}
        });
        gameState.units = gameState.units.filter(u => !(u && u._gb049Convert));
        return arr.length;
    }
    window.gbIs049 = gbIs049;
    window.gb049Clear = gb049Clear;

    function gbTick() {
        try { gbItemTick(); } catch (e) { GB.itemErr = String((e && e.message) || e); }
        if (!GB.active || GB.phase !== 'combat') return;
        try {
            GB.tickCount += 1;
        // 兜底:预判必死名单只在普通模式按回合复位,实时战斗每拍清一次,避免目标没死却被永久忽略
        try { gameState._autoKillReserved = new Set(); } catch (e) {}
            try { gbEnsurePrinceTimer(); } catch (e) {}
            const redMin = gbMinions('red');
            const blueMin = gbMinions('blue');
            // SCP-049 不死:只剩它一个也当作这一方已经全灭(判对面赢)
            const redAlive = redMin.filter(u => !gbIs049(u));
            const blueAlive = blueMin.filter(u => !gbIs049(u));
            // 空军吹飞:还在天上的单位仍算存活,不然「只剩被吹飞的人」会直接判负
            const _blownNow = Array.isArray(GB._blownUnits) ? GB._blownUnits : [];
            const _airOf = (team) => _blownNow.filter(u => u && u.team === team && u.currentHp > 0).length;
            const redReal = redAlive.length + _airOf('red');
            const blueReal = blueAlive.length + _airOf('blue');
            // 一方兵全灭 → 结算;超时也结算
            if (redReal === 0 || blueReal === 0 || GB.tickCount > 150) {
                gbFinishRound();
                return;
            }
            try { gbBuffUndeadSummons('red'); gbBuffUndeadSummons('blue'); } catch (e) {}
            // 全产产实时技能时长:精英冰人冰冻 4 秒、精英骑士嘲讽 4 秒,到点自动解除
            try { gbExpireTimedEffects(); } catch (e) {}
            try { gbVineWardTick(); } catch (e) {}
            try { gbDotTick(); } catch (e) {}
            try { gbBeeTick(); } catch (e) {}
            try { gbNitroTick(); } catch (e) {}
            try { gbEagleTick(); } catch (e) {}
            try { gbEliteIceTick(); } catch (e) {}
            try { gbYjTick(); } catch (e) {}
        try { gbTurnStateTick(); } catch (e) {}
            try { gbTickSummons(); } catch (e) {}
            try { gbHexBuffSummons('red'); gbHexBuffSummons('blue'); } catch (e) {}
            // 海克斯:终极爆发(开战第 15 秒全屏 8 伤)
            if (gbHasHex('finalburst') && !GB._hexBurstFired && GB._combatStartAt && Date.now() - GB._combatStartAt >= 15000) {
                GB._hexBurstFired = true;
                gameState.units.slice().forEach(e => {
                    if (!e || e.team !== 'blue' || e.ghost || e._removing || e.currentHp <= 0) return;
                    e.currentHp -= 8;
                    try { updateUnitHp(e); } catch (err) {}
                    try { showCritText(e.row, e.col, '终极爆发'); } catch (err) {}
                    if (e.currentHp <= 0) { try { removeUnit(e); } catch (err) {} }
                });
                toast('终极爆发!');
            }
            // 海克斯:时空裂隙(每 12 秒全队技能冷却各 -3 秒)
            if (gbHasHex('timesplit') && GB._hexTimesplitNext && Date.now() >= GB._hexTimesplitNext) {
                GB._hexTimesplitNext = Date.now() + 12000;
                try { gbHexTimesplit(); } catch (e) {}
            }
            redMin.concat(blueMin).forEach(u => {
                if (!u || u._removing || u.currentHp <= 0) return;
                // 雷电蛙:双光球三角电场(自己管理攻击节奏)
                if (u.thunderFrog || u.cardId === 'thunder_frog') {
                    try { gbThunderFrogTick(u); } catch (e) { GB.errFrog = String((e && e.message) || e); }
                    return;
                }
                // SCP-049:自己的行动逻辑(每回合一次击杀 + 转化 + 回英雄旁待命)
                if (gbIs049(u)) {
                    try { gb049Tick(u); } catch (e) { GB.err049 = String((e && e.message) || e); }
                    return;
                }
                if (u.prince) { try { gbPrinceTick(u); } catch (e) {} }
                if (!u._gbAtkInterval) { try { gbApplyCardAtkInterval(u); } catch (e) {} }
                // 全产产:移除卡牌冷却(不给任何冷却限制)
                u.abilityTimer = 0;
                u._tauntSkillCd = 0;
                u._stormS2Cd = 0;
                u._haiyueS3Cd = 0;
                u._tyS1Cd = 0;
                u._yjS1Cd = 0;
                u._gbS3Cd = 0;
                u._mirrorSkillCd = 0;
                // 能量单位:每拍给一次施法机会,真正的间隔由 8 秒实时冷却控制
                u._madaraS1Used = false;
                u._shinraUsed = false;
                u._banshoUsed = false;
                u._hashiS1Used = false;
                u._hashiS2Used = false;
                u._hashiS3Used = false;
                u._guyElephantUsed = false;
                u._guySkyEnergyGained = false;
                u._guySkyUses = 0;
                u._sasukeS1Cd = 0;
                u._sasukeS2Cd = 0;
                u._solveSkillsUsed = 0;
                u._chibakuBonus = 0;
                // 马斑:无双期间 0.8 秒一次冲撞普攻;打完 8 次进入收招,陨石放完再回到破军
                if (u.cardId === 'madara') {
                    if (u.inMusou && !u._gbMusouAtk) {
                        u._gbMusouAtk = true;
                        u._gbAtkInterval = GB_MUSOU_ATK_MS;
                        try { gbMusouImmuneOn(u); } catch (e) {}
                    }
                    // 霸体:无双期间每拍把控制标记抹掉(双保险)
                    if (u.inMusou && u._gbMusouImmune) {
                        GB_CONTROL_KEYS.forEach(k => { try { if (u[k]) u[k] = false; } catch (e) {} });
                    }
                    if (!u.inMusou && u._gbMusouAtk) {
                        u._gbMusouAtk = false;
                        u._gbAtkInterval = 0;
                        u._gbMadaraStage = 6;
                        u._gbPostMusouAt = Date.now() + 9400;   // 等陨石演出结束
                        try { gbMusouImmuneOff(u); } catch (e) {}
                    }
                    if ((u._gbMadaraStage | 0) === 6 && Date.now() >= (u._gbPostMusouAt || 0)) {
                        u._gbMadaraStage = 0;
                        u._gbPoJunAt = 0;
                    }
                    // 绝空跳起后没能落地(周围没目标):2.5 秒后强制落地
                    if ((u._gbMadaraStage | 0) === 4 && u._madaraAirborne && Date.now() - (u._gbJumpAt || 0) > 2500) {
                        gbMadaraStomp(u);
                    }
                }
                // 额外自动技能(夏尔2c/吕布/铠/龙王/王子/太乙/深海/杨戬/海月)的每回合标记
                u._aiSkilledThisTurn = false;
                u._charSkillUsed = false;
                u._charSkillMode = false;
                u._gbS1Used = false;
                u._gbS2Used = false;
                u._lvbuS1Used = false;
                u._lvbuS2Used = false;
                u._stormS2Used = false;
                u._princeSkillCd = 0;
                u._fisherTargeting = false;
                // 技能追赶额度:每 5 秒回满一次(能一直往技能位置靠,但不会无限追击就不出手)
                if (!u._gbSeekLeft || Date.now() >= (u._gbSeekRefillAt || 0)) {
                    u._gbSeekLeft = 6;
                    u._gbSeekRefillAt = Date.now() + 5000;
                }
                if (gbBlocked(u)) return;
                if (u._gbDigging) return;   // 掘地矿工在地下:不出手也不移动
                if (u._gbInIllusion) return;   // 幻境单挑中:棋盘上只是影子
                if (u.joseph || u.cordelius || u.haiyue) {
                    try { if (gbIllusionDuel(u)) return; } catch (e) {}
                }
                // 疯狂大炮:每回合一次的直击,全产产里改为轰对面英雄
                if (u.crazyCannon && !u._ccHeroAttacked) {
                    if (gbCannonHeroStrike(u)) return;
                }
                // 技能:好了就放;范围技能先走到敌人密集处中心
                if (Date.now() >= (u._gbSkillNext || 0)) {
                    const st = gbAutoCast(u);
                    if (st === 'cast' || st === 'move') return;
                }
                // 其他专属技能(加百列/渔夫等:远程选点类,不需先走位)
                // 已在 GB_SKILLS 里登记的范围技能由 gbAutoCast 负责,避免原地乱放
                if (!GB_SKILLS[u.cardId] && !u._aiSkilledThisTurn && !u.joseph && !u.cordelius && !u.haiyue) {
                    // 冷却按「技能槽」分开算(加百列三个技能各自独立),不再用一个 gbx 把整轮技能额度吃掉
                    if (Date.now() >= (u._gbAiNext || 0)) {
                        let did = false;
                        u._aiSkillSlot = null;
                        try { did = !!aiUseSkill(u); } catch (e) {}
                        if (did) {
                            const _slot = u._aiSkillSlot || 'x';
                            u._aiSkillSlot = null;
                            try { if (typeof skillCdApply === 'function') skillCdApply(u, 'gbx:' + _slot, 0); } catch (e) {}
                            // 两个技能之间留一点间隔,避免动画叠在一起
                            u._gbAiNext = Date.now() + 700;
                        }
                    }
                }
                // 天鹰火炮:不普攻,由 gbEagleTick 的三连发负责
                if (u.eagleArtillery) return;
                // 地狱塔:不普攻,由 gbInfernoTick 的 0.5 秒灼烧负责
                if (u.infernoTower) return;
                // 猕猴桃:金箍棒自动循环(跟上敌人 / 每圈出手 / 三圈换棒)
                if (u.kiwi) { gbKiwiTick(u); return; }
                // 溅射普攻:先站到能一次溅到最多敌人的位置(提升不多就别折腾)
                if (u.splashRadius && Date.now() >= (u._gbSplashPosAt || 0)) {
                    u._gbSplashPosAt = Date.now() + 900;
                    const _curSp = gbSplashScoreAt(u, u.row, u.col);
                    const _st = gbSplashBestStand(u);
                    if (_st && _st.score >= 2 && _st.score > _curSp && gbApproach(u, _st.r, _st.c)) return;
                }
                if (u.joseph ? gbTryJosephAttack(u) : gbTryAttack(u)) { u._gbIdleAtk = 0; return; }
                // 连续 8 拍既没出手也没走到位:强制挪一格解卡,避免「站着看戏」
                u._gbIdleAtk = (u._gbIdleAtk || 0) + 1;
                if (u._gbIdleAtk >= 8) {
                    u._gbIdleAtk = 0;
                    try { if (gbForceShuffle(u)) return; } catch (e) {}
                }
                try { u.miner ? gbMinerMove(u) : gbStepMove(u); } catch (e) {}
            });
        } catch (e) {
            if (!GB.tickErr) { GB.tickErr = String((e && e.stack) || e); console.warn('gbTick', e); }
        }
    }

    // ---------- 回合结算 ----------
    function gbFinishRound() {
        if (GB.phase === 'result' || GB.phase === 'over') return;   // 防重复结算(tick / 定时器 / 大炮同时触发)
        // 结算演出(金色光球削英雄血)不是真伤害,这段时间静音伤害飘字,否则满屏数字
        GB._dmgMuteUntil = Date.now() + 4200;
        clearInterval(GB.combatTimer);
        GB.combatTimer = null;
        try { clearInterval(GB.princeTimer); } catch (e) {}
        GB.princeTimer = null;
        try { clearInterval(GB.infernoTimer); } catch (e) {}
        GB.infernoTimer = null;
        GB.phaseEndsAt = 0;
        GB._timerPausedAt = 0;
        GB._timerPausedLeft = null;
        GB.phase = 'result';
        GB.phaseEndsAt = 0;
        try { gbRenderTimer(); } catch (e) {}
        try { gbClearBattleFx(); } catch (e) {}
        // 直升机阵亡掉落的装备:回合结束放回装备栏
        try { gbHeliDropFlush(); } catch (e) {}
        // 赛伊德的召唤兵不留在场上(不占人口,回合结束清走)
        try { gbClearSaeedSummons(); } catch (e) {}
        // SCP-049 转化的临时单位:回合结束归位,未完成的转化也一并取消
        try { gb049Clear(); } catch (e) {}
        // 战斗结束:还没到 3 秒的哥布林旗帜一并清掉(定时器到点会因为找不到旗帜而跳过复活)
        try {
            if (Array.isArray(gameState.flags) && gameState.flags.length) {
                gameState.flags = [];
                if (typeof renderGoblinFlags === 'function') renderGoblinFlags();
            }
        } catch (e) {}
        // 结算人口:召唤物不算,同一张卡拆出的多个单位只算 1 个本体
        const redBodies = gbPopUnits('red');
        const blueBodies = gbPopUnits('blue');
        // SCP-049 不死但不算「守住」:一方只剩 049 时按 0 兵结算,对面赢下这回合
        const _realBodies = arr => arr.filter(u => !gbIs049(u));
        const redSurv = _realBodies(redBodies).length;
        const blueSurv = _realBodies(blueBodies).length;
        // 抢装备判定(只看存活数量,与伤害动画无关)
        if (redSurv > 0 && redSurv >= blueSurv) { try { gbTryStealItem(); } catch (e) {} }
        // ---- 回合结算演出:场上每个存活单位各射一颗金色光球,每颗 1 点 ----
        GB._orbSettleDone = false;
        const _heroBars = () => {
            const rh = gbHeroOf('red'), bh = gbHeroOf('blue');
            if (typeof heroHpOverride === 'function') {
                if (rh) heroHpOverride(rh, Math.max(0, GB.hp));
                if (bh) heroHpOverride(bh, Math.max(0, GB.aiHp));
            } else {
                if (rh) rh.currentHp = Math.max(0, GB.hp);
                if (bh) bh.currentHp = Math.max(0, GB.aiHp);
            }
            [rh, bh].forEach(h => { if (h) { try { updateUnitHp(h); } catch (e) {} } });
        };
        // 光球全部落地后的后续流程(只跑一次)
        const _settleAfterDamage = () => {
            if (GB._orbSettleDone) return;
            GB._orbSettleDone = true;
            // 8 人军争:同步玩家血量 + 结算其它 AI 对局
            if (gbIs8p()) {
                const me = gbHumanPlayer();
                if (me) { me.hp = Math.max(0, GB.hp); if (me.hp <= 0) me.alive = false; }
                const opp = gbPlayerById(GB.opponent);
                if (opp) {
                    opp.hp = Math.max(0, GB.aiHp);
                    if (opp.hp <= 0) { opp.alive = false; toast(opp.name + ' 被淘汰'); }
                }
                try { gbResolveAiPairs().forEach(l => toast(l.text)); } catch (e) {}
            }
            // 海克斯:连胜奖金(下一回合到手)
            if (gbHasHex('winstreak') && redSurv >= 3) GB._pendingGold = (GB._pendingGold || 0) + 2;
            _heroBars();
            gbRender();
            toast('我方剩 ' + redSurv + ' 兵 / 对方剩 ' + blueSurv + ' 兵');
            setTimeout(() => {
                if (gbIs8p()) {
                    // 一局里只有一个真人:玩家倒下立刻结束;否则要等 7 个 AI 全部淘汰
                    if (!gbCheckMatchEnd()) gbNextRound();
                } else {
                    if (GB.hp <= 0 || GB.aiHp <= 0) gbGameOver();
                    else gbNextRound();
                }
            }, 1600);
        };
        const _orbHit = { red: false, blue: false };
        const _afterOrbs = () => {
            if (!_orbHit.red || !_orbHit.blue) return;
            _settleAfterDamage();
        };
        try {
            // 我方每个本体 → 对面英雄 1 点;对方每个本体 → 我方英雄 1 点
            gbGoldOrbs('red', redSurv, () => { GB.aiHp = Math.max(0, GB.aiHp - 1); _heroBars(); },
                () => { _orbHit.red = true; _afterOrbs(); }, redBodies);
            gbGoldOrbs('blue', blueSurv, () => { GB.hp = Math.max(0, GB.hp - 1); _heroBars(); },
                () => { _orbHit.blue = true; _afterOrbs(); }, blueBodies);
        } catch (e) {
            // 动画异常:按数量直接结算,保证流程不卡死
            GB.aiHp = Math.max(0, GB.aiHp - redSurv);
            GB.hp = Math.max(0, GB.hp - blueSurv);
            _orbHit.red = _orbHit.blue = true;
            _afterOrbs();
        }
        // 兜底:动画被打断也要在 1.4 秒内完成结算
        setTimeout(() => { _orbHit.red = _orbHit.blue = true; _afterOrbs(); }, 1400);
    }

    // 回合结算演出:每个存活单位向对面英雄射一颗金色光球
    // perLand:每颗落地回调(每次 1 点);onDone:全部落地(或无法演出时立即)回调一次
    // srcList:发射光球的本体列表(不传则退回场上所有存活单位)
    function gbGoldOrbs(team, count, perLand, onDone, srcList) {
        const n = Math.max(0, count | 0);
        const _fallback = () => {
            for (let i = 0; i < n; i++) { try { perLand && perLand(i); } catch (e) {} }
            try { onDone && onDone(); } catch (e) {}
            return 0;
        };
        if (!n) { try { onDone && onDone(); } catch (e) {} return 0; }
        const board = document.getElementById('gameBoard');
        const foe = gbHeroOf(team === 'red' ? 'blue' : 'red');
        const srcs = (Array.isArray(srcList) && srcList.length ? srcList : gbMinions(team)).filter(u => u && !u._removing && u.currentHp > 0);
        const foeCell = foe && gameState.board[foe.row] ? gameState.board[foe.row][foe.col] : null;
        if (!board || !foeCell || !srcs.length) return _fallback();
        let brect = null, fr = null;
        try { brect = board.getBoundingClientRect(); fr = foeCell.getBoundingClientRect(); } catch (e) {}
        if (!brect || !fr || !brect.width) return _fallback();
        const tx = fr.left - brect.left + fr.width / 2;
        const ty = fr.top - brect.top + fr.height / 2;
        const shots = Math.min(n, srcs.length, 40);
        const gap = Math.max(16, Math.min(52, Math.round(460 / Math.max(1, shots))));
        const flyMs = 400;
        const lastAt = (shots - 1) * gap + flyMs;
        for (let i = 0; i < shots; i++) {
            const u = srcs[i];
            const cell = gameState.board[u.row] && gameState.board[u.row][u.col];
            if (!cell) continue;
            const cr = cell.getBoundingClientRect();
            const sx = cr.left - brect.left + cr.width / 2;
            const sy = cr.top - brect.top + cr.height / 2;
            setTimeout(() => {
                if (GB.phase !== 'result') return;
                try {
                    const orb = document.createElement('div');
                    orb.className = 'gb-gold-orb';
                    orb.style.left = sx + 'px';
                    orb.style.top = sy + 'px';
                    board.appendChild(orb);
                    // 强制一次布局,否则 transition 不会从起点开始(会直接瞬到英雄身上)
                    void orb.offsetWidth;
                    requestAnimationFrame(() => {
                        requestAnimationFrame(() => {
                            orb.style.transform = 'translate(' + (tx - sx) + 'px,' + (ty - sy) + 'px)';
                        });
                    });
                    setTimeout(() => {
                        orb.remove();
                        try { gbGoldOrbBurst(board, tx, ty); } catch (e) {}
                        try { perLand && perLand(i); } catch (e) {}
                    }, flyMs);
                } catch (e) {
                    try { perLand && perLand(i); } catch (e2) {}
                }
            }, Math.round(i * gap));
        }
        // 超出演出上限的部分在最后一颗落地时补扣
        if (n > shots) {
            setTimeout(() => { for (let i = shots; i < n; i++) { try { perLand && perLand(i); } catch (e) {} } }, lastAt + 20);
        }
        setTimeout(() => { try { onDone && onDone(); } catch (e) {} }, lastAt + 60);
        return lastAt + 60;
    }

    // 光球命中英雄的金色光环
    function gbGoldOrbBurst(board, x, y) {
        if (!board) return;
        const el = document.createElement('div');
        el.className = 'gb-gold-burst';
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        board.appendChild(el);
        setTimeout(() => el.remove(), 420);
    }

    // ---- 星际军阀:每个新回合开始,棋盘上的军阀给全场友军 + 上阵台所有牌发一次加成 ----
    // 需求:军阀必须在棋盘上(在上阵台不生效);加成对象 = 棋盘上全部友军 + 上阵台所有牌
    function gbWarlordBuffValue(l) {
        return (l && l._gbStar >= 3) ? 6 : ((l && l._gbStar === 2) ? 4 : 3);
    }
    function gbWarlordRoundBuff() {
        const round = GB.round || 1;
        let touched = false;
        ['red', 'blue'].forEach(team => {
            const lords = gameState.units.filter(u => u && u.warlord && u.team === team && !u._gbHero && !u.ghost && !u._removing && u.currentHp > 0);
            if (!lords.length) return;
            let add = 0;
            lords.forEach(l => { add += gbWarlordBuffValue(l); });
            if (add <= 0) return;
            // 棋盘上的友军(含军阀自己):本回合已经由「上阵时战吼」加过就跳过,避免一轮双加
            const needBoard = lords.some(l => l._bcLastRound !== round);
            if (needBoard) {
                gameState.units.forEach(u => {
                    if (!u || u.team !== team || u.ghost || u._removing || u._gbHero || u.currentHp <= 0) return;
                    u.attack = Math.round(((u.attack || 0) + add) * 10) / 10;
                    if (typeof u.meleeAttack === 'number' && u.meleeAttack > 0) u.meleeAttack += add;
                    u.maxHp = (u.maxHp || 1) + add;
                    u.currentHp = (u.currentHp || 1) + add;
                    u._bcAtk = (u._bcAtk || 0) + add;
                    u._bcHp = (u._bcHp || 0) + add;
                    // 海克斯重算面板时以 _hexBase 为基线,战吼加成要同步垫进去,否则一开战就被抹掉
                    if (u._hexBase) { u._hexBase.atk = Math.round(((u._hexBase.atk || 0) + add) * 10) / 10; u._hexBase.hp = (u._hexBase.hp || 1) + add; }
                    try { updateUnitHp(u); } catch (e) {}
                    try { showWarlordBuffText(u, add); } catch (e) {}
                });
                lords.forEach(l => { l._bcLastRound = round; });
                touched = true;
            }
            // 上阵台上还没上场的牌:记进 bcMap,下次上场自动带上(每回合只加一次)
            if (team === 'red') {
                GB._wlBenchRound = GB._wlBenchRound || {};
                if (GB._wlBenchRound[team] !== round) {
                    GB._wlBenchRound[team] = round;
                    GB.bcMap = GB.bcMap || {};
                    gbBenchEntries().forEach(e => {
                        if (GB.used[e.key]) return;
                        // 已经在棋盘上的(上一场存活、这回合没重新摆)不要再吃上阵台那份,否则和棋盘加成一叠加就是双倍
                        if (gameState.units.some(u => u && u.team === 'red' && !u._removing && u._gbKey === e.key)) return;
                        const cur = GB.bcMap[e.key] || { atk: 0, hp: 0 };
                        GB.bcMap[e.key] = { atk: (cur.atk || 0) + add, hp: (cur.hp || 0) + add };
                    });
                    touched = true;
                }
            }
        });
        if (touched) {
            try { if (typeof syncOnlineNow === 'function') syncOnlineNow(); } catch (e) {}
            try { gbRender(); } catch (e) {}
        }
    }

    function gbNextRound() {
        try { gbClearBattleFx(); } catch (e) {}
        try { if (typeof renderSkeletonBombs === 'function') renderSkeletonBombs(); } catch (e) {}
        GB.round += 1;
        gbRefreshHexState();
        // AI 这回合的钱(含利息)先到账,买卡时才有钱花
        try { gbAiRoundIncome(); } catch (e) {}
        // 每回合装备补给:玩家 +1 件基础件;AI 各自 +1 并自动分配
        try {
            const loot = gbRandomBaseList(1)[0];
            if (gbBagAdd(loot)) {
                toast('本回合装备:' + ((gbItemDef(loot) || {}).name || ''));
                try { gbRenderItems(); } catch (e) {}
            } else {
                toast('装备台已满,先把装备穿到棋子上');
            }
            if (gbIs8p()) {
                (GB.players || []).forEach(pl => {
                    if (!pl.alive || pl.human) return;
                    if (!Array.isArray(pl.items)) pl.items = [];
                    pl.items.push(gbRandomBaseList(1)[0]);
                    try { gbAiAutoEquip(pl); } catch (e) {}
                });
            }
        } catch (e) {}
        // 单挑 AI:每回合自己买卡(高费优先/三合一/凑羁绊)并分配装备
        try { if (!gbIs8p()) gbAiRosterRound(); } catch (e) {}
        try {
            if (gbIs8p()) {
                gbPairRound();
                if (GB.opponent) { const o = gbPlayerById(GB.opponent); if (o) GB.aiHp = Math.max(1, o.hp); }
            }
        } catch (e) {}
        const _prevGold = GB.gold || 0;
        // 基础利息:每回合额外获得持有金币的 10%(向下取整);复利海克斯再叠一份,整回合利息封顶 50 金
        const _interestBaseRaw = Math.floor(_prevGold * 0.1);
        const _interest = gbHasHex('interest') ? Math.min(5, Math.floor(_prevGold / 10)) : 0;
        const _interestBase = Math.min(50, _interestBaseRaw + _interest);
        // 金币像全产产一样累积:剩余金币留到下回合,只在本回合收入上叠加(不再重置成固定值)
        GB.gold = _prevGold + _interestBase + 6 + Math.min(4, GB.round) + (GB._pendingGold || 0) + (gbHasHex('thrift') ? 2 : 0);
        GB._pendingGold = 0;
        gbClearBoard();
        GB.used = {};
        // 每回合开始时自动刷新商店(被锁住的牌原样保留)
        try { gbNewShop(true); } catch (e) {}
        GB.selectedKey = null;
        GB.heroSelected = false;
        GB.phase = 'prep';
        if (gbTimedMode()) gbTimerSet(GB_PREP_MS);
        else { GB.phaseEndsAt = 0; GB._timerPausedAt = 0; GB._timerPausedLeft = null; }
        gbTimerStart();
        gbRenderTimer();
        // 场上单位回到开战前的格子(而不是回到上阵台)
        try {
            const _entries = gbBenchEntries();
            (GB.layout || []).forEach(it => {
                if (!it || !it.key) return;
                if (!_entries.some(e => e.key === it.key)) return;
                if (gameState.units.some(u => u.row === it.row && u.col === it.col)) return;
                const u = gbPlaceUnit(it.key, it.row, it.col, 'red');
                if (u) GB.used[it.key] = true;
            });
        } catch (e) {}
        // 星际军阀:新回合开始,棋盘上的军阀给全场友军 + 上阵台发一次加成
        try { gbWarlordRoundBuff(); } catch (e) {}
        gbSpawnHeroes();
        try { gbHexClone(); } catch (e) {}
        try { gbHexRoundStart(); } catch (e) {}
        gbRender();
        setTimeout(gbFit, 60);
        toast('第 ' + GB.round + ' 回合:购买并布阵' + (_interestBase > 0 ? '(利息 +' + _interestBase + ')' : ''));
        // 第 2/5/9 回合发海克斯(白银/黄金/棱彩)
        setTimeout(() => { try { if (gbMaybeOfferHex()) gbRender(); } catch (e) {} }, 260);
        // 第 3/6/9 回合选秀(抢装备)
        if (GB_ITEM_ROUND[GB.round] && !(GB.carOffered && GB.carOffered[GB.round])) {
            if (!GB.carOffered) GB.carOffered = {};
            GB.carOffered[GB.round] = true;
            (function tryCar(n) {
                setTimeout(() => {
                    try {
                        if (GB._hexOpen && n < 40) { tryCar(n + 1); return; }
                        if (!GB._hexOpen && !GB._carOpen) gbOpenCarousel();
                    } catch (e) {}
                }, n === 0 ? 900 : 600);
            })(0);
        }
    }

    function gbGameOver() {
        if (GB.phase === 'over') return;   // 避免重复弹结算
        try { gbCloseHexModal(); } catch (e) {}
        try { gbCloseCarousel(); } catch (e) {}
        GB.phase = 'over';
        const me = gbHumanPlayer();
        const win = gbIs8p()
            ? (!!me && me.alive && (GB.players || []).filter(p => !p.human && p.alive).length === 0)
            : (GB.aiHp <= 0);
        const box = $('gbResult');
        if (box) {
            box.classList.remove('hidden');
            const title = $('gbResultTitle');
            if (title) {
                title.textContent = win ? '胜利!' : '失败';
                title.style.color = win ? '#f1c40f' : '#e74c3c';
            }
            const sub = $('gbResultSub');
            if (sub) {
                if (gbIs8p()) {
                    sub.textContent = win ? ('军争第 1 名 · 剩余英雄血量 ' + Math.max(0, GB.hp)) : ('军争第 ' + (gbAlivePlayers() + 1) + ' 名');
                } else {
                    sub.textContent = win ? '你的英雄活了下来' : '你的英雄倒下了';
                }
            }
        }
    }

    // ---------- 退出 ----------
    function gbExit() {
        cellW = 30; cellH = 26;   // 恢复普通模式格子尺寸
        try { gbClearBattleFx(); } catch (e) {}
        // 竞技场氛围层只在全产产里出现，退出时收掉
        try { const _amb = document.getElementById('gbAmbient'); if (_amb) _amb.remove(); } catch (e) {}
        try { if (typeof renderSkeletonBombs === 'function') renderSkeletonBombs(); } catch (e) {}
        try { gameState._gbHpMult = 1; } catch (e) {}
        clearInterval(GB.combatTimer);
        GB.combatTimer = null;
        try { clearInterval(GB.princeTimer); } catch (e) {}
        GB.princeTimer = null;
        try { clearInterval(GB.infernoTimer); } catch (e) {}
        GB.infernoTimer = null;
        GB.active = false;
        GB.phase = 'idle';
        document.body.classList.remove('gb-scene-on');
        try { gbRestoreBenchHome(); } catch (e) {}
        try { gbClearSceneBoardSize(); } catch (e) {}
        try { gbTimerStop(); } catch (e) {}
        gameState.gbMode = false;
        const panel = $('gbPanel');
        if (panel) { panel.classList.add('hidden'); panel.classList.remove('gb-side'); }
        try { gbCloseHexModal(); } catch (e) {}
        try { gbCloseCarousel(); } catch (e) {}
        const trashEl = document.getElementById('gbTrash');
        if (trashEl) trashEl.classList.add('hidden');
        const box = $('gbResult');
        if (box) box.classList.add('hidden');
        const gs = $('gameScreen');
        if (gs) {
            gs.classList.remove('gb-mode');
            gs.style.transform = '';
            gs.style.position = '';
            gs.style.left = '';
            gs.style.top = '';
            gs.style.width = '';
            gs.style.height = '';
            gs.style.transformOrigin = '';
        }
        const gbEl = $('gameBoard');
        if (gbEl) gbEl.classList.remove('gb-board');
        document.body.style.overflow = '';
        gbClearBoard();
        if (gs) gs.classList.add('hidden');
        const startScreen = $('startScreen');
        if (startScreen) startScreen.classList.remove('hidden');
    }

    // ---------- 布局 ----------
    // 场景模式:先让整张背景图完整落在可视区(留出边和右侧面板),
    // 再由图里的草地矩形反推棋盘尺寸/位置 —— 这样瀑布、山崖这些风景都能看见。
    const GB_SCENE_IW = 622, GB_SCENE_IH = 417;
    function gbSceneLayout() {
        if (!document.body.classList.contains('gb-scene-on')) return false;
        const screen = $('gameScreen');
        const panel = $('gbPanel');
        const board = $('gameBoard');
        if (!screen || !board) return false;
        const cont = board.parentElement;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const side = vw >= 900;
        if (panel) panel.classList.toggle('gb-side', side);
        const cw = Math.max(220, side ? vw - 340 - 4 : vw - 4);
        const ch = Math.max(220, side ? vh - 4 : Math.round(vh * 0.56));
        const pad = 6;
        let sc = Math.max(0.2, Math.min((cw - pad * 2) / GB_SCENE_IW, (ch - pad * 2) / GB_SCENE_IH));
        // 窄屏:整张图缩小后棋盘只有一两百像素,石头和格子都看不见了。
        // 这时放大到"草地至少占屏宽 78%",宁可裁掉两侧的树和水(上下风景保留)。
        if (cw < 700) {
            const grassW = GB_BG_RECT.x1 - GB_BG_RECT.x0;
            const byWidth = (cw * 0.78) / grassW;
            const byHeight = (ch - pad * 2) / GB_SCENE_IH;
            sc = Math.max(sc, Math.min(byWidth, byHeight * 1.12));
        }
        const ix = (cw - GB_SCENE_IW * sc) / 2;
        const iy = (ch - GB_SCENE_IH * sc) / 2;
        screen.style.transform = 'none';
        screen.style.transformOrigin = '0 0';
        screen.style.position = 'fixed';
        screen.style.left = '0px';
        screen.style.top = '0px';
        screen.style.width = cw + 'px';
        screen.style.height = ch + 'px';
        const r = GB_BG_RECT;
        const bw = (r.x1 - r.x0) * sc;
        const bh = (r.y1 - r.y0) * sc;
        const bl = ix + r.x0 * sc;
        const bt = iy + r.y0 * sc;
        board.style.setProperty('position', 'absolute', 'important');
        board.style.setProperty('left', bl.toFixed(2) + 'px', 'important');
        board.style.setProperty('top', bt.toFixed(2) + 'px', 'important');
        board.style.setProperty('width', bw.toFixed(2) + 'px', 'important');
        board.style.setProperty('height', bh.toFixed(2) + 'px', 'important');
        board.style.setProperty('aspect-ratio', 'auto', 'important');
        board.style.setProperty('max-height', 'none', 'important');
        GB._bgRect = { left: bl, top: bt, width: bw, height: bh, sx: sc, sy: sc, tx: ix, ty: iy };
        const img = gbEnsureSceneImg();
        if (img) img.style.transform = 'matrix(' + [sc, 0, 0, sc, ix, iy].map(v => v.toFixed(4)).join(',') + ')';
        // 棋子按格子短边定大小
        try {
            const cell = document.querySelector('#gameBoard .cell');
            if (cell) {
                const cr = cell.getBoundingClientRect();
                const sq = Math.min(cr.width, cr.height);
                if (sq > 4) {
                    const k = Math.max(1.0, Math.min(3.2, sq * 0.92 / 20));
                    document.body.style.setProperty('--gb-ux', k.toFixed(2));
                    document.body.style.setProperty('--gb-uy', k.toFixed(2));
                }
            }
        } catch (e) {}
        try { gbSyncCellMetrics(); } catch (e) {}
        if (typeof gbLayoutBenchOnScene === 'function') { try { gbLayoutBenchOnScene(); } catch (e) {} }
        document.body.style.overflow = 'hidden';
        return true;
    }

    // 退出场景模式/切回普通布局时,清掉 gbSceneLayout 写死的内联尺寸
    function gbClearSceneBoardSize() {
        const board = $('gameBoard');
        if (!board) return;
        ['position', 'left', 'top', 'width', 'height', 'aspect-ratio', 'max-height'].forEach(p => board.style.removeProperty(p));
    }

    function gbFit(forceSide) {
        if (!GB.active) return;
        // 场景模式:棋盘和整张风景图一起自适应(gbSceneLayout 自己算完直接返回)
        if (document.body.classList.contains('gb-scene-on')) {
            try { if (gbSceneLayout()) return; } catch (e) {}
        } else {
            try { gbClearSceneBoardSize(); } catch (e) {}
        }
        const screen = $('gameScreen');
        const panel = $('gbPanel');
        const board = $('gameBoard');
        if (!screen || !panel) return;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const side = (typeof forceSide === 'boolean') ? forceSide : (vw >= 900);
        panel.classList.toggle('gb-side', side);
        screen.style.transform = '';
        screen.style.position = '';
        screen.style.left = '';
        screen.style.top = '';
        screen.style.width = '';
        screen.style.height = '';
        screen.style.transformOrigin = '';
        // 竞技场石墙画在棋盘外侧 90px:允许两端各裁一点,把棋盘撑大
        const _decoPad = 70;
        const bW = (board ? (board.offsetWidth || 660) : 660) + _decoPad * 2;
        const bH = (board ? (board.offsetHeight || 660) : 660) + _decoPad * 2;
        const w = Math.max(bW + 8, 320);
        const h = Math.max(bH + 8, 320);
        // 宽屏:上阵台是底部通栏,按实际高度预留
        const benchEl = document.getElementById('gbBench');
        const benchBarH = side && benchEl ? Math.round(benchEl.getBoundingClientRect().height + 8) : 0;
        const panelH = side ? benchBarH : Math.min(Math.round(vh * 0.44), (panel.offsetHeight || 200) + 6);
        const availW = Math.max(220, (side ? vw - 340 - 16 : vw - 8));
        const availH = Math.max(220, vh - panelH);
        let scale = Math.min(availW / w, availH / h);
        scale = Math.max(0.2, Math.min(2.6, scale));
        const apply = (sc) => {
            screen.style.width = w + 'px';
            screen.style.height = h + 'px';
            const offX = Math.max(0, (availW - w * sc) / 2);
            const offY = Math.max(0, (availH - h * sc) / 2);
            screen.style.transform = 'translate(' + offX.toFixed(2) + 'px, ' + offY.toFixed(2) + 'px) scale(' + sc.toFixed(4) + ')';
        };
        screen.style.position = 'fixed';
        screen.style.left = '0';
        screen.style.top = '0';
        screen.style.transformOrigin = 'top left';
        apply(scale);
        for (let i = 0; i < 4; i++) {
            const r = screen.getBoundingClientRect();
            if (r.bottom <= vh - 2 && r.right <= vw - 2 && r.top >= -1 && r.left >= -1) break;
            scale *= 0.94;
            apply(scale);
        }
        screen.style.setProperty('--icon-boost', '1');
        document.body.style.overflow = 'hidden';
        gbSyncCellMetrics();
        try { gbFitSceneBg(); } catch (e) {}
    }

    // ---------- 渲染 ----------
    function gbRender() {
        gbRenderTop();
        gbRenderShop();
        gbRenderBench();
        gbRenderTraits();
        try { gbRenderTimer(); } catch (e) {}
        const prep = GB.phase === 'prep';
        const readyBtn = $('gbReadyBtn');
        if (readyBtn) {
            readyBtn.disabled = !prep;
            readyBtn.textContent = prep ? '开始战斗' : '战斗中…';
        }
        const refreshBtn = $('gbRefreshBtn');
        if (refreshBtn) refreshBtn.disabled = !prep;
        const xpBtn = $('gbXpBtn');
        if (xpBtn) {
            xpBtn.disabled = !prep;
            const lv = $('gbXpLv');
            if (lv) lv.textContent = 'Lv.' + (GB.level || 1);
        }
        try { gbRenderPlayers(); } catch (e) {}
        try { gbRenderItems(); } catch (e) {}
        try { gbRenderItemBadges(); } catch (e) {}
        const panel = $('gbPanel');
        if (panel) panel.classList.toggle('gb-combat', GB.phase === 'combat');
        const trash = document.getElementById('gbTrash');
        if (trash) trash.classList.toggle('hidden', !GB.active);
        // 内容变化后面板高度会变 → 重新适配缩放,避免压到面板
        if (GB.active) {
            clearTimeout(GB._fitTimer);
            GB._fitTimer = setTimeout(() => { try { gbFit(); } catch (e) {} }, 40);
        }
    }

    // ---------- 回合计时:准备 30 秒 / 对战 45 秒 ----------
    const GB_PREP_MS = 30000;
    const GB_COMBAT_MS = 45000;
    // 选海克斯 / 选秀:固定 15 秒,超时没选就随机选一个
    const GB_PICK_MS = 15000;
    // 人机对局不限时(准备阶段、选海克斯、选秀都等玩家操作);联机模式以后才加时间限制
    function gbTimedMode() { return GB.mode === 'online'; }
    function gbPickTimerStop(kind) {
        const key = kind === 'hex' ? '_hexTimerId' : '_carTimerId';
        if (GB[key]) { clearInterval(GB[key]); GB[key] = 0; }
    }
    function gbPickTimerStart(kind, deadline, onTimeout) {
        gbPickTimerStop(kind);
        const key = kind === 'hex' ? '_hexTimerId' : '_carTimerId';
        const el = document.getElementById(kind === 'hex' ? 'gbHexTimer' : 'gbCarTimer');
        const tick = () => {
            const left = Math.max(0, deadline - Date.now());
            if (el) {
                const sec = Math.ceil(left / 1000);
                el.textContent = left > 0 ? ('剩余 ' + sec + ' 秒 · 超时随机选择') : '时间到,随机选择中…';
                el.classList.toggle('warn', left > 0 && sec <= 5);
            }
            if (left <= 0) {
                gbPickTimerStop(kind);
                try { onTimeout(); } catch (e) {}
                return true;
            }
            return false;
        };
        if (tick()) return;
        GB[key] = setInterval(tick, 200);
    }
    function gbTimerSet(ms) {
        GB.phaseEndsAt = ms > 0 ? (Date.now() + ms) : 0;
        GB._timerPausedAt = 0;
        GB._timerPausedLeft = null;
        gbRenderTimer();
    }
    function gbRenderTimer() {
        const el = $('gbTimer');
        if (!el) return;
        if (!GB.active || !GB.phaseEndsAt) {
            let txt = '--';
            if (GB.active && GB.phase === 'result') txt = '结算中';
            else if (GB.active && GB.phase === 'prep' && !gbTimedMode()) txt = '布阵 · 不限时';
            el.textContent = txt;
            el.classList.remove('warn');
            return;
        }
        const left = (GB._timerPausedAt && GB._timerPausedLeft != null) ? GB._timerPausedLeft : Math.max(0, GB.phaseEndsAt - Date.now());
        const sec = Math.ceil(left / 1000);
        el.textContent = (GB.phase === 'prep' ? '准备 ' : (GB.phase === 'combat' ? '战斗 ' : '')) + sec + 's';
        el.classList.toggle('warn', sec <= 10);
    }
    function gbTimerLoop() {
        if (!GB.active) return;
        const now = Date.now();
        // 选海克斯 / 选秀时暂停倒计时
        if (GB._hexOpen || GB._carOpen) {
            if (!GB._timerPausedAt) {
                GB._timerPausedAt = now;
                GB._timerPausedLeft = Math.max(0, GB.phaseEndsAt - now);
            }
            gbRenderTimer();
            return;
        }
        if (GB._timerPausedAt) {
            if (GB.phaseEndsAt) GB.phaseEndsAt = now + (GB._timerPausedLeft || 0);
            GB._timerPausedAt = 0;
            GB._timerPausedLeft = null;
        }
        if (!GB.phaseEndsAt) { gbRenderTimer(); return; }
        if (GB.phaseEndsAt - now > 0) { gbRenderTimer(); return; }
        if (GB.phase === 'prep') {
            try { gbStartCombat(); } catch (e) {}
            if (GB.phase === 'prep') {   // 一个单位都没放:补 15 秒
                GB.phaseEndsAt = Date.now() + 15000;
                toast('还没放单位,再给你 15 秒');
            }
        } else if (GB.phase === 'combat') {
            try { gbFinishRound(); } catch (e) {}
        }
        gbRenderTimer();
    }
    function gbTimerStart() {
        if (GB._timerInt) return;
        GB._timerInt = setInterval(() => { try { gbTimerLoop(); } catch (e) {} }, 250);
    }
    function gbTimerStop() {
        if (GB._timerInt) { clearInterval(GB._timerInt); GB._timerInt = null; }
        GB.phaseEndsAt = 0;
        GB._timerPausedAt = 0;
        gbRenderTimer();
    }

    function gbRenderTop() {
        const set = (id, v) => { const e = $(id); if (e) e.textContent = v; };
        set('gbRound', '第 ' + GB.round + ' 回合');
        const goldEl = $('gbGold');
        if (goldEl) {
            goldEl.innerHTML = '<svg class="gb-coin" viewBox="0 0 24 24" aria-hidden="true"><use href="#gbCoinIcon"/></svg><b>' + GB.gold + '</b>';
        }
        set('gbHp', (gbIs8p() ? '我 ' : '英雄 ') + Math.max(0, GB.hp));
        if (gbIs8p()) {
            const opp = gbPlayerById(GB.opponent);
            set('gbAiHp', (opp ? opp.name : '对手') + ' ' + Math.max(0, GB.aiHp));
        } else {
            set('gbAiHp', '对手 ' + Math.max(0, GB.aiHp));
        }
        set('gbPhase', GB.phase === 'prep' ? '布阵阶段' : (GB.phase === 'combat' ? '战斗中' : '结算中'));
    }

    // 商店卡所属羁绊(与卡包共用同一套 GB_TRAITS 判定)
    function gbShopTraitsOfCard(card) {
        const out = [];
        if (!card) return out;
        Object.keys(GB_TRAITS).forEach(id => {
            const def = GB_TRAITS[id];
            // 只有玩家英雄单位卡(蒋介石/希特勒/守护者)不显示羁绊
            if (card.heroUnit) return;
            if (def && gbTraitMember(def, card)) out.push(def);
        });
        return out;
    }

    // 商店卡面上的羁绊标签:全部显示,不再折叠成 +N
    function gbShopTraitsHTML(card) {
        const list = gbShopTraitsOfCard(card);
        if (!list.length) return '<div class="gb-shop-traits"><span class="gb-card-trait none">无羁绊</span></div>';
        const show = list.map(def =>
            '<span class="gb-card-trait" style="--tc:' + (def.color || '#7f8c8d') + '" title="' +
            def.name + (def.tiers && def.tiers.length ? ' ' + def.tiers.join('/') : '') + '">' + def.name + '</span>'
        ).join('');
        return '<div class="gb-shop-traits">' + show + '</div>';
    }

    function gbRenderShop() {
        const box = $('gbShop');
        if (!box) return;
        box.innerHTML = '';
        GB.shop.forEach((item, idx) => {
            const card = item.card;
            const d = document.createElement('div');
            d.className = 'gb-shop-card card-item' + (item.sold ? ' sold' : '');
            const _st = gbDisplayStats(card, 1);
            d.innerHTML =
                '<div class="card-cost-badge">' + gbCostOf(card) + '</div>' +
                '<button type="button" class="gb-shop-lock' + (item.locked ? ' locked' : '') + '" title="' + (item.locked ? '已锁定：刷新时保留' : '锁定这张牌，刷新时保留') + '">' + (item.locked ? '🔒' : '🔓') + '</button>' +
                (card.artwork ? '<div class="card-artwork art-' + card.artwork + '"></div>' : '<div class="card-artwork"></div>') +
                '<h4>' + card.name + '</h4>' +
                gbShopTraitsHTML(card) +
                '<div class="gb-shop-stats">⚔ ' + _st.atk + ' ❤ ' + _st.hp + '</div>';
            const traitNames = gbShopTraitsOfCard(card).map(def => def.name);
            d.title = card.name + (traitNames.length ? ' · ' + traitNames.join(' / ') : '');
            d.addEventListener('click', () => gbBuy(idx));
            const lk = d.querySelector('.gb-shop-lock');
            if (lk) lk.addEventListener('click', (ev) => { ev.stopPropagation(); ev.preventDefault(); gbToggleShopLock(idx); });
            box.appendChild(d);
        });
    }

    function gbRenderBench() {
        const box = $('gbBench');
        if (!box) return;
        box.innerHTML = '';
        // 已经上场的单位不占上阵台
        const entries = gbBenchEntries().filter(e => !GB.used[e.key]);
        const slots = Math.max(9, entries.length);
        for (let i = 0; i < slots; i++) {
            const e = entries[i];
            // 每一格都是一个石台座,卡牌摆在台面上
            const pod = document.createElement('div');
            pod.className = 'gb-bench-pod gb-bench-slot' + (e ? '' : ' empty');
            // 锥形柱身(柱头与柱础由伪元素画,柱身单独一层好做收分)
            const shaft = document.createElement('i');
            shaft.className = 'gb-bench-shaft';
            pod.appendChild(shaft);
            if (!e) {
                box.appendChild(pod);
                continue;
            }
            const used = !!GB.used[e.key];
            const _bst = gbDisplayStats(e.card, e.star);
            const d = document.createElement('div');
            d.className = 'gb-bench-card card-item star-' + e.star + (used ? ' used' : '') + (GB.selectedKey === e.key ? ' selected' : '');
            d.dataset.key = e.key;
            d.innerHTML = '<div class="card-artwork art-' + (e.card.artwork || '') + '"></div>' +
                '<div class="gb-bench-info">' +
                '<h4>' + e.card.name + '</h4>' +
                '<div class="gb-bench-stars">' + '★'.repeat(e.star) + '</div>' +
                '<div class="gb-bench-stats">' + _bst.atk + ' / ' + _bst.hp + '</div>' +
                '</div>';
            d.title = e.card.name + ' ★' + e.star + ' 攻 ' + _bst.atk + ' / 血 ' + _bst.hp;
            if (!used) d.addEventListener('click', () => gbPickBench(e.key));
            pod.appendChild(d);
            box.appendChild(pod);
        }
        try { gbLayoutBenchOnScene(); } catch (e) {}
    }

    // ---------- 悬停提示:鼠标移到棋子/上阵台卡牌上显示攻速／血量 ----------
    // 一张卡牌对应的羁绊(选秀、悬停提示共用)
    function gbCardTraitIds(card) {
        const out = [];
        if (!card) return out;
        Object.keys(GB_TRAITS).forEach(k => {
            const def = GB_TRAITS[k];
            // 只有玩家英雄单位卡(蒋介石/希特勒/守护者)不显示羁绊
            if (card.heroUnit) return;
            try { if (def.member && def.member(card)) out.push(k); } catch (e) {}
        });
        return out;
    }
    window.gbCardTraitIds = gbCardTraitIds;

    function gbTraitTagsHTML(card, cls) {
        const ids = gbCardTraitIds(card);
        if (!ids.length) return '';
        return '<div class="' + (cls || 'gb-tip-traits') + '">' + ids.map(k => {
            const d = GB_TRAITS[k];
            // 悬停提示里直接写羁绊名,不带单字图标(不然会出现「空 空军」这种重复)
            return '<span style="--tc:' + (d.color || '#7f8c8d') + '">' + d.name + '</span>';
        }).join('') + '</div>';
    }

    function gbEnsureTip() {
        let tip = document.getElementById('gbTip');
        if (tip) return tip;
        tip = document.createElement('div');
        tip.id = 'gbTip';
        tip.className = 'gb-tip';
        document.body.appendChild(tip);
        return tip;
    }
    let _gbTipTarget = null;
    function gbHideTip() {
        const tip = document.getElementById('gbTip');
        if (tip) tip.classList.remove('on');
        _gbTipTarget = null;
    }

    // 卡牌展示数值:走全产产的数值管线(和真正上场后的单位一致)
    function gbDisplayStats(card, star) {
        const _star = star || 1;
        if (!card) return { atk: 0, hp: 1 };
        try {
            const u = createUnitFromCard(gbScaledCard(card, _star), 'red', 0, 0);
            // 星级要先挂上,卡面微调里有些是按星级判定的(比如星际军阀只有一星 +2 血)
            u._gbStar = _star;
            try { gbApplyCardGbTweaks(u); } catch (e) {}
            return { atk: Math.round((u.attack || 0) * 10) / 10, hp: Math.max(1, Math.round(u.maxHp || 1)) };
        } catch (e) {
            const m = STAR_MULT[_star] || 1;
            return { atk: Math.round((card.attack || 0) * m * 10) / 10, hp: Math.max(1, Math.round((card.hp || 1) * m)) };
        }
    }
    window.gbDisplayStats = gbDisplayStats;

    // 上阵台卡牌的展示数值:按星级放大后再过一遍卡面微调(和上场时一致)
    function gbBenchCardStats(entry) {
        return gbDisplayStats(entry && entry.card, entry && entry.star);
    }

    function gbShowTip(el, x, y) {
        if (!el) { gbHideTip(); return; }
        const tip = gbEnsureTip();
        let html = '';
        const unitEl = el.closest ? el.closest('.unit[data-unit-id]') : null;
        const benchEl = el.closest ? el.closest('.gb-bench-card') : null;
        if (unitEl && document.getElementById('gameBoard') && document.getElementById('gameBoard').contains(unitEl)) {
            const uid = unitEl.getAttribute('data-unit-id');
            const u = (gameState.units || []).find(x => x && x.id === uid);
            if (!u) { gbHideTip(); return; }
            const stars = u._gbStar || u._gbParentStar || 1;
            const cardDef = (typeof cardLibrary !== 'undefined' ? cardLibrary : []).find(c => c.id === u.cardId) || { id: u.cardId };
            // 阿萨拉/赛伊德的战斗援军「不带羁绊」,悬停也不列标签
            const traits = (u._gbAsalaSummon || u._gbSaeedSummon || u._gbTraitIgnore) ? '' : gbTraitTagsHTML(cardDef, 'gb-tip-traits');
            html = '<div class="gb-tip-name">' + (u.name || (u.cardId || '单位')) + '<i>★' + stars + '</i></div>' +
                '<div class="gb-tip-row"><span>攻击</span><b>' + (Math.round((u.attack || 0) * 10) / 10) + '</b></div>' +
                '<div class="gb-tip-row"><span>血量</span><b>' + Math.max(0, Math.round(u.currentHp || 0)) + ' / ' + Math.max(1, Math.round(u.maxHp || 1)) + '</b></div>' +
                traits;
            _gbTipTarget = unitEl;
        } else if (benchEl) {
            const key = benchEl.dataset.key;
            const entry = gbBenchEntries().find(e => e.key === key);
            if (!entry) { gbHideTip(); return; }
            const st = gbBenchCardStats(entry);
            html = '<div class="gb-tip-name">' + entry.card.name + '<i>★' + entry.star + '</i></div>' +
                '<div class="gb-tip-row"><span>攻击</span><b>' + st.atk + '</b></div>' +
                '<div class="gb-tip-row"><span>血量</span><b>' + st.hp + '</b></div>' +
                gbTraitTagsHTML(entry.card, 'gb-tip-traits');
            _gbTipTarget = benchEl;
        } else {
            gbHideTip();
            return;
        }
        tip.innerHTML = html;
        tip.classList.add('on');
        const pad = 14;
        const w = tip.offsetWidth, h = tip.offsetHeight;
        let left = x + 18, top = y + 18;
        if (left + w > window.innerWidth - pad) left = x - w - 18;
        if (top + h > window.innerHeight - pad) top = y - h - 18;
        tip.style.left = Math.max(pad, left) + 'px';
        tip.style.top = Math.max(pad, top) + 'px';
    }

    document.addEventListener('pointerover', (ev) => {
        if (!gameState || !gameState.gbMode || !GB.active) return;
        const t = ev.target;
        if (!t || !t.closest) return;
        if (t.closest('.gb-bench-card') || t.closest('.unit[data-unit-id]')) {
            gbShowTip(t, ev.clientX, ev.clientY);
        } else {
            gbHideTip();
        }
    }, true);
    document.addEventListener('pointermove', (ev) => {
        if (!_gbTipTarget) return;
        const tip = document.getElementById('gbTip');
        if (!tip || !tip.classList.contains('on')) return;
        const pad = 14;
        const w = tip.offsetWidth, h = tip.offsetHeight;
        let left = ev.clientX + 18, top = ev.clientY + 18;
        if (left + w > window.innerWidth - pad) left = ev.clientX - w - 18;
        if (top + h > window.innerHeight - pad) top = ev.clientY - h - 18;
        tip.style.left = Math.max(pad, left) + 'px';
        tip.style.top = Math.max(pad, top) + 'px';
    }, true);
    document.addEventListener('pointerdown', () => gbHideTip(), true);
    window.addEventListener('blur', () => gbHideTip());

    // ---------- 美须藤:全产产里替全队承伤 ----------
    // 所有队友受到的伤害(普攻/技能/持续伤害)优先扣美须藤的血,它死了才正常扣。
    // 做法:给队友的 currentHp 装读写器(只拦「掉血」),加血/重置照常。
    function gbVineGuardianOf(team) {
        if (!gameState || !Array.isArray(gameState.units)) return null;
        return gameState.units.find(u => u && u.beautyVine && u.team === team && !u._removing && u.currentHp > 0) || null;
    }

    function gbVineWardOne(ally, vine) {
        if (!ally || !vine || ally === vine || ally._gbVineWard || ally._gbHero || ally.ghost) return;
        let val = ally.currentHp;
        ally._gbVineWard = true;
        try {
            Object.defineProperty(ally, 'currentHp', {
                configurable: true,
                enumerable: true,
                get() { return val; },
                set(v) {
                    if (typeof v !== 'number' || !isFinite(v)) { val = v; return; }
                    // 只在战斗中拦掉血;加血、清零清理、回合外重置都放行
                    if (v < val && !ally._removing && GB.phase === 'combat' && !gameState._gbVineBusy) {
                        const g = gbVineGuardianOf(ally.team);
                        if (g && g !== ally && !g._removing && g.currentHp > 0) {
                            const dmg = val - v;
                            gameState._gbVineBusy = true;
                            try {
                                g.currentHp = g.currentHp - dmg;
                                try { updateUnitHp(g); } catch (e) {}
                                try { showCritText(g.row, g.col, '-' + dmg); } catch (e) {}
                                try { gbVinePulse(g, ally); } catch (e) {}
                                if (g.currentHp <= 0) { try { removeUnit(g); } catch (e) {} }
                            } finally {
                                gameState._gbVineBusy = false;
                            }
                            return;   // 队友不掉血
                        }
                    }
                    val = v;
                }
            });
        } catch (e) { ally._gbVineWard = false; }
    }

    // 每拍补装:新召唤出来的队友也要覆盖到
    function gbVineWardTick() {
        if (!GB.active || GB.phase !== 'combat') return;
        const vines = gameState.units.filter(u => u && u.beautyVine && !u._removing && u.currentHp > 0);
        if (!vines.length) return;
        vines.forEach(v => {
            try { gbVineStarDR(v); } catch (e) {}
            gameState.units.forEach(a => {
                if (!a || a.team !== v.team || a === v || a._removing || a._gbHero || a.ghost) return;
                gbVineWardOne(a, v);
            });
        });
    }

    // 三星美须藤:自身免伤 25%(连带替队友承担的那部分也免)
    function gbVineStarDR(v) {
        if (!v || !v.beautyVine) return;
        const star = v._gbStar || v._gbParentStar || 1;
        if (star < 3) return;
        if (v._gbVineDR) return;
        v._gbVineDR = true;
        let val = v.currentHp;
        try {
            Object.defineProperty(v, 'currentHp', {
                configurable: true,
                enumerable: true,
                get() { return val; },
                set(nv) {
                    if (typeof nv !== 'number' || !isFinite(nv)) { val = nv; return; }
                    // 只减伤「掉血」;0 点(清场/处决)和加血直接放行
                    if (nv < val && nv !== 0 && !v._removing) {
                        const dmg = (val - nv) * 0.75;
                        val = val - dmg;
                        return;
                    }
                    val = nv;
                }
            });
        } catch (e) { v._gbVineDR = false; }
    }
    window.gbVineStarDR = gbVineStarDR;

    // 承伤反馈:美须藤身上闪一下绿光
    function gbVinePulse(vine, ally) {
        const el = document.querySelector('.unit[data-unit-id="' + vine.id + '"]');
        if (!el) return;
        el.classList.remove('gb-vine-take');
        void el.offsetWidth;
        el.classList.add('gb-vine-take');
        setTimeout(() => { try { el.classList.remove('gb-vine-take'); } catch (e) {} }, 320);
    }

    // 阻断浏览器原生拖拽(否则拖单位时会拖出图片/链接并打开新页面)
    document.addEventListener('dragstart', (ev) => {
        if (gameState && gameState.gbMode) { ev.preventDefault(); return; }
        if (ev.target && ev.target.closest && ev.target.closest('#gbPanel')) ev.preventDefault();
    }, true);
    document.addEventListener('dragover', (ev) => {
        if (gameState && gameState.gbMode) ev.preventDefault();
    }, true);
    document.addEventListener('drop', (ev) => {
        if (gameState && gameState.gbMode) ev.preventDefault();
    }, true);
    document.addEventListener('selectstart', (ev) => {
        if (gameState && gameState.gbMode && ev.target && ev.target.closest && ev.target.closest('#gameBoard')) ev.preventDefault();
    }, true);

    // ---------- 垃圾桶:把场上的单位拖进去删除 ----------
    function gbInitTrash() {
        if (document.getElementById('gbTrash')) return;
        const t = document.createElement('div');
        t.id = 'gbTrash';
        t.className = 'gb-trash hidden';
        t.innerHTML = '<span class="gb-trash-icon">🗑</span>';
        document.body.appendChild(t);
        let dragging = null;
        let ghost = null;
        let startX = 0, startY = 0, moved = false;

        const overTrash = (x, y) => {
            const r = t.getBoundingClientRect();
            return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
        };
        const cleanup = () => {
            if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
            ghost = null;
            t.classList.remove('over');
            const bEl = document.getElementById('gbBench');
            if (bEl) bEl.classList.remove('drop-target');
            document.querySelectorAll('#gameBoard .cell.gb-drop-hover').forEach(x => x.classList.remove('gb-drop-hover'));
            // 只有真的拖动过才标记,否则普通点击会被误吞
            if (moved) GB._dragEndAt = Date.now();
            dragging = null;
            moved = false;
        };

        document.addEventListener('pointerdown', (ev) => {
            if (!GB.active || GB.phase !== 'prep') return;
            if (ev.button !== undefined && ev.button !== 0) return;
            if (ev.target && ev.target.closest && ev.target.closest('.gb-item-badge')) return;
            const el = ev.target && ev.target.closest ? ev.target.closest('#gameBoard .unit') : null;
            if (el) {
                const cell = el.closest('.cell');
                if (!cell) return;
                const r = parseInt(cell.dataset.row, 10);
                const c = parseInt(cell.dataset.col, 10);
                const unit = gameState.units.find(u => u.row === r && u.col === c && u.team === 'red' && !u._removing && u.currentHp > 0);
                if (!unit || unit._gbHero) return;
                dragging = { unit, el };
                startX = ev.clientX; startY = ev.clientY; moved = false;
                return;
            }
            // 上阵台卡牌也能拖:拖进垃圾桶 = 卖掉;拖到棋盘 = 直接上阵
            const bEl = ev.target && ev.target.closest ? ev.target.closest('#gbBench .gb-bench-card') : null;
            if (!bEl) return;
            const cards = Array.prototype.slice.call(document.querySelectorAll('#gbBench .gb-bench-card'));
            const idx = cards.indexOf(bEl);
            if (idx < 0) return;
            const entry = gbBenchEntries().filter(en => !GB.used[en.key])[idx];
            if (!entry) return;
            dragging = { benchKey: entry.key, el: bEl };
            startX = ev.clientX; startY = ev.clientY; moved = false;
        }, true);

        document.addEventListener('pointermove', (ev) => {
            if (!dragging) return;
            const dx = ev.clientX - startX, dy = ev.clientY - startY;
            if (!moved && Math.abs(dx) + Math.abs(dy) < 8) return;
            if (!moved) {
                moved = true;
                ghost = dragging.el.cloneNode(true);
                ghost.classList.add('gb-drag-ghost');
                ghost.style.width = dragging.el.offsetWidth + 'px';
                ghost.style.height = dragging.el.offsetHeight + 'px';
                document.body.appendChild(ghost);
            }
            if (ghost) {
                ghost.style.left = (ev.clientX - 24) + 'px';
                ghost.style.top = (ev.clientY - 24) + 'px';
            }
            t.classList.toggle('over', overTrash(ev.clientX, ev.clientY));
            if (dragging.unit) {
                const hov = document.elementFromPoint(ev.clientX, ev.clientY);
                const hc = hov && hov.closest ? hov.closest('#gameBoard .cell') : null;
                document.querySelectorAll('#gameBoard .cell.gb-drop-hover').forEach(x => x.classList.remove('gb-drop-hover'));
                if (hc) {
                    const r2 = parseInt(hc.dataset.row, 10);
                    const c2 = parseInt(hc.dataset.col, 10);
                    const busy = gameState.units.some(u => u !== dragging.unit && u.row === r2 && u.col === c2 && !u._removing && u.currentHp > 0);
                    if (r2 >= ZONE.red[0] && !busy) hc.classList.add('gb-drop-hover');
                }
            } else if (dragging.benchKey) {
                // 上阵台卡牌拖到棋盘:能放的格子也高亮
                const hov = document.elementFromPoint(ev.clientX, ev.clientY);
                const hc = hov && hov.closest ? hov.closest('#gameBoard .cell') : null;
                document.querySelectorAll('#gameBoard .cell.gb-drop-hover').forEach(x => x.classList.remove('gb-drop-hover'));
                if (hc && gbCanPlaceAt(hc)) hc.classList.add('gb-drop-hover');
            }
            const benchEl2 = document.getElementById('gbBench');
            if (benchEl2) {
                const br2 = benchEl2.getBoundingClientRect();
                const onBench = ev.clientX >= br2.left && ev.clientX <= br2.right && ev.clientY >= br2.top && ev.clientY <= br2.bottom;
                benchEl2.classList.toggle('drop-target', !!dragging.unit && onBench && !overTrash(ev.clientX, ev.clientY));
            }
        }, true);

        document.addEventListener('pointerup', (ev) => {
            if (!dragging) return;
            const onTrash = overTrash(ev.clientX, ev.clientY);
            const benchEl2 = document.getElementById('gbBench');
            let onBench = false;
            if (benchEl2) {
                const br2 = benchEl2.getBoundingClientRect();
                onBench = ev.clientX >= br2.left && ev.clientX <= br2.right && ev.clientY >= br2.top && ev.clientY <= br2.bottom;
            }
            const unit = dragging.unit;
            const benchKey = dragging.benchKey;
            const wasMoved = moved;
            cleanup();
            if (!wasMoved) return;
            if (benchKey) {
                if (onTrash) { gbSellBenchEntry(benchKey); return; }
                // 上阵台 → 棋盘:直接上阵(不必先点一下卡再点格子)
                if (onBench) return;
                const hovered0 = document.elementFromPoint(ev.clientX, ev.clientY);
                const dCell = hovered0 && hovered0.closest ? hovered0.closest('#gameBoard .cell') : null;
                if (dCell) gbPlaceFromBenchAt(benchKey, dCell);
                return;
            }
            if (onTrash) { gbDeleteUnit(unit); return; }
            if (onBench) { gbReturnToBench(unit); return; }
            // 拖到棋盘另一个格子 → 移动
            const hovered = document.elementFromPoint(ev.clientX, ev.clientY);
            const tCell = hovered && hovered.closest ? hovered.closest('#gameBoard .cell') : null;
            if (tCell) {
                const tr2 = parseInt(tCell.dataset.row, 10);
                const tc2 = parseInt(tCell.dataset.col, 10);
                if (tr2 !== unit.row || tc2 !== unit.col) gbMoveOnBoard(unit, tr2, tc2);
            }
        }, true);

        document.addEventListener('pointercancel', () => { if (dragging) cleanup(); }, true);
    }

    // 上阵台卡拖到棋盘:这个格子能不能放
    function gbCanPlaceAt(cellEl) {
        if (!cellEl || GB.phase !== 'prep') return false;
        const r = parseInt(cellEl.dataset.row, 10);
        const c = parseInt(cellEl.dataset.col, 10);
        if (isNaN(r) || isNaN(c)) return false;
        if (!(r >= ZONE.red[0])) return false;
        if (gameState.units.some(u => u.row === r && u.col === c && !u._removing && u.currentHp > 0)) return false;
        return gbPlaceCount() < MAX_BOARD;
    }

    // 上阵台卡牌直接拖到棋盘上阵
    function gbPlaceFromBenchAt(key, cellEl) {
        if (!key || !cellEl) return false;
        if (GB.phase !== 'prep') { toast('战斗阶段无法调整阵型'); return false; }
        const r = parseInt(cellEl.dataset.row, 10);
        const c = parseInt(cellEl.dataset.col, 10);
        if (isNaN(r) || isNaN(c)) return false;
        if (!(r >= ZONE.red[0])) { toast('只能放在己方半场'); return false; }
        if (gameState.units.some(u => u.row === r && u.col === c && !u._removing && u.currentHp > 0)) { toast('这格已被占用'); return false; }
        if (gbPlaceCount() >= MAX_BOARD) { toast('场上最多 ' + MAX_BOARD + ' 个单位'); return false; }
        const u = gbPlaceUnit(key, r, c, 'red');
        if (!u) return false;
        GB.used[key] = true;
        gbRender();
        try { if (typeof playSfx === 'function') playSfx('card_click'); } catch (e) {}
        return true;
    }

    function gbMoveOnBoard(unit, r, c) {
        if (!unit) return;
        if (r < ZONE.red[0]) { toast('只能移动到自己半场'); return; }
        const busy = gameState.units.some(u => u !== unit && u.row === r && u.col === c && !u._removing && u.currentHp > 0);
        if (busy) { toast('这格已被占用'); return; }
        const oldRow = unit.row, oldCol = unit.col;
        unit.row = r;
        unit.col = c;
        try { renderUnit(unit); } catch (e) {}
        // 有亲卫队的本体移动时,亲卫队跟着一起挪;反过来单拎亲卫队只动它自己
        try { gbFollowGuards(unit, oldRow, oldCol); } catch (e) {}
        toast('已移动');
    }

    // 亲卫队跟随:本体按 (dr,dc) 移动后,名下亲卫队按同一位移就近落位
    function gbFollowGuards(master, oldRow, oldCol) {
        if (!master || !gameState.gbMode) return;
        // 只在「本体」上触发:移动亲卫队/召唤物时不带动本体
        if (!master._gbKey || master._gbOwnerKey || master.summonerId || master.guard || master.princeGuard) return;
        const dr = master.row - oldRow;
        const dc = master.col - oldCol;
        if (!dr && !dc) return;
        const key = master._gbKey;
        const guards = gameState.units.filter(u => u && u !== master && !u._removing && u.currentHp > 0 &&
            u._gbOwnerKey === key);
        if (!guards.length) return;
        // 占用表:除这些亲卫队自己以外的所有单位(亲卫队腾出来的格子可以互相占)
        const used = new Set();
        gameState.units.forEach(u => {
            if (!u || u._removing || guards.indexOf(u) >= 0) return;
            used.add(u.row + ',' + u.col);
        });
        guards.forEach(g => {
            const nr = g.row + dr, nc = g.col + dc;
            let spot = null;
            if (isValidPosition(nr, nc) && !used.has(nr + ',' + nc)) spot = { row: nr, col: nc };
            if (!spot) {
                try { spot = nearbyFreeSpot(nr, nc, used, g.team, 4); } catch (e) { spot = null; }
            }
            if (!spot) return;
            used.add(spot.row + ',' + spot.col);
            g.row = spot.row;
            g.col = spot.col;
            try { renderUnit(g); } catch (e) {}
        });
    }
    window.gbFollowGuards = gbFollowGuards;

    // 布阵阶段撤下单位:只是"拆下来",不能走 removeUnit(否则会触发亡语/死亡炸弹)
    function gbDetachUnit(unit) {
        if (!unit) return;
        unit._removing = true;
        try { gameState.units = gameState.units.filter(u => u !== unit); } catch (e) {}
        try {
            const el = document.querySelector('.unit[data-unit-id="' + unit.id + '"]');
            if (el && el.parentNode) el.parentNode.removeChild(el);
        } catch (e) {}
        try { gameState.attackedUnits.delete(unit.id); } catch (e) {}
    }

    // 单位身上的装备退回装备台(合成吃掉/替换单位时用),不允许直接丢
    function gbRecycleUnitItems(unit) {
        if (!unit) return;
        let list = [];
        try { if (Array.isArray(unit._gbItems) && unit._gbItems.length) list = unit._gbItems.slice(); } catch (e) {}
        try {
            if (!list.length && unit._gbKey && GB.itemMap && Array.isArray(GB.itemMap[unit._gbKey])) {
                list = GB.itemMap[unit._gbKey].slice();
            }
        } catch (e) {}
        list.forEach(id => { try { gbItemGiveBack(id); } catch (e) {} });
        try { if (unit._gbKey && GB.itemMap) delete GB.itemMap[unit._gbKey]; } catch (e) {}
        try { unit._gbItems = []; } catch (e) {}
    }

    // 把场上的单位换成指定上阵台格子(用于合成后就地升星):装备与战吼加成跟着搬过去
    function gbReplaceDeployed(u, entry) {
        if (!u || !entry) return null;
        const oldKey = u._gbKey;
        let items = [];
        try { if (Array.isArray(u._gbItems) && u._gbItems.length) items = u._gbItems.slice(); } catch (e) {}
        if (!items.length && oldKey) { try { items = gbItemMapOf(oldKey).slice(); } catch (e) {} }
        const bc = (GB.bcMap && oldKey) ? GB.bcMap[oldKey] : null;
        const row = u.row, col = u.col, team = u.team;
        try {
            GB.itemMap = GB.itemMap || {};
            GB.itemMap[entry.key] = items.slice();
            if (oldKey && oldKey !== entry.key) delete GB.itemMap[oldKey];
        } catch (e) {}
        try {
            if (bc) { GB.bcMap = GB.bcMap || {}; GB.bcMap[entry.key] = bc; }
            if (oldKey && GB.bcMap && oldKey !== entry.key) delete GB.bcMap[oldKey];
        } catch (e) {}
        try { delete GB.used[oldKey]; } catch (e) {}
        gbDetachUnit(u);
        const nu = gbPlaceUnit(entry.key, row, col, team);
        if (!nu) return null;
        GB.used[entry.key] = true;
        try { showHeroDeployText(nu, '升星', '#f1c40f', 900); } catch (e) {}
        return nu;
    }

    // 三合一后对账:每张上阵台卡最多被场上一张单位占用。
    // 被合成吃掉的(哪怕已经上场)必须一起消化;能升星的就在原格子上直接升星,
    // 不能留成棋盘上的「白嫖单位」。
    function gbReconcileDeployed() {
        let entries = [];
        try { entries = gbBenchEntries(); } catch (e) { return; }
        const claimed = new Set();          // 已经分配给某个场上单位的格子
        const byCard = {};                  // cardId -> [unit...]
        gameState.units.slice().forEach(u => {
            if (!u || !u._gbKey || u._gbHero) return;
            const id = u._gbCardId || u.cardId || '';
            (byCard[id] = byCard[id] || []).push(u);
        });
        Object.keys(byCard).forEach(id => {
            const units = byCard[id];
            const pool = entries.filter(e => e.id === id);
            // 1) 格子在、且没被别的单位占用 → 原样保留
            const rest = [];
            units.forEach(u => {
                const hit = claimed.has(u._gbKey) ? null : pool.find(e => e.key === u._gbKey);
                if (hit) { claimed.add(hit.key); GB.used[hit.key] = true; }
                else rest.push(u);
            });
            // 2) 剩下这些的格子已经不存在了:按「同星 → 高星 → 低星」补格子
            rest.forEach(u => {
                const st = u._gbStar || 1;
                const free = pool.filter(e => !claimed.has(e.key));
                let idx = free.findIndex(e => e.star === st);
                if (idx < 0) idx = free.findIndex(e => (e.star || 1) > st);
                if (idx < 0) idx = free.findIndex(e => (e.star || 1) < st);
                if (idx < 0) {
                    // 没有格子了 → 这张确实被合成吃掉,拆掉并把装备退回装备台
                    gbRecycleUnitItems(u);
                    try { delete GB.used[u._gbKey]; } catch (err) {}
                    gbDetachUnit(u);
                    return;
                }
                const e = free[idx];
                claimed.add(e.key);
                if ((e.star || 1) !== st) {
                    // 星级变了:在原格子上换成新星级的单位(装备/战吼跟着走)
                    gbReplaceDeployed(u, e);
                    return;
                }
                try {
                    // 同星:只把 key 迁到新格子上,装备跟着搬
                    const oldKey = u._gbKey;
                    const carried = (Array.isArray(u._gbItems) && u._gbItems.length)
                        ? u._gbItems.slice() : (oldKey ? gbItemMapOf(oldKey).slice() : []);
                    if (carried.length) {
                        const target = gbItemMapOf(e.key);
                        const cap = 3;
                        carried.forEach(it => {
                            if (target.length < cap) target.push(it);
                            else gbItemGiveBack(it);
                        });
                        u._gbItems = target.slice();
                    }
                    if (oldKey && GB.itemMap && oldKey !== e.key) delete GB.itemMap[oldKey];
                } catch (err) {}
                try { delete GB.used[u._gbKey]; } catch (err) {}
                try { if (GB.bcMap && GB.bcMap[u._gbKey]) { GB.bcMap[e.key] = GB.bcMap[u._gbKey]; delete GB.bcMap[u._gbKey]; } } catch (err) {}
                u._gbKey = e.key;
                GB.used[e.key] = true;
            });
        });
        // 清掉指向已不存在卡片的 used 记录
        Object.keys(GB.used).forEach(k => {
            if (!entries.some(e => e.key === k)) delete GB.used[k];
        });
    }

    // 战吼造成的永久加成:按上阵台 key 记账,重开一回合/拖回上阵台再放上来都会补上(且不再叠加)
    window.gbNoteBattlecry = function (u) {
        try {
            if (!u || !u._gbKey) return;
            GB.bcMap = GB.bcMap || {};
            GB.bcMap[u._gbKey] = { atk: u._bcAtk || 0, hp: u._bcHp || 0 };
        } catch (e) {}
    };

    // 战吼加成随卡走:拖回上阵台时记下来,再上场时补上
    function gbApplyBattlecryCarry(unit, key) {
        if (!unit || !key) return;
        const bc = GB.bcMap && GB.bcMap[key];
        if (!bc || (!bc.atk && !bc.hp)) return;
        unit._bcAtk = bc.atk;
        unit._bcHp = bc.hp;
        // 已经过 gbApplyHexStats 的单位,海克斯重算里已经把这部分算进去了,别再叠一次
        if (unit._hexBase) return;
        unit.attack = Math.round(((unit.attack || 0) + bc.atk) * 10) / 10;
        if (typeof unit.meleeAttack === 'number' && unit.meleeAttack > 0) unit.meleeAttack += bc.atk;
        unit.maxHp = (unit.maxHp || 1) + bc.hp;
        unit.currentHp = (unit.currentHp || 1) + bc.hp;
    }

    function gbReturnToBench(unit) {
        if (!unit) return;
        // 拖任意一个身体(本体 / 拆分小兵 / 亲卫队)都等于把整张卡放回上阵台,
        // 不能一个一个拖:按 _gbKey / _gbParentKey / _gbOwnerKey 找出全部身体一起撤下。
        // 注意顺序:拆分小兵身上带的是自己的 _gbKey,必须先取 _gbParentKey 才能找到整卡
        const key = unit._gbParentKey || unit._gbKey || unit._gbOwnerKey || null;
        const family = (gameState.units || []).filter(u => {
            if (!u || u._removing) return false;
            if (u === unit) return true;
            if (!key) return false;
            return u._gbKey === key || u._gbParentKey === key || u._gbOwnerKey === key;
        });
        if (!family.includes(unit)) family.push(unit);
        // 本体(带 _gbKey 的那个)负责记战吼与装备
        const main = (key ? family.find(u => u._gbKey === key) : null) || unit;
        if (key) {
            GB.bcMap = GB.bcMap || {};
            GB.bcMap[key] = { atk: main._bcAtk || 0, hp: main._bcHp || 0 };
        }
        // 下场时把身上的装备写回装备表,下次上场/卖出都不会丢
        family.forEach(u => {
            const k = u._gbKey;
            if (!k) return;
            try {
                const list = (Array.isArray(u._gbItems) ? u._gbItems : []).slice();
                GB.itemMap = GB.itemMap || {};
                if (list.length) GB.itemMap[k] = list;
                else if (!Array.isArray(GB.itemMap[k])) GB.itemMap[k] = [];
            } catch (e) {}
        });
        family.forEach(u => { try { gbDetachUnit(u); } catch (e) {} });
        if (key) { try { delete GB.used[key]; } catch (e) {} }
        if (GB.selectedKey === key) GB.selectedKey = null;
        gbRender();
        toast('已放回上阵台');
    }

    // 拖进垃圾桶 = 卖牌。规则:
    // 1. 亲卫队/召唤物(带 _gbOwnerKey)不能单独卖,拖上去不扣钱也不给钱;
    // 2. 拆分型卡(特勤组/三个火枪手/精英哥布林)拖动任意一个小兵 = 整张卡卖掉,金币只算一次;
    // 3. 卖本体时,它的亲卫队/召唤物一起消失。
    function gbDeleteUnit(unit) {
        if (!unit) return;
        // ---- 亲卫队 / 召唤物:不可出售 ----
        const isSummon = !!(unit._gbOwnerKey && unit._gbOwnerKey !== unit._gbKey);
        if (isSummon) {
            toast('亲卫队不能单独卖,先卖本体');
            return;
        }
        // ---- 找出这张卡的全部身体(本体 + 拆分小兵 + 亲卫队) ----
        const key = unit._gbParentKey || unit._gbKey || null;
        const family = gameState.units.filter(u => {
            if (!u || u._removing) return false;
            if (key && (u._gbParentKey === key || u._gbKey === key || u._gbOwnerKey === key)) return true;
            if (!key && u === unit) return true;
            return false;
        });
        if (!family.includes(unit) && !key) family.push(unit);
        // ---- 装备退回装备台(映射表和单位身上两处都查) ----
        try {
            family.forEach(u => {
                let list = [];
                try { if (Array.isArray(u._gbItems) && u._gbItems.length) list = u._gbItems.slice(); } catch (e) {}
                if (!list.length && u._gbKey) list = (gbItemMapOf(u._gbKey) || []).slice();
                list.forEach(id => { try { gbItemGiveBack(id); } catch (e) {} });
                u._gbItems = [];
            });
            if (key) GB.itemMap[key] = [];
        } catch (e) {}
        // ---- 金币:只按这张卡的价格算一次 ----
        const id = unit._gbCardId || unit.cardId;
        const star = gbStarOfKey(key) || unit._gbParentStar || unit._gbStar || 1;
        let refund = 0;
        try {
            const card = cardLibrary.find(c => c.id === id);
            const cost = card ? gbCostOf(card) : 1;
            const mult = star >= 3 ? 9 : (star === 2 ? 3 : 1);
            refund = Math.max(1, Math.round(cost * mult));
        } catch (e) { refund = 0; }
        // ---- 清场:整张卡的所有身体一起下场 ----
        family.forEach(u => { try { gbDetachUnit(u); } catch (e) {} });
        if (key) { delete GB.used[key]; try { delete GB.bcMap[key]; } catch (e) {} }
        if (GB.selectedKey === key) GB.selectedKey = null;
        // 从卡池里真正删掉这张(不退回上阵台)
        if (id && GB.copies[id]) {
            const c = GB.copies[id];
            c[star] = Math.max(0, (c[star] || 0) - 1);
            if (!c[1] && !c[2] && !c[3]) delete GB.copies[id];
        }
        if (gbHasHex('tycoon') && refund > 0) refund += 1;
        if (refund > 0) GB.gold += refund;
        try { gbReconcileDeployed(); } catch (e) {}
        gbRender();
        toast(refund > 0 ? ('已卖出,返还 ' + refund + ' 金币') : '已卖出');
    }

    // 某张卡当前星级(布阵记录 → 上阵台 → 已上场单位)
    function gbStarOfKey(key) {
        if (!key) return 0;
        try {
            const p = GB.deployPos && GB.deployPos[key];
            if (p && p.star) return p.star;
        } catch (e) {}
        try {
            const e = gbBenchEntries().find(x => x.key === key);
            if (e) return e.star;
        } catch (e) {}
        try {
            const u = gameState.units.find(x => x && (x._gbKey === key || x._gbParentKey === key) && !x._removing);
            if (u) return u._gbParentStar || u._gbStar || 1;
        } catch (e) {}
        return 0;
    }

    // 上阵台卡牌拖进垃圾桶 = 卖掉,按星级原价全额返还
    function gbSellBenchEntry(key) {
        if (!key) return;
        if (GB.used[key]) { toast('该单位在场上,先拖下来'); return; }
        try {
            if (GB.itemMap) {
                (GB.itemMap[key] || []).forEach(id => gbBagAdd(id));
                delete GB.itemMap[key];
            }
        } catch (e) {}
        const entry = gbBenchEntries().find(e => e.key === key);
        if (!entry) return;
        const card = entry.card;
        const cost = gbCostOf(card);
        const mult = entry.star >= 3 ? 9 : (entry.star === 2 ? 3 : 1);
        let refund = Math.max(1, Math.round(cost * mult));
        const c = GB.copies[entry.id];
        if (c) {
            c[entry.star] = Math.max(0, (c[entry.star] || 0) - 1);
            if (!c[1] && !c[2] && !c[3]) delete GB.copies[entry.id];
        }
        if (GB.selectedKey === key) GB.selectedKey = null;
        if (gbHasHex('tycoon')) refund += 1;
        GB.gold += refund;
        try { gbReconcileDeployed(); } catch (e) {}
        try { if (typeof playSfx === 'function') playSfx('card_click'); } catch (e) {}
        gbRender();
        toast('已卖出 ' + (card.name || '') + ',返还 ' + refund + ' 金币');
    }

    // ================= 8 人军争 =================
    // 规则:1 玩家 + 7 AI,每回合两两对决,英雄血量 100,最后存活的赢
    const GB_AI_NAMES = ['灰烬领主', '霜刃游侠', '铁壁督军', '虚空先知', '雷鸣术士', '荒原猎手', '熔火巨像', '暮光女巫', '暗潮祭司', '碎星者'];
    function gbIs8p() { return GB.mode === 'pvp8'; }
    function gbHeroMaxHp() { return gbIs8p() ? 100 : HERO_HP; }
    function gbAlivePlayers() { return (GB.players || []).filter(p => p.alive).length; }
    function gbHumanPlayer() { return (GB.players || []).find(p => p.human) || null; }
    function gbPlayerById(id) { return (GB.players || []).find(p => p.id === id) || null; }
    // 8 人军争:对手表必须完整(1 真人 + 7 AI)。初始化异常/表被清空时补齐,
    // 否则 gbAlivePlayers() 会只剩 1,导致「还有一堆 AI 没死」就直接判胜利
    function gbEnsure8Players() {
        if (!gbIs8p()) return;
        if (!Array.isArray(GB.players)) GB.players = [];
        if (!GB.players.some(p => p.human)) {
            GB.players.unshift({ id: 'p0', name: '你', hp: Math.max(1, GB.hp || 100), maxHp: 100, human: true, alive: true, army: [] });
        }
        let guard = 0;
        while (GB.players.filter(p => !p.human).length < 7 && guard++ < 20) {
            const i = GB.players.length;
            const nm = (GB_AI_NAMES[(i - 1) % GB_AI_NAMES.length] || ('AI-' + i)) + (guard > 1 ? '.' + guard : '');
            GB.players.push({
                id: 'p' + i, name: nm, hp: 100, maxHp: 100,
                human: false, alive: true, army: gbAiArmyCards(1), items: [], hexes: []
            });
        }
    }
    // 8 人军争结束判定:玩家倒下直接结束;必须 7 个 AI 全淘汰才算赢
    function gbCheckMatchEnd() {
        if (!gbIs8p()) return false;
        gbEnsure8Players();
        const me = gbHumanPlayer();
        if (me && !me.alive) { gbGameOver(); return true; }
        const aiAlive = (GB.players || []).filter(p => !p.human && p.alive).length;
        if (aiAlive === 0) { gbGameOver(); return true; }
        return false;
    }

    function gbInit8Players() {
        GB.players = [{ id: 'p0', name: '你', hp: 100, maxHp: 100, human: true, alive: true, army: [] }];
        const names = GB_AI_NAMES.slice();
        for (let i = 0; i < 7; i++) {
            const idx = Math.floor(Math.random() * names.length);
            const nm = names.splice(idx, 1)[0] || ('AI-' + (i + 1));
            GB.players.push({
                id: 'p' + (i + 1), name: nm, hp: 100, maxHp: 100,
                human: false, alive: true, army: gbAiArmyCards(1), hexes: []
            });
        }
        GB.opponent = null;
        GB.aiPairs = [];
    }

    // 每回合配对:玩家打一个 AI,其余 AI 两两对决
    function gbPairRound() {
        if (!gbIs8p()) return;
        const alive = (GB.players || []).filter(p => p.alive);
        const human = alive.find(p => p.human);
        const ais = alive.filter(p => !p.human);
        ais.forEach(a => {
            try { gbArmyGrow(a); } catch (e) {}
            // 新买的卡也吃上剩下的装备
            try { if (Array.isArray(a.items) && a.items.length) gbAiAutoEquip(a); } catch (e) {}
        });
        let opp = null;
        if (human && ais.length) opp = ais[Math.floor(Math.random() * ais.length)];
        GB.opponent = opp ? opp.id : null;
        const rest = ais.filter(a => a !== opp);
        const pairs = [];
        for (let i = 0; i + 1 < rest.length; i += 2) pairs.push([rest[i], rest[i + 1]]);
        GB.aiPairs = pairs;
        GB.bye = rest.length % 2 === 1 ? rest[rest.length - 1] : null;
    }

    // ---------- AI 部队:真实卡牌阵容(不是抽象战力) ----------
    const GB_SIM_TICK_MS = 380;   // 与真实战斗同一拍长
    // 亲卫队系卡牌(雷斯/典狱长/渡鸦/德穆兰)费用都在 10+,靠买卡的费用曲线兜底,
    // 再加一个低概率名额保证 AI 不至于永远看不到亲卫队。
    const GB_AI_SUMMON_CHANCE = 0.3;
    function gbSummonPoolCards(maxedSet) {
        return gbPoolCards(maxedSet).filter(c => c.summon || c.leisiSpawn || c.tankSpawn);
    }
    function gbAiArmyCards(round) {
        const army = [];
        const wallet = { gold: 10 };
        gbAiBuyCopies(army, Math.max(1, round), Math.min(MAX_BOARD, 3 + round), wallet);
        return army;
    }

    // 每回合买 2 张:高费优先 + 三合一升星 + 凑羁绊(花自己的金币)
    function gbArmyGrow(p) {
        if (!p || !p.alive) return;
        if (!Array.isArray(p.army)) p.army = gbAiArmyCards(1);
        if (typeof p.gold !== 'number') p.gold = 10;
        // 留一点本金,越到后期留越多(金币也在利滚利)
        p.reserve = Math.min(50, 8 + 3 * (GB.round || 1));
        gbAiBuyCopies(p.army, GB.round, 3, p);
    }

    // 把卡牌阵容变成真实单位(复用 createUnitFromCard + 真实升星倍率)
    function gbSimMakeUnits(army, team) {
        const zone = team === 'red' ? ZONE.red : ZONE.blue;
        const used = new Set();
        const list = [];
        (army || []).forEach(a => {
            const card = cardLibrary.find(c => c.id === a.cardId);
            if (!card) return;
            let r = 0, c = 0, guard = 0;
            do {
                r = zone[0] + Math.floor(Math.random() * (zone[1] - zone[0] + 1));
                c = Math.floor(Math.random() * SIZE);
                guard++;
            } while (used.has(r + ',' + c) && guard < 300);
            if (used.has(r + ',' + c)) return;
            used.add(r + ',' + c);
            const u = createUnitFromCard(gbScaledCard(card, a.star || 1), team, r, c);
            u._gbStar = a.star || 1;
            gbApplyCardAtkInterval(u);
            gbApplyCardGbTweaks(u);
            u.currentHp = u.maxHp;
            if (Array.isArray(a.items) && a.items.length) u._gbItems = a.items.slice();
            list.push(u);
        });
        return list;
    }

    // 羁绊:同一套 GB_TRAITS 的 member/apply,只是作用在推演部队上
    function gbSimApplyTraits(list, team, hexes) {
        const hasHex = id => (hexes || []).indexOf(id) >= 0;
        Object.keys(GB_TRAITS).forEach(id => {
            const def = GB_TRAITS[id];
            if (!def) return;
            const ids = new Set();
            list.forEach(u => { if (gbTraitMember(def, gbCardOf(u))) ids.add(u.cardId); });
            let n = ids.size;
            if (hasHex('twinbond')) n += 2;
            let tier = gbTraitTier(id, n);
            if (!tier) return;
            if (hasHex('traitrush') && def.tiers) {
                const i = def.tiers.indexOf(tier);
                if (i >= 0 && i + 1 < def.tiers.length) tier = def.tiers[i + 1];
            }
            list.forEach(u => {
                if (!gbTraitMember(def, gbCardOf(u))) return;
                try { def.apply(u, tier); } catch (e) {}
            });
        });
    }

    // 单次命中:和真实战斗同一套数值(近战值 / 普攻 - 护甲-破甲 / 首击暴击 / 冲锋)
    function gbSimHit(a, t) {
        if (!a || !t || a.currentHp <= 0 || t.currentHp <= 0) return;
        const d = Math.max(Math.abs(a.row - t.row), Math.abs(a.col - t.col));
        // 百分比攻击(两击必杀):真实伤害
        if (a.percentAttack) {
            t.currentHp -= Math.max(1, Math.ceil((t.maxHp || 1) / 2));
            return;
        }
        // 处决
        if (a.executionRange && d <= a.executionRange) { t.currentHp = 0; return; }
        let dmg;
        if (a.meleeAttack && d <= (a.meleeRange || 1)) dmg = a.meleeAttack;
        else dmg = a.attack || 0;
        if (a.rangedCrit && !a._sCritUsed) { dmg *= 2; a._sCritUsed = true; }
        if (a.chargeDamage && d > 1) dmg = Math.max(dmg, a.chargeDamage);
        // 装备:巨神杀手 / 狙击镜
        const _af = a._gbItemFlags || {}, _tf = t._gbItemFlags || {};
        if (_af.giant && (t.maxHp || 1) > (a.maxHp || 1)) dmg *= 1.25;
        if (_af.sniper && d > 3) dmg *= 1 + 0.1 * (d - 3);
        const armor = Math.max(0, (t.armor || 0) - (a.armorPen || 0));
        dmg = Math.max(0, dmg - armor);
        // 血手:低于 40% 血时开盾
        if ((t._gbItemFlags || {}).sterak && !t._sSterak && (t.currentHp / (t.maxHp || 1)) <= 0.4) {
            t._sSterak = true;
            t._sShield = Math.round((t.maxHp || 1) * 0.2);
        }
        if ((t._sShield || 0) > 0) {
            const ab = Math.min(t._sShield, dmg);
            t._sShield -= ab;
            dmg -= ab;
        }
        t.currentHp -= dmg;
        // 爆裂弹头:1 格溅射 30% 普攻
        const _hx = a._sHex || [];
        if (_hx.indexOf('explosive') >= 0 && (a.attack || 0) > 0) {
            const splash = Math.max(1, Math.round((a.attack || 1) * 0.3));
            (a._sAll || []).forEach(e => {
                if (!e || e === t || e.team === a.team || e.currentHp <= 0) return;
                if (Math.max(Math.abs(e.row - t.row), Math.abs(e.col - t.col)) > 1) return;
                e.currentHp -= splash;
            });
        }
        // 装备:吸血 / 鬼索 / 荆棘 / 泰坦 / 龙牙 / 死亡之刃 / 迅捷弩
        if (_af.lifesteal && dmg > 0) a.currentHp = Math.min(a.maxHp || 1, a.currentHp + Math.max(1, Math.round(dmg * 0.25)));
        if (_af.guinsoo && t.currentHp > 0) t.currentHp -= 3;
        if (_tf.thorns && dmg > 0) a.currentHp -= 2;
        if (_tf.titans && t.currentHp > 0 && (t._sTitan || 0) < 8) { t._sTitan = (t._sTitan || 0) + 1; t.attack += 1; t.armor = (t.armor || 0) + 1; }
        if (_tf.dragonheal && t.currentHp > 0) t.currentHp = Math.min(t.maxHp || 1, t.currentHp + 1);
        if (_af.deathblade && t.currentHp <= 0 && (a._sDb || 0) < 3) { a._sDb = (a._sDb || 0) + 1; a.attack += 2; }
        if (_af.rapid) a._gbAtkInterval = Math.max(500, Math.round((a._gbAtkInterval || GB_BASE_ATK_MS) * 0.95));
        // 防反(赛伊德火弩/克莱尔反刺等卡牌被动):保留
        if (t.currentHp > 0 && (t.counterAttack || 0) > 0) {
            const cd = Math.max(0, (t.counterAttack || 0) - Math.max(0, (a.armor || 0) - (t.armorPen || 0)));
            a.currentHp -= cd;
        }
    }

    // 逐拍推演一场 AI 对 AI 的战斗:真实单位、真实属性、真实走位与普攻节奏
    function gbSimBattle(armyA, armyB, hexA, hexB) {
        const A = gbSimMakeUnits(armyA, 'red');
        const B = gbSimMakeUnits(armyB, 'blue');
        if (!A.length && !B.length) return { winner: 'draw', survA: 0, survB: 0, ticks: 0 };
        gbSimApplyTraits(A, 'red', hexA);
        gbSimApplyTraits(B, 'blue', hexB);
        // 海克斯属性:双方各自的强化都要算进来
        const dA = gbHexDeltaFrom(hexA), dB = gbHexDeltaFrom(hexB);
        A.forEach(u => { try { gbApplyHexStats(u, dA); } catch (e) {} });
        B.forEach(u => { try { gbApplyHexStats(u, dB); } catch (e) {} });
        const spdA = gbHexSpeedFrom(hexA), spdB = gbHexSpeedFrom(hexB);
        A.forEach(u => { try { gbApplyItemStats(u); } catch (e) {} });
        B.forEach(u => { try { gbApplyItemStats(u); } catch (e) {} });
        const all = A.concat(B);
        all.forEach(u => {
            u._sAtkAt = 0;
            u._sMoveAcc = 0;
            u._sHex = u.team === 'red' ? (hexA || []) : (hexB || []);
            u._sAll = all;
        });
        // 庇护所:开局给血量最低的单位 +4
        const shelterOf = (list, hexes) => {
            if ((hexes || []).indexOf('shelter') < 0 || !list.length) return;
            let low = list[0];
            list.forEach(u => { if (u.currentHp < low.currentHp) low = u; });
            low.maxHp = (low.maxHp || 1) + 4;
            low.currentHp = (low.currentHp || 0) + 4;
        };
        shelterOf(A, hexA);
        shelterOf(B, hexB);
        const cheb = (x, y) => Math.max(Math.abs(x.row - y.row), Math.abs(x.col - y.col));
        const alive = arr => arr.filter(u => u.currentHp > 0);
        const occupied = (r, c) => all.some(x => x.currentHp > 0 && x.row === r && x.col === c);
        let now = 0, ticks = 0;
        const maxTicks = 420;
        for (let tick = 0; tick < maxTicks; tick++) {
            now += GB_SIM_TICK_MS;
            ticks = tick + 1;
            for (const u of all) {
                if (u.currentHp <= 0) continue;
                const foes = alive(u.team === 'red' ? B : A);
                if (!foes.length) break;
                let tgt = null, best = Infinity;
                for (const e of foes) {
                    const d = cheb(u, e);
                    if (d < best) { best = d; tgt = e; }
                }
                if (!tgt) continue;
                if (best <= (u.attackRange || 1)) {
                    if (now >= (u._sAtkAt || 0)) {
                        gbSimHit(u, tgt);
                        u._sAtkAt = now + (u._gbAtkInterval || GB_BASE_ATK_MS);
                    }
                } else {
                    // 走位:与 gbStepMove 完全一样的移速/累积/最多 4 格
                    const cps = (u.moveRange || 0) * GB_SPEED_PER_MOVE * (u.team === 'red' ? spdA : spdB);
                    u._sMoveAcc = (u._sMoveAcc || 0) + cps * (GB_SIM_TICK_MS / 1000);
                    let steps = Math.floor(u._sMoveAcc);
                    if (steps <= 0) continue;
                    u._sMoveAcc -= steps;
                    steps = Math.min(4, steps);
                    let bestCell = null, bestD = best;
                    for (let dr = -steps; dr <= steps; dr++) {
                        for (let dc = -steps; dc <= steps; dc++) {
                            if (!dr && !dc) continue;
                            if (Math.max(Math.abs(dr), Math.abs(dc)) > steps) continue;
                            const r = u.row + dr, c = u.col + dc;
                            if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) continue;
                            if (occupied(r, c)) continue;
                            const d = cheb({ row: r, col: c }, tgt);
                            if (d < bestD) { bestD = d; bestCell = { r: r, c: c }; }
                        }
                    }
                    if (bestCell) { u.row = bestCell.r; u.col = bestCell.c; }
                }
            }
            if (!alive(A).length || !alive(B).length) break;
        }
        const sa = alive(A), sb = alive(B);
        const survA = sa.length, survB = sb.length;
        let winner = 'draw';
        if (survA && !survB) winner = 'A';
        else if (survB && !survA) winner = 'B';
        else if (survA && survB) {
            const hpA = sa.reduce((n, u) => n + Math.max(0, u.currentHp), 0);
            const hpB = sb.reduce((n, u) => n + Math.max(0, u.currentHp), 0);
            winner = hpA === hpB ? 'draw' : (hpA > hpB ? 'A' : 'B');
        }
        return { winner, survA, survB, ticks };
    }

    // 其它 AI 对局:真打,赢家存活兵数就是伤害
    function gbResolveAiPairs() {
        if (!gbIs8p()) return [];
        const log = [];
        (GB.aiPairs || []).forEach(pair => {
            const a = pair[0], b = pair[1];
            if (!a || !b || !a.alive || !b.alive) return;
            const r = gbSimBattle(a.army || [], b.army || [], gbPlayerHexes(a), gbPlayerHexes(b));
            let win = null, lose = null, dmg = 0;
            if (r.winner === 'A') { win = a; lose = b; dmg = r.survA; }
            else if (r.winner === 'B') { win = b; lose = a; dmg = r.survB; }
            else return;   // 平局:都不掉血
            lose.hp = Math.max(0, lose.hp - dmg);
            const out = lose.hp <= 0;
            if (out) lose.alive = false;
            log.push({ text: win.name + ' 击败 ' + lose.name + ' (-' + dmg + (out ? ' 淘汰' : '') + ')', out: out ? lose.name : null });
        });
        return log;
    }

    // 面板上的 8 人对局表
    function gbBuildPlayersUI() {
        const panel = $('gbPanel');
        if (!panel || document.getElementById('gbPlayers')) return;
        const box = document.createElement('div');
        box.id = 'gbPlayers';
        box.className = 'gb-players hidden';
        const traits = $('gbTraits');
        if (traits && traits.parentNode === panel) panel.insertBefore(box, traits.nextSibling);
        else panel.appendChild(box);
    }

    function gbRenderPlayers() {
        const box = document.getElementById('gbPlayers');
        if (!box) return;
        if (!gbIs8p()) { box.classList.add('hidden'); return; }
        box.classList.remove('hidden');
        box.innerHTML = '';
        const alive = gbAlivePlayers();
        const head = document.createElement('div');
        head.className = 'gb-players-head';
        head.textContent = '军争 ' + alive + '/8 存活';
        box.appendChild(head);
        const wrap = document.createElement('div');
        wrap.className = 'gb-players-list';
        (GB.players || []).forEach(p => {
            const d = document.createElement('div');
            d.className = 'gb-player-row' + (p.human ? ' me' : '') + (p.alive ? '' : ' out') +
                (GB.opponent === p.id ? ' vs' : '');
            const nm = document.createElement('span');
            nm.className = 'gb-player-name';
            nm.textContent = p.name;
            const bar = document.createElement('span');
            bar.className = 'gb-player-bar';
            const fill = document.createElement('i');
            fill.style.width = Math.max(0, Math.min(100, (p.hp / (p.maxHp || 100)) * 100)) + '%';
            if (p.human) fill.style.background = '#2ecc71';
            bar.appendChild(fill);
            const hp = document.createElement('span');
            hp.className = 'gb-player-hp';
            hp.textContent = p.alive ? Math.max(0, p.hp) : '淘汰';
            if (p.alive) {
                const hs = (gbPlayerHexes(p) || []).map(id => (gbHexDef(id) || {}).name).filter(Boolean);
                d.title = p.name + ' · 部队 ' + ((p.army && p.army.length) || 0) + ' 人' +
                    ' · 金币 ' + Math.floor(p.gold || 0) +
                    (hs.length ? ' · 海克斯:' + hs.join('、') : '');
            }
            const hx = document.createElement('span');
            hx.className = 'gb-player-hex';
            (gbPlayerHexes(p) || []).forEach(id => {
                const def = gbHexDef(id);
                if (!def) return;
                const dot = document.createElement('i');
                dot.className = 'tier-' + def.tier;
                dot.title = def.name;
                hx.appendChild(dot);
            });
            if (!p.human && p.alive) {
                d.classList.add('gb-clickable');
                nm.classList.add('gb-clickable');
                d.title = (d.title || p.name) + ' · 点击查看他的棋盘';
                d.addEventListener('click', () => gbOpenEnemyBoard(p.id));
            }
            d.appendChild(nm); d.appendChild(hx); d.appendChild(bar); d.appendChild(hp);
            wrap.appendChild(d);
        });
        box.appendChild(wrap);
    }

    // ---------- 对手棋盘预览:布阵阶段点敌人名称查看 ----------
    function gbEnemyPreviewInfo(playerId) {
        if (gbIs8p()) {
            const p = playerId ? gbPlayerById(playerId) : (GB.opponent ? gbPlayerById(GB.opponent) : null);
            if (!p || !p.alive) return null;
            return {
                pid: p.id,
                name: p.name,
                army: Array.isArray(p.army) ? p.army : [],
                hp: p.hp, maxHp: p.maxHp || 100,
                hexes: (gbPlayerHexes(p) || []).map(id => (gbHexDef(id) || {}).name).filter(Boolean)
            };
        }
        return {
            pid: null,
            name: (GB.aiHeroCard && GB.aiHeroCard.name) ? GB.aiHeroCard.name : '对手',
            army: Array.isArray(GB.aiArmy) ? GB.aiArmy : [],
            hp: GB.aiHp, maxHp: 50,
            hexes: []
        };
    }
    function gbEnemyArtBg(card) {
        const art = (card && card.artwork) || '';
        return art ? 'url("images/' + art + '.png"), url("tubiao/' + art + '.png")' : '';
    }
    function gbRenderEnemyBoard(info) {
        const board = document.getElementById('gbEnemyBoard');
        if (!board || !info) return;
        board.innerHTML = '';
        const lineupCount = Math.min(MAX_BOARD, 3 + (GB.round || 1));
        let lineup = [];
        try { lineup = gbAiBestLineup(info.army, lineupCount) || []; } catch (e) { lineup = info.army.slice(0, lineupCount); }
        const bench = info.army.filter(a => lineup.indexOf(a) < 0);
        const cells = [];
        for (let r = 0; r < SIZE; r++) {
            for (let cc = 0; cc < SIZE; cc++) {
                const d = document.createElement('div');
                d.className = 'gb-enemy-cell' + (((r + cc) % 2) ? ' light' : '') + (r <= ZONE.blue[1] ? ' blue-zone' : (r >= ZONE.red[0] ? ' red-zone' : ''));
                cells.push(d);
                board.appendChild(d);
            }
        }
        // 上场单位摆在前三排,每排最多 8 个,居中
        lineup.forEach((a, i) => {
            const row = Math.floor(i / 8);
            const inRow = Math.min(8, lineup.length - row * 8);
            const startCol = Math.max(0, Math.round((SIZE - inRow) / 2));
            const col = startCol + (i % 8);
            if (row > 2 || col >= SIZE) return;
            const cell = cells[row * SIZE + col];
            if (!cell) return;
            const card = gbAiCardById(a.cardId);
            const u = document.createElement('div');
            u.className = 'gb-enemy-unit';
            // 用 art-xxx + card-artwork 复用现成图标样式:图片/纯色/文字图标都能正确显示
            const artCls = 'card-artwork art-' + ((card && card.artwork) || '');
            const inner = document.createElement('div');
            inner.className = artCls;
            u.appendChild(inner);
            const star = a.star || 1;
            u.title = (card ? card.name : a.cardId) + ' ★' + star + ((a.items && a.items.length) ? ' · 装备 ' + a.items.length + ' 件' : '');
            if (star > 1) {
                const s = document.createElement('i');
                s.className = 'gb-eu-star';
                s.textContent = '★'.repeat(star);
                u.appendChild(s);
            }
            cell.appendChild(u);
        });
        const benchBox = document.getElementById('gbEnemyBench');
        if (!benchBox) return;
        benchBox.innerHTML = '';
        if (!bench.length) {
            benchBox.innerHTML = '<span class="gb-enemy-empty">上阵台没有其他单位</span>';
            return;
        }
        bench.forEach(a => {
            const card = gbAiCardById(a.cardId);
            const d = document.createElement('div');
            d.className = 'gb-enemy-bench-card';
            const inner2 = document.createElement('div');
            inner2.className = 'card-artwork art-' + ((card && card.artwork) || '');
            d.appendChild(inner2);
            const star = a.star || 1;
            d.title = (card ? card.name : a.cardId) + ' ★' + star + ((a.items && a.items.length) ? ' · 装备 ' + a.items.length + ' 件' : '');
            const st = document.createElement('i');
            st.className = 'gb-eb-star';
            st.textContent = '★'.repeat(star);
            d.appendChild(st);
            if (a.items && a.items.length) {
                const it = document.createElement('i');
                it.className = 'gb-eb-item';
                it.textContent = a.items.length;
                d.appendChild(it);
            }
            benchBox.appendChild(d);
        });
    }
    function gbOpenEnemyBoard(playerId) {
        const modal = document.getElementById('gbEnemyModal');
        if (!modal) return;
        if (GB.phase !== 'prep') { toast('只能在布阵阶段查看对手棋盘'); return; }
        const info = gbEnemyPreviewInfo(playerId);
        if (!info) { toast('当前没有可查看的对手'); return; }
        const title = document.getElementById('gbEnemyTitle');
        if (title) title.textContent = '对手:' + info.name;
        const sub = document.getElementById('gbEnemySub');
        if (sub) {
            sub.textContent = '生命 ' + Math.max(0, Math.round(info.hp)) + '/' + (info.maxHp || 100) +
                ' · 部队 ' + info.army.length + ' 人' +
                (info.hexes && info.hexes.length ? ' · 海克斯:' + info.hexes.join('、') : '') +
                ' · 场上 ' + Math.min(MAX_BOARD, 3 + (GB.round || 1)) + ' 人上阵';
        }
        gbRenderEnemyBoard(info);
        modal.classList.remove('hidden');
    }
    function gbCloseEnemyBoard() {
        const modal = document.getElementById('gbEnemyModal');
        if (modal) modal.classList.add('hidden');
    }
    try {
        const closeBtn = document.getElementById('gbEnemyClose');
        if (closeBtn) closeBtn.addEventListener('click', gbCloseEnemyBoard);
        const enemyModal = document.getElementById('gbEnemyModal');
        if (enemyModal) enemyModal.addEventListener('click', (e) => { if (e.target === enemyModal) gbCloseEnemyBoard(); });
        const aiHpEl = document.getElementById('gbAiHp');
        if (aiHpEl) {
            aiHpEl.classList.add('gb-clickable');
            aiHpEl.title = '点击查看对手棋盘(仅布阵阶段)';
            aiHpEl.addEventListener('click', () => gbOpenEnemyBoard(null));
        }
    } catch (e) {}

    // ================= 海克斯强化 =================
    // 每局第 2 / 5 / 9 回合各一次三选一(白银/黄金/棱彩)
    const GB_HEXES = [
        // 白银
        { id: 'thrift', tier: 'silver', name: '精打细算', desc: '每回合开始 +2 金币' },
        { id: 'winstreak', tier: 'silver', name: '连胜奖金', desc: '战斗结束时存活单位≥3,额外 +2 金币' },
        { id: 'firepower', tier: 'silver', name: '火力校准', desc: '全队攻击 +1' },
        { id: 'ironwall', tier: 'silver', name: '铁壁', desc: '全队生命上限 +2' },
        { id: 'boots', tier: 'silver', name: '疾行靴', desc: '全队移动速度 +25%' },
        { id: 'cdcore', tier: 'silver', name: '冷却核心', desc: '全队技能冷却 -1.5 秒' },
        { id: 'amplify', tier: 'silver', name: '术式扩散', desc: '所有范围技能半径 +1 格' },
        { id: 'interest', tier: 'silver', name: '复利', desc: '除基础利息外,每回合额外再获得持有金币的 10%(最多 +5)' },
        { id: 'startitems', tier: 'silver', name: '开局装备', desc: '开局多送 1 件基础装备(共 3 件)' },
        { id: 'itembar', tier: 'silver', name: '装备栏', desc: '每个棋子的装备栏 3 → 4 格' },
        { id: 'tycoon', tier: 'silver', name: '淘金热', desc: '卖出单位额外返还 1 金币' },
        { id: 'whetstone', tier: 'silver', name: '磨刀石', desc: '每回合开始随机一个上阵单位攻击 +1(整局累计)' },
        { id: 'nightwatch', tier: 'silver', name: '守夜人', desc: '战斗开始后 10 秒内,全队受到的伤害 -20%' },
        { id: 'starterpack', tier: 'silver', name: '开局礼包', desc: '开局额外送 1 件随机合成装备' },
        { id: 'composed', tier: 'silver', name: '沉着', desc: '上阵台空位 ≥3 个时,全队移动速度 +15%' },
        // 黄金
        { id: 'triple', tier: 'gold', name: '三连宝箱', desc: '每次合成 2 星额外 +3 金币' },
        { id: 'clone', tier: 'gold', name: '复制体', desc: '每回合开始随机复制一个 1 星单位到上阵台' },
        { id: 'vampire', tier: 'gold', name: '吸血獠牙', desc: '全队造成伤害的 15% 转为治疗' },
        { id: 'explosive', tier: 'gold', name: '爆裂弹头', desc: '普攻附带 1 格溅射,造成 30% 伤害' },
        { id: 'traitrush', tier: 'gold', name: '羁绊狂潮', desc: '当前最强羁绊档位视为 +1' },
        { id: 'summonspeed', tier: 'gold', name: '召唤加速', desc: '召唤间隔 6 秒 → 4.5 秒' },
        { id: 'pierce', tier: 'gold', name: '破甲弹', desc: '全队 +2 穿甲' },
        { id: 'shelter', tier: 'gold', name: '庇护所', desc: '每回合开始给血量最低的单位 +4 生命' },
        { id: 'carouseldouble', tier: 'gold', name: '双倍选秀', desc: '每次选秀多拿 1 件装备' },
        { id: 'executioner', tier: 'gold', name: '处刑者', desc: '对生命低于 30% 的敌人造成的伤害 +25%' },
        { id: 'laststand', tier: 'gold', name: '死战不退', desc: '每个单位每场战斗首次致命伤害后以 1 点生命存活' },
        { id: 'armory', tier: 'gold', name: '装备工坊', desc: '每回合开始随机给一个上阵单位装 1 件基础装备' },
        // 棱彩
        { id: 'undeadlegion', tier: 'prism', name: '亡灵军团', desc: '所有召唤物 +3 攻击 / +3 生命' },
        { id: 'timelord', tier: 'prism', name: '时间领主', desc: '全队技能冷却 -4 秒(不低于 2 秒)' },
        { id: 'money', tier: 'prism', name: '金钱就是力量', desc: '每 10 金币给全队 +1 攻击,上限 +6' },
        { id: 'chosen', tier: 'prism', name: '天选之人', desc: '立刻把一个随机 3 星单位放到上阵台' },
        { id: 'finalburst', tier: 'prism', name: '终极爆发', desc: '每回合战斗第 15 秒,全屏 8 点伤害' },
        { id: 'twinbond', tier: 'prism', name: '双生羁绊', desc: '所有羁绊成员计数 +2' },
        { id: 'deathecho', tier: 'prism', name: '死亡回响', desc: '我方单位死亡时,周围 1 格造成 4 点伤害' },
        { id: 'colossus', tier: 'prism', name: '巨像', desc: '全队生命 ×1.5,移动速度 -20%' },
        { id: 'soulsong', tier: 'prism', name: '魂之挽歌', desc: '己方单位阵亡时,全队攻击 +1(整局累计)' },
        { id: 'twinclone', tier: 'prism', name: '复制体大军', desc: '每回合开始复制一个已有的 2 星单位到上阵台' },
        { id: 'timesplit', tier: 'prism', name: '时空裂隙', desc: '战斗中每 12 秒,全队技能冷却各 -3 秒' },
        { id: 'starsmith', tier: 'prism', name: '铸星者', desc: '合成 3 星单位时,额外获得 1 件随机合成装备' },
        { id: 'domain', tier: 'prism', name: '绝对领域', desc: '战斗开始后 8 秒内,敌方全体移动速度 -30%' }
    ];
    const GB_HEX_TIER_NAME = { silver: '白银', gold: '黄金', prism: '棱彩' };
    // 全产产官方式回合点:2-1 / 3-2 / 4-2(本作每回合推进一格,映射到第 2/5/9 回合)
    const GB_HEX_TIER_ROUND = { silver: 2, gold: 5, prism: 9 };
    const GB_HEX_SLOT = { 2: '2-1', 5: '3-2', 9: '4-2' };

    function gbHasHex(id) { return (GB.hexes || []).indexOf(id) >= 0; }
    function gbHexDef(id) { return GB_HEXES.find(h => h.id === id); }
    function gbMaxBench() { return MAX_BENCH; }

    // 把海克斯带来的全局数值同步到 gameState/GB(冷却、移速)
    function gbRefreshHexState() {
        let cut = 0;
        if (gbHasHex('cdcore')) cut += 1500;
        if (gbHasHex('timelord')) cut += 4000;
        gameState._gbHexCdCutMs = cut;
        gameState._gbHexCdFloorMs = gbHasHex('timelord') ? 2000 : 1500;
        let spd = 1;
        if (gbHasHex('boots')) spd *= 1.25;
        if (gbHasHex('colossus')) spd *= 0.8;
        GB.hexSpeedMul = spd;
    }

    // 任意一组海克斯的属性增量(玩家 / 每个 AI 都用同一套)
    function gbHexDeltaFrom(list) {
        const has = id => (list || []).indexOf(id) >= 0;
        let atk = 0, hp = 0, pen = 0, hpMul = 1;
        if (has('firepower')) atk += 1;
        if (has('ironwall')) hp += 2;
        if (has('pierce')) pen += 2;
        if (has('colossus')) hpMul *= 1.5;
        return { atk: atk, hp: hp, pen: pen, hpMul: hpMul };
    }
    function gbHexSpeedFrom(list) {
        const has = id => (list || []).indexOf(id) >= 0;
        let spd = 1;
        if (has('boots')) spd *= 1.25;
        if (has('colossus')) spd *= 0.8;
        return spd;
    }
    function gbPlayerHexes(p) { return (p && Array.isArray(p.hexes)) ? p.hexes : []; }
    function gbHexHasFor(team, id) {
        if (team === 'red') return gbHasHex(id);
        const opp = gbIs8p() ? gbPlayerById(GB.opponent) : null;
        return gbPlayerHexes(opp).indexOf(id) >= 0;
    }

    // 属性类海克斯:攻击/生命/穿甲的增量
    function gbHexStatDelta() {
        let atk = 0, hp = 0, pen = 0, hpMul = 1;
        if (gbHasHex('firepower')) atk += 1;
        if (gbHasHex('ironwall')) hp += 2;
        if (gbHasHex('pierce')) pen += 2;
        if (gbHasHex('colossus')) hpMul *= 1.5;
        if (gbHasHex('money')) atk += Math.min(6, Math.floor((GB.gold || 0) / 10));
        return { atk: atk, hp: hp, pen: pen, hpMul: hpMul };
    }

    function gbApplyHexStats(u, d) {
        if (!u || u._gbHero) return;
        d = d || gbHexStatDelta();
        if (!u._hexBase) u._hexBase = { atk: u.attack || 0, hp: u.maxHp || 1, pen: u.armorPen || 0 };
        const b = u._hexBase;
        // 战吼加成不在 _hexBase 里,重算面板时要单独补上,否则一开战就掉属性
        const _bc = (u._gbKey && GB.bcMap && GB.bcMap[u._gbKey]) ? GB.bcMap[u._gbKey] : null;
        const _bcA = (_bc && _bc.atk) || 0, _bcH = (_bc && _bc.hp) || 0;
        const _whet = (u._gbKey && GB.whet && GB.whet[u._gbKey]) ? GB.whet[u._gbKey] : 0;
        const newAtk = Math.round((b.atk + d.atk + _bcA + _whet) * 10) / 10;
        const newMax = Math.max(1, Math.round(b.hp * d.hpMul + d.hp) + _bcH);
        const newPen = (b.pen || 0) + d.pen;
        if (u.attack !== newAtk) u.attack = newAtk;
        if (u.maxHp !== newMax) {
            const diff = newMax - (u.maxHp || 1);
            u.maxHp = newMax;
            if (diff > 0) u.currentHp = Math.min(newMax, (u.currentHp || 1) + diff);
            else u.currentHp = Math.min(newMax, u.currentHp || 1);
        }
        u.armorPen = newPen;
    }

    function gbHexStatDeltaFor(team) {
        if (!team || team === 'red') return gbHexStatDelta();
        const opp = gbIs8p() ? gbPlayerById(GB.opponent) : null;
        return gbHexDeltaFrom(gbPlayerHexes(opp));
    }

    function gbApplyHexStatsAll(team) {
        const t = team || 'red';
        const d = gbHexStatDeltaFor(t);
        gameState.units.forEach(u => {
            if (!u || u._gbHero || u.team !== t || u._removing) return;
            try { gbApplyHexStats(u, d); } catch (e) {}
        });
    }

    // 亡灵军团:召唤物同步加属性(每只只加一次)
    function gbHexBuffSummons(team) {
        if (!gbHasHex('undeadlegion')) return;
        gameState.units.forEach(u => {
            if (!u || u._gbHero || u.team !== team || u._removing || u.currentHp <= 0) return;
            if (u._hexSummonBuffed) return;
            const isSummon = u.skeleton || u.skullSoldier || u.nightBat || u.specSoldier ||
                u.balloonOwner || u.summonerId || u.guard || u.princeGuard;
            if (!isSummon) return;
            u._hexSummonBuffed = true;
            u.attack = Math.round(((u.attack || 0) + 3) * 10) / 10;
            u.maxHp = (u.maxHp || 1) + 3;
            u.currentHp = (u.currentHp || 0) + 3;
        });
    }

    // 死亡回响:我方单位阵亡时周围 1 格 4 点伤害
    function gbHexDeathEcho(u) {
        if (!u || u._hexEchoed) return;
        u._hexEchoed = true;
        gameState.units.forEach(e => {
            if (!e || e === u || e.team === u.team || e._gbHero || e.ghost || e._removing || e.currentHp <= 0) return;
            if (Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col)) > 1) return;
            e.currentHp -= 4;
            try { updateUnitHp(e); } catch (err) {}
            try { showCritText(e.row, e.col, '回响'); } catch (err) {}
            if (e.currentHp <= 0) { try { removeUnit(e); } catch (err) {} }
        });
    }

    // 吸血:任何伤害事件里按 15% 回血
    function gbHexOnDamage(target, dmg, attacker) {
        if (!gameState.gbMode || !attacker || !target) return;
        if (!attacker.team) return;
        if (attacker._gbHero || attacker._removing || attacker.currentHp <= 0) return;
        // 吸血獠牙
        if (gbHexHasFor(attacker.team, 'vampire') && dmg > 0) {
            const heal = Math.max(1, Math.round(dmg * 0.15));
            attacker.currentHp = Math.min(attacker.maxHp || 1, (attacker.currentHp || 0) + heal);
            try { updateUnitHp(attacker); } catch (e) {}
        }
        // 爆裂弹头:本次普攻命中的目标周围 1 格溅射
        const sp = gameState._gbSplash;
        if (gbHexHasFor(attacker.team, 'explosive') && sp && !sp.done && sp.unit === attacker && Date.now() <= sp.until) {
            sp.done = true;
            const splash = Math.max(1, Math.round((attacker.attack || 1) * 0.3));
            gameState.units.forEach(e => {
                if (!e || e === target || e.team === attacker.team || e.ghost || e._removing || e.currentHp <= 0) return;
                if (Math.max(Math.abs(e.row - target.row), Math.abs(e.col - target.col)) > 1) return;
                e.currentHp -= splash;
                try { updateUnitHp(e); } catch (err) {}
                if (e.currentHp <= 0) { try { removeUnit(e); } catch (err) {} }
            });
        }
    }

    // 挂到已有的伤害/死亡事件上(只挂一次)
    (function gbHookHexEvents() {
        if (typeof window.chainEcho === 'function' && !window.chainEcho._gbHexHooked) {
            const orig = window.chainEcho;
            const wrapped = function (target, dmg, attacker) {
                try { gbHexOnDamage(target, dmg, attacker); } catch (e) {}
                return orig.apply(this, arguments);
            };
            wrapped._gbHexHooked = true;
            window.chainEcho = wrapped;
        }
        if (typeof window.removeUnit === 'function' && !window.removeUnit._gbHexHooked) {
            const origR = window.removeUnit;
            const wrappedR = function (u) {
                try {
                    if (gameState.gbMode && u && u.team === 'red' && !u._gbHero && gbHasHex('deathecho')) gbHexDeathEcho(u);
                } catch (e) {}
                return origR.apply(this, arguments);
            };
            wrappedR._gbHexHooked = true;
            window.removeUnit = wrappedR;
        }
    })();

    // 每回合开始给血量最低的友军 +4(庇护所)
    function gbHexShelter(team) {
        const t = team || 'red';
        if (!gbHexHasFor(t, 'shelter')) return;
        const list = gbMinions(t);
        if (!list.length) return;
        let low = list[0];
        list.forEach(u => { if ((u.currentHp || 0) < (low.currentHp || 0)) low = u; });
        low.maxHp = (low.maxHp || 1) + 4;
        low.currentHp = (low.currentHp || 0) + 4;
        try { updateUnitHp(low); } catch (e) {}
    }

    // 复制体:随机复制一个 1 星到上阵台
    function gbHexClone() {
        if (!gbHasHex('clone')) return;
        const ones = gbBenchEntries().filter(e => e.star === 1 && !GB.used[e.key]);
        if (!ones.length) return;
        const pick = ones[Math.floor(Math.random() * ones.length)];
        if (gbBenchEntries().filter(e => !GB.used[e.key]).length >= gbMaxBench()) return;
        gbAddCopies(pick.id, 1);
        toast('复制体:复制了 ' + pick.card.name);
    }

    // 天选之人:直接塞一个随机 3 星
    function gbHexGrantChosen() {
        const pool = gbPoolCards().filter(c => !c.spell && !c.heroUnit);
        if (!pool.length) return;
        const card = pool[Math.floor(Math.random() * pool.length)];
        const c = GB.copies[card.id] || (GB.copies[card.id] = { 1: 0, 2: 0, 3: 0 });
        c[3] += 1;
        toast('天选之人:' + card.name + ' 3 星已入上阵台');
    }

    // ---- 控制时长 / 杨戬韧性 / 精英冰人(全产产) ----
    // 韧性越高,受控时长越短(满条只吃 35%);法天象地期间霸体,完全免疫
    function gbCcMs(u, base) {
        let ms = Math.max(150, base | 0);
        if (!u) return ms;
        if (u.yangjian) {
            if (u._yjTransformed && (u._gbYjUntil || 0) > Date.now()) return 0;
            const max = u._yjResMax || 8;
            const frac = Math.min(1, Math.max(0, (u._yjResilience || 0) / max));
            ms = Math.round(ms * (1 - 0.65 * frac));
        }
        return Math.max(120, ms);
    }

    function gbIceThaw(u) {
        if (!u) return;
        u._gbIceChill = null;
        if (u.frozen) {
            u.frozen = false;
            try { updateFrozenVisual(u); } catch (e) {}
        }
    }

    function gbIceFreezeIn(f) {
        gameState.units.forEach(u => {
            if (!u || u.team === f.team || u._removing || u.ghost || u.currentHp <= 0) return;
            if (Math.max(Math.abs(u.row - f.row), Math.abs(u.col - f.col)) > 2) return;
            if (isImmuneToFreeze(u)) return;   // 霸体(无双马斑/须佐/法天象地)
            if (u._gbItemFlags && u._gbItemFlags.ccimmune && !u._ccImmuneUsed) {
                u._ccImmuneUsed = true;
                try { showHeroDeployText(u, '免疫控制', '#16a085', 900); } catch (e) {}
                return;
            }
            u._gbIceChill = f.owner;
            if (!u.frozen) {
                u.frozen = true;
                u._gbFrozenUntil = 0;          // 由冰场接管,不再按秒数解冻
                try { updateFrozenVisual(u); } catch (e) {}
                try { buffSnowflakes(f.team); } catch (e) {}
                try { notifyWinterSquash(u); } catch (e) {}
            }
        });
    }

    // 精英冰人开技能:冰场 4 秒,跟着人走
    function gbEliteIceCast(u) {
        if (!u) return false;
        const now = Date.now();
        u._iceSkillActive = true;
        u._gbIceCdUntil = 0;
        u._gbIceUntil = now + 4000;
        gameState.iceFields = (gameState.iceFields || []).filter(f => f.owner !== u.id);
        gameState.iceFields.push({ row: u.row, col: u.col, team: u.team, owner: u.id, until: u._gbIceUntil });
        try { renderIceFields(); } catch (e) {}
        try { showHeroDeployText(u, '冰场', '#5dade2', 900); } catch (e) {}
        gbIceFreezeIn(gameState.iceFields[gameState.iceFields.length - 1]);
        return true;
    }

    // 每拍:冰场跟随、冻住场内敌人、出圈/到点立即解冻
    function gbEliteIceTick() {
        const now = Date.now();
        if (!gameState.iceFields) gameState.iceFields = [];
        // 到期撤场
        gameState.units.forEach(u => {
            if (!u || !u._gbIceUntil) return;
            if (now < u._gbIceUntil) return;
            u._gbIceUntil = 0;
            u._iceSkillActive = false;
            u._gbIceCdUntil = now + 10000;   // 冰场结束后进入 10 秒冷却
            gameState.iceFields = (gameState.iceFields || []).filter(f => f.owner !== u.id);
            try { renderIceFields(); } catch (e) {}
        });
        // 跟随 + 场内冰冻
        gameState.iceFields.forEach(f => {
            const owner = gameState.units.find(u => u.id === f.owner);
            if (!owner || owner._removing || owner.currentHp <= 0) { f.dead = true; return; }
            if (f.row !== owner.row || f.col !== owner.col) {
                f.row = owner.row; f.col = owner.col;
                try { renderIceFields(); } catch (e) {}
            }
            gbIceFreezeIn(f);
        });
        gameState.iceFields = gameState.iceFields.filter(f => !f.dead);
        // 离开冰场 → 立即解冻
        gameState.units.forEach(u => {
            if (!u || !u._gbIceChill) return;
            const f = (gameState.iceFields || []).find(x => x.owner === u._gbIceChill);
            if (!f) { gbIceThaw(u); return; }
            if (Math.max(Math.abs(u.row - f.row), Math.abs(u.col - f.col)) > 2) gbIceThaw(u);
        });
    }

    // 普通模式靠 endTurn 递减/重置的状态,全产产里改成按秒到期(每拍检查一次)
    function gbTurnStateTick() {
        const now = Date.now();
        gameState.units.forEach(u => {
            if (!u || u._removing) return;
            // 齐柏林:炸建筑后的失效 5 秒
            if ((u._disabledTurns || 0) > 0 && u._gbDisabledUntil && now >= u._gbDisabledUntil) {
                u._disabledTurns = 0;
                u._gbDisabledUntil = 0;
                try { showHeroDeployText(u, '恢复运作', '#7f8c8d', 800); } catch (e) {}
            }
            // 吕布:附魔 9 秒
            if (u._enchant && u._gbEnchantUntil && now >= u._gbEnchantUntil) {
                u._enchant = false;
                u._enchantTurns = 0;
                u._gbEnchantUntil = 0;
            }
            // 吕布:贪狼护盾 2 秒后一半转血
            if ((u._lvbuShield || 0) > 0 && u._gbLvbuShieldAt && now >= u._gbLvbuShieldAt) {
                u._gbLvbuShieldAt = 0;
                const heal = Math.floor(u._lvbuShield * 0.5);
                if (heal > 0) {
                    u.currentHp = Math.min(u.maxHp || (u.currentHp + heal), u.currentHp + heal);
                    try { updateUnitHp(u); } catch (e) {}
                    try { showHeroDeployText(u, '贪狼回血 +' + heal, '#2ecc71', 900); } catch (e) {}
                }
                u._lvbuShield = 0;
                try {
                    const lsel = document.querySelector('.unit[data-unit-id="' + u.id + '"]');
                    if (lsel) lsel.classList.remove('guard-shield');
                } catch (e) {}
            }
            // 尚博勒:视野减速 5 秒(移速 -2,到点恢复)
            if (u._slowMove) {
                if (!u._gbSlowBase) {
                    u._gbSlowBase = u.moveRange || 1;
                    u.moveRange = Math.max(1, u._gbSlowBase - 2);
                }
                if (now >= (u._gbSlowUntil || 0)) {
                    u._slowMove = 0;
                    u.moveRange = u._gbSlowBase || u.moveRange;
                    u._gbSlowBase = 0;
                    u._gbSlowUntil = 0;
                    try {
                        const ssel = document.querySelector('.unit[data-unit-id="' + u.id + '"]');
                        if (ssel) ssel.classList.remove('slowed');
                    } catch (e) {}
                }
            }
            // 海月:印记 8 秒
            if ((u._haiyueMarkTurns || 0) > 0 && u._gbHaiyueMarkUntil && now >= u._gbHaiyueMarkUntil) {
                u._gbHaiyueMarkUntil = 0;
                try { haiyueClearMark(u); } catch (e) { u._haiyueMarkTurns = 0; }
            }
            // 尚博勒:视野 / 传送按 8 秒窗口重置(替代每回合一次)
            if (u.shangbole) {
                if (u._spyEyeUsedThisTurn && now >= (u._gbSpyEyeAt || 0)) u._spyEyeUsedThisTurn = false;
                if (u._teleportUsedThisTurn && now >= (u._gbTeleportAt || 0)) u._teleportUsedThisTurn = false;
            }
            // 齐柏林:空袭每轮 3 次,用满立刻重新装填
            if (u.zeppelin) {
                if ((u._zepS1Count || 0) >= 3) u._zepS1Count = 0;
                u._zepS2Used = false;
                u._zepS3Used = false;
            }
            // 德穆兰:全产产里移除额外攻击
            if (u.tankSpawn && (u.demuBonusAttacks || 0) > 0) u.demuBonusAttacks = 0;
        });
    }
    window.gbTurnStateTick = gbTurnStateTick;
    // 杨戬:韧性条满 → 法天象地(霸体)8 秒,结束后韧性归零
    function gbYjTick() {
        const now = Date.now();
        gameState.units.forEach(u => {
            if (!u || !u.yangjian || u._removing || u.currentHp <= 0) return;
            if (u._yjTransformed && (u._gbYjUntil || 0) > 0 && now >= u._gbYjUntil) {
                u._gbYjUntil = 0;
                try { yjRevert(u); } catch (e) {}
                u._yjResilience = 0;
                u._yjReady = false;
                try { yjUpdateResBar(u); } catch (e) {}
                try { showHeroDeployText(u, '法天象地结束', '#95a5a6', 900); } catch (e) {}
                return;
            }
            if (!u._yjTransformed && u._yjReady) {
                try { yjTransform(u); } catch (e) { return; }   // 时长(8 秒)由 yjTransform 统一设置
                u._yjResilience = u._yjResMax || 8;   // 变身期间条保持满,结束后归零
                u._yjReady = false;
                try { yjUpdateResBar(u); } catch (e) {}
            }
        });
    }

    // ---- 黑绝(全产产) ----
    // 直接改格子并重画(战斗中的瞬移,不检查半场)
    function gbZetsuTeleport(u, r, c) {
        try {
            const el = document.querySelector('.unit[data-unit-id="' + u.id + '"]');
            if (el && el.parentNode) el.parentNode.removeChild(el);
        } catch (e) {}
        u.row = r; u.col = c;
        try { renderUnit(u); } catch (e) {}
    }

    // 附身评分:攻击与血量都高才算好(调和平均,一项极低会被拉低)
    function gbZetsuScore(u) {
        const a = u.attack || 0, h = u.currentHp || 1;
        if (a + h <= 0) return 0;
        return (2 * a * h) / (a + h);
    }

    // 开战:每只黑绝自动附身本方「攻血最均衡」的单位
    function gbZetsuAutoPossess(team) {
        const zetsus = gameState.units.filter(u =>
            u && u.blackZetsu && u.team === team && !u._removing && u.currentHp > 0 && !u._possessed && !u._gbPossessLocked);
        if (!zetsus.length) return;
        zetsus.slice().forEach(z => {
            const hosts = gameState.units.filter(u =>
                u && u !== z && u.team === team && !u.blackZetsu && !u._possessed && !u._gbHero &&
                !u._removing && u.currentHp > 0 &&
                // 附身到战斗结束就消失的援军身上会让黑绝跟着一起没,排除掉
                !u._gbAsalaSummon && !u._gbSaeedSummon);
            if (!hosts.length) return;
            let best = null, bestScore = -1;
            hosts.forEach(h => { const sc = gbZetsuScore(h); if (sc > bestScore) { bestScore = sc; best = h; } });
            if (!best) return;
            try { possessUnit(z, best); } catch (e) { return; }
            // 黑绝本体从棋盘上消失(宿主死亡后由 removeUnit 重新生成)
            try {
                const el = document.querySelector('.unit[data-unit-id="' + z.id + '"]');
                if (el && el.parentNode) el.parentNode.removeChild(el);
                gameState.units = gameState.units.filter(u => u.id !== z.id);
            } catch (e) {}
            if (team === 'red') toast('黑绝附身 ' + (best.name || '友军') + '(' + (z._gbStar || 1) + ' 星)');
        });
    }

    // ---- 天鹰火炮(全产产) ----
    // 三连发:每发间隔 1 秒上天,2 秒后依次落下(落下也间隔 1 秒),三发打完休息 5 秒
    const GB_EAGLE_SHOTS = 3;
    const GB_EAGLE_GAP_MS = 1000;
    const GB_EAGLE_AIR_MS = 2000;
    const GB_EAGLE_REST_MS = 5000;
    const GB_EAGLE_RADIUS = 2;      // 炮弹范围 5×5,和普通模式一致

    // 选一个能罩住最多敌人的落点(全产产没有盲区,自身周围也能打)
    function gbEagleBestCell(u) {
        let best = null, bestN = 0;
        for (let r = 0; r < SIZE; r++) {
            for (let c = 0; c < SIZE; c++) {
                let n = 0;
                gameState.units.forEach(e => {
                    if (!e || e.team === u.team || e._removing || e.ghost || e.currentHp <= 0) return;
                    if (isUnitUntargetable(e)) return;
                    if (Math.max(Math.abs(e.row - r), Math.abs(e.col - c)) <= GB_EAGLE_RADIUS) n++;
                });
                if (n > bestN) { bestN = n; best = { r: r, c: c, n: n }; }
            }
        }
        return best;
    }

    function gbEagleCellXY(r, c) {
        const cell = gameState.board[r] && gameState.board[r][c];
        if (!cell) return null;
        const cs = cell.offsetWidth || 32, ch = cell.offsetHeight || cs;
        return { x: cell.offsetLeft + cs / 2, y: cell.offsetTop + ch / 2, cs: cs, ch: ch };
    }

    // 炮口喷火:炮弹垂直冲上天
    function gbEagleSkyFx(u) {
        const board = document.getElementById('gameBoard');
        const p = gbEagleCellXY(u.row, u.col);
        if (!board || !p) return;
        const shell = document.createElement('div');
        shell.className = 'gb-cannon-shell';
        shell.style.left = p.x + 'px';
        shell.style.top = p.y + 'px';
        shell.style.transition = 'top .55s ease-out, opacity .55s ease-out';
        board.appendChild(shell);
        requestAnimationFrame(() => requestAnimationFrame(() => {
            shell.style.top = (p.y - 260) + 'px';
            shell.style.opacity = '0';
        }));
        setTimeout(() => { if (shell.parentNode) shell.remove(); }, 650);
        try { if (typeof playSfx === 'function') playSfx('eagle_fire'); } catch (e) {}
    }

    // 炮弹从天上落下
    function gbEagleFallFx(r, c) {
        const board = document.getElementById('gameBoard');
        const p = gbEagleCellXY(r, c);
        if (!board || !p) return;
        const shell = document.createElement('div');
        shell.className = 'gb-cannon-shell';
        shell.style.left = p.x + 'px';
        shell.style.top = (p.y - 240) + 'px';
        shell.style.transition = 'top .45s cubic-bezier(.35,0,.9,.5)';
        board.appendChild(shell);
        requestAnimationFrame(() => requestAnimationFrame(() => { shell.style.top = p.y + 'px'; }));
        setTimeout(() => { if (shell.parentNode) shell.remove(); }, 500);
    }

    // 5×5 爆炸圈
    function gbEagleBlastFx(r, c) {
        const board = document.getElementById('gameBoard');
        const p = gbEagleCellXY(r, c);
        if (!board || !p) return;
        const blast = document.createElement('div');
        blast.className = 'gb-eagle-blast';
        blast.style.left = p.x + 'px';
        blast.style.top = p.y + 'px';
        blast.style.width = (p.cs * (GB_EAGLE_RADIUS * 2 + 1)) + 'px';
        blast.style.height = (p.ch * (GB_EAGLE_RADIUS * 2 + 1)) + 'px';
        board.appendChild(blast);
        setTimeout(() => { if (blast.parentNode) blast.remove(); }, 720);
    }

    // 落点伤害:弹着点 5×5 内敌人,伤害 = 火炮弹道攻击力(星级越高越疼),按护甲减免
    function gbEagleBoom(u, r, c) {
        gbEagleFallFx(r, c);
        try { if (typeof playSfx === 'function') setTimeout(() => { try { playSfx('eagle_impact'); } catch (e) {} }, 430); } catch (e) {}
        setTimeout(() => {
            if (!u || u._removing) return;
            gbEagleBlastFx(r, c);
            const base = u._crogDebuffed ? 1 : Math.max(1, Math.round(u.attack || 0));
            gameState.units.slice().forEach(e => {
                if (!e || e.team === u.team || e._removing || e.ghost || e.currentHp <= 0) return;
                if (Math.max(Math.abs(e.row - r), Math.abs(e.col - c)) > GB_EAGLE_RADIUS) return;
                if (isUnitUntargetable(e)) return;
                const dmg = Math.max(0, base - Math.max(0, e.armor || 0));
                e.currentHp -= dmg;
                try { updateUnitHp(e); } catch (err) {}
                try { showCritText(e.row, e.col, '炮击 -' + dmg); } catch (err) {}
                if (e.currentHp <= 0) { try { removeUnit(e); } catch (err) {} }
            });
        }, 430);
    }

    // 单发:上天 → 2 秒后落到目标格
    function gbEagleLaunch(u, r, c) {
        gbEagleSkyFx(u);
        setTimeout(() => {
            if (!u || u._removing || u.currentHp <= 0) return;
            if (GB.phase !== 'combat') return;
            gbEagleBoom(u, r, c);
        }, GB_EAGLE_AIR_MS);
    }

    // 每拍检查:敌方 ≥3 人开启(开启后本场不再关闭),按 3 发 + 休息 5 秒循环
    function gbEagleTick() {
        const now = Date.now();
        if (!GB.active || GB.phase !== 'combat') return;
        gameState.units.forEach(u => {
            if (!u || !u.eagleArtillery || u._removing || u.currentHp <= 0) return;
            if (!u._gbEagleOn) {
                const foeN = gbMinions(u.team === 'red' ? 'blue' : 'red').length;
                if (foeN < 3) return;
                u._gbEagleOn = true;
                u._gbEagleNextAt = now + 400;
                try { showHeroDeployText(u, '天鹰就绪', '#f39c12', 1200); } catch (e) {}
                return;
            }
            if (now < (u._gbEagleNextAt || 0)) return;
            // 三连发:每发间隔 1 秒,目标在发射时重新挑人最多的地方
            for (let i = 0; i < GB_EAGLE_SHOTS; i++) {
                setTimeout(() => {
                    try {
                        if (!u || u._removing || u.currentHp <= 0) return;
                        if (GB.phase !== 'combat') return;
                        const cell = gbEagleBestCell(u);
                        if (cell) gbEagleLaunch(u, cell.r, cell.c);
                    } catch (e) {}
                }, i * GB_EAGLE_GAP_MS);
            }
            // 0/1/2 发射 → 2/3/4 落地 → 再休息 5 秒
            u._gbEagleNextAt = now + (GB_EAGLE_SHOTS - 1) * GB_EAGLE_GAP_MS + GB_EAGLE_AIR_MS + GB_EAGLE_REST_MS;
        });
    }

    // 护士巨尸(全产产):造成多少伤害,就给己方「当前血量最少」的单位回多少
    function gbHealText(u, n) {
        try {
            const cell = gameState.board[u.row] && gameState.board[u.row][u.col];
            if (!cell) return;
            const t = document.createElement('div');
            t.className = 'gb-heal-text';
            t.textContent = '+' + n;
            cell.appendChild(t);
            setTimeout(() => { if (t.parentNode) t.remove(); }, 800);
        } catch (e) {}
    }

    function gbNurseHeal(u, amount) {
        if (!u || !(amount > 0)) return 0;
        let best = null, bestHp = Infinity;
        gameState.units.forEach(e => {
            if (!e || e.team !== u.team || e._removing || e._gbHero) return;
            if (e.currentHp <= 0) return;
            if (e.currentHp >= (e.maxHp || 1)) return;      // 满血的不浪费治疗
            if (e.currentHp < bestHp) { bestHp = e.currentHp; best = e; }
        });
        if (!best) return 0;
        const room = (best.maxHp || 1) - best.currentHp;
        const heal = Math.min(amount, room);
        if (heal <= 0) return 0;
        best.currentHp = best.currentHp + heal;
        try { updateUnitHp(best); } catch (e) {}
        try { gbHealText(best, Math.round(heal * 10) / 10); } catch (e) {}
        return heal;
    }

    // 黑绝自己的技能:跳到 6 格内最近的敌人身上爆炸
    function gbZetsuJumpBoom(u) {
        const foe = gbNearestFoe(u, 6);
        if (!foe) return false;
        // 落点:目标周围 1 格的空格
        let land = null;
        for (let dr = -1; dr <= 1 && !land; dr++) {
            for (let dc = -1; dc <= 1 && !land; dc++) {
                if (!dr && !dc) continue;
                const r = foe.row + dr, c = foe.col + dc;
                if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) continue;
                if (gameState.units.some(x => x !== u && x.row === r && x.col === c && !x._removing && x.currentHp > 0)) continue;
                land = { r: r, c: c };
            }
        }
        if (land) gbZetsuTeleport(u, land.r, land.c);
        let hit = 0;
        gameState.units.slice().forEach(e => {
            if (!e || e === u || e._removing || e.currentHp <= 0) return;
            if (e.team === u.team) return;
            const d = Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col));
            if (d > 1) return;
            e.currentHp -= (e === foe ? 3 : 2);
            hit++;
            try { updateUnitHp(e); } catch (err) {}
            if (e.currentHp <= 0) { try { removeUnit(e); } catch (err) {} }
        });
        try { showCritText(u.row, u.col, '黑绝爆炸'); } catch (e) {}
        try { if (typeof playSfx === 'function') playSfx('explosion'); } catch (e) {}
        return hit > 0;
    }

    // 复制体大军:每回合开始复制一个已有的 2 星单位
    function gbHexTwinClone() {
        if (!gbHasHex('twinclone')) return;
        if (gbFreeBench() <= 0) return;
        const twos = gbBenchEntries().filter(e => e.star === 2 && !GB.used[e.key]);
        if (!twos.length) return;
        const pick = twos[Math.floor(Math.random() * twos.length)];
        gbAddCopies(pick.id, 1);
        toast('复制体大军:复制了 2 星 ' + pick.card.name);
    }

    // 随机一件合成装备(铸星者 / 开局礼包用)
    function gbGrantCombinedItem(silent) {
        const pool = GB_ITEM_LIST.filter(i => i.recipe && !i.base);
        if (!pool.length) return null;
        const it = pool[Math.floor(Math.random() * pool.length)];
        const ok = gbBagAdd(it.id);
        if (!silent) toast(ok ? ('获得装备:' + it.name) : '装备台已满,合成装备丢失');
        return it.id;
    }

    // 装备工坊:每回合开始给一个上阵单位塞 1 件基础装备
    function gbHexArmory() {
        if (!gbHasHex('armory')) return;
        const free = gbBenchEntries().filter(e => !GB.used[e.key]);
        if (!free.length) return;
        const pick = free[Math.floor(Math.random() * free.length)];
        const list = gbItemMapOf(pick.key);
        if (list.length >= 3) return;
        const id = GB_BASE_ITEMS[Math.floor(Math.random() * GB_BASE_ITEMS.length)];
        list.push(id);
        const d = gbItemDef(id);
        toast('装备工坊:' + pick.card.name + ' 装上 ' + ((d && d.name) || id));
    }

    // 磨刀石:每回合开始给一个上阵单位永久 +1 攻击
    function gbHexWhetstone() {
        if (!gbHasHex('whetstone')) return;
        const free = gbBenchEntries().filter(e => !GB.used[e.key]);
        if (!free.length) return;
        const pick = free[Math.floor(Math.random() * free.length)];
        if (!GB.whet) GB.whet = {};
        GB.whet[pick.key] = (GB.whet[pick.key] || 0) + 1;
        toast('磨刀石:' + pick.card.name + ' 攻击 +1(累计 ' + GB.whet[pick.key] + ')');
    }

    function gbHexRoundStart() {
        try { gbHexTwinClone(); } catch (e) {}
        try { gbHexArmory(); } catch (e) {}
        try { gbHexWhetstone(); } catch (e) {}
    }

    // 时空裂隙:全队技能冷却各 -3 秒(不早于当前时间)
    function gbHexTimesplit() {
        const now = Date.now();
        let n = 0;
        gameState.units.forEach(u => {
            if (!u || u.team !== 'red' || u._gbHero || u._removing) return;
            if (!u._skillReady) return;
            Object.keys(u._skillReady).forEach(k => {
                const t = u._skillReady[k];
                if (t > now) { u._skillReady[k] = Math.max(now, t - 3000); n++; }
            });
        });
        toast(n ? ('时空裂隙:技能冷却 -3 秒(' + n + ' 个)') : '时空裂隙:暂无冷却中的技能');
    }

    // 魂之挽歌:己方单位阵亡 → 全队攻击 +1(整局累计)
    // ---- 蓝鹰直升机阵亡掉落装备 ----
    // 1★ 掉 1 件基础件 / 2★ 掉 2 件基础件 / 3★ 掉 2 件合成件。
    // 掉落归直升机所属阵营(不是击杀方),回合结算时自动放回装备栏。
    function gbHeliDropItems(star) {
        const s = Math.max(1, Math.min(3, star | 0));
        if (s >= 3) {
            const out = [];
            for (let i = 0; i < 2; i++) out.push(GB_COMBO_ITEMS[Math.floor(Math.random() * GB_COMBO_ITEMS.length)]);
            return out;
        }
        return gbRandomBaseList(s === 2 ? 2 : 1);
    }

    function gbHeliDropOnDeath(unit) {
        if (!unit || unit.cardId !== 'blue_eagle_heli') return;
        if (unit._gbOwnerKey || unit._heliDropDone) return;   // 召唤物 / 已结算
        unit._heliDropDone = true;
        const star = unit._gbStar || unit._gbParentStar || 1;
        const items = gbHeliDropItems(star);
        if (!items.length) return;
        if (!GB._heliDrop) GB._heliDrop = {};
        const list = GB._heliDrop[unit.team] = (GB._heliDrop[unit.team] || []);
        items.forEach(id => list.push(id));
        try { gbHeliDropFx(unit.row, unit.col, items); } catch (e) {}
    }

    // 掉落演出:装备图标从阵亡格浮起
    function gbHeliDropFx(row, col, items) {
        const board = document.getElementById('gameBoard');
        const cell = gameState.board && gameState.board[row] ? gameState.board[row][col] : null;
        if (!board || !cell || !items || !items.length) return;
        items.forEach((id, i) => {
            const d = gbItemDef(id);
            if (!d) return;
            setTimeout(() => {
                try {
                    const brect = board.getBoundingClientRect();
                    const cr = cell.getBoundingClientRect();
                    if (!brect.width) return;
                    const el = document.createElement('div');
                    el.className = 'gb-heli-drop';
                    el.style.left = (cr.left - brect.left + cr.width / 2 + (items.length > 1 ? (i ? 11 : -11) : 0)) + 'px';
                    el.style.top = (cr.top - brect.top + cr.height / 2) + 'px';
                    el.style.setProperty('--dc', d.color || '#f1c40f');
                    el.innerHTML = '<span>' + (d.icon || '装') + '</span>';
                    board.appendChild(el);
                    setTimeout(() => { try { el.remove(); } catch (e) {} }, 1600);
                } catch (e) {}
            }, i * 170);
        });
        try { showCritText(row, col, '掉落装备'); } catch (e) {}
    }

    // 回合结算:直升机掉落的装备进装备栏(装备台满则暂存,腾位后自动回来)
    function gbHeliDropFlush() {
        const pend = GB._heliDrop || {};
        GB._heliDrop = {};
        const mine = pend.red || [];
        if (!mine.length) return 0;
        mine.forEach(id => { try { gbItemGiveBack(id); } catch (e) {} });
        toast('直升机掉落 ' + mine.length + ' 件装备,已放回装备栏');
        try { gbRenderItems(); } catch (e) {}
        return mine.length;
    }

    // 赛伊德召唤兵:回合结束直接清走,不留在场上
    function gbClearSaeedSummons() {
        // 阿萨拉开战援军(_gbAsalaSummon)与赛伊德小队(_gbSaeedSummon)都只在战斗期间存在
        const isSummon = u => !!(u && (u._gbSaeedSummon || u._gbAsalaSummon));
        const arr = (gameState.units || []).filter(isSummon);
        if (!arr.length) return 0;
        arr.forEach(u => {
            u._removing = true;
            try { removeUnit(u); } catch (e) {}
            const el = document.querySelector('.unit[data-unit-id="' + u.id + '"]');
            if (el && el.parentNode) el.parentNode.removeChild(el);
        });
        gameState.units = gameState.units.filter(u => !isSummon(u));
        return arr.length;
    }
    window.gbClearSaeedSummons = gbClearSaeedSummons;
    window.gbHeliDropFlush = gbHeliDropFlush;
    window.gbHeliDropState = () => GB._heliDrop;

    function gbOnUnitDeath(unit) {
        if (!unit || !unit.team) return;
        try { gbHeliDropOnDeath(unit); } catch (e) {}
        if (!gbHexHasFor(unit.team, 'soulsong')) return;
        if (!GB.soul) GB.soul = {};
        GB.soul[unit.team] = (GB.soul[unit.team] || 0) + 1;
        gameState.units.forEach(u => {
            if (!u || u === unit || u.team !== unit.team || u._gbHero || u._removing || u.currentHp <= 0) return;
            u.attack = Math.round(((u.attack || 0) + 1) * 10) / 10;
        });
        try { showCritText(unit.row, unit.col, '魂之挽歌'); } catch (e) {}
    }

    // 伤害侧海克斯(守夜人 / 处刑者 / 死战不退),由 game.js 的 currentHp setter 回调
    function gbHexDamageAdjust(target, hpBefore, hpAfter) {
        if (!target || hpAfter >= hpBefore) return hpAfter;
        let dmg = hpBefore - hpAfter;
        const src = gameState._gbSkillSrc || gameState.selectedUnit;
        // 处刑者:攻击方持有 + 目标残血(30% 以下) → +25% 伤害
        if (src && src.team && src.team !== target.team && gbHexHasFor(src.team, 'executioner')) {
            const mx = target.maxHp || 1;
            if (hpBefore > 0 && hpBefore < mx * 0.3) dmg *= 1.25;
        }
        // 守夜人:目标方持有 + 开战 10 秒内 → 受伤 -20%
        if (gbHexHasFor(target.team, 'nightwatch') && GB._combatStartAt && Date.now() - GB._combatStartAt < 10000) dmg *= 0.8;
        let out = hpBefore - dmg;
        // 死战不退:每场首次致命伤害留 1 点生命
        if (out <= 0 && !target._hexLastStand && !target._gbHero && gbHexHasFor(target.team, 'laststand')) {
            target._hexLastStand = true;
            out = Math.min(hpBefore, 1);
            try { showCritText(target.row, target.col, '死战不退'); } catch (e) {}
        }
        return Math.round(out * 10) / 10;
    }

    // AI 的可用池:只放对战斗真正生效的(经济/上阵台/技能类对 AI 没意义)
    const GB_AI_HEX_POOL = {
        silver: ['firepower', 'ironwall', 'boots'],
        gold: ['pierce', 'explosive', 'traitrush', 'shelter'],
        prism: ['colossus', 'twinbond']
    };

    // AI 也在同一时刻三选一(和玩家一样,只是瞬间完成)
    function gbAiHexPick(p, tier) {
        if (!p || p.human) return null;
        if (!Array.isArray(p.hexes)) p.hexes = [];
        const ids = (GB_AI_HEX_POOL[tier] || []).filter(id => p.hexes.indexOf(id) < 0);
        if (!ids.length) return null;
        const pick = gbHexDef(ids[Math.floor(Math.random() * ids.length)]);
        if (!pick) return null;
        p.hexes.push(pick.id);
        return pick;
    }

    function gbTakeHex(id) {
        const def = gbHexDef(id);
        if (!def || gbHasHex(id)) return;
        if (!GB.hexes) GB.hexes = [];
        GB.hexes.push(id);
        const me = gbHumanPlayer();
        if (me) { if (!Array.isArray(me.hexes)) me.hexes = []; if (me.hexes.indexOf(id) < 0) me.hexes.push(id); }
        gbRefreshHexState();
        if (id === 'chosen') gbHexGrantChosen();
        // 开局礼包:拿到就立刻给 1 件随机合成装备(开局那个时间点还没有海克斯)
        if (id === 'starterpack') { try { gbGrantCombinedItem(); } catch (e) {} }
        gbApplyHexStatsAll('red');
        gbCloseHexModal();
        gbRender();
        toast('已获得海克斯:' + def.name + (gbIs8p() ? '(其余 7 名玩家也已选完)' : ''));
    }

    // 三选一界面
    function gbBuildHexUI() {
        if (document.getElementById('gbHexModal')) return;
        const m = document.createElement('div');
        m.id = 'gbHexModal';
        m.className = 'gb-hex-modal hidden';
        m.innerHTML = '<div class="gb-hex-box">' +
            '<div class="gb-hex-slot" id="gbHexSlot"></div>' +
            '<div class="gb-hex-title">海克斯强化 · 三选一</div>' +
            '<div class="gb-hex-sub" id="gbHexSub"></div>' +
            '<div class="gb-pick-timer" id="gbHexTimer"></div>' +
            '<div class="gb-hex-cards" id="gbHexCards"></div></div>';
        document.body.appendChild(m);
    }

    function gbCloseHexModal() {
        const m = document.getElementById('gbHexModal');
        if (m) m.classList.add('hidden');
        gbPickTimerStop('hex');
        GB._hexOpen = false;
        GB.pendingHexTier = null;
        GB._hexPicks = null;
        GB._hexDeadline = 0;
        try { gbFit(); } catch (e) {}
    }

    // 抽海克斯:保证同一次三选一不重复,且尽量不重复本局已经出现过的
    function gbPickHexes(tier, n, extraExclude) {
        const ex = new Set(extraExclude || []);
        const avail = GB_HEXES.filter(h => h.tier === tier && !gbHasHex(h.id) && !ex.has(h.id));
        const seen = GB.hexSeen || {};
        const shuffle = arr => {
            const a = arr.slice();
            for (let i = a.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                const t = a[i]; a[i] = a[j]; a[j] = t;
            }
            return a;
        };
        // 先抽本局没出现过的,不够再用出现过的补
        const fresh = shuffle(avail.filter(h => !seen[h.id]));
        const used = shuffle(avail.filter(h => seen[h.id]));
        const out = [];
        const ids = new Set();
        fresh.concat(used).forEach(h => {
            if (out.length >= n) return;
            if (ids.has(h.id)) return;
            out.push(h);
            ids.add(h.id);
        });
        if (!GB.hexSeen) GB.hexSeen = {};
        out.forEach(h => { GB.hexSeen[h.id] = (GB.hexSeen[h.id] || 0) + 1; });
        return out;
    }

    function gbOpenHexModal(tier) {
        gbBuildHexUI();
        const m = document.getElementById('gbHexModal');
        const box = document.getElementById('gbHexCards');
        if (!m || !box) return;
        const picks = gbPickHexes(tier, 3);
        const rerolled = {};   // 每个位置只免费刷新一次
        const renderCards = () => {
            box.innerHTML = '';
            picks.forEach((def, idx) => {
                if (!def) return;
                // 卡牌与刷新按钮各占一列的两行:按钮在卡牌底部、卡牌外面,避免想选卡时误点刷新
                const col = document.createElement('div');
                col.className = 'gb-hex-col';
                const d = document.createElement('div');
                d.className = 'gb-hex-card tier-' + def.tier;
                d.innerHTML = '<div class="gb-hex-tier">' + (GB_HEX_TIER_NAME[def.tier] || '') + '</div>' +
                    '<div class="gb-hex-name">' + def.name + '</div>' +
                    '<div class="gb-hex-desc">' + def.desc + '</div>';
                d.addEventListener('click', () => gbTakeHex(def.id));
                col.appendChild(d);
                const rb = document.createElement('button');
                rb.type = 'button';
                rb.className = 'gb-hex-reroll' + (rerolled[idx] ? ' used' : '');
                rb.textContent = rerolled[idx] ? '已刷新' : '免费刷新';
                rb.disabled = !!rerolled[idx];
                rb.addEventListener('click', (ev) => {
                    ev.stopPropagation();
                    ev.preventDefault();
                    gbHexRerollOne(tier, picks, idx, rerolled, renderCards);
                });
                col.appendChild(rb);
                box.appendChild(col);
            });
        };
        renderCards();
        const slot = document.getElementById('gbHexSlot');
        if (slot) slot.textContent = (GB_HEX_SLOT[GB.round] || ('第 ' + GB.round + ' 回合')) + ' 海克斯';
        const sub = document.getElementById('gbHexSub');
        if (sub) sub.textContent = (GB_HEX_TIER_NAME[tier] || '') + (gbIs8p() ? ' · 8 名玩家同时选择' : ' · 三选一') + ' · 每个海克斯可免费刷新一次';
        if (!picks.length) { gbCloseHexModal(); return; }
        m.classList.remove('hidden');
        GB._hexOpen = true;
        GB.pendingHexTier = tier;
        GB._hexPicks = picks.map(p => p.id);
        if (gbTimedMode()) {
            GB._hexDeadline = Date.now() + GB_PICK_MS;
            gbPickTimerStart('hex', GB._hexDeadline, () => {
                if (!GB._hexOpen) return;
                const opts = GB._hexPicks || [];
                if (!opts.length) { gbCloseHexModal(); return; }
                gbTakeHex(opts[Math.floor(Math.random() * opts.length)]);
            });
        } else {
            GB._hexDeadline = 0;
            const tel = document.getElementById('gbHexTimer');
            if (tel) { tel.textContent = '不限时 · 选好为止'; tel.classList.remove('warn'); }
        }
    }

    // 单个海克斯免费刷新(每个位置仅一次)
    function gbHexRerollOne(tier, picks, idx, rerolled, renderCards) {
        if (!Array.isArray(picks) || !picks[idx]) return;
        if (rerolled[idx]) return;
        if (!GB._hexOpen) return;
        // 排除当前三张(自然也就不会刷回自己)
        const cur = picks.filter(Boolean).map(p => p.id);
        const cand = gbPickHexes(tier, 1, cur);
        if (!cand.length) { toast('没有其他可刷新的海克斯了'); return; }
        picks[idx] = cand[0];
        rerolled[idx] = true;
        GB._hexPicks = picks.map(p => p.id);
        renderCards();
        toast('已免费刷新');
        try { if (typeof playSfx === 'function') playSfx('card_click'); } catch (e) {}
    }

    // 回合开始:该发海克斯就发
    function gbMaybeOfferHex() {
        const tier = Object.keys(GB_HEX_TIER_ROUND).find(t => GB_HEX_TIER_ROUND[t] === GB.round);
        if (!tier) return false;
        if (!GB.hexOffered) GB.hexOffered = {};
        if (GB.hexOffered[GB.round]) return false;
        GB.hexOffered[GB.round] = true;
        // 8 人军争:所有存活 AI 同一时刻各自三选一
        if (gbIs8p()) {
            (GB.players || []).forEach(p => { if (p.alive && !p.human) gbAiHexPick(p, tier); });
        }
        gbOpenHexModal(tier);
        return true;
    }

    // ================= 装备 =================
    // 8 件基础件 + 20 件合成件(两件基础件合成)
    const GB_ITEM_LIST = [
        // ---- 基础件 ----
        { id: 'sword', base: true, name: '长剑', icon: '剑', color: '#e74c3c', desc: '攻击 +2', atk: 2 },
        { id: 'bow', base: true, name: '反曲弓', icon: '弓', color: '#e67e22', desc: '攻击间隔 -10%', atkSpd: 0.10 },
        { id: 'rod', base: true, name: '法杖', icon: '杖', color: '#9b59b6', desc: '技能伤害 +25%', skillPct: 0.25 },
        { id: 'tear', base: true, name: '蓝水晶', icon: '晶', color: '#3498db', desc: '初始能量 +2,技能冷却 -1 秒', energy: 2, cdMs: 1000 },
        { id: 'mail', base: true, name: '锁子甲', icon: '甲', color: '#95a5a6', desc: '护甲 +2', armor: 2 },
        { id: 'belt', base: true, name: '巨人腰带', icon: '带', color: '#27ae60', desc: '生命上限 +15%', hpPct: 0.15 },
        { id: 'boot', base: true, name: '疾风靴', icon: '靴', color: '#16a085', desc: '移速 +15%', movePct: 0.15 },
        { id: 'scope', base: true, name: '望远镜', icon: '镜', color: '#f39c12', desc: '射程 +1', range: 1 },
        // ---- 合成件 ----
        { id: 'deathblade', recipe: ['sword', 'sword'], name: '死亡之刃', icon: '刃', color: '#c0392b', desc: '攻击 +5,击杀后攻击 +2(最多叠 6)', atk: 5, flag: 'deathblade' },
        { id: 'giant', recipe: ['sword', 'belt'], name: '巨神杀手', icon: '巨', color: '#d35400', desc: '+30% 生命,对最大生命高于自己的目标 +25% 伤害', hpPct: 0.30, flag: 'giant' },
        { id: 'sterak', recipe: ['sword', 'mail'], name: '血手', icon: '血', color: '#a93226', desc: '+15% 生命,血量低于 40% 时获得 20% 最大生命的护盾(每场一次)', hpPct: 0.15, flag: 'sterak' },
        { id: 'hexgun', recipe: ['sword', 'rod'], name: '科技枪刃', icon: '枪', color: '#8e44ad', desc: '攻击 +2,技能伤害 +25%,每次施法回复 2 生命', atk: 2, skillPct: 0.25, flag: 'hexgun' },
        { id: 'rapid', recipe: ['bow', 'bow'], name: '迅捷弩', icon: '弩', color: '#d68910', desc: '攻击间隔 -20%,每次普攻再快 5%(最多 8 层)', atkSpd: 0.20, flag: 'rapid' },
        { id: 'guinsoo', recipe: ['bow', 'rod'], name: '鬼索的狂暴之刃', icon: '狂', color: '#af601a', desc: '普攻附带 3 点技能伤害', flag: 'guinsoo' },
        { id: 'titans', recipe: ['bow', 'mail'], name: '泰坦的坚决', icon: '泰', color: '#7f8c8d', desc: '每次受击 +1 攻击 / +1 护甲(最多 8 层)', flag: 'titans' },
        { id: 'phantom', recipe: ['bow', 'belt'], name: '幻影之舞', icon: '影', color: '#48c9b0', desc: '+10% 生命,每场战斗闪避一次普攻', hpPct: 0.10, dodge: true },
        { id: 'rabadon', recipe: ['rod', 'rod'], name: '灭世者', icon: '灭', color: '#7d3c98', desc: '技能伤害 +60%', skillPct: 0.60 },
        { id: 'morello', recipe: ['rod', 'belt'], name: '莫雷洛秘典', icon: '典', color: '#6c3483', desc: '每次施法点燃周围 2 格敌人(3 秒)', flag: 'morello' },
        { id: 'bluebuff', recipe: ['tear', 'tear'], name: '蓝霸符', icon: '霸', color: '#2e86c1', desc: '技能冷却 -2.5 秒,技能伤害 +15%', cdMs: 2500, skillPct: 0.15 },
        { id: 'archangel', recipe: ['tear', 'rod'], name: '大天使之杖', icon: '天', color: '#5dade2', desc: '每次施法后技能伤害 +20%', flag: 'archangel' },
        { id: 'frozen', recipe: ['tear', 'mail'], name: '冰霜之心', icon: '霜', color: '#5d6d7e', desc: '护甲 +2,开局让 2 格内敌人攻速 -20%', armor: 2, flag: 'frozen' },
        { id: 'thornmail', recipe: ['mail', 'mail'], name: '荆棘之甲', icon: '荆', color: '#616a6b', desc: '被普攻时反弹 2 点伤害', flag: 'thorns' },
        { id: 'gargoyle', recipe: ['mail', 'belt'], name: '石像鬼板甲', icon: '石', color: '#717d7e', desc: '每个相邻敌人 +1 护甲', flag: 'gargoyle' },
        { id: 'warmog', recipe: ['belt', 'belt'], name: '狂徒铠甲', icon: '狂', color: '#1e8449', desc: '每秒回复 2% 最大生命', flag: 'warmog' },
        { id: 'swift', recipe: ['boot', 'boot'], name: '疾行之靴', icon: '疾', color: '#117864', desc: '移速 +30%,每场战斗免疫一次控制', movePct: 0.30, flag: 'ccimmune' },
        { id: 'dragon', recipe: ['boot', 'belt'], name: '龙牙', icon: '龙', color: '#b03a2e', desc: '+20% 生命,每次受击回复 1 生命', hpPct: 0.20, flag: 'dragonheal' },
        { id: 'sniper', recipe: ['scope', 'scope'], name: '狙击镜', icon: '狙', color: '#b9770e', desc: '射程 +2,距离每多 1 格伤害 +10%', range: 2, flag: 'sniper' },
        { id: 'ludens', recipe: ['scope', 'rod'], name: '卢登的回声', icon: '卢', color: '#a569bd', desc: '每次施法对最近敌人周围 1 格溅射 30% 攻击', flag: 'ludens' },
        { id: 'mithril', recipe: ['sword', 'tear'], name: '秘银长剑', icon: '秘', color: '#5dade2', desc: '攻击 +3,初始能量 +2,施法后攻速 +25%(3 秒)', atk: 3, energy: 2, flag: 'mithril' },
        { id: 'pike', recipe: ['sword', 'scope'], name: '穿甲长枪', icon: '矛', color: '#cd6155', desc: '攻击 +2,射程 +1,对 3 格以外的目标伤害 +25%', atk: 2, range: 1, flag: 'pike' },
        { id: 'raider', recipe: ['sword', 'boot'], name: '掠夺短刃', icon: '掠', color: '#48a995', desc: '攻击 +3,移速 +15%,击杀后立刻多走 1 格并攻速 +20%(5 秒)', atk: 3, movePct: 0.15, flag: 'raider' },
        { id: 'crossbow', recipe: ['bow', 'scope'], name: '连弩炮', icon: '炮', color: '#dc8c3a', desc: '攻击间隔 -10%,射程 +1,普攻额外弹射最近的敌人(50% 伤害)', atkSpd: 0.10, range: 1, flag: 'crossbow' },
        { id: 'sentry', recipe: ['mail', 'scope'], name: '哨戒甲', icon: '哨', color: '#6c8191', desc: '护甲 +2,射程 +1,被普攻时让攻击者护甲 -1(3 秒)', armor: 2, range: 1, flag: 'sentry' },
        { id: 'storm', recipe: ['rod', 'boot'], name: '风暴之杖', icon: '暴', color: '#9b7ad6', desc: '技能伤害 +20%,移速 +15%,施法后 2 秒内移速再 +30%', skillPct: 0.20, movePct: 0.15, flag: 'storm' },
        { id: 'mountain', recipe: ['boot', 'mail'], name: '山岳之靴', icon: '岳', color: '#4f7a53', desc: '生命上限 +20%,移速 +10%,免疫击退', hpPct: 0.20, movePct: 0.10, flag: 'mountain' }
    ];
    // 装备图标(矢量线稿,#a = 物品主色,#c = 点缀,#w = 高光)
    const GB_ITEM_ART = {
        sword: '<path d="M20 4 L9.5 14.5" stroke="#w" stroke-width="2.2"/><path d="M7 12 L12 17" stroke="#c" stroke-width="2.6"/><path d="M9.5 14.5 L4.5 19.5" stroke="#c" stroke-width="2.6"/>',
        bow: '<path d="M7 4 C14 8 14 16 7 20" stroke="#w" stroke-width="2" fill="none"/><path d="M7 4 V20" stroke="#c" stroke-width="1.1"/><path d="M7 12 H19" stroke="#c" stroke-width="1.6"/><path d="M16 9.5 L19.5 12 L16 14.5" stroke="#c" stroke-width="1.4"/>',
        rod: '<path d="M12 21 V9.5" stroke="#w" stroke-width="2.2"/><circle cx="12" cy="6" r="3.3" stroke="#c" stroke-width="1.6" fill="rgba(255,255,255,.18)"/>',
        tear: '<path d="M12 3 L18 9 L12 21 L6 9 Z" stroke="#w" stroke-width="1.6" fill="rgba(255,255,255,.18)"/><path d="M6 9 H18" stroke="#c" stroke-width="1.2"/>',
        mail: '<path d="M12 3 L19 6 V12 C19 16 16 19.5 12 21 C8 19.5 5 16 5 12 V6 Z" stroke="#w" stroke-width="1.6" fill="rgba(255,255,255,.10)"/><path d="M9 12 L11.5 14.5 L15.5 9.5" stroke="#c" stroke-width="2"/>',
        belt: '<rect x="3" y="9.5" width="18" height="5" rx="2" stroke="#w" stroke-width="1.4"/><rect x="10" y="8.5" width="4" height="7" rx="1" stroke="#c" stroke-width="1.6"/>',
        boot: '<path d="M7 4 V13 H12 L17 17 V20 H6 C4.5 20 4 19 4 18 V13" stroke="#w" stroke-width="1.6" fill="rgba(255,255,255,.08)"/>',
        scope: '<circle cx="12" cy="12" r="7" stroke="#w" stroke-width="1.6"/><path d="M12 3 V7 M12 17 V21 M3 12 H7 M17 12 H21" stroke="#c" stroke-width="1.8"/><circle cx="12" cy="12" r="1.5" fill="#c"/>',
        deathblade: '<path d="M18 5 L8 15" stroke="#w" stroke-width="2"/><path d="M6 5 L16 15" stroke="#w" stroke-width="2"/><path d="M6.5 15 L9.5 18" stroke="#c" stroke-width="2"/><path d="M15.5 15 L18.5 18" stroke="#c" stroke-width="2"/>',
        giant: '<path d="M12 20 V6" stroke="#w" stroke-width="2.4"/><path d="M7 11 L12 5 L17 11" stroke="#w" stroke-width="2.4"/><path d="M4 20 H20" stroke="#c" stroke-width="2"/>',
        sterak: '<path d="M12 3 L19 6 V12 C19 16 16 19.5 12 21 C8 19.5 5 16 5 12 V6 Z" stroke="#w" stroke-width="1.5" fill="rgba(255,255,255,.10)"/><path d="M12 7.5 C12 7.5 9 11 9 13 A3 3 0 0 0 15 13 C15 11 12 7.5 12 7.5 Z" fill="#c"/>',
        hexgun: '<path d="M12 3 L19 7 V15 L12 19 L5 15 V7 Z" stroke="#w" stroke-width="1.5"/><path d="M8 12 H16" stroke="#c" stroke-width="2.2"/><circle cx="12" cy="12" r="1.4" fill="#c"/>',
        rapid: '<path d="M6 6 L14 12 L6 18" stroke="#w" stroke-width="2.1"/><path d="M12 6 L20 12 L12 18" stroke="#c" stroke-width="2.1"/>',
        guinsoo: '<path d="M8 4 C14 8 14 16 8 20" stroke="#w" stroke-width="2"/><path d="M8 4 V20" stroke="#c" stroke-width="1"/><path d="M15 15 C17.5 13 17.5 9 15 6.5 C14.5 10 13 11 13 13 A2.2 2.2 0 0 0 16.8 13" stroke="#c" stroke-width="1.5"/>',
        titans: '<path d="M12 3 L19 6 V12 C19 16 16 19.5 12 21 C8 19.5 5 16 5 12 V6 Z" stroke="#w" stroke-width="1.5"/><path d="M8.5 10 L12 12.5 L15.5 10 M8.5 14 L12 16.5 L15.5 14" stroke="#c" stroke-width="1.6"/>',
        phantom: '<path d="M19 4 C11 5 6 10 5 19 C13 18 18 13 19 4 Z" stroke="#w" stroke-width="1.6" fill="rgba(255,255,255,.10)"/><path d="M6 18 L16 8" stroke="#c" stroke-width="1.6"/>',
        rabadon: '<path d="M12 21 V12.5" stroke="#w" stroke-width="2"/><circle cx="12" cy="7" r="3.3" stroke="#c" stroke-width="1.6" fill="rgba(255,255,255,.18)"/><circle cx="6" cy="11" r="1.5" fill="#c"/><circle cx="18" cy="11" r="1.5" fill="#c"/>',
        morello: '<path d="M12 21 C7 21 5 17 6.5 13.5 C7.5 11 10 10 10 7 C13 8 13.5 10 13 12 C15 11 15.5 9.5 15.5 9.5 C17.5 12 18 16 16 18.5 C15 20.5 13.5 21 12 21 Z" stroke="#w" stroke-width="1.5" fill="rgba(255,255,255,.08)"/><path d="M12 18.5 C10.5 17.5 10.5 15 12 14 C13.5 15 13.5 17.5 12 18.5 Z" fill="#c"/>',
        bluebuff: '<path d="M12 3 L18 9 L12 21 L6 9 Z" stroke="#w" stroke-width="1.5"/><circle cx="12" cy="12" r="8.6" stroke="#c" stroke-width="1.1" stroke-dasharray="2 3"/>',
        archangel: '<path d="M12 21 V10" stroke="#w" stroke-width="2"/><circle cx="12" cy="6" r="2.6" stroke="#c" stroke-width="1.5"/><path d="M9.2 8 C6 8 4.5 10 4 13 C6.5 12.5 8 11.5 9.2 10" stroke="#w" stroke-width="1.3"/><path d="M14.8 8 C18 8 19.5 10 20 13 C17.5 12.5 16 11.5 14.8 10" stroke="#w" stroke-width="1.3"/>',
        frozen: '<path d="M12 3 V21 M4.5 7.5 L19.5 16.5 M19.5 7.5 L4.5 16.5" stroke="#w" stroke-width="1.5"/><path d="M12 3 L9.8 5.2 M12 3 L14.2 5.2" stroke="#c" stroke-width="1.4"/>',
        thornmail: '<path d="M12 3 L19 6 V12 C19 16 16 19.5 12 21 C8 19.5 5 16 5 12 V6 Z" stroke="#w" stroke-width="1.5"/><path d="M12 8 L13.6 11.4 L17 11 L14.6 13.4 L16 17 L12 15.4 L8 17 L9.4 13.4 L7 11 L10.4 11.4 Z" fill="#c"/>',
        gargoyle: '<path d="M12 3 L18 6 V12 C18 16 15 19 12 20.5 C9 19 6 16 6 12 V6 Z" stroke="#w" stroke-width="1.5"/><path d="M12 8 V15 M9 10.5 L12 8 L15 10.5" stroke="#c" stroke-width="1.5"/>',
        warmog: '<path d="M12 20 C6 16 4 13 4 10 A4 4 0 0 1 12 8 A4 4 0 0 1 20 10 C20 13 18 16 12 20 Z" stroke="#w" stroke-width="1.6" fill="rgba(255,255,255,.10)"/><path d="M12 11 V16 M9.8 13.6 H14.2" stroke="#c" stroke-width="1.6"/>',
        swift: '<path d="M9 5 V13 H13 L17 16.5 V20 H7 C5.5 20 5 19 5 18 V13" stroke="#w" stroke-width="1.5"/><path d="M3 8 H6 M3 11 H6" stroke="#c" stroke-width="1.5"/>',
        dragon: '<path d="M12 3 C15 8 17 12 15.5 17 C14.5 20 12 21 12 21 C12 21 9.5 20 8.5 17 C7 12 9 8 12 3 Z" stroke="#w" stroke-width="1.5" fill="rgba(255,255,255,.10)"/><path d="M12 8 V15" stroke="#c" stroke-width="1.6"/>',
        sniper: '<circle cx="10" cy="12" r="5.5" stroke="#w" stroke-width="1.6"/><path d="M15.5 12 H21 M10 3.5 V6.5 M10 17.5 V20.5 M3.5 12 H6.5" stroke="#c" stroke-width="1.8"/><circle cx="10" cy="12" r="1.4" fill="#c"/>',
        mithril: '<path d="M19.5 4.5 L9.5 14.5" stroke="#w" stroke-width="2.2"/><path d="M7 12 L12 17" stroke="#c" stroke-width="2.4"/><path d="M9.5 14.5 L4.5 19.5" stroke="#c" stroke-width="2.4"/><path d="M12 8 L15 11 L12.2 13.6 L9.2 10.6 Z" stroke="#w" stroke-width="1.2" fill="rgba(255,255,255,.35)"/>',
        pike: '<path d="M20 4 L6.5 17.5" stroke="#w" stroke-width="2"/><path d="M20 4 L15.6 5.4 L18.6 8.4 Z" stroke="#c" stroke-width="1.5" fill="rgba(255,255,255,.25)"/><path d="M8.5 13.5 L13 18" stroke="#c" stroke-width="2.2"/><path d="M5 19 L8 16" stroke="#c" stroke-width="2.4"/>',
        raider: '<path d="M18 5.5 L10 13.5" stroke="#w" stroke-width="2.2"/><path d="M7.5 12 L12 16.5" stroke="#c" stroke-width="2.2"/><path d="M10 13.5 L6 17.5" stroke="#c" stroke-width="2.4"/><path d="M5 6 L5 9 M3.5 7.5 H6.5" stroke="#w" stroke-width="1.3"/><circle cx="18.5" cy="3.6" r="1.1" fill="#c"/><circle cx="5.6" cy="18.4" r="1.1" fill="#c"/>',
        crossbow: '<path d="M4 9 C8 5 16 5 20 9" stroke="#w" stroke-width="2" fill="none"/><path d="M4 9 L20 9" stroke="#c" stroke-width="1.1"/><path d="M12 9 V19" stroke="#c" stroke-width="1.8"/><path d="M8.4 14.4 H15.6 M10.4 17 H13.6" stroke="#w" stroke-width="1.7"/><path d="M12 3 L14.6 6 M12 3 L9.4 6" stroke="#c" stroke-width="1.5"/>',
        sentry: '<path d="M12 3 L19 6 V12 C19 16 16 19.5 12 21 C8 19.5 5 16 5 12 V6 Z" stroke="#w" stroke-width="1.6" fill="rgba(255,255,255,.08)"/><circle cx="12" cy="11.4" r="2.6" stroke="#c" stroke-width="1.5"/><path d="M12 11.4 H18" stroke="#c" stroke-width="1.2"/><circle cx="12" cy="11.4" r="0.9" fill="#c"/>',
        storm: '<path d="M12 21 V10.5" stroke="#w" stroke-width="2.2"/><circle cx="12" cy="6.6" r="2.9" stroke="#c" stroke-width="1.5" fill="rgba(255,255,255,.18)"/><path d="M18.5 6 C18.5 9.4 15.6 9.6 15.6 12 C15.6 13.6 17 14.4 18.4 14" stroke="#w" stroke-width="1.5" fill="none"/><path d="M5.6 8.4 C5.6 10.6 7.4 10.9 7.4 12.6" stroke="#w" stroke-width="1.3"/>',
        mountain: '<path d="M4 19 L9.5 8 L13 14.6 L15.6 10.4 L20 19 Z" stroke="#w" stroke-width="1.6" fill="rgba(255,255,255,.10)"/><path d="M9.5 8 L11.2 11.4" stroke="#c" stroke-width="1.2"/><path d="M7 21 H17" stroke="#c" stroke-width="1.6"/>',
        ludens: '<circle cx="12" cy="12" r="3" stroke="#w" stroke-width="1.6"/><path d="M7 7 C9.5 4.5 14.5 4.5 17 7" stroke="#c" stroke-width="1.4"/><path d="M4.5 10.5 C4.8 6 8 2.6 12 2.6" stroke="#c" stroke-width="1.2"/><path d="M17 17 C14.5 19.5 9.5 19.5 7 17" stroke="#c" stroke-width="1.4"/><path d="M19.5 13.5 C19.2 18 16 21.4 12 21.4" stroke="#c" stroke-width="1.2"/>'
    };

    function gbItemIconHTML(id, size) {
        const d = GB_ITEMS[id] || {};
        const art = GB_ITEM_ART[id] || GB_ITEM_ART.sword;
        const main = d.color || '#7f8c8d';
        return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" ' +
            'stroke-linecap="round" stroke-linejoin="round" style="display:block">' +
            art.replace(/#w/g, main).replace(/#c/g, '#f4f8fb') + '</svg>';
    }

    const GB_ITEMS = {};
    GB_ITEM_LIST.forEach(it => { GB_ITEMS[it.id] = it; });
    const GB_RECIPES = {};
    GB_ITEM_LIST.forEach(it => {
        if (it.recipe) GB_RECIPES[it.recipe.slice().sort().join('+')] = it.id;
    });

    function gbItemDef(id) { return GB_ITEMS[id] || null; }
    function gbItemSlots(u) {
        const hex = (u && u.team === 'blue') ? 0 : (gbHasHex('itembar') ? 1 : 0);
        return 3 + hex;
    }
    function gbUnitItems(u) { return (u && Array.isArray(u._gbItems)) ? u._gbItems : []; }
    function gbItemHas(u, key) { return !!(u && u._gbItemFlags && u._gbItemFlags[key]); }

    // 把装备数值汇总
    function gbItemStats(u) {
        const s = { atk: 0, hpPct: 0, armor: 0, range: 0, movePct: 0, atkSpd: 0, skillPct: 0, cdMs: 0, energy: 0, flags: {}, count: 0 };
        gbUnitItems(u).forEach(id => {
            const d = GB_ITEMS[id];
            if (!d) return;
            s.count++;
            s.atk += d.atk || 0;
            s.hpPct += d.hpPct || 0;
            s.armor += d.armor || 0;
            s.range += d.range || 0;
            s.movePct += d.movePct || 0;
            s.atkSpd += d.atkSpd || 0;
            s.skillPct += d.skillPct || 0;
            s.cdMs += d.cdMs || 0;
            s.energy += d.energy || 0;
            if (d.flag) s.flags[d.flag] = true;
            if (d.dodge) s.flags.dodge = true;
        });
        return s;
    }

    // 把装备数值写到单位身上(每次开战重算一遍,以 _itemBase 为基线)
    function gbApplyItemStats(u) {
        if (!u || u._gbHero || u._removing) return;
        if (!gbUnitItems(u).length) {
            if (u._itemBase) {
                const b0 = u._itemBase;
                u.attack = b0.atk;
                u.maxHp = b0.hp;
                u.currentHp = Math.min(b0.hp, u.currentHp || b0.hp);
                u.armor = b0.armor;
                u.attackRange = b0.range;
                u.moveRange = b0.move;
                u._gbAtkInterval = b0.interval;
                u._itemBase = null;
            }
            u._gbItemFlags = {};
            u._gbSkillPct = 0;
            u._gbItemCdMs = 0;
            return;
        }
        if (!u._itemBase) {
            u._itemBase = {
                atk: u.attack || 0, hp: u.maxHp || 1, armor: u.armor || 0,
                range: u.attackRange || 1, move: u.moveRange || 0,
                interval: u._gbAtkInterval || GB_BASE_ATK_MS
            };
        }
        const b = u._itemBase;
        const s = gbItemStats(u);
        u.attack = Math.round((b.atk + s.atk) * 10) / 10;
        const newMax = Math.max(1, Math.round(b.hp * (1 + s.hpPct)));
        if (newMax !== u.maxHp) {
            const diff = newMax - (u.maxHp || 1);
            u.maxHp = newMax;
            if (diff > 0) u.currentHp = Math.min(newMax, (u.currentHp || 1) + diff);
            else u.currentHp = Math.min(newMax, u.currentHp || 1);
        }
        u.armor = (b.armor || 0) + s.armor;
        u.attackRange = (b.range || 1) + s.range;
        u.moveRange = Math.round((b.move || 0) * (1 + s.movePct) * 100) / 100;
        if (s.atkSpd > 0) u._gbAtkInterval = Math.max(500, Math.round((b.interval || GB_BASE_ATK_MS) * (1 - s.atkSpd)));
        u._gbSkillPct = s.skillPct;
        u._gbItemCdMs = s.cdMs;
        u._gbItemFlags = s.flags;
        if (s.flags.dodge) { u.dodge = true; u.dodgeUsed = false; }
        if (s.energy > 0) {
            [['madaraEnergy', 'madaraMaxEnergy'], ['hashiEnergy', 'hashiMaxEnergy'], ['painEnergy', 'painMaxEnergy'],
                ['sasukeEnergy', 'sasukeMaxEnergy'], ['solveEnergy', 'solveMaxEnergy'], ['guyEnergy', 'guyMaxEnergy']].forEach(pair => {
                if (typeof u[pair[1]] === 'number' && u[pair[1]] > 0) {
                    u[pair[0]] = Math.min(u[pair[1]], (u[pair[0]] || 0) + s.energy);
                }
            });
        }
        // 冰霜之心:开局压周边敌人攻速(只对真实棋盘生效)
        if (s.flags.frozen && gameState.units.indexOf(u) >= 0) {
            gameState.units.forEach(e => {
                if (!e || e.team === u.team || e._removing || e._gbHero || e.ghost || e.currentHp <= 0) return;
                if (Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col)) > 2) return;
                const iv = e._gbAtkInterval || GB_BASE_ATK_MS;
                e._gbAtkInterval = Math.max(500, Math.round(iv * 1.2));
            });
        }
    }

    function gbApplyAllItemStats(team) {
        gameState.units.forEach(u => {
            if (!u || u.team !== team || u._gbHero || u._removing) return;
            try { gbApplyItemStats(u); } catch (e) {}
        });
    }

    // 临时攻速/移速(秘银长剑、掠夺短刃、风暴之杖):到期由 gbItemTick 还原
    function gbTempAtkSpd(u, factor, ms) {
        const now = Date.now();
        if (!u._gbTspdOn) { u._gbTspdOn = true; u._gbTspdPrev = u._gbAtkInterval || GB_BASE_ATK_MS; u._gbTspdFactor = 1; }
        u._gbTspdFactor = Math.min(u._gbTspdFactor || 1, factor);
        u._gbTspdUntil = Math.max(u._gbTspdUntil || 0, now + ms);
        u._gbAtkInterval = Math.max(500, Math.round(u._gbTspdPrev * u._gbTspdFactor));
    }
    function gbTempMove(u, factor, ms) {
        const now = Date.now();
        if (!u._gbTmveOn) { u._gbTmveOn = true; u._gbTmvePrev = u.moveRange || 0; u._gbTmveFactor = 1; }
        u._gbTmveFactor = Math.max(u._gbTmveFactor || 1, factor);
        u._gbTmveUntil = Math.max(u._gbTmveUntil || 0, now + ms);
        u.moveRange = Math.round((u._gbTmvePrev || 0) * u._gbTmveFactor * 100) / 100;
    }

    // 普攻命中后的装备结算(近战立即、远程稍后按血量差判定)
    function gbItemAfterHit(atk, target, before, dist) {
        if (!atk || atk._removing) return;
        const dealt = Math.max(0, Math.round(before - (target ? Math.max(0, target.currentHp) : 0)));
        // 吸血
        if (gbItemHas(atk, 'lifesteal') && dealt > 0) {
            atk.currentHp = Math.min(atk.maxHp || 1, (atk.currentHp || 0) + Math.max(1, Math.round(dealt * 0.25)));
            try { updateUnitHp(atk); } catch (e) {}
        }
        // 死亡之刃
        if (gbItemHas(atk, 'deathblade') && target && target.currentHp <= 0) {
            atk._dbStacks = (atk._dbStacks || 0) + 1;
            if (atk._dbStacks <= 3) atk.attack = Math.round((atk.attack + 2) * 10) / 10;
        }
        // 穿甲长枪:命中 3 格以外的目标,额外 +25% 伤害
        if (gbItemHas(atk, 'pike') && target && dealt > 0 && (dist || 0) > 3) {
            const extra = Math.max(1, Math.round(dealt * 0.25 * 10) / 10);
            target.currentHp -= extra;
            try { updateUnitHp(target); } catch (e) {}
            try { showCritText(target.row, target.col, '穿甲'); } catch (e) {}
            if (target.currentHp <= 0) { try { removeUnit(target); } catch (e) {} }
        }
        // 掠夺短刃:击杀后立刻多走 1 格 + 攻速 +20%(5 秒)
        if (gbItemHas(atk, 'raider') && target && target.currentHp <= 0) {
            atk._gbMoveAcc = (atk._gbMoveAcc || 0) + 1;
            gbTempAtkSpd(atk, 0.8, 5000);
            try { showCritText(atk.row, atk.col, '掠夺'); } catch (e) {}
        }
        // 迅捷弩:越打越快
        if (gbItemHas(atk, 'rapid')) {
            atk._rapidStacks = (atk._rapidStacks || 0) + 1;
            if (atk._rapidStacks <= 8) {
                atk._gbAtkInterval = Math.max(500, Math.round((atk._gbAtkInterval || GB_BASE_ATK_MS) * 0.95));
            }
        }
        // 鬼索:附带技能伤害
        if (gbItemHas(atk, 'guinsoo') && target && target.currentHp > 0) {
            target.currentHp -= 3;
            try { updateUnitHp(target); } catch (e) {}
            if (target.currentHp <= 0) { try { removeUnit(target); } catch (e) {} }
        }
        // 连弩炮:额外弹射目标最近的另一个敌人(50% 攻击伤害)
        if (gbItemHas(atk, 'crossbow') && target && !target._removing && target.currentHp > 0) {
            let t2 = null, best = Infinity;
            gameState.units.forEach(e => {
                if (!e || e === target || e === atk || e.team === atk.team) return;
                if (e._removing || e._gbHero || e.ghost || e.currentHp <= 0) return;
                if (isUnitUntargetable(e)) return;
                if (typeof gbSmokedFoe === 'function' && gbSmokedFoe(atk, e)) return;
                const d = Math.max(Math.abs(e.row - target.row), Math.abs(e.col - target.col));
                if (d < best) { best = d; t2 = e; }
            });
            if (t2) {
                const dmg = Math.max(1, Math.round((atk.attack || 1) * 0.5));
                t2.currentHp -= dmg;
                try { updateUnitHp(t2); } catch (e) {}
                try { showCritText(t2.row, t2.col, '弹射'); } catch (e) {}
                if (t2.currentHp <= 0) { try { removeUnit(t2); } catch (e) {} }
            }
        }
        if (!target || target._removing) return;
        // 哨戒甲:被普攻时让攻击者护甲 -1(3 秒)
        if (gbItemHas(target, 'sentry') && !atk._gbSentryDebuff) {
            atk._gbSentryDebuff = true;
            atk._gbSentryPrev = atk.armor || 0;
            atk.armor = (atk.armor || 0) - 1;
            atk._gbSentryUntil = Date.now() + 3000;
        }
        // 荆棘之甲:反弹
        if (gbItemHas(target, 'thorns') && dealt > 0) {
            atk.currentHp -= 2;
            try { updateUnitHp(atk); } catch (e) {}
            try { showCritText(atk.row, atk.col, '荆棘'); } catch (e) {}
            if (atk.currentHp <= 0) { try { removeUnit(atk); } catch (e) {} }
        }
        // 泰坦的坚决
        if (gbItemHas(target, 'titans') && target.currentHp > 0) {
            target._titanStacks = Math.min(8, (target._titanStacks || 0) + 1);
            target.attack = Math.round((target.attack + 1) * 10) / 10;
            target.armor = (target.armor || 0) + 1;
        }
        // 龙牙
        if (gbItemHas(target, 'dragonheal') && target.currentHp > 0) {
            target.currentHp = Math.min(target.maxHp || 1, target.currentHp + 1);
            try { updateUnitHp(target); } catch (e) {}
        }
    }

    // 拦一次普攻:按目标条件临时改攻击力(巨神杀手/狙击镜)
    (function gbHookItemAttack() {
        if (typeof window.attackUnit !== 'function' || window.attackUnit._gbItemHooked) return;
        const orig = window.attackUnit;
        const wrapped = function (target, skip) {
            if (!gameState.gbMode || skip) return orig.apply(this, arguments);
            const atk = gameState.selectedUnit;
            if (!atk || !target || atk._gbItemHitting) return orig.apply(this, arguments);
            atk._gbItemHitting = true;
            let mult = 1;
            const dist = Math.max(Math.abs(atk.row - target.row), Math.abs(atk.col - target.col));
            if (gbItemHas(atk, 'giant') && (target.maxHp || 1) > (atk.maxHp || 1)) mult *= 1.25;
            if (gbItemHas(atk, 'sniper') && dist > 3) mult *= 1 + 0.1 * (dist - 3);
            const backup = atk.attack;
            if (mult !== 1) atk.attack = Math.round(backup * mult * 10) / 10;
            const before = target.currentHp;
            let res;
            try { res = orig.apply(this, arguments); } catch (e) { res = false; }
            if (mult !== 1) atk.attack = backup;
            atk._gbItemHitting = false;
            // 远程伤害有子弹延迟,稍后再结算装备效果
            const delay = (atk.attackRange || 1) > 1 ? 260 : 0;
            if (delay) setTimeout(() => { try { gbItemAfterHit(atk, target, before, dist); } catch (e) {} }, delay);
            else { try { gbItemAfterHit(atk, target, before, dist); } catch (e) {} }
            return res;
        };
        wrapped._gbItemHooked = true;
        window.attackUnit = wrapped;
    })();

    // 施法后的装备结算
    function gbItemOnCast(u) {
        if (!u) return;
        if (gbItemHas(u, 'mithril')) gbTempAtkSpd(u, 0.75, 3000);   // 攻速 +25%,3 秒
        if (gbItemHas(u, 'storm')) gbTempMove(u, 1.3, 2000);        // 移速 +30%,2 秒
        if (gbItemHas(u, 'archangel')) u._gbSkillPct = (u._gbSkillPct || 0) + 0.2;
        if (gbItemHas(u, 'hexgun')) {
            u.currentHp = Math.min(u.maxHp || 1, (u.currentHp || 0) + 2);
            try { updateUnitHp(u); } catch (e) {}
        }
        if (gbItemHas(u, 'morello')) {
            gameState.units.forEach(e => {
                if (!e || e.team === u.team || e._removing || e._gbHero || e.ghost || e.currentHp <= 0) return;
                if (Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col)) > 2) return;
                e._gbBurnUntil = Date.now() + 3000;   // 莫雷洛:仍按每拍(380ms)扣 1 点
            });
        }
        if (gbItemHas(u, 'ludens')) {
            let tgt = null, best = Infinity;
            gameState.units.forEach(e => {
                if (!e || e.team === u.team || e._removing || e._gbHero || e.ghost || e.currentHp <= 0) return;
                const d = Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col));
                if (d < best) { best = d; tgt = e; }
            });
            if (tgt) {
                const splash = Math.max(1, Math.round((u.attack || 1) * 0.3));
                gameState.units.forEach(e => {
                    if (!e || e.team === u.team || e._removing || e._gbHero || e.ghost || e.currentHp <= 0) return;
                    if (Math.max(Math.abs(e.row - tgt.row), Math.abs(e.col - tgt.col)) > 1) return;
                    e.currentHp -= splash;
                    try { updateUnitHp(e); } catch (err) {}
                    if (e.currentHp <= 0) { try { removeUnit(e); } catch (err) {} }
                });
            }
        }
    }

    // 装备的持续效果(每拍跑一次)
    function gbItemTick() {
        const now = Date.now();
        gameState.units.forEach(u => {
            if (!u || u._removing || u._gbHero || u.currentHp <= 0) return;
            // 血手:血量低于 40% 时获得 20% 最大生命护盾(每场一次)
            if (gbItemHas(u, 'sterak') && !u._sterakUsed && u.currentHp <= (u.maxHp || 1) * 0.4) {
                u._sterakUsed = true;
                u._gbShield = Math.round((u.maxHp || 1) * 0.2);
                try { gbShieldVisual(u); } catch (e) {}
                try { showHeroDeployText(u, '血手护盾', '#e74c3c', 900); } catch (e) {}
            }
            // 狂徒铠甲
            if (gbItemHas(u, 'warmog')) {
                u._warmogAcc = (u._warmogAcc || 0) + GB_TICK_SEC;
                if (u._warmogAcc >= 1) {
                    u._warmogAcc -= 1;
                    const heal = Math.max(1, Math.round((u.maxHp || 1) * 0.02));
                    u.currentHp = Math.min(u.maxHp || 1, u.currentHp + heal);
                    try { updateUnitHp(u); } catch (e) {}
                }
            }
            // 石像鬼板甲:按相邻敌人重算护甲
            if (gbItemHas(u, 'gargoyle')) {
                let n = 0;
                gameState.units.forEach(e => {
                    if (!e || e.team === u.team || e._removing || e._gbHero || e.ghost || e.currentHp <= 0) return;
                    if (Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col)) <= 1) n++;
                });
                const base = (u._itemBase && u._itemBase.armor) || 0;
                const s = gbItemStats(u);
                u.armor = base + s.armor + n;
            }
            // 临时增益到期还原(秘银长剑 / 掠夺短刃 / 风暴之杖)
            if (u._gbTspdOn && now > (u._gbTspdUntil || 0)) {
                u._gbTspdOn = false;
                u._gbAtkInterval = u._gbTspdPrev || u._gbAtkInterval;
            }
            if (u._gbTmveOn && now > (u._gbTmveUntil || 0)) {
                u._gbTmveOn = false;
                u.moveRange = u._gbTmvePrev || u.moveRange;
            }
            // 哨戒甲:攻击者护甲 -1 到期还原
            if (u._gbSentryDebuff && now > (u._gbSentryUntil || 0)) {
                u._gbSentryDebuff = false;
                u.armor = (u._gbSentryPrev != null) ? u._gbSentryPrev : u.armor;
            }
            // 莫雷洛灃烧:每拍(380ms)扣 1 点,持续 3 秒(维持旧手感,不归实时 DoT 引擎管)
            if (u._gbBurnUntil && now < u._gbBurnUntil) {
                u.currentHp -= 1;
                try { updateUnitHp(u); } catch (e) {}
                if (u.currentHp <= 0) { try { removeUnit(u); } catch (e) {} }
            }
        });
    }

    // ---- 全产产实时持续伤害:火焰 / 燃烧 / 中毒 / 凋零 ----
    // 全产产是实时对战,普通模式那套「按回合结算」在这里不会推进,
    // 所以持续伤害统一按真实时间走:每 1 秒一跳,直接扣血(真伤,无视护甲)。
    const GB_DOT_MS = 1000;
    const GB_FLAME_GRACE = 420;   // 火焰收尾宽限:保证「每秒 1 跳」的最后一跳不被提前判死
    GB.flames = [];
    let gbFlameSeq = 0;

    // 在 (row,col) 生出一片火焰(默认 3×3),持续 ms 毫秒
    function gbAddFlame(owner, row, col, ms, radius, dmg) {
        const id = ++gbFlameSeq;
        GB.flames.push({ id, row, col, radius: radius || 1, until: Date.now() + (ms || 4000), team: owner ? owner.team : null, dmg: Math.max(1, Math.round(dmg || 1)), ownerKey: owner ? (owner._gbKey || owner._gbCardId || owner.id) : null });
        gbRenderFlames();
        return id;
    }

    function gbRenderFlames() {
        try {
            document.querySelectorAll('#gameBoard .gb-flame').forEach(e => e.remove());
            const now = Date.now();
            GB.flames.forEach(f => {
                if (!(f.until + GB_FLAME_GRACE > now)) return;
                const rad = f.radius || 1;
                for (let r = f.row - rad; r <= f.row + rad; r++) {
                    for (let c = f.col - rad; c <= f.col + rad; c++) {
                        if (typeof isValidPosition === 'function' && !isValidPosition(r, c)) continue;
                        const cellEl = gameState.board[r] && gameState.board[r][c];
                        if (!cellEl) continue;
                        const div = document.createElement('div');
                        div.className = 'gb-flame';
                        // 每格随机相位:火焰不同步,整片区域像真的在烧
                        div.style.setProperty('--fd', (-Math.random() * 1.1).toFixed(2) + 's');
                        div.style.setProperty('--fe', (-Math.random() * 1.5).toFixed(2) + 's');
                        cellEl.appendChild(div);
                    }
                }
            });
        } catch (e) {}
    }

    function gbClearFlames() {
        GB.flames = [];
        try { document.querySelectorAll('#gameBoard .gb-flame').forEach(e => e.remove()); } catch (e) {}
    }

    // 星级倍率(与卡面攻/血同一套:1★ ×1 / 2★ ×1.8 / 3★ ×3.2)
    // 注意:名字不能叫 gbStarMult —— game.js 里那个同名的按星级数字算,会互相覆盖
    function gbUnitStarMult(u) {
        const s = (u && u._gbStar) || 1;
        return STAR_MULT[s] || 1;
    }
    // 持续伤害按时长跑,但伤害值跟着升星走
    function gbStarScale(u, base) {
        const b = Math.max(1, Math.round(base || 1));
        const m = gbUnitStarMult(u);
        return Math.max(b, Math.round(b * m));
    }

    // 持续伤害打一跳(真伤,不经过护甲)
    function gbDotDamage(u, amount, label) {
        if (!u || u._removing || u.ghost || u._gbHero || u.currentHp <= 0) return;
        u.currentHp -= Math.max(1, Math.round(amount || 1));
        try { updateUnitHp(u); } catch (e) {}
        try { showCritText(u.row, u.col, label || '-1'); } catch (e) {}
        if (u.currentHp <= 0) { try { removeUnit(u); } catch (e) {} }
    }

    // 状态图(燃烧/中毒/凋零)与持续伤害同步:在的时候点亮,到点灭
    function gbDotVisual(u, kind, on) {
        try {
            if (kind === 'burn') {
                u.burnTurns = on ? 1 : 0;
                u.burnDamage = 1;
                updateBurnVisual(u);
            } else if (kind === 'wither') {
                u.witherTurns = on ? 1 : 0;
                updateWitherVisual(u);
            } else {
                const lv = on ? (((u._gbDots || {}).poison || {}).level || 1) : 0;
                u.poisonTurns = on ? 1 : 0;
                u.poisonLevel = lv;
                updatePoisonVisual(u);
            }
        } catch (e) {}
    }

    // 挂一个持续伤害:kind = burn(燃烧) / poison(中毒) / wither(凋零毒)
    function gbDotAdd(u, kind, ms, dmg, level) {
        if (!u || u._removing || u.ghost || u._gbHero || u.currentHp <= 0) return;
        if (!u._gbDots) u._gbDots = {};
        const now = Date.now();
        const until = now + (ms || 3000);
        const amount = Math.max(1, Math.round(dmg || 1));
        const cur = u._gbDots[kind];
        if (cur) {
            cur.until = Math.max(cur.until, until);
            cur.dmg = Math.max(cur.dmg || 1, amount);
            if (level) cur.level = Math.max(cur.level || 1, level);
            if (!cur.next) cur.next = now + GB_DOT_MS;
        } else {
            u._gbDots[kind] = { until, next: now + GB_DOT_MS, dmg: amount, level: level || 1 };
        }
        gbDotVisual(u, kind, true);
    }

    function gbDotEnd(u, kind) {
        if (!u || !u._gbDots) return;
        delete u._gbDots[kind];
        gbDotVisual(u, kind, false);
    }

    // 每秒跑一次:火焰区域伤害 + 燃烧/中毒/凋零
    function gbDotTick() {
        const now = Date.now();
        // 1) 火焰区域:范围内的敌人每秒 1 点真伤;走出范围或火焰熄灭 → 挂 3 秒燃烧
        if (GB.flames.length) {
            const alive = [];
            let expired = false;
            GB.flames.forEach(f => { if (f.until + GB_FLAME_GRACE > now) alive.push(f); else expired = true; });
            if (expired) { GB.flames = alive; gbRenderFlames(); }
        }
        gameState.units.forEach(u => {
            if (!u || u._removing || u.ghost || u._gbHero || u.currentHp <= 0) return;
            let inside = false, zdmg = 0;
            GB.flames.forEach(f => {
                if (f.team === u.team) return;
                if (f.until + GB_FLAME_GRACE <= now) return;
                if (Math.max(Math.abs(u.row - f.row), Math.abs(u.col - f.col)) <= (f.radius || 1)) {
                    inside = true;
                    zdmg = Math.max(zdmg, f.dmg || 1);
                }
            });
            if (inside) {
                u._gbFlameDmg = Math.max(u._gbFlameDmg || 1, zdmg || 1);
                if (!u._gbFlameNext) u._gbFlameNext = now + GB_DOT_MS;
                if (now >= u._gbFlameNext) {
                    u._gbFlameNext += GB_DOT_MS;
                    gbDotDamage(u, zdmg || 1, '灼烧');
                }
                u._gbWasInFlame = true;
            } else if (u._gbWasInFlame) {
                u._gbWasInFlame = false;
                u._gbFlameNext = 0;
                if (u.currentHp > 0) gbDotAdd(u, 'burn', 3000, u._gbFlameDmg || 1);
                u._gbFlameDmg = 0;
            }
        });
        // 2) 燃烧 / 中毒 / 凋零:各自每秒一跳(到点的那一跳也要打出来,再搞除状态)
        gameState.units.forEach(u => {
            if (!u || u._removing || u.ghost || !u._gbDots) return;
            Object.keys(u._gbDots).forEach(kind => {
                const d = u._gbDots[kind];
                if (!d) return;
                if (u.currentHp <= 0) return;
                if (now >= d.next) {
                    if (d.next <= d.until + 60) {
                        gbDotDamage(u, d.dmg, kind === 'burn' ? '燃烧' : (kind === 'wither' ? '凋零' : '中毒'));
                        d.next += GB_DOT_MS;
                    }
                }
                if (u._gbDots[kind] && d.next > d.until + 60) gbDotEnd(u, kind);
            });
        });
    }

    // 中毒每跳伤害:沿用原卡层数(1/2/5)
    function gbPoisonDmg(level) { return level >= 3 ? 5 : (level >= 2 ? 2 : 1); }

    // 供 game.js 调用(实时对战里替代按回合结算)
    window.gbApplyBurn = (u, ms, dmg) => gbDotAdd(u, 'burn', ms || 3000, dmg || 1);
    window.gbApplyPoison = (u, ms, dmg, level) => gbDotAdd(u, 'poison', ms || 3000, dmg || 1, level || 1);
    window.gbApplyWither = (u, ms) => gbDotAdd(u, 'wither', ms || 3000, 1);
    // 带升星缩放的版本:src 是施加毒/凋零的单位
    window.gbApplyPoisonFrom = (src, victim, level) => {
        const lv = level || 1;
        gbDotAdd(victim, 'poison', 5000, gbStarScale(src, gbPoisonDmg(lv)), lv);   // 全产产:吹箭毒每秒一跳、持续 5 秒
    };
    window.gbApplyWitherFrom = (src, victim) => {
        gbDotAdd(victim, 'wither', 3000, gbStarScale(src, 1));
    };
    // 马斑普攻/技能或喷火兵打出的燃烧:3 秒、每秒 1 点真伤(base 可覆盖为卡面值),重复命中刷新时长,伤害随星级
    window.gbApplyBurnFrom = (src, victim, base) => {
        gbDotAdd(victim, 'burn', 3000, gbStarScale(src, base || 1));
    };
    window.gbSaeedFlame = (owner, target) => (target ? gbAddFlame(owner, target.row, target.col, 4000, 1, gbStarScale(owner, 1)) : null);
    window.gbStarScale = gbStarScale;
    window.gbUnitStarMult = gbUnitStarMult;
    // 黑绝附身时要把装备属性重算到宿主身上(game.js 调用)
    window.gbApplyItemStats = gbApplyItemStats;
    window.gbDotTick = gbDotTick;
    window.gbClearFlames = gbClearFlames;
    window.gbPoisonDmg = gbPoisonDmg;

    // ---- 装备来源 ----
    const GB_BASE_ITEMS = GB_ITEM_LIST.filter(i => i.base).map(i => i.id);
    const GB_COMBO_ITEMS = GB_ITEM_LIST.filter(i => i.recipe).map(i => i.id);
    const GB_ITEM_ROUND = { 3: 1, 6: 1, 9: 1 };   // 选秀回合
    function gbRandomBaseList(n) {
        const out = [];
        for (let i = 0; i < (n || 1); i++) out.push(GB_BASE_ITEMS[Math.floor(Math.random() * GB_BASE_ITEMS.length)]);
        return out;
    }
    function gbGiveRandomBase(n) {
        gbRandomBaseList(n).forEach(id => gbBagAdd(id));
    }

    // 开局装备:2 件(有「开局装备」海克斯 3 件)
    function gbGrantStartItems() {
        const n = gbHasHex('startitems') ? 3 : 2;
        gbGiveRandomBase(n);
        // 开局礼包:再送 1 件随机合成装备
        if (gbHasHex('starterpack')) { try { gbGrantCombinedItem(true); } catch (e) {} }
    }

    // 选秀:8 名玩家各拿 1 件,血量低的先挑(玩家按血量顺序,这里简化为各自随机池)
    function gbCarouselItems() {
        const pool = [];
        const n = 8;
        for (let i = 0; i < n; i++) {
            pool.push(GB_BASE_ITEMS[Math.floor(Math.random() * GB_BASE_ITEMS.length)]);
        }
        // 混两件成品,像全产产的选秀
        const combos = GB_ITEM_LIST.filter(i => i.recipe);
        for (let i = 0; i < 2 && combos.length; i++) {
            pool[Math.floor(Math.random() * pool.length)] = combos[Math.floor(Math.random() * combos.length)].id;
        }
        return pool;
    }

    // 选秀牌池:八人军争 9 张、单挑 3 张(全从全产产卡池随机,不出已三星的卡)
    function gbCarouselCards() {
        const n = gbIs8p() ? 9 : 3;
        const pool = gbPoolCards().slice();
        const out = [];
        while (out.length < n && pool.length) {
            out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].id);
        }
        return out;
    }

    function gbCarEntryName(entry) {
        if (!entry) return '装备';
        if (entry.kind === 'card') {
            const c = (typeof cardLibrary !== 'undefined' ? cardLibrary : []).find(x => x.id === entry.id);
            return (c && c.name) || '卡牌';
        }
        return (gbItemDef(entry.id) || {}).name || '装备';
    }

    // 选秀一个格子(装备 / 卡牌共用)
    function gbCarEntryEl(entry, onPick) {
        if (!entry) return null;
        const el = document.createElement('div');
        if (entry.kind === 'card') {
            const card = (typeof cardLibrary !== 'undefined' ? cardLibrary : []).find(c => c.id === entry.id);
            if (!card) return null;
            el.className = 'gb-car-item card' + ((card.hero || card.rarity === 'gold') ? ' hero' : '') +
                (card.rainbow ? ' rainbow' : '');
            const _cst = gbDisplayStats(card, 1);
            el.innerHTML = '<div class="gb-car-art card-artwork art-' + (card.artwork || '') + '"></div>' +
                '<b><span class="gb-car-cost">' + gbCostOf(card) + '</span>' + card.name + '</b>' +
                '<p>攻 ' + _cst.atk + ' · 血 ' + _cst.hp + ' · 1★</p>' +
                gbTraitTagsHTML(card, 'gb-car-traits');
        } else {
            const d = gbItemDef(entry.id);
            if (!d) return null;
            el.className = 'gb-car-item' + (d.base ? ' base' : ' combo');
            el.innerHTML = '<span class="gb-car-ic" style="--ic:' + (d.color || '#7f8c8d') + '">' +
                gbItemIconHTML(entry.id, 26) + '</span>' +
                '<b>' + d.name + '</b><p>' + d.desc + '</p>';
        }
        el.addEventListener('click', () => onPick(entry, el));
        return el;
    }

    // 拿走选秀池里的一件东西:装备进背包,卡牌进上阵台(可能直接三合一)
    function gbCarouselTake(entry, quiet) {
        if (!entry) return;
        if (entry.kind === 'card') {
            gbAddCopies(entry.id, 1);
            try { gbRender(); } catch (e) {}
            if (!quiet) toast('选秀拿到了 ' + gbCarEntryName(entry) + ' 1★');
        } else {
            gbBagAdd(entry.id);
            gbRenderItems();
            if (!quiet) toast('选秀拿到了 ' + gbCarEntryName(entry));
        }
        try { playSfx('card_click'); } catch (e) {}
    }

    function gbBuildCarouselUI() {
        if (document.getElementById('gbCarousel')) return;
        const m = document.createElement('div');
        m.id = 'gbCarousel';
        m.className = 'gb-hex-modal hidden';
        m.innerHTML = '<div class="gb-hex-box">' +
            '<div class="gb-hex-slot" id="gbCarSlot"></div>' +
            '<div class="gb-hex-title">选秀 · 抢装备或卡牌</div>' +
            '<div class="gb-hex-sub">装备选一件、卡牌选一张 · 其他玩家同时挑选</div>' +
            '<div class="gb-pick-timer" id="gbCarTimer"></div>' +
            '<div class="gb-car-sec">装备</div>' +
            '<div class="gb-carousel" id="gbCarItems"></div>' +
            '<div class="gb-car-sec">卡牌</div>' +
            '<div class="gb-carousel" id="gbCarCards"></div></div>';
        document.body.appendChild(m);
    }

    function gbCloseCarousel() {
        const m = document.getElementById('gbCarousel');
        if (m) m.classList.add('hidden');
        gbPickTimerStop('car');
        GB._carOpen = false;
        GB._carPool = null;
        GB._carDeadline = 0;
        GB._carGotItem = false;
        GB._carGotCard = false;
    }

    function gbOpenCarousel() {
        if (GB._carOpen) return false;
        gbBuildCarouselUI();
        const m = document.getElementById('gbCarousel');
        const box = document.getElementById('gbCarItems');
        if (!m || !box) return false;
        const items = gbCarouselItems().map(id => ({ kind: 'item', id: id }));
        const cards = gbCarouselCards().map(id => ({ kind: 'card', id: id }));
        const pool = items.concat(cards);
        const cbox = document.getElementById('gbCarCards');
        box.innerHTML = '';
        if (cbox) cbox.innerHTML = '';
        const onPick = (entry, el) => {
            const isCard = entry.kind === 'card';
            // 装备、卡牌各只能选一个
            if (isCard ? GB._carGotCard : GB._carGotItem) { toast(isCard ? '卡牌已经选过了' : '装备已经选过了'); return; }
            gbCarouselTake(entry);
            const host = isCard ? cbox : box;
            if (host) host.querySelectorAll('.gb-car-item.picked').forEach(x => x.classList.remove('picked'));
            if (el) el.classList.add('picked');
            if (isCard) GB._carGotCard = true; else GB._carGotItem = true;
            if ((GB._carGotItem || !items.length) && (GB._carGotCard || !cards.length)) {
                setTimeout(() => {
                    if (!GB._carOpen) return;
                    gbCloseCarousel();
                    GB._carOpen = false;
                    GB._carPickedAt = Date.now();
                }, 280);
            }
        };
        items.forEach(entry => {
            const el = gbCarEntryEl(entry, onPick);
            if (el) box.appendChild(el);
        });
        if (cbox) cards.forEach(entry => {
            const el = gbCarEntryEl(entry, onPick);
            if (el) cbox.appendChild(el);
        });
        const slot = document.getElementById('gbCarSlot');
        if (slot) slot.textContent = '第 ' + GB.round + ' 回合选秀';
        m.classList.remove('hidden');
        GB._carOpen = true;
        GB._carPool = pool.slice();
        GB._carGotItem = false;
        GB._carGotCard = false;
        if (gbTimedMode()) {
            GB._carDeadline = Date.now() + GB_PICK_MS;
            gbPickTimerStart('car', GB._carDeadline, () => {
                if (!GB._carOpen) return;
                const list = GB._carPool || [];
                if (!list.length) { gbCloseCarousel(); return; }
                // 超时:装备、卡牌各随机拿一个
                const itemList = list.filter(e => e.kind === 'item');
                const cardList = list.filter(e => e.kind === 'card');
                const picks = [];
                if (!GB._carGotItem && itemList.length) picks.push(itemList[Math.floor(Math.random() * itemList.length)]);
                if (!GB._carGotCard && cardList.length) picks.push(cardList[Math.floor(Math.random() * cardList.length)]);
                if (!picks.length) { gbCloseCarousel(); return; }
                const nm = picks.map(gbCarEntryName).join(' + ');
                gbCloseCarousel();
                picks.forEach(x => gbCarouselTake(x, true));
                toast('时间到,自动拿了 ' + nm);
            });
        } else {
            GB._carDeadline = 0;
            const tel = document.getElementById('gbCarTimer');
            if (tel) { tel.textContent = '不限时 · 选好为止'; tel.classList.remove('warn'); }
        }
        // AI 选秀:每个 AI 同样各拿 1 件装备 + 1 张牌
        const aiItems = items.slice();
        const aiCards = cards.slice();
        const aiTakeFrom = list => list.length ? list.splice(Math.floor(Math.random() * list.length), 1)[0] : null;
        if (gbIs8p()) {
            (GB.players || []).forEach(p => {
                if (!p.alive || p.human) return;
                const cardPick = aiTakeFrom(aiCards);
                if (cardPick) { try { gbAiAddCard(p.army, cardPick.id); gbAiMergeArmy(p.army); } catch (e) {} }
                const itemPick = aiTakeFrom(aiItems);
                if (itemPick) {
                    if (!Array.isArray(p.items)) p.items = [];
                    p.items.push(itemPick.id);
                    gbAiAutoEquip(p);
                }
            });
        } else {
            // 单挑:两个人分 3 张牌,AI 拿走其中 1 张(单挑 AI 没有装备体系)
            const pick = aiTakeFrom(aiCards);
            if (pick) {
                try { gbAiAddCard(GB.aiArmy, pick.id); gbAiMergeArmy(GB.aiArmy); } catch (e) {}
            }
        }
        return true;
    }

    // 把 AI 的装备分配到最需要的单位上(优先上场阵容;近战偏防御、远程/高攻偏输出,能合成优先合成)
    function gbAiAutoEquip(p) {
        if (!p || !gbIs8p()) return;
        if (!Array.isArray(p.army) || !p.army.length) return;
        if (!Array.isArray(p.items)) p.items = [];
        if (Array.isArray(GB._aiReclaim) && GB._aiReclaim.length) {
            GB._aiReclaim.splice(0).forEach(x => p.items.push(x));
        }
        if (!p.items.length) return;
        const lineup = gbAiBestLineup(p.army, MAX_BOARD);
        const rest = p.army.filter(a => lineup.indexOf(a) < 0);
        gbAiEquipArmy(lineup.concat(rest), p.items);
    }

    // 战斗胜利:从对手身上抢一件装备
    function gbTryStealItem() {
        if (!gbIs8p() || GB.stealItems === false) return;
        const opp = gbPlayerById(GB.opponent);
        if (!opp || !opp.alive) return;
        if (Math.random() > 0.35) return;
        const holders = (opp.army || []).filter(a => Array.isArray(a.items) && a.items.length);
        if (!holders.length) return;
        const h = holders[Math.floor(Math.random() * holders.length)];
        const id = h.items.splice(Math.floor(Math.random() * h.items.length), 1)[0];
        if (!id) return;
        gbBagAdd(id);
        toast('从 ' + opp.name + ' 手里抢到 ' + ((gbItemDef(id) || {}).name || '装备'));
    }

    // ---- 装备台渲染 ----
    const GB_BAG_MAX = 20;
    function gbBag() {
        if (!Array.isArray(GB.itemBag)) GB.itemBag = [];
        // 回收暂存:装备台有空位就补进来(合成/下场时包满也不丢装备)
        if (Array.isArray(GB._itemStash) && GB._itemStash.length && GB.itemBag.length < GB_BAG_MAX) {
            while (GB._itemStash.length && GB.itemBag.length < GB_BAG_MAX) GB.itemBag.push(GB._itemStash.shift());
        }
        return GB.itemBag;
    }
    function gbItemMapOf(key) {
        if (!GB.itemMap) GB.itemMap = {};
        if (!Array.isArray(GB.itemMap[key])) GB.itemMap[key] = [];
        return GB.itemMap[key];
    }
    function gbBagAdd(id) {
        if (!id) return false;
        const bag = gbBag();
        if (bag.length >= GB_BAG_MAX) return false;
        bag.push(id);
        return true;
    }
    // 退回装备:装备台满时先暂存,腾出位置自动回来(绝不直接消失)
    function gbItemGiveBack(id) {
        if (!id) return false;
        if (gbBagAdd(id)) return true;
        if (!Array.isArray(GB._itemStash)) GB._itemStash = [];
        GB._itemStash.push(id);
        return false;
    }

    function gbRenderItems() {
        const box = document.getElementById('gbItems');
        if (!box) return;
        box.innerHTML = '';
        const bag = gbBag();
        for (let i = 0; i < GB_BAG_MAX; i++) {
            const slot = document.createElement('div');
            slot.className = 'gb-item-slot' + (bag[i] ? ' filled' : '');
            if (bag[i]) {
                const d = gbItemDef(bag[i]);
                slot.dataset.idx = String(i);
                slot.dataset.item = bag[i];
                slot.title = (d ? (d.name + ' · ' + d.desc) : bag[i]);
                if (d) {
                    slot.innerHTML = '<span class="gb-item-ic" style="--ic:' + (d.color || '#7f8c8d') + '">' +
                        gbItemIconHTML(bag[i], 16) + '</span>';
                }
            }
            box.appendChild(slot);
        }
    }

    // 棋子身上的装备角标
    // 关键:角标挂在单位元素内部(不是格子里),单位移动到哪它就跟着到哪,
    // 之前挂在格子上,单位一走动角标就留在原来的格子里。
    function gbAttachItemBadges(unit) {
        if (!unit || !gameState || !gameState.gbMode) return;
        if (unit.team !== 'red' || unit._gbHero || unit._removing) return;
        const el = document.querySelector('#gameBoard .unit[data-unit-id="' + unit.id + '"]');
        if (!el) return;
        // 重画单位会换掉整个元素,先把旧角标清掉避免叠加
        try { el.querySelectorAll('.gb-item-badges').forEach(e => e.remove()); } catch (e) {}
        const items = gbUnitItems(unit);
        if (!items.length) return;
        const wrap = document.createElement('div');
        wrap.className = 'gb-item-badges';
        items.forEach((id, idx) => {
            const d = gbItemDef(id);
            if (!d) return;
            const b = document.createElement('i');
            b.className = 'gb-item-badge';
            b.dataset.key = unit._gbKey || '';
            b.dataset.idx = String(idx);
            b.style.setProperty('--ic', d.color || '#7f8c8d');
            b.innerHTML = gbItemIconHTML(id, 9);
            b.title = d.name + ' · ' + d.desc;
            wrap.appendChild(b);
        });
        if (!wrap.childElementCount) return;
        el.appendChild(wrap);
    }
    window.gbAttachItemBadges = gbAttachItemBadges;

    function gbRenderItemBadges() {
        if (!gameState || !gameState.board) return;
        // 清掉历史遗留的格子级角标(旧版本挂在格子上)
        try { document.querySelectorAll('#gameBoard .cell > .gb-item-badges').forEach(e => e.remove()); } catch (e) {}
        (gameState.units || []).forEach(u => { try { gbAttachItemBadges(u); } catch (e) {} });
    }

    function gbSetUnitItems(unit, list) {
        if (!unit) return;
        unit._gbItems = list.slice();
        if (unit._gbKey && GB.itemMap) GB.itemMap[unit._gbKey] = list.slice();
    }

    // 装上一件装备(基础件会自动和身上另一件基础件合成)
    function gbEquipItem(unit, itemId) {
        if (!unit || unit._gbHero || unit._removing) return false;
        const d = gbItemDef(itemId);
        if (!d) return false;
        let list = gbUnitItems(unit).slice();
        // 合成:两件基础件凑配方
        if (d.base) {
            const pi = list.findIndex(id => { const o = gbItemDef(id); return o && o.base; });
            if (pi >= 0) {
                const combo = GB_RECIPES[[itemId, list[pi]].slice().sort().join('+')];
                if (combo) {
                    list.splice(pi, 1);
                    list.push(combo);
                    gbSetUnitItems(unit, list);
                    try { gbApplyItemStats(unit); } catch (e) {}
                    try { gbRenderItemBadges(); } catch (e) {}
                    toast('合成:' + GB_ITEMS[combo].name);
                    try { if (typeof playSfx === 'function') playSfx('card_merge'); } catch (e) {}
                    return true;
                }
            }
        }
        if (list.length >= gbItemSlots(unit)) { toast('装备栏已满'); return false; }
        list.push(itemId);
        gbSetUnitItems(unit, list);
        try { gbApplyItemStats(unit); } catch (e) {}
        try { gbRenderItemBadges(); } catch (e) {}
        return true;
    }

    // 卸下一件(回装备台)
    function gbUnequipItem(unit, idx) {
        const list = gbUnitItems(unit).slice();
        if (idx < 0 || idx >= list.length) return false;
        if (gbBag().length >= GB_BAG_MAX) { toast('装备台已满,先清一下'); return false; }
        const [id] = list.splice(idx, 1);
        gbSetUnitItems(unit, list);
        gbBagAdd(id);
        // 重算:没有装备时把基线还原
        if (!list.length) {
            try { gbApplyItemStats(unit); } catch (e) {}
        } else {
            try { gbApplyItemStats(unit); } catch (e) {}
        }
        try { gbRenderItems(); } catch (e) {}
        try { gbRenderItemBadges(); } catch (e) {}
        toast('已卸下 ' + ((gbItemDef(id) || {}).name || ''));
        return true;
    }

    // ---- 装备拖拽 ----
    function gbUnitAtPoint(x, y) {
        const el = document.elementFromPoint(x, y);
        const cell = el && el.closest ? el.closest('#gameBoard .cell') : null;
        if (!cell) return null;
        const r = parseInt(cell.dataset.row, 10);
        const c = parseInt(cell.dataset.col, 10);
        return gameState.units.find(u => u.row === r && u.col === c && u.team === 'red' && !u._removing && !u._gbHero) || null;
    }

    // 两件装备能否合成:能就返回合成后的装备 id
    function gbItemCombo(a, b) {
        if (!a || !b) return null;
        const da = gbItemDef(a), db2 = gbItemDef(b);
        if (!da || !db2 || !da.base || !db2.base) return null;
        return GB_RECIPES[[a, b].slice().sort().join('+')] || null;
    }

    function gbInitItemDrag() {
        // 全局只绑一次:以前每开一局都会再绑一套 pointer 监听,
        // 开过几局后一次拖拽会被多个监听同时处理 → 一口气把好几件装备都装上去
        if (gbInitItemDrag._bound) return;
        gbInitItemDrag._bound = true;
        let drag = null;
        let ghost = null;
        let moved = false;
        let sx = 0, sy = 0;
        let mergeIdx = null;      // 当前悬停的可合成目标槽位
        let previewEl = null;     // 合成预览浮层
        let previewCombo = null;  // 预览当前展示的合成结果(相同就不重建 DOM)
        const hidePreview = () => {
            if (previewEl && previewEl.parentNode) previewEl.parentNode.removeChild(previewEl);
            previewEl = null;
            previewCombo = null;
        };
        const clearMergeHint = () => {
            mergeIdx = null;
            document.querySelectorAll('#gbItems .gb-item-slot.gb-merge-target').forEach(e => e.classList.remove('gb-merge-target'));
            hidePreview();
        };
        const showMergePreview = (itemId, x, y) => {
            const d = gbItemDef(itemId);
            if (!d) return;
            if (!previewEl || previewCombo !== itemId) {
                hidePreview();
                previewEl = document.createElement('div');
                previewEl.className = 'gb-item-preview';
                document.body.appendChild(previewEl);
                previewCombo = itemId;
                previewEl.innerHTML = '<div class="gb-item-preview-hd" style="--ic:' + (d.color || '#7f8c8d') + '">' +
                    '<span class="gb-item-ic">' + gbItemIconHTML(itemId, 18) + '</span>' +
                    '<b>' + d.name + '</b><em>可合成</em></div>' +
                    '<div class="gb-item-preview-desc">' + (d.desc || '') + '</div>';
            }
            const w = 190, h = previewEl.offsetHeight || 70;
            let px = x + 18, py = y + 18;
            if (px + w > window.innerWidth - 8) px = x - w - 14;
            if (py + h > window.innerHeight - 8) py = y - h - 14;
            previewEl.style.left = Math.max(6, px) + 'px';
            previewEl.style.top = Math.max(6, py) + 'px';
        };
        const overBag = (x, y) => {
            const b = document.getElementById('gbItems');
            if (!b) return false;
            const r = b.getBoundingClientRect();
            return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
        };
        const cleanup = () => {
            if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
            ghost = null;
            clearMergeHint();
            document.querySelectorAll('#gameBoard .cell.gb-item-hover').forEach(e => e.classList.remove('gb-item-hover'));
            const bagEl = document.getElementById('gbItems');
            if (bagEl) bagEl.classList.remove('drop-target');
            drag = null; moved = false;
            GB._dragEndAt = Date.now();
        };
        document.addEventListener('pointerdown', (ev) => {
            // 装备在对局中随时可拖(准备阶段 + 战斗阶段都行)
            if (!GB.active) return;
            if (GB.phase !== 'prep' && GB.phase !== 'combat') return;
            const badge = ev.target && ev.target.closest ? ev.target.closest('#gameBoard .gb-item-badge') : null;
            if (badge) {
                const cell = badge.closest('.cell');
                if (!cell) return;
                const r = parseInt(cell.dataset.row, 10), c = parseInt(cell.dataset.col, 10);
                const unit = gameState.units.find(u => u.row === r && u.col === c && u.team === 'red' && !u._removing);
                if (!unit) return;
                drag = { unit: unit, idx: parseInt(badge.dataset.idx, 10), el: badge };
                sx = ev.clientX; sy = ev.clientY; moved = false;
                ev.stopPropagation();
                ev.preventDefault();
                return;
            }
            const slot = ev.target && ev.target.closest ? ev.target.closest('#gbItems .gb-item-slot.filled') : null;
            if (slot) {
                drag = { bagIdx: parseInt(slot.dataset.idx, 10), el: slot };
                sx = ev.clientX; sy = ev.clientY; moved = false;
                ev.preventDefault();
            }
        }, true);
        document.addEventListener('pointermove', (ev) => {
            if (!drag) return;
            if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 6) return;
            if (!moved) {
                moved = true;
                ghost = drag.el.cloneNode(true);
                ghost.classList.add('gb-drag-ghost');
                ghost.style.width = '28px';
                ghost.style.height = '28px';
                ghost.style.lineHeight = '28px';
                document.body.appendChild(ghost);
            }
            if (ghost) { ghost.style.left = (ev.clientX - 14) + 'px'; ghost.style.top = (ev.clientY - 14) + 'px'; }
            document.querySelectorAll('#gameBoard .cell.gb-item-hover').forEach(e => e.classList.remove('gb-item-hover'));
            const u = gbUnitAtPoint(ev.clientX, ev.clientY);
            if (u && gameState.board[u.row] && gameState.board[u.row][u.col]) {
                gameState.board[u.row][u.col].classList.add('gb-item-hover');
            }
            const bagEl = document.getElementById('gbItems');
            if (bagEl) bagEl.classList.toggle('drop-target', overBag(ev.clientX, ev.clientY));
            // 装备栏内拖到另一件装备:能合成则高亮并预览合成后的装备
            document.querySelectorAll('#gbItems .gb-item-slot.gb-merge-target').forEach(e => e.classList.remove('gb-merge-target'));
            mergeIdx = null;
            let _mergeShown = false;
            if (drag.bagIdx !== undefined) {
                const hoverEl = document.elementFromPoint(ev.clientX, ev.clientY);
                const slotEl = hoverEl && hoverEl.closest ? hoverEl.closest('#gbItems .gb-item-slot.filled') : null;
                if (slotEl && slotEl !== drag.el) {
                    const otherIdx = parseInt(slotEl.dataset.idx, 10);
                    const bag = gbBag();
                    const combo = gbItemCombo(bag[drag.bagIdx], bag[otherIdx]);
                    if (combo) {
                        mergeIdx = otherIdx;
                        slotEl.classList.add('gb-merge-target');
                        showMergePreview(combo, ev.clientX, ev.clientY);
                        _mergeShown = true;
                    }
                }
            }
            if (!_mergeShown) hidePreview();
            ev.preventDefault();
        }, true);
        document.addEventListener('pointerup', (ev) => {
            if (!drag) return;
            const wasMoved = moved;
            const d = drag;
            const onBag = overBag(ev.clientX, ev.clientY);
            const target = gbUnitAtPoint(ev.clientX, ev.clientY);
            const comboIdx = mergeIdx;
            cleanup();
            if (!wasMoved) return;
            const bag = gbBag();
            if (d.bagIdx !== undefined) {
                const id = bag[d.bagIdx];
                if (!id) return;
                // 装备栏内两件合成
                if (comboIdx != null && comboIdx !== d.bagIdx) {
                    const other = bag[comboIdx];
                    const combo = gbItemCombo(id, other);
                    if (combo && bag[d.bagIdx] === id && bag[comboIdx] === other) {
                        const hi = Math.max(d.bagIdx, comboIdx), lo = Math.min(d.bagIdx, comboIdx);
                        bag.splice(hi, 1);
                        bag.splice(lo, 1);
                        bag.push(combo);
                        gbRenderItems();
                        const cd = gbItemDef(combo);
                        toast('合成:' + (cd ? cd.name : combo));
                        try { if (typeof playSfx === 'function') playSfx('card_merge'); } catch (e) {}
                        return;
                    }
                }
                if (!target) return;
                if (bag[d.bagIdx] !== id) return;   // 背包已被其他操作改过,不再重复装
                if (gbEquipItem(target, id)) {
                    bag.splice(d.bagIdx, 1);
                    gbRenderItems();
                    try { if (typeof playSfx === 'function') playSfx('card_click'); } catch (e) {}
                }
                return;
            }
            if (d.unit) {
                const items = gbUnitItems(d.unit);
                const id = items[d.idx];
                if (!id) return;
                if (target && target !== d.unit) {
                    if (gbEquipItem(target, id)) {
                        const list = gbUnitItems(d.unit).slice();
                        list.splice(d.idx, 1);
                        gbSetUnitItems(d.unit, list);
                        try { gbApplyItemStats(d.unit); } catch (e) {}
                        gbRenderItemBadges();
                    }
                    return;
                }
                if (onBag || target === d.unit) { gbUnequipItem(d.unit, d.idx); return; }
            }
        }, true);
        document.addEventListener('pointercancel', () => { if (drag) cleanup(); }, true);
    }

    // ---------- 入口 ----------
    window.gbRoundNow = () => GB.round;
    window.gbWarlordRoundBuff = gbWarlordRoundBuff;
    window.startGbGame = startGbGame;
    window.gbStartCombat = gbStartCombat;
    window.gbExit = gbExit;
    window.gbBuy = gbBuy;
    window.gbPickBench = gbPickBench;
    window.gbRefreshShop = gbRefreshShop;
    window.gbOnUnitDeath = gbOnUnitDeath;
    window.gbNurseHeal = gbNurseHeal;
    window.gbCcMs = gbCcMs;
    window.gbCellSmoked = gbCellSmoked;
    window.gbHexDamageAdjust = gbHexDamageAdjust;
    window.__gbDebug = { tick: gbTick, del: gbDeleteUnit, toBench: gbReturnToBench, expire: gbExpireTimedEffects, newShop: gbNewShop, pool: gbPoolCards, costOf: gbCostOf, starMult: STAR_MULT, itemList: GB_ITEM_LIST, itemIcon: gbItemIconHTML, stepMove: gbStepMove, tryAttack: gbTryAttack, place: gbPlaceUnit, bench: gbBenchEntries, fit: gbFit, board: gbInitBoard, cast: gbAutoCast, skills: GB_SKILLS, front: gbFrontFoe, near: gbNearestFoe, castSkill: gbCastSkill, shapeScore: gbShapeScore, bestStand: gbBestStand, stepCells: gbStepCells,
        hexOffer: gbMaybeOfferHex, hexTake: gbTakeHex, hexList: GB_HEXES, hexHas: gbHasHex,
        hexClose: gbCloseHexModal, hexStats: gbApplyHexStatsAll, hexRefresh: gbRefreshHexState,
        maxBench: gbMaxBench, radius: gbSkillRadius, traits: gbApplyTraits, traitCount: gbTraitCount,
        nextRound: gbNextRound, finishRound: gbFinishRound, clone: gbHexClone, shelter: gbHexShelter,
        roundStart: gbHexRoundStart, twinclone: gbHexTwinClone, armory: gbHexArmory, whetstone: gbHexWhetstone,
        timesplit: gbHexTimesplit, grantCombined: gbGrantCombinedItem, freeBench: gbFreeBench, sellBench: gbSellBenchEntry,
        renderTraits: gbRenderTraits, traitCount: gbTraitCount, traitTier: gbTraitTier, traits: GB_TRAITS,
        zetsuPossess: gbZetsuAutoPossess, zetsuJump: gbZetsuJumpBoom, zetsuScore: gbZetsuScore,
        nurseHeal: gbNurseHeal, atkBase: gbAtkBase, eagleTick: gbEagleTick, eagleBestCell: gbEagleBestCell,
        scaledCard: gbScaledCard, kiwiTick: gbKiwiTick, kiwiBest: gbKiwiBestCell, kiwiRadius: gbKiwiRadius,
        iceCast: gbEliteIceCast, iceTick: gbEliteIceTick, yjTick: gbYjTick, ccMs: gbCcMs,
        nearestFoe: gbNearestFoe, smokedFoe: gbSmokedFoe, cellSmoked: gbCellSmoked,
        applyItems: gbApplyItemStats, itemStats: gbItemStats, itemOnCast: gbItemOnCast, itemAfterHit: gbItemAfterHit,
        itemTick: gbItemTick, itemHas: gbItemHas, tempAtkSpd: gbTempAtkSpd, tempMove: gbTempMove, atkIvFix: gbApplyCardAtkInterval, cardTweaks: gbApplyCardGbTweaks,
        bcMap: () => GB.bcMap, round: () => GB.round, used: () => GB.used, warlordBuff: gbWarlordRoundBuff,
        simBattle: gbSimBattle, resolvePairs: gbResolveAiPairs, players: () => GB.players, grow: gbArmyGrow,
        popCount: gbPopCount, popUnits: gbPopUnits, popKey: gbPopKeyOf,
        saeedReady: gbSaeedSquadReady, saeedCast: gbSaeedSquadCast,
        heliFire: gbHeliFire, heliTargets: gbHeliRocketTargets,
        beeHormone: gbBeeHormone, beeTick: gbBeeTick, beeDarts: u => (u && u._beeDarts) || 0,
        items: GB_ITEMS, itemBag: () => GB.itemBag, bagAdd: gbBagAdd, equip: gbEquipItem,
        unequip: gbUnequipItem, itemStats: gbApplyAllItemStats, carousel: gbOpenCarousel,
        unitItems: gbUnitItems, itemSlots: gbItemSlots, steal: gbTryStealItem,
        itemHit: gbItemAfterHit, itemCast: gbItemOnCast, renderItems: gbRenderItems, aiPlace: gbAiPlaceUnits,
        renderBadges: gbRenderItemBadges,
        setRound: r => { GB.round = r; }, round: () => GB.round,
        setMode: m => { GB.mode = m; }, setOpp: id => { GB.opponent = id; }, used: () => GB.used,
        aiArmy: () => GB.aiArmy, aiBag: () => GB.aiItemBag, rosterRound: gbAiRosterRound,
        buyCopies: gbAiBuyCopies, merge: gbAiMergeArmy, lineup: gbAiBestLineup, aiEquip: p => gbAiAutoEquip(p),
        copies: () => GB.copies, reconcile: gbReconcileDeployed, itemMap: () => GB.itemMap, stash: () => GB._itemStash,
        addCopies: gbAddCopies, bag: () => gbBag(), shop: () => GB.shop, maxed: id => gbCardMaxed(id),
        gold: () => GB.gold, setGold: v => { GB.gold = v; } };

    document.addEventListener('DOMContentLoaded', () => {
        const gbBtn = $('gbBtn');
        if (gbBtn) gbBtn.addEventListener('click', () => {
            const modeSelect = $('modeSelectScreen');
            if (modeSelect) modeSelect.classList.add('hidden');
            const gbMode = $('gbModeScreen');
            if (gbMode) gbMode.classList.remove('hidden');
        });
        const back = $('gbModeBackBtn');
        if (back) back.addEventListener('click', () => {
            const gbMode = $('gbModeScreen');
            if (gbMode) gbMode.classList.add('hidden');
            const modeSelect = $('modeSelectScreen');
            if (modeSelect) modeSelect.classList.remove('hidden');
        });
        const pve = $('gbPveBtn');
        if (pve) pve.addEventListener('click', () => {
            const sub = $('gbSubMode');
            if (sub) sub.classList.remove('hidden');
        });
        const soloBtn = $('gbSoloBtn');
        if (soloBtn) soloBtn.addEventListener('click', () => {
            const sub = $('gbSubMode');
            if (sub) sub.classList.add('hidden');
            startGbGame('pve');
        });
        const eightBtn = $('gbEightBtn');
        if (eightBtn) eightBtn.addEventListener('click', () => {
            const sub = $('gbSubMode');
            if (sub) sub.classList.add('hidden');
            startGbGame('pvp8');
        });
        const subClose = $('gbSubClose');
        if (subClose) subClose.addEventListener('click', () => {
            const sub = $('gbSubMode');
            if (sub) sub.classList.add('hidden');
        });
        const pvp = $('gbPvpBtn');
        if (pvp) pvp.addEventListener('click', () => {
            const tip = $('gbPvpTip');
            if (tip) tip.classList.remove('hidden');
        });
        const closeTip = $('gbPvpTipClose');
        if (closeTip) closeTip.addEventListener('click', () => {
            const tip = $('gbPvpTip');
            if (tip) tip.classList.add('hidden');
        });
        const pvpGo = $('gbPvpGoBtn');
        if (pvpGo) pvpGo.addEventListener('click', () => {
            const tip = $('gbPvpTip');
            if (tip) tip.classList.add('hidden');
            startGbGame('pvp');
        });
        const ready = $('gbReadyBtn');
        if (ready) ready.addEventListener('click', gbStartCombat);
        const refresh = $('gbRefreshBtn');
        if (refresh) refresh.addEventListener('click', gbRefreshShop);
        const xp = $('gbXpBtn');
        if (xp) xp.addEventListener('click', gbBuyLevel);
        const exit = $('gbExitBtn');
        if (exit) exit.addEventListener('click', gbExit);
        const again = $('gbAgainBtn');
        if (again) again.addEventListener('click', () => {
            const box = $('gbResult');
            if (box) box.classList.add('hidden');
            startGbGame(GB.mode);
        });
        const backHome = $('gbHomeBtn');
        if (backHome) backHome.addEventListener('click', gbExit);
        let gbResizeTimer = null;
        window.addEventListener('resize', () => {
            if (!GB.active) return;
            clearTimeout(gbResizeTimer);
            gbResizeTimer = setTimeout(gbFit, 120);
        });
    });
})();
