/**
 * ============================================================
 * 姓名：胡国静 | 学号：24003140406 | 时间：2026-12-16 | 大模型：DeepSeek-V4.1-Flash
 * ============================================================
 * 服务入口：Express + SQLite（路径 A）
 * 启动：node server.js（默认 3000 端口）
 * 同时托管前端静态页面，可直接访问 http://localhost:3000/index.html
 * 统一响应：{ code: 0, msg: 'ok', data: {...} }
 * ============================================================
 */

const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const { db } = require('./db');

/* ---------------- 读取 backend/.env（不额外引入 dotenv 依赖） ---------------- */
(function hgj406_loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  fs.readFileSync(envPath, 'utf8').split(/\r?\n/).forEach((line) => {
    const text = line.trim();
    if (!text || text.startsWith('#')) return;
    const i = text.indexOf('=');
    if (i < 0) return;
    const key = text.slice(0, i).trim();
    const val = text.slice(i + 1).trim().replace(/^["']|["']$/g, '');
    if (key && !process.env[key]) process.env[key] = val;
  });
})();

const app = express();
const PORT = process.env.PORT || 3000;

/** 内存态 token 表：token -> { id, username, expire } */
const hgj406_tokens = new Map();

app.use(express.json());

// 开发环境允许跨域，便于前端用 8000 端口调试
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// 托管前端静态资源（父目录）
app.use(express.static(path.join(__dirname, '..')));

/* ---------------- 通用响应封装 ---------------- */
function hgj406_ok(res, data, msg) {
  return res.json({ code: 0, msg: msg || 'ok', data: data });
}
function hgj406_fail(res, code, msg) {
  return res.status(code === 401 ? 401 : 200).json({ code: code, msg: msg, data: null });
}

/* ---------------- 健康检查 ---------------- */
app.get('/api/hgj406/health', (req, res) => {
  const total = db.prepare('SELECT COUNT(*) AS n FROM hgj406_festival').get().n;
  hgj406_ok(res, { status: 'up', festivals: total });
});

/* ---------------- 1. 节日列表（分页 + 季节筛选） ---------------- */
app.get('/api/hgj406/festivals', (req, res) => {
  const season = String(req.query.season || '').trim();
  const group = String(req.query.group || '').trim();
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 8));

  const conds = [];
  const params = [];
  if (season && season !== 'all') {
    conds.push('hgj406_season = ?');
    params.push(season);
  }
  if (group && group !== 'all') {
    conds.push('hgj406_group = ?');
    params.push(group);
  }
  const where = conds.length ? 'WHERE ' + conds.join(' AND ') : '';

  const total = db.prepare('SELECT COUNT(*) AS n FROM hgj406_festival ' + where).get(...params).n;
  const rows = db.prepare(
    'SELECT hgj406_id, hgj406_name, hgj406_group, hgj406_season, hgj406_season_label, hgj406_lunar, ' +
    'hgj406_summary, hgj406_hero, hgj406_tags FROM hgj406_festival ' + where +
    ' ORDER BY hgj406_id ASC LIMIT ? OFFSET ?'
  ).all(...params, size, (page - 1) * size);

  const list = rows.map((r) => ({
    id: r.hgj406_id,
    name: r.hgj406_name,
    group: r.hgj406_group,
    season: r.hgj406_season,
    seasonLabel: r.hgj406_season_label,
    lunar: r.hgj406_lunar,
    summary: r.hgj406_summary,
    hero: r.hgj406_hero,
    tags: JSON.parse(r.hgj406_tags || '[]')
  }));

  hgj406_ok(res, { total: total, page: page, size: size, list: list });
});

