<!--
  ============================================================
  姓名：胡国静 | 学号：24003140406 | 时间：2026-12-16 | 大模型：DeepSeek-V4.1-Flash
  ============================================================
-->

# 中国传统节日主题网站

《高级网页设计 I》三级项目 · PC 端 · 一人一题

| 项目 | 内容 |
|------|------|
| 作者 | 胡国静 |
| 学号 | 24003140406 |
| 端 | PC 端 |
| 后端路径 | 路径 A：Node.js + Express + SQLite |
| 选题 | 中国传统节日主题网站（传统节日科普与检索） |

---

## 一、项目概况

以「中国传统节日」为主题的科普类网站，面向希望在碎片时间里了解节日来历、习俗与食俗的用户。

站点把春节、元宵、清明、端午、七夕、中秋、重阳、冬至等节日按**春、夏、秋、冬**四季归类，提供节日列表浏览、详情阅读、关键词检索、收藏与个人中心，并配套一个年画拼图小游戏用于互动科普。

内容结构：

- **首页**：多层景深视差山景（10 层 SVG），四时佳节卡片，岁时知识
- **探索页**：按故宫博物院「探索」页的章节式版式组织节日知识（模仿对象页）
- **小游戏页**：九宫格年画拼图，步数与计时统计
- **列表 / 详情 / 搜索**：数据来自接口，详情页通过 URL 传参按 id 加载
- **登录 / 注册 / 个人中心**：表单校验、登录态保持、收藏管理
- **问答页**：接大模型的节日问答，未配置密钥时自动降级为站内知识库回答
- **后台管理**：3 个实体的增删改查、搜索、分页与仪表盘

---

## 二、技术架构

### 2.1 前端

| 项 | 说明 |
|----|------|
| 结构 | 原生 HTML5，语义化标签，每页含页头/主体/页脚 |
| 样式 | 原生 CSS3，Flex + Grid 布局，CSS 变量统一配色，全站单一外部样式表 `css/huguojing.css` |
| 交互 | 原生 JavaScript（ES6+），无框架、无 jQuery、无 UI 组件库 |
| 数据 | `fetch` 请求接口，统一封装 `hgj406_request()`，处理 `code` 与 401 跳转 |
| 动效 | transition（卡片悬停、下拉菜单）、animation（呼吸、滑入）、Canvas（待接入）、IntersectionObserver（入场） |
| 资源 | 图片、图标、字体全部本地，**不使用任何 CDN** |

### 2.2 后端（路径 A）

| 项 | 说明 |
|----|------|
| 运行环境 | Node.js + Express |
| 数据库 | SQLite（单文件，免安装） |
| 鉴权 | 登录返回 token，后台接口校验，未登录返回 401 |
| 密码 | 使用 scrypt 加盐哈希存储（`salt:hash`） |
| 验证码 | 登录 / 注册必填图形验证码，服务端生成 SVG、内存存储、5 分钟有效、一图一用 |
| 接口风格 | 接近 RESTful，统一响应 `{ code, msg, data }` |
| 扩展能力 | 节日问答接口对接 OpenAI 兼容大模型，密钥只存后端 `backend/.env` |

### 2.3 数据与页面结构

```
浏览器 ── fetch ──▶ Express ──▶ SQLite
   │                   │
   └── 渲染 DOM ◀── JSON { code, msg, data }
```

页面层级：

```
index.html（一级）
 ├─ list.html（二级） ──▶ detail.html?id=xx（三级）
 ├─ search.html ──▶ detail.html?id=xx
 ├─ explore.html / game.html（自选）
 ├─ login.html / register.html ──▶ profile.html
 └─ about.html
```

---

## 三、目录结构

```
project/
├── index.html                首页（Firewatch 风格多层视差）
├── explore.html              探索页（模仿故宫「探索」页）
├── game.html                 小游戏页（年画拼图）
├── list.html                 栏目/列表页
├── detail.html               详情页（URL 传参取 id）
├── login.html                登录页
├── register.html             注册页
├── profile.html              个人中心
├── search.html               搜索结果页
├── about.html                关于页
├── ai.html                   节日问答页（大模型 / 本地知识库双模式）
├── agents.md                 开发规则（命名/目录/风格）
├── README.md                 本文件
├── hgj406_prompt.md          提示词记录（追加写入）
├── css/
│   └── huguojing.css         全站唯一样式表
├── js/                       公共脚本与各页面脚本
├── images/                   图片素材（屋脊、节日实拍等）
├── videos/                   视频素材（关于页与检索页页首动态背景）
├── fonts/                    iconfont 图标字体
├── data/                     初始 JSON 数据
└── backend/
    ├── hgj406_interface.md   接口文档（追加写入）
    ├── hgj406_database.md    数据库文档（追加写入，可据此重建库）
    └── ...                   Express 服务与 SQLite 数据库
```

