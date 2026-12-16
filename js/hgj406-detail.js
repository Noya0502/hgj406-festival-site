/**
 * ============================================================
 * 姓名：胡国静 | 学号：24003140406 | 时间：2026-12-16 | 大模型：DeepSeek-V4.1-Flash
 * ============================================================
 * 详情页脚本：解析 URL 中的 id 参数，按 id 加载并渲染详情
 * ============================================================
 */

(function () {
  const articleEl = document.getElementById('article');
  const relatedEl = document.getElementById('related');
  const crumbEl = document.getElementById('crumbName');

  /** 从 location.search 解析 id，缺省为 1 */
  function hgj406_getId() {
    const id = parseInt(new URLSearchParams(location.search).get('id'), 10);
    return id > 0 ? id : 1;
  }

  /** 渲染正文 */
  function hgj406_renderArticle(f) {
    const meta =
      '<div class="hgj406_article__meta">' +
        '<span><i class="hgj406_icon hgj406_icon--calendar"></i>' + hgj406_escape(f.lunar) + '</span>' +
        '<span><i class="hgj406_icon hgj406_icon--tag"></i>' + hgj406_escape(f.seasonLabel) + '季节日</span>' +
        (f.duration ? '<span><i class="hgj406_icon hgj406_icon--clock"></i>' + hgj406_escape(f.duration) + '</span>' : '') +
      '</div>';

    const hero = f.hero
      ? '<img class="hgj406_article__hero" src="' + hgj406_escape(f.hero) + '" alt="' + hgj406_escape(f.name) + '" data-name="' + hgj406_escape(f.name) + '" onerror="this.style.display=\'none\'" />'
      : '';

    let body = '';
    (f.sections || []).forEach(function (sec) {
      body += '<h2>' + hgj406_escape(sec.title) + '</h2>';
      (sec.paras || []).forEach(function (p) {
        body += '<p>' + hgj406_escape(p) + '</p>';
      });
    });

    // 典故与诗词：来自 js/hgj406-culture.js，按节日的 id 取内容
    const culture = (window.HGJ406_CULTURE || {})[f.id];
    if (culture) {
      if (culture.allusions && culture.allusions.length) {
        body += '<h2>典故与传说</h2><div class="hgj406_lore">';
        culture.allusions.forEach(function (item) {
          body += '<article class="hgj406_lore__item">' +
            '<h3>' + hgj406_escape(item.title) + '</h3>' +
            '<p>' + hgj406_escape(item.text) + '</p>' +
          '</article>';
        });
        body += '</div>';
      }
      if (culture.poems && culture.poems.length) {
        body += '<h2>诗词里的' + hgj406_escape(culture.name) + '</h2><div class="hgj406_poems">';
        culture.poems.forEach(function (poem) {
          body += '<figure class="hgj406_poem">' +
            '<div class="hgj406_poem__lines">' +
              poem.lines.map(function (line) { return '<span>' + hgj406_escape(line) + '</span>'; }).join('') +
            '</div>' +
            '<figcaption><b>' + hgj406_escape(poem.title) + '</b>' +
              '<em>〔' + hgj406_escape(poem.era) + '〕' + hgj406_escape(poem.author) + '</em></figcaption>' +
          '</figure>';
        });
        body += '</div>';
      }
    } else if (f.poem) {
      // 内容库未收录时回退到接口自带的诗句
      body += '<blockquote>' + hgj406_escape(f.poem.text) + '<br />—— ' + hgj406_escape(f.poem.from) + '</blockquote>';
    }

    articleEl.innerHTML = '<h1>' + hgj406_escape(f.name) + '</h1>' + meta + hero + body;
  }

  /** 渲染侧栏相关节日 */
  function hgj406_renderRelated(f) {
    if (!f.related || !f.related.length) {
      relatedEl.innerHTML = '<p style="font-size:.84rem;color:#8a7f75;">暂无相关推荐</p>';
      return;
    }
    relatedEl.innerHTML = f.related.map(function (r) {
      const pic = r.hero
        ? '<img src="' + hgj406_escape(r.hero) + '" alt="' + hgj406_escape(r.name) + '" />'
        : '<img src="images/bg7.png" alt="' + hgj406_escape(r.name) + '" />';
      return (
        '<a class="hgj406_rel" href="detail.html?id=' + r.id + '">' +
          pic +
          '<span><strong>' + hgj406_escape(r.name) + '</strong><em>' + hgj406_escape(r.lunar) + '</em></span>' +
        '</a>'
      );
    }).join('');
  }

  /** 加载并渲染 */
  async function hgj406_load() {
    const id = hgj406_getId();
    articleEl.innerHTML = '<p style="color:#8a7f75;padding:40px 0;">正在加载…</p>';

    const f = await hgj406_getFestival(id);
    if (!f) {
      articleEl.innerHTML = '<div class="hgj406_empty"><i class="hgj406_icon hgj406_icon--search"></i>未找到该节日，<a href="list.html">返回节日一览</a></div>';
      relatedEl.innerHTML = '';
      return;
    }

    document.title = f.name + ' · 中国传统节日主题网站';
    if (crumbEl) crumbEl.textContent = f.name;
    hgj406_renderArticle(f);
    hgj406_renderRelated(f);
  }

  hgj406_load();

  /* ---------------- 本地收藏与阅读记录 ---------------- */
  const id = hgj406_getId();
  const FAV_KEY = 'hgj406_favorites';
  const VIEW_KEY = 'hgj406_viewed';

  // 记录浏览过的节日（去重）
  const viewed = JSON.parse(localStorage.getItem(VIEW_KEY) || '[]');
  if (viewed.indexOf(id) === -1) {
    viewed.push(id);
    localStorage.setItem(VIEW_KEY, JSON.stringify(viewed));
  }

  // 收藏按钮状态
  const favBtn = document.getElementById('favBtn');
  const favText = document.getElementById('favText');

  function hgj406_syncFav() {
    const favs = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
    const on = favs.indexOf(id) > -1;
    favText.textContent = on ? '已收藏（点击取消）' : '收藏此节日';
    favBtn.classList.toggle('hgj406_is-on', on);
  }

  if (favBtn) {
    hgj406_syncFav();
    favBtn.addEventListener('click', function () {
      const favs = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
      const i = favs.indexOf(id);
      if (i > -1) {
        favs.splice(i, 1);
      } else {
        favs.push(id);
      }
      localStorage.setItem(FAV_KEY, JSON.stringify(favs));
      hgj406_syncFav();
    });
  }
})();