/* ---------------- 2. 节日详情 ---------------- */
app.get('/api/hgj406/festivals/:id(\\d+)', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!id || id < 1) return hgj406_fail(res, 1001, '参数错误：id 必须为正整数');

  const r = db.prepare('SELECT * FROM hgj406_festival WHERE hgj406_id = ?').get(id);
  if (!r) return hgj406_fail(res, 1004, '未找到 id 为 ' + id + ' 的节日');

  db.prepare('UPDATE hgj406_festival SET hgj406_views = hgj406_views + 1 WHERE hgj406_id = ?').run(id);

  const extra = JSON.parse(r.hgj406_content || '{}');
  const related = (extra.related || []).map((rid) => {
    const x = db.prepare(
      'SELECT hgj406_id, hgj406_name, hgj406_lunar, hgj406_hero FROM hgj406_festival WHERE hgj406_id = ?'
    ).get(rid);
    return x ? { id: x.hgj406_id, name: x.hgj406_name, lunar: x.hgj406_lunar, hero: x.hgj406_hero } : null;
  }).filter(Boolean);

  hgj406_ok(res, {
    id: r.hgj406_id,
    name: r.hgj406_name,
    group: r.hgj406_group,
    season: r.hgj406_season,
    seasonLabel: r.hgj406_season_label,
    lunar: r.hgj406_lunar,
    duration: r.hgj406_duration,
    summary: r.hgj406_summary,
    hero: r.hgj406_hero,
    tags: JSON.parse(r.hgj406_tags || '[]'),
    sections: extra.sections || [],
    poem: extra.poem || null,
    related: related,
    views: r.hgj406_views + 1
  });
});

/* ---------------- 3. 关键词搜索 ---------------- */
app.get('/api/hgj406/festivals/search', (req, res) => {
  const kw = String(req.query.kw || '').trim();
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 9));

  if (!kw) return hgj406_fail(res, 1001, '参数错误：kw 不能为空');

  const like = '%' + kw + '%';
  const where = 'WHERE hgj406_name LIKE ? OR hgj406_summary LIKE ? OR hgj406_tags LIKE ?';
  const params = [like, like, like];

  const total = db.prepare('SELECT COUNT(*) AS n FROM hgj406_festival ' + where).get(...params).n;
  const rows = db.prepare(
    'SELECT hgj406_id, hgj406_name, hgj406_season_label, hgj406_lunar, hgj406_summary, hgj406_hero ' +
    'FROM hgj406_festival ' + where + ' ORDER BY hgj406_id ASC LIMIT ? OFFSET ?'
  ).all(...params, size, (page - 1) * size);

  hgj406_ok(res, {
    kw: kw,
    total: total,
    page: page,
    size: size,
    list: rows.map((r) => ({
      id: r.hgj406_id,
      name: r.hgj406_name,
      seasonLabel: r.hgj406_season_label,
      lunar: r.hgj406_lunar,
      summary: r.hgj406_summary,
      hero: r.hgj406_hero
    }))
  });
});

/* ---------------- 4. 图形验证码（服务端生成 SVG，内存存储，一次性使用） ---------------- */
/** 验证码缓存：id -> { code, expire }，有效期 5 分钟 */
const hgj406_captchas = new Map();
const HGJ406_CAPTCHA_TTL = 5 * 60 * 1000;
/** 去掉 0/O/1/I/L 等易混淆字符 */
const HGJ406_CAPTCHA_CHARS = 'ABCDEFGHJKMNPQRSTUVWXY23456789';

/** 取 [min, max) 之间的随机数，用于生成验证码的坐标与角度 */
function hgj406_rand(min, max) {
  return min + Math.random() * (max - min);
}

/** 生成 4 位验证码文本 */
function hgj406_captchaText() {
  let text = '';
  for (let i = 0; i < 4; i++) {
    text += HGJ406_CAPTCHA_CHARS[crypto.randomInt(HGJ406_CAPTCHA_CHARS.length)];
  }
  return text;
}

