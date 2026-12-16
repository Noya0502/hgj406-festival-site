/**
 * ============================================================
 * 姓名：胡国静 | 学号：24003140406 | 时间：2026-12-16 | 大模型：DeepSeek-V4.1-Flash
 * ============================================================
 * 首页内容区脚本（视差风景保持原样，只负责下方新板块）
 *   1. canvas 粒子背景
 *   2. 节日精选轮播图（自动播放 + 指示点 + 左右箭头）
 *   3. 四时佳节选项卡筛选
 *   4. 岁时数字滚动计数（滚动到视口触发）
 *   5. 主题配色本地存储记忆
 * ============================================================
 */
(function () {
  'use strict';

  const hgj406_reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================================
     1. canvas 粒子背景：暖色微尘缓慢上浮，视口外自动暂停
     ============================================================ */
  function hgj406_initParticles() {
    const canvas = document.getElementById('hgj406Particles');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let hgj406_w = 0;
    let hgj406_h = 0;
    let hgj406_parts = [];
    let hgj406_raf = null;
    let hgj406_time = 0;

    /** 重建粒子：数量随画布宽度自适应 */
    function hgj406_build() {
      const count = Math.round(Math.min(90, Math.max(34, hgj406_w / 18)));
      hgj406_parts = [];
      for (let i = 0; i < count; i++) {
        hgj406_parts.push({
          x: Math.random() * hgj406_w,
          y: Math.random() * hgj406_h,
          r: 0.8 + Math.random() * 2.2,
          vy: -(0.12 + Math.random() * 0.4),
          vx: (Math.random() - 0.5) * 0.16,
          alpha: 0.16 + Math.random() * 0.38,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    /** 画一帧 */
    function hgj406_paint() {
      ctx.clearRect(0, 0, hgj406_w, hgj406_h);
      for (let i = 0; i < hgj406_parts.length; i++) {
        const p = hgj406_parts[i];
        p.x += p.vx + Math.sin(hgj406_time + p.phase) * 0.12;
        p.y += p.vy;
        if (p.y < -12) { p.y = hgj406_h + 10; p.x = Math.random() * hgj406_w; }
        if (p.x < -12) p.x = hgj406_w + 10;
        if (p.x > hgj406_w + 12) p.x = -10;
        // 明暗呼吸，避免整齐划一的死板感
        const glow = 0.55 + Math.sin(hgj406_time * 1.6 + p.phase) * 0.45;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(232, 93, 58, ' + (p.alpha * glow).toFixed(3) + ')';
        ctx.fill();
      }
    }

    /** 每帧循环 */
    function hgj406_loop() {
      hgj406_time += 0.016;
      hgj406_paint();
      hgj406_raf = window.requestAnimationFrame(hgj406_loop);
    }

    function hgj406_start() {
      if (!hgj406_raf && !hgj406_reduce) hgj406_raf = window.requestAnimationFrame(hgj406_loop);
    }

    function hgj406_stop() {
      if (hgj406_raf) {
        window.cancelAnimationFrame(hgj406_raf);
        hgj406_raf = null;
      }
    }

    /** 画布尺寸跟随内容区 */
    function hgj406_resize() {
      const rect = canvas.getBoundingClientRect();
      hgj406_w = rect.width;
      hgj406_h = rect.height;
      canvas.width = Math.round(hgj406_w * dpr);
      canvas.height = Math.round(hgj406_h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      hgj406_build();
      if (hgj406_reduce) hgj406_paint();
    }

    window.addEventListener('resize', hgj406_resize);
    hgj406_resize();

    if (hgj406_reduce) return; // 系统开启「减少动态效果」时只保留静态星点

    // 内容区滚出视口时暂停绘制
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) hgj406_start();
          else hgj406_stop();
        });
      }, { threshold: 0 }).observe(canvas);
    }
    hgj406_start();
  }

  /* ============================================================
     2. 轮播图：5 秒自动切换，指示点 / 箭头手动切换，悬停暂停
     ============================================================ */
  function hgj406_initCarousel() {
    const root = document.getElementById('hgj406Carousel');
    if (!root) return;
    const slides = Array.prototype.slice.call(root.querySelectorAll('.hgj406_slide'));
    const dotBox = document.getElementById('hgj406Dots');
    if (slides.length < 2 || !dotBox) return;

    let hgj406_index = 0;
    let hgj406_timer = null;
    const HGJ406_DELAY = 5000;

    // 指示点按幻灯片数量生成
    const dots = slides.map(function (slide, i) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'hgj406_carousel__dot' + (i === 0 ? ' hgj406_is-active' : '');
      dot.setAttribute('aria-label', '切换到第 ' + (i + 1) + ' 张');
      dot.addEventListener('click', function () { hgj406_go(i, true); });
      dotBox.appendChild(dot);
      return dot;
    });

    /** 切换到第 n 张 */
    function hgj406_go(next, manual) {
      hgj406_index = (next + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('hgj406_is-active', i === hgj406_index);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('hgj406_is-active', i === hgj406_index);
      });
      if (manual) hgj406_restart();
    }

    function hgj406_autoplay() { hgj406_go(hgj406_index + 1, false); }
    function hgj406_start() {
      if (!hgj406_timer && !hgj406_reduce) hgj406_timer = window.setInterval(hgj406_autoplay, HGJ406_DELAY);
    }
    function hgj406_stop() {
      if (hgj406_timer) {
        window.clearInterval(hgj406_timer);
        hgj406_timer = null;
      }
    }
    function hgj406_restart() { hgj406_stop(); hgj406_start(); }

    root.querySelectorAll('.hgj406_carousel__arrow').forEach(function (btn) {
      btn.addEventListener('click', function () {
        hgj406_go(hgj406_index + Number(btn.dataset.dir), true);
      });
    });
    root.addEventListener('mouseenter', hgj406_stop);
    root.addEventListener('mouseleave', hgj406_start);
    hgj406_start();
  }

  /* ============================================================
     3. 选项卡：按季节筛选节日卡片，显示项依次淡入
     ============================================================ */
  function hgj406_initTabs() {
    const tabs = document.getElementById('hgj406Tabs');
    const grid = document.getElementById('hgj406CampGrid');
    if (!tabs || !grid) return;
    const cards = Array.prototype.slice.call(grid.querySelectorAll('.hgj406_camp-card'));

    tabs.addEventListener('click', function (e) {
      const btn = e.target.closest('.hgj406_tab');
      if (!btn) return;
      const season = btn.dataset.season;

      tabs.querySelectorAll('.hgj406_tab').forEach(function (tab) {
        const on = tab === btn;
        tab.classList.toggle('hgj406_is-active', on);
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
      });

      let order = 0;
      cards.forEach(function (card) {
        const show = season === 'all' || card.dataset.season === season;
        card.classList.toggle('hgj406_is-off', !show);
        card.classList.remove('hgj406_pop');
        if (show) {
          // 错峰 60ms 依次浮入
          card.style.animationDelay = (order * 60) + 'ms';
          void card.offsetWidth;
          card.classList.add('hgj406_pop');
          order++;
        }
      });

      // 筛选后重新计算横向长廊的克隆与循环宽度
      if (window.hgj406_railSync) window.hgj406_railSync();
    });
  }

  /* ============================================================
     3.1 横向长廊：卡片无限向右流动，悬停暂停，可拖动与按钮翻看
     ============================================================ */
  function hgj406_initRail() {
    const rail = document.getElementById('hgj406Rail');
    const track = document.getElementById('hgj406CampGrid');
    const prevBtn = document.getElementById('hgj406RailPrev');
    const nextBtn = document.getElementById('hgj406RailNext');
    if (!rail || !track) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let offset = 0;
    let loopWidth = 0;
    let step = 0;
    let paused = false;
    let dragging = false;
    let dragStartX = 0;
    let dragStartOffset = 0;
    let moved = 0;

    /** 复制一份卡片接在末尾，形成首尾相接的无缝循环；筛选后重建 */
    function hgj406_railSync() {
      track.querySelectorAll('[data-clone]').forEach(function (n) { n.remove(); });

      const originals = Array.prototype.slice.call(track.querySelectorAll('.hgj406_camp-card:not([data-clone])'));
      const visible = originals.filter(function (c) { return !c.classList.contains('hgj406_is-off'); });
      if (!visible.length) { loopWidth = 0; return; }

      const gap = parseFloat(getComputedStyle(track).columnGap) || 22;
      // 用 offsetWidth 取未受缩放动画影响的真实宽度
      step = (visible[0].offsetWidth || 288) + gap;
      const contentWidth = step * visible.length;
      const fit = contentWidth <= rail.clientWidth + 4;

      // 卡片不足一屏时保持静止：不复制、不流动、不显示翻页按钮
      rail.classList.toggle('hgj406_is-static', fit);
      if (!fit) {
        visible.forEach(function (card) {
          const clone = card.cloneNode(true);
          clone.setAttribute('data-clone', '1');
          clone.setAttribute('aria-hidden', 'true');
          clone.setAttribute('tabindex', '-1');
          track.appendChild(clone);
        });
        loopWidth = contentWidth;
      } else {
        loopWidth = 0;
      }

      offset = 0;
      track.style.transform = 'translate3d(0,0,0)';
    }
    window.hgj406_railSync = hgj406_railSync;

    /** 每帧推进：位移做缓动，超过一个轮回宽度就无缝回到起点 */
    function frame() {
      if (!dragging) {
        if (!paused && !reduce && loopWidth > rail.clientWidth * 1.02) offset += 0.6;
        if (loopWidth) {
          if (offset >= loopWidth) offset -= loopWidth;
          if (offset < 0) offset += loopWidth;
        }
        track.style.transform = 'translate3d(' + (-offset).toFixed(1) + 'px,0,0)';
      }
      window.requestAnimationFrame(frame);
    }

    rail.addEventListener('mouseenter', function () { paused = true; });
    rail.addEventListener('mouseleave', function () { paused = false; });
    rail.addEventListener('focusin', function () { paused = true; });
    rail.addEventListener('focusout', function () { paused = false; });

    /** 指针拖动：跟手拖动长廊，松手继续流动 */
    rail.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.hgj406_rail__nav')) return;
      dragging = true;
      moved = 0;
      dragStartX = e.clientX;
      dragStartOffset = offset;
      rail.classList.add('hgj406_is-dragging');
    });
    rail.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      const dx = e.clientX - dragStartX;
      moved = Math.abs(dx);
      offset = dragStartOffset - dx;
      if (loopWidth) {
        if (offset >= loopWidth) offset -= loopWidth;
        if (offset < 0) offset += loopWidth;
      }
      track.style.transform = 'translate3d(' + (-offset).toFixed(1) + 'px,0,0)';
    });
    function endDrag() {
      dragging = false;
      rail.classList.remove('hgj406_is-dragging');
    }
    rail.addEventListener('pointerup', endDrag);
    rail.addEventListener('pointercancel', endDrag);
    rail.addEventListener('pointerleave', function () { if (dragging) endDrag(); });
    // 拖动结束后若位移较大则不触发链接跳转
    track.addEventListener('click', function (e) {
      if (moved > 8) { e.preventDefault(); moved = 0; }
    });

    /** 两侧按钮：按一张卡的宽度翻看 */
    function nudge(dir) {
      if (!step || rail.classList.contains('hgj406_is-static')) return;
      offset += dir * step;
      if (loopWidth) {
        if (offset >= loopWidth) offset -= loopWidth;
        if (offset < 0) offset += loopWidth;
      }
      track.style.transform = 'translate3d(' + (-offset).toFixed(1) + 'px,0,0)';
    }
    if (prevBtn) prevBtn.addEventListener('click', function () { nudge(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { nudge(1); });

    window.addEventListener('resize', hgj406_railSync);
    hgj406_railSync();
    window.requestAnimationFrame(frame);
  }

  /* ============================================================
     4. 数字滚动：滚入视口后 1.1s 内缓动到目标值
     ============================================================ */
  function hgj406_initCounters() {
    const nums = document.querySelectorAll('.hgj406_numbers__item b[data-count]');
    if (!nums.length) return;

    /** 从 0 缓动到 data-count */
    function hgj406_count(el) {
      const target = Number(el.dataset.count) || 0;
      const duration = 1100;
      const start = performance.now();
      function step(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
        el.textContent = Math.round(target * eased);
        if (progress < 1) window.requestAnimationFrame(step);
      }
      window.requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window)) {
      nums.forEach(function (el) { el.textContent = el.dataset.count; });
      return;
    }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        hgj406_count(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    nums.forEach(function (el) { io.observe(el); });
  }

  /* ============================================================
     5. 主题配色记忆：localStorage 读写
     ============================================================ */
  function hgj406_initThemeMemory() {
    const KEY = 'hgj406_theme';
    const picker = document.querySelector('.hgj406_theme-picker');
    if (!picker) return;

    const saved = window.localStorage.getItem(KEY);
    if (saved) {
      document.documentElement.setAttribute('data-theme', saved);
      picker.querySelectorAll('[data-theme]').forEach(function (btn) {
        if (btn.dataset.theme === saved) btn.setAttribute('data-active', '');
        else btn.removeAttribute('data-active');
      });
    }

    picker.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-theme]');
      if (btn) window.localStorage.setItem(KEY, btn.dataset.theme);
    });
  }

  /* ---------- 启动 ---------- */
  function hgj406_boot() {
    hgj406_initThemeMemory();
    hgj406_initParticles();
    hgj406_initCarousel();
    hgj406_initTabs();
    hgj406_initRail();
    hgj406_initCounters();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hgj406_boot);
  } else {
    hgj406_boot();
  }
})();
