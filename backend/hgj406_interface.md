<!--
  ============================================================
  姓名：胡国静 | 学号：24003140406 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
  ============================================================
  本文件为「接口记录」，一律追加写入，不覆盖既有内容。
  追加格式：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
  ============================================================
-->

# hgj406_interface.md（接口记录）

## 统一响应格式

所有接口统一返回如下 JSON 结构：

```json
{
  "code": 0,
  "msg": "提示信息",
  "data": {}
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| code | int | 0 表示成功，非 0 表示失败 |
| msg | string | 提示信息 |
| data | object / array / null | 业务数据 |

失败示例：

```json
{
  "code": 1001,
  "msg": "参数错误：id 不能为空",
  "data": null
}
```

---

## 已实现接口

暂无。当前项目为纯静态前端页面（index / explore / game），尚未接入后端接口。

后续新增接口时，请在文件末尾按上述格式追加，不得修改本文件已有内容。

---

## 接口 01　健康检查

- **路径**：`/api/hgj406/health`
- **方法**：GET
- **请求参数**：无

```http
GET http://localhost:3000/api/hgj406/health
```

- **响应格式**：

```json
{ "code": 0, "msg": "ok", "data": { "status": "up", "festivals": 8 } }
```

- **修改时间**：2026-12-16

---

## 接口 02　节日列表（分页 + 季节筛选）

- **路径**：`/api/hgj406/festivals`
- **方法**：GET
- **请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| season | string | 否 | `all` / `spring` / `summer` / `autumn` / `winter`，缺省 `all` |
| group | string | 否 | `all` / `core`（核心传统）/ `other`（其他传统）/ `minority`（少数民族），缺省 `all` |
| page | int | 否 | 页码，从 1 开始，缺省 1 |
| size | int | 否 | 每页条数，缺省 8，最大 50 |

```http
GET http://localhost:3000/api/hgj406/festivals?season=autumn&page=1&size=8
```

- **响应格式**：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 2,
    "page": 1,
    "size": 8,
    "list": [
      {
        "id": 6,
        "name": "中秋",
        "group": "core",
        "season": "autumn",
        "seasonLabel": "秋",
        "lunar": "农历八月十五",
        "summary": "月圆人圆，食月饼、赏桂花、燃灯猜谜，阖家团圆。",
        "hero": "images/fest-zhongqiu.jpg",
        "tags": ["赏月", "月饼", "团圆"]
      }
    ]
  }
}
```

- **修改时间**：2026-12-16

---

## 接口 03　节日详情

- **路径**：`/api/hgj406/festivals/:id`
- **方法**：GET
- **请求参数**：

| 参数 | 位置 | 类型 | 必填 | 说明 |
|------|------|------|------|------|
| id | path | int | 是 | 节日 id，必须为正整数 |

```http
GET http://localhost:3000/api/hgj406/festivals/4
```

- **响应格式**：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "id": 4,
    "name": "端午",
    "season": "summer",
    "seasonLabel": "夏",
    "lunar": "农历五月初五",
    "duration": "仲夏驱疫之节",
    "summary": "悬艾插蒲、佩香囊、赛龙舟，纪念屈原亦驱疫避邪。",
    "hero": "images/fest-duanwu.jpg",
    "tags": ["赛龙舟", "佩香囊", "悬艾"],
    "sections": [
      { "title": "节日起源", "paras": ["……"] },
      { "title": "主要习俗", "paras": ["……"] },
      { "title": "节令食俗", "paras": ["……"] }
    ],
    "poem": { "text": "彩线轻缠红玉臂，小符斜挂绿云鬟。", "from": "苏轼《浣溪沙·端午》" },
    "related": [
      { "id": 3, "name": "清明", "lunar": "公历四月五日前后", "hero": "images/fest-qingming.jpg" }
    ],
    "views": 1
  }
}
```

- **失败示例**：

```json
{ "code": 1004, "msg": "未找到 id 为 99 的节日", "data": null }
```

- **修改时间**：2026-12-16

---

## 接口 04　关键词搜索

- **路径**：`/api/hgj406/festivals/search`
- **方法**：GET
- **请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| kw | string | 是 | 关键词，匹配名称、简介、标签 |
| page | int | 否 | 页码，缺省 1 |
| size | int | 否 | 每页条数，缺省 9 |

```http
GET http://localhost:3000/api/hgj406/festivals/search?kw=龙舟&page=1
```

- **响应格式**：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "kw": "龙舟",
    "total": 1,
    "page": 1,
    "size": 9,
    "list": [
      {
        "id": 4,
        "name": "端午",
        "seasonLabel": "夏",
        "lunar": "农历五月初五",
        "summary": "悬艾插蒲、佩香囊、赛龙舟，纪念屈原亦驱疫避邪。",
        "hero": "images/fest-duanwu.jpg"
      }
    ]
  }
}
```

- **失败示例**：

```json
{ "code": 1001, "msg": "参数错误：kw 不能为空", "data": null }
```

- **修改时间**：2026-12-16

---

## 接口路由说明

Express 中详情路由声明为正则约束 `'/api/hgj406/festivals/:id(\\d+)'`，仅匹配纯数字 id，
避免 `/festivals/search` 被 `:id` 抢先匹配（曾出现该问题，已修正）。

---

## 接口 05　用户注册

- **路径**：`/api/hgj406/user/register`
- **方法**：POST
- **请求参数**（JSON Body）：