/** 把验证码文本渲染成 SVG：字符随机旋转错位 + 干扰线 + 噪点 */
function hgj406_captchaSvg(text) {
  const colors = ['#9e2b23', '#2f4b3f', '#8a6a1f', '#3a4f7a', '#6b3b5c'];
  let glyphs = '';
  text.split('').forEach((ch, i) => {
    const x = 20 + i * 25;
    const y = 31 + hgj406_rand(-3, 3);
    const rot = hgj406_rand(-20, 20).toFixed(1);
    const size = Math.round(hgj406_rand(24, 30));
    const color = colors[crypto.randomInt(colors.length)];
    glyphs += '<text x="' + x + '" y="' + y.toFixed(0) + '" fill="' + color +
      '" font-family="Arial,Helvetica,sans-serif" font-size="' + size + '" font-weight="700"' +
      ' transform="rotate(' + rot + ' ' + x + ' ' + y.toFixed(0) + ')">' + ch + '</text>';
  });
  let lines = '';
  for (let i = 0; i < 4; i++) {
    lines += '<line x1="' + hgj406_rand(0, 120).toFixed(0) + '" y1="' + hgj406_rand(2, 44).toFixed(0) +
      '" x2="' + hgj406_rand(0, 120).toFixed(0) + '" y2="' + hgj406_rand(2, 44).toFixed(0) +
      '" stroke="rgba(120,100,70,.32)" stroke-width="1"/>';
  }
  let dots = '';
  for (let i = 0; i < 26; i++) {
    dots += '<circle cx="' + hgj406_rand(2, 118).toFixed(0) + '" cy="' + hgj406_rand(2, 42).toFixed(0) +
      '" r="' + hgj406_rand(0.4, 1.6).toFixed(1) + '" fill="rgba(158,43,35,.26)"/>';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="44" viewBox="0 0 120 44">' +
    '<rect width="120" height="44" rx="8" fill="#fdfcf9"/>' +
    '<rect x="0.5" y="0.5" width="119" height="43" rx="8" fill="none" stroke="#e6ded0"/>' +
    lines + dots + glyphs + '</svg>';
}

/** 校验验证码：无论成败都作废，避免同一张图重复使用 */
function hgj406_verifyCaptcha(id, code) {
  const key = String(id || '');
  const item = hgj406_captchas.get(key);
  if (!item) return false;
  hgj406_captchas.delete(key);
  if (item.expire < Date.now()) return false;
  return String(item.code).toUpperCase() === String(code || '').trim().toUpperCase();
}

app.get('/api/hgj406/captcha', (req, res) => {
  const now = Date.now();
  for (const [k, v] of hgj406_captchas) {
    if (v.expire < now) hgj406_captchas.delete(k);
  }
  const text = hgj406_captchaText();
  const id = crypto.randomBytes(9).toString('hex');
  hgj406_captchas.set(id, { code: text, expire: now + HGJ406_CAPTCHA_TTL });
  hgj406_ok(res, {
    id: id,
    image: 'data:image/svg+xml;base64,' + Buffer.from(hgj406_captchaSvg(text), 'utf8').toString('base64'),
    expire: Math.round(HGJ406_CAPTCHA_TTL / 1000)
  });
});

/* ---------------- 5. 用户注册 ---------------- */
app.post('/api/hgj406/user/register', (req, res) => {
  const username = String(req.body.username || '').trim();
  const email = String(req.body.email || '').trim();
  const password = String(req.body.password || '');

  if (!hgj406_verifyCaptcha(req.body.captchaId, req.body.captchaCode)) {
    return hgj406_fail(res, 1005, '验证码错误或已过期，请刷新后重试');
  }

  if (!/^[A-Za-z0-9_]{4,16}$/.test(username)) {
    return hgj406_fail(res, 1001, '用户名需为 4–16 位字母、数字或下划线');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return hgj406_fail(res, 1001, '邮箱格式不正确');
  }
  if (password.length < 6 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return hgj406_fail(res, 1001, '密码至少 6 位，且需同时包含字母与数字');
  }

  const exists = db.prepare('SELECT hgj406_id FROM hgj406_user WHERE hgj406_username = ?').get(username);
  if (exists) return hgj406_fail(res, 1003, '该用户名已被注册');

  const salt = crypto.randomBytes(8).toString('hex');
  const hash = crypto.scryptSync(password, salt, 32).toString('hex');
  const info = db.prepare(
    'INSERT INTO hgj406_user (hgj406_username, hgj406_email, hgj406_password) VALUES (?, ?, ?)'
  ).run(username, email, salt + ':' + hash);

  hgj406_ok(res, { id: Number(info.lastInsertRowid), username: username }, '注册成功');
});

/* ---------------- 6. 用户登录 ---------------- */
app.post('/api/hgj406/user/login', (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');

  if (!hgj406_verifyCaptcha(req.body.captchaId, req.body.captchaCode)) {
    return hgj406_fail(res, 1005, '验证码错误或已过期，请刷新后重试');
  }
  if (!username || !password) return hgj406_fail(res, 1001, '用户名和密码不能为空');

  const user = db.prepare('SELECT * FROM hgj406_user WHERE hgj406_username = ?').get(username);
  if (!user) return hgj406_fail(res, 1002, '账号或密码错误');

  const parts = String(user.hgj406_password).split(':');
  const hash = crypto.scryptSync(password, parts[0], 32).toString('hex');
  if (hash !== parts[1]) return hgj406_fail(res, 1002, '账号或密码错误');

  const token = crypto.randomBytes(24).toString('hex');
  hgj406_tokens.set(token, {
    id: user.hgj406_id,
    username: user.hgj406_username,
    expire: Date.now() + 2 * 60 * 60 * 1000
  });

  hgj406_ok(res, {
    token: token,
    user: { id: user.hgj406_id, username: user.hgj406_username, email: user.hgj406_email }
  }, '登录成功');
});

/* ---------------- 7. 当前登录用户（校验 token） ---------------- */
app.get('/api/hgj406/user/me', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.replace(/^Bearer\s+/i, '');
  const session = hgj406_tokens.get(token);
  if (!session || session.expire < Date.now()) return hgj406_fail(res, 401, '未登录或登录已过期');
  hgj406_ok(res, { id: session.id, username: session.username });
});

