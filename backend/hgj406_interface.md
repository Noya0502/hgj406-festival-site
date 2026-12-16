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

---

## 接口 08–19　逐条请求参数与响应示例（补充，2026-12-17）

> 本节按评分要求补齐后台 12 个接口的请求参数、请求示例与响应示例；接口实现见 `backend/server.js`。
> 分页参数统一：`page` 默认 1，`size` 默认 8（上限 50）；列表响应固定含 `total` / `page` / `size` / `list`。
> 所有 `/admin` 接口必须携带 `Authorization: Bearer <token>`，缺失或过期返回 `code = 401`。

### 接口 08　仪表盘统计

| 项 | 内容 |
|----|------|
| 路径 | `/api/hgj406/admin/stat/overview` |
| 方法 | GET |
| 鉴权 | 必须（Bearer token） |
| 请求参数 | 无 |

```http
GET http://localhost:3000/api/hgj406/admin/stat/overview
Authorization: Bearer 8f3c1d9e...
```

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "festivalTotal": 17,
    "userTotal": 1,
    "categoryTotal": 4,
    "views": 26,
    "bySeason": [{ "season": "spring", "label": "春", "count": 4 }],
    "byGroup": [{ "group": "core", "label": "核心传统", "count": 8 }],
    "last14": [{ "date": "12-16", "festivals": 17, "users": 1 }],
    "recent": [{ "id": 17, "name": "三月三", "group": "少数民族", "lunar": "三月初三", "createdAt": "2026-12-16", "views": 0 }],
    "topFestivals": [{ "id": 6, "name": "中秋", "group": "核心传统", "views": 8 }]
  }
}
```

### 接口 09　节日列表（后台，含搜索与分页）

| 项 | 内容 |
|----|------|
| 路径 | `/api/hgj406/admin/festivals` |
| 方法 | GET |
| 请求参数（query） | `kw` 关键词，匹配名称或简介，可空；`page` 页码；`size` 每页条数 |

```http
GET http://localhost:3000/api/hgj406/admin/festivals?kw=月&page=1&size=5
Authorization: Bearer 8f3c1d9e...
```

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 3,
    "page": 1,
    "size": 5,
    "list": [
      {
        "id": 2, "name": "元宵", "group": "core", "season": "spring",
        "seasonLabel": "春", "lunar": "正月十五", "duration": "正月十五",
        "summary": "赏灯猜谜、吃元宵，一年中第一个月圆之夜。",
        "hero": "images/fest-yuanxiao.jpg", "tags": ["赏灯", "元宵"], "views": 4
      }
    ]
  }
}
```

### 接口 10　新增节日

| 项 | 内容 |
|----|------|
| 路径 | `/api/hgj406/admin/festivals` |
| 方法 | POST |
| Content-Type | application/json |
| 必填 | `name`、`season` |
| 选填 | `group`（core/other/minority，默认 core）、`seasonLabel`、`lunar`、`duration`、`summary`、`hero`、`tags`（数组）、`sections`、`poem`、`related` |

```http
POST http://localhost:3000/api/hgj406/admin/festivals
Authorization: Bearer 8f3c1d9e...
Content-Type: application/json

{
  "name": "寒衣节",
  "group": "other",
  "season": "autumn",
  "seasonLabel": "秋",
  "lunar": "十月初一",
  "summary": "授衣祭祖，为逝去的亲人送去御寒衣物。",
  "hero": "images/fest-hanyi.jpg",
  "tags": ["祭祖", "送寒衣"]
}
```

```json
{ "code": 0, "msg": "新增成功", "data": { "id": 18 } }
```

缺必填参数时：

```json
{ "code": 1001, "msg": "节日名称与季节不能为空", "data": null }
```

### 接口 11　修改节日

| 项 | 内容 |
|----|------|
| 路径 | `/api/hgj406/admin/festivals/:id` |
| 方法 | PUT |
| 路径参数 | `id` 节日编号（数字） |
| 请求参数（body） | 与接口 10 一致；建议整条提交，未传字段会被置空 |

```http
PUT http://localhost:3000/api/hgj406/admin/festivals/18
Authorization: Bearer 8f3c1d9e...
Content-Type: application/json

{ "name": "寒衣节", "group": "other", "season": "autumn", "seasonLabel": "秋", "lunar": "十月初一", "summary": "授衣祭祖。", "tags": ["祭祖"] }
```

