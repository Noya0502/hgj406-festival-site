<!--
  ============================================================
  姓名：胡国静 | 学号：24003140406 | 时间：2026-12-16 | 大模型：DeepSeek-V4.1-Flash
  ============================================================
-->

# agents.md · 项目开发规则

> 本文件是《高级网页设计 I》三级项目的开发约定。所有新增代码、文件、接口、数据表都必须遵守本文件；与本文件冲突的写法视为不合规。

---

## 一、项目基本信息

| 项 | 内容 |
|----|------|
| 项目名称 | 中国传统节日主题网站 |
| 作者 | 胡国静 |
| 学号 | 24003140406 |
| 端 | PC 端（不做强制响应式） |
| 后端路径 | 路径 A：Node.js + Express + SQLite |
| 模仿对象 | 首页：CodePen 多层视差（Alistair Shepherd）；探索页/小游戏页：故宫博物院官网 |

---

## 二、命名约定

### 2.1 统一前缀

**所有** CSS 类名、JS 变量名、JS 函数名、数据库表名及字段名，一律以 `hgj406_` 开头。

| 类型 | 正确示例 | 错误示例 |
|------|---------|---------|
| CSS 类名 | `.hgj406_nav-menu`、`.hgj406_camp-card` | `.nav-menu`、`.card` |
| CSS 变量 | `--hgj406_paper` | `--paper`（历史遗留，新增禁止） |
| JS 变量 | `hgj406_scrollPos`、`hgj406_boardEl` | `scrollPos`、`el` |
| JS 函数 | `hgj406_render()`、`hgj406_shuffle()` | `render()`、`init()` |
| 表名 | `hgj406_festival` | `festival` |
| 字段名 | `hgj406_id`、`hgj406_title` | `id`、`title` |

### 2.2 类名风格

- 多单词用连字符：`hgj406_camp-card`；BEM 修饰符用双连字符：`hgj406_camp-card--large`。
- 元素用双下划线：`hgj406_nav__logo`。
- 一个类名只表达一个语义，禁止 `.hgj406_box2`、`.hgj406_red` 这类无意义命名。
- 动态类名（JS 添加）同样加前缀：`hgj406_is-active`、`hgj406_scrolled`、`hgj406_showd`。

### 2.3 文件与目录命名

- 全部使用英文小写 + 连字符，**禁止中文文件名与中文目录名**。
- 页面：`index.html`、`list.html`、`detail.html`、`login.html`、`register.html`、`profile.html`、`search.html`、`about.html`。
- 样式：`css/huguojing.css`（姓名全拼，全站唯一样式表）。
- 脚本：`js/huguojing-common.js` + 各页面脚本 `js/huguojing-<page>.js`。
- 图片：`images/<业务名>-<序号>.jpg`，如 `images/fest-cny.jpg`。

---

## 三、目录约定

```
project/
├── index.html              首页（一级）
├── list.html               栏目/列表页（二级）
├── detail.html             内容/详情页（三级，URL 传参取 id）
├── login.html              登录页
├── register.html           注册页
├── profile.html            个人中心
├── search.html             搜索结果页
├── about.html              关于页
├── explore.html            探索页（自选，模仿故宫）
├── game.html               小游戏页（自选）
├── agents.md               本文件：开发规则
├── README.md               项目概况 / 技术架构 / 本地运行步骤
├── hgj406_prompt.md        提示词记录（只追加，不覆盖）
├── css/
│   └── huguojing.css       全站唯一样式表
├── js/                     公共脚本与各页面脚本
├── images/                 所有图片素材（本地，禁止 CDN）
├── fonts/                  iconfont 字体文件及配套 CSS
├── data/                   路径 C 备用 JSON；路径 A 下作为初始数据源
└── backend/                路径 A：Express 服务 + SQLite
    ├── hgj406_interface.md 接口文档（只追加）
    ├── hgj406_database.md  数据库文档（只追加，可据此重建库）
    └── ...
```

规则：
- 前端资源按类型分类存放，不新建 `assets/`、`static/` 等重复目录。
- `node_modules`、`.env`、临时脚本、调试截图一律不进源码包。

---

## 四、代码风格

### 4.1 HTML