/* ---------------- 后台鉴权中间件 ---------------- */
function hgj406_requireAuth(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const session = hgj406_tokens.get(token);
  if (!session || session.expire < Date.now()) return hgj406_fail(res, 401, '未登录或登录已过期');
  req.hgj406_user = session;
  next();
}

/** 解析分页参数 */
function hgj406_pager(req) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 8));
  return { page: page, size: size, offset: (page - 1) * size };
}

// 以下所有 /admin 接口统一校验 token
app.use('/api/hgj406/admin', hgj406_requireAuth);

/* ---------------- 后台统计（仪表盘数据） ---------------- */
app.get('/api/hgj406/admin/stat/overview', (req, res) => {
  const festivalTotal = db.prepare('SELECT COUNT(*) AS n FROM hgj406_festival').get().n;
  const userTotal = db.prepare('SELECT COUNT(*) AS n FROM hgj406_user').get().n;
  const categoryTotal = db.prepare('SELECT COUNT(*) AS n FROM hgj406_category').get().n;
  const views = db.prepare('SELECT IFNULL(SUM(hgj406_views), 0) AS n FROM hgj406_festival').get().n;

  const bySeason = db.prepare(
    'SELECT hgj406_season AS season, hgj406_season_label AS label, COUNT(*) AS count ' +
    'FROM hgj406_festival GROUP BY hgj406_season ORDER BY hgj406_season'
  ).all();

  // 近 14 天新增（按创建日期分组，前端可切 7 / 14 天）
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    days.push(y + '-' + m + '-' + day);
  }
  const festRows = db.prepare(
    'SELECT date(hgj406_created_at) AS d, COUNT(*) AS n FROM hgj406_festival GROUP BY d'
  ).all();
  const userRows = db.prepare(
    'SELECT date(hgj406_created_at) AS d, COUNT(*) AS n FROM hgj406_user GROUP BY d'
  ).all();
  const festMap = {};
  const userMap = {};
  festRows.forEach((r) => { festMap[r.d] = r.n; });
  userRows.forEach((r) => { userMap[r.d] = r.n; });

  const last14 = days.map((d) => ({
    date: d.slice(5),
    festivals: festMap[d] || 0,
    users: userMap[d] || 0
  }));

  // 按类别统计
  const groupRows = db.prepare(
    'SELECT hgj406_group AS g, COUNT(*) AS n FROM hgj406_festival GROUP BY hgj406_group'
  ).all();
  const groupLabel = { core: '核心传统', other: '其他传统', minority: '少数民族' };
  const byGroup = groupRows.map((r) => ({
    group: r.g,
    label: groupLabel[r.g] || r.g,
    count: r.n
  }));

  // 最近新增的 6 条节日
  const recent = db.prepare(
    'SELECT hgj406_id, hgj406_name, hgj406_group, hgj406_lunar, hgj406_created_at, hgj406_views ' +
    'FROM hgj406_festival ORDER BY hgj406_id DESC LIMIT 6'
  ).all().map((r) => ({
    id: r.hgj406_id,
    name: r.hgj406_name,
    group: groupLabel[r.hgj406_group] || r.hgj406_group,
    lunar: r.hgj406_lunar || '—',
    createdAt: (r.hgj406_created_at || '').slice(0, 10),
    views: r.hgj406_views
  }));

  hgj406_ok(res, {
    festivalTotal: festivalTotal,
    userTotal: userTotal,
    categoryTotal: categoryTotal,
    views: views,
    bySeason: bySeason,
    byGroup: byGroup,
    last14: last14,
    recent: recent,
    topFestivals: db.prepare(
      'SELECT hgj406_id, hgj406_name, hgj406_group, hgj406_views FROM hgj406_festival ' +
      'ORDER BY hgj406_views DESC, hgj406_id ASC LIMIT 6'
    ).all().map((r) => ({
      id: r.hgj406_id,
      name: r.hgj406_name,
      group: groupLabel[r.hgj406_group] || r.hgj406_group,
      views: r.hgj406_views
    }))
  });
});

