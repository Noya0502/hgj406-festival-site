/**
 * ============================================================
 * 姓名：胡国静 | 学号：24003140406 | 时间：2026-12-17 | 大模型：DeepSeek-V4.1-Flash
 * ============================================================
 * 节日问答脚本：把问题发给后端 /api/hgj406/ai/ask，
 * 由后端携带站内节日资料调用大模型；未配置密钥时后端降级为本地知识库。
 * ============================================================
 */

(function () {
  const HGJ406_AI_API = '/api/hgj406/ai/ask';
  const HGJ406_STATUS_API = '/api/hgj406/ai/status';

  const logEl = document.getElementById('aiLog');
  const inputEl = document.getElementById('aiInput');
  const sendBtn = document.getElementById('aiSend');
  const tipEl = document.getElementById('aiTip');
  const statusEl = document.getElementById('aiStatus');
  const examplesEl = document.getElementById('aiExamples');
  if (!logEl || !inputEl || !sendBtn) return;

  let hgj406_busy = false;

  /** 转义 HTML，防止模型输出里的尖括号破坏结构 */
  function hgj406_esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /** 追加一条对话气泡：role = 'user' | 'bot' */
  function hgj406_bubble(role, html) {
    const wrap = document.createElement('div');
    wrap.className = 'hgj406_bubble hgj406_bubble--' + role;
    wrap.innerHTML =
      '<span class="hgj406_bubble__who">' + (role === 'user' ? '我' : '岁时') + '</span>' +
      '<div class="hgj406_bubble__body">' + html + '</div>';
    logEl.appendChild(wrap);
    logEl.scrollTop = logEl.scrollHeight;
    return wrap;
  }

  /** 引用节日：可点进详情页 */
  function hgj406_refsHtml(refs) {
    if (!refs || !refs.length) return '';
    return '<div class="hgj406_bubble__refs">' +
      refs.map(function (r) {
        return '<a href="detail.html?id=' + r.id + '" title="' + hgj406_esc(r.lunar) + '">' + hgj406_esc(r.name) + '</a>';
      }).join('') + '</div>';
  }

  /** 检查后端模型状态，显示徽标 */
  async function hgj406_checkStatus() {
    if (!statusEl) return;
    try {
      const res = await fetch(HGJ406_STATUS_API);
      const json = await res.json();
      const enabled = json && json.code === 0 && json.data && json.data.enabled;
      statusEl.textContent = enabled
        ? '大模型已接入 · ' + json.data.model
        : '未配置密钥 · 当前使用站内知识库回答';
      statusEl.classList.toggle('hgj406_is-local', !enabled);
    } catch (e) {
      statusEl.textContent = '未连接到后端服务';
      statusEl.classList.add('hgj406_is-local');
    }
  }

  /** 发送问题：渲染用户气泡 + 加载态 + 结果气泡 */
  async function hgj406_ask(question) {
    const text = String(question || '').trim();
    if (hgj406_busy) return;
    if (text.length < 2) {
      tipEl.textContent = '问题至少 2 个字，再补充一下试试。';
      tipEl.classList.add('hgj406_is-warn');
      inputEl.focus();
      return;
    }
    tipEl.classList.remove('hgj406_is-warn');
    tipEl.textContent = '最多 200 字；回答仅供学习参考，具体习俗以地方志为准。';

    hgj406_busy = true;
    sendBtn.disabled = true;
    inputEl.value = '';
    hgj406_bubble('user', hgj406_esc(text));
    const pending = hgj406_bubble('bot', '<span class="hgj406_dots"><i></i><i></i><i></i></span>');

    try {
      const res = await fetch(HGJ406_AI_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text })
      });
      const json = await res.json();
      if (!json || json.code !== 0) {
        pending.querySelector('.hgj406_bubble__body').innerHTML =
          '<span class="hgj406_bubble__err">' + hgj406_esc((json && json.msg) || '回答失败，请稍后再试') + '</span>';
        return;
      }
      const d = json.data || {};
      const para = hgj406_esc(d.answer || '').replace(/\n/g, '<br />');
      const tag = d.mode === 'llm'
        ? '<span class="hgj406_bubble__tag">大模型 · ' + hgj406_esc(d.model) + '</span>'
        : '<span class="hgj406_bubble__tag hgj406_is-local">站内知识库</span>';
      pending.querySelector('.hgj406_bubble__body').innerHTML =
        '<p>' + para + '</p>' + hgj406_refsHtml(d.refs) + tag;
      logEl.scrollTop = logEl.scrollHeight;
    } catch (err) {
      pending.querySelector('.hgj406_bubble__body').innerHTML =
        '<span class="hgj406_bubble__err">网络异常：' + hgj406_esc(err.message) + '</span>';
    } finally {
      hgj406_busy = false;
      sendBtn.disabled = false;
      inputEl.focus();
    }
  }

  sendBtn.addEventListener('click', function () { hgj406_ask(inputEl.value); });
  inputEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); hgj406_ask(inputEl.value); }
  });
  if (examplesEl) {
    examplesEl.addEventListener('click', function (e) {
      const btn = e.target.closest('button');
      if (!btn) return;
      inputEl.value = btn.textContent.trim();
      hgj406_ask(inputEl.value);
    });
  }

  hgj406_checkStatus();
  hgj406_bubble('bot', '<p>你好，我是「岁时」。可以问我节日来历、习俗、节令饮食或相关诗词，例如「七夕为什么要乞巧」。</p>');
})();