---

## 四、本地运行步骤

### 4.1 前端（当前即可运行）

前端为纯静态页面，需要 HTTP 服务（详情页 `?id=` 取参在 `file://` 下不可靠）。

```bash
# 进入项目根目录
cd 项目根目录

# 启动静态服务器（任选其一）
py -3 -m http.server 8000
# 或
npx serve .
```

浏览器访问：

```
http://localhost:8000/index.html      首页
http://localhost:8000/explore.html    探索页
http://localhost:8000/game.html       小游戏
```

> 推荐用 VS Code + Live Server 插件直接右键「Open with Live Server」。

### 4.2 后端（路径 A）

```bash
cd backend
npm install          # 安装 express
node db.js           # 建表并写入 8 条测试数据（生成 hgj406.db）
node server.js       # 启动服务，默认 http://localhost:3000
```

后端同时托管前端静态资源，启动后可直接访问：

```
http://localhost:3000/index.html    首页
http://localhost:3000/list.html     列表页（接口驱动）
http://localhost:3000/detail.html?id=4   详情页
http://localhost:3000/admin.html    后台管理（需先登录）
```

> 测试账号：`huguojing` / `abc123`（后台管理需登录后再访问）。

> 接口根路径为 `http://localhost:3000/api/hgj406`，统一响应 `{ code, msg, data }`。
> 若只启动静态服务器而未启动后端，列表页与详情页会自动回退读取 `data/hgj406-festivals.json`，保证演示不中断。

### 4.3 节日问答的大模型配置（可选）

问答页默认使用站内知识库回答；要启用大模型，先复制 `backend/.env.example` 为 `backend/.env`，填入 OpenAI 兼容接口的密钥：

```ini
HGJ406_LLM_BASE=https://api.siliconflow.cn/v1
HGJ406_LLM_KEY=你的密钥
HGJ406_LLM_MODEL=Qwen/Qwen2.5-7B-Instruct
```

`HGJ406_LLM_BASE` 是任意 OpenAI 兼容接口地址（硅基流动、DeepSeek 等均可），换服务商只需改这三行。

改完重启 `node server.js`，问答接口即切换为 `mode: "llm"`；上游超时（20 秒）或报错时自动降级为本地知识库，不影响页面使用。`.env` 已加入 `.gitignore`，不会进入版本库。

### 4.4 GitHub Pages 发布（静态演示）

- 公开仓库：`https://github.com/Noya0502/hgj406-festival-site`
- 线上预览：`https://noya0502.github.io/hgj406-festival-site/`

仓库内已配置 `.github/workflows/static.yml`，推送 `main` 分支即自动部署：

```bash
git remote add origin git@github.com:Noya0502/hgj406-festival-site.git
git push -u origin main
```

首次部署需在仓库 **Settings → Pages → Source** 选择 **GitHub Actions**，之后每次 push 自动更新。

- Pages 只提供静态文件，**不含** Express + SQLite 后端与 LLM 问答；列表页、详情页、检索页会回退读取 `data/hgj406-festivals.json`，登录、后台管理与问答页需本地 `node server.js` 运行
- 本地完整演示：`cd backend && npm install && node db.js && node server.js`，访问 `http://localhost:3000/index.html`

---

## 五、接口一览（规划）

