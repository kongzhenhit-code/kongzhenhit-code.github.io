(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  };

  /* ============ 1. 导航 / 进度 / 回顶 / 当前区块高亮 ============ */
  function initNav() {
    var nav = $('#nav'), burger = $('#burger'), navLinks = $('#navLinks');
    var progress = $('#progress'), toTop = $('#toTop');
    if (!nav) return;

    function onScroll() {
      var y = window.scrollY || window.pageYOffset || 0;
      nav.classList.toggle('scrolled', y > 30);
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      if (progress) progress.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
      if (toTop) toTop.classList.toggle('show', y > 640);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    function closeMenu() {
      nav.classList.remove('open');
      if (burger) burger.setAttribute('aria-expanded', 'false');
    }
    if (burger) {
      burger.addEventListener('click', function () {
        var open = nav.classList.toggle('open');
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
    if (navLinks) {
      navLinks.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('a')) closeMenu();
      });
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); });

    var ids = ['home', 'about', 'capabilities', 'projects', 'honors', 'career', 'terminal', 'contact'];
    var map = {};
    $$('.nav-links a[href^="#"]').forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var secs = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if ('IntersectionObserver' in window && secs.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && map[en.target.id]) {
            for (var k in map) map[k].classList.remove('active');
            map[en.target.id].classList.add('active');
          }
        });
      }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
      secs.forEach(function (s) { io.observe(s); });
    }
  }

  /* ============ 2. 背景粒子网络 ============ */
  function initParticles() {
    var canvas = $('#bg');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);
    var nodes = [], raf = null, running = false;
    var mouse = { x: -9999, y: -9999, active: false };
    var COLORS = ['61,232,255', '79,157,255', '139,92,246', '62,242,161'];

    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      var target = Math.max(34, Math.min(100, Math.round((W * H) / 17500)));
      nodes = [];
      for (var i = 0; i < target; i++) {
        nodes.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.32, vy: (Math.random() - 0.5) * 0.32,
          r: Math.random() * 1.6 + 1,
          c: COLORS[(Math.random() * COLORS.length) | 0],
          p: Math.random() * Math.PI * 2
        });
      }
    }

    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      var LINK = W < 700 ? 105 : 150;
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i];
        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j];
          var dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            var al = (1 - Math.sqrt(d2) / LINK) * 0.2;
            ctx.strokeStyle = 'rgba(' + a.c + ',' + al.toFixed(3) + ')';
            ctx.lineWidth = 0.6;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        if (mouse.active) {
          var mdx = a.x - mouse.x, mdy = a.y - mouse.y, md = Math.sqrt(mdx * mdx + mdy * mdy);
          if (md < 190) {
            ctx.strokeStyle = 'rgba(61,232,255,' + ((1 - md / 190) * 0.3).toFixed(3) + ')';
            ctx.lineWidth = 0.7;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
          }
        }
      }
      for (var k = 0; k < nodes.length; k++) {
        var n = nodes[k];
        var tw = 0.55 + 0.45 * Math.sin((t || 0) * 0.001 + n.p);
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + n.c + ',' + (0.5 + 0.4 * tw).toFixed(3) + ')';
        ctx.fill();
        if (n.r > 2.1) {
          ctx.beginPath(); ctx.arc(n.x, n.y, n.r * 3.2, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(' + n.c + ',.06)'; ctx.fill();
        }
      }
    }

    function step(t) {
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx; n.y += n.vy;
        if (n.x < -20) n.x = W + 20; if (n.x > W + 20) n.x = -20;
        if (n.y < -20) n.y = H + 20; if (n.y > H + 20) n.y = -20;
      }
      draw(t);
      raf = requestAnimationFrame(step);
    }
    function start() {
      if (reduced || !ctx) { resize(); draw(0); return; }
      if (running) return;
      running = true; raf = requestAnimationFrame(step);
    }
    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = null;
    }
    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { resize(); if (reduced) draw(0); }, 180);
    });
    window.addEventListener('pointermove', function (e) {
      mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = e.pointerType !== 'touch';
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { mouse.active = false; });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    resize(); start();
  }

  /* ============ 3. 关键词跑马灯 ============ */
  function initTicker() {
    var track = $('#tickerTrack');
    if (!track) return;
    var words = ['AI FOR SECURITY', '白盒静态分析', 'IFDS', '污点追踪', '自研 IR', '字节码 × AST', 'CodeQL', 'Clang 二次开发', 'Java 插桩', 'ATT&CK', 'OctoPus 框架', 'ISO/SAE 21434', '整车网络安全', '鸿蒙上架检测', 'aarch64 IoT', '机器学习 WAF', 'OWASP TOP10', 'SDL · STRIDE', '渗透测试', '护网行动', '8× CVE', 'CAISP'];
    var html = words.map(function (w) { return '<span>' + w + '</span>'; }).join('');
    track.innerHTML = html + html;
  }

  /* ============ 4. 数字滚动 ============ */
  function initCounters() {
    var els = $$('[data-count]');
    if (!els.length) return;
    function run(el) {
      var target = parseInt(el.getAttribute('data-count'), 10) || 0;
      if (reduced) { el.textContent = String(target); return; }
      var t0 = performance.now(), dur = 1500;
      function tick(now) {
        var p = Math.min(1, (now - t0) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(target * e));
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    if ('IntersectionObserver' in window && !reduced) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { run(en.target); io.unobserve(en.target); }
        });
      }, { threshold: 0.4 });
      els.forEach(function (el) { io.observe(el); });
    } else {
      els.forEach(run);
    }
  }

  /* ============ 5. Hero 角色逐字打字 ============ */
  function initTyped() {
    var el = $('#typed');
    if (!el) return;
    var phrases = [
      'AI for Security · 用 AI 持续发现系统高危漏洞',
      '自研白盒引擎 · 字节码 / AST / IR / IFDS / 污点追踪',
      '整车网络安全 · ISO/SAE 21434 · 上线零信息安全缺陷',
      'CodeQL / Clang 二次开发 · Java 插桩 · 安全左移',
      'whoami → 14 年技术生涯 · 12 年安全攻防一线'
    ];
    if (reduced) { el.textContent = phrases[0]; return; }
    var pi = 0, ci = 0, deleting = false;
    function tick() {
      var cur = phrases[pi];
      if (!deleting) {
        ci++;
        el.textContent = cur.slice(0, ci);
        if (ci >= cur.length) { deleting = true; setTimeout(tick, 2100); return; }
        setTimeout(tick, 52 + Math.random() * 46);
      } else {
        ci -= 2;
        if (ci <= 0) {
          ci = 0; deleting = false; pi = (pi + 1) % phrases.length;
          el.textContent = '';
          setTimeout(tick, 380); return;
        }
        el.textContent = cur.slice(0, ci);
        setTimeout(tick, 22);
      }
    }
    setTimeout(tick, 700);
  }

  /* ============ 6. Hero 终端启动动画 ============ */
  function initBoot() {
    var el = $('#bootLog');
    if (!el) return;
    var BW = 40;
    var top = ' ╔' + new Array(BW + 1).join('═') + '╗';
    var midText = '   K O N G  Z H E N  //  S E C  ×  A I  ';
    if (midText.length < BW) midText += new Array(BW - midText.length + 1).join(' ');
    var mid = ' ║' + midText + '║';
    var bot = ' ╚' + new Array(BW + 1).join('═') + '╝';
    var div = '  ' + new Array(BW + 1).join('─');
    var lines = [
      { cls: 'c-cmd', text: '➜  ~ ssh visitor@kongzhen' },
      { cls: 'c-dim', text: '[+] secure channel established · AES-256-GCM · fingerprint verified', fast: true },
      { cls: 'c-cmd', text: '➜  ~ neofetch --profile' },
      { cls: '', text: '' },
      { cls: 'c-cy', text: top, fast: true },
      { cls: 'c-cy', text: mid, fast: true },
      { cls: 'c-cy', text: bot, fast: true },
      { cls: 'c-wh', text: '  kongzhen@hatface' },
      { cls: 'c-dim', text: div, fast: true },
      { cls: '', text: '  OS      · 网络安全 & AI 安全开发工程师' },
      { cls: '', text: '  Host    · 华为 · 数据通信产品线 (2019 → 至今)' },
      { cls: '', text: '  Kernel  · 14 年技术生涯 / 12 年安全攻防一线' },
      { cls: '', text: '  Shell   · AI × 白盒 × 攻防 × 车规合规' },
      { cls: '', text: '  Vulns   · 8 CVE credits · nginx credited' },
      { cls: '', text: '  Certs   · CAISP · 华为 5 领域专业级认证' },
      { cls: '', text: '  Repo    · gitee.com/flycat/qiuyehaitang' },
      { cls: '', text: '  Uptime  · since 2012.07' },
      { cls: '', text: '' },
      { cls: 'c-cmd', text: '[✓] access granted — 向下滚动，或输入 help 探索终端 ↓' }
    ];

    if (reduced) {
      el.innerHTML = lines.map(function (l) {
        return '<span class="' + l.cls + '">' + esc(l.text) + '</span>';
      }).join('\n');
      return;
    }

    el.innerHTML = '';
    var idx = 0;
    function nextLine() {
      if (idx >= lines.length) {
        var cur = document.createElement('span');
        cur.className = 'term-cursor';
        el.appendChild(document.createTextNode(' '));
        el.appendChild(cur);
        return;
      }
      var l = lines[idx++];
      var span = document.createElement('span');
      if (l.cls) span.className = l.cls;
      el.appendChild(span);
      el.appendChild(document.createTextNode('\n'));
      var text = l.text, i = 0, speed = l.fast ? 1.5 : 5.5;
      if (!text) { setTimeout(nextLine, 40); return; }
      (function typeChar() {
        if (i >= text.length) { setTimeout(nextLine, l.fast ? 30 : 75); return; }
        i++;
        span.textContent = text.slice(0, i);
        el.scrollTop = el.scrollHeight;
        setTimeout(typeChar, speed);
      })();
    }
    setTimeout(nextLine, 350);
  }

  /* ============ 7. 能力雷达 ============ */
  function initRadar() {
    var svg = $('#radar');
    if (!svg) return;
    var data = [
      { label: 'AI for Security', v: 96 },
      { label: '白盒静态分析', v: 95 },
      { label: '安全工具工程', v: 93 },
      { label: '渗透与攻防', v: 92 },
      { label: '安全架构与合规', v: 90 },
      { label: '车联网与 IoT', v: 88 }
    ];
    var cx = 230, cy = 222, R = 126, N = data.length, rings = 4;
    function pt(i, r) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / N;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    }
    function poly(points) {
      return points.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    }
    var html = '<defs>' +
      '<linearGradient id="radarFill" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#3de8ff" stop-opacity=".42"/>' +
      '<stop offset="1" stop-color="#8b5cf6" stop-opacity=".34"/></linearGradient>' +
      '<linearGradient id="radarStroke" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#3de8ff"/><stop offset="1" stop-color="#a78bfa"/></linearGradient>' +
      '</defs>';
    for (var r = 1; r <= rings; r++) {
      var ringPts = [];
      for (var i = 0; i < N; i++) ringPts.push(pt(i, R * r / rings));
      html += '<polygon class="ring' + (r === rings ? ' outer' : '') + '" points="' + poly(ringPts) + '"/>';
    }
    for (var s = 0; s < N; s++) {
      var e = pt(s, R);
      html += '<line class="spoke" x1="' + cx + '" y1="' + cy + '" x2="' + e[0].toFixed(1) + '" y2="' + e[1].toFixed(1) + '"/>';
    }
    var centerPts = [];
    for (var c = 0; c < N; c++) centerPts.push([cx, cy]);
    html += '<polygon id="radarShape" class="shape" points="' + poly(centerPts) + '"/>';
    for (var n = 0; n < N; n++) {
      html += '<circle id="radarNode' + n + '" class="node" cx="' + cx + '" cy="' + cy + '" r="3.4"/>';
    }
    for (var t = 0; t < N; t++) {
      var ang = -Math.PI / 2 + t * 2 * Math.PI / N;
      var cos = Math.cos(ang), sin = Math.sin(ang);
      var lx = cx + cos * (R + 32), ly = cy + sin * (R + 30);
      var anchor = 'middle';
      if (cos > 0.35) anchor = 'start'; else if (cos < -0.35) anchor = 'end';
      var dy = sin < -0.5 ? -6 : (sin > 0.5 ? 18 : 4);
      html += '<text x="' + lx.toFixed(1) + '" y="' + (ly + dy).toFixed(1) + '" text-anchor="' + anchor + '">' + esc(data[t].label) + '</text>';
      html += '<text class="val" x="' + lx.toFixed(1) + '" y="' + (ly + dy + 15).toFixed(1) + '" text-anchor="' + anchor + '">' + data[t].v + '</text>';
    }
    svg.innerHTML = html;

    var shape = svg.querySelector('#radarShape');
    var nodeEls = data.map(function (_, k) { return svg.querySelector('#radarNode' + k); });

    function render(progress) {
      var pts = [];
      for (var i = 0; i < N; i++) {
        var rr = R * (data[i].v / 100) * progress;
        var p = pt(i, rr);
        pts.push(p);
        nodeEls[i].setAttribute('cx', p[0].toFixed(1));
        nodeEls[i].setAttribute('cy', p[1].toFixed(1));
      }
      shape.setAttribute('points', poly(pts));
    }
    function animate() {
      if (reduced) { render(1); return; }
      var t0 = performance.now(), dur = 1300;
      function tick(now) {
        var p = Math.min(1, (now - t0) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        render(e);
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    if (reduced) { render(1); return; }
    render(0);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { animate(); io.unobserve(en.target); }
        });
      }, { threshold: 0.3 });
      io.observe(svg);
    } else {
      animate();
    }
  }

  /* ============ 8. 滚动入场 ============ */
  function initReveal() {
    var els = $$('[data-reveal]');
    if (!els.length) return;
    if (reduced || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ============ 9. 项目筛选 ============ */
  function initFilters() {
    var btns = $$('.filter');
    var cards = $$('#projGrid .proj');
    var counter = $('#projShown');
    if (!btns.length || !cards.length) return;
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        btns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        var n = 0;
        cards.forEach(function (c) {
          var show = (f === 'all' || c.getAttribute('data-cat') === f);
          c.classList.toggle('hide', !show);
          if (show) { n++; c.classList.add('in'); }
        });
        if (counter) counter.textContent = (n < 10 ? '0' : '') + n;
      });
    });
  }

  /* ============ 10. 卡片聚光 ============ */
  function initSpotlight() {
    var els = $$('.cap-card, .proj');
    els.forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
      });
    });
  }

  /* ============ 11. Toast + 复制 ============ */
  var toastTimer = null;
  function showToast(msg) {
    var t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }
  function initCve() {
    $$('.cve').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-cve');
        copyText(id).then(function (ok) {
          showToast(ok ? ('已复制 ' + id) : ('CVE 编号：' + id));
        });
      });
    });
  }

  /* ============ 12. 自定义光标 ============ */
  function initCursor() {
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var dot = $('#cursorDot'), ring = $('#cursorRing');
    if (!dot || !ring) return;
    var mx = -100, my = -100, rx = -100, ry = -100, shown = false;
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; rx = mx; ry = my; document.body.classList.add('cursor-on'); }
    }, { passive: true });
    document.addEventListener('pointerover', function (e) {
      var hot = e.target && e.target.closest ? e.target.closest('a, button, .cap-card, .proj, .cve, .tl-card, .link-card, .filter, .cmd-chip') : null;
      ring.classList.toggle('grow', !!hot);
    });
    document.documentElement.addEventListener('mouseleave', function () {
      shown = false; document.body.classList.remove('cursor-on');
    });
    dot.style.transform = 'translate(-50%,-50%)';
    ring.style.transform = 'translate(-50%,-50%)';
    (function loop() {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      dot.style.left = mx + 'px'; dot.style.top = my + 'px';
      ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
      requestAnimationFrame(loop);
    })();
  }

  /* ============ 13. Matrix 代码雨 ============ */
  function initMatrix() {
    var canvas = $('#rain');
    if (!canvas) return null;
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;
    var glyphs = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン<>{}[]/*#$%&';
    var fontSize = 15, W = 0, H = 0, cols = 0, drops = [], raf = null, on = false, last = 0, timer = null;

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      cols = Math.ceil(W / fontSize);
      drops = [];
      for (var i = 0; i < cols; i++) drops.push(Math.random() * -50);
      ctx.font = fontSize + 'px monospace';
    }
    function frame(now) {
      if (!on) return;
      if (now - last > 62) {
        last = now;
        ctx.fillStyle = 'rgba(4,6,13,.14)';
        ctx.fillRect(0, 0, W, H);
        for (var i = 0; i < cols; i++) {
          var ch = glyphs.charAt((Math.random() * glyphs.length) | 0);
          var x = i * fontSize, y = drops[i] * fontSize;
          if (y > 0) {
            var rnd = Math.random();
            ctx.fillStyle = rnd > 0.975 ? '#e6ffff' : (rnd > 0.55 ? '#35e0a1' : '#1ea892');
            ctx.fillText(ch, x, y);
          }
          if (y > H && Math.random() > 0.975) drops[i] = 0;
          drops[i]++;
        }
      }
      raf = requestAnimationFrame(frame);
    }
    function toggle() {
      on = !on;
      canvas.classList.toggle('on', on);
      if (on) {
        resize();
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = 'rgba(4,6,13,1)';
        ctx.fillRect(0, 0, W, H);
        last = 0;
        raf = requestAnimationFrame(frame);
      } else {
        if (raf) cancelAnimationFrame(raf);
        raf = null;
        setTimeout(function () { if (!on) ctx.clearRect(0, 0, W, H); }, 820);
      }
      return on;
    }
    window.addEventListener('resize', function () {
      if (!on) return;
      clearTimeout(timer);
      timer = setTimeout(resize, 200);
    });
    return { toggle: toggle, isOn: function () { return on; } };
  }

  /* ============ 14. 交互终端 ============ */
  function initTerminal(matrix) {
    var out = $('#termOut'), form = $('#termForm'), input = $('#termInput');
    if (!out || !form || !input) return;
    var history = [], hIdx = 0;

    function line(html) {
      var d = document.createElement('div');
      d.className = 'tline';
      d.innerHTML = html;
      out.appendChild(d);
      out.scrollTop = out.scrollHeight;
    }
    function block(text) {
      var pre = document.createElement('pre');
      pre.textContent = text;
      out.appendChild(pre);
      out.scrollTop = out.scrollHeight;
    }

    var banner = [
      '  ╔════════════════════════════════════════════╗',
      '  ║   K O N G  Z H E N   //   S E C  ×  A I    ║',
      '  ╚════════════════════════════════════════════╝'
    ].join('\n');

    var skills = [
      ['AI for Security', 96],
      ['白盒静态分析', 95],
      ['安全工具工程', 93],
      ['渗透与攻防', 92],
      ['安全架构与合规', 90],
      ['车联网与 IoT', 88]
    ];

    var cmds = {
      help: function () {
        var rows = [
          ['help', '显示所有可用命令'],
          ['whoami', '一句话认识我'],
          ['skills', '六大能力域与自评雷达值'],
          ['projects', '重点战役清单'],
          ['cve', 'CVE 漏洞编号致谢'],
          ['awards', '荣誉、竞赛与认证'],
          ['timeline', '职业轨迹'],
          ['contact', '联系与开源链接'],
          ['matrix', '切换代码雨特效'],
          ['banner', '打印字符画'],
          ['clear', '清屏'],
          ['sudo', '试试看 :)']
        ];
        line('<span class="ok">可用命令：</span>');
        rows.forEach(function (r) {
          line('  <span class="k">' + esc(r[0]) + '</span><span class="v">— ' + esc(r[1]) + '</span>');
        });
      },
      whoami: function () {
        line('<span class="ok">孔振 (KONG ZHEN)</span> · 网络安全 &amp; AI 安全开发工程师 · CAISP');
        line('14 年技术生涯 / 12 年安全攻防一线 · 哈工大软件工程硕士');
        line('现于华为从事网络安全开发、安全测试与安全架构设计 <span class="v">(2019.04 → 至今)</span>');
        line('<span class="v">专注：AI for Security · 白盒静态分析 · 整车网络安全 · 自动化渗透</span>');
      },
      skills: function () {
        skills.forEach(function (s) {
          line('<div class="skill-row"><span class="nm">' + esc(s[0]) + '</span><span class="bar"><i style="width:' + s[1] + '%"></i></span><span class="val">' + s[1] + '</span></div>');
        });
        line('<span class="v">提示：雷达图见「01 关于我」，明细卡片见「02 能力矩阵」。</span>');
      },
      projects: function () {
        var list = [
          ['01', 'AI for Security · 持续漏洞发现体系', '[AI 安全]'],
          ['02', '自研白盒分析引擎（字节码 + AST + IR）', '[白盒分析]'],
          ['03', '鸿蒙单框架上架检测 · AI 静态代码分析', '[AI 安全]'],
          ['04', 'AI × ISO/SAE 21434 车规信息安全', '[合规架构]'],
          ['05', '赛力斯 / 尊界 / 享界 整车网络安全保障', '[渗透攻防]'],
          ['06', 'OctoPus · 基于 ATT&CK 的自动化渗透框架', '[渗透攻防]'],
          ['07', 'CodeQL / Clang 二次开发 + Java 插桩审计', '[安全工程]'],
          ['08', '机器学习 WAF · 攻击数据识别（京东）', '[安全工程]'],
          ['09', '秋夜海棠 · AI 白盒审计助手（开源）', '[开源]']
        ];
        list.forEach(function (p) {
          line('  <span class="k">' + p[0] + '</span> <span class="v">' + esc(p[1]) + '</span> <span class="ok">' + esc(p[2]) + '</span>');
        });
      },
      cve: function () {
        var ids = ['CVE-2026-62946', 'CVE-2026-64685', 'CVE-2026-63620', 'CVE-2026-63045', 'CVE-2026-63292', 'CVE-2026-46729', 'CVE-2026-48005', 'CVE-2026-63686'];
        line('<span class="ok">8 项 CVE 致谢 · nginx credited</span>');
        ids.forEach(function (id) { line('  <span class="k wide">' + id + '</span><span class="v">漏洞致谢</span>'); });
        line('<span class="v">另有：多项信息安全专利 · FreeBuf 安全媒体作者 · 小米 SRC 漏洞质量第三 / 阿里 SRC 月度第三</span>');
      },
      awards: function () {
        line('<span class="ok">华为体系：</span>杭研所长奖-先锋奖 · 数据通信产品线总裁奖 · 安全产品领域年度优秀团队 · 数据通信研发部长奖 · 质量之星 · 明日之星');
        line('<span class="ok">项目战功：</span>赛力斯 M9 团体冲锋奖 · M8 个人信息安全冲锋奖 · 杭研所部长奖 · 鸿蒙星盾金码奖');
        line('<span class="ok">竞赛：</span>国网信息安全竞赛第四名(2018.03) / 第五名(2017.07) · 首次入围总决赛 · 首次入选对外竞赛选拔赛');
        line('<span class="ok">认证：</span>CAISP · 华为 5 大领域专业级认证（开发 / 安全测试 / 架构设计 / 安全架构设计 等）');
      },
      timeline: function () {
        line('  <span class="k wide">2007–2014</span><span class="v">哈尔滨工业大学 · 软件工程 本科 / 硕士</span>');
        line('  <span class="k wide">2012.07–2014.01</span><span class="v">腾讯科技 · QQ 输入法</span>');
        line('  <span class="k wide">2014.01–2018.08</span><span class="v">国家电网（新疆）· 网络安全</span>');
        line('  <span class="k wide">2018.08–2019.04</span><span class="v">京东科技 · 软件 &amp; 网络安全开发</span>');
        line('  <span class="k wide">2019.04–至今</span><span class="v">华为 · 软件开发 / 网络安全开发 · PL / SE</span>');
      },
      contact: function () {
        line('  <span class="k">GitHub</span><span class="v"><a href="https://github.com/hatface" target="_blank" rel="noopener">github.com/hatface</a></span>');
        line('  <span class="k">本站源码</span><span class="v"><a href="https://github.com/kongzhenhit-code" target="_blank" rel="noopener">github.com/kongzhenhit-code</a></span>');
        line('  <span class="k">Gitee</span><span class="v"><a href="https://gitee.com/flycat" target="_blank" rel="noopener">gitee.com/flycat</a></span>');
        line('  <span class="k">秋夜海棠</span><span class="v"><a href="https://gitee.com/flycat/qiuyehaitang" target="_blank" rel="noopener">gitee.com/flycat/qiuyehaitang</a> · AI 白盒审计助手</span>');
        line('  <span class="k">博客</span><span class="v"><a href="https://my.oschina.net/u/812640" target="_blank" rel="noopener">my.oschina.net/u/812640</a></span>');
      },
      matrix: function () {
        if (!matrix) { line('<span class="err">当前环境不支持代码雨。</span>'); return; }
        var st = matrix.toggle();
        line('<span class="ok">matrix rain → ' + (st ? 'ON' : 'OFF') + '</span>');
      },
      banner: function () { block(banner); },
      clear: function () { out.innerHTML = ''; },
      sudo: function () {
        line('<span class="err">[sudo] visitor 不在 sudoers 文件中。此事将被报告。</span>');
        line('<span class="v">开玩笑的 —— 但你可以直接查看我的开源：</span> <a href="https://github.com/hatface" target="_blank" rel="noopener">github.com/hatface</a>');
      },
      date: function () { line('<span class="v">' + esc(new Date().toString()) + '</span>'); },
      uname: function () { line('<span class="v">KongZhenOS 14.0 "AI-for-Security" x86_64 · CAISP</span>'); },
      ls: function () { line('<span class="k">about</span>  <span class="k">capabilities</span>  <span class="k">projects</span>  <span class="k">honors</span>  <span class="k">career</span>  <span class="k">terminal</span>  <span class="k">contact</span>'); },
      echo: function (args) { line('<span class="v">' + esc(args.join(' ')) + '</span>'); },
      open: function (args) {
        var urls = { github: 'https://github.com/hatface', gitee: 'https://gitee.com/flycat', blog: 'https://my.oschina.net/u/812640', qiuyehaitang: 'https://gitee.com/flycat/qiuyehaitang' };
        var u = urls[(args[0] || '').toLowerCase()];
        if (u) { window.open(u, '_blank', 'noopener'); line('<span class="ok">在新窗口打开 ' + esc(u) + '</span>'); }
        else line('<span class="err">用法：open github | gitee | blog | qiuyehaitang</span>');
      },
      exit: function () { line('<span class="v">会话保持在线 —— 欢迎继续探索页面其他部分 ↑</span>'); }
    };

    function exec(raw) {
      var cmd = raw.trim();
      if (!cmd) return;
      line('<span class="cmd-line"><span class="u">visitor@kongzhen</span>:<span class="p">~</span>$ ' + esc(cmd) + '</span>');
      history.push(cmd); hIdx = history.length;
      var parts = cmd.split(/\s+/);
      var name = parts[0].toLowerCase();
      var fn = cmds[name];
      if (fn) fn(parts.slice(1));
      else line('<span class="err">zsh: command not found: ' + esc(parts[0]) + '</span> <span class="v">— 输入 <span class="k">help</span> 查看可用命令</span>');
      out.scrollTop = out.scrollHeight;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value;
      input.value = '';
      exec(v);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp') {
        if (hIdx > 0) { hIdx--; input.value = history[hIdx] || ''; }
        e.preventDefault();
      } else if (e.key === 'ArrowDown') {
        if (hIdx < history.length - 1) { hIdx++; input.value = history[hIdx]; }
        else { hIdx = history.length; input.value = ''; }
        e.preventDefault();
      }
    });
    $$('.cmd-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var c = chip.getAttribute('data-cmd');
        exec(c);
      });
    });

    block(banner);
    line('<span class="v">欢迎来到孔振的交互终端。输入 <span class="k">help</span> 查看命令，或点击上方快捷命令。</span>');
    line('');
  }

  /* ============ 启动 ============ */
  initNav();
  initParticles();
  initTicker();
  initCounters();
  initTyped();
  initBoot();
  initRadar();
  initReveal();
  initFilters();
  initSpotlight();
  initCve();
  initCursor();
  var matrix = initMatrix();
  initTerminal(matrix);
  window.__kzReady = true;
})();
