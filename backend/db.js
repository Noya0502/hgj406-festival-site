/**
 * ============================================================
 * 姓名：胡国静 | 学号：24003140406 | 时间：2026-12-16 | 大模型：DeepSeek-V4.1-Flash
 * ============================================================
 * 数据库模块：建库、建表、写入测试数据
 * 使用 Node.js 内置 node:sqlite（无需额外编译依赖）
 * 执行方式：node db.js
 * ============================================================
 */

const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const DB_PATH = path.join(__dirname, 'hgj406.db');
const SEED_PATH = path.join(__dirname, '..', 'data', 'hgj406-festivals.json');

const db = new DatabaseSync(DB_PATH);

/** 建表：节日主表 */
function hgj406_createTable() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS hgj406_festival (
      hgj406_id           INTEGER PRIMARY KEY,
      hgj406_name         TEXT    NOT NULL,
      hgj406_group        TEXT    NOT NULL DEFAULT 'core',
      hgj406_season       TEXT    NOT NULL,
      hgj406_season_label TEXT,
      hgj406_lunar        TEXT,
      hgj406_duration     TEXT,
      hgj406_summary      TEXT,
      hgj406_hero         TEXT,
      hgj406_tags         TEXT,
      hgj406_content      TEXT,
      hgj406_views        INTEGER NOT NULL DEFAULT 0,
      hgj406_created_at   TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
    );
  `);
}

/** 建表：用户表（密码使用 scrypt 加盐哈希存储） */
function hgj406_createUserTable() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS hgj406_user (
      hgj406_id         INTEGER PRIMARY KEY AUTOINCREMENT,
      hgj406_username   TEXT    NOT NULL UNIQUE,
      hgj406_email      TEXT    NOT NULL,
      hgj406_password   TEXT    NOT NULL,
      hgj406_created_at TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
    );
  `);
}

/** 建表：季节分类表（后台可维护） */
function hgj406_createCategoryTable() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS hgj406_category (
      hgj406_id   INTEGER PRIMARY KEY AUTOINCREMENT,
      hgj406_key  TEXT    NOT NULL UNIQUE,
      hgj406_name TEXT    NOT NULL,
      hgj406_desc TEXT,
      hgj406_sort INTEGER NOT NULL DEFAULT 0
    );
  `);
  const n = db.prepare('SELECT COUNT(*) AS n FROM hgj406_category').get().n;
  if (n === 0) {
    const ins = db.prepare(
      'INSERT INTO hgj406_category (hgj406_key, hgj406_name, hgj406_desc, hgj406_sort) VALUES (?, ?, ?, ?)'
    );
    ins.run('spring', '春季节日', '春节、元宵等岁首节庆', 1);
    ins.run('summer', '夏季节日', '清明、端午、七夕等仲夏节庆', 2);
    ins.run('autumn', '秋季节日', '中秋、重阳等秋收节庆', 3);
    ins.run('winter', '冬季节日', '冬至等岁末节庆', 4);
    console.log('[seed] 写入 4 条季节分类');
  }
}

/** 写入测试数据（逐条 INSERT OR IGNORE，便于扩充数据后增量入库） */
function hgj406_seed() {
  const raw = JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'));
  const insert = db.prepare(`
    INSERT OR IGNORE INTO hgj406_festival
      (hgj406_id, hgj406_name, hgj406_group, hgj406_season, hgj406_season_label, hgj406_lunar,
       hgj406_duration, hgj406_summary, hgj406_hero, hgj406_tags, hgj406_content)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let added = 0;
  for (const f of raw.festivals) {
    const info = insert.run(
      f.id,
      f.name,
      f.group || 'core',
      f.season,
      f.seasonLabel,
      f.lunar,
      f.duration,
      f.summary,
      f.hero,
      JSON.stringify(f.tags),
      JSON.stringify({ sections: f.sections, poem: f.poem, related: f.related })
    );
    if (info.changes > 0) added++;
  }
  console.log('[seed] 新增 ' + added + ' 条，数据源共 ' + raw.festivals.length + ' 条');
}

/** 旧库升级：为节日表补充分类字段 */
function hgj406_migrateFestivalGroup() {
  const cols = db.prepare('PRAGMA table_info(hgj406_festival)').all().map((c) => c.name);
  if (cols.indexOf('hgj406_group') === -1) {
    db.exec("ALTER TABLE hgj406_festival ADD COLUMN hgj406_group TEXT NOT NULL DEFAULT 'core'");
    console.log('[migrate] 已为节日表补充 hgj406_group 字段');
  }
}

hgj406_createTable();
hgj406_migrateFestivalGroup();
hgj406_createUserTable();
hgj406_createCategoryTable();
hgj406_seed();

if (require.main === module) {
  const total = db.prepare('SELECT COUNT(*) AS n FROM hgj406_festival').get().n;
  console.log('[db] 数据库位置：' + DB_PATH);
  console.log('[db] 当前记录数：' + total);
}

module.exports = { db, hgj406_createTable, hgj406_migrateFestivalGroup, hgj406_createUserTable, hgj406_createCategoryTable, hgj406_seed, DB_PATH };
