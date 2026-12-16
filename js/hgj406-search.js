/**
 * ============================================================
 * 姓名：胡国静 | 学号：24003140406 | 时间：2026-12-16 | 大模型：DeepSeek-V4.1-Flash
 * ============================================================
 * 搜索页脚本：读取 URL 中的 kw 参数，请求接口并按结果渲染
 * ============================================================
 */

(function () {
  const kwEl = document.getElementById('kw');
  const listEl = document.getElementById('resultList');
  const numEl = document.getElementById('resultNum');
  const pagerEl = document.querySelector('.hgj406_pager');

  const kw = new URLSearchParams(location.search).get('kw') || '';
  if (kw) kwEl.value = kw;

  /** 单条结果卡片 */
  function hgj406_cardHtml(item) {
    const pic = item.hero
      ? '<img class="hgj406_card__pic" src="' + hgj406_escape(item.hero) + '" alt="' + hgj406_escape(item.name) + '" data-name="' + hgj406_escape(item.name) + '" onerror="hgj406_imgFallback(this)" />'
      : '<div class="hgj406_card__pic--alt">' + hgj406_escape(item.name.charAt(0)) + '</div>';
    return (
      '<a href="detail.html?id=' + item.id + '" class="hgj406_card hgj406_reveal">' +
        pic +
        '<div class="hgj406_card__body">' +
          '<h3>' + hgj406_escape(item.name) + '</h3>' +
          '<p>' + hgj406_escape(item.summary) + '</p>' +
          '<div class="hgj406_card__meta">' +
            '<span><i class="hgj406_icon hgj406_icon--calendar"></i>' + hgj406_escape(item.lunar) + '</span>' +
            '<span><i class="hgj406_icon hgj406_icon--tag"></i>' + hgj406_escape(item.seasonLabel) + '</span>' +
          '</div>' +
        '</div>' +
      '</a>'
    );
  }

  /** 按关键词加载结果 */
  async function hgj406_load(kwText) {
    if (!kwText) {
      numEl.textContent = '';
      listEl.innerHTML = '<div class="hgj406_empty" style="grid-column:1/-1;"><i class="hgj406_icon hgj406_icon--search"></i>输入关键词开始检索</div>';
      if (pagerEl) pagerEl.style.display = 'none';
      return;
    }

    numEl.innerHTML = '正在检索「' + hgj406_escape(kwText) + '」…';
    const data = await hgj406_searchFestivals(kwText);

    if (!data || !data.list.length) {
      numEl.textContent = '';
      listEl.innerHTML = '<div class="hgj406_empty" style="grid-column:1/-1;"><i class="hgj406_icon hgj406_icon--search"></i>没有找到与「' + hgj406_escape(kwText) + '」相关的内容</div>';
      if (pagerEl) pagerEl.style.display = 'none';
      return;
    }

    numEl.innerHTML = '共找到 <b>' + data.total + '</b> 条与「' + hgj406_escape(kwText) + '」相关的内容';
    listEl.innerHTML = data.list.map(hgj406_cardHtml).join('');
    if (pagerEl) pagerEl.style.display = 'none';
    if (window.hgj406_reveal) window.hgj406_reveal();
  }

  hgj406_load(kw);
})();