| 功能 | 方法 | 路径 |
|------|------|------|
| 节日列表 | GET | `/api/hgj406/festivals?page=1&size=8&season=spring` |
| 节日详情 | GET | `/api/hgj406/festivals/:id` |
| 关键词搜索 | GET | `/api/hgj406/festivals/search?kw=春节` |
| 图形验证码 | GET | `/api/hgj406/captcha`（登录、注册必带 `captchaId` + `captchaCode`） |
| 登录 | POST | `/api/hgj406/user/login` |
| 注册 | POST | `/api/hgj406/user/register` |
| 收藏列表 | GET | `/api/hgj406/user/favorites` |
| 后台新增 | POST | `/api/hgj406/admin/festivals` |
| 后台修改 | PUT | `/api/hgj406/admin/festivals/:id` |
| 后台删除 | DELETE | `/api/hgj406/admin/festivals/:id` |
| 统计概览 | GET | `/api/hgj406/admin/stat/overview` |
| 问答能力状态 | GET | `/api/hgj406/ai/status` |
| 节日智能问答 | POST | `/api/hgj406/ai/ask` |

统一响应格式：

```json
{ "code": 0, "msg": "ok", "data": {} }
```

详细请求参数与响应示例见 `backend/hgj406_interface.md`。

---

## 六、开发规范与记录

- 命名、目录、代码风格约定见 [agents.md](agents.md)
- 提示词记录见 [hgj406_prompt.md](hgj406_prompt.md)
- 接口文档见 [backend/hgj406_interface.md](backend/hgj406_interface.md)
- 数据库文档见 [backend/hgj406_database.md](backend/hgj406_database.md)

三个记录文件均为**追加写入**，不覆盖历史内容。

---

## 七、JavaScript 交互与动画清单（对应项目书表 3）

### 7.1 六个以上 JavaScript 效果

| 编号 | 类型 | 效果 | 所在页面 / 文件 | 用途 | 触发方式 |
|------|------|------|----------------|------|----------|
| 1 | JS | 轮播图 | 首页 `#hgj406Carousel` / [js/hgj406-index.js](js/hgj406-index.js) | 首页推荐位展示「节日精选」四张大图 | 页面加载后每 5 秒自动切换；点击指示点或左右箭头手动切换；鼠标移入暂停、移出继续 |
| 2 | JS | tab 选项卡 | 首页「四时佳节」`#hgj406Tabs` | 按春/夏/秋/冬分类筛选 8 张节日卡片 | 点击「全部 / 春 / 夏 / 秋 / 冬」标签，卡片按 60ms 间隔依次淡入 |
| 3 | JS | 搜索过滤 | `list.html` / `search.html` / [js/hgj406-search.js](js/hgj406-search.js) | 按关键词筛选节日列表 | 输入框输入后按回车或点击搜索按钮，请求 `/festivals/search` 重新渲染列表 |
| 4 | JS | 滚动监听 | 全站导航 + 首页数字带 | 吸顶导航滚动后切换毛玻璃底；岁时数字滚入视口后开始计数 | `scroll` 事件（`scrollY > 60`）；`IntersectionObserver` 元素露出 40% 时触发 |
| 5 | JS | 本地存储 | 首页主题切换器 | 记住用户选择的四套配色，刷新后保持 | 点击色块写入 `localStorage.hgj406_theme`，加载时读取并应用 |
| 6 | JS | 表单校验 | `login.html` / `register.html` / 后台弹窗 | 登录注册与后台表单提交前校验账号、密码、邮箱格式 | `submit` 事件拦截，校验不通过时红字提示并阻止提交 |
| 7 | JS | 分页 / 面板切换 | 后台 `admin.html` | 三个实体的分页、搜索、面板切换 | 点击左侧导航、分页页码、搜索按钮 |
| 8 | JS | 拼图难度与最佳纪录 | `game.html` / [js/hgj406-game.js](js/hgj406-game.js) | 3×3 与 4×4 两种难度；步数、计时、`localStorage` 最佳成绩 | 点击难度胶囊切换；首次移动开始计时；通关后写入最佳成绩 |
| 9 | JS | 知识问答 | `game.html` 节日知识挑战 | 10 道题逐题判定对错、给出解析并结算得分 | 点击选项按钮作答，1.3 秒后自动进入下一题 |
| 10 | JS | 实时联想 | `search.html` 搜索下拉 `#suggest` | 输入一个字就列出匹配的节日（含农历与季节），可用 ↑↓ 选择、回车确认 | 输入框 `input` 事件触发，命中后自上方 0.26s 淡入下落 |
| 11 | JS | 最近搜索 | `search.html` `#recentBox` | 记住最近 6 次检索词，可一键复用或清空 | 每次搜索写入 `localStorage.hgj406_recent_kw`，加载页面时读取渲染 |
| 12 | JS | 筛选与排序 | `search.html` 工具栏 | 关键词 + 类别 + 季节三重过滤，按相关度 / 名称 / 四季排序，并统计耗时 | 点击类别或季节胶囊按钮、切换排序下拉框，前端重新计算并渲染 |
| 13 | JS | 关键词高亮 | `search.html` 结果卡 | 把命中的字词在标题与简介里标黄，并在命中典故或诗词时给出「典故 · 篇名」提示 | 搜索命中后随结果渲染一并生成，无需额外操作 |
| 14 | JS | 横向长廊 | 首页「四时佳节」`#hgj406Rail` | 8 张节日卡单行横排，整条长廊向右匀速流动、首尾无缝衔接 | 页面加载后 `requestAnimationFrame` 每帧推进 0.6px；鼠标移入暂停；按住可拖动；点两侧按钮按一张卡宽度翻看 |
| 15 | JS | 大模型问答 | `ai.html` / [js/hgj406-ai.js](js/hgj406-ai.js) | 提问后由后端检索站内节日资料并请求大模型作答，答案带节日引用胶囊与来源标签；未配置密钥时自动降级为站内知识库 | 点击「发送」或在输入框按 Enter；右侧 6 个示例问题一点即问；加载中三点呼吸动画 |

