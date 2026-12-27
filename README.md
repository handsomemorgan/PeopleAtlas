# 人物经纬 · People Atlas

**[打开全球星图 → people.morganouyang.cn](https://people.morganouyang.cn/)**

[下载离线星图](https://github.com/handsomemorgan/PeopleAtlas/releases/latest/download/PeopleAtlas-offline.zip) · [下载可编辑资料包](https://github.com/handsomemorgan/PeopleAtlas/releases/latest/download/PeopleAtlas-data.zip) · [历次发布](https://github.com/handsomemorgan/PeopleAtlas/releases)

[探索硅谷](https://people.morganouyang.cn/#hub/valley) · [走进华尔街](https://people.morganouyang.cn/#hub/street) · [查看公司](https://people.morganouyang.cn/#orgs) · [搜索人物](https://people.morganouyang.cn/#people) · [回到 2008 年](https://people.morganouyang.cn/#era/2008)

[![人物经纬的十一片星系。点击打开交互星图](docs/sky.jpg)](https://people.morganouyang.cn/)

把公司放进星系，把关键人物放进轨道，再把事件连成可以查证的时间线。你可以从一家公司出发，找到创始人、接任者、竞争者和收购方，沿着资料出处回到当年的公告、判决、访谈和论文。

## 从哪里开始

- [公司停了，什么还在？](https://people.morganouyang.cn/#voyage/afterlife) 看看 Pebble 的代码、Vine 的拍摄工具和 Rdio 的技术去了哪里。
- [账目出错之后](https://people.morganouyang.cn/#voyage/survive) 从瑞幸门店到意大利乳品厂，再到印度软件团队，比较重组、合并与停业。
- [阿里巴巴](https://people.morganouyang.cn/#org/Alibaba) 查看人物轨道、关键事件、机构联系和来源。
- [余烬遗迹](https://people.morganouyang.cn/#hub/ashes) 回顾已终止、清算或并入其他公司的项目和机构。

按 `/` 搜索。拖动星图平移，滚轮缩放，点选星系、机构与人物逐层深入。手机上可通过底部面板查看详情。喜欢目录浏览的读者可以直接切换到「公司与机构」或「人物档案」。收藏保存在当前浏览器。

| 公司与人物 | 同年发生了什么 |
| --- | --- |
| [![阿里巴巴档案](docs/alibaba.jpg)](https://people.morganouyang.cn/#org/Alibaba) | [![2008 年的机构事件](docs/history.jpg)](https://people.morganouyang.cn/#era/2008) |

## 2026 年 12 月 27 日收录快照

| 星系 | 机构与项目 | 人物 | 机构事件 | 有说明的机构关系 | 主题航线 |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 11 | 356 | 905 | 3,067 | 397 | 22 |

可直接[取得五份 CSV 和完整 JSON](https://github.com/handsomemorgan/PeopleAtlas/releases/latest/download/PeopleAtlas-data.zip)，也可分表查看 [机构索引](docs/organizations.csv)、[人物索引](docs/people.csv)、[事件与出处](docs/events.csv)、[资料链接](docs/sources.csv) 和 [肖像署名](docs/portraits.csv)。完整编辑数据在 [data](data/) 目录，前端在 [src](src/)，星空绘制程序在 [art](art/)。

星系按地域、行业或主题编排。恒星和行星表示人物在**这家机构**的角色，历史星区分离任和已故，伴星表示外部关联。灰暗的星系也可能代表并购或项目终止，具体状态以档案为准。案件中的检方指控、民事和解、认罪、判决、上诉和赦免按日期分别记录。共同出现在一页不表示同一法律责任。

## 本地运行

使用 Python 3.10 或更新版本。默认构建只依赖标准库，无需 API 密钥、外部数据库或网络连接。

```sh
git clone https://github.com/handsomemorgan/PeopleAtlas.git
cd PeopleAtlas
python3 build.py --check
python3 build.py --portable
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

访问 [本机预览](http://127.0.0.1:8000/)，也可以直接打开生成的 `dist/PeopleAtlas.html` 离线浏览。阅读外部原文需要联网。运行 `python3 catalog.py` 可重新生成五份 CSV 索引。

## 共创与纠错

发现缺漏可以[提一条 Issue](https://github.com/handsomemorgan/PeopleAtlas/issues/new/choose)，也可以按 [贡献指南](CONTRIBUTING.md) 修改单个 JSON 文件并提交 Pull Request。请写清主体、时间、出处和要纠正的具体文字。涉及同名人物、职务变更和案件进展时尤其需要可核验的来源。

资料为截至编订日期的人工整理，覆盖范围有限，外链可能变更、收费或限制访问。数字以各自统计期和口径为准。参考了 [TrustMRR](https://trustmrr.com/) 的经营指标呈现和 [Loot Drop](https://www.loot-drop.io/) 的失败案例复盘思路。条目来源独立标注。

## 图片和来源

仓库内的 382 张缩略肖像按[署名表](docs/portraits.csv)逐项保留原作者、来源、许可或公有领域标识。图像为适配网页做了缩放、裁切或格式转换，带有相同方式共享要求的图像延续各自许可。姓名占位保留了相同的人物档案，部分肖像与线上版不同。网站和资料索引只链接第三方原文，相关作品的权利归各自权利人。
