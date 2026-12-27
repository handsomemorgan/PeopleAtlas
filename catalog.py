"""Export searchable contributor indexes. Run from the repository root."""
from pathlib import Path
import csv
from urllib.parse import quote
from build import fetch

BASE = "https://people.morganouyang.cn/"
DOCS = Path(__file__).resolve().parent / "docs"


def sheet(filename, headers, rows):
    with (DOCS / filename).open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(headers)
        for row in rows:
            writer.writerow(["'" + x if isinstance(x, str) and x.lstrip().startswith(("=", "+", "-", "@")) else x for x in row])


def export():
    DOCS.mkdir(exist_ok=True)
    db = fetch()
    hubs = {h["id"]: h["name"] for h in db["hubs"]}
    orgs = {o["id"]: o for o in db["orgs"]}
    people = db["people"]
    where = lambda o: BASE + "#org/" + quote(o["name"], safe="")
    sheet("organizations.csv", ["ID", "机构", "中文名", "星系", "城市", "领域", "状态", "节点年份", "关联人数", "年表条数", "档案"],
          ([i, o["name"], o["zh"], hubs[o["hub"]], o["city"], o["field"], o["state"], o["until"], len(o["cast"]), len(o["events"]), where(o)]
           for i, o in orgs.items()))
    sheet("people.csv", ["标识", "人物", "中文名", "主要机构", "简介", "相关机构", "档案"],
          ([p["slug"], p["name"], p["zh"], p["org"], p["summary"],
            " / ".join(orgs[i]["name"] for i in p["oids"]), BASE + "#p/" + p["slug"]] for p in people))
    sheet("events.csv", ["机构 ID", "机构", "日期", "事件", "对应出处", "机构档案"],
          ([i, o["name"], e["date"], e["text"], " ".join(o["refs"][j - 1]["url"] for j in e["refs"]), where(o)]
           for i, o in orgs.items() for e in o["events"]))
    sheet("portraits.csv", ["人物", "文件", "署名", "授权", "许可链接", "原图与署名页"],
          ([p["name"], p["pic"], c["by"], c["license"], c.get("licenseUrl", ""), c["url"]]
           for p in people if p.get("pic") for c in [p["credit"]]))
    refs = {}

    def keep(item, note):
        source = refs.setdefault(item["url"], [item["title"], []])
        if note not in source[1]:
            source[1].append(note)

    for o in orgs.values():
        for r in o["refs"]:
            keep(r, o["name"])
    for p in people:
        for r in p["sources"] + p.get("reading", []):
            keep(r, p["name"])
    for edge in db["edges"]:
        for r in edge["refs"]:
            keep(r, orgs[edge["a"]]["name"] + " ↔ " + orgs[edge["b"]]["name"])
    sheet("sources.csv", ["标题", "网址", "关联条目"], ([name, url, " / ".join(tags)] for url, (name, tags) in refs.items()))
    print(len(refs), "unique URLs")


if __name__ == "__main__":
    export()
