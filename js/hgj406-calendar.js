/**
 * ============================================================
 * 姓名：胡国静 | 学号：24003140406 | 时间：2026-12-16 | 大模型：DeepSeek-V4.1-Flash
 * ============================================================
 * 岁时日历：月视图渲染、上下月切换、农历与节气标注、节日详情
 *   农历：浏览器原生 Intl 中国历（zh-CN-u-ca-chinese）换算
 *   节气：以 1900-01-06 02:05 为基准的常用回归年公式推算
 *   节日：按农历月日匹配，除夕单独判断（农历十二月最后一天）
 * ============================================================
 */
(function () {
  'use strict';

  const HGJ406_WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const HGJ406_TERMS = ['小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨',
    '立夏', '小满', '芒种', '夏至', '小暑', '大暑', '立秋', '处暑',
    '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至'];
  // 各节气相对 1900-01-06 02:05 的分钟偏移
  const HGJ406_TERM_MS = [0, 21208, 42467, 63836, 85337, 107014, 128867, 150921, 173149, 195551, 218072, 240693,
    263343, 285989, 308563, 331033, 353350, 375494, 397447, 419210, 440795, 462224, 483532, 504758];

  // 农历节日：'月-日' → 节日信息
  const HGJ406_LUNAR_FEST = {
    '1-1': { id: 1, name: '春节', desc: '贴春联、守岁、拜年、放爆竹，一年中最隆重的节日。' },
    '1-15': { id: 2, name: '元宵', desc: '赏花灯、猜灯谜、吃元宵，年的最后一场热闹。' },
    '2-2': { id: 12, name: '龙抬头', desc: '剃龙头、引龙回，春耕由此开始。' },
    '3-3': { id: 17, name: '三月三', desc: '壮族歌圩，对歌、抛绣球、吃五色糯米饭。' },
    '5-5': { id: 4, name: '端午', desc: '悬艾插蒲、佩香囊、赛龙舟，纪念屈原亦驱疫避邪。' },
    '6-24': { id: 15, name: '火把节', desc: '彝族点火把巡田，驱虫祈丰年。' },
    '7-7': { id: 5, name: '七夕', desc: '穿针乞巧、拜织女、观星，中国最浪漫的传统节日。' },
    '7-15': { id: 11, name: '中元', desc: '祭祖放河灯，慎终追远。' },
    '8-15': { id: 6, name: '中秋', desc: '月圆人圆，食月饼、赏桂花、燃灯猜谜。' },
    '9-9': { id: 7, name: '重阳', desc: '插茱萸、饮菊酒、登高远眺，取步步高升之意。' },
    '10-1': { id: 0, name: '寒衣节', desc: '送寒衣、祭先祖，十月一，家家户户送寒衣。' },
    '10-15': { id: 0, name: '下元节', desc: '水官解厄之日，旧时祭炉神、做团子。' },
    '12-8': { id: 10, name: '腊八', desc: '五谷杂粮一锅慢煨，年味从这碗腊八粥开始。' },
    '12-23': { id: 0, name: '小年', desc: '祭灶糖、扫尘土，从这天起开始忙年。' }
  };
  // 按节气定位的节日
  const HGJ406_TERM_FEST = {
    '清明': { id: 3, name: '清明', desc: '扫墓祭祖与踏青郊游并行，慎终追远，亦不负春光。' },
    '冬至': { id: 8, name: '冬至', desc: '冬至大如年，北吃饺子南吃汤圆，数九由此起。' }
  };

  const elGrid = document.getElementById('calGrid');
  if (!elGrid) return;
  const elSlider = document.getElementById('calSlider');

  const elYear = document.getElementById('calYear');
  const elMonth = document.getElementById('calMonth');
  const elSelDay = document.getElementById('calSelDay');
  const elSelWeek = document.getElementById('calSelWeek');
  const elSelLunar = document.getElementById('calSelLunar');
  const elSelFest = document.getElementById('calSelFest');
  const elSelLink = document.getElementById('calSelLink');
  const elList = document.getElementById('calList');
  const elCount = document.getElementById('calMonthCount');

  const hgj406_today = hgj406_clearTime(new Date());
  let hgj406_view = new Date(hgj406_today.getFullYear(), hgj406_today.getMonth(), 1);
  let hgj406_selected = new Date(hgj406_today);

  /** 去掉时分秒，只留日期，便于比较 */
  function hgj406_clearTime(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  /** 补零 */
  function hgj406_pad(n) {
    return String(n).padStart(2, '0');
  }

  /** 农历数字转汉字：1 → 初一、20 → 二十、25 → 廿五 */
  function hgj406_cnDay(n) {
    const digits = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
    if (n <= 10) return '初' + digits[n];
    if (n < 20) return '十' + digits[n - 10];
    if (n === 20) return '二十';
    if (n < 30) return '廿' + digits[n - 20];
    return '三十';
  }

  let hgj406_lunarFmt = null;
  try {
    hgj406_lunarFmt = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { month: 'long', day: 'numeric' });
  } catch (err) {
    hgj406_lunarFmt = null;
  }

  /** 取某日的农历：返回 { month, day, text }，不支持时返回 null */
  function hgj406_lunar(date) {
    if (!hgj406_lunarFmt) return null;
    const parts = hgj406_lunarFmt.formatToParts(date);
    let monthName = '';
    let dayNum = 0;
    parts.forEach(function (p) {
      if (p.type === 'month') monthName = p.value;
      if (p.type === 'day') dayNum = parseInt(p.value, 10) || 0;
    });
    if (!monthName || !dayNum) return null;
    const monthIndex = hgj406_lunarMonthIndex(monthName);
    return {
      month: monthIndex,
      day: dayNum,
      isLeap: monthName.indexOf('闰') === 0,
      text: monthName + hgj406_cnDay(dayNum)
    };
  }

  /** 「冬月」「腊月」等别名转成数字月 */
  function hgj406_lunarMonthIndex(name) {
    const map = {
      '正月': 1, '一月': 1, '二月': 2, '三月': 3, '四月': 4, '五月': 5, '六月': 6,
      '七月': 7, '八月': 8, '九月': 9, '十月': 10, '十一月': 11, '冬月': 11,
      '十二月': 12, '腊月': 12
    };
    const clean = name.replace('闰', '');
    return map[clean] || 0;
  }

  /** 某月第 n 个节气落在几号 */
  function hgj406_termDay(year, termIndex) {
    const ms = 31556925974.7 * (year - 1900) + HGJ406_TERM_MS[termIndex] * 60000;
    const date = new Date(ms + Date.UTC(1900, 0, 6, 2, 5));
    return date.getUTCDate();
  }

  /** 取某日的节气名，没有则返回空串 */
  function hgj406_termName(date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    for (let i = (month - 1) * 2; i <= (month - 1) * 2 + 1; i++) {
      if (hgj406_termDay(year, i) === day) return HGJ406_TERMS[i];
    }
    return '';
  }

  /** 综合判断某日的节日：返回 { name, id, desc } 或 null */
  function hgj406_festival(date) {
    const lunar = hgj406_lunar(date);
    const term = hgj406_termName(date);

    if (term && HGJ406_TERM_FEST[term]) return HGJ406_TERM_FEST[term];

    if (lunar && !lunar.isLeap) {
      const key = lunar.month + '-' + lunar.day;
      if (HGJ406_LUNAR_FEST[key]) return HGJ406_LUNAR_FEST[key];
      // 除夕：农历十二月最后一天（次日为正月初一）
      if (lunar.month === 12) {
        const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
        const nextLunar = hgj406_lunar(next);
        if (nextLunar && nextLunar.month === 1 && nextLunar.day === 1) {
          return { id: 9, name: '除夕', desc: '围炉守岁、辞旧迎新，一桌年夜饭等一句团圆。' };
        }
      }
    }
    return null;
  }

  /** 同一天判断 */
  function hgj406_sameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  /** 渲染整月 */
  function hgj406_render() {
    const year = hgj406_view.getFullYear();
    const month = hgj406_view.getMonth();
    elYear.textContent = year;
    elMonth.textContent = hgj406_pad(month + 1);

    const first = new Date(year, month, 1);
    const startOffset = first.getDay();          // 周日为一周起点
    const start = new Date(year, month, 1 - startOffset);

    let html = '';
    for (let i = 0; i < 42; i++) {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const lunar = hgj406_lunar(date);
      const term = hgj406_termName(date);
      const fest = hgj406_festival(date);
      const isOut = date.getMonth() !== month;
      const isToday = hgj406_sameDay(date, hgj406_today);
      const isSel = hgj406_sameDay(date, hgj406_selected);
      const weekday = date.getDay();

      const cls = ['hgj406_cal__cell'];
      if (isOut) cls.push('hgj406_is-out');
      if (isToday) cls.push('hgj406_is-today');
      if (isSel) cls.push('hgj406_is-sel');
      if (weekday === 0 || weekday === 6) cls.push('hgj406_is-weekend');

      // 小字优先级：节日 > 节气 > 农历日
      let sub = lunar ? hgj406_cnDay(lunar.day) : '';
      let subCls = 'hgj406_cal__sub';
      if (lunar && lunar.day === 1) sub = lunar.text;
      if (term) {
        sub = term;
        subCls += ' hgj406_cal__sub--term';
      }
      if (fest) {
        sub = fest.name;
        subCls += ' hgj406_cal__sub--fest';
        cls.push('hgj406_has-fest');
      }

      html += '<button type="button" class="' + cls.join(' ') + '" role="gridcell" data-date="' +
        date.getFullYear() + '-' + hgj406_pad(date.getMonth() + 1) + '-' + hgj406_pad(date.getDate()) + '">' +
        '<span class="hgj406_cal__day">' + date.getDate() + '</span>' +
        '<span class="' + subCls + '">' + sub + '</span>' +
        (fest ? '<i class="hgj406_cal__mark"></i>' : '') +
        '</button>';
    }
    elGrid.innerHTML = html;
    elGrid.appendChild(elSlider); // innerHTML 会清空，玻璃滑块要重新挂回

    hgj406_renderSide();
    hgj406_renderMonthList();
    // 布局完成后再定位滑块，避免读到 0 尺寸
    window.requestAnimationFrame(function () { hgj406_moveSlider(true); });
  }

  /** 把玻璃滑块移动到当前选中的日期格（instant 为 true 时不播放过渡） */
  function hgj406_moveSlider(instant) {
    if (!elSlider) return;
    const sel = elGrid.querySelector('.hgj406_cal__cell.hgj406_is-sel');
    if (!sel) {
      elSlider.style.opacity = '0';
      return;
    }
    if (instant) elSlider.style.transition = 'none';
    elSlider.style.opacity = '1';
    elSlider.style.width = sel.offsetWidth + 'px';
    elSlider.style.height = sel.offsetHeight + 'px';
    elSlider.style.transform = 'translate(' + sel.offsetLeft + 'px, ' + sel.offsetTop + 'px)';
    if (instant) {
      void elSlider.offsetWidth;  // 强制回流，恢复过渡
      elSlider.style.transition = '';
    }
  }

  /** 右侧选中日期信息 */
  function hgj406_renderSide() {
    const date = hgj406_selected;
    const lunar = hgj406_lunar(date);
    const term = hgj406_termName(date);
    const fest = hgj406_festival(date);

    elSelDay.textContent = date.getDate();
    elSelWeek.textContent = HGJ406_WEEK[date.getDay()];
    elSelLunar.textContent = '公历 ' + date.getFullYear() + '年' + (date.getMonth() + 1) + '月' + date.getDate() + '日' +
      '　农历' + (lunar ? lunar.text : '—') + (term ? '　' + term : '');

    if (fest) {
      elSelFest.innerHTML = '<b>' + fest.name + '</b><span>' + fest.desc + '</span>';
      elSelLink.href = fest.id ? 'detail.html?id=' + fest.id : 'list.html';
      elSelLink.textContent = fest.id ? '查看「' + fest.name + '」详情 →' : '前往节日一览 →';
    } else {
      elSelFest.innerHTML = '<b class="hgj406_cal__none">今日无传统节日</b><span>可翻月看看其他时令，或到节日一览检索。</span>';
      elSelLink.href = 'list.html';
      elSelLink.textContent = '前往节日一览 →';
    }
  }

  /** 右侧本月节日清单 */
  function hgj406_renderMonthList() {
    const year = hgj406_view.getFullYear();
    const month = hgj406_view.getMonth();
    const days = new Date(year, month + 1, 0).getDate();
    let items = '';

    for (let d = 1; d <= days; d++) {
      const date = new Date(year, month, d);
      const fest = hgj406_festival(date);
      if (!fest) continue;
      items += '<li><button type="button" data-date="' + year + '-' + hgj406_pad(month + 1) + '-' + hgj406_pad(d) + '">' +
        '<span class="hgj406_cal__list-day">' + hgj406_pad(d) + '</span>' +
        '<span class="hgj406_cal__list-name">' + fest.name + '</span>' +
        '<span class="hgj406_cal__list-week">' + HGJ406_WEEK[date.getDay()] + '</span>' +
        '</button></li>';
    }
    elCount.textContent = items ? String((items.match(/<li>/g) || []).length) : '0';
    elList.innerHTML = items || '<li class="hgj406_cal__empty">本月没有传统节日，试试翻到上个月。</li>';
  }

  /** 选中某天并同步视图月份 */
  function hgj406_select(dateText) {
    const arr = dateText.split('-').map(Number);
    const next = new Date(arr[0], arr[1] - 1, arr[2]);
    const sameMonth = next.getFullYear() === hgj406_view.getFullYear() &&
      next.getMonth() === hgj406_view.getMonth();
    hgj406_selected = next;

    if (!sameMonth) {
      hgj406_view = new Date(arr[0], arr[1] - 1, 1);
      hgj406_render();
      return;
    }
    // 同月内切换：不重建网格，只换样式，让玻璃滑块真正「滑」过去
    elGrid.querySelectorAll('.hgj406_cal__cell').forEach(function (cell) {
      cell.classList.toggle('hgj406_is-sel', cell.dataset.date === dateText);
    });
    hgj406_moveSlider(false);
    hgj406_renderSide();
  }

  /* ---------- 事件 ---------- */
  elGrid.addEventListener('click', function (e) {
    const cell = e.target.closest('.hgj406_cal__cell');
    if (cell) hgj406_select(cell.dataset.date);
  });

  elList.addEventListener('click', function (e) {
    const btn = e.target.closest('button[data-date]');
    if (btn) hgj406_select(btn.dataset.date);
  });

  document.getElementById('calPrev').addEventListener('click', function () {
    hgj406_view = new Date(hgj406_view.getFullYear(), hgj406_view.getMonth() - 1, 1);
    hgj406_render();
  });

  document.getElementById('calNext').addEventListener('click', function () {
    hgj406_view = new Date(hgj406_view.getFullYear(), hgj406_view.getMonth() + 1, 1);
    hgj406_render();
  });

  document.getElementById('calToday').addEventListener('click', function () {
    hgj406_selected = new Date(hgj406_today);
    hgj406_view = new Date(hgj406_today.getFullYear(), hgj406_today.getMonth(), 1);
    hgj406_render();
  });

  hgj406_render();
})();
