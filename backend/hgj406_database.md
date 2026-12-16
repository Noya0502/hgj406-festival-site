<!--
  ============================================================
  姓名：胡国静 | 学号：24003140406 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
  ============================================================
  本文件为「数据库记录」，一律追加写入，不覆盖既有内容。
  每次建表、改表或插入数据后，按执行顺序追加 SQL（含测试数据 INSERT）。
  要求：仅凭本文件即可在新机器上完整重建数据库。
  命名规范：表名与字段名一律以 hgj406_ 开头。
  ============================================================
-->

# hgj406_database.md（数据库记录）

## 命名约定

- 表名：`hgj406_<业务名>`，例如 `hgj406_festival`
- 字段：`hgj406_<字段名>`，例如 `hgj406_id`、`hgj406_title`
- 字符集：`utf8mb4`，排序规则 `utf8mb4_general_ci`

---

## 执行顺序 01（待补充）

暂无。当前项目为纯静态前端页面，尚未建库建表。

后续建表时，请在文件末尾按执行顺序追加：

```sql
-- 示例格式（尚未执行）
CREATE TABLE `hgj406_festival` (
  `hgj406_id`    INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  `hgj406_name`  VARCHAR(50)  NOT NULL COMMENT '节日名称',
  PRIMARY KEY (`hgj406_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='传统节日表';