/* ---------------- 后台：节日管理 ---------------- */
app.get('/api/hgj406/admin/festivals', (req, res) => {
  const { page, size, offset } = hgj406_pager(req);
  const kw = String(req.query.kw || '').trim();
  const like = '%' + kw + '%';
  const where = kw ? 'WHERE hgj406_name LIKE ? OR hgj406_summary LIKE ?' : '';
  const params = kw ? [like, like] : [];

  const total = db.prepare('SELECT COUNT(*) AS n FROM hgj406_festival ' + where).get(...params).n;
  const rows = db.prepare(
    'SELECT * FROM hgj406_festival ' + where + ' ORDER BY hgj406_id ASC LIMIT ? OFFSET ?'
  ).all(...params, size, offset);

  hgj406_ok(res, {
    total: total, page: page, size: size,
    list: rows.map((r) => ({
      id: r.hgj406_id,
      name: r.hgj406_name,
      group: r.hgj406_group,
      season: r.hgj406_season,
      seasonLabel: r.hgj406_season_label,
      lunar: r.hgj406_lunar,
      duration: r.hgj406_duration,
      summary: r.hgj406_summary,
      hero: r.hgj406_hero,
      tags: JSON.parse(r.hgj406_tags || '[]'),
      views: r.hgj406_views
    }))
  });
});

app.post('/api/hgj406/admin/festivals', (req, res) => {
  const b = req.body || {};
  if (!b.name || !b.season) return hgj406_fail(res, 1001, '节日名称与季节不能为空');
  const info = db.prepare(
    'INSERT INTO hgj406_festival (hgj406_name, hgj406_group, hgj406_season, hgj406_season_label, hgj406_lunar, ' +
    'hgj406_duration, hgj406_summary, hgj406_hero, hgj406_tags, hgj406_content) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(
    b.name, b.group || 'core', b.season, b.seasonLabel || '', b.lunar || '', b.duration || '',
    b.summary || '', b.hero || '', JSON.stringify(b.tags || []),
    JSON.stringify({ sections: b.sections || [], poem: b.poem || null, related: b.related || [] })
  );
  hgj406_ok(res, { id: Number(info.lastInsertRowid) }, '新增成功');
});