```json
{ "code": 0, "msg": "修改成功", "data": { "id": 18 } }
```

`id` 不存在时返回 `{ "code": 1004, "msg": "未找到该节日", "data": null }`。

### 接口 12　删除节日

| 项 | 内容 |
|----|------|
| 路径 | `/api/hgj406/admin/festivals/:id` |
| 方法 | DELETE |
| 路径参数 | `id` |

```http
DELETE http://localhost:3000/api/hgj406/admin/festivals/18
Authorization: Bearer 8f3c1d9e...
```

```json
{ "code": 0, "msg": "删除成功", "data": { "id": 18 } }
```

### 接口 13　分类列表（后台）

| 项 | 内容 |
|----|------|
| 路径 | `/api/hgj406/admin/categories` |
| 方法 | GET |
| 请求参数 | `kw` 匹配名称或说明；`page`；`size`；按 `hgj406_sort` 升序 |

```http
GET http://localhost:3000/api/hgj406/admin/categories?page=1&size=8
Authorization: Bearer 8f3c1d9e...
```

```json
{
  "code": 0, "msg": "ok",
  "data": {
    "total": 4, "page": 1, "size": 8,
    "list": [{ "id": 1, "key": "core", "name": "核心传统", "desc": "春节、清明、端午等八大节日", "sort": 1 }]
  }
}
```

### 接口 14　新增分类

| 项 | 内容 |
|----|------|
| 路径 | `/api/hgj406/admin/categories` |
| 方法 | POST |
| 必填 | `key`（英文标识）、`name` |
| 选填 | `desc`、`sort`（数字，默认 0） |

```http
POST http://localhost:3000/api/hgj406/admin/categories
Authorization: Bearer 8f3c1d9e...
Content-Type: application/json

{ "key": "solar", "name": "节气节日", "desc": "以节气为节的节日", "sort": 4 }
```

```json
{ "code": 0, "msg": "新增成功", "data": { "id": 5 } }
```

`key` 重复时返回 `{ "code": 1003, "msg": "该分类标识已存在", "data": null }`。

### 接口 15　修改分类

| 项 | 内容 |
|----|------|
| 路径 | `/api/hgj406/admin/categories/:id` |
| 方法 | PUT |
| 路径参数 | `id` |
| 请求参数（body） | `key`、`name`、`desc`、`sort` |

```http
PUT http://localhost:3000/api/hgj406/admin/categories/5
Authorization: Bearer 8f3c1d9e...
Content-Type: application/json

{ "key": "solar", "name": "节气节日", "desc": "清明、冬至等", "sort": 5 }
```

```json
{ "code": 0, "msg": "修改成功", "data": { "id": 5 } }
```

### 接口 16　删除分类

```http
DELETE http://localhost:3000/api/hgj406/admin/categories/5
Authorization: Bearer 8f3c1d9e...
```

```json
{ "code": 0, "msg": "删除成功", "data": { "id": 5 } }
```

### 接口 17　用户列表（后台）

| 项 | 内容 |
|----|------|
| 路径 | `/api/hgj406/admin/users` |
| 方法 | GET |
| 请求参数 | `kw` 匹配用户名或邮箱；`page`；`size` |
| 说明 | 响应不返回密码字段（数据库中为 `盐:哈希`） |

```http
GET http://localhost:3000/api/hgj406/admin/users?kw=huguojing&page=1&size=8
Authorization: Bearer 8f3c1d9e...
```

```json
{
  "code": 0, "msg": "ok",
  "data": {
    "total": 1, "page": 1, "size": 8,
    "list": [{ "id": 1, "username": "huguojing", "email": "24003140406@qq.com", "createdAt": "2026-12-15 10:22:31" }]
  }
}
```

### 接口 18　新增用户

| 项 | 内容 |
|----|------|
| 路径 | `/api/hgj406/admin/users` |
| 方法 | POST |
| 必填 | `username`（4–16 位字母/数字/下划线）、`password`（≥6 位） |
| 选填 | `email` |
| 说明 | 密码使用 `scrypt` 加盐哈希后入库 |