| 参数 | 类型 | 必填 | 校验规则 |
|------|------|------|---------|
| username | string | 是 | 4–16 位字母、数字或下划线，全局唯一 |
| email | string | 是 | 标准邮箱格式 |
| password | string | 是 | 至少 6 位，且同时含字母与数字 |

```http
POST http://localhost:3000/api/hgj406/user/register
Content-Type: application/json

{ "username": "huguojing", "email": "hgj406@example.com", "password": "abc123" }
```

- **响应格式**：

```json
{ "code": 0, "msg": "注册成功", "data": { "id": 1, "username": "huguojing" } }
```

- **失败示例**：

```json
{ "code": 1003, "msg": "该用户名已被注册", "data": null }
```

- **修改时间**：2026-12-16

---

## 接口 06　用户登录

- **路径**：`/api/hgj406/user/login`
- **方法**：POST
- **请求参数**（JSON Body）：

```json
{ "username": "huguojing", "password": "abc123" }
```

- **响应格式**：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "cdf1c1f0f2cb596f4678054b97940b69b039caba4a6d630d",
    "user": { "id": 1, "username": "huguojing", "email": "hgj406@example.com" }
  }
}
```

- **失败示例**：

```json
{ "code": 1002, "msg": "账号或密码错误", "data": null }
```

- **说明**：密码以 `scrypt` 加盐哈希比对；token 有效期 2 小时，保存在服务端内存表中。

- **修改时间**：2026-12-16

---

## 接口 07　当前登录用户

- **路径**：`/api/hgj406/user/me`
- **方法**：GET
- **请求参数**：请求头 `Authorization: Bearer <token>`

```http
GET http://localhost:3000/api/hgj406/user/me
Authorization: Bearer cdf1c1f0f2cb596f4678054b97940b69b039caba4a6d630d
```

- **响应格式**：

```json
{ "code": 0, "msg": "ok", "data": { "id": 1, "username": "huguojing" } }
```

- **未登录示例**：

```json
{ "code": 401, "msg": "未登录或登录已过期", "data": null }
```

- **修改时间**：2026-12-16

---

## 接口 08–19　后台管理接口（统一需 token）

- **统一前缀**：`/api/hgj406/admin`
- **鉴权方式**：请求头 `Authorization: Bearer <token>`，未登录或过期统一返回 `401`
- **统一响应**：`{ "code": 0, "msg": "…", "data": {…} }`
- **修改时间**：2026-12-16

| 编号 | 路径 | 方法 | 说明 | 主要参数 |
|------|------|------|------|---------|
| 08 | /admin/stat/overview | GET | 仪表盘统计 | 无 |
| 09 | /admin/festivals | GET | 节日列表（搜索 + 分页） | kw、page、size |
| 10 | /admin/festivals | POST | 新增节日 | name、season 必填 |
| 11 | /admin/festivals/:id | PUT | 修改节日 | 同上 |
| 12 | /admin/festivals/:id | DELETE | 删除节日 | id |
| 13 | /admin/categories | GET | 分类列表（搜索 + 分页） | kw、page、size |
| 14 | /admin/categories | POST | 新增分类 | key、name 必填 |
| 15 | /admin/categories/:id | PUT | 修改分类 | key、name、desc、sort |
| 16 | /admin/categories/:id | DELETE | 删除分类 | id |
| 17 | /admin/users | GET | 用户列表（搜索 + 分页） | kw、page、size |
| 18 | /admin/users | POST | 新增用户 | username、password |
| 19 | /admin/users/:id | PUT / DELETE | 修改邮箱 / 删除用户 | email / id |

**统计示例**：

```http
GET http://localhost:3000/api/hgj406/admin/stat/overview
Authorization: Bearer <token>
```

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "festivalTotal": 8,
    "userTotal": 1,
    "categoryTotal": 4,
    "views": 2,
    "bySeason": [
      { "season": "spring", "label": "春", "count": 2 },
      { "season": "summer", "label": "夏", "count": 3 }
    ],
    "byGroup": [
      { "group": "core", "label": "核心传统", "count": 8 },
      { "group": "other", "label": "其他传统", "count": 4 },
      { "group": "minority", "label": "少数民族", "count": 5 }
    ],
    "last14": [
      { "date": "12-03", "festivals": 0, "users": 0 },
      { "date": "12-16", "festivals": 17, "users": 1 }
    ],
    "recent": [
      { "id": 17, "name": "三月三", "group": "少数民族", "createdAt": "2026-12-16", "views": 0 }
    ],
    "topFestivals": [
      { "id": 6, "name": "中秋", "group": "核心传统", "views": 3 }
    ]
  }
}
```

> `last14` 固定返回 14 天数据，前端按 7 / 14 天切换截取；`recent` 返回最近 6 条节日。

**新增分类示例**：

```http
POST http://localhost:3000/api/hgj406/admin/categories
Authorization: Bearer <token>
Content-Type: application/json

{ "key": "test", "name": "测试分类", "desc": "临时", "sort": 9 }
```

```json
{ "code": 0, "msg": "新增成功", "data": { "id": 5 } }
```

**未登录示例**：

```json
{ "code": 401, "msg": "未登录或登录已过期", "data": null }
```

> 说明：用户表接口不返回密码字段；删除用户时禁止删除当前登录账号（返回 1001）。
> 节日新增（10）与修改（11）接口均支持 `group` 字段，取值 `core` / `other` / `minority`，缺省为 `core`；后台列表响应同样返回该字段。
