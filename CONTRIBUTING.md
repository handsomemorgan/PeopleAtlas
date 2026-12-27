# 如何补充人物经纬

## 只改一条也欢迎

1. 找到[线上档案](https://people.morganouyang.cn/)并复制网址。可以直接在 [Issues](https://github.com/handsomemorgan/PeopleAtlas/issues) 里写出具体段落、建议措辞和公开来源。
2. 有意提交代码时，先看[英伟达](data/orgs/000-nvidia.json)和[黄仁勋](data/people/0001-jensen-huang.json)的样例。修改 JSON 数据，再刷新索引即可。每次提交集中处理一件事，便于交叉核对。
3. 优先使用当事机构公告、监管文件、法院文书、署名作品和高校主页。简要概括原文，记录发布日期和数据所属期间。不要上传付费全文、内部资料、个人联系方式、无授权图片或含有凭证的链接。
4. 历史记录要保留原时点。离职、生效、宣判、上诉、赦免、破产申请与清算完成都可能发生在不同日期。确认同名人物时至少比对机构、专业方向或任职年份。不要凭姓名推定关联。

## 文件约定

| 文件 | 内容和约束 |
| --- | --- |
| `data/orgs/*.json` | 每家机构一份。保留稳定的整数 `id` 和主名称 `name`。别名写入 `other`，手工关联写入 `links`。|
| `data/people/*.json` | 每位人物一份。`slug` 由小写字母、数字和短横线组成，供链接使用。文件名前缀只决定读取顺序。|
| `data/hubs.json` | 星系说明、视觉颜色、展示优先级。新增星系还要在前端安排坐标与纹理。|
| `data/edges.json` | 带标签、说明和出处的机构联系。每对机构只定义一次，行业对照应明示为对照。|
| `data/journeys.json` | 每条航线含 4 至 8 个不同站点，`oid` 指向机构编号。|
| `portraits/` | 可再分发的肖像。请填写完整 `credit`，包括作者、原作页和许可。无合适图片时省略 `pic`。|

机构的 `events` 按时间顺序排，`date` 以四位年份开头。每项的 `refs` 是本机构来源列表的**从 1 开始的序号**，可以引用多项。请在来源列表末尾追加新来源，重新排序时要同步更新所有事件。

人物的 `oids` 和机构的 `cast` 要保持双向对应。同一人在不同机构可以有不同角色。角色 `kind` 使用以下符号。

| 标记 | 意义 | 标记 | 意义 |
| --- | --- | --- | --- |
| `*` | 核心人物 | `+` | 关键成员 |
| `^` | 曾任核心 | `-` | 曾任成员 |
| `!` | 已故核心 | `%` | 已故成员 |
| `?` | 外部关联，如合作方、学员、监管者 | | |

## 检查和预览

```sh
python3 build.py --check
python3 build.py --portable
python3 catalog.py
```

检查机构、人员、引用序号和航线关系后，打开 `dist/PeopleAtlas.html` 验证变更。不要提交 `dist/`、下载缓存或服务器配置。请保留出处。结构检查无法代替事实核查。

修改交互时，可以在已安装 Node.js 和 Chrome 的环境中运行回归测试。

```sh
npm install --no-save --package-lock=false playwright
node tests/flows.cjs
node tests/voyages.cjs
node tests/years.cjs
node tests/lens.cjs
```

## 可选的星云素材重绘

静态素材已随仓库提供。需要改画面时，用 C++17 编译器与 Node.js 运行以下命令。只想绘制一个区域时，可把 `valley` 或 `sky` 作为参数传给 `art/space`。

```sh
npm install --no-save --package-lock=false sharp
c++ -std=c++17 -O3 -ffast-math art/space.cpp -o art/space
./art/space >art/log
node art/encode.cjs
python3 build.py --portable
```