```http
POST http://localhost:3000/api/hgj406/admin/users
Authorization: Bearer 8f3c1d9e...
Content-Type: application/json

{ "username": "test_user", "password": "abc123456", "email": "test@example.com" }
```

```json
{ "code": 0, "msg": "新增成功", "data": { "id": 2 } }
```

校验失败示例：`{ "code": 1001, "msg": "用户名需为 4–16 位字母、数字或下划线", "data": null }`

### 接口 19　修改 / 删除用户

| 项 | 内容 |
|----|------|
| 路径 | `/api/hgj406/admin/users/:id` |
| 方法 | PUT（改邮箱）/ DELETE（删除） |
| 请求参数 | PUT：`email`；DELETE：仅路径参数 `id` |
| 限制 | 不能删除当前登录账号，返回 `code = 1001` |

```http
PUT http://localhost:3000/api/hgj406/admin/users/2
Authorization: Bearer 8f3c1d9e...
Content-Type: application/json

{ "email": "new@example.com" }
```

```json
{ "code": 0, "msg": "修改成功", "data": { "id": 2 } }
```

```http
DELETE http://localhost:3000/api/hgj406/admin/users/2
Authorization: Bearer 8f3c1d9e...
```

```json
{ "code": 0, "msg": "删除成功", "data": { "id": 2 } }
```

### 错误码汇总

| code | 含义 |
|------|------|
| 0 | 成功 |
| 401 | 未登录或登录已过期（HTTP 状态码同为 401） |
| 1001 | 参数错误 / 业务限制（如删除当前登录账号） |
| 1002 | 账号或密码错误 |
| 1003 | 唯一性冲突（用户名或分类标识已存在） |
| 1004 | 目标记录不存在 |
| 1404 | 接口不存在 |
| 500 | 服务端异常 |

---

## 接口 20　节日智能问答（LLM，2026-12-17 新增）

> 说明：问答能力的密钥只放在后端 `backend/.env`，前端不接触密钥。未配置密钥或上游异常时，服务自动降级为「站内知识库」模式，接口仍返回 `code = 0`，由 `data.mode` 区分回答来源。

### 20.1 问答能力状态

| 项 | 内容 |
|----|------|
| 路径 | `/api/hgj406/ai/status` |
| 方法 | GET |
| 鉴权 | 否 |
| 请求参数 | 无 |

```http
GET http://localhost:3000/api/hgj406/ai/status
```

已配置密钥：

```json
{ "code": 0, "msg": "ok", "data": { "enabled": true, "model": "deepseek-chat" } }
```

未配置密钥：

```json
{ "code": 0, "msg": "ok", "data": { "enabled": false, "model": "local" } }
```

### 20.2 提问（核心接口）

| 项 | 内容 |
|----|------|
| 路径 | `/api/hgj406/ai/ask` |
| 方法 | POST |
| 鉴权 | 否 |
| 必填 | `question`：2–200 字符 |
| 说明 | 先从 `hgj406_festival` 检索 4 条相关节日作为上下文，再请求大模型；超时 20s，失败自动降级 |

```http
POST http://localhost:3000/api/hgj406/ai/ask
Content-Type: application/json

{ "question": "中秋为什么要吃月饼？" }
```

大模型回答（`mode = "llm"`）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "answer": "月饼最初是中秋祭月的供品……",
    "mode": "llm",
    "model": "deepseek-chat",
    "refs": [
      { "id": 6, "name": "中秋", "lunar": "农历八月十五" }
    ]
  }
}
```

未配置密钥时走本地知识库（`mode = "local"`，无 `downgrade` 字段）；上游异常时同样返回 `mode = "local"`，并附 `downgrade` 说明原因：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "answer": "【中秋】秋 · 农历八月十五：月圆人圆，食月饼、赏桂花……",
    "mode": "local",
    "model": "local",
    "refs": [
      { "id": 6, "name": "中秋", "lunar": "农历八月十五" },
      { "id": 2, "name": "元宵", "lunar": "农历正月十五" }
    ],
    "downgrade": "fetch failed"
  }
}
```

参数校验失败（少于 2 字或超过 200 字）：

```json
{ "code": 1001, "msg": "问题至少 2 个字", "data": null }
```