app.put('/api/hgj406/admin/festivals/:id(\\d+)', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const b = req.body || {};
  const exist = db.prepare('SELECT hgj406_id FROM hgj406_festival WHERE hgj406_id = ?').get(id);
  if (!exist) return hgj406_fail(res, 1004, '未找到该节日');

  db.prepare(
    'UPDATE hgj406_festival SET hgj406_name = ?, hgj406_group = ?, hgj406_season = ?, hgj406_season_label = ?, ' +
    'hgj406_lunar = ?, hgj406_duration = ?, hgj406_summary = ?, hgj406_hero = ?, hgj406_tags = ? ' +
    'WHERE hgj406_id = ?'
  ).run(
    b.name, b.group || 'core', b.season, b.seasonLabel || '', b.lunar || '', b.duration || '',
    b.summary || '', b.hero || '', JSON.stringify(b.tags || []), id
  );
  hgj406_ok(res, { id: id }, '修改成功');
});

app.delete('/api/hgj406/admin/festivals/:id(\\d+)', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const info = db.prepare('DELETE FROM hgj406_festival WHERE hgj406_id = ?').run(id);
  if (info.changes === 0) return hgj406_fail(res, 1004, '未找到该节日');
  hgj406_ok(res, { id: id }, '删除成功');
});

/* ---------------- 后台：分类管理 ---------------- */
app.get('/api/hgj406/admin/categories', (req, res) => {
  const { page, size, offset } = hgj406_pager(req);
  const kw = String(req.query.kw || '').trim();
  const like = '%' + kw + '%';
  const where = kw ? 'WHERE hgj406_name LIKE ? OR hgj406_desc LIKE ?' : '';
  const params = kw ? [like, like] : [];

  const total = db.prepare('SELECT COUNT(*) AS n FROM hgj406_category ' + where).get(...params).n;
  const rows = db.prepare(
    'SELECT * FROM hgj406_category ' + where + ' ORDER BY hgj406_sort ASC, hgj406_id ASC LIMIT ? OFFSET ?'
  ).all(...params, size, offset);

  hgj406_ok(res, {
    total: total, page: page, size: size,
    list: rows.map((r) => ({
      id: r.hgj406_id, key: r.hgj406_key, name: r.hgj406_name,
      desc: r.hgj406_desc, sort: r.hgj406_sort
    }))
  });
});

app.post('/api/hgj406/admin/categories', (req, res) => {
  const b = req.body || {};
  if (!b.key || !b.name) return hgj406_fail(res, 1001, '分类标识与名称不能为空');
  const dup = db.prepare('SELECT hgj406_id FROM hgj406_category WHERE hgj406_key = ?').get(b.key);
  if (dup) return hgj406_fail(res, 1003, '该分类标识已存在');
  const info = db.prepare(
    'INSERT INTO hgj406_category (hgj406_key, hgj406_name, hgj406_desc, hgj406_sort) VALUES (?, ?, ?, ?)'
  ).run(b.key, b.name, b.desc || '', parseInt(b.sort, 10) || 0);
  hgj406_ok(res, { id: Number(info.lastInsertRowid) }, '新增成功');
});

app.put('/api/hgj406/admin/categories/:id(\\d+)', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const b = req.body || {};
  const info = db.prepare(
    'UPDATE hgj406_category SET hgj406_key = ?, hgj406_name = ?, hgj406_desc = ?, hgj406_sort = ? WHERE hgj406_id = ?'
  ).run(b.key, b.name, b.desc || '', parseInt(b.sort, 10) || 0, id);
  if (info.changes === 0) return hgj406_fail(res, 1004, '未找到该分类');
  hgj406_ok(res, { id: id }, '修改成功');
});

app.delete('/api/hgj406/admin/categories/:id(\\d+)', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const info = db.prepare('DELETE FROM hgj406_category WHERE hgj406_id = ?').run(id);
  if (info.changes === 0) return hgj406_fail(res, 1004, '未找到该分类');
  hgj406_ok(res, { id: id }, '删除成功');
});

