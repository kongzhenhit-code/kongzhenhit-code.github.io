(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ============ 1. 导航 / 进度条 ============ */
  function initScroll() {
    var nav = $('#nav'), progress = $('#progress');
    var ticking = false;
    function onFrame() {
      ticking = false;
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (nav) nav.classList.toggle('scrolled', y > 24);
      if (progress) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (max > 0 ? clamp(y / max * 100, 0, 100) : 0) + '%';
      }
      if (storyUpdate) storyUpdate();
    }
    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(onFrame); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onFrame();
  }
  var storyUpdate = null;

  /* ============ 2. 滚动入场 ============ */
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
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ============ 3. 滚动故事（sticky 交叉淡入） ============ */
  function initStory() {
    var sec = $('#story');
    if (!sec) return;
    var slides = $$('.story-slide', sec);
    var items = $$('.story-item', sec);
    var N = Math.min(slides.length, items.length);
    if (!N) return;

    if (reduced) {
      sec.classList.add('is-static');
      for (var k = 0; k < N; k++) {
        slides[k].style.opacity = k === 0 ? '1' : '0';
        items[k].style.opacity = k === 0 ? '1' : '0';
        items[k].style.transform = 'none';
      }
      return;
    }

    var raf = null;
    function update() {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        var vh = window.innerHeight;
        var rect = sec.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > vh + 200) return;
        var total = sec.offsetHeight - vh;
        if (total <= 0) return;
        var p = clamp(-rect.top / total, 0, 1);
        var t = p * (N - 1);
        for (var i = 0; i < N; i++) {
          var d = Math.abs(t - i);
          var o = clamp(1 - Math.max(0, d - 0.16) * 1.4, 0, 1);
          var e = o * o * (3 - 2 * o); /* smoothstep */
          var s = slides[i], it = items[i];
          s.style.opacity = e.toFixed(3);
          s.style.transform = 'translate3d(0,' + ((t - i) * -18).toFixed(2) + 'px,0) scale(' + (1 + d * 0.015).toFixed(3) + ')';
          s.style.visibility = e > 0.001 ? 'visible' : 'hidden';
          it.style.opacity = e.toFixed(3);
          it.style.transform = 'translate3d(0,' + ((i - t) * 28).toFixed(2) + 'px,0)';
          it.style.visibility = e > 0.05 ? 'visible' : 'hidden';
        }
      });
    }
    storyUpdate = update;
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* ============ 4. 数字滚动 ============ */
  function initCounters() {
    var els = $$('[data-count]');
    if (!els.length) return;
    function run(el) {
      var target = parseInt(el.getAttribute('data-count'), 10) || 0;
      if (reduced) { el.textContent = String(target); return; }
      var t0 = performance.now(), dur = 1100;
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
      }, { threshold: 0.6 });
      els.forEach(function (el) { io.observe(el); });
    } else {
      els.forEach(run);
    }
  }

  /* ============ 5. 作品横滑 ============ */
  function initRail() {
    var rail = $('#rail');
    if (!rail) return;
    var prev = $('#railPrev'), next = $('#railNext');
    function step() {
      var card = rail.querySelector('.card');
      var w = card ? card.getBoundingClientRect().width + 20 : 360;
      return w;
    }
    function state() {
      if (!prev || !next) return;
      prev.disabled = rail.scrollLeft < 8;
      next.disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8;
    }
    if (prev) prev.addEventListener('click', function () { rail.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }); });
    if (next) next.addEventListener('click', function () { rail.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }); });
    rail.addEventListener('scroll', function () { requestAnimationFrame(state); }, { passive: true });
    window.addEventListener('resize', state, { passive: true });
    state();
  }

  /* ============ 6. 视觉长廊：复制一份实现无缝滚动 ============ */
  function initStrip() {
    var track = $('#stripTrack');
    if (!track) return;
    track.innerHTML = track.innerHTML + track.innerHTML;
  }

  /* ============ 7. Toast + 复制 ============ */
  var toastTimer = null;
  function showToast(msg) {
    var t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 1700);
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

  /* ============ 8. Matrix 代码雨（彩蛋，仅开启时运行） ============ */
  function initMatrix() {
    var canvas = $('#rain');
    if (!canvas) return null;
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;
    var glyphs = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン<>{}[]/*#$%&';
    var fontSize = 16, W = 0, H = 0, cols = 0, drops = [], raf = null, on = false, last = 0, timer = null;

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
      if (now - last > 66) {
        last = now;
        ctx.fillStyle = 'rgba(0,0,0,.16)';
        ctx.fillRect(0, 0, W, H);
        for (var i = 0; i < cols; i++) {
          var ch = glyphs.charAt((Math.random() * glyphs.length) | 0);
          var x = i * fontSize, y = drops[i] * fontSize;
          if (y > 0) {
            var rnd = Math.random();
            ctx.fillStyle = rnd > 0.975 ? '#e6ffff' : (rnd > 0.55 ? '#30d158' : '#1a9e6a');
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
        ctx.fillStyle = '#000';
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
    return { toggle: toggle };
  }

  /* ============ 9. 交互终端 ============ */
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
          ['skills', '六大能力方向与自评'],
          ['projects', '代表项目'],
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
          line('  <span class="k">' + esc(r[0]) + '</span><span class="v">' + esc(r[1]) + '</span>');
        });
      },
      whoami: function () {
        line('<span class="ok">孔振 (KONG ZHEN)</span> · 网络安全 &amp; AI 安全开发工程师 · CISSP · CAISP');
        line('14 年技术生涯 / 12 年安全攻防一线 · 哈工大软件工程硕士');
        line('现于华为从事网络安全开发、安全测试与安全架构设计 <span class="v">(2019.04 → 至今)</span>');
        line('<span class="v">方向：AI for Security · 白盒静态分析 · 整车网络安全 · 自动化渗透</span>');
      },
      skills: function () {
        skills.forEach(function (s) {
          line('<div class="skill-row"><span class="nm">' + esc(s[0]) + '</span><span class="bar"><i style="width:' + s[1] + '%"></i></span><span class="val">' + s[1] + '</span></div>');
        });
      },
      projects: function () {
        var list = [
          ['01', 'AI for Security · 持续漏洞发现', '[AI 安全]'],
          ['02', '自研白盒分析引擎（字节码 + AST + IR）', '[白盒分析]'],
          ['03', '鸿蒙单框架上架检测 · AI 静态代码分析', '[AI 安全]'],
          ['04', 'AI × ISO/SAE 21434 车规信息安全', '[合规架构]'],
          ['05', '赛力斯 / 尊界 / 享界 整车网络安全保障', '[渗透攻防]'],
          ['06', 'OctoPus · 基于 ATT&CK 的自动化渗透框架', '[自动化]'],
          ['07', 'CodeQL / Clang 二次开发 + Java 插桩审计', '[安全工具]'],
          ['08', '机器学习 WAF · 攻击数据识别（京东）', '[数据防护]'],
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
        line('<span class="ok">认证：</span>CISSP 信息系统安全专业认证 · CAISP · 华为 5 大领域专业级认证（开发 / 安全测试 / 架构设计 / 安全架构设计 等）');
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
        line('<span class="v">技术层面的玩笑 —— 不过可以直接看我的开源：</span> <a href="https://github.com/hatface" target="_blank" rel="noopener">github.com/hatface</a>');
      },
      date: function () { line('<span class="v">' + esc(new Date().toString()) + '</span>'); },
      uname: function () { line('<span class="v">KongZhenOS 14.0 "AI-for-Security" x86_64 · CISSP · CAISP</span>'); },
      ls: function () { line('<span class="k">about</span>  <span class="k">capabilities</span>  <span class="k">projects</span>  <span class="k">honors</span>  <span class="k">career</span>  <span class="k">terminal</span>  <span class="k">contact</span>'); },
      echo: function (args) { line('<span class="v">' + esc(args.join(' ')) + '</span>'); },
      open: function (args) {
        var urls = { github: 'https://github.com/hatface', gitee: 'https://gitee.com/flycat', blog: 'https://my.oschina.net/u/812640', qiuyehaitang: 'https://gitee.com/flycat/qiuyehaitang' };
        var u = urls[(args[0] || '').toLowerCase()];
        if (u) { window.open(u, '_blank', 'noopener'); line('<span class="ok">在新窗口打开 ' + esc(u) + '</span>'); }
        else line('<span class="err">用法：open github | gitee | blog | qiuyehaitang</span>');
      },
      exit: function () { line('<span class="v">会话保持在线 —— 欢迎继续浏览页面其他部分。</span>'); }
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
        exec(chip.getAttribute('data-cmd'));
      });
    });

    block(banner);
    line('<span class="v">欢迎来到孔振的交互终端。输入 <span class="k">help</span> 查看命令。</span>');
  }

  /* ============ 10. 图片加载失败时的兜底 ============ */
  function initImgFallback() {
    $$('img').forEach(function (img) {
      img.addEventListener('error', function () {
        var host = img.closest('figure, .tile, .term-side');
        if (host) host.classList.add('noimg');
      });
    });
  }

  /* ============ 启动 ============ */
  initImgFallback();
  initReveal();
  initStory();
  initCounters();
  initRail();
  initStrip();
  initCve();
  initScroll();
  var matrix = initMatrix();
  initTerminal(matrix);
  window.__kzReady = true;
})();