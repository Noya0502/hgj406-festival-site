/**
 * ============================================================
 * 姓名：胡国静 | 学号：24003140406 | 时间：2026-12-16 | 大模型：DeepSeek-V4.1-Flash
 * ============================================================
 * 公共数据访问层
 * 优先请求后端接口（路径 A：Express + SQLite）；
 * 若后端未启动，自动回退到 data/hgj406-festivals.json，保证静态演示可用。
 * 统一响应格式：{ code: 0, msg: 'ok', data: {...} }
 * ============================================================
 */

const HGJ406_API_BASE = 'http://localhost:3000/api/hgj406';
const HGJ406_DATA_FILE = 'data/hgj406-festivals.json';

/** 读取本地 JSON 兜底数据（仅在后端不可用时使用） */
async function hgj406_loadLocalData() {
  const res = await fetch(HGJ406_DATA_FILE);
  return res.json();
}

/**
 * 请求接口，失败时返回 null
 * @param {string} path 接口路径，如 /festivals?page=1
 * @returns {Promise<object|null>} data 字段
 */
async function hgj406_request(path) {
  try {
    const res = await fetch(HGJ406_API_BASE + path);
    if (!res.ok) return null;
    const json = await res.json();
    if (json.code !== 0) return null;
    return json.data;
  } catch (err) {
    return null;
  }
}

/**
 * 获取节日列表（分页 + 季节筛选）
 * @param {{season?:string, page?:number, size?:number}} opt
 */
async function hgj406_getFestivals(opt) {
  const season = (opt && opt.season) || 'all';
  const group = (opt && opt.group) || 'all';
  const page = (opt && opt.page) || 1;
  const size = (opt && opt.size) || 8;

  const api = await hgj406_request(
    '/festivals?season=' + encodeURIComponent(season) +
    '&group=' + encodeURIComponent(group) +
    '&page=' + page + '&size=' + size
  );
  if (api) return api;

  // 兜底：本地 JSON 过滤 + 分页
  const raw = await hgj406_loadLocalData();
  let list = raw.festivals;
  if (season !== 'all') list = list.filter((f) => f.season === season);
  if (group !== 'all') list = list.filter((f) => (f.group || 'core') === group);
  const total = list.length;
  const start = (page - 1) * size;
  return {
    total: total,
    page: page,
    size: size,
    list: list.slice(start, start + size).map((f) => ({
      id: f.id,
      name: f.name,
      group: f.group || 'core',
      season: f.season,
      seasonLabel: f.seasonLabel,
      lunar: f.lunar,
      summary: f.summary,
      hero: f.hero,
      tags: f.tags
    }))
  };
}

/**
 * 获取单个节日详情
 * @param {number} id 节日 id
 */
async function hgj406_getFestival(id) {
  const api = await hgj406_request('/festivals/' + id);
  if (api) return api;

  const raw = await hgj406_loadLocalData();
  const f = raw.festivals.find((x) => x.id === Number(id));
  if (!f) return null;
  return {
    id: f.id,
    name: f.name,
    season: f.season,
    seasonLabel: f.seasonLabel,
    lunar: f.lunar,
    duration: f.duration,
    summary: f.summary,
    hero: f.hero,
    tags: f.tags,
    sections: f.sections,
    poem: f.poem,
    related: f.related
      .map((rid) => raw.festivals.find((x) => x.id === rid))
      .filter(Boolean)
      .map((x) => ({ id: x.id, name: x.name, lunar: x.lunar, hero: x.hero }))
  };
}

/**
 * 关键词搜索
 * @param {string} kw 关键词
 */
async function hgj406_searchFestivals(kw) {
  const api = await hgj406_request('/festivals/search?kw=' + encodeURIComponent(kw));
  if (api) return api;

  const raw = await hgj406_loadLocalData();
  const hit = raw.festivals.filter(
    (f) =>
      f.name.indexOf(kw) > -1 ||
      f.summary.indexOf(kw) > -1 ||
      f.tags.join('').indexOf(kw) > -1
  );
  return {
    kw: kw,
    total: hit.length,
    page: 1,
    size: hit.length,
    list: hit.map((f) => ({
      id: f.id,
      name: f.name,
      seasonLabel: f.seasonLabel,
      lunar: f.lunar,
      summary: f.summary,
      hero: f.hero
    }))
  };
}

/**
 * 图片加载失败时的降级：替换为朱红底大字块，避免出现破图
 * @param {HTMLImageElement} img 带 data-name 属性的图片元素
 */
function hgj406_imgFallback(img) {
  const name = img.getAttribute('data-name') || img.getAttribute('alt') || '';
  const box = document.createElement('div');
  box.className = 'hgj406_card__pic--alt';
  box.textContent = name.charAt(0);
  img.replaceWith(box);
}

/**
 * 转义 HTML，避免接口数据中的特殊字符破坏结构
 * @param {string} str
 */
function hgj406_escape(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