- 必须包含 `<!DOCTYPE html>`、`<html lang="zh-CN">`、`<meta charset="UTF-8">`、`<meta name="viewport" ...>`。
- 每个页面结构完整：页头（导航）→ 主体 → 页脚。
- 文件头部必须有注释块：`姓名 | 学号 | 时间 | 大模型`。
- 缩进 2 空格；属性用双引号；标签必须闭合。
- 图片必须有有意义的 `alt`；页面正文文字一律用 HTML 元素实现，**禁止用带文字的截图充当页面图片**。

### 4.2 CSS

- 全站只引用 `css/huguojing.css` 一个外部样式表，页面内不写 `<style>`。
- 优先 Flex / Grid 布局，**不使用 float 做布局**。
- 颜色、字号、圆角等复用 `:root` 变量，禁止散落魔法值。
- 过渡统一 `transition: ... .3s ease`；动画统一 `@keyframes hgj406_xxx`。
- 选择器嵌套不超过 3 层。

### 4.3 JavaScript

- 原生 ES6+，**禁止使用 Vue / React / jQuery / Bootstrap 及任何 UI 框架**。
- 全部使用 `const` / `let`，不用 `var`。
- 事件统一 `addEventListener`，禁止行内 `onclick`。
- DOM 查询结果缓存到变量，不在循环里反复查询。
- 数据请求统一封装 `hgj406_request(url, options)`，集中处理 `code !== 0` 与 401 跳转。
- 所有函数加中文注释说明用途、参数、返回值。

### 4.4 资源限制

- 允许：ECharts、Swiper、animate.css、本地 iconfont 字体（均需下载到本地）。
- 禁止：任何 `https://` CDN 引入（`<script src>`、`<link href>`、`@import`、字体远程地址）。
- 图片、图标、字体全部本地化。

---

## 五、数据与接口约定

### 5.1 统一响应格式

```json
{ "code": 0, "msg": "ok", "data": {} }
```

- `code = 0` 成功；`401` 未登录；`1001` 参数错误；`1002` 账号或密码错误；`500` 服务端异常。
- 列表接口 `data` 固定包含 `total`、`page`、`size`、`list`。

### 5.2 接口风格

- 接近 RESTful：资源名复数、路径小写、动作用 HTTP 方法表达。
- 示例：`GET /api/hgj406/festivals?page=1&size=8`、`GET /api/hgj406/festivals/3`。
- 后台接口统一以 `/api/hgj406/admin/` 开头，必须校验 token，未登录返回 401。

### 5.3 数据库

- 表名、字段名统一 `hgj406_` 前缀，字符集 `utf8mb4`。
- 任何建表、改表、插入测试数据，都要按执行顺序追加到 `backend/hgj406_database.md`。
- 任何新增或修改接口，都要追加到 `backend/hgj406_interface.md`（含请求参数与响应示例）。

---

## 六、开发过程记录

| 文件 | 写入规则 |
|------|---------|
| `hgj406_prompt.md` | 每次向 AI 下开发指令后追加：时间 \| 提示词全文 \| 大模型 \| 产出与修改 |
| `backend/hgj406_interface.md` | 每次新增/修改接口后追加：路径 \| 方法 \| 请求参数 \| 响应示例 \| 时间 |
| `backend/hgj406_database.md` | 每次建表/改表/插数据后追加 SQL，保证可完整重建数据库 |

三个文件**只允许追加，禁止覆盖或删除已有内容**。

---

## 七、Git 提交规范

- 禁止一次性 push，按功能拆分提交，提交次数不少于 3 次。
- 提交信息使用前缀：`feat:` 新功能、`fix:` 修复、`docs:` 文档、`style:` 样式、`refactor:` 重构。
- 示例：`feat: 新增列表页与分页接口`、`docs: 补充接口文档`。

---

## 八、自查清单（提交前逐项确认）

- [ ] 前台页面 ≥ 8 页，每页页头/主体/页脚完整
- [ ] 详情页通过 `?id=` 传参加载
- [ ] 接口 ≥ 5 个（列表、详情、搜索、登录、注册），响应格式统一
- [ ] 后台 ≥ 3 实体增删改查 + 搜索 + 分页 + 未登录拦截
- [ ] 仪表盘图表数据来自统计接口
- [ ] JS 效果 ≥ 6 个，动画 ≥ 3 处
- [ ] 登录态可保持，密码加密或图形验证码至少 1 项
- [ ] 全站无 CDN 外链，无中文文件名
- [ ] 类名/变量/函数/表名均带 `hgj406_`
- [ ] 文件头注释含姓名、学号、时间
- [ ] 三个记录文件齐全且为追加写入