### 7.2 三处以上动画（覆盖 transition / animation / canvas）

| 编号 | 类型 | 位置 | 触发条件 | 时长与缓动 |
|------|------|------|----------|-----------|
| 1 | canvas | 首页内容区背景粒子 `#hgj406Particles` | 页面加载后由 `requestAnimationFrame` 持续绘制；滚出视口自动暂停；系统开启「减少动态效果」时只画静态一帧 | 逐帧推进，粒子透明度按正弦呼吸，无固定时长 |
| 2 | animation | 轮播指示点 `hgj406_dotBreath` | 当前激活的指示点常驻播放 | 1.8s `ease-in-out` `infinite` |
| 3 | animation | 卡片筛选浮入 `hgj406_pop` | 点击季节标签切换分类时 | 0.5s `cubic-bezier(.22,.61,.36,1)`，每张错峰 60ms |
| 4 | transition | 节日卡片 / 知识条目 hover | 鼠标悬停在卡片上 | 0.3–0.35s `ease`，卡片上浮 8px 并加深投影 |
| 5 | transition | 轮播切图 | 自动或手动切换时 | 透明度 0.9s `ease` + 缩放 1.2s `cubic-bezier(.22,.61,.36,1)` |
| 6 | 视差 | 首页 10 层山景 `--scrollPos` | 页面滚动 | 由 `requestAnimationFrame` 写入 CSS 变量，随滚动实时位移，无过渡延迟 |
| 7 | animation | 列表页四时佳节 3D 轮盘 `hgj406_wheelspin` | 页面加载后常驻旋转；鼠标移入舞台暂停 | 26s `linear` `infinite`，8 张实拍按 45° 均布于半径 340px 的圆筒，`perspective:1200px`，`rotateX(-16deg)` 俯角，配 `-webkit-box-reflect` 镜面倒影 |
| 8 | rAF 位移 | 首页四时佳节横向长廊 | 页面加载后常驻；悬停暂停；拖动跟手 | 每帧 0.6px 推进（约 36px/s），用 `transform: translate3d` 位移，超过半条长廊宽度即无缝回卷，无固定时长、无跳帧 |
| 9 | animation | 问答页等待提示 `hgj406_dotBlink` | 提交问题后、答案返回前 | 三个圆点依次明暗，1.2s `ease-in-out` `infinite`，答案到达后随气泡淡入替换 |

> 首页视差风景为课程要求的高保真复刻部分（对应 Alistair Shepherd 原作），保持原实现不改动。

---

## 八、素材来源说明

- 首页多层视差素材与实现思路参考 Alistair Shepherd 的 *Parallax SVG Landscape*（图层由其姐姐 Becci Shepherd 绘制），本项目在其基础上做了中文化改造。
- 探索页版式参照故宫博物院官网「探索」页，屋檐照片等素材取自该站，**仅用于课程学习，不作商业用途**。
- 节日实拍照片来自 Wikimedia Commons（自由许可）。
- 登录 / 注册页底图为宫墙银杏实拍照片，由作者本人提供，已压缩后放入 `images/auth-ginkgo.jpg`。
