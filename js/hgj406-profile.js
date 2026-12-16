/**
 * ============================================================
 * 姓名：胡国静 | 学号：24003140406 | 时间：2026-12-16 | 大模型：DeepSeek-V4.1-Flash
 * ============================================================
 * 个人中心脚本：
 * 1) 登录拦截：无 token 或 token 失效跳转登录页
 * 2) 渲染当前用户信息（来自 /user/me 接口）
 * 3) 统计数字滚动动画（收藏数 / 已读数 / 拼图最高分，读本地存储）
 * ============================================================
 */

(function () {
  const HGJ406_API = 'http://localhost:3000/api/hgj406';
  const token = localStorage.getItem('hgj406_token');

  // 未登录直接拦截
  if (!token) {
    location.replace('login.html');
    return;
  }

  /** 设置文本 */
  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  /** 回填用户信息 */
  function fillUser(user) {
    const name = user.username || '用户';
    setText('navUser', name);
    setText('sideName', name);
    setText('sideMail', user.email || '未填写邮箱');
    setText('avatarChar', name.charAt(0).toUpperCase());
  }

  /** 数字滚动动画 */
  function countUp(id, target) {
    const el = document.getElementById(id);
    if (!el) return;
    const end = Number(target) || 0;
    const dur = 700;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // 先用本地缓存渲染，避免闪烁
  const cached = localStorage.getItem('hgj406_user');
  if (cached) {
    try { fillUser(JSON.parse(cached)); } catch (e) {}
  }

  // 再向服务端校验登录态
  fetch(HGJ406_API + '/user/me', { headers: { Authorization: 'Bearer ' + token } })
    .then(function (res) { return res.json(); })
    .then(function (json) {
      if (json.code !== 0) {
        localStorage.removeItem('hgj406_token');
        localStorage.removeItem('hgj406_user');
        location.replace('login.html');
        return;
      }
      fillUser(json.data);
    })
    .catch(function () {
      // 后端未启动时保留缓存信息，不打断演示
    });

  // 统计数字
  const favs = JSON.parse(localStorage.getItem('hgj406_favorites') || '[]');
  const viewed = JSON.parse(localStorage.getItem('hgj406_viewed') || '[]');
  countUp('statFav', favs.length);
  countUp('statRead', viewed.length);
  countUp('statScore', Number(localStorage.getItem('hgj406_best') || 0));

  // 退出登录
  const logout = document.getElementById('logoutBtn');
  if (logout) {
    logout.addEventListener('click', function (e) {
      e.preventDefault();
      localStorage.removeItem('hgj406_token');
      localStorage.removeItem('hgj406_user');
      location.href = 'login.html';
    });
  }

  /* ---------------- 我的收藏列表 ---------------- */
  async function renderFavorites() {
    const box = document.getElementById('favList');
    if (!box) return;

    if (!favs.length) {
      box.innerHTML = '<div class="hgj406_empty" style="grid-column:1/-1;"><i class="hgj406_icon hgj406_icon--heart"></i>还没有收藏，去<a href="list.html" style="color:var(--wall-red);">节日一览</a>看看</div>';
      return;
    }

    const items = [];
    for (const id of favs) {
      try {
        const res = await fetch(HGJ406_API + '/festivals/' + id);
        const json = await res.json();
        if (json.code === 0) items.push(json.data);
      } catch (e) {
        // 单个失败不影响整体
      }
    }

    if (!items.length) {
      box.innerHTML = '<div class="hgj406_empty" style="grid-column:1/-1;">收藏内容加载失败，请确认后端已启动</div>';
      return;
    }

    box.innerHTML = items.map(function (f) {
      const pic = f.hero
        ? '<img class="hgj406_card__pic" src="' + f.hero + '" alt="' + f.name + '" />'
        : '<div class="hgj406_card__pic--alt">' + f.name.charAt(0) + '</div>';
      return '<a href="detail.html?id=' + f.id + '" class="hgj406_card hgj406_reveal">' + pic +
        '<div class="hgj406_card__body"><h3>' + f.name + '</h3>' +
        '<div class="hgj406_card__meta">' +
          '<span><i class="hgj406_icon hgj406_icon--calendar"></i>' + f.lunar + '</span>' +
          '<span><i class="hgj406_icon hgj406_icon--heart"></i>已收藏</span>' +
        '</div></div></a>';
    }).join('');

    if (window.hgj406_reveal) window.hgj406_reveal();
  }

  renderFavorites();
})();
