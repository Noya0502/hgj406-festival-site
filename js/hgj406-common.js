/**
 * ============================================================
 * 姓名：胡国静 | 学号：24003140406 | 时间：2026-12-16 | 大模型：DeepSeek-V4.1-Flash
 * ============================================================
 * 全站通用交互：
 * 1) 返回顶部按钮（滚动超过 420px 淡入）
 * 2) 卡片滚动入场（IntersectionObserver + 错峰延迟）
 * 页面引入方式：<script src="js/hgj406-common.js"></script>
 * ============================================================
 */

(function () {
  /* ---------------- 返回顶部 ---------------- */
  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'hgj406_backtop';
  backBtn.title = '返回顶部';
  backBtn.setAttribute('aria-label', '返回顶部');
  backBtn.innerHTML = '<i class="hgj406_icon hgj406_icon--arrow"></i>';
  document.body.appendChild(backBtn);

  backBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', function () {
    backBtn.classList.toggle('hgj406_is-on', window.scrollY > 420);
  }, { passive: true });

  /* ---------------- 滚动入场 ---------------- */
  let observer = null;

  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('hgj406_is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
  }

  /**
   * 观察页面上尚未入场的元素
   * 动态渲染卡片后调用 window.hgj406_reveal() 即可
   */
  function hgj406_reveal() {
    const els = document.querySelectorAll('.hgj406_reveal:not(.hgj406_is-in)');
    els.forEach(function (el, i) {
      if (observer) {
        el.style.transitionDelay = (i % 8) * 70 + 'ms';
        observer.observe(el);
      } else {
        el.classList.add('hgj406_is-in');
      }
    });
  }

  window.hgj406_reveal = hgj406_reveal;
  hgj406_reveal();
})();