INSERT INTO `hgj406_festival` (`hgj406_name`) VALUES ('春节'), ('清明'), ('端午');
```

---

## 执行顺序 02　建表与测试数据（2026-12-16）

对应实体：节日 `hgj406_festival`。以下 SQL 按顺序执行即可重建该表及全部测试数据。

```sql
-- 1. 建表
CREATE TABLE IF NOT EXISTS `hgj406_festival` (
  `hgj406_id`           INTEGER PRIMARY KEY,
  `hgj406_name`         TEXT    NOT NULL,
  `hgj406_season`       TEXT    NOT NULL,
  `hgj406_season_label` TEXT,
  `hgj406_lunar`        TEXT,
  `hgj406_duration`     TEXT,
  `hgj406_summary`      TEXT,
  `hgj406_hero`         TEXT,
  `hgj406_tags`         TEXT,
  `hgj406_content`      TEXT,
  `hgj406_views`        INTEGER NOT NULL DEFAULT 0,
  `hgj406_created_at`   TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 2. 测试数据（8 条）
INSERT INTO `hgj406_festival`
  (`hgj406_id`, `hgj406_name`, `hgj406_season`, `hgj406_season_label`, `hgj406_lunar`,
   `hgj406_duration`, `hgj406_summary`, `hgj406_hero`, `hgj406_tags`, `hgj406_content`)
VALUES (1, '春节', 'spring', '春', '农历正月初一', '持续至正月十五', '贴春联、守岁、拜年、放爆竹，一年中最隆重的节日。', 'images/fest-cny.jpg', '["贴春联","守岁","拜年"]', '{"sections":[{"title":"节日起源","paras":["春节即农历新年，是一年之岁首。其源头可追溯至上古时代的岁首祈岁祭祀，先民在一年农事结束后酬谢神灵与祖先，祈求来年风调雨顺。汉武帝颁行《太初历》，确定以夏历正月为岁首，此后两千余年相沿成俗。","「春节」这一名称出现较晚。辛亥革命后采用公历纪年，为区分公历元旦与农历新年，1914 年起将农历正月初一正式定名为「春节」。"]},{"title":"主要习俗","paras":["腊月二十三祭灶之后，家家户户开始扫尘、备年货、写春联。除夕夜阖家团聚吃年夜饭，长辈给晚辈压岁钱，通宵守岁。正月初一开门爆竹、走亲拜年，直至正月十五元宵节，年才算过完。"]},{"title":"节令食俗","paras":["北方年夜饭必吃饺子，取「更岁交子」之意；南方多地食年糕，寓意年年高升。此外还有腊八粥、炸年糕、八宝饭等，各地风味不同，取意皆在团圆与丰足。"]}],"poem":{"text":"爆竹声中一岁除，春风送暖入屠苏。千门万户曈曈日，总把新桃换旧符。","from":"王安石《元日》"},"related":[2,3,4]}');
INSERT INTO `hgj406_festival`
  (`hgj406_id`, `hgj406_name`, `hgj406_season`, `hgj406_season_label`, `hgj406_lunar`,
   `hgj406_duration`, `hgj406_summary`, `hgj406_hero`, `hgj406_tags`, `hgj406_content`)
VALUES (2, '元宵', 'spring', '春', '农历正月十五', '春节的收尾', '赏花灯、猜灯谜、吃元宵，春节之后的第一个月圆夜。', 'images/fest-cny.jpg', '["赏灯","猜谜","吃元宵"]', '{"sections":[{"title":"节日起源","paras":["正月是农历的元月，古人称夜为「宵」，正月十五是一年中第一个月圆之夜，故称元宵节。其源头与汉代燃灯祭祀太一神有关，至唐代张灯结彩已成定制，宋代更加入猜灯谜、吃元宵等习俗。"]},{"title":"主要习俗","paras":["元宵之夜张灯结彩，人们赏灯、猜灯谜、走百病，孩童提灯游街。灯谜把文字游戏与节庆结合，是元宵最具文人气的一环。"]},{"title":"节令食俗","paras":["北方「滚」元宵，南方「包」汤圆，做法不同，取意皆在团圆圆满。馅料从芝麻、豆沙到鲜肉，各地自成一派。"]}],"poem":{"text":"东风夜放花千树，更吹落、星如雨。","from":"辛弃疾《青玉案·元夕》"},"related":[1,3,6]}');
INSERT INTO `hgj406_festival`
  (`hgj406_id`, `hgj406_name`, `hgj406_season`, `hgj406_season_label`, `hgj406_lunar`,
   `hgj406_duration`, `hgj406_summary`, `hgj406_hero`, `hgj406_tags`, `hgj406_content`)
VALUES (3, '清明', 'summer', '春', '公历四月五日前后', '节气与节日合一', '扫墓祭祖与踏青郊游并行，慎终追远，亦不负春光。', 'images/fest-qingming.jpg', '["扫墓","踏青","插柳"]', '{"sections":[{"title":"节日起源","paras":["清明本是二十四节气之一，标志着仲春与暮春之交。作为节日，它与寒食节关系密切——寒食禁火冷食、祭扫先人，后与清明合并，形成今日既有哀思又有春游的双重气质。"]},{"title":"主要习俗","paras":["扫墓祭祖是核心仪式，人们修整坟茔、供祭品、焚纸钱，寄托追思。与此同时，踏青、荡秋千、放风筝、插柳也是清明的传统活动，生与死在同一日被安放。"]},{"title":"节令食俗","paras":["江南一带清明吃青团，用艾草汁和糯米粉裹豆沙，色如碧玉；北方部分地区吃馓子、子推馍，皆与寒食旧俗相承。"]}],"poem":{"text":"清明时节雨纷纷，路上行人欲断魂。","from":"杜牧《清明》"},"related":[1,4,7]}');
INSERT INTO `hgj406_festival`
  (`hgj406_id`, `hgj406_name`, `hgj406_season`, `hgj406_season_label`, `hgj406_lunar`,
   `hgj406_duration`, `hgj406_summary`, `hgj406_hero`, `hgj406_tags`, `hgj406_content`)
VALUES (4, '端午', 'summer', '夏', '农历五月初五', '仲夏驱疫之节', '悬艾插蒲、佩香囊、赛龙舟，纪念屈原亦驱疫避邪。', 'images/fest-duanwu.jpg', '["赛龙舟","佩香囊","悬艾"]', '{"sections":[{"title":"节日起源","paras":["端午又称端阳、重午。仲夏时节疫病易行，先民在五月初五以兰汤沐浴、悬艾驱邪，本为避疫之俗。后世附会屈原于五月初五投汨罗江，赛龙舟、投粽子以纪念，遂成最广为人知的说法。"]},{"title":"主要习俗","paras":["门悬艾草菖蒲，佩香囊，系五色丝线；南方水乡赛龙舟，鼓声震天。饮雄黄酒、画额等旧俗在部分地区仍有留存。"]},{"title":"节令食俗","paras":["粽子是端午的标志食物，南北口味分甜咸两派；此外还有五黄（黄鱼、黄瓜、黄鳝、咸蛋黄、雄黄酒）与打糕、煎堆等地方食俗。"]}],"poem":{"text":"彩线轻缠红玉臂，小符斜挂绿云鬟。","from":"苏轼《浣溪沙·端午》"},"related":[3,5,6]}');
INSERT INTO `hgj406_festival`
  (`hgj406_id`, `hgj406_name`, `hgj406_season`, `hgj406_season_label`, `hgj406_lunar`,
   `hgj406_duration`, `hgj406_summary`, `hgj406_hero`, `hgj406_tags`, `hgj406_content`)
VALUES (5, '七夕', 'summer', '夏', '农历七月初七', '中国的情人节', '穿针乞巧、拜织女、观星，中国最浪漫的传统节日。', 'images/fest-qixi.jpg', '["乞巧","观星","拜织女"]', '{"sections":[{"title":"节日起源","paras":["七夕源自牛郎织女的神话。织女为天帝之女，善织云锦，与人间牛郎相恋，被银河相隔，一年只许七月初七鹊桥相会。古人由此衍生出向织女乞求巧手与姻缘的习俗。"]},{"title":"主要习俗","paras":["女子在月下穿针乞巧，陈列瓜果拜织女，投针验巧、喜蛛应巧；读书人则拜魁星求功名。今日七夕更多被赋予爱情的含义。"]},{"title":"节令食俗","paras":["七夕吃巧果，以面粉、糖、芝麻制成各式花样，油炸后酥脆香甜；部分地区吃饺子、面条，取意巧手与长久。"]}],"poem":{"text":"两情若是久长时，又岂在朝朝暮暮。","from":"秦观《鹊桥仙》"},"related":[4,6,2]}');
INSERT INTO `hgj406_festival`
  (`hgj406_id`, `hgj406_name`, `hgj406_season`, `hgj406_season_label`, `hgj406_lunar`,
   `hgj406_duration`, `hgj406_summary`, `hgj406_hero`, `hgj406_tags`, `hgj406_content`)
VALUES (6, '中秋', 'autumn', '秋', '农历八月十五', '秋季正中', '月圆人圆，食月饼、赏桂花、燃灯猜谜，阖家团圆。', 'images/fest-zhongqiu.jpg', '["赏月","月饼","团圆"]', '{"sections":[{"title":"节日起源","paras":["中秋一词始见于《周礼》，因农历八月十五恰在秋季之中而得名。古代帝王有秋分祭月的礼制，后逐渐演变为民间的赏月节日，至唐宋而大盛。"]},{"title":"主要习俗","paras":["中秋夜设案供月，摆月饼、西瓜、莲藕，阖家围坐赏月。南方有燃灯、舞火龙之俗，江浙一带观潮，广东部分地区拜月娘。"]},{"title":"节令食俗","paras":["月饼是中秋的符号，广式、苏式、京式各有拥趸；此外还有桂花酒、芋头、柚子，取意团圆与丰收。"]}],"poem":{"text":"但愿人长久，千里共婵娟。","from":"苏轼《水调歌头》"},"related":[5,7,1]}');
INSERT INTO `hgj406_festival`
  (`hgj406_id`, `hgj406_name`, `hgj406_season`, `hgj406_season_label`, `hgj406_lunar`,
   `hgj406_duration`, `hgj406_summary`, `hgj406_hero`, `hgj406_tags`, `hgj406_content`)
VALUES (7, '重阳', 'autumn', '秋', '农历九月初九', '敬老登高之节', '插茱萸、饮菊酒、登高远眺，取步步高升之意。', 'images/fest-chongyang.jpg', '["登高","赏菊","敬老"]', '{"sections":[{"title":"节日起源","paras":["《易经》以九为阳数，九月初九两九相重，故称重阳。古人认为此日阳气极盛而后转衰，需登高避灾，遂形成登高、插茱萸、饮菊花酒的习俗。"]},{"title":"主要习俗","paras":["重阳登高望远，插茱萸以辟邪，赏菊饮酒，吃重阳糕取「步步高」之意。今日重阳又被定为老年节，敬老成为节日的当代主题。"]},{"title":"节令食俗","paras":["重阳糕以米粉蒸制，上插小旗、点缀枣栗；菊花酒以菊花与糯米酿成，古人视为延年之饮。"]}],"poem":{"text":"遥知兄弟登高处，遍插茱萸少一人。","from":"王维《九月九日忆山东兄弟》"},"related":[6,8,3]}');
INSERT INTO `hgj406_festival`
  (`hgj406_id`, `hgj406_name`, `hgj406_season`, `hgj406_season_label`, `hgj406_lunar`,
   `hgj406_duration`, `hgj406_summary`, `hgj406_hero`, `hgj406_tags`, `hgj406_content`)
VALUES (8, '冬至', 'winter', '冬', '公历十二月二十一至二十三日', '数九之始', '数九寒天自此始，北吃饺子南吃汤圆，祭祖贺冬。', '', '["数九","祭祖","吃饺子"]', '{"sections":[{"title":"节日起源","paras":["冬至是二十四节气中最早被确定的一个。古人认为冬至日阴极之至、阳气始生，是天地循环的起点，故有「冬至大如年」之说。周代曾以冬至为岁首，汉代起成为重要节日。"]},{"title":"主要习俗","paras":["冬至祭祖贺冬，亲友互赠鞋袜以贺长一岁；自冬至起数九，画九九消寒图，一日染一瓣，八十一日而尽，春即到来。"]},{"title":"节令食俗","paras":["北方冬至吃饺子，相传源自张仲景的「祛寒娇耳汤」；南方吃汤圆，取团圆之意；山东、四川等地则喝羊肉汤进补。"]}],"poem":{"text":"邯郸驿里逢冬至，抱膝灯前影伴身。","from":"白居易《邯郸冬至夜思家》"},"related":[1,7,6]}');
```

> 说明：本表由 `backend/db.js` 在首次启动时自动建表并从 `data/hgj406-festivals.json` 灌入，
> 上述 SQL 与脚本写入结果一致，可用于在没有 Node 的机器上手工重建。

---

## 执行顺序 03　用户表与测试账号（2026-12-16）

对应实体：用户 `hgj406_user`。密码不存明文，格式为 `盐值:scrypt哈希`（盐 8 字节、哈希 32 字节，十六进制）。

```sql
-- 1. 建表
CREATE TABLE IF NOT EXISTS `hgj406_user` (
  `hgj406_id`         INTEGER PRIMARY KEY AUTOINCREMENT,
  `hgj406_username`   TEXT    NOT NULL UNIQUE,
  `hgj406_email`      TEXT    NOT NULL,
  `hgj406_password`   TEXT    NOT NULL,
  `hgj406_created_at` TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 2. 测试账号：用户名 huguojing，密码 abc123
--    哈希由 node:crypto 的 scryptSync(password, salt, 32) 生成
INSERT INTO `hgj406_user` (`hgj406_username`, `hgj406_email`, `hgj406_password`)
VALUES (
  'huguojing',
  'hgj406@example.com',
  '38895cfa6adc9ab6:37e3398b55fd4763ced6bb7751e2bb82606a3ac1c94174b4c39201be0c2750cd'
);
```

> 若需新增其他测试账号，建议直接调用 `POST /api/hgj406/user/register`，由服务端生成盐与哈希，
> 再把该行数据补充到本节，保持文档与库一致。

---

## 执行顺序 04　季节分类表（2026-12-16）

对应实体：分类 `hgj406_category`，供后台维护、前台筛选使用。

```sql
-- 1. 建表
CREATE TABLE IF NOT EXISTS `hgj406_category` (
  `hgj406_id`   INTEGER PRIMARY KEY AUTOINCREMENT,
  `hgj406_key`  TEXT    NOT NULL UNIQUE,
  `hgj406_name` TEXT    NOT NULL,
  `hgj406_desc` TEXT,
  `hgj406_sort` INTEGER NOT NULL DEFAULT 0
);

-- 2. 初始数据（4 条）
INSERT INTO `hgj406_category` (`hgj406_key`, `hgj406_name`, `hgj406_desc`, `hgj406_sort`) VALUES ('spring', '春季节日', '春节、元宵等岁首节庆', 1);
INSERT INTO `hgj406_category` (`hgj406_key`, `hgj406_name`, `hgj406_desc`, `hgj406_sort`) VALUES ('summer', '夏季节日', '清明、端午、七夕等仲夏节庆', 2);
INSERT INTO `hgj406_category` (`hgj406_key`, `hgj406_name`, `hgj406_desc`, `hgj406_sort`) VALUES ('autumn', '秋季节日', '中秋、重阳等秋收节庆', 3);
INSERT INTO `hgj406_category` (`hgj406_key`, `hgj406_name`, `hgj406_desc`, `hgj406_sort`) VALUES ('winter', '冬季节日', '冬至等岁末节庆', 4);
```

> 说明：该表由 `backend/db.js` 首次启动时自动建表并写入 4 条初始数据。

---

## 执行顺序 05　节日分类字段与扩充数据（2026-12-16）

为区分「核心传统 / 其他传统 / 少数民族」，节日表增加 `hgj406_group` 字段，并扩充 9 条节日数据。

```sql
-- 1. 增加分类字段（旧库升级用；新建库直接在 CREATE TABLE 中包含该字段）
ALTER TABLE `hgj406_festival` ADD COLUMN `hgj406_group` TEXT NOT NULL DEFAULT 'core';

-- 2. 现有 8 条标记为核心节日
UPDATE `hgj406_festival` SET `hgj406_group` = 'core' WHERE `hgj406_id` BETWEEN 1 AND 8;

-- 3. 扩充 9 条（其他传统 4 + 少数民族 5）
INSERT INTO `hgj406_festival`
  (`hgj406_id`, `hgj406_name`, `hgj406_group`, `hgj406_season`, `hgj406_season_label`, `hgj406_lunar`, `hgj406_duration`, `hgj406_summary`, `hgj406_hero`, `hgj406_tags`, `hgj406_content`)
VALUES (9, '除夕', 'other', 'spring', '冬', '农历腊月廿九或三十', '春节前夜', '岁末守岁、吃年夜饭、贴门神，春节的序幕。', 'images/fest-cny.jpg', '["守岁","年夜饭","贴门神"]', '{"sections":[{"title":"节日起源","paras":["除夕指农历一年的最后一晚，因常在腊月廿九或三十，又称大年三十。「除」意为交替，除夕即旧岁至此而除、新岁自明晨开始。"]},{"title":"主要习俗","paras":["全家团聚吃年夜饭，饭后守岁至子时，贴春联门神、燃放爆竹，长辈给晚辈压岁钱，取驱邪压祟之意。"]}],"poem":{"text":"儿童强不睡，相守夜欢哗。","from":"苏轼《守岁》"},"related":[1,2,10]}');
INSERT INTO `hgj406_festival`
  (`hgj406_id`, `hgj406_name`, `hgj406_group`, `hgj406_season`, `hgj406_season_label`, `hgj406_lunar`, `hgj406_duration`, `hgj406_summary`, `hgj406_hero`, `hgj406_tags`, `hgj406_content`)
VALUES (10, '腊八', 'other', 'winter', '冬', '农历腊月初八', '年味渐浓之始', '熬腊八粥、腌腊八蒜，祭祀祈福，年味自此渐浓。', '', '["腊八粥","腊八蒜","祭祀"]', '{"sections":[{"title":"节日起源","paras":["腊八源于上古腊祭，先民在岁末祭祀祖先与百神，祈求丰收。后与佛教佛成道日相合，寺院施粥，遂成吃腊八粥之俗。"]},{"title":"主要习俗","paras":["以米豆果仁熬腊八粥，馈赠亲友；北方腌腊八蒜，待春节就饺子食用。"]}],"poem":{"text":"今朝佛粥更相馈，更觉江村节物新。","from":"陆游《十二月八日步至西村》"},"related":[1,9,8]}');
INSERT INTO `hgj406_festival`
  (`hgj406_id`, `hgj406_name`, `hgj406_group`, `hgj406_season`, `hgj406_season_label`, `hgj406_lunar`, `hgj406_duration`, `hgj406_summary`, `hgj406_hero`, `hgj406_tags`, `hgj406_content`)
VALUES (11, '中元', 'other', 'autumn', '秋', '农历七月十五', '祭祖追远之节', '祭祖、放河灯，慎终追远，也称七月半。', '', '["祭祖","放河灯","盂兰盆"]', '{"sections":[{"title":"节日起源","paras":["中元节融合了道教中元地官赦罪之说与佛教盂兰盆会，民间则以祭祖为核心，是清明之外另一重要的追思节日。"]},{"title":"主要习俗","paras":["设供祭祖、焚化纸钱，水边放河灯以照幽冥，部分地区有放焰口、演目连戏的旧俗。"]}],"poem":{"text":"江南水寺中元夜，金粟栏边见月娥。","from":"李郢《中元夜》"},"related":[3,6,12]}');
INSERT INTO `hgj406_festival`
  (`hgj406_id`, `hgj406_name`, `hgj406_group`, `hgj406_season`, `hgj406_season_label`, `hgj406_lunar`, `hgj406_duration`, `hgj406_summary`, `hgj406_hero`, `hgj406_tags`, `hgj406_content`)
VALUES (12, '龙抬头', 'other', 'spring', '春', '农历二月初二', '春耕将始', '理发祈福、吃龙食，象征蛰龙苏醒、生机勃发。', '', '["理发","龙食","春耕"]', '{"sections":[{"title":"节日起源","paras":["二月初二前后，东方苍龙七宿的角宿在黄昏升起，古人谓之「龙抬头」，视为阳气回升、春耕开始的信号。"]},{"title":"主要习俗","paras":["民间此日理发称「剃龙头」，吃春饼、面条、饺子等并冠以龙名，称「吃龙食」，祈一年顺遂。"]}],"poem":{"text":"二月二日新雨晴，草芽菜甲一时生。","from":"白居易《二月二日》"},"related":[1,3,10]}');
INSERT INTO `hgj406_festival`
  (`hgj406_id`, `hgj406_name`, `hgj406_group`, `hgj406_season`, `hgj406_season_label`, `hgj406_lunar`, `hgj406_duration`, `hgj406_summary`, `hgj406_hero`, `hgj406_tags`, `hgj406_content`)
VALUES (13, '泼水节', 'minority', 'spring', '春', '傣历六月中旬（公历四月中旬）', '傣历新年，通常三至四天', '傣族新年，泼水祝福、赛龙舟、放高升。', '', '["傣族","泼水","傣历新年"]', '{"sections":[{"title":"节日起源","paras":["泼水节是傣族、布朗族等民族的新年，源自印度婆罗门教仪式，随南传佛教传入，后与傣历新年融合，成为辞旧迎新的节庆。"]},{"title":"主要习俗","paras":["人们以清水互相泼洒，寓意洗去晦气、送去祝福；另有赛龙舟、放高升、丢包等活动。"]}],"poem":null,"related":[14,15,17]}');
INSERT INTO `hgj406_festival`
  (`hgj406_id`, `hgj406_name`, `hgj406_group`, `hgj406_season`, `hgj406_season_label`, `hgj406_lunar`, `hgj406_duration`, `hgj406_summary`, `hgj406_hero`, `hgj406_tags`, `hgj406_content`)
VALUES (14, '那达慕', 'minority', 'summer', '夏', '蒙古历七八月间', '通常三至七天', '蒙古族盛会，摔跤、赛马、射箭「男儿三艺」。', '', '["蒙古族","摔跤","赛马"]', '{"sections":[{"title":"节日起源","paras":["那达慕意为「娱乐、游戏」，源于蒙古族传统的祭敖包与部落集会，元明时期形成固定的竞技集会形式。"]},{"title":"主要习俗","paras":["以摔跤、赛马、射箭三项竞技为核心，辅以歌舞、马头琴演奏与商贸活动，是草原上最盛大的聚会。"]}],"poem":null,"related":[13,15,16]}');
INSERT INTO `hgj406_festival`
  (`hgj406_id`, `hgj406_name`, `hgj406_group`, `hgj406_season`, `hgj406_season_label`, `hgj406_lunar`, `hgj406_duration`, `hgj406_summary`, `hgj406_hero`, `hgj406_tags`, `hgj406_content`)
VALUES (15, '火把节', 'minority', 'summer', '夏', '农历六月二十四前后', '通常三天', '彝族、白族等民族的传统节日，燃火把驱邪祈丰。', '', '["彝族","火把","驱邪"]', '{"sections":[{"title":"节日起源","paras":["火把节源于对火的崇拜，彝族传说中以火驱虫害、保庄稼，亦有纪念英雄之说，是西南多个民族共有的节日。"]},{"title":"主要习俗","paras":["夜晚点燃火把绕行田间村寨，举行斗牛、赛马、摔跤与篝火歌舞，青年男女对歌传情。"]}],"poem":null,"related":[13,14,17]}');
INSERT INTO `hgj406_festival`
  (`hgj406_id`, `hgj406_name`, `hgj406_group`, `hgj406_season`, `hgj406_season_label`, `hgj406_lunar`, `hgj406_duration`, `hgj406_summary`, `hgj406_hero`, `hgj406_tags`, `hgj406_content`)
VALUES (16, '藏历新年', 'minority', 'winter', '冬', '藏历正月初一', '通常十五天', '藏族最隆重的节日，切玛祈福、跳锅庄、晒佛。', '', '["藏族","切玛","锅庄"]', '{"sections":[{"title":"节日起源","paras":["藏历新年称「洛萨」，源自藏族古老的农耕祭祀，后受佛教影响，形成今日的节庆体系，与农历春节时间常相近但不完全一致。"]},{"title":"主要习俗","paras":["家家供奉切玛盒，插青稞穗与酥油花；走亲访友互道「扎西德勒」，跳锅庄、逛林卡，寺院举行祈愿法会。"]}],"poem":null,"related":[17,10,8]}');
INSERT INTO `hgj406_festival`
  (`hgj406_id`, `hgj406_name`, `hgj406_group`, `hgj406_season`, `hgj406_season_label`, `hgj406_lunar`, `hgj406_duration`, `hgj406_summary`, `hgj406_hero`, `hgj406_tags`, `hgj406_content`)
VALUES (17, '三月三', 'minority', 'spring', '春', '农历三月初三', '壮族歌圩', '壮族歌圩节，对歌传情、抛绣球、吃五色糯米饭。', '', '["壮族","歌圩","五色饭"]', '{"sections":[{"title":"节日起源","paras":["三月三又称歌圩节，是壮族最盛大的传统节日，源于上古上巳节的临水祓禊与对歌择偶之俗，也有纪念刘三姐的说法。"]},{"title":"主要习俗","paras":["男女老少汇聚歌圩对唱山歌，抛绣球、碰彩蛋，家家蒸五色糯米饭，染彩蛋赠亲友。"]}],"poem":null,"related":[13,15,3]}');
```

> 说明：`group` 取值 `core`（核心传统）、`other`（其他传统）、`minority`（少数民族）。

---

## 执行顺序 06：为「冬至」补齐配图（2026-12-16）

```sql
UPDATE hgj406_festival
SET hgj406_hero = 'images/fest-dongzhi.jpg'
WHERE hgj406_id = 8;
```

说明：冬至此前 hgj406_hero 为空，列表页与详情页会退化成朱红大字块占位；本次补入 images/fest-dongzhi.jpg（饺子与汤圆同席的冬至家宴图）。