### 20.3 后端环境变量（`backend/.env`，不进版本库）

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `HGJ406_LLM_BASE` | OpenAI 兼容接口地址 | `https://api.deepseek.com/v1` |
| `HGJ406_LLM_KEY` | 接口密钥 | 空（为空即走本地知识库） |
| `HGJ406_LLM_MODEL` | 模型名 | `deepseek-chat` |

### 20.4 联调记录（2026-12-17）

| 项 | 内容 |
|----|------|
| 服务商 | 硅基流动 SiliconFlow（OpenAI 兼容） |
| 接口地址 | `https://api.siliconflow.cn/v1` |
| 模型 | `Qwen/Qwen2.5-7B-Instruct` |
| 实测 | `GET /ai/status` → `{"enabled":true,"model":"Qwen/Qwen2.5-7B-Instruct"}`；`POST /ai/ask` 问「中秋为什么要吃月饼？」返回 `mode:"llm"` 的自然语言答案与 4 条节日引用 |
| 安全 | 密钥仅写入 `backend/.env`，该文件已在 `.gitignore` 中排除，仓库内只保留 `.env.example` |

---

## 接口 21　图形验证码（2026-12-17 新增）

登录、注册接口新增图形验证码校验；验证码由后端生成 SVG（不依赖第三方库、不引 CDN），前台用 `<img>` 显示，点击图片即可换一张。

### 21.1 获取验证码

- **路径**：`/api/hgj406/captcha`
- **方法**：GET
- **请求参数**：无
- **响应**：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "id": "3db638ab1f0c4d6e8a",
    "image": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0i...",
    "expire": 300
  }
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 本次验证码的标识，提交登录/注册时随表单回传 |
| image | string | SVG 图片的 base64 data URI，直接赋给 `img.src` |
| expire | int | 有效期（秒），当前为 300 秒 |

### 21.2 登录 / 注册接口的参数变更

`POST /api/hgj406/user/login`、`POST /api/hgj406/user/register` 在原有参数基础上新增两个必填字段：

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| captchaId | string | 是 | `GET /captcha` 返回的 `data.id` |
| captchaCode | string | 是 | 用户输入的 4 位字符，大小写不敏感 |

登录请求示例：

```json
{
  "username": "huguojing",
  "password": "abc123",
  "captchaId": "3db638ab1f0c4d6e8a",
  "captchaCode": "E8JX"
}
```

验证码错误、为空、已过期或同一张图被重复使用时统一返回：

```json
{ "code": 1005, "msg": "验证码错误或已过期，请刷新后重试", "data": null }
```

### 21.3 新增错误码

| code | 说明 |
|------|------|
| 1005 | 图形验证码错误 / 过期 / 已使用 |

### 21.4 实现与安全说明

| 项 | 说明 |
|----|------|
| 生成 | 服务端随机取 4 位字符（剔除 0/O/1/I/L 等易混淆字符），用 SVG 绘制：字符随机旋转与错位、颜色随机、叠加 4 条干扰线 + 26 个噪点 |
| 存储 | 只存在服务端内存 `hgj406_captchas`（id → code / expire），不下发明文，前台只拿到图片 |
| 有效期 | 5 分钟，过期即失效；每次访问 `/captcha` 会顺带清理过期项 |
| 一次性 | 校验时无论成功或失败都会删除该 id，同一张图不能用第二次 |
| 前端 | `js/hgj406-auth.js` 中 `hgj406_loadCaptcha()` 负责取图，点击图片重新获取；校验不通过时清空输入并自动换图 |

### 21.5 实测记录（2026-12-17）

| 用例 | 结果 |
|------|------|
| GET /captcha | `code=0`，返回 id 与 120×44 的 SVG 图，expire=300 |
| 登录不传验证码 | `code=1005` |
| 登录传错验证码 | `code=1005` |
| 同一 captchaId 第二次使用 | `code=1005`（已作废） |
| 正确验证码（小写输入） | `code=0`，登录成功并返回 token |
| 注册传错验证码 | `code=1005`，未写入数据库 |
| 浏览器端到端 | 输入验证码后自动跳转 `profile.html`，`localStorage.hgj406_token` 已写入 |