/* ---------------- 后台：用户管理 ---------------- */
app.get('/api/hgj406/admin/users', (req, res) => {
  const { page, size, offset } = hgj406_pager(req);
  const kw = String(req.query.kw || '').trim();
  const like = '%' + kw + '%';
  const where = kw ? 'WHERE hgj406_username LIKE ? OR hgj406_email LIKE ?' : '';
  const params = kw ? [like, like] : [];

  const total = db.prepare('SELECT COUNT(*) AS n FROM hgj406_user ' + where).get(...params).n;
  const rows = db.prepare(
    'SELECT hgj406_id, hgj406_username, hgj406_email, hgj406_created_at FROM hgj406_user ' +
    where + ' ORDER BY hgj406_id ASC LIMIT ? OFFSET ?'
  ).all(...params, size, offset);

  hgj406_ok(res, {
    total: total, page: page, size: size,
    list: rows.map((r) => ({
      id: r.hgj406_id, username: r.hgj406_username,
      email: r.hgj406_email, createdAt: r.hgj406_created_at
    }))
  });
});

app.post('/api/hgj406/admin/users', (req, res) => {
  const b = req.body || {};
  if (!/^[A-Za-z0-9_]{4,16}$/.test(b.username || '')) return hgj406_fail(res, 1001, '用户名需为 4–16 位字母、数字或下划线');
  if (!b.password || b.password.length < 6) return hgj406_fail(res, 1001, '密码至少 6 位');
  const dup = db.prepare('SELECT hgj406_id FROM hgj406_user WHERE hgj406_username = ?').get(b.username);
  if (dup) return hgj406_fail(res, 1003, '该用户名已存在');

  const salt = crypto.randomBytes(8).toString('hex');
  const hash = crypto.scryptSync(b.password, salt, 32).toString('hex');
  const info = db.prepare(
    'INSERT INTO hgj406_user (hgj406_username, hgj406_email, hgj406_password) VALUES (?, ?, ?)'
  ).run(b.username, b.email || '', salt + ':' + hash);
  hgj406_ok(res, { id: Number(info.lastInsertRowid) }, '新增成功');
});

app.put('/api/hgj406/admin/users/:id(\\d+)', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const b = req.body || {};
  const info = db.prepare('UPDATE hgj406_user SET hgj406_email = ? WHERE hgj406_id = ?').run(b.email || '', id);
  if (info.changes === 0) return hgj406_fail(res, 1004, '未找到该用户');
  hgj406_ok(res, { id: id }, '修改成功');
});

app.delete('/api/hgj406/admin/users/:id(\\d+)', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (req.hgj406_user.id === id) return hgj406_fail(res, 1001, '不能删除当前登录账号');
  const info = db.prepare('DELETE FROM hgj406_user WHERE hgj406_id = ?').run(id);
  if (info.changes === 0) return hgj406_fail(res, 1004, '未找到该用户');
  hgj406_ok(res, { id: id }, '删除成功');
});

/* ---------------- 20. AI 问答（大模型调用，密钥只放后端） ---------------- */
const HGJ406_LLM = {
  base: (process.env.HGJ406_LLM_BASE || 'https://api.deepseek.com/v1').replace(/\/+$/, ''),
  key: process.env.HGJ406_LLM_KEY || '',
  model: process.env.HGJ406_LLM_MODEL || 'deepseek-chat'
};

/** 按问题检索最相关的节日，作为大模型的参考资料 */
function hgj406_ai_refs(question) {
  const rows = db.prepare(
    'SELECT hgj406_id, hgj406_name, hgj406_season_label, hgj406_lunar, hgj406_summary, hgj406_tags FROM hgj406_festival'
  ).all();
  const chars = String(question).replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g, '');
  const scored = rows.map((r) => {
    const text = r.hgj406_name + (r.hgj406_summary || '') + (r.hgj406_tags || '');
    let score = 0;
    for (const c of new Set(chars)) {
      if (text.indexOf(c) >= 0) score += r.hgj406_name.indexOf(c) >= 0 ? 3 : 1;
    }
    return { row: r, score: score };
  }).sort((a, b) => b.score - a.score);
  const hit = scored.filter((s) => s.score > 0).slice(0, 4);
  return (hit.length ? hit : scored.slice(0, 3)).map((s) => s.row);
}

/** 未配置密钥时的本地兜底回答：直接用检索到的节日资料拼接 */
function hgj406_ai_local(question, refs) {
  if (!refs.length) return '暂时没有检索到相关节日资料，可以换一种问法，例如「中秋为什么要吃月饼」。';
  return refs.map((r) => '【' + r.hgj406_name + '】' + r.hgj406_season_label + ' · ' + r.hgj406_lunar + '：' + (r.hgj406_summary || '')).join('\n');
}

app.get('/api/hgj406/ai/status', (req, res) => {
  hgj406_ok(res, { enabled: !!HGJ406_LLM.key, model: HGJ406_LLM.key ? HGJ406_LLM.model : 'local' });
});

app.post('/api/hgj406/ai/ask', async (req, res) => {
  const question = String((req.body && req.body.question) || '').trim();
  if (question.length < 2) return hgj406_fail(res, 1001, '问题至少 2 个字');
  if (question.length > 200) return hgj406_fail(res, 1001, '问题最多 200 个字');

  const refs = hgj406_ai_refs(question);
  const refBrief = refs.map((r) => '- ' + r.hgj406_name + '（' + r.hgj406_season_label + '，' + r.hgj406_lunar + '）：' + (r.hgj406_summary || '')).join('\n');
  const payloadRefs = refs.map((r) => ({ id: r.hgj406_id, name: r.hgj406_name, lunar: r.hgj406_lunar }));

  // 未配置密钥：走本地知识库兜底，保证功能可用
  if (!HGJ406_LLM.key) {
    return hgj406_ok(res, { answer: hgj406_ai_local(question, refs), mode: 'local', model: 'local', refs: payloadRefs });
  }

  const system = [
    '你是「中国传统节日主题网站」的科普问答助手，回答要准确、简洁、有依据。',
    '只回答与中国传统节日、节气、民俗、节令饮食、相关诗词有关的问题；与主题无关时礼貌说明并给出可问的方向。',
    '回答控制在 180 字以内，可分 2–3 句；涉及具体节日时优先使用下面给出的站内资料，不要编造不存在的习俗。',
    '',
    '站内资料：',
    refBrief
  ].join('\n');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const resp = await fetch(HGJ406_LLM.base + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + HGJ406_LLM.key },
      body: JSON.stringify({
        model: HGJ406_LLM.model,
        temperature: 0.6,
        max_tokens: 500,
        messages: [{ role: 'system', content: system }, { role: 'user', content: question }]
      }),
      signal: controller.signal
    });
    if (!resp.ok) throw new Error('上游返回 ' + resp.status);
    const json = await resp.json();
    const answer = json && json.choices && json.choices[0] && json.choices[0].message
      ? String(json.choices[0].message.content || '').trim() : '';
    if (!answer) throw new Error('上游返回空内容');
    hgj406_ok(res, { answer: answer, mode: 'llm', model: HGJ406_LLM.model, refs: payloadRefs });
  } catch (err) {
    // 上游异常不影响使用：降级为本地知识库回答，并说明原因
    hgj406_ok(res, {
      answer: hgj406_ai_local(question, refs),
      mode: 'local',
      model: 'local',
      downgrade: String(err && err.message ? err.message : err),
      refs: payloadRefs
    });
  } finally {
    clearTimeout(timer);
  }
});

/* ---------------- 统一 404 ---------------- */
app.use('/api', (req, res) => {
  hgj406_fail(res, 1404, '接口不存在：' + req.path);
});

app.listen(PORT, () => {
  console.log('[server] http://localhost:' + PORT);
  console.log('[server] 静态页面：http://localhost:' + PORT + '/index.html');
  console.log('[server] 接口根路径：http://localhost:' + PORT + '/api/hgj406');
});
